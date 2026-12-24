require('dotenv').config();
const pool = require('../config/db');
const { TI_ALL_COURSES } = require('../constants/tiCoursesCatalog');

const CREATE_TABLES_SQL = [
  `CREATE TABLE IF NOT EXISTS mata_kuliah (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(30) NOT NULL,
    name VARCHAR(150) NOT NULL,
    description TEXT NULL,
    semester TINYINT NOT NULL,
    sks TINYINT NOT NULL DEFAULT 2,
    sesi_teori TINYINT NOT NULL DEFAULT 14,
    sesi_praktik TINYINT NOT NULL DEFAULT 14,
    teori_luring TINYINT NOT NULL DEFAULT 14,
    teori_daring TINYINT NOT NULL DEFAULT 0,
    praktik_luring TINYINT NOT NULL DEFAULT 14,
    praktik_daring TINYINT NOT NULL DEFAULT 0,
    peserta INT NOT NULL DEFAULT 90,
    kelas_teori_luring TINYINT NOT NULL DEFAULT 3,
    kelas_praktik_luring TINYINT NOT NULL DEFAULT 3,
    peralatan TEXT NULL,
    jurusan VARCHAR(100) NOT NULL DEFAULT 'Teknik Informatika',
    prodi VARCHAR(120) NOT NULL DEFAULT 'D3 Teknik Informatika',
    academic_year VARCHAR(20) NOT NULL DEFAULT '2026/2027',
    curriculum VARCHAR(50) NOT NULL DEFAULT 'Kurikulum 2026',
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uniq_mk_prodi_sem_code_name (prodi, academic_year, curriculum, semester, code, name(80))
  )`,
  `CREATE TABLE IF NOT EXISTS formulir_kompetensi (
    id INT AUTO_INCREMENT PRIMARY KEY,
    jurusan VARCHAR(100) NOT NULL DEFAULT 'Teknik Informatika',
    prodi VARCHAR(120) NOT NULL DEFAULT 'D3 Teknik Informatika',
    academic_year VARCHAR(20) NOT NULL,
    semester ENUM('Ganjil', 'Genap') NOT NULL,
    curriculum VARCHAR(50) NOT NULL,
    start_date VARCHAR(20) NOT NULL,
    end_date VARCHAR(20) NOT NULL,
    status ENUM('Draf', 'Dipublikasikan') NOT NULL DEFAULT 'Draf',
    created_by INT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES pengguna(id) ON DELETE SET NULL
  )`,
  `CREATE TABLE IF NOT EXISTS formulir_mata_kuliah (
    id INT AUTO_INCREMENT PRIMARY KEY,
    form_id INT NOT NULL,
    course_id INT NULL,
    code VARCHAR(30) NOT NULL,
    name VARCHAR(150) NOT NULL,
    semester TINYINT NOT NULL,
    sks TINYINT NOT NULL,
    description TEXT NULL,
    FOREIGN KEY (form_id) REFERENCES formulir_kompetensi(id) ON DELETE CASCADE,
    FOREIGN KEY (course_id) REFERENCES mata_kuliah(id) ON DELETE SET NULL
  )`,
  `CREATE TABLE IF NOT EXISTS nilai_kompetensi_pengajar (
    id INT AUTO_INCREMENT PRIMARY KEY,
    form_id INT NULL,
    user_id INT NULL,
    lecturer_name VARCHAR(100) NOT NULL,
    lecturer_nip VARCHAR(50) NOT NULL,
    jurusan VARCHAR(100) NOT NULL DEFAULT 'Teknik Informatika',
    prodi VARCHAR(120) NOT NULL DEFAULT 'D3 Teknik Informatika',
    academic_year VARCHAR(20) NOT NULL DEFAULT '2026/2027',
    semester ENUM('Ganjil', 'Genap') NOT NULL DEFAULT 'Ganjil',
    curriculum VARCHAR(50) NOT NULL DEFAULT 'Kurikulum 2026',
    course_name VARCHAR(150) NOT NULL,
    score TINYINT NULL,
    status ENUM('Terisi', 'Belum menginput') NOT NULL DEFAULT 'Belum menginput',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (form_id) REFERENCES formulir_kompetensi(id) ON DELETE SET NULL,
    FOREIGN KEY (user_id) REFERENCES pengguna(id) ON DELETE SET NULL
  )`,
  `CREATE TABLE IF NOT EXISTS nilai_kompetensi_wali (
    id INT AUTO_INCREMENT PRIMARY KEY,
    form_id INT NULL,
    user_id INT NULL,
    lecturer_name VARCHAR(100) NOT NULL,
    lecturer_nip VARCHAR(50) NOT NULL,
    jurusan VARCHAR(100) NOT NULL DEFAULT 'Teknik Informatika',
    prodi VARCHAR(120) NOT NULL DEFAULT 'D3 Teknik Informatika',
    academic_year VARCHAR(20) NOT NULL DEFAULT '2026/2027',
    semester ENUM('Ganjil', 'Genap') NOT NULL DEFAULT 'Ganjil',
    curriculum VARCHAR(50) NOT NULL DEFAULT 'Kurikulum 2026',
    aspect_a TINYINT NULL,
    aspect_b TINYINT NULL,
    aspect_c TINYINT NULL,
    aspect_d TINYINT NULL,
    aspect_e TINYINT NULL,
    aspect_f TINYINT NULL,
    status ENUM('Terisi', 'Belum menginput') NOT NULL DEFAULT 'Belum menginput',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (form_id) REFERENCES formulir_kompetensi(id) ON DELETE SET NULL,
    FOREIGN KEY (user_id) REFERENCES pengguna(id) ON DELETE SET NULL
  )`,
];

