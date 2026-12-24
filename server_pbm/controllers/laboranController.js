const pool = require('../config/db');
const {
  VALID_ROOM_STATUSES,
  DEFAULT_COURSES_BY_PRODI,
  getProdisByJurusan,
  getPeriodDeadlineInfo,
  buildFallbackCoursesForProdi,
} = require('../constants/laboranDefaults');
const {
  ACTIVE_PERIOD,
  isCourseAllowedForProdiAndSemester,
  makeEquivalenceMemberKey,
  loadEquivalenceMaps,
} = require('../utils/competencyHelpers');

const mapRoomRow = (r) => ({
  id: r.id,
  jurusan: r.jurusan || 'Teknik Informatika',
  code: r.code,
  name: r.name,
  category: r.category,
  facilities: r.facilities || '',
  capacity: Number(r.capacity),
  building: r.building,
  floor: Number(r.floor),
  status: r.status,
});

// ============================================================================
// KATEGORI RUANG (FR-25)
// ============================================================================

const getCategories = async (_req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, name FROM kategori_ruang ORDER BY id ASC'
    );
    return res.json({
      status: 'success',
      categories: rows.map((r) => r.name),
    });
  } catch (error) {
    console.error('getCategories error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal memuat daftar kategori ruang.',
    });
  }
};

const createCategory = async (req, res) => {
  const cleanName = (req.body?.name || '').trim();
  if (!cleanName) {
    return res.status(400).json({
      status: 'error',
      message: 'Nama kategori wajib diisi.',
    });
  }
  if (cleanName.toLowerCase() === 'semua kategori') {
    return res.status(400).json({
      status: 'error',
      message: 'Nama kategori tidak boleh "Semua Kategori".',
    });
  }

  try {
    const [existing] = await pool.query(
      'SELECT id FROM kategori_ruang WHERE LOWER(name) = LOWER(?) LIMIT 1',
      [cleanName]
    );
    if (existing[0]) {
      return res.status(409).json({
        status: 'error',
        message: `Kategori "${cleanName}" sudah ada.`,
      });
    }

    await pool.query('INSERT INTO kategori_ruang (name) VALUES (?)', [cleanName]);
    const [rows] = await pool.query(
      'SELECT name FROM kategori_ruang ORDER BY id ASC'
    );

    return res.status(201).json({
      status: 'success',
      categories: rows.map((r) => r.name),
    });
  } catch (error) {
    console.error('createCategory error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal menambah kategori ruang.',
    });
  }
};

const renameCategory = async (req, res) => {
  const oldName = (req.body?.oldName || '').trim();
  const newName = (req.body?.newName || '').trim();

  if (!oldName || !newName) {
    return res.status(400).json({
      status: 'error',
      message: 'Nama kategori lama dan baru wajib diisi.',
    });
  }
  if (newName.toLowerCase() === 'semua kategori') {
    return res.status(400).json({
      status: 'error',
      message: 'Nama kategori tidak boleh "Semua Kategori".',
    });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [target] = await conn.query(
      'SELECT id FROM kategori_ruang WHERE name = ? LIMIT 1',
      [oldName]
    );
    if (!target[0]) {
      await conn.rollback();
      return res.status(404).json({
        status: 'error',
        message: 'Kategori tidak ditemukan.',
      });
    }

    const [duplicate] = await conn.query(
      'SELECT id FROM kategori_ruang WHERE id <> ? AND LOWER(name) = LOWER(?) LIMIT 1',
      [target[0].id, newName]
    );
    if (duplicate[0]) {
      await conn.rollback();
      return res.status(409).json({
        status: 'error',
        message: `Kategori "${newName}" sudah digunakan.`,
      });
    }

    await conn.query('UPDATE kategori_ruang SET name = ? WHERE id = ?', [
      newName,
      target[0].id,
    ]);
    await conn.query(
      'UPDATE sarana_prasarana SET category = ? WHERE category = ?',
      [newName, oldName]
    );

    await conn.commit();

    const [rows] = await pool.query(
      'SELECT name FROM kategori_ruang ORDER BY id ASC'
    );
    return res.json({
      status: 'success',
      categories: rows.map((r) => r.name),
    });
  } catch (error) {
    await conn.rollback();
    console.error('renameCategory error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal mengubah nama kategori ruang.',
    });
  } finally {
    conn.release();
  }
};

// ============================================================================
// SARANA DAN PRASARANA (FR-22..27)
// ============================================================================

