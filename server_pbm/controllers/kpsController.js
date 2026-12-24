const pool = require('../config/db');
const { getProdisByJurusan } = require('../constants/laboranDefaults');
const {
  ACTIVE_PERIOD,
  isCourseAllowedForProdiAndSemester,
  makeEquivalenceMemberKey,
  loadEquivalenceMaps,
  detectEquivalenceConflicts,
} = require('../utils/competencyHelpers');

const resolveKpsIdentity = async (reqUser) => {
  const [rows] = await pool.query(
    'SELECT id, name, jurusan, prodi FROM pengguna WHERE id = ? LIMIT 1',
    [reqUser.id]
  );
  const dbUser = rows[0];
  const jurusan = dbUser?.jurusan || reqUser.jurusan || 'Teknik Informatika';
  const prodis = getProdisByJurusan(jurusan);
  const prodi = dbUser?.prodi || reqUser.prodi || prodis[0] || 'D3 Teknik Informatika';
  return {
    userId: reqUser.id,
    name: dbUser?.name || reqUser.name || 'KPS',
    jurusan,
    prodi,
  };
};

const mapCurriculumRow = (row, eqMeta) => ({
  id: row.id,
  code: row.code,
  name: row.name,
  description: row.description || '',
  semester: Number(row.semester),
  sks: Number(row.sks) || 2,
  sesiTeori: Number(row.sesi_teori ?? 14),
  sesiPraktik: Number(row.sesi_praktik ?? 14),
  teoriLuring: Number(row.teori_luring ?? 14),
  teoriDaring: Number(row.teori_daring ?? 0),
  praktikLuring: Number(row.praktik_luring ?? 14),
  praktikDaring: Number(row.praktik_daring ?? 0),
  peserta: Number(row.peserta ?? 90),
  kelasTeoriLuring: Number(row.kelas_teori_luring ?? 3),
  kelasPraktikLuring: Number(row.kelas_praktik_luring ?? 3),
  peralatan: row.peralatan || '',
  prodi: row.prodi,
  jurusan: row.jurusan,
  academicYear: row.academic_year || ACTIVE_PERIOD.academicYear,
  curriculum: row.curriculum || 'Kurikulum 2026',
  equivalenceGroupId: eqMeta?.equivalenceGroupId || null,
  equivalentProdis: eqMeta?.equivalentProdis || [],
  equivalentCourses: eqMeta?.equivalentCourses || [],
});

/**
 * Menyimpan/memperbarui kelompok mata kuliah setara untuk suatu mata kuliah.
 * Jika membentuk kelompok baru atau menambah anggota menyebabkan bentrok nilai antar prodi
 * (pada user, tahun ajaran, semester yang sama), simpan kelompok DITOLAK dan bentroknya dilaporkan.
 */
