const pool = require('../config/db');
const {
  getProdisByJurusan,
  getPeriodDeadlineInfo,
} = require('../constants/laboranDefaults');
const {
  ACTIVE_PERIOD,
  isCourseAllowedForProdiAndSemester,
  makeNameOnlyEquivalenceKey,
  loadEquivalenceMaps,
} = require('../utils/competencyHelpers');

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
          is_visited TINYINT(1) NOT NULL DEFAULT 0,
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

/**
 * Mengambil riwayat periode sejenis terakhir (Ganjil->Ganjil / Genap->Genap)
 * dengan membaca tabel lama nilai_pengajar dan tabel nilai_kompetensi_pengajar.
 * Jika ada data ganda, nilai terbaru dari nilai_kompetensi_pengajar diprioritaskan.
 * Data yang berstatus Dilewati (is_skipped = 1 / status = 'Dilewati') tidak disalin.
 */
const findPreviousDosenScores = async (connOrPool, { identity, academicYear, semester }) => {
  const db = connOrPool || pool;
  const userMatch = buildUserMatchClause(identity.matchNips);

  const [nkpYears] = await db.query(
    `SELECT DISTINCT academic_year
     FROM nilai_kompetensi_pengajar
     WHERE ${userMatch.clause} AND jurusan = ? AND academic_year < ? AND semester = ?
       AND is_skipped = 0 AND status = 'Terisi' AND score IS NOT NULL`,
    [identity.userId, ...userMatch.params, identity.jurusan, academicYear, semester]
  );

  const [npYears] = await db.query(
    `SELECT DISTINCT np.academic_year
     FROM nilai_pengajar np
     INNER JOIN mata_kuliah mk ON mk.id = np.mata_kuliah_id
     WHERE np.user_id = ? AND mk.jurusan = ? AND np.academic_year < ? AND np.semester = ?
       AND np.score IS NOT NULL`,
    [identity.userId, identity.jurusan, academicYear, semester]
  );

  const candidateYears = [
    ...new Set([
      ...nkpYears.map((r) => r.academic_year),
      ...npYears.map((r) => r.academic_year),
    ]),
  ]
    .filter(Boolean)
    .sort()
    .reverse();

  for (const prevYear of candidateYears) {
    const scoreMap = new Map();

    // 1. Baca dari tabel lama nilai_pengajar terlebih dahulu
    const [npRows] = await db.query(
      `SELECT mk.prodi, mk.name AS course_name, np.score
       FROM nilai_pengajar np
       INNER JOIN mata_kuliah mk ON mk.id = np.mata_kuliah_id
       WHERE np.user_id = ? AND mk.jurusan = ? AND np.academic_year = ? AND np.semester = ?
         AND np.score IS NOT NULL
       ORDER BY np.updated_at ASC, np.id ASC`,
      [identity.userId, identity.jurusan, prevYear, semester]
    );

    for (const r of npRows) {
      const key = makeNameOnlyEquivalenceKey(r.prodi, r.course_name);
      scoreMap.set(key, {
        score: Number(r.score),
        source: 'nilai_pengajar',
      });
    }

    // 2. Timpa dengan data terbaru dari nilai_kompetensi_pengajar (dan hapus jika dulu Dilewati)
    const [nkpRows] = await db.query(
      `SELECT prodi, course_name, score, is_skipped, status
       FROM nilai_kompetensi_pengajar
       WHERE ${userMatch.clause} AND jurusan = ? AND academic_year = ? AND semester = ?
       ORDER BY updated_at ASC, id ASC`,
      [identity.userId, ...userMatch.params, identity.jurusan, prevYear, semester]
    );

    for (const r of nkpRows) {
      const key = makeNameOnlyEquivalenceKey(r.prodi, r.course_name);
      if (r.is_skipped || r.status === 'Dilewati') {
        scoreMap.delete(key);
      } else if (r.score !== null && r.score !== undefined && r.status === 'Terisi') {
        scoreMap.set(key, {
          score: Number(r.score),
          source: 'nilai_kompetensi_pengajar',
        });
      }
    }

    if (scoreMap.size > 0) {
      return {
        hasData: true,
        academicYear: prevYear,
        semester,
        count: scoreMap.size,
        scoreMap,
      };
    }
  }

  return {
    hasData: false,
    academicYear: null,
    semester,
    count: 0,
    scoreMap: new Map(),
  };
};