const getRooms = async (req, res) => {
  const { search = '', category = 'Semua Kategori', status = 'Semua Status' } =
    req.query;
  const jurusan = await resolveUserJurusan(req.user);

  const conditions = ['jurusan = ?'];
  const params = [jurusan];

  if (search && search.trim()) {
    const q = `%${search.trim().toLowerCase()}%`;
    conditions.push(
      `(LOWER(code) LIKE ? OR LOWER(name) LIKE ? OR LOWER(COALESCE(facilities, '')) LIKE ? OR LOWER(building) LIKE ? OR LOWER(CONCAT(building, ', lantai ', floor)) LIKE ?)`
    );
    params.push(q, q, q, q, q);
  }

  if (category && category !== 'Semua Kategori') {
    conditions.push('category = ?');
    params.push(category);
  }

  if (status && status !== 'Semua Status') {
    conditions.push('status = ?');
    params.push(status);
  }

  const whereClause = `WHERE ${conditions.join(' AND ')}`;

  try {
    const [rows] = await pool.query(
      `SELECT id, jurusan, code, name, category, facilities, capacity, building, floor, status
       FROM sarana_prasarana ${whereClause}
       ORDER BY id DESC`,
      params
    );

    return res.json({
      status: 'success',
      jurusan,
      rooms: rows.map(mapRoomRow),
    });
  } catch (error) {
    console.error('getRooms error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal memuat data sarana dan prasarana.',
    });
  }
};

const validateRoomPayload = (body) => {
  const code = (body?.code || '').trim();
  const name = (body?.name || '').trim();
  const category = (body?.category || '').trim();
  const facilities = (body?.facilities || '').trim();
  const building = (body?.building || '').trim();
  const floor = Number(body?.floor);
  const capacity = Number(body?.capacity);
  const status = VALID_ROOM_STATUSES.includes(body?.status)
    ? body.status
    : null;

  if (!code) return { error: 'Kode ruang wajib diisi.' };
  if (!name) return { error: 'Nama ruang wajib diisi.' };
  if (!category) return { error: 'Kategori wajib dipilih.' };
  if (!building) return { error: 'Gedung wajib diisi.' };
  if (!Number.isInteger(floor) || floor <= 0) {
    return { error: 'Lantai harus berupa angka lebih dari 0.' };
  }
  if (!Number.isInteger(capacity) || capacity <= 0) {
    return { error: 'Kapasitas harus berupa angka lebih dari 0.' };
  }
  if (!status) {
    return { error: 'Status ruang tidak valid.' };
  }

  return {
    data: { code, name, category, facilities, building, floor, capacity, status },
  };
};