const saveCourseEquivalence = async (
  conn,
  { userId, jurusan, courseRow, isEquivalent, equivalentCourseIds = [], forceSaveOnConflict = false }
) => {
  const equivalenceMaps = await loadEquivalenceMaps(conn, jurusan);
  const currentEq = equivalenceMaps.resolveForCourse({
    id: courseRow.id,
    prodi: courseRow.prodi,
    code: courseRow.code,
    name: courseRow.name,
  });

  if (!isEquivalent || !Array.isArray(equivalentCourseIds) || equivalentCourseIds.length === 0) {
    // Lepaskan hanya mata kuliah ini dari kelompok lama jika sebelumnya tergabung
    if (currentEq.equivalenceGroupId) {
      await conn.query(
        `DELETE FROM anggota_mata_kuliah_setara
         WHERE group_id = ? AND jurusan = ? AND prodi = ? AND course_code = ? AND course_name = ?`,
        [currentEq.equivalenceGroupId, jurusan, courseRow.prodi, courseRow.code, courseRow.name]
      );
      const [remaining] = await conn.query(
        'SELECT COUNT(*) AS cnt FROM anggota_mata_kuliah_setara WHERE group_id = ?',
        [currentEq.equivalenceGroupId]
      );
      if (remaining[0].cnt < 2) {
        await conn.query('DELETE FROM kelompok_mata_kuliah_setara WHERE id = ?', [
          currentEq.equivalenceGroupId,
        ]);
      }
    }
    return { conflicts: [] };
  }

  const targetIds = [
    ...new Set(
      equivalentCourseIds
        .map((v) => Number(v))
        .filter((v) => Number.isInteger(v) && v > 0 && v !== Number(courseRow.id))
    ),
  ];

  if (targetIds.length === 0) {
    return { conflicts: [] };
  }

  const [selectedRows] = await conn.query(
    `SELECT id, jurusan, prodi, code, name
     FROM mata_kuliah
     WHERE id IN (?) AND jurusan = ?`,
    [targetIds, jurusan]
  );

  const memberMap = new Map();
  const addMember = (m) => {
    const key = makeEquivalenceMemberKey(m.prodi, m.code, m.name);
    if (!memberMap.has(key)) {
      memberMap.set(key, {
        mataKuliahId: m.id ? Number(m.id) : null,
        jurusan,
        prodi: m.prodi,
        code: m.code,
        name: m.name,
      });
    }
  };

  addMember(courseRow);
  selectedRows.forEach(addMember);

  const desiredMembers = Array.from(memberMap.values());
  if (desiredMembers.length < 2) {
    return { conflicts: [] };
  }

  // Cek bentrok nilai sebelum menyimpan kelompok baru/perubahan kelompok
  const conflicts = await detectEquivalenceConflicts(conn, jurusan, desiredMembers);
  if (conflicts.length > 0 && !forceSaveOnConflict) {
    return { conflicts };
  }

  // Hapus keanggotaan lama untuk anggota yang bergabung agar tidak ada duplikat unik
  for (const m of desiredMembers) {
    const existingGroup = equivalenceMaps.resolveForCourse({
      id: m.mataKuliahId,
      prodi: m.prodi,
      code: m.code,
      name: m.name,
    });
    if (existingGroup.equivalenceGroupId && existingGroup.equivalenceGroupId !== currentEq.equivalenceGroupId) {
      await conn.query(
        `DELETE FROM anggota_mata_kuliah_setara
         WHERE jurusan = ? AND prodi = ? AND course_code = ? AND course_name = ?`,
        [jurusan, m.prodi, m.code, m.name]
      );
      const [rem] = await conn.query(
        'SELECT COUNT(*) AS cnt FROM anggota_mata_kuliah_setara WHERE group_id = ?',
        [existingGroup.equivalenceGroupId]
      );
      if (rem[0].cnt < 2) {
        await conn.query('DELETE FROM kelompok_mata_kuliah_setara WHERE id = ?', [
          existingGroup.equivalenceGroupId,
        ]);
      }
    }
  }

  let groupId = currentEq.equivalenceGroupId;
  if (!groupId) {
    const [insGrp] = await conn.query(
      'INSERT INTO kelompok_mata_kuliah_setara (jurusan, nama_kelompok, created_by) VALUES (?, ?, ?)',
      [jurusan, courseRow.name, userId]
    );
    groupId = insGrp.insertId;
  } else {
    await conn.query('DELETE FROM anggota_mata_kuliah_setara WHERE group_id = ?', [groupId]);
  }

  for (const m of desiredMembers) {
    await conn.query(
      `INSERT INTO anggota_mata_kuliah_setara
        (group_id, mata_kuliah_id, jurusan, prodi, course_code, course_name)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         group_id = VALUES(group_id),
         mata_kuliah_id = COALESCE(VALUES(mata_kuliah_id), mata_kuliah_id)`,
      [groupId, m.mataKuliahId, jurusan, m.prodi, m.code, m.name]
    );
  }

  return { conflicts: [] };
};