const loadDosenPeriodCourses = async (connOrPool, { identity, academicYear, semester }) => {
  const db = connOrPool || pool;
  const isOdd = semester === 'Ganjil';

  const [kpsCourses] = await db.query(
    `SELECT id, code, name, description, semester, sks, prodi, academic_year, curriculum
     FROM mata_kuliah
     WHERE jurusan = ? AND academic_year = ? AND MOD(semester, 2) = ?
     ORDER BY semester ASC, sort_order ASC, id ASC`,
    [identity.jurusan, academicYear, isOdd ? 1 : 0]
  );

  const [publishedFormCourses] = await db.query(
    `SELECT fmk.course_id AS id, fmk.code, fmk.name, fmk.description, fmk.semester, fmk.sks, fk.prodi
     FROM formulir_mata_kuliah fmk
     INNER JOIN formulir_kompetensi fk ON fk.id = fmk.form_id
     WHERE fk.jurusan = ? AND fk.academic_year = ? AND fk.semester = ? AND fk.status = 'Dipublikasikan'
     ORDER BY fmk.semester ASC, fmk.id ASC`,
    [identity.jurusan, academicYear, semester]
  );

  return { kpsCourses, publishedFormCourses };
};

const buildDosenPeriodPayload = async (connOrPool, { identity, academicYear, semester }) => {
  const db = connOrPool || pool;
  const prodis = getProdisByJurusan(identity.jurusan);
  const deadlineInfo = getPeriodDeadlineInfo(academicYear, semester);
  const equivalenceMaps = await loadEquivalenceMaps(db, identity.jurusan);

  const { kpsCourses, publishedFormCourses } = await loadDosenPeriodCourses(db, {
    identity,
    academicYear,
    semester,
  });

  const userMatch = buildUserMatchClause(identity.matchNips);
  const [savedTeacherRows] = await db.query(
    `SELECT id, prodi, course_name, score, is_skipped, from_previous, status, updated_at
     FROM nilai_kompetensi_pengajar
     WHERE ${userMatch.clause} AND jurusan = ? AND academic_year = ? AND semester = ?
     ORDER BY updated_at DESC, id DESC`,
    [identity.userId, ...userMatch.params, identity.jurusan, academicYear, semester]
  );

  const previousScoresInfo = await findPreviousDosenScores(db, {
    identity,
    academicYear,
    semester,
  });

  const [savedWaliRows] = await db.query(
    `SELECT id, aspect_a, aspect_b, aspect_c, aspect_d, aspect_e, aspect_f, status, updated_at
     FROM nilai_kompetensi_wali
     WHERE ${userMatch.clause} AND jurusan = ? AND academic_year = ? AND semester = ?
     ORDER BY updated_at DESC, id DESC
     LIMIT 1`,
    [identity.userId, ...userMatch.params, identity.jurusan, academicYear, semester]
  );

  const [statusRows] = await db.query(
    `SELECT prodi, is_skipped, is_visited, is_submitted, submitted_at
     FROM status_prodi_dosen
     WHERE user_id = ? AND academic_year = ? AND semester = ?`,
    [identity.userId, academicYear, semester]
  );

  const savedMap = new Map();
  for (const r of savedTeacherRows) {
    const key = makeNameOnlyEquivalenceKey(r.prodi, r.course_name);
    if (!savedMap.has(key)) {
      savedMap.set(key, {
        score: r.score !== null && r.score !== undefined ? Number(r.score) : null,
        skipped: Boolean(r.is_skipped || r.status === 'Dilewati'),
        fromPrevious: Boolean(r.from_previous),
      });
    }
  }

  const coursesByProdi = {};
  prodis.forEach((p) => {
    coursesByProdi[p] = [];
  });

  const seenByProdi = new Map();
  const attachCourse = (row) => {
    const prodiName = row.prodi;
    if (!isCourseAllowedForProdiAndSemester(prodiName, row.semester, semester)) {
      return;
    }
    if (!coursesByProdi[prodiName]) {
      coursesByProdi[prodiName] = [];
    }
    if (!seenByProdi.has(prodiName)) {
      seenByProdi.set(prodiName, new Set());
    }
    const codeKey = `${String(row.code || '').trim().toUpperCase()}::${String(row.name || '').trim().toUpperCase()}`;
    if (seenByProdi.get(prodiName).has(codeKey)) return;
    seenByProdi.get(prodiName).add(codeKey);

    const lookupKey = makeNameOnlyEquivalenceKey(prodiName, row.name);
    const saved = savedMap.get(lookupKey);
    const prevEntry = previousScoresInfo.scoreMap.get(lookupKey);
    const eqMeta = equivalenceMaps.resolveForCourse({
      id: row.id,
      prodi: prodiName,
      code: row.code,
      name: row.name,
    });

    const isSkipped = saved ? saved.skipped : false;
    const scoreStr = saved && saved.score !== null ? String(saved.score) : null;

    coursesByProdi[prodiName].push({
      id: row.id || `${prodiName}-${codeKey}`,
      code: row.code,
      name: row.name,
      semester: Number(row.semester),
      sks: Number(row.sks) || 2,
      description: row.description || '',
      previousScore: prevEntry ? String(prevEntry.score) : null,
      score: isSkipped ? '0' : scoreStr,
      skipped: isSkipped,
      fromPrevious: saved ? saved.fromPrevious && !isSkipped : false,
      equivalenceGroupId: eqMeta.equivalenceGroupId,
      equivalentProdis: eqMeta.equivalentProdis,
      equivalentCourses: eqMeta.equivalentCourses,
    });
  };

  kpsCourses.forEach(attachCourse);
  publishedFormCourses.forEach(attachCourse);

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

  return {
    activePeriod: ACTIVE_PERIOD,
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
    visitedProdis,
    waliScores,
    submittedAt,
    deadlineInfo,
    previousPeriodInfo: {
      hasData: previousScoresInfo.hasData,
      academicYear: previousScoresInfo.academicYear,
      semester: previousScoresInfo.semester,
      count: previousScoresInfo.count,
    },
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

  try {
    await ensureDosenSchema();
    const identity = await resolveDosenIdentity(req.user);
    const payload = await buildDosenPeriodPayload(pool, {
      identity,
      academicYear,
      semester,
    });

    return res.json({
      status: 'success',
      ...payload,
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

const upsertTeacherCourseRow = async (
  conn,
  {
    identity,
    userMatch,
    prodi,
    academicYear,
    semester,
    curriculum = 'Kurikulum 2026',
    courseName,
    score,
    isSkipped,
    fromPrevious,
    formId,
  }
) => {
  const nextStatus = isSkipped
    ? 'Dilewati'
    : score !== null
      ? 'Terisi'
      : 'Belum menginput';

  const [existing] = await conn.query(
    `SELECT id FROM nilai_kompetensi_pengajar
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
    await conn.query(
      `UPDATE nilai_kompetensi_pengajar
       SET user_id = ?, lecturer_name = ?, lecturer_nip = ?, form_id = COALESCE(?, form_id),
           score = ?, is_skipped = ?, from_previous = ?, status = ?
       WHERE id = ?`,
      [
        identity.userId,
        identity.name,
        identity.lecturerNip,
        formId,
        score,
        isSkipped ? 1 : 0,
        fromPrevious ? 1 : 0,
        nextStatus,
        existing[0].id,
      ]
    );
  } else if (score !== null || isSkipped) {
    await conn.query(
      `INSERT INTO nilai_kompetensi_pengajar
        (form_id, user_id, lecturer_name, lecturer_nip, jurusan, prodi, academic_year, semester, curriculum, course_name, score, is_skipped, from_previous, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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
        score,
        isSkipped ? 1 : 0,
        fromPrevious ? 1 : 0,
        nextStatus,
      ]
    );
  }
};

const syncDosenEquivalenceOnSave = async (
  conn,
  { identity, userMatch, academicYear, semester, changedCourses }
) => {
  if (!changedCourses || changedCourses.length === 0) return;
  const equivalenceMaps = await loadEquivalenceMaps(conn, identity.jurusan);
  if (equivalenceMaps.membersByGroupId.size === 0) return;

  const syncedByGroup = new Map();
  for (const ch of changedCourses) {
    if (ch.isSkipped || ch.score === null) continue;
    const eqMeta = equivalenceMaps.resolveForCourse({
      id: ch.id,
      prodi: ch.prodi,
      code: ch.code,
      name: ch.name,
    });
    if (!eqMeta.equivalenceGroupId) continue;
    syncedByGroup.set(eqMeta.equivalenceGroupId, {
      score: ch.score,
      fromPrevious: Boolean(ch.fromPrevious),
    });
  }

  for (const [groupId, val] of syncedByGroup.entries()) {
    const members = equivalenceMaps.membersByGroupId.get(groupId) || [];
    for (const m of members) {
      const formId = await resolveMatchingFormId(conn, {
        jurusan: identity.jurusan,
        prodi: m.prodi,
        academicYear,
        semester,
      });
      await upsertTeacherCourseRow(conn, {
        identity,
        userMatch,
        prodi: m.prodi,
        academicYear,
        semester,
        courseName: m.name,
        score: val.score,
        isSkipped: false,
        fromPrevious: val.fromPrevious,
        formId,
      });
    }
  }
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
    visitedProdis,
    waliScores,
    markSubmitted,
  }
) => {
  const nowStr = new Date().toISOString().slice(0, 19).replace('T', ' ');
  const userMatch = buildUserMatchClause(identity.matchNips);

  const [existingDbRows] = await conn.query(
    `SELECT prodi, course_name, score, is_skipped, status
     FROM nilai_kompetensi_pengajar
     WHERE ${userMatch.clause} AND jurusan = ? AND academic_year = ? AND semester = ?`,
    [identity.userId, ...userMatch.params, identity.jurusan, academicYear, semester]
  );

  const dbStateMap = new Map();
  for (const r of existingDbRows) {
    dbStateMap.set(makeNameOnlyEquivalenceKey(r.prodi, r.course_name), {
      score: r.score !== null && r.score !== undefined ? Number(r.score) : null,
      isSkipped: Boolean(r.is_skipped || r.status === 'Dilewati'),
    });
  }

  const changedCourses = [];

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
      const courseName = String(c.name || '').trim();
      if (!courseName) continue;

      const isSkipped = Boolean(c.skipped);
      const numericScore = isSkipped ? 0 : parseTeacherScoreOrNull(c.score);
      const fromPrevious =
        !isSkipped && numericScore !== null && Boolean(c.fromPrevious);

      const prev = dbStateMap.get(makeNameOnlyEquivalenceKey(prodi, courseName));
      if (
        !prev ||
        prev.score !== numericScore ||
        prev.isSkipped !== isSkipped
      ) {
        changedCourses.push({
          id: c.id,
          prodi,
          code: c.code,
          name: courseName,
          score: numericScore,
          isSkipped,
          fromPrevious,
        });
      }

      await upsertTeacherCourseRow(conn, {
        identity,
        userMatch,
        prodi,
        academicYear,
        semester,
        curriculum,
        courseName,
        score: numericScore,
        isSkipped,
        fromPrevious,
        formId,
      });
    }

    const filteredList = list.filter((c) =>
      isCourseAllowedForProdiAndSemester(prodi, c.semester, semester)
    );
    const allSkipped =
      filteredList.length > 0 && filteredList.every((c) => Boolean(c.skipped));
    const isVisited = visitedProdis && visitedProdis[prodi] ? 1 : 0;

    await conn.query(
      `INSERT INTO status_prodi_dosen
        (user_id, jurusan, academic_year, semester, prodi, is_skipped, is_visited, is_submitted, submitted_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         is_skipped = VALUES(is_skipped),
         is_visited = GREATEST(is_visited, VALUES(is_visited)),
         is_submitted = IF(VALUES(is_submitted) = 1, 1, is_submitted),
         submitted_at = IF(VALUES(is_submitted) = 1, VALUES(submitted_at), submitted_at)`,
      [
        identity.userId,
        identity.jurusan,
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

  await syncDosenEquivalenceOnSave(conn, {
    identity,
    userMatch,
    academicYear,
    semester,
    changedCourses,
  });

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
  const targetWaliStatus = markSubmitted ? 'Terisi' : 'Belum menginput';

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
        targetWaliStatus,
      ]
    );
  }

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
    const userMatch = buildUserMatchClause(identity.matchNips);

    await conn.beginTransaction();

    const prevInfo = await findPreviousDosenScores(conn, {
      identity,
      academicYear,
      semester,
    });

    if (!prevInfo.hasData) {
      await conn.commit();
      const payload = await buildDosenPeriodPayload(conn, {
        identity,
        academicYear,
        semester,
      });
      return res.json({
        status: 'success',
        copiedCount: 0,
        sourcePeriod: null,
        message: `Tidak ada data semester ${semester.toLowerCase()} sebelumnya yang dapat disalin.`,
        ...payload,
      });
    }

    const currentPayload = await buildDosenPeriodPayload(conn, {
      identity,
      academicYear,
      semester,
    });
    const equivalenceMaps = await loadEquivalenceMaps(conn, identity.jurusan);

    let copiedCount = 0;
    const copiedChanges = [];

    for (const [prodi, list] of Object.entries(currentPayload.coursesByProdi || {})) {
      const formId = await resolveMatchingFormId(conn, {
        jurusan: identity.jurusan,
        prodi,
        academicYear,
        semester,
      });

      for (const c of list) {
        const isEmpty = (c.score === null || c.score === undefined) && !c.skipped;
        if (!isEmpty) continue;

        const prevEntry = prevInfo.scoreMap.get(
          makeNameOnlyEquivalenceKey(prodi, c.name)
        );
        if (!prevEntry) continue;

        await upsertTeacherCourseRow(conn, {
          identity,
          userMatch,
          prodi,
          academicYear,
          semester,
          courseName: c.name,
          score: prevEntry.score,
          isSkipped: false,
          fromPrevious: true,
          formId,
        });
        copiedCount += 1;
        copiedChanges.push({
          id: c.id,
          prodi,
          code: c.code,
          name: c.name,
          score: prevEntry.score,
        });
      }
    }

    // Sinkronkan hanya ke anggota kelompok setara yang masih kosong
    for (const ch of copiedChanges) {
      const eqMeta = equivalenceMaps.resolveForCourse(ch);
      if (!eqMeta.equivalenceGroupId) continue;
      const members = equivalenceMaps.membersByGroupId.get(eqMeta.equivalenceGroupId) || [];
      for (const m of members) {
        const existingInCurrent = (currentPayload.coursesByProdi?.[m.prodi] || []).find(
          (item) =>
            makeNameOnlyEquivalenceKey(m.prodi, item.name) ===
            makeNameOnlyEquivalenceKey(m.prodi, m.name)
        );
        if (!existingInCurrent) continue;
        const memberEmpty =
          (existingInCurrent.score === null || existingInCurrent.score === undefined) &&
          !existingInCurrent.skipped;
        const alreadyCopied = copiedChanges.some(
          (cc) =>
            makeNameOnlyEquivalenceKey(cc.prodi, cc.name) ===
            makeNameOnlyEquivalenceKey(m.prodi, m.name)
        );
        if (!memberEmpty || alreadyCopied) continue;

        const formId = await resolveMatchingFormId(conn, {
          jurusan: identity.jurusan,
          prodi: m.prodi,
          academicYear,
          semester,
        });
        await upsertTeacherCourseRow(conn, {
          identity,
          userMatch,
          prodi: m.prodi,
          academicYear,
          semester,
          courseName: m.name,
          score: ch.score,
          isSkipped: false,
          fromPrevious: true,
          formId,
        });
        copiedCount += 1;
      }
    }

    await conn.commit();

    const updatedPayload = await buildDosenPeriodPayload(conn, {
      identity,
      academicYear,
      semester,
    });

    return res.json({
      status: 'success',
      copiedCount,
      sourcePeriod: { academicYear: prevInfo.academicYear, semester },
      message:
        copiedCount > 0
          ? `${copiedCount} nilai berhasil disalin dari semester ${semester.toLowerCase()} ${prevInfo.academicYear}.`
          : 'Semua mata kuliah yang cocok sudah terisi atau dilewati.',
      ...updatedPayload,
    });
  } catch (error) {
    await conn.rollback();
    console.error('dosenController.usePreviousPeriod error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal menyalin data semester sebelumnya.',
    });
  } finally {
    conn.release();
  }
};