const createRoom = async (req, res) => {
  const { error, data } = validateRoomPayload(req.body);
  if (error) {
    return res.status(400).json({ status: 'error', message: error });
  }

  const jurusan = await resolveUserJurusan(req.user);

  try {
    const [existing] = await pool.query(
      'SELECT id FROM sarana_prasarana WHERE jurusan = ? AND LOWER(code) = LOWER(?) LIMIT 1',
      [jurusan, data.code]
    );
    if (existing[0]) {
      return res.status(409).json({
        status: 'error',
        message: `Kode ruang "${data.code}" sudah digunakan. Gunakan kode lain.`,
      });
    }

    const [result] = await pool.query(
      `INSERT INTO sarana_prasarana (jurusan, code, name, category, facilities, capacity, building, floor, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        jurusan,
        data.code,
        data.name,
        data.category,
        data.facilities,
        data.capacity,
        data.building,
        data.floor,
        data.status,
      ]
    );

    const [rows] = await pool.query(
      'SELECT id, jurusan, code, name, category, facilities, capacity, building, floor, status FROM sarana_prasarana WHERE id = ? LIMIT 1',
      [result.insertId]
    );

    return res.status(201).json({
      status: 'success',
      room: mapRoomRow(rows[0]),
    });
  } catch (err) {
    console.error('createRoom error:', err);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal menyimpan data sarana dan prasarana.',
    });
  }
};

const updateRoom = async (req, res) => {
  const roomId = Number(req.params.id);
  if (!Number.isInteger(roomId) || roomId <= 0) {
    return res.status(400).json({
      status: 'error',
      message: 'ID ruang tidak valid.',
    });
  }

  const { error, data } = validateRoomPayload(req.body);
  if (error) {
    return res.status(400).json({ status: 'error', message: error });
  }

  const jurusan = await resolveUserJurusan(req.user);

  try {
    const [target] = await pool.query(
      'SELECT id FROM sarana_prasarana WHERE id = ? AND jurusan = ? LIMIT 1',
      [roomId, jurusan]
    );
    if (!target[0]) {
      return res.status(404).json({
        status: 'error',
        message: 'Data ruang tidak ditemukan.',
      });
    }

    const [duplicate] = await pool.query(
      'SELECT id FROM sarana_prasarana WHERE id <> ? AND jurusan = ? AND LOWER(code) = LOWER(?) LIMIT 1',
      [roomId, jurusan, data.code]
    );
    if (duplicate[0]) {
      return res.status(409).json({
        status: 'error',
        message: `Kode ruang "${data.code}" sudah digunakan oleh ruang lain.`,
      });
    }

    await pool.query(
      `UPDATE sarana_prasarana
       SET code = ?, name = ?, category = ?, facilities = ?, capacity = ?, building = ?, floor = ?, status = ?
       WHERE id = ? AND jurusan = ?`,
      [
        data.code,
        data.name,
        data.category,
        data.facilities,
        data.capacity,
        data.building,
        data.floor,
        data.status,
        roomId,
        jurusan,
      ]
    );

    const [rows] = await pool.query(
      'SELECT id, jurusan, code, name, category, facilities, capacity, building, floor, status FROM sarana_prasarana WHERE id = ? LIMIT 1',
      [roomId]
    );

    return res.json({
      status: 'success',
      room: mapRoomRow(rows[0]),
    });
  } catch (err) {
    console.error('updateRoom error:', err);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal memperbarui data sarana dan prasarana.',
    });
  }
};

const importRooms = async (req, res) => {
  const rooms = req.body?.rooms;
  if (!Array.isArray(rooms) || rooms.length === 0) {
    return res.status(400).json({
      status: 'error',
      errors: [{ row: 1, reason: 'Tidak ada data sarana prasarana untuk diimpor.' }],
    });
  }

  const jurusan = await resolveUserJurusan(req.user);
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [catRows] = await conn.query('SELECT name FROM kategori_ruang');
    const categoryMap = new Map(
      catRows.map((c) => [c.name.trim().toLowerCase(), c.name])
    );

    const [existingRows] = await conn.query(
      'SELECT code FROM sarana_prasarana WHERE jurusan = ?',
      [jurusan]
    );
    const existingCodes = new Set(
      existingRows.map((r) => (r.code || '').trim().toLowerCase())
    );

    const seenInPayload = new Set();
    const errors = [];
    const validRows = [];

    rooms.forEach((item, index) => {
      const rowNum = Number(item.rowNumber) || index + 2;
      const code = (item.code || '').trim();
      const name = (item.name || '').trim();
      const rawCategory = (item.category || '').trim();
      const facilities = (item.facilities || '').trim();
      const building = (item.building || '').trim();
      const floor = Number(item.floor);
      const capacity = Number(item.capacity);
      const status = VALID_ROOM_STATUSES.includes(item.status) ? item.status : null;

      const reasons = [];
      if (!code) {
        reasons.push('Kode ruang wajib diisi');
      } else {
        const lowerCode = code.toLowerCase();
        if (seenInPayload.has(lowerCode)) {
          reasons.push(`Kode ruang "${code}" duplikat di dalam file`);
        } else if (existingCodes.has(lowerCode)) {
          reasons.push(`Kode ruang "${code}" sudah terdaftar`);
        }
      }

      if (!name) reasons.push('Nama ruang wajib diisi');

      const matchedCat = categoryMap.get(rawCategory.toLowerCase());
      if (!rawCategory) {
        reasons.push('Kategori wajib diisi');
      } else if (!matchedCat) {
        reasons.push(`Kategori "${rawCategory}" tidak ada di daftar kategori`);
      }

      if (!Number.isInteger(capacity) || capacity <= 0) {
        reasons.push('Kapasitas harus berupa angka lebih dari 0');
      }
      if (!building) reasons.push('Gedung wajib diisi');
      if (!Number.isInteger(floor) || floor <= 0) {
        reasons.push('Lantai harus berupa angka lebih dari 0');
      }
      if (!status) {
        reasons.push('Status tidak valid');
      }

      if (reasons.length > 0) {
        errors.push({ row: rowNum, reason: `${reasons.join('; ')}.` });
      } else {
        seenInPayload.add(code.toLowerCase());
        validRows.push({
          code,
          name,
          category: matchedCat,
          facilities: facilities === '-' ? '' : facilities,
          capacity,
          building,
          floor,
          status,
        });
      }
    });

    if (errors.length > 0) {
      await conn.rollback();
      return res.status(400).json({
        status: 'error',
        message: `${errors.length} baris tidak valid. Tidak ada data yang disimpan.`,
        errors,
      });
    }

    for (const r of validRows) {
      await conn.query(
        `INSERT INTO sarana_prasarana (jurusan, code, name, category, facilities, capacity, building, floor, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [jurusan, r.code, r.name, r.category, r.facilities, r.capacity, r.building, r.floor, r.status]
      );
    }

    await conn.commit();
    return res.status(201).json({
      status: 'success',
      count: validRows.length,
    });
  } catch (error) {
    await conn.rollback();
    console.error('importRooms error:', error);
    return res.status(500).json({
      status: 'error',
      errors: [{ row: 1, reason: 'Gagal menyimpan data impor ke database.' }],
    });
  } finally {
    conn.release();
  }
};

// ============================================================================
// FORMULIR KOMPETENSI LABORAN (FR-57, FR-58, FR-61)
// ============================================================================