const getCurriculum = async (req, res) => {
  const {
    search = '',
    semester = 'Ganjil',
    cardSemester = 'Semua Semester',
    prodi = 'Semua Prodi',
    academicYear = ACTIVE_PERIOD.academicYear,
  } = req.query;

  try {
    const identity = await resolveKpsIdentity(req.user);
    const conditions = ['jurusan = ?'];
    const params = [identity.jurusan];

    if (academicYear) {
      conditions.push('academic_year = ?');
      params.push(academicYear);
    }

    if (prodi && prodi !== 'Semua Prodi') {
      conditions.push('prodi = ?');
      params.push(prodi);
    }

    if (semester === 'Ganjil') {
      conditions.push('MOD(semester, 2) = 1');
    } else if (semester === 'Genap') {
      conditions.push('MOD(semester, 2) = 0');
    }

    if (cardSemester && cardSemester !== 'Semua Semester') {
      conditions.push('semester = ?');
      params.push(Number(cardSemester));
    }

    if (search && search.trim()) {
      const q = `%${search.trim().toLowerCase()}%`;
      conditions.push('(LOWER(code) LIKE ? OR LOWER(name) LIKE ?)');
      params.push(q, q);
    }

    const [rows] = await pool.query(
      `SELECT id, code, name, description, semester, sks,
              sesi_teori, sesi_praktik, teori_luring, teori_daring,
              praktik_luring, praktik_daring, peserta,
              kelas_teori_luring, kelas_praktik_luring, peralatan,
              jurusan, prodi, academic_year, curriculum
       FROM mata_kuliah
       WHERE ${conditions.join(' AND ')}
       ORDER BY semester ASC, sort_order ASC, id ASC`,
      params
    );

    const equivalenceMaps = await loadEquivalenceMaps(pool, identity.jurusan);

    const courses = rows
      .filter((r) => {
        if (semester === 'Ganjil' || semester === 'Genap') {
          return isCourseAllowedForProdiAndSemester(r.prodi, r.semester, semester);
        }
        return true;
      })
      .map((r) => {
        const eqMeta = equivalenceMaps.resolveForCourse({
          id: r.id,
          prodi: r.prodi,
          code: r.code,
          name: r.name,
        });
        return mapCurriculumRow(r, eqMeta);
      });

    return res.json({
      status: 'success',
      jurusan: identity.jurusan,
      courses,
    });
  } catch (error) {
    console.error('kpsController.getCurriculum error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal memuat data kurikulum dari database.',
    });
  }
};

const getEquivalenceCandidates = async (req, res) => {
  const { excludeProdi = '', academicYear = ACTIVE_PERIOD.academicYear } = req.query;

  try {
    const identity = await resolveKpsIdentity(req.user);
    const conditions = ['jurusan = ?', 'academic_year = ?'];
    const params = [identity.jurusan, academicYear];

    if (excludeProdi && excludeProdi !== 'Semua Prodi') {
      conditions.push('prodi <> ?');
      params.push(excludeProdi);
    }

    const [rows] = await pool.query(
      `SELECT id, code, name, semester, sks, prodi
       FROM mata_kuliah
       WHERE ${conditions.join(' AND ')}
       ORDER BY prodi ASC, semester ASC, sort_order ASC, id ASC`,
      params
    );

    const equivalenceMaps = await loadEquivalenceMaps(pool, identity.jurusan);

    return res.json({
      status: 'success',
      candidates: rows.map((r) => {
        const eqMeta = equivalenceMaps.resolveForCourse({
          id: r.id,
          prodi: r.prodi,
          code: r.code,
          name: r.name,
        });
        return {
          id: r.id,
          code: r.code,
          name: r.name,
          semester: Number(r.semester),
          sks: Number(r.sks) || 2,
          prodi: r.prodi,
          equivalenceGroupId: eqMeta.equivalenceGroupId,
          equivalentProdis: eqMeta.equivalentProdis,
        };
      }),
    });
  } catch (error) {
    console.error('kpsController.getEquivalenceCandidates error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal memuat daftar mata kuliah prodi lain.',
    });
  }
};

