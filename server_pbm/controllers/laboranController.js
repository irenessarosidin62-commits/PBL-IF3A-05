const pool = require('../config/db');
const {
  VALID_ROOM_STATUSES,
  DEFAULT_COURSES_BY_PRODI,
  getProdisByJurusan,
  getPeriodDeadlineInfo,
  buildFallbackCoursesForProdi,
} = require('../constants/laboranDefaults');

const mapRoomRow = (r) => ({
  id: r.id,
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

  const conditions = [];
  const params = [];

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

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  try {
    const [rows] = await pool.query(
      `SELECT id, code, name, category, facilities, capacity, building, floor, status
       FROM sarana_prasarana ${whereClause}
       ORDER BY id DESC`,
      params
    );

    return res.json({
      status: 'success',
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

  try {
    const [existing] = await pool.query(
      'SELECT id FROM sarana_prasarana WHERE LOWER(code) = LOWER(?) LIMIT 1',
      [data.code]
    );
    if (existing[0]) {
      return res.status(409).json({
        status: 'error',
        message: `Kode ruang "${data.code}" sudah digunakan. Gunakan kode lain.`,
      });
    }

    const [result] = await pool.query(
      `INSERT INTO sarana_prasarana (code, name, category, facilities, capacity, building, floor, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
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
      'SELECT id, code, name, category, facilities, capacity, building, floor, status FROM sarana_prasarana WHERE id = ? LIMIT 1',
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

  try {
    const [target] = await pool.query(
      'SELECT id FROM sarana_prasarana WHERE id = ? LIMIT 1',
      [roomId]
    );
    if (!target[0]) {
      return res.status(404).json({
        status: 'error',
        message: 'Data ruang tidak ditemukan.',
      });
    }

    const [duplicate] = await pool.query(
      'SELECT id FROM sarana_prasarana WHERE id <> ? AND LOWER(code) = LOWER(?) LIMIT 1',
      [roomId, data.code]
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
       WHERE id = ?`,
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
      ]
    );

    const [rows] = await pool.query(
      'SELECT id, code, name, category, facilities, capacity, building, floor, status FROM sarana_prasarana WHERE id = ? LIMIT 1',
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

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [catRows] = await conn.query('SELECT name FROM kategori_ruang');
    const categoryMap = new Map(
      catRows.map((c) => [c.name.trim().toLowerCase(), c.name])
    );

    const [existingRows] = await conn.query('SELECT code FROM sarana_prasarana');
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
        `INSERT INTO sarana_prasarana (code, name, category, facilities, capacity, building, floor, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [r.code, r.name, r.category, r.facilities, r.capacity, r.building, r.floor, r.status]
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
  const isHistorical = academicYear === '2025/2026';
  const isOdd = semester === 'Ganjil';

  const [existingRows] = await conn.query(
    `SELECT COUNT(*) AS cnt FROM kompetensi_laboran
     WHERE user_id = ? AND academic_year = ? AND semester = ?`,
    [userId, academicYear, semester]
  );

  if (existingRows[0].cnt > 0) {
    return;
  }

  // Pull KPS curriculum courses for this jurusan + academicYear + semester parity if present
  const [kpsCourses] = await conn.query(
    `SELECT code, name, description, semester, sks, prodi
     FROM mata_kuliah
     WHERE jurusan = ? AND academic_year = ? AND MOD(semester, 2) = ?`,
    [jurusan, academicYear, isOdd ? 1 : 0]
  );

  const kpsByProdi = new Map();
  for (const kc of kpsCourses) {
    if (!kpsByProdi.has(kc.prodi)) {
      kpsByProdi.set(kc.prodi, []);
    }
    kpsByProdi.get(kc.prodi).push(kc);
  }

  for (const prodi of prodis) {
    const defaultList = (
      DEFAULT_COURSES_BY_PRODI[prodi] || buildFallbackCoursesForProdi(prodi)
    ).filter((c) => (isOdd ? c.semester % 2 !== 0 : c.semester % 2 === 0));

    const extraKps = kpsByProdi.get(prodi) || [];
    const seenCodes = new Set(defaultList.map((c) => c.code.toUpperCase()));
    const mergedList = [...defaultList];

    for (const kc of extraKps) {
      if (!seenCodes.has(String(kc.code).toUpperCase())) {
        seenCodes.add(String(kc.code).toUpperCase());
        mergedList.push({
          code: kc.code,
          name: kc.name,
          semester: Number(kc.semester),
          sks: Number(kc.sks) || 3,
          previousScore: null,
          description: kc.description || '',
        });
      }
    }

    for (const c of mergedList) {
      const prevScore = isHistorical ? null : c.previousScore ?? null;
      const initScore = isHistorical ? c.previousScore ?? 6 : c.previousScore ?? null;

      await conn.query(
        `INSERT IGNORE INTO kompetensi_laboran
          (user_id, jurusan, prodi, academic_year, semester, course_code, course_name, course_semester, sks, description, previous_score, score)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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
          prevScore,
          initScore,
        ]
      );
    }

    await conn.query(
      `INSERT IGNORE INTO status_prodi_laboran
        (user_id, jurusan, academic_year, semester, prodi, is_skipped, is_submitted, submitted_at)
       VALUES (?, ?, ?, ?, ?, 0, ?, ?)`,
      [
        userId,
        jurusan,
        academicYear,
        semester,
        prodi,
        isHistorical ? 1 : 0,
        isHistorical ? '2025-10-28 10:00:00' : null,
      ]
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

const getCompetencies = async (req, res) => {
  const academicYear = (req.query.academicYear || '2026/2027').trim();
  const semester = req.query.semester === 'Genap' ? 'Genap' : 'Ganjil';
  const userId = req.user.id;
  const jurusan = await resolveUserJurusan(req.user);
  const prodis = getProdisByJurusan(jurusan);
  const deadlineInfo = getPeriodDeadlineInfo(academicYear, semester);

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

    const [courseRows] = await conn.query(
      `SELECT id, prodi, course_code, course_name, course_semester, sks, description, previous_score, score
       FROM kompetensi_laboran
       WHERE user_id = ? AND academic_year = ? AND semester = ?
       ORDER BY course_semester ASC, course_code ASC`,
      [userId, academicYear, semester]
    );

    const [statusRows] = await conn.query(
      `SELECT prodi, is_skipped, is_submitted, submitted_at
       FROM status_prodi_laboran
       WHERE user_id = ? AND academic_year = ? AND semester = ?`,
      [userId, academicYear, semester]
    );

    const coursesByProdi = {};
    prodis.forEach((p) => {
      coursesByProdi[p] = [];
    });

    for (const row of courseRows) {
      if (!coursesByProdi[row.prodi]) {
        coursesByProdi[row.prodi] = [];
      }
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
      });
    }

    const skippedProdis = {};
    let submittedAt = null;
    for (const st of statusRows) {
      if (st.is_skipped) {
        skippedProdis[st.prodi] = true;
      }
      if (st.is_submitted && st.submitted_at) {
        submittedAt = st.submitted_at;
      }
    }

    return res.json({
      status: 'success',
      prodis,
      coursesByProdi,
      skippedProdis,
      submittedAt,
      deadlineInfo,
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

const persistLaboranMatrix = async (
  conn,
  { userId, jurusan, academicYear, semester, prodis, coursesByProdi, skippedProdis, markSubmitted }
) => {
  const nowStr = new Date().toISOString().slice(0, 19).replace('T', ' ');

  for (const prodi of prodis) {
    const list = Array.isArray(coursesByProdi?.[prodi])
      ? coursesByProdi[prodi]
      : [];

    for (const c of list) {
      const numericScore = parseScoreOrNull(c.score);
      await conn.query(
        `UPDATE kompetensi_laboran
         SET score = ?
         WHERE user_id = ? AND academic_year = ? AND semester = ? AND prodi = ? AND course_code = ?`,
        [numericScore, userId, academicYear, semester, prodi, c.code]
      );
    }

    const isSkipped = skippedProdis && skippedProdis[prodi] ? 1 : 0;
    await conn.query(
      `INSERT INTO status_prodi_laboran
        (user_id, jurusan, academic_year, semester, prodi, is_skipped, is_submitted, submitted_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         is_skipped = VALUES(is_skipped),
         is_submitted = IF(VALUES(is_submitted) = 1, 1, is_submitted),
         submitted_at = IF(VALUES(is_submitted) = 1, VALUES(submitted_at), submitted_at)`,
      [
        userId,
        jurusan,
        academicYear,
        semester,
        prodi,
        isSkipped,
        markSubmitted ? 1 : 0,
        markSubmitted ? nowStr : null,
      ]
    );
  }

  return nowStr;
};

const saveCompetencyDraft = async (req, res) => {
  const academicYear = (req.body?.academicYear || '2026/2027').trim();
  const semester = req.body?.semester === 'Genap' ? 'Genap' : 'Ganjil';
  const coursesByProdi = req.body?.coursesByProdi || {};
  const skippedProdis = req.body?.skippedProdis || {};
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
      skippedProdis,
      markSubmitted: false,
    });
    await conn.commit();

    return res.json({
      status: 'success',
      message: 'Draf matriks kompetensi berhasil disimpan.',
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
  const academicYear = (req.body?.academicYear || '2026/2027').trim();
  const semester = req.body?.semester === 'Genap' ? 'Genap' : 'Ganjil';
  const coursesByProdi = req.body?.coursesByProdi || {};
  const skippedProdis = req.body?.skippedProdis || {};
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

  const mandatoryProdis = prodis.filter((p) => !skippedProdis[p]);
  if (mandatoryProdis.length === 0) {
    return res.status(400).json({
      status: 'error',
      message: 'Minimal satu program studi harus diisi sebelum mengirim formulir.',
    });
  }

  const incompleteProdi = mandatoryProdis.find((prodiName) => {
    const list = Array.isArray(coursesByProdi?.[prodiName])
      ? coursesByProdi[prodiName]
      : [];
    if (list.length === 0) return true;
    return list.some((c) => parseScoreOrNull(c.score) === null);
  });

  if (incompleteProdi) {
    return res.status(400).json({
      status: 'error',
      message: `Masih ada mata kuliah yang belum diisi pada program studi ${incompleteProdi}.`,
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
      skippedProdis,
      markSubmitted: true,
    });
    await conn.query(
      'UPDATE pengguna SET has_competency_record = 1 WHERE id = ?',
      [userId]
    );
    await conn.commit();

    return res.json({
      status: 'success',
      submittedAt,
      message: 'Matriks kompetensi berhasil dikirim!',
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
  saveCompetencyDraft,
  submitCompetencies,
};