const ensureLaboranPeriodInitialized = async (
  conn,
  { userId, jurusan, academicYear, semester, prodis }
) => {
  const isOdd = semester === 'Ganjil';

  const [existingRows] = await conn.query(
    `SELECT COUNT(*) AS cnt FROM kompetensi_laboran
     WHERE user_id = ? AND academic_year = ? AND semester = ?`,
    [userId, academicYear, semester]
  );

  // Pull KPS curriculum courses for this jurusan + academicYear + semester parity if present
  const [kpsCourses] = await conn.query(
    `SELECT code, name, description, semester, sks, prodi, sort_order
     FROM mata_kuliah
     WHERE jurusan = ? AND academic_year = ? AND MOD(semester, 2) = ?
     ORDER BY semester ASC, sort_order ASC, id ASC`,
    [jurusan, academicYear, isOdd ? 1 : 0]
  );

  const kpsByProdi = new Map();
  for (const kc of kpsCourses) {
    if (!kpsByProdi.has(kc.prodi)) {
      kpsByProdi.set(kc.prodi, []);
    }
    kpsByProdi.get(kc.prodi).push(kc);
  }

  // Jika sudah diinisialisasi sebelumnya, cukup sinkronkan mata kuliah baru dari KPS jika ada (tanpa mengubah skor eksisting)
  if (existingRows[0].cnt > 0) {
    const [existingCourseRows] = await conn.query(
      `SELECT prodi, course_code, course_name
       FROM kompetensi_laboran
       WHERE user_id = ? AND academic_year = ? AND semester = ?`,
      [userId, academicYear, semester]
    );
    const existingSet = new Set(
      existingCourseRows.map((r) =>
        makeEquivalenceMemberKey(r.prodi, r.course_code, r.course_name)
      )
    );

    for (const prodi of prodis) {
      const extraKps = (kpsByProdi.get(prodi) || []).filter((kc) =>
        isCourseAllowedForProdiAndSemester(prodi, kc.semester, semester)
      );
      for (const kc of extraKps) {
        const key = makeEquivalenceMemberKey(prodi, kc.code, kc.name);
        if (existingSet.has(key)) continue;
        existingSet.add(key);
        await conn.query(
          `INSERT IGNORE INTO kompetensi_laboran
            (user_id, jurusan, prodi, academic_year, semester, course_code, course_name, course_semester, sks, description, previous_score, score, is_skipped, from_previous, sort_order)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL, 0, 0, ?)`,
          [
            userId,
            jurusan,
            prodi,
            academicYear,
            semester,
            kc.code,
            kc.name,
            Number(kc.semester),
            Number(kc.sks) || 3,
            kc.description || '',
            Number(kc.sort_order) || 999,
          ]
        );
      }
    }
    return;
  }

  // Inisialisasi pertama kali: jangan mengisi score otomatis dari contoh sebelum user mengklik tombol salin
  for (const prodi of prodis) {
    const defaultList = (
      DEFAULT_COURSES_BY_PRODI[prodi] || buildFallbackCoursesForProdi(prodi)
    ).filter((c) => isCourseAllowedForProdiAndSemester(prodi, c.semester, semester));

    const extraKps = (kpsByProdi.get(prodi) || []).filter((kc) =>
      isCourseAllowedForProdiAndSemester(prodi, kc.semester, semester)
    );
    const seenKeys = new Set(
      defaultList.map(
        (c) =>
          `${String(c.code).trim().toUpperCase()}::${String(c.name).trim().toUpperCase()}`
      )
    );
    const mergedList = [...defaultList];

    for (const kc of extraKps) {
      const kpsKey = `${String(kc.code).trim().toUpperCase()}::${String(kc.name).trim().toUpperCase()}`;
      if (!seenKeys.has(kpsKey)) {
        seenKeys.add(kpsKey);
        mergedList.push({
          code: kc.code,
          name: kc.name,
          semester: Number(kc.semester),
          sks: Number(kc.sks) || 3,
          description: kc.description || '',
          sortOrder: Number(kc.sort_order) || mergedList.length + 1,
        });
      }
    }

    for (let idx = 0; idx < mergedList.length; idx += 1) {
      const c = mergedList[idx];
      const sortOrder = c.sortOrder || idx + 1;

      await conn.query(
        `INSERT IGNORE INTO kompetensi_laboran
          (user_id, jurusan, prodi, academic_year, semester, course_code, course_name, course_semester, sks, description, previous_score, score, is_skipped, from_previous, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL, 0, 0, ?)`,
        [
          userId,
          jurusan,
          prodi,
          academicYear,
          semester,
          c.code,
          c.name,
          c.semester,
          c.sks,
          c.description || '',
          sortOrder,
        ]
      );
    }

    await conn.query(
      `INSERT IGNORE INTO status_prodi_laboran
        (user_id, jurusan, academic_year, semester, prodi, is_skipped, is_visited, is_submitted, submitted_at)
       VALUES (?, ?, ?, ?, ?, 0, 0, 0, NULL)`,
      [userId, jurusan, academicYear, semester, prodi]
    );
  }
};

const resolveUserJurusan = async (reqUser) => {
  if (reqUser?.jurusan) return reqUser.jurusan;
  const [rows] = await pool.query(
    'SELECT jurusan FROM pengguna WHERE id = ? LIMIT 1',
    [reqUser.id]
  );
  return rows[0]?.jurusan || 'Teknik Informatika';
};

