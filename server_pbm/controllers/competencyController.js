const pool = require('../config/db');

const VALID_SEMESTERS = ['Ganjil', 'Genap'];

const mapCourseRow = (c) => ({
  id: c.course_id || c.id,
  code: c.code,
  name: c.name,
  semester: c.semester,
  sks: c.sks,
  description: c.description || '',
  deskripsi: c.description || '',
});

const mapFormRow = (form, courses = []) => ({
  id: form.id,
  jurusan: form.jurusan || 'Teknik Informatika',
  prodi: form.prodi || 'D3 Teknik Informatika',
  academicYear: form.academic_year,
  semester: form.semester,
  curriculum: form.curriculum,
  startDate: form.start_date,
  endDate: form.end_date,
  status: form.status,
  courseCount: courses.length,
  courses: courses.map(mapCourseRow),
});

/**
 * Fetches KPS-managed courses from MySQL filtered by jurusan, prodi, academic year, semester parity, and curriculum.
 */
const getKpsCourses = async (req, res) => {
  const {
    jurusan = 'Teknik Informatika',
    prodi = 'D3 Teknik Informatika',
    academicYear = '2026/2027',
    semester = 'Ganjil',
    curriculum = 'Kurikulum 2026',
  } = req.query;

  const conditions = [];
  const params = [];

  if (jurusan && jurusan !== 'Semua Jurusan') {
    conditions.push('jurusan = ?');
    params.push(jurusan);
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

  if (academicYear) {
    conditions.push('academic_year = ?');
    params.push(academicYear);
  }

  if (curriculum) {
    conditions.push('curriculum = ?');
    params.push(curriculum);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  try {
    const [rows] = await pool.query(
      `SELECT id, code, name, description, semester, sks, jurusan, prodi, academic_year, curriculum
       FROM mata_kuliah ${whereClause}
       ORDER BY semester ASC, sort_order ASC, id ASC`,
      params
    );

    return res.json({
      status: 'success',
      courses: rows.map(mapCourseRow),
    });
  } catch (error) {
    console.error('getKpsCourses error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal memuat mata kuliah dari data kurikulum KPS.',
    });
  }
};

/**
 * Lists all TU competency forms filtered by jurusan and optional prodi along with their attached courses.
 */
const getForms = async (req, res) => {
  const { jurusan = 'Teknik Informatika', prodi = 'Semua Prodi' } = req.query;
  const conditions = [];
  const params = [];

  if (jurusan && jurusan !== 'Semua Jurusan') {
    conditions.push('jurusan = ?');
    params.push(jurusan);
  }

  if (prodi && prodi !== 'Semua Prodi') {
    conditions.push('prodi = ?');
    params.push(prodi);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  try {
    const [formRows] = await pool.query(
      `SELECT id, jurusan, prodi, academic_year, semester, curriculum, start_date, end_date, status
       FROM formulir_kompetensi ${whereClause}
       ORDER BY id DESC`,
      params
    );

    if (formRows.length === 0) {
      return res.json({ status: 'success', forms: [] });
    }

    const formIds = formRows.map((f) => f.id);
    const [courseRows] = await pool.query(
      `SELECT id, form_id, course_id, code, name, semester, sks, description
       FROM formulir_mata_kuliah
       WHERE form_id IN (?)
       ORDER BY id ASC`,
      [formIds]
    );

    const coursesByForm = new Map();
    for (const c of courseRows) {
      if (!coursesByForm.has(c.form_id)) coursesByForm.set(c.form_id, []);
      coursesByForm.get(c.form_id).push(c);
    }

    const forms = formRows.map((f) => mapFormRow(f, coursesByForm.get(f.id) || []));

    return res.json({ status: 'success', forms });
  } catch (error) {
    console.error('getForms error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal memuat daftar formulir kompetensi.',
    });
  }
};

/**
 * Creates a new draft competency form and snapshots its KPS courses inside a transaction.
 */
const createForm = async (req, res) => {
  const {
    jurusan = 'Teknik Informatika',
    prodi = 'D3 Teknik Informatika',
    academicYear,
    semester,
    curriculum,
    startDate,
    endDate,
    courses = [],
  } = req.body || {};

  if (!academicYear || !VALID_SEMESTERS.includes(semester) || !curriculum || !startDate || !endDate) {
    return res.status(400).json({
      status: 'error',
      message: 'Periode, kurikulum, dan tanggal pengisian wajib diisi.',
    });
  }

  let connection;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();

    const [result] = await connection.query(
      `INSERT INTO formulir_kompetensi (jurusan, prodi, academic_year, semester, curriculum, start_date, end_date, status, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'Draf', ?)`,
      [jurusan, prodi, academicYear, semester, curriculum, startDate, endDate, req.user?.id || null]
    );

    const formId = result.insertId;

    for (const c of courses) {
      await connection.query(
        `INSERT INTO formulir_mata_kuliah (form_id, course_id, code, name, semester, sks, description)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          formId,
          Number.isInteger(Number(c.id)) ? Number(c.id) : null,
          c.code,
          c.name,
          Number(c.semester) || 1,
          Number(c.sks) || 2,
          c.description || c.deskripsi || '',
        ]
      );
    }

    await connection.commit();

    const [formRows] = await pool.query(
      'SELECT id, jurusan, prodi, academic_year, semester, curriculum, start_date, end_date, status FROM formulir_kompetensi WHERE id = ? LIMIT 1',
      [formId]
    );
    const [courseRows] = await pool.query(
      'SELECT id, form_id, course_id, code, name, semester, sks, description FROM formulir_mata_kuliah WHERE form_id = ?',
      [formId]
    );

    return res.status(201).json({
      status: 'success',
      form: mapFormRow(formRows[0], courseRows),
    });
  } catch (error) {
    if (connection) await connection.rollback();
    console.error('createForm error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal menyimpan draf formulir.',
    });
  } finally {
    if (connection) connection.release();
  }
};

/**
 * Updates an existing draft competency form and refreshes its course snapshot.
 */
const updateForm = async (req, res) => {
  const formId = Number.parseInt(req.params.id, 10);
  const {
    jurusan = 'Teknik Informatika',
    prodi = 'D3 Teknik Informatika',
    academicYear,
    semester,
    curriculum,
    startDate,
    endDate,
    courses = [],
  } = req.body || {};

  if (!formId) {
    return res.status(400).json({ status: 'error', message: 'ID formulir tidak valid.' });
  }

  if (!academicYear || !VALID_SEMESTERS.includes(semester) || !curriculum || !startDate || !endDate) {
    return res.status(400).json({
      status: 'error',
      message: 'Periode, kurikulum, dan tanggal pengisian wajib diisi.',
    });
  }

  let connection;
  try {
    const [existingRows] = await pool.query(
      'SELECT id, status FROM formulir_kompetensi WHERE id = ? LIMIT 1',
      [formId]
    );

    if (!existingRows[0]) {
      return res.status(404).json({ status: 'error', message: 'Formulir tidak ditemukan.' });
    }

    if (existingRows[0].status === 'Dipublikasikan') {
      return res.status(400).json({
        status: 'error',
        message: 'Formulir yang sudah dipublikasikan tidak dapat diubah.',
      });
    }

    connection = await pool.getConnection();
    await connection.beginTransaction();

    await connection.query(
      `UPDATE formulir_kompetensi
       SET jurusan = ?, prodi = ?, academic_year = ?, semester = ?, curriculum = ?, start_date = ?, end_date = ?
       WHERE id = ?`,
      [jurusan, prodi, academicYear, semester, curriculum, startDate, endDate, formId]
    );

    await connection.query('DELETE FROM formulir_mata_kuliah WHERE form_id = ?', [formId]);

    for (const c of courses) {
      await connection.query(
        `INSERT INTO formulir_mata_kuliah (form_id, course_id, code, name, semester, sks, description)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          formId,
          Number.isInteger(Number(c.id)) ? Number(c.id) : null,
          c.code,
          c.name,
          Number(c.semester) || 1,
          Number(c.sks) || 2,
          c.description || c.deskripsi || '',
        ]
      );
    }

    await connection.commit();

    const [formRows] = await pool.query(
      'SELECT id, jurusan, prodi, academic_year, semester, curriculum, start_date, end_date, status FROM formulir_kompetensi WHERE id = ? LIMIT 1',
      [formId]
    );
    const [courseRows] = await pool.query(
      'SELECT id, form_id, course_id, code, name, semester, sks, description FROM formulir_mata_kuliah WHERE form_id = ?',
      [formId]
    );

    return res.json({
      status: 'success',
      form: mapFormRow(formRows[0], courseRows),
    });
  } catch (error) {
    if (connection) await connection.rollback();
    console.error('updateForm error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal memperbarui formulir kompetensi.',
    });
  } finally {
    if (connection) connection.release();
  }
};