const INITIAL_COURSES = TI_ALL_COURSES.map((c) => ({
  ...c,
  peserta: 90,
}));

const INITIAL_TEACHER_RECAP = [
  {
    name: 'Dwi Amalia Purnamasari',
    nip: '121248',
    status: 'Terisi',
    scores: {
      'Pengantar Proyek Perangkat Lunak': 6,
      'Pengantar Teknologi Informasi': 7,
      'Dasar Pemrograman Web': 7,
      'Dasar Pemrograman': 8,
      'Statistika': 6,
      'Pemrograman Berbasis Objek': 7,
    },
  },
  {
    name: 'Swono Sibagariang',
    nip: '119224',
    status: 'Terisi',
    scores: {
      'Pengantar Proyek Perangkat Lunak': 5,
      'Pengantar Teknologi Informasi': 6,
      'Dasar Pemrograman Web': 8,
      'Dasar Pemrograman': 7,
      'Statistika': 5,
      'Pemrograman Berbasis Objek': 6,
    },
  },
  {
    name: 'Nadya Satya Handayani',
    nip: '125351',
    status: 'Belum menginput',
    scores: null,
  },
  {
    name: 'Sri Rahayu',
    nip: '125359',
    status: 'Terisi',
    scores: {
      'Pengantar Proyek Perangkat Lunak': 5,
      'Pengantar Teknologi Informasi': 6,
      'Dasar Pemrograman Web': 6,
      'Dasar Pemrograman': 7,
      'Statistika': 4,
      'Pemrograman Berbasis Objek': 6,
    },
  },
];

const INITIAL_ADVISOR_RECAP = [
  { name: 'Dwi Amalia Purnamasari', nip: '121248', status: 'Terisi', scores: { A: 1, B: 2, C: 3, D: 4, E: 5, F: 1 } },
  { name: 'Swono Sibagariang', nip: '119224', status: 'Terisi', scores: { A: 3, B: 4, C: 5, D: 1, E: 2, F: 3 } },
  { name: 'Nadya Satya Handayani', nip: '125351', status: 'Belum menginput', scores: null },
  { name: 'Sri Rahayu', nip: '125359', status: 'Terisi', scores: { A: 2, B: 3, C: 4, D: 5, E: 1, F: 2 } },
];