const findPreviousLaboranPeriod = async (connOrPool, { userId, academicYear, semester }) => {
  const [prevYears] = await connOrPool.query(
    `SELECT academic_year, COUNT(*) AS cnt
     FROM kompetensi_laboran
     WHERE user_id = ?
       AND semester = ?
       AND academic_year < ?
       AND is_skipped = 0
       AND score IS NOT NULL
     GROUP BY academic_year
     ORDER BY academic_year DESC
     LIMIT 1`,
    [userId, semester, academicYear]
  );

  if (!prevYears[0]) {
    return {
      hasData: false,
      academicYear: null,
      semester,
      count: 0,
    };
  }

  return {
    hasData: true,
    academicYear: prevYears[0].academic_year,
    semester,
    count: Number(prevYears[0].cnt) || 0,
  };
};

const buildLaboranPeriodPayload = async (conn, { userId, jurusan, academicYear, semester, prodis }) => {
  const deadlineInfo = getPeriodDeadlineInfo(academicYear, semester);
  const equivalenceMaps = await loadEquivalenceMaps(conn, jurusan);

  const [courseRows] = await conn.query(
    `SELECT id, prodi, course_code, course_name, course_semester, sks, description, previous_score, score, is_skipped, from_previous
     FROM kompetensi_laboran
     WHERE user_id = ? AND academic_year = ? AND semester = ?
     ORDER BY course_semester ASC, sort_order ASC, id ASC`,
    [userId, academicYear, semester]
  );

  const [statusRows] = await conn.query(
    `SELECT prodi, is_skipped, is_visited, is_submitted, submitted_at
     FROM status_prodi_laboran
     WHERE user_id = ? AND academic_year = ? AND semester = ?`,
    [userId, academicYear, semester]
  );

  const previousPeriodInfo = await findPreviousLaboranPeriod(conn, {
    userId,
    academicYear,
    semester,
  });

  const coursesByProdi = {};
  prodis.forEach((p) => {
    coursesByProdi[p] = [];
  });

  for (const row of courseRows) {
    if (!isCourseAllowedForProdiAndSemester(row.prodi, row.course_semester, semester)) {
      continue;
    }
    if (!coursesByProdi[row.prodi]) {
      coursesByProdi[row.prodi] = [];
    }

    const eqMeta = equivalenceMaps.resolveForCourse({
      prodi: row.prodi,
      code: row.course_code,
      name: row.course_name,
    });

    coursesByProdi[row.prodi].push({
      id: row.id,
      code: row.course_code,
      name: row.course_name,
      semester: Number(row.course_semester),
      sks: Number(row.sks),
      description: row.description || '',
      previousScore:
        row.previous_score !== null && row.previous_score !== undefined
          ? String(row.previous_score)
          : null,
      score:
        row.score !== null && row.score !== undefined
          ? String(row.score)
          : null,
      skipped: Boolean(row.is_skipped),
      fromPrevious: Boolean(row.from_previous),
      equivalenceGroupId: eqMeta.equivalenceGroupId,
      equivalentProdis: eqMeta.equivalentProdis,
      equivalentCourses: eqMeta.equivalentCourses,
    });
  }

  const skippedProdis = {};
  const visitedProdis = {};
  let submittedAt = null;
  for (const st of statusRows) {
    if (st.is_skipped) {
      skippedProdis[st.prodi] = true;
    }
    if (st.is_visited) {
      visitedProdis[st.prodi] = true;
    }
    if (st.is_submitted && st.submitted_at) {
      submittedAt = st.submitted_at;
    }
  }

  return {
    activePeriod: ACTIVE_PERIOD,
    prodis,
    coursesByProdi,
    skippedProdis,
    visitedProdis,
    submittedAt,
    deadlineInfo,
    previousPeriodInfo,
  };
};

const getCompetencies = async (req, res) => {
  const academicYear = (req.query.academicYear || ACTIVE_PERIOD.academicYear).trim();
  const semester =
    req.query.semester === 'Genap'
      ? 'Genap'
      : req.query.semester === 'Ganjil'
        ? 'Ganjil'
        : ACTIVE_PERIOD.semester;
  const userId = req.user.id;
  const jurusan = await resolveUserJurusan(req.user);
  const prodis = getProdisByJurusan(jurusan);

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await ensureLaboranPeriodInitialized(conn, {
      userId,
      jurusan,
      academicYear,
      semester,
      prodis,
    });
    await conn.commit();

    const payload = await buildLaboranPeriodPayload(conn, {
      userId,
      jurusan,
      academicYear,
      semester,
      prodis,
    });

    return res.json({
      status: 'success',
      ...payload,
    });
  } catch (error) {
    await conn.rollback();
    console.error('getCompetencies error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal memuat data formulir kompetensi laboran.',
    });
  } finally {
    conn.release();
  }
};

const parseScoreOrNull = (val) => {
  if (val === null || val === undefined || val === '') return null;
  const num = Number(val);
  if (!Number.isInteger(num) || num < 0 || num > 8) return null;
  return num;
};

