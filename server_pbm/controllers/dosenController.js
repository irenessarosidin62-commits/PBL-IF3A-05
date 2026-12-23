const pool = require('../config/db');
const {
  getProdisByJurusan,
  getPeriodDeadlineInfo,
} = require('../constants/laboranDefaults');

const ADVISOR_ASPECT_KEYS = ['A', 'B', 'C', 'D', 'E', 'F'];

let ensureTablesPromise = null;
const ensureDosenSchema = async () => {
  if (!ensureTablesPromise) {
    ensureTablesPromise = pool
      .query(
        `CREATE TABLE IF NOT EXISTS status_prodi_dosen (
          id INT AUTO_INCREMENT PRIMARY KEY,
          user_id INT NOT NULL,
          jurusan VARCHAR(100) NOT NULL DEFAULT 'Teknik Informatika',
          academic_year VARCHAR(20) NOT NULL,
          semester ENUM('Ganjil', 'Genap') NOT NULL,
          prodi VARCHAR(120) NOT NULL,
          is_skipped TINYINT(1) NOT NULL DEFAULT 0,
          is_submitted TINYINT(1) NOT NULL DEFAULT 0,
          submitted_at DATETIME NULL,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          UNIQUE KEY uniq_dosen_prodi_status (user_id, academic_year, semester, prodi),
          FOREIGN KEY (user_id) REFERENCES pengguna(id) ON DELETE CASCADE
        )`
      )
      .catch((err) => {
        ensureTablesPromise = null;
        throw err;
      });
  }
  return ensureTablesPromise;
};

const resolveDosenIdentity = async (reqUser) => {
  const [rows] = await pool.query(
    'SELECT id, name, nip, nik, jurusan, prodi FROM pengguna WHERE id = ? LIMIT 1',
    [reqUser.id]
  );
  const dbUser = rows[0];
  const name = dbUser?.name || reqUser.name || 'Dosen';
  const nip = dbUser?.nip || reqUser.nip || '';
  const nik = dbUser?.nik || nip;
  const jurusan = dbUser?.jurusan || reqUser.jurusan || 'Teknik Informatika';
  const prodi = dbUser?.prodi || 'D3 Teknik Informatika';
  const lecturerNip = nik || nip;
  const matchNips = [...new Set([nip, nik].map((v) => String(v || '').trim()).filter(Boolean))];

  return {
    userId: reqUser.id,
    name,
    nip,
    nik,
    lecturerNip,
    matchNips,
    jurusan,
    prodi,
  };
};

const parseTeacherScoreOrNull = (val) => {
  if (val === null || val === undefined || val === '' || val === '-') {
    return null;
  }
  const num = Number(val);
  if (!Number.isInteger(num) || num < 0 || num > 8) return null;
  return num;
};

const parseWaliScoreOrNull = (val) => {
  if (val === null || val === undefined || val === '' || val === '-') {
    return null;
  }
  const num = Number(val);
  if (!Number.isInteger(num) || num < 1 || num > 5) return null;
  return num;
};

const buildUserMatchClause = (matchNips) => {
  if (matchNips.length === 0) {
    return { clause: 'user_id = ?', params: [] };
  }
  const placeholders = matchNips.map(() => '?').join(', ');
  return {
    clause: `(user_id = ? OR lecturer_nip IN (${placeholders}))`,
    params: matchNips,
  };
};