const createCurriculumCourse = async (req, res) => {
  const body = req.body || {};
  const code = String(body.code || '').trim().toUpperCase();
  const name = String(body.name || '').trim();
  const semester = Number(body.semester);
  const sks = Number(body.sks);

  if (!code) {
    return res.status(400).json({ status: 'error', message: 'Kode mata kuliah wajib diisi.' });
  }
  if (!name) {
    return res.status(400).json({ status: 'error', message: 'Nama mata kuliah wajib diisi.' });
  }
  if (!Number.isInteger(semester) || semester < 1 || semester > 8) {
    return res.status(400).json({ status: 'error', message: 'Semester harus antara 1 sampai 8.' });
  }
  if (!Number.isInteger(sks) || sks < 1 || sks > 10) {
    return res.status(400).json({ status: 'error', message: 'SKS harus antara 1 sampai 10.' });
  }

  const conn = await pool.getConnection();
  try {
    const identity = await resolveKpsIdentity(req.user);
    const prodi = String(body.prodi || identity.prodi).trim();
    const academicYear = String(body.academicYear || ACTIVE_PERIOD.academicYear).trim();
    const curriculum = String(body.curriculum || 'Kurikulum 2026').trim();

    const [dup] = await conn.query(
      `SELECT id FROM mata_kuliah
       WHERE prodi = ? AND academic_year = ? AND curriculum = ? AND semester = ? AND UPPER(code) = ? AND LOWER(TRIM(name)) = LOWER(?)
       LIMIT 1`,
      [prodi, academicYear, curriculum, semester, code, name]
    );
    if (dup[0]) {
      return res.status(409).json({
        status: 'error',
        message: `Mata kuliah "${code} - ${name}" sudah terdaftar di semester ini.`,
      });
    }

    await conn.beginTransaction();

    const tLuring = Number(body.teoriLuring ?? body.sesiTeori ?? 14) || 0;
    const tDaring = Number(body.teoriDaring ?? 0) || 0;
    const pLuring = Number(body.praktikLuring ?? body.sesiPraktik ?? 14) || 0;
    const pDaring = Number(body.praktikDaring ?? 0) || 0;

    const [ins] = await conn.query(
      `INSERT INTO mata_kuliah
        (code, name, description, semester, sks, sesi_teori, sesi_praktik,
         teori_luring, teori_daring, praktik_luring, praktik_daring,
         peserta, kelas_teori_luring, kelas_praktik_luring, peralatan,
         jurusan, prodi, academic_year, curriculum)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        code,
        name,
        String(body.description || '').trim(),
        semester,
        sks,
        tLuring + tDaring,
        pLuring + pDaring,
        tLuring,
        tDaring,
        pLuring,
        pDaring,
        Number(body.peserta ?? 90) || 90,
        Number(body.kelasTeoriLuring ?? 3) || 0,
        Number(body.kelasPraktikLuring ?? 3) || 0,
        String(body.peralatan || '').trim(),
        identity.jurusan,
        prodi,
        academicYear,
        curriculum,
      ]
    );

    const courseRow = { id: ins.insertId, jurusan: identity.jurusan, prodi, code, name };
    const eqResult = await saveCourseEquivalence(conn, {
      userId: identity.userId,
      jurusan: identity.jurusan,
      courseRow,
      isEquivalent: Boolean(body.isEquivalent),
      equivalentCourseIds: body.equivalentCourseIds || [],
    });

    if (eqResult.conflicts.length > 0) {
      await conn.rollback();
      return res.status(409).json({
        status: 'error',
        code: 'EQUIVALENCE_CONFLICT',
        message:
          'Nilai kompetensi mata kuliah yang dipilih berbeda dengan nilai pada prodi lain untuk pengguna dan periode yang sama. Pengelompokan dibatalkan agar tidak menimpa data.',
        conflicts: eqResult.conflicts,
      });
    }

    await conn.commit();

    const [rows] = await pool.query('SELECT * FROM mata_kuliah WHERE id = ? LIMIT 1', [ins.insertId]);
    const equivalenceMaps = await loadEquivalenceMaps(pool, identity.jurusan);
    const eqMeta = equivalenceMaps.resolveForCourse(courseRow);

    return res.status(201).json({
      status: 'success',
      course: mapCurriculumRow(rows[0], eqMeta),
    });
  } catch (error) {
    await conn.rollback();
    console.error('kpsController.createCurriculumCourse error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal menambahkan mata kuliah.',
    });
  } finally {
    conn.release();
  }
};

const updateCurriculumCourse = async (req, res) => {
  const courseId = Number(req.params.id);
  const body = req.body || {};
  const code = String(body.code || '').trim().toUpperCase();
  const name = String(body.name || '').trim();
  const semester = Number(body.semester);
  const sks = Number(body.sks);

  if (!Number.isInteger(courseId) || courseId <= 0) {
    return res.status(400).json({ status: 'error', message: 'ID mata kuliah tidak valid.' });
  }
  if (!code) {
    return res.status(400).json({ status: 'error', message: 'Kode mata kuliah wajib diisi.' });
  }
  if (!name) {
    return res.status(400).json({ status: 'error', message: 'Nama mata kuliah wajib diisi.' });
  }

  const conn = await pool.getConnection();
  try {
    const identity = await resolveKpsIdentity(req.user);
    const [existingRows] = await conn.query(
      'SELECT * FROM mata_kuliah WHERE id = ? AND jurusan = ? LIMIT 1',
      [courseId, identity.jurusan]
    );
    if (!existingRows[0]) {
      return res.status(404).json({ status: 'error', message: 'Mata kuliah tidak ditemukan.' });
    }

    const oldRow = existingRows[0];
    const prodi = String(body.prodi || oldRow.prodi).trim();
    const academicYear = String(body.academicYear || oldRow.academic_year).trim();
    const curriculum = String(body.curriculum || oldRow.curriculum).trim();
    const finalSem = Number.isInteger(semester) && semester >= 1 && semester <= 8 ? semester : oldRow.semester;
    const finalSks = Number.isInteger(sks) && sks >= 1 && sks <= 10 ? sks : oldRow.sks;

    const [dup] = await conn.query(
      `SELECT id FROM mata_kuliah
       WHERE id <> ? AND prodi = ? AND academic_year = ? AND curriculum = ? AND semester = ? AND UPPER(code) = ? AND LOWER(TRIM(name)) = LOWER(?)
       LIMIT 1`,
      [courseId, prodi, academicYear, curriculum, finalSem, code, name]
    );
    if (dup[0]) {
      return res.status(409).json({
        status: 'error',
        message: `Mata kuliah "${code} - ${name}" sudah digunakan di semester ini.`,
      });
    }

    await conn.beginTransaction();

    const tLuring = Number(body.teoriLuring ?? oldRow.teori_luring ?? 14) || 0;
    const tDaring = Number(body.teoriDaring ?? oldRow.teori_daring ?? 0) || 0;
    const pLuring = Number(body.praktikLuring ?? oldRow.praktik_luring ?? 14) || 0;
    const pDaring = Number(body.praktikDaring ?? oldRow.praktik_daring ?? 0) || 0;

    await conn.query(
      `UPDATE mata_kuliah
       SET code = ?, name = ?, description = ?, semester = ?, sks = ?,
           sesi_teori = ?, sesi_praktik = ?,
           teori_luring = ?, teori_daring = ?, praktik_luring = ?, praktik_daring = ?,
           peserta = ?, kelas_teori_luring = ?, kelas_praktik_luring = ?, peralatan = ?
       WHERE id = ? AND jurusan = ?`,
      [
        code,
        name,
        body.description !== undefined ? String(body.description).trim() : oldRow.description || '',
        finalSem,
        finalSks,
        tLuring + tDaring,
        pLuring + pDaring,
        tLuring,
        tDaring,
        pLuring,
        pDaring,
        Number(body.peserta ?? oldRow.peserta ?? 90) || 90,
        Number(body.kelasTeoriLuring ?? oldRow.kelas_teori_luring ?? 3) || 0,
        Number(body.kelasPraktikLuring ?? oldRow.kelas_praktik_luring ?? 3) || 0,
        body.peralatan !== undefined ? String(body.peralatan).trim() : oldRow.peralatan || '',
        courseId,
        identity.jurusan,
      ]
    );

    // Update kode/nama pada anggota_mata_kuliah_setara jika mata kuliah ini diubah namanya/kodenya
    await conn.query(
      `UPDATE anggota_mata_kuliah_setara
       SET course_code = ?, course_name = ?
       WHERE mata_kuliah_id = ? AND jurusan = ?`,
      [code, name, courseId, identity.jurusan]
    );

    const courseRow = { id: courseId, jurusan: identity.jurusan, prodi, code, name };
    if (body.isEquivalent !== undefined) {
      const eqResult = await saveCourseEquivalence(conn, {
        userId: identity.userId,
        jurusan: identity.jurusan,
        courseRow,
        isEquivalent: Boolean(body.isEquivalent),
        equivalentCourseIds: body.equivalentCourseIds || [],
      });

      if (eqResult.conflicts.length > 0) {
        await conn.rollback();
        return res.status(409).json({
          status: 'error',
          code: 'EQUIVALENCE_CONFLICT',
          message:
            'Kelompok setara tidak dapat disimpan karena terdapat perbedaan nilai yang sudah diisi pengguna pada periode yang sama.',
          conflicts: eqResult.conflicts,
        });
      }
    }

    await conn.commit();

    const [rows] = await pool.query('SELECT * FROM mata_kuliah WHERE id = ? LIMIT 1', [courseId]);
    const equivalenceMaps = await loadEquivalenceMaps(pool, identity.jurusan);
    const eqMeta = equivalenceMaps.resolveForCourse(courseRow);

    return res.json({
      status: 'success',
      course: mapCurriculumRow(rows[0], eqMeta),
    });
  } catch (error) {
    await conn.rollback();
    console.error('kpsController.updateCurriculumCourse error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal memperbarui mata kuliah.',
    });
  } finally {
    conn.release();
  }
};

const deleteCurriculumCourse = async (req, res) => {
  const courseId = Number(req.params.id);
  if (!Number.isInteger(courseId) || courseId <= 0) {
    return res.status(400).json({ status: 'error', message: 'ID mata kuliah tidak valid.' });
  }

  const conn = await pool.getConnection();
  try {
    const identity = await resolveKpsIdentity(req.user);
    const [existingRows] = await conn.query(
      'SELECT * FROM mata_kuliah WHERE id = ? AND jurusan = ? LIMIT 1',
      [courseId, identity.jurusan]
    );
    if (!existingRows[0]) {
      return res.status(404).json({ status: 'error', message: 'Mata kuliah tidak ditemukan.' });
    }

    const row = existingRows[0];
    await conn.beginTransaction();

    const [memberRows] = await conn.query(
      `SELECT group_id FROM anggota_mata_kuliah_setara
       WHERE mata_kuliah_id = ? OR (jurusan = ? AND prodi = ? AND course_code = ? AND course_name = ?)`,
      [courseId, identity.jurusan, row.prodi, row.code, row.name]
    );

    await conn.query(
      `DELETE FROM anggota_mata_kuliah_setara
       WHERE mata_kuliah_id = ? OR (jurusan = ? AND prodi = ? AND course_code = ? AND course_name = ?)`,
      [courseId, identity.jurusan, row.prodi, row.code, row.name]
    );

    for (const m of memberRows) {
      const [rem] = await conn.query(
        'SELECT COUNT(*) AS cnt FROM anggota_mata_kuliah_setara WHERE group_id = ?',
        [m.group_id]
      );
      if (rem[0].cnt < 2) {
        await conn.query('DELETE FROM kelompok_mata_kuliah_setara WHERE id = ?', [m.group_id]);
      }
    }

    await conn.query('DELETE FROM mata_kuliah WHERE id = ? AND jurusan = ?', [
      courseId,
      identity.jurusan,
    ]);

    await conn.commit();
    return res.json({ status: 'success', id: courseId });
  } catch (error) {
    await conn.rollback();
    console.error('kpsController.deleteCurriculumCourse error:', error);
    return res.status(500).json({ status: 'error', message: 'Gagal menghapus mata kuliah.' });
  } finally {
    conn.release();
  }
};

/**
 * Memindahkan data mata kuliah yang sebelumnya hanya ada di localStorage frontend ke MySQL,
 * mencegah duplikasi dengan 343 baris yang sudah ada di tabel mata_kuliah.
 */
const migrateLocalCurriculum = async (req, res) => {
  const courses = Array.isArray(req.body?.courses) ? req.body.courses : [];
  if (courses.length === 0) {
    return res.json({
      status: 'success',
      insertedCount: 0,
      skippedDuplicatesCount: 0,
      insertedCourses: [],
    });
  }

  const conn = await pool.getConnection();
  try {
    const identity = await resolveKpsIdentity(req.user);

    await conn.beginTransaction();

    const [existingRows] = await conn.query(
      `SELECT id, prodi, academic_year, curriculum, semester, code, name
       FROM mata_kuliah
       WHERE jurusan = ?`,
      [identity.jurusan]
    );

    const existingComposite = new Set(
      existingRows.map(
        (r) =>
          `${String(r.prodi || '').trim().toLowerCase()}::${String(r.academic_year || '2026/2027').trim()}::${Number(r.semester)}::${String(r.code || '').trim().toUpperCase()}::${String(r.name || '').trim().toLowerCase()}`
      )
    );
    const existingCodeNameInProdi = new Set(
      existingRows.map(
        (r) =>
          `${String(r.prodi || '').trim().toLowerCase()}::${String(r.code || '').trim().toUpperCase()}::${String(r.name || '').trim().toLowerCase()}`
      )
    );

    let insertedCount = 0;
    let skippedDuplicatesCount = 0;
    const insertedCourses = [];

    for (const c of courses) {
      const code = String(c.code || '').trim().toUpperCase();
      const name = String(c.name || '').trim();
      const prodi = String(c.prodi || identity.prodi).trim();
      const academicYear = String(c.academicYear || ACTIVE_PERIOD.academicYear).trim();
      const curriculum = String(c.curriculum || 'Kurikulum 2026').trim();
      const semester = Number(c.semester);
      const sks = Number(c.sks) || 2;
      const courseJurusan = String(c.jurusan || identity.jurusan).trim();

      if (courseJurusan.toLowerCase() !== identity.jurusan.toLowerCase()) {
        continue;
      }
      if (!code || !name || !Number.isInteger(semester) || semester < 1 || semester > 8) {
        continue;
      }

      const keyFull = `${prodi.toLowerCase()}::${academicYear}::${semester}::${code}::${name.toLowerCase()}`;
      const keyCodeName = `${prodi.toLowerCase()}::${code}::${name.toLowerCase()}`;
      if (existingComposite.has(keyFull) || existingCodeNameInProdi.has(keyCodeName)) {
        skippedDuplicatesCount += 1;
        continue;
      }

      const tLuring = Number(c.teoriLuring ?? c.sesiTeori ?? 14) || 0;
      const tDaring = Number(c.teoriDaring ?? 0) || 0;
      const pLuring = Number(c.praktikLuring ?? c.sesiPraktik ?? 14) || 0;
      const pDaring = Number(c.praktikDaring ?? 0) || 0;

      const [ins] = await conn.query(
        `INSERT INTO mata_kuliah
          (code, name, description, semester, sks, sesi_teori, sesi_praktik,
           teori_luring, teori_daring, praktik_luring, praktik_daring,
           peserta, kelas_teori_luring, kelas_praktik_luring, peralatan,
           jurusan, prodi, academic_year, curriculum)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          code,
          name,
          String(c.description || '').trim(),
          semester,
          sks,
          tLuring + tDaring,
          pLuring + pDaring,
          tLuring,
          tDaring,
          pLuring,
          pDaring,
          Number(c.peserta ?? 90) || 90,
          Number(c.kelasTeoriLuring ?? 3) || 0,
          Number(c.kelasPraktikLuring ?? 3) || 0,
          String(c.peralatan || '').trim(),
          identity.jurusan,
          prodi,
          academicYear,
          curriculum,
        ]
      );

      existingComposite.add(keyFull);
      existingCodeNameInProdi.add(keyCodeName);
      insertedCount += 1;
      insertedCourses.push({ id: ins.insertId, prodi, code, name, semester });
    }

    await conn.commit();
    return res.json({
      status: 'success',
      insertedCount,
      skippedDuplicatesCount,
      insertedCourses,
    });
  } catch (error) {
    await conn.rollback();
    console.error('kpsController.migrateLocalCurriculum error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal memindahkan data lokal kurikulum ke database.',
    });
  } finally {
    conn.release();
  }
};

