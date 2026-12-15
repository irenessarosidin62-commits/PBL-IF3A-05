require('dotenv').config();
const pool = require('../config/db');

const CREATE_TABLES_SQL = [
  `CREATE TABLE IF NOT EXISTS mata_kuliah (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(30) NOT NULL UNIQUE,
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
    prodi VARCHAR(100) NOT NULL DEFAULT 'Teknik Informatika',
    academic_year VARCHAR(20) NOT NULL DEFAULT '2026/2027',
    curriculum VARCHAR(50) NOT NULL DEFAULT 'Kurikulum 2026',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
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

const INITIAL_COURSES = [
  {
    code: 'IF318',
    name: 'Statistika',
    description: 'Mata kuliah ini membahas konsep dasar probabilitas, statistika deskriptif, inferensial, serta penerapannya dalam analisis data komputasi.',
    semester: 3,
    sks: 2,
    peserta: 90,
    jurusan: 'Teknik Informatika',
    prodi: 'D3 Teknik Informatika',
  },
  {
    code: 'PK31F',
    name: 'Pendidikan Kewarganegaraan',
    description: 'Mata kuliah ini membentuk wawasan kebangsaan, integritas, dan kesadaran hak dan kewajiban warga negara dalam konteks profesional TI.',
    semester: 3,
    sks: 5,
    peserta: 90,
    jurusan: 'Teknik Informatika',
    prodi: 'D3 Teknik Informatika',
  },
  {
    code: 'IF314',
    name: 'Proyek Inovasi Agile',
    description: 'Mata kuliah berbasis proyek tim untuk mengembangkan produk perangkat lunak menggunakan metodologi Scrum dan prinsip Agile.',
    semester: 1,
    sks: 6,
    peserta: 90,
    jurusan: 'Teknik Informatika',
    prodi: 'D3 Teknik Informatika',
  },
  {
    code: 'IF317',
    name: 'Interaksi Manusia Komputer',
    description: 'Mata kuliah ini mempelajari prinsip desain antarmuka pengguna (UI), pengalaman pengguna (UX), evaluasi heuristik, dan pengujian kegunaan.',
    semester: 1,
    sks: 4,
    peserta: 100,
    jurusan: 'Teknik Informatika',
    prodi: 'D3 Teknik Informatika',
  },
  {
    code: 'IF315',
    name: 'Rekayasa Perangkat Lunak Lanjut',
    description: 'Mata kuliah ini mendalami arsitektur perangkat lunak lanjutan, pola desain, pengujian otomatis, dan DevOps.',
    semester: 3,
    sks: 3,
    peserta: 100,
    jurusan: 'Teknik Informatika',
    prodi: 'D3 Teknik Informatika',
  },
  {
    code: 'IF316',
    name: 'Mata Kuliah Pilihan Web',
    description: 'Mata kuliah ini membahas konsep dan praktik pengembangan aplikasi web modern dengan menggunakan framework.',
    semester: 3,
    sks: 2,
    peserta: 90,
    jurusan: 'Teknik Informatika',
    prodi: 'D3 Teknik Informatika',
  },
  {
    code: 'TRPL101',
    name: 'Arsitektur Perangkat Lunak',
    description: 'Mata kuliah ini mempelajari perancangan arsitektur sistem, pola microservices, dan kualitas perangkat lunak skala enterprise.',
    semester: 3,
    sks: 3,
    peserta: 80,
    jurusan: 'Teknik Informatika',
    prodi: 'D4 Teknologi Rekayasa Perangkat Lunak',
  },
  {
    code: 'TRPL102',
    name: 'Pengujian dan Penjaminan Mutu Perangkat Lunak',
    description: 'Mata kuliah ini membahas strategi pengujian otomatis, unit testing, integration testing, dan CI/CD.',
    semester: 1,
    sks: 3,
    peserta: 80,
    jurusan: 'Teknik Informatika',
    prodi: 'D4 Teknologi Rekayasa Perangkat Lunak',
  },
  {
    code: 'RKS101',
    name: 'Kriptografi Terapan',
    description: 'Mata kuliah ini membahas algoritma enkripsi simetris, asimetris, fungsi hash, dan tanda tangan digital.',
    semester: 3,
    sks: 3,
    peserta: 70,
    jurusan: 'Teknik Informatika',
    prodi: 'D4 Rekayasa Keamanan Siber',
  },
  {
    code: 'TRM101',
    name: 'Desain Grafis dan Multimedia Interaktif',
    description: 'Mata kuliah ini membahas prinsip desain visual, tipografi, animasi vektor, dan produksi konten multimedia.',
    semester: 1,
    sks: 3,
    peserta: 80,
    jurusan: 'Teknik Informatika',
    prodi: 'D4 Teknologi Rekayasa Multimedia',
  },
  {
    code: 'GM101',
    name: 'Sistem Informasi Geografis',
    description: 'Mata kuliah ini membahas pemetaan digital, penginderaan jauh, dan analisis data spasial.',
    semester: 3,
    sks: 3,
    peserta: 60,
    jurusan: 'Teknik Informatika',
    prodi: 'D3 Teknologi Geomatika',
  },
  {
    code: 'AN101',
    name: 'Pemodelan Karakter 3D',
    description: 'Mata kuliah ini membahas teknik sculpting, rigging, dan texturing karakter 3D untuk animasi.',
    semester: 1,
    sks: 3,
    peserta: 70,
    jurusan: 'Teknik Informatika',
    prodi: 'D4 Animasi',
  },
  {
    code: 'TP101',
    name: 'Desain Mekanik Gim',
    description: 'Mata kuliah ini membahas perancangan gameplay, level design, dan prototipe gim interaktif.',
    semester: 3,
    sks: 3,
    peserta: 70,
    jurusan: 'Teknik Informatika',
    prodi: 'D4 Teknologi Permainan',
  },
  {
    code: 'MTK101',
    name: 'Komputasi Awan dan Sistem Terdistribusi',
    description: 'Mata kuliah ini mendalami arsitektur cloud computing, orkestrasi kontainer, dan skalabilitas sistem terdistribusi.',
    semester: 1,
    sks: 3,
    peserta: 40,
    jurusan: 'Teknik Informatika',
    prodi: 'S2 Teknik Komputer',
  },
  {
    code: 'MB201',
    name: 'Akuntansi Biaya',
    description: 'Mata kuliah ini membahas perhitungan harga pokok produksi, pengendalian biaya, dan analisis biaya manajerial.',
    semester: 3,
    sks: 3,
    peserta: 80,
    jurusan: 'Manajemen Bisnis',
    prodi: 'D3 Akuntansi',
  },
  {
    code: 'MB202',
    name: 'Manajemen Pemasaran Digital',
    description: 'Mata kuliah ini mempelajari strategi pemasaran berbasis digital, analisis pasar, dan perilaku konsumen.',
    semester: 1,
    sks: 3,
    peserta: 80,
    jurusan: 'Manajemen Bisnis',
    prodi: 'D4 Administrasi Bisnis Terapan',
  },
  {
    code: 'TE201',
    name: 'Rangkaian Elektronika Dasar',
    description: 'Mata kuliah ini membahas hukum dasar rangkaian listrik, komponen semikonduktor, dan perancangan rangkaian analog.',
    semester: 1,
    sks: 3,
    peserta: 75,
    jurusan: 'Teknik Elektro',
    prodi: 'D3 Teknik Elektronika Manufaktur',
  },
  {
    code: 'TE202',
    name: 'Sistem Kendali Otomatis',
    description: 'Mata kuliah ini mempelajari pemodelan sistem kendali, kendali PID, serta implementasi PLC pada otomasi industri.',
    semester: 3,
    sks: 3,
    peserta: 75,
    jurusan: 'Teknik Elektro',
    prodi: 'D4 Teknik Mekatronika',
  },
  {
    code: 'TM201',
    name: 'Gambar Teknik dan CAD',
    description: 'Mata kuliah ini membahas standar gambar teknik manufaktur dan pemodelan 3D berbantuan perangkat lunak CAD.',
    semester: 1,
    sks: 3,
    peserta: 70,
    jurusan: 'Teknik Mesin',
    prodi: 'D3 Teknik Mesin',
  },
  {
    code: 'TM202',
    name: 'Teknologi Pengelasan Industri',
    description: 'Mata kuliah ini mendalami prosedur pengelasan, inspeksi sambungan las, dan fabrikasi logam industri.',
    semester: 3,
    sks: 3,
    peserta: 70,
    jurusan: 'Teknik Mesin',
    prodi: 'D4 Teknologi Rekayasa Pengelasan dan Fabrikasi',
  },
];

const INITIAL_TEACHER_RECAP = [
  {
    name: 'Dwi Amalia Purnamasari',
    nip: '121248',
    status: 'Terisi',
    scores: {
      'Statistika': 6,
      'Pendidikan Kewarganegaraan': 5,
      'Proyek Inovasi Agile': 7,
      'Interaksi Manusia Komputer': 8,
      'Rekayasa Perangkat Lunak Lanjut': 6,
      'Mata Kuliah Pilihan Web': 7,
    },
  },
  {
    name: 'Swono Sibagariang',
    nip: '119224',
    status: 'Terisi',
    scores: {
      'Statistika': 5,
      'Pendidikan Kewarganegaraan': 4,
      'Proyek Inovasi Agile': 8,
      'Interaksi Manusia Komputer': 6,
      'Rekayasa Perangkat Lunak Lanjut': 5,
      'Mata Kuliah Pilihan Web': 6,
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
      'Statistika': 4,
      'Pendidikan Kewarganegaraan': 6,
      'Proyek Inovasi Agile': 5,
      'Interaksi Manusia Komputer': 7,
      'Rekayasa Perangkat Lunak Lanjut': 6,
      'Mata Kuliah Pilihan Web': 5,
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

    // 1. Seed mata_kuliah (kurikulum KPS)
    for (const c of INITIAL_COURSES) {
      await pool.query(
        `INSERT INTO mata_kuliah (code, name, description, semester, sks, peserta, jurusan, prodi, academic_year, curriculum)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, '2026/2027', 'Kurikulum 2026')
         ON DUPLICATE KEY UPDATE
           name = VALUES(name),
           description = VALUES(description),
           semester = VALUES(semester),
           sks = VALUES(sks),
           peserta = VALUES(peserta),
           jurusan = VALUES(jurusan),
           prodi = VALUES(prodi)`,
        [
          c.code,
          c.name,
          c.description,
          c.semester,
          c.sks,
          c.peserta,
          c.jurusan || 'Teknik Informatika',
          c.prodi || 'D3 Teknik Informatika',
        ]
      );
    }

    const [courseRows] = await pool.query(
      "SELECT id, code, name, semester, sks, description FROM mata_kuliah WHERE jurusan = 'Teknik Informatika' AND prodi = 'D3 Teknik Informatika'"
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

        for (const c of INITIAL_COURSES.filter((item) => item.prodi === 'D3 Teknik Informatika')) {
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