/**
 * Publishes a draft competency form so lecturers can fill it out.
 */
const publishForm = async (req, res) => {
  const formId = Number.parseInt(req.params.id, 10);

  if (!formId) {
    return res.status(400).json({ status: 'error', message: 'ID formulir tidak valid.' });
  }

  try {
    const [existingRows] = await pool.query(
      'SELECT id, status FROM formulir_kompetensi WHERE id = ? LIMIT 1',
      [formId]
    );

    if (!existingRows[0]) {
      return res.status(404).json({ status: 'error', message: 'Formulir tidak ditemukan.' });
    }

    await pool.query("UPDATE formulir_kompetensi SET status = 'Dipublikasikan' WHERE id = ?", [formId]);

    const [formRows] = await pool.query(
      'SELECT id, jurusan, prodi, academic_year, semester, curriculum, start_date, end_date, status FROM formulir_kompetensi WHERE id = ? LIMIT 1',
      [formId]
    );
    const [courseRows] = await pool.query(
      'SELECT id, form_id, course_id, code, name, semester, sks, description FROM formulir_mata_kuliah WHERE form_id = ?',
      [formId]
    );

    return res.json({
      status: 'success',
      form: mapFormRow(formRows[0], courseRows),
    });
  } catch (error) {
    console.error('publishForm error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal mempublikasikan formulir.',
    });
  }
};