const importCurriculumBatch = async (req, res) => {
  const courses = Array.isArray(req.body?.courses) ? req.body.courses : [];
  if (courses.length === 0) {
    return res.status(400).json({
      status: 'error',
      errors: [{ row: 1, reason: 'Tidak ada baris mata kuliah untuk diimpor.' }],
    });
  }

  const conn = await pool.getConnection();
  try {
    const identity = await resolveKpsIdentity(req.user);

    await conn.beginTransaction();

    const [existingRows] = await conn.query(
      'SELECT prodi, academic_year, curriculum, semester, code, name FROM mata_kuliah WHERE jurusan = ?',
      [identity.jurusan]
    );
    const existingKeys = new Set(
      existingRows.map(
        (r) =>
          `${String(r.prodi).toLowerCase()}::${Number(r.semester)}::${String(r.code).toUpperCase()}::${String(r.name).trim().toLowerCase()}`
      )
    );

    const fileKeys = new Set();
    const errors = [];
    const validRows = [];

    courses.forEach((c, idx) => {
      const rowNum = Number(c.rowNumber) || idx + 2;
      const code = String(c.code || '').trim().toUpperCase();
      const name = String(c.name || '').trim();
      const prodi = String(c.prodi || identity.prodi).trim();
      const semester = Number(c.semester);
      const sks = Number(c.sks);

      if (!code) {
        errors.push({ row: rowNum, reason: 'Kode mata kuliah wajib diisi.' });
        return;
      }
      if (!name) {
        errors.push({ row: rowNum, reason: 'Nama mata kuliah wajib diisi.' });
        return;
      }
      if (!Number.isInteger(semester) || semester < 1 || semester > 8) {
        errors.push({ row: rowNum, reason: 'Semester harus antara 1 sampai 8.' });
        return;
      }
      if (!Number.isInteger(sks) || sks < 1 || sks > 10) {
        errors.push({ row: rowNum, reason: 'SKS harus antara 1 sampai 10.' });
        return;
      }

      const key = `${prodi.toLowerCase()}::${semester}::${code}::${name.toLowerCase()}`;
      if (fileKeys.has(key)) {
        errors.push({ row: rowNum, reason: `Mata kuliah "${code} - ${name}" duplikat dalam file.` });
        return;
      }
      if (existingKeys.has(key)) {
        errors.push({ row: rowNum, reason: `Mata kuliah "${code} - ${name}" sudah terdaftar di sistem.` });
        return;
      }

      fileKeys.add(key);
      validRows.push({
        code,
        name,
        description: String(c.description || '').trim(),
        semester,
        sks,
        sesiTeori: Number(c.sesiTeori ?? 14) || 14,
        sesiPraktik: Number(c.sesiPraktik ?? 14) || 14,
        peserta: Number(c.peserta ?? 90) || 90,
        prodi,
        academicYear: String(c.academicYear || ACTIVE_PERIOD.academicYear).trim(),
        curriculum: String(c.curriculum || 'Kurikulum 2026').trim(),
      });
    });

    if (errors.length > 0) {
      await conn.rollback();
      return res.status(400).json({ status: 'error', errors });
    }

    for (const item of validRows) {
      await conn.query(
        `INSERT INTO mata_kuliah
          (code, name, description, semester, sks, sesi_teori, sesi_praktik,
           teori_luring, teori_daring, praktik_luring, praktik_daring,
           peserta, jurusan, prodi, academic_year, curriculum)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, 0, ?, ?, ?, ?, ?)`,
        [
          item.code,
          item.name,
          item.description,
          item.semester,
          item.sks,
          item.sesiTeori,
          item.sesiPraktik,
          item.sesiTeori,
          item.sesiPraktik,
          item.peserta,
          identity.jurusan,
          item.prodi,
          item.academicYear,
          item.curriculum,
        ]
      );
    }

    await conn.commit();
    return res.status(201).json({ status: 'success', count: validRows.length });
  } catch (error) {
    await conn.rollback();
    console.error('kpsController.importCurriculumBatch error:', error);
    return res.status(500).json({
      status: 'error',
      errors: [{ row: 1, reason: 'Gagal mengimpor data ke database.' }],
    });
  } finally {
    conn.release();
  }
};

module.exports = {
  getCurriculum,
  getEquivalenceCandidates,
  createCurriculumCourse,
  updateCurriculumCourse,
  deleteCurriculumCourse,
  migrateLocalCurriculum,
  importCurriculumBatch,
};