/**
 * Menyinkronkan nilai anggota kelompok mata kuliah setara hanya pada
 * (user_id, academic_year, semester) yang sama ketika salah satu anggota berubah nilai.
 */
const syncLaboranEquivalenceOnSave = async (
  conn,
  { userId, jurusan, academicYear, semester, changedCourses }
) => {
  if (!changedCourses || changedCourses.length === 0) return;
  const equivalenceMaps = await loadEquivalenceMaps(conn, jurusan);
  if (equivalenceMaps.membersByGroupId.size === 0) return;

  const syncedByGroup = new Map();
  for (const ch of changedCourses) {
    if (ch.isSkipped || ch.score === null) continue;
    const eqMeta = equivalenceMaps.resolveForCourse({
      prodi: ch.prodi,
      code: ch.code,
      name: ch.name,
    });
    if (!eqMeta.equivalenceGroupId) continue;
    syncedByGroup.set(eqMeta.equivalenceGroupId, {
      score: ch.score,
      fromPrevious: ch.fromPrevious ? 1 : 0,
    });
  }

  for (const [groupId, val] of syncedByGroup.entries()) {
    const members = equivalenceMaps.membersByGroupId.get(groupId) || [];
    for (const m of members) {
      await conn.query(
        `UPDATE kompetensi_laboran
         SET score = ?, is_skipped = 0, from_previous = ?
         WHERE user_id = ? AND academic_year = ? AND semester = ? AND prodi = ? AND course_code = ? AND course_name = ?`,
        [val.score, val.fromPrevious, userId, academicYear, semester, m.prodi, m.code, m.name]
      );
    }
  }
};

const persistLaboranMatrix = async (
  conn,
  { userId, jurusan, academicYear, semester, prodis, coursesByProdi, visitedProdis, markSubmitted }
) => {
  const nowStr = new Date().toISOString().slice(0, 19).replace('T', ' ');

  const [existingDbRows] = await conn.query(
    `SELECT prodi, course_code, course_name, score, is_skipped
     FROM kompetensi_laboran
     WHERE user_id = ? AND academic_year = ? AND semester = ?`,
    [userId, academicYear, semester]
  );
  const dbStateMap = new Map();
  for (const row of existingDbRows) {
    dbStateMap.set(
      makeEquivalenceMemberKey(row.prodi, row.course_code, row.course_name),
      {
        score: row.score !== null && row.score !== undefined ? Number(row.score) : null,
        isSkipped: Boolean(row.is_skipped),
      }
    );
  }

  const changedCourses = [];

  for (const prodi of prodis) {
    const list = Array.isArray(coursesByProdi?.[prodi])
      ? coursesByProdi[prodi]
      : [];

    for (const c of list) {
      const isSkipped = Boolean(c.skipped);
      const numericScore = isSkipped ? 0 : parseScoreOrNull(c.score);
      const fromPrevious = !isSkipped && numericScore !== null && Boolean(c.fromPrevious) ? 1 : 0;

      const key = makeEquivalenceMemberKey(prodi, c.code, c.name);
      const prev = dbStateMap.get(key);
      if (
        !prev ||
        prev.score !== numericScore ||
        prev.isSkipped !== isSkipped
      ) {
        changedCourses.push({
          prodi,
          code: c.code,
          name: c.name,
          score: numericScore,
          isSkipped,
          fromPrevious: Boolean(fromPrevious),
        });
      }

      await conn.query(
        `UPDATE kompetensi_laboran
         SET score = ?, is_skipped = ?, from_previous = ?
         WHERE user_id = ? AND academic_year = ? AND semester = ? AND prodi = ? AND course_code = ? AND course_name = ?`,
        [
          numericScore,
          isSkipped ? 1 : 0,
          fromPrevious,
          userId,
          academicYear,
          semester,
          prodi,
          c.code,
          c.name,
        ]
      );
    }

    const filteredList = list.filter((c) =>
      isCourseAllowedForProdiAndSemester(prodi, c.semester, semester)
    );
    const allSkipped =
      filteredList.length > 0 && filteredList.every((c) => Boolean(c.skipped));
    const isVisited = visitedProdis && visitedProdis[prodi] ? 1 : 0;

    await conn.query(
      `INSERT INTO status_prodi_laboran
        (user_id, jurusan, academic_year, semester, prodi, is_skipped, is_visited, is_submitted, submitted_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         is_skipped = VALUES(is_skipped),
         is_visited = GREATEST(is_visited, VALUES(is_visited)),
         is_submitted = IF(VALUES(is_submitted) = 1, 1, is_submitted),
         submitted_at = IF(VALUES(is_submitted) = 1, VALUES(submitted_at), submitted_at)`,
      [
        userId,
        jurusan,
        academicYear,
        semester,
        prodi,
        allSkipped ? 1 : 0,
        isVisited,
        markSubmitted ? 1 : 0,
        markSubmitted ? nowStr : null,
      ]
    );
  }

  await syncLaboranEquivalenceOnSave(conn, {
    userId,
    jurusan,
    academicYear,
    semester,
    changedCourses,
  });

  return nowStr;
};