/**
 * Deletes a draft competency form (cascade deletes its attached courses).
 */
const deleteForm = async (req, res) => {
  const formId = Number.parseInt(req.params.id, 10);

  if (!formId) {
    return res.status(400).json({ status: 'error', message: 'ID formulir tidak valid.' });
  }

  try {
    const [existingRows] = await pool.query(
      'SELECT id, status FROM formulir_kompetensi WHERE id = ? LIMIT 1',
      [formId]
    );

    if (!existingRows[0]) {
      return res.status(404).json({ status: 'error', message: 'Formulir tidak ditemukan.' });
    }

    if (existingRows[0].status === 'Dipublikasikan') {
      return res.status(400).json({
        status: 'error',
        message: 'Formulir yang sudah dipublikasikan tidak dapat dihapus.',
      });
    }

    await pool.query('DELETE FROM formulir_kompetensi WHERE id = ?', [formId]);

    return res.json({ status: 'success', id: formId });
  } catch (error) {
    console.error('deleteForm error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal menghapus formulir.',
    });
  }
};

/**
 * Fetches competency recap for both Dosen pengajar and Dosen wali filtered by period and curriculum.
 */
const getRecap = async (req, res) => {
  const {
    jurusan = 'Teknik Informatika',
    prodi = 'D3 Teknik Informatika',
    academicYear = '2026/2027',
    semester = 'Ganjil',
    curriculum = 'Kurikulum 2026',
  } = req.query;

  try {
    const semMod = semester === 'Genap' ? 0 : 1;
    const [courseRows] = await pool.query(
      `SELECT name FROM mata_kuliah
       WHERE jurusan = ? AND prodi = ? AND academic_year = ? AND curriculum = ? AND MOD(semester, 2) = ?
       ORDER BY semester ASC, sort_order ASC, id ASC`,
      [jurusan, prodi, academicYear, curriculum, semMod]
    );

    const [teacherRows] = await pool.query(
      `SELECT id, lecturer_name, lecturer_nip, course_name, score, status
       FROM nilai_kompetensi_pengajar
       WHERE jurusan = ? AND prodi = ? AND academic_year = ? AND semester = ? AND curriculum = ?
       ORDER BY id ASC`,
      [jurusan, prodi, academicYear, semester, curriculum]
    );

    const teacherMap = new Map();
    const scoreCourseNames = [];

    for (const row of teacherRows) {
      if (!scoreCourseNames.includes(row.course_name)) {
        scoreCourseNames.push(row.course_name);
      }

      const key = row.lecturer_nip;
      if (!teacherMap.has(key)) {
        teacherMap.set(key, {
          id: teacherMap.size + 1,
          name: row.lecturer_name,
          nip: row.lecturer_nip,
          status: row.status,
          scores: row.status === 'Terisi' ? {} : null,
        });
      }

      const entry = teacherMap.get(key);
      if (row.status === 'Terisi' && row.score !== null) {
        if (!entry.scores) entry.scores = {};
        entry.scores[row.course_name] = row.score;
        entry.status = 'Terisi';
      }
    }

    const courses =
      courseRows.length > 0 ? courseRows.map((c) => c.name) : scoreCourseNames;

    const [advisorRows] = await pool.query(
      `SELECT id, lecturer_name, lecturer_nip, aspect_a, aspect_b, aspect_c, aspect_d, aspect_e, aspect_f, status
       FROM nilai_kompetensi_wali
       WHERE jurusan = ? AND prodi = ? AND academic_year = ? AND semester = ? AND curriculum = ?
       ORDER BY id ASC`,
      [jurusan, prodi, academicYear, semester, curriculum]
    );

    const advisorRecap = advisorRows.map((row, idx) => ({
      id: idx + 1,
      name: row.lecturer_name,
      nip: row.lecturer_nip,
      status: row.status,
      scores:
        row.status === 'Terisi'
          ? {
              A: row.aspect_a,
              B: row.aspect_b,
              C: row.aspect_c,
              D: row.aspect_d,
              E: row.aspect_e,
              F: row.aspect_f,
            }
          : null,
    }));

    return res.json({
      status: 'success',
      courses,
      teacherRecap: Array.from(teacherMap.values()),
      advisorRecap,
    });
  } catch (error) {
    console.error('getRecap error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal memuat rekap kompetensi.',
    });
  }
};

module.exports = {
  getKpsCourses,
  getForms,
  createForm,
  updateForm,
  publishForm,
  deleteForm,
  getRecap,
};