const getCompetencies = async (req, res) => {
  const academicYear = (req.query.academicYear || '2026/2027').trim();
  const semester = req.query.semester === 'Genap' ? 'Genap' : 'Ganjil';
  const isOdd = semester === 'Ganjil';

  try {
    await ensureDosenSchema();
    const identity = await resolveDosenIdentity(req.user);
    const prodis = getProdisByJurusan(identity.jurusan);
    const deadlineInfo = getPeriodDeadlineInfo(academicYear, semester);

    // 1. Ambil mata kuliah resmi KPS dari database untuk jurusan & semester ini
    const [kpsCourses] = await pool.query(
      `SELECT id, code, name, description, semester, sks, prodi, academic_year, curriculum
       FROM mata_kuliah
       WHERE jurusan = ? AND academic_year = ? AND MOD(semester, 2) = ?
       ORDER BY semester ASC, code ASC`,
      [identity.jurusan, academicYear, isOdd ? 1 : 0]
    );

    // 2. Sertakan mata kuliah dari formulir TU yang sudah dipublikasikan jika ada tambahan
    const [publishedFormCourses] = await pool.query(
      `SELECT fmk.course_id AS id, fmk.code, fmk.name, fmk.description, fmk.semester, fmk.sks, fk.prodi
       FROM formulir_mata_kuliah fmk
       INNER JOIN formulir_kompetensi fk ON fk.id = fmk.form_id
       WHERE fk.jurusan = ? AND fk.academic_year = ? AND fk.semester = ? AND fk.status = 'Dipublikasikan'
       ORDER BY fmk.semester ASC, fmk.code ASC`,
      [identity.jurusan, academicYear, semester]
    );

    // 3. Ambil nilai kompetensi pengajar milik dosen dari MySQL
    const userMatch = buildUserMatchClause(identity.matchNips);
    const [savedTeacherRows] = await pool.query(
      `SELECT id, prodi, course_name, score, status, updated_at
       FROM nilai_kompetensi_pengajar
       WHERE ${userMatch.clause} AND jurusan = ? AND academic_year = ? AND semester = ?
       ORDER BY updated_at DESC, id DESC`,
      [identity.userId, ...userMatch.params, identity.jurusan, academicYear, semester]
    );

    // 4. Ambil nilai sebelumnya (periode lalu) sebagai referensi "Dari semester lalu"
    const [prevTeacherRows] = await pool.query(
      `SELECT prodi, course_name, score
       FROM nilai_kompetensi_pengajar
       WHERE ${userMatch.clause} AND jurusan = ? AND academic_year <> ? AND score IS NOT NULL
       ORDER BY updated_at DESC, id DESC`,
      [identity.userId, ...userMatch.params, identity.jurusan, academicYear]
    );

    // 5. Ambil nilai kompetensi dosen wali milik dosen dari MySQL
    const [savedWaliRows] = await pool.query(
      `SELECT id, aspect_a, aspect_b, aspect_c, aspect_d, aspect_e, aspect_f, status, updated_at
       FROM nilai_kompetensi_wali
       WHERE ${userMatch.clause} AND jurusan = ? AND academic_year = ? AND semester = ?
       ORDER BY updated_at DESC, id DESC
       LIMIT 1`,
      [identity.userId, ...userMatch.params, identity.jurusan, academicYear, semester]
    );

    // 6. Ambil status skip & pengiriman per prodi milik dosen
    const [statusRows] = await pool.query(
      `SELECT prodi, is_skipped, is_submitted, submitted_at
       FROM status_prodi_dosen
       WHERE user_id = ? AND academic_year = ? AND semester = ?`,
      [identity.userId, academicYear, semester]
    );

    const scoreMap = new Map();
    for (const r of savedTeacherRows) {
      const key = `${String(r.prodi || '').trim()}||${String(r.course_name || '').trim().toLowerCase()}`;
      if (!scoreMap.has(key)) {
        scoreMap.set(key, r.score);
      }
    }

    const prevScoreMap = new Map();
    for (const r of prevTeacherRows) {
      const key = `${String(r.prodi || '').trim()}||${String(r.course_name || '').trim().toLowerCase()}`;
      if (!prevScoreMap.has(key)) {
        prevScoreMap.set(key, r.score);
      }
    }

    const coursesByProdi = {};
    prodis.forEach((p) => {
      coursesByProdi[p] = [];
    });

    const seenByProdi = new Map();
    const attachCourse = (row) => {
      const prodiName = row.prodi;
      if (!coursesByProdi[prodiName]) {
        coursesByProdi[prodiName] = [];
      }
      if (!seenByProdi.has(prodiName)) {
        seenByProdi.set(prodiName, new Set());
      }
      const codeKey = String(row.code || row.name).trim().toUpperCase();
      if (seenByProdi.get(prodiName).has(codeKey)) return;
      seenByProdi.get(prodiName).add(codeKey);

      const scoreLookupKey = `${prodiName.trim()}||${String(row.name || '').trim().toLowerCase()}`;
      const savedScore = scoreMap.get(scoreLookupKey);
      const prevScore = prevScoreMap.get(scoreLookupKey);

      coursesByProdi[prodiName].push({
        id: row.id || `${prodiName}-${codeKey}`,
        code: row.code,
        name: row.name,
        semester: Number(row.semester),
        sks: Number(row.sks) || 2,
        description: row.description || '',
        previousScore:
          prevScore !== null && prevScore !== undefined ? String(prevScore) : null,
        score:
          savedScore !== null && savedScore !== undefined ? String(savedScore) : null,
      });
    };

    kpsCourses.forEach(attachCourse);
    publishedFormCourses.forEach(attachCourse);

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

    const waliRow = savedWaliRows[0] || null;
    const waliScores = {
      A:
        waliRow?.aspect_a !== null && waliRow?.aspect_a !== undefined
          ? String(waliRow.aspect_a)
          : null,
      B:
        waliRow?.aspect_b !== null && waliRow?.aspect_b !== undefined
          ? String(waliRow.aspect_b)
          : null,
      C:
        waliRow?.aspect_c !== null && waliRow?.aspect_c !== undefined
          ? String(waliRow.aspect_c)
          : null,
      D:
        waliRow?.aspect_d !== null && waliRow?.aspect_d !== undefined
          ? String(waliRow.aspect_d)
          : null,
      E:
        waliRow?.aspect_e !== null && waliRow?.aspect_e !== undefined
          ? String(waliRow.aspect_e)
          : null,
      F:
        waliRow?.aspect_f !== null && waliRow?.aspect_f !== undefined
          ? String(waliRow.aspect_f)
          : null,
    };

    return res.json({
      status: 'success',
      dosenProfile: {
        id: identity.userId,
        name: identity.name,
        nip: identity.nip,
        nik: identity.nik,
        jurusan: identity.jurusan,
        prodi: identity.prodi,
      },
      prodis,
      coursesByProdi,
      skippedProdis,
      waliScores,
      submittedAt,
      deadlineInfo,
    });
  } catch (error) {
    console.error('dosenController.getCompetencies error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal memuat data matriks kompetensi dosen dari database.',
    });
  }
};