const usePreviousPeriod = async (req, res) => {
  const academicYear = (req.body?.academicYear || ACTIVE_PERIOD.academicYear).trim();
  const semester =
    req.body?.semester === 'Genap'
      ? 'Genap'
      : req.body?.semester === 'Ganjil'
        ? 'Ganjil'
        : ACTIVE_PERIOD.semester;
  const userId = req.user.id;
  const jurusan = await resolveUserJurusan(req.user);
  const prodis = getProdisByJurusan(jurusan);

  const deadlineInfo = getPeriodDeadlineInfo(academicYear, semester);
  if (deadlineInfo.isExpired) {
    return res.status(400).json({
      status: 'error',
      message: 'Batas pengisian telah lewat. Formulir sekarang bersifat hanya baca.',
    });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await ensureLaboranPeriodInitialized(conn, {
      userId,
      jurusan,
      academicYear,
      semester,
      prodis,
    });

    const prevInfo = await findPreviousLaboranPeriod(conn, {
      userId,
      academicYear,
      semester,
    });

    if (!prevInfo.hasData) {
      await conn.commit();
      const payload = await buildLaboranPeriodPayload(conn, {
        userId,
        jurusan,
        academicYear,
        semester,
        prodis,
      });
      return res.json({
        status: 'success',
        copiedCount: 0,
        sourcePeriod: null,
        message: `Tidak ada data semester ${semester.toLowerCase()} sebelumnya yang dapat disalin.`,
        ...payload,
      });
    }

    const [prevRows] = await conn.query(
      `SELECT prodi, course_code, course_name, score
       FROM kompetensi_laboran
       WHERE user_id = ?
         AND academic_year = ?
         AND semester = ?
         AND is_skipped = 0
         AND score IS NOT NULL`,
      [userId, prevInfo.academicYear, semester]
    );

    const prevMap = new Map();
    for (const r of prevRows) {
      prevMap.set(
        makeEquivalenceMemberKey(r.prodi, r.course_code, r.course_name),
        Number(r.score)
      );
    }

    const [currentRows] = await conn.query(
      `SELECT id, prodi, course_code, course_name, course_semester, score, is_skipped
       FROM kompetensi_laboran
       WHERE user_id = ? AND academic_year = ? AND semester = ?`,
      [userId, academicYear, semester]
    );

    const equivalenceMaps = await loadEquivalenceMaps(conn, jurusan);
    let copiedCount = 0;
    const copiedChanges = [];

    for (const row of currentRows) {
      if (!isCourseAllowedForProdiAndSemester(row.prodi, row.course_semester, semester)) {
        continue;
      }
      // Hanya isi yang masih kosong (jangan timpa isian baru atau yang dilewati)
      const isEmpty = (row.score === null || row.score === undefined) && !row.is_skipped;
      if (!isEmpty) continue;

      const prevScore = prevMap.get(
        makeEquivalenceMemberKey(row.prodi, row.course_code, row.course_name)
      );
      if (prevScore === undefined) continue;

      await conn.query(
        `UPDATE kompetensi_laboran
         SET score = ?, previous_score = ?, is_skipped = 0, from_previous = 1
         WHERE id = ?`,
        [prevScore, prevScore, row.id]
      );
      copiedCount += 1;
      copiedChanges.push({
        prodi: row.prodi,
        code: row.course_code,
        name: row.course_name,
        score: prevScore,
      });
    }

    // Sinkronkan hanya ke anggota kelompok setara yang masih kosong
    for (const ch of copiedChanges) {
      const eqMeta = equivalenceMaps.resolveForCourse(ch);
      if (!eqMeta.equivalenceGroupId) continue;
      const members = equivalenceMaps.membersByGroupId.get(eqMeta.equivalenceGroupId) || [];
      for (const m of members) {
        const [updateRes] = await conn.query(
          `UPDATE kompetensi_laboran
           SET score = ?, previous_score = ?, is_skipped = 0, from_previous = 1
           WHERE user_id = ? AND academic_year = ? AND semester = ? AND prodi = ? AND course_code = ? AND course_name = ?
             AND score IS NULL AND is_skipped = 0`,
          [ch.score, ch.score, userId, academicYear, semester, m.prodi, m.code, m.name]
        );
        if (updateRes.affectedRows > 0) {
          copiedCount += updateRes.affectedRows;
        }
      }
    }

    await conn.commit();

    const payload = await buildLaboranPeriodPayload(conn, {
      userId,
      jurusan,
      academicYear,
      semester,
      prodis,
    });

    return res.json({
      status: 'success',
      copiedCount,
      sourcePeriod: { academicYear: prevInfo.academicYear, semester },
      message:
        copiedCount > 0
          ? `${copiedCount} nilai berhasil disalin dari semester ${semester.toLowerCase()} ${prevInfo.academicYear}.`
          : `Semua mata kuliah yang cocok sudah terisi atau dilewati.`,
      ...payload,
    });
  } catch (error) {
    await conn.rollback();
    console.error('usePreviousPeriod laboran error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal menyalin data semester sebelumnya.',
    });
  } finally {
    conn.release();
  }
};