async function seedTu() {
  try {
    for (const sql of CREATE_TABLES_SQL) {
      await pool.query(sql);
    }

    const tablesNeedingJurusan = [
      { table: 'mata_kuliah', after: 'peralatan' },
      { table: 'formulir_kompetensi', after: 'id' },
      { table: 'nilai_kompetensi_pengajar', after: 'lecturer_nip' },
      { table: 'nilai_kompetensi_wali', after: 'lecturer_nip' },
    ];
    for (const item of tablesNeedingJurusan) {
      const [cols] = await pool.query(`SHOW COLUMNS FROM \`${item.table}\` LIKE 'jurusan'`);
      if (cols.length === 0) {
        await pool.query(
          `ALTER TABLE \`${item.table}\` ADD COLUMN jurusan VARCHAR(100) NOT NULL DEFAULT 'Teknik Informatika' AFTER \`${item.after}\``
        );
      }
    }

    const tablesNeedingProdi = [
      { table: 'formulir_kompetensi', after: 'jurusan' },
      { table: 'nilai_kompetensi_pengajar', after: 'jurusan' },
      { table: 'nilai_kompetensi_wali', after: 'jurusan' },
    ];
    for (const item of tablesNeedingProdi) {
      const [cols] = await pool.query(`SHOW COLUMNS FROM \`${item.table}\` LIKE 'prodi'`);
      if (cols.length === 0) {
        await pool.query(
          `ALTER TABLE \`${item.table}\` ADD COLUMN prodi VARCHAR(120) NOT NULL DEFAULT 'D3 Teknik Informatika' AFTER \`${item.after}\``
        );
      }
    }

    // Ensure sort_order column & composite unique index on mata_kuliah
    const [sortCols] = await pool.query("SHOW COLUMNS FROM mata_kuliah LIKE 'sort_order'");
    if (sortCols.length === 0) {
      await pool.query('ALTER TABLE mata_kuliah ADD COLUMN sort_order INT NOT NULL DEFAULT 0 AFTER curriculum');
    }

    const [uniqueIndexes] = await pool.query(
      'SHOW INDEX FROM mata_kuliah WHERE Non_unique = 0'
    );
    const indexesByName = new Map();
    for (const idx of uniqueIndexes) {
      if (!indexesByName.has(idx.Key_name)) {
        indexesByName.set(idx.Key_name, []);
      }
      indexesByName.get(idx.Key_name).push(idx.Column_name);
    }
    for (const [keyName, colNames] of indexesByName.entries()) {
      if (keyName !== 'PRIMARY' && keyName !== 'uniq_mk_prodi_sem_code_name' && colNames.length === 1 && colNames[0] === 'code') {
        await pool.query(`ALTER TABLE mata_kuliah DROP INDEX \`${keyName}\``);
      }
    }
    if (!indexesByName.has('uniq_mk_prodi_sem_code_name')) {
      await pool.query(
        'ALTER TABLE mata_kuliah ADD UNIQUE KEY uniq_mk_prodi_sem_code_name (prodi, academic_year, curriculum, semester, code, name(80))'
      );
    }

    // 1. Prune obsolete dummy Jurusan Teknik Informatika 2026/2027 rows safely (respecting any FKs such as nilai_pengajar)
    const validTiKeys = new Set(
      TI_ALL_COURSES.map(
        (c) =>
          `${c.prodi}||${Number(c.semester)}||${String(c.code).trim().toUpperCase()}||${String(c.name).trim().toLowerCase()}`
      )
    );
    const [existingTiRows] = await pool.query(
      "SELECT id, prodi, semester, code, name FROM mata_kuliah WHERE jurusan = 'Teknik Informatika' AND academic_year = '2026/2027' AND curriculum = 'Kurikulum 2026'"
    );
    const obsoleteTiIds = existingTiRows
      .filter((row) => {
        const key = `${row.prodi}||${Number(row.semester)}||${String(row.code).trim().toUpperCase()}||${String(row.name).trim().toLowerCase()}`;
        return !validTiKeys.has(key);
      })
      .map((row) => row.id);

    if (obsoleteTiIds.length > 0) {
      const [npTables] = await pool.query("SHOW TABLES LIKE 'nilai_pengajar'");
      if (npTables.length > 0) {
        await pool.query('DELETE FROM nilai_pengajar WHERE mata_kuliah_id IN (?)', [obsoleteTiIds]);
      }
      await pool.query('DELETE FROM mata_kuliah WHERE id IN (?)', [obsoleteTiIds]);
    }

    // Remove dummy placeholder courses for jurusans without official curricula yet (MB, TM, TE)
    const [otherDummyRows] = await pool.query(
      "SELECT id FROM mata_kuliah WHERE jurusan IN ('Manajemen Bisnis', 'Teknik Mesin', 'Teknik Elektro') AND code IN ('MB201','MB202','TE201','TE202','TM201','TM202')"
    );
    if (otherDummyRows.length > 0) {
      const otherIds = otherDummyRows.map((r) => r.id);
      const [npTables] = await pool.query("SHOW TABLES LIKE 'nilai_pengajar'");
      if (npTables.length > 0) {
        await pool.query('DELETE FROM nilai_pengajar WHERE mata_kuliah_id IN (?)', [otherIds]);
      }
      await pool.query('DELETE FROM mata_kuliah WHERE id IN (?)', [otherIds]);
    }

    // Seed mata_kuliah (kurikulum KPS)
    for (const c of INITIAL_COURSES) {
      const teoriVal = Number.isFinite(Number(c.teori)) ? Number(c.teori) : 14;
      const praktikVal = Number.isFinite(Number(c.praktik)) ? Number(c.praktik) : 14;
      await pool.query(
        `INSERT INTO mata_kuliah (code, name, description, semester, sks, sesi_teori, sesi_praktik, teori_luring, praktik_luring, peserta, jurusan, prodi, academic_year, curriculum, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '2026/2027', 'Kurikulum 2026', ?)
         ON DUPLICATE KEY UPDATE
           name = VALUES(name),
           description = VALUES(description),
           semester = VALUES(semester),
           sks = VALUES(sks),
           sesi_teori = VALUES(sesi_teori),
           sesi_praktik = VALUES(sesi_praktik),
           teori_luring = VALUES(teori_luring),
           praktik_luring = VALUES(praktik_luring),
           peserta = VALUES(peserta),
           jurusan = VALUES(jurusan),
           prodi = VALUES(prodi),
           sort_order = VALUES(sort_order)`,
        [
          c.code,
          c.name,
          c.description,
          c.semester,
          c.sks,
          teoriVal,
          praktikVal,
          teoriVal,
          praktikVal,
          c.peserta,
          c.jurusan || 'Teknik Informatika',
          c.prodi || 'D3 Teknik Informatika',
          c.sortOrder || 0,
        ]
      );
    }

    const [courseRows] = await pool.query(
      "SELECT id, code, name, semester, sks, description FROM mata_kuliah WHERE jurusan = 'Teknik Informatika' AND prodi = 'D3 Teknik Informatika' ORDER BY sort_order ASC, id ASC"
    );

    // 2. Seed initial forms only if table is empty
    const [formCountRows] = await pool.query('SELECT COUNT(*) AS cnt FROM formulir_kompetensi');
    let firstFormId = null;

    if (formCountRows[0].cnt === 0) {
      const [tuUsers] = await pool.query("SELECT id FROM pengguna WHERE role = 'Tata Usaha' LIMIT 1");
      const tuUserId = tuUsers[0]?.id || null;

      const [res1] = await pool.query(
        `INSERT INTO formulir_kompetensi (academic_year, semester, curriculum, start_date, end_date, status, created_by)
         VALUES ('2026/2027', 'Ganjil', 'Kurikulum 2026', '01/10/2026', '30/10/2026', 'Draf', ?)`,
        [tuUserId]
      );
      firstFormId = res1.insertId;

      for (const c of courseRows) {
        await pool.query(
          `INSERT INTO formulir_mata_kuliah (form_id, course_id, code, name, semester, sks, description)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [firstFormId, c.id, c.code, c.name, c.semester, c.sks, c.description]
        );
      }

      await pool.query(
        `INSERT INTO formulir_kompetensi (academic_year, semester, curriculum, start_date, end_date, status, created_by)
         VALUES ('2025/2026', 'Genap', 'Kurikulum 2025', '02/03/2026', '31/03/2026', 'Dipublikasikan', ?)`,
        [tuUserId]
      );
    } else {
      const [existingForms] = await pool.query('SELECT id FROM formulir_kompetensi ORDER BY id ASC LIMIT 1');
      firstFormId = existingForms[0]?.id || null;
    }

    // 3. Seed teacher recap if empty
    const [teacherCountRows] = await pool.query('SELECT COUNT(*) AS cnt FROM nilai_kompetensi_pengajar');
    if (teacherCountRows[0].cnt === 0) {
      for (const lecturer of INITIAL_TEACHER_RECAP) {
        const [uRows] = await pool.query(
          "SELECT id FROM pengguna WHERE role = 'Dosen' AND (nip = ? OR nik = ?) LIMIT 1",
          [lecturer.nip, lecturer.nip]
        );
        const userId = uRows[0]?.id || null;

        for (const c of INITIAL_COURSES.filter((item) => item.prodi === 'D3 Teknik Informatika' && item.semester % 2 !== 0)) {
          const score = lecturer.scores ? lecturer.scores[c.name] : null;
          await pool.query(
            `INSERT INTO nilai_kompetensi_pengajar
              (form_id, user_id, lecturer_name, lecturer_nip, academic_year, semester, curriculum, course_name, score, status)
             VALUES (?, ?, ?, ?, '2026/2027', 'Ganjil', 'Kurikulum 2026', ?, ?, ?)`,
            [firstFormId, userId, lecturer.name, lecturer.nip, c.name, score, lecturer.status]
          );
        }
      }
    }

    // 4. Seed advisor recap if empty
    const [advisorCountRows] = await pool.query('SELECT COUNT(*) AS cnt FROM nilai_kompetensi_wali');
    if (advisorCountRows[0].cnt === 0) {
      for (const lecturer of INITIAL_ADVISOR_RECAP) {
        const [uRows] = await pool.query(
          "SELECT id FROM pengguna WHERE role = 'Dosen' AND (nip = ? OR nik = ?) LIMIT 1",
          [lecturer.nip, lecturer.nip]
        );
        const userId = uRows[0]?.id || null;

        await pool.query(
          `INSERT INTO nilai_kompetensi_wali
            (form_id, user_id, lecturer_name, lecturer_nip, academic_year, semester, curriculum,
             aspect_a, aspect_b, aspect_c, aspect_d, aspect_e, aspect_f, status)
           VALUES (?, ?, ?, ?, '2026/2027', 'Ganjil', 'Kurikulum 2026', ?, ?, ?, ?, ?, ?, ?)`,
          [
            firstFormId,
            userId,
            lecturer.name,
            lecturer.nip,
            lecturer.scores?.A ?? null,
            lecturer.scores?.B ?? null,
            lecturer.scores?.C ?? null,
            lecturer.scores?.D ?? null,
            lecturer.scores?.E ?? null,
            lecturer.scores?.F ?? null,
            lecturer.status,
          ]
        );
      }
    }

    console.log('Berhasil membuat tabel TU & KPS serta mengisi data awal ke siap_pbm.');
  } catch (error) {
    console.error('Gagal melakukan seed TU:', error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

seedTu();