const resolveMatchingFormId = async (conn, { jurusan, prodi, academicYear, semester }) => {
  const [rows] = await conn.query(
    `SELECT id FROM formulir_kompetensi
     WHERE jurusan = ? AND prodi = ? AND academic_year = ? AND semester = ?
     ORDER BY id DESC LIMIT 1`,
    [jurusan, prodi, academicYear, semester]
  );
  return rows[0]?.id || null;
};

const persistDosenCompetencies = async (
  conn,
  {
    identity,
    academicYear,
    semester,
    curriculum = 'Kurikulum 2026',
    prodis,
    coursesByProdi,
    skippedProdis,
    waliScores,
    markSubmitted,
  }
) => {
  const nowStr = new Date().toISOString().slice(0, 19).replace('T', ' ');
  const userMatch = buildUserMatchClause(identity.matchNips);
  const targetStatus = markSubmitted ? 'Terisi' : 'Belum menginput';

  // 1. Simpan seluruh nilai mata kuliah ke tabel nilai_kompetensi_pengajar
  for (const prodi of prodis) {
    const list = Array.isArray(coursesByProdi?.[prodi])
      ? coursesByProdi[prodi]
      : [];
    const formId = await resolveMatchingFormId(conn, {
      jurusan: identity.jurusan,
      prodi,
      academicYear,
      semester,
    });

    for (const c of list) {
      const numericScore = parseTeacherScoreOrNull(c.score);
      const courseName = String(c.name || '').trim();
      if (!courseName) continue;

      const [existing] = await conn.query(
        `SELECT id, status FROM nilai_kompetensi_pengajar
         WHERE ${userMatch.clause} AND jurusan = ? AND prodi = ? AND academic_year = ? AND semester = ? AND course_name = ?
         ORDER BY id DESC LIMIT 1`,
        [
          identity.userId,
          ...userMatch.params,
          identity.jurusan,
          prodi,
          academicYear,
          semester,
          courseName,
        ]
      );

      if (existing[0]) {
        const nextRowStatus =
          existing[0].status === 'Terisi' || markSubmitted
            ? 'Terisi'
            : 'Belum menginput';
        await conn.query(
          `UPDATE nilai_kompetensi_pengajar
           SET user_id = ?, lecturer_name = ?, lecturer_nip = ?, form_id = COALESCE(?, form_id), score = ?, status = ?
           WHERE id = ?`,
          [
            identity.userId,
            identity.name,
            identity.lecturerNip,
            formId,
            numericScore,
            nextRowStatus,
            existing[0].id,
          ]
        );
      } else if (numericScore !== null || markSubmitted) {
        await conn.query(
          `INSERT INTO nilai_kompetensi_pengajar
            (form_id, user_id, lecturer_name, lecturer_nip, jurusan, prodi, academic_year, semester, curriculum, course_name, score, status)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            formId,
            identity.userId,
            identity.name,
            identity.lecturerNip,
            identity.jurusan,
            prodi,
            academicYear,
            semester,
            curriculum,
            courseName,
            numericScore,
            targetStatus,
          ]
        );
      }
    }

    const isSkipped = skippedProdis && skippedProdis[prodi] ? 1 : 0;
    await conn.query(
      `INSERT INTO status_prodi_dosen
        (user_id, jurusan, academic_year, semester, prodi, is_skipped, is_submitted, submitted_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         is_skipped = VALUES(is_skipped),
         is_submitted = IF(VALUES(is_submitted) = 1, 1, is_submitted),
         submitted_at = IF(VALUES(is_submitted) = 1, VALUES(submitted_at), submitted_at)`,
      [
        identity.userId,
        identity.jurusan,
        academicYear,
        semester,
        prodi,
        isSkipped,
        markSubmitted ? 1 : 0,
        markSubmitted ? nowStr : null,
      ]
    );
  }

  // 2. Simpan aspek kompetensi dosen wali (A-F) ke tabel nilai_kompetensi_wali
  const primaryProdi = prodis[0] || 'D3 Teknik Informatika';
  const primaryFormId = await resolveMatchingFormId(conn, {
    jurusan: identity.jurusan,
    prodi: primaryProdi,
    academicYear,
    semester,
  });

  const aspectValues = ADVISOR_ASPECT_KEYS.map((key) =>
    parseWaliScoreOrNull(waliScores?.[key])
  );
  const hasAnyWaliValue = aspectValues.some((v) => v !== null);

  const [existingWali] = await conn.query(
    `SELECT id, status FROM nilai_kompetensi_wali
     WHERE ${userMatch.clause} AND jurusan = ? AND academic_year = ? AND semester = ?
     ORDER BY id DESC LIMIT 1`,
    [identity.userId, ...userMatch.params, identity.jurusan, academicYear, semester]
  );

  if (existingWali[0]) {
    const nextWaliStatus =
      existingWali[0].status === 'Terisi' || markSubmitted
        ? 'Terisi'
        : 'Belum menginput';
    await conn.query(
      `UPDATE nilai_kompetensi_wali
       SET user_id = ?, lecturer_name = ?, lecturer_nip = ?, form_id = COALESCE(?, form_id),
           aspect_a = ?, aspect_b = ?, aspect_c = ?, aspect_d = ?, aspect_e = ?, aspect_f = ?, status = ?
       WHERE id = ?`,
      [
        identity.userId,
        identity.name,
        identity.lecturerNip,
        primaryFormId,
        ...aspectValues,
        nextWaliStatus,
        existingWali[0].id,
      ]
    );
  } else if (hasAnyWaliValue || markSubmitted) {
    await conn.query(
      `INSERT INTO nilai_kompetensi_wali
        (form_id, user_id, lecturer_name, lecturer_nip, jurusan, prodi, academic_year, semester, curriculum,
         aspect_a, aspect_b, aspect_c, aspect_d, aspect_e, aspect_f, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        primaryFormId,
        identity.userId,
        identity.name,
        identity.lecturerNip,
        identity.jurusan,
        primaryProdi,
        academicYear,
        semester,
        curriculum,
        ...aspectValues,
        targetStatus,
      ]
    );
  }

  return nowStr;
};

const saveDraft = async (req, res) => {
  const academicYear = (req.body?.academicYear || '2026/2027').trim();
  const semester = req.body?.semester === 'Genap' ? 'Genap' : 'Ganjil';
  const coursesByProdi = req.body?.coursesByProdi || {};
  const skippedProdis = req.body?.skippedProdis || {};
  const waliScores = req.body?.waliScores || {};

  const deadlineInfo = getPeriodDeadlineInfo(academicYear, semester);
  if (deadlineInfo.isExpired) {
    return res.status(400).json({
      status: 'error',
      message: 'Batas pengisian telah lewat. Formulir sekarang bersifat hanya baca.',
    });
  }

  const conn = await pool.getConnection();
  try {
    await ensureDosenSchema();
    const identity = await resolveDosenIdentity(req.user);
    const prodis = getProdisByJurusan(identity.jurusan);

    await conn.beginTransaction();
    await persistDosenCompetencies(conn, {
      identity,
      academicYear,
      semester,
      prodis,
      coursesByProdi,
      skippedProdis,
      waliScores,
      markSubmitted: false,
    });
    await conn.commit();

    return res.json({
      status: 'success',
      message: 'Draf matriks kompetensi berhasil disimpan ke database.',
    });
  } catch (error) {
    await conn.rollback();
    console.error('dosenController.saveDraft error:', error);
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
  const waliScores = req.body?.waliScores || {};

  const deadlineInfo = getPeriodDeadlineInfo(academicYear, semester);
  if (deadlineInfo.isExpired) {
    return res.status(400).json({
      status: 'error',
      message: 'Batas pengisian telah lewat. Formulir tidak dapat dikirim.',
    });
  }

  const conn = await pool.getConnection();
  try {
    await ensureDosenSchema();
    const identity = await resolveDosenIdentity(req.user);
    const prodis = getProdisByJurusan(identity.jurusan);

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
      return list.some((c) => parseTeacherScoreOrNull(c.score) === null);
    });

    if (incompleteProdi) {
      return res.status(400).json({
        status: 'error',
        message: `Masih ada mata kuliah yang belum diisi pada program studi ${incompleteProdi}.`,
      });
    }

    const incompleteWaliAspect = ADVISOR_ASPECT_KEYS.find(
      (key) => parseWaliScoreOrNull(waliScores?.[key]) === null
    );
    if (incompleteWaliAspect) {
      return res.status(400).json({
        status: 'error',
        message: `Aspek Dosen Wali ${incompleteWaliAspect} belum dipilih.`,
      });
    }

    await conn.beginTransaction();
    const submittedAt = await persistDosenCompetencies(conn, {
      identity,
      academicYear,
      semester,
      prodis,
      coursesByProdi,
      skippedProdis,
      waliScores,
      markSubmitted: true,
    });
    await conn.query(
      'UPDATE pengguna SET has_competency_record = 1 WHERE id = ?',
      [identity.userId]
    );
    await conn.commit();

    return res.json({
      status: 'success',
      submittedAt,
      message: 'Penilaian kompetensi berhasil dikirim!',
    });
  } catch (error) {
    await conn.rollback();
    console.error('dosenController.submitCompetencies error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal mengirim formulir kompetensi.',
    });
  } finally {
    conn.release();
  }
};

module.exports = {
  getCompetencies,
  saveDraft,
  submitCompetencies,
};