const saveDraft = async (req, res) => {
  const academicYear = (req.body?.academicYear || ACTIVE_PERIOD.academicYear).trim();
  const semester =
    req.body?.semester === 'Genap'
      ? 'Genap'
      : req.body?.semester === 'Ganjil'
        ? 'Ganjil'
        : ACTIVE_PERIOD.semester;
  const coursesByProdi = req.body?.coursesByProdi || {};
  const visitedProdis = req.body?.visitedProdis || {};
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
      visitedProdis,
      waliScores,
      markSubmitted: false,
    });
    await conn.commit();

    const payload = await buildDosenPeriodPayload(conn, {
      identity,
      academicYear,
      semester,
    });

    return res.json({
      status: 'success',
      message: 'Draf matriks kompetensi berhasil disimpan ke database.',
      ...payload,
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
  const academicYear = (req.body?.academicYear || ACTIVE_PERIOD.academicYear).trim();
  const semester =
    req.body?.semester === 'Genap'
      ? 'Genap'
      : req.body?.semester === 'Ganjil'
        ? 'Ganjil'
        : ACTIVE_PERIOD.semester;
  const coursesByProdi = req.body?.coursesByProdi || {};
  const visitedProdis = req.body?.visitedProdis || {};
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

    const incompleteProdi = prodis.find((prodiName) => {
      const list = (Array.isArray(coursesByProdi?.[prodiName])
        ? coursesByProdi[prodiName]
        : []
      ).filter((c) => isCourseAllowedForProdiAndSemester(prodiName, c.semester, semester));
      if (list.length === 0) return false;
      return list.some(
        (c) => !c.skipped && parseTeacherScoreOrNull(c.score) === null
      );
    });

    if (incompleteProdi) {
      return res.status(400).json({
        status: 'error',
        message: `Masih ada mata kuliah yang kosong pada program studi ${incompleteProdi}. Isi atau pilih "Lanjut tanpa mengisi".`,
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
      visitedProdis,
      waliScores,
      markSubmitted: true,
    });
    await conn.query(
      'UPDATE pengguna SET has_competency_record = 1 WHERE id = ?',
      [identity.userId]
    );
    await conn.commit();

    const payload = await buildDosenPeriodPayload(conn, {
      identity,
      academicYear,
      semester,
    });

    return res.json({
      status: 'success',
      submittedAt,
      message: 'Penilaian kompetensi berhasil dikirim!',
      ...payload,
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
  usePreviousPeriod,
  saveDraft,
  submitCompetencies,
};