const saveCompetencyDraft = async (req, res) => {
  const academicYear = (req.body?.academicYear || ACTIVE_PERIOD.academicYear).trim();
  const semester =
    req.body?.semester === 'Genap'
      ? 'Genap'
      : req.body?.semester === 'Ganjil'
        ? 'Ganjil'
        : ACTIVE_PERIOD.semester;
  const coursesByProdi = req.body?.coursesByProdi || {};
  const visitedProdis = req.body?.visitedProdis || {};
  const userId = req.user.id;
  const jurusan = await resolveUserJurusan(req.user);
  const prodis = getProdisByJurusan(jurusan);

  const deadlineInfo = getPeriodDeadlineInfo(academicYear, semester);
  if (deadlineInfo.isExpired) {
    return res.status(400).json({
      status: 'error',
      message: 'Batas pengisian telah lewat. Formulir sekarang bersifat hanya baca.',
    });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await ensureLaboranPeriodInitialized(conn, {
      userId,
      jurusan,
      academicYear,
      semester,
      prodis,
    });
    await persistLaboranMatrix(conn, {
      userId,
      jurusan,
      academicYear,
      semester,
      prodis,
      coursesByProdi,
      visitedProdis,
      markSubmitted: false,
    });
    await conn.commit();

    const payload = await buildLaboranPeriodPayload(conn, {
      userId,
      jurusan,
      academicYear,
      semester,
      prodis,
    });

    return res.json({
      status: 'success',
      message: 'Draf matriks kompetensi berhasil disimpan.',
      ...payload,
    });
  } catch (error) {
    await conn.rollback();
    console.error('saveCompetencyDraft error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal menyimpan draf matriks kompetensi.',
    });
  } finally {
    conn.release();
  }
};

const submitCompetencies = async (req, res) => {
  const academicYear = (req.body?.academicYear || ACTIVE_PERIOD.academicYear).trim();
  const semester =
    req.body?.semester === 'Genap'
      ? 'Genap'
      : req.body?.semester === 'Ganjil'
        ? 'Ganjil'
        : ACTIVE_PERIOD.semester;
  const coursesByProdi = req.body?.coursesByProdi || {};
  const visitedProdis = req.body?.visitedProdis || {};
  const userId = req.user.id;
  const jurusan = await resolveUserJurusan(req.user);
  const prodis = getProdisByJurusan(jurusan);

  const deadlineInfo = getPeriodDeadlineInfo(academicYear, semester);
  if (deadlineInfo.isExpired) {
    return res.status(400).json({
      status: 'error',
      message: 'Batas pengisian telah lewat. Formulir tidak dapat dikirim.',
    });
  }

  // Setiap prodi tidak boleh menyisakan mata kuliah kosong (setiap MK harus Terisi atau Dilewati)
  const incompleteProdi = prodis.find((prodiName) => {
    const list = (Array.isArray(coursesByProdi?.[prodiName])
      ? coursesByProdi[prodiName]
      : []
    ).filter((c) => isCourseAllowedForProdiAndSemester(prodiName, c.semester, semester));
    if (list.length === 0) return false;
    return list.some((c) => !c.skipped && parseScoreOrNull(c.score) === null);
  });

  if (incompleteProdi) {
    return res.status(400).json({
      status: 'error',
      message: `Masih ada mata kuliah yang kosong pada program studi ${incompleteProdi}. Isi atau pilih "Lanjut tanpa mengisi".`,
    });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await ensureLaboranPeriodInitialized(conn, {
      userId,
      jurusan,
      academicYear,
      semester,
      prodis,
    });
    const submittedAt = await persistLaboranMatrix(conn, {
      userId,
      jurusan,
      academicYear,
      semester,
      prodis,
      coursesByProdi,
      visitedProdis,
      markSubmitted: true,
    });
    await conn.query(
      'UPDATE pengguna SET has_competency_record = 1 WHERE id = ?',
      [userId]
    );
    await conn.commit();

    const payload = await buildLaboranPeriodPayload(conn, {
      userId,
      jurusan,
      academicYear,
      semester,
      prodis,
    });

    return res.json({
      status: 'success',
      submittedAt,
      message: 'Matriks kompetensi berhasil dikirim!',
      ...payload,
    });
  } catch (error) {
    await conn.rollback();
    console.error('submitCompetencies error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal mengirim formulir kompetensi.',
    });
  } finally {
    conn.release();
  }
};

module.exports = {
  getCategories,
  createCategory,
  renameCategory,
  getRooms,
  createRoom,
  updateRoom,
  importRooms,
  getCompetencies,
  usePreviousPeriod,
  saveCompetencyDraft,
  submitCompetencies,
};
