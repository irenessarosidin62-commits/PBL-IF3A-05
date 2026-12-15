require('dotenv').config();
const pool = require('../config/db');
const {
  DEFAULT_CATEGORIES,
  INITIAL_ROOMS,
  DEFAULT_COURSES_BY_PRODI,
  getProdisByJurusan,
  buildFallbackCoursesForProdi,
} = require('../constants/laboranDefaults');

const CREATE_CATEGORY_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS kategori_ruang (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  )
`;

const CREATE_SARPRAS_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS sarana_prasarana (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(150) NOT NULL,
    category VARCHAR(100) NOT NULL,
    facilities TEXT NULL,
    capacity INT NOT NULL,
    building VARCHAR(120) NOT NULL,
    floor INT NOT NULL,
    status ENUM('tersedia', 'bermasalah', 'rusak', 'sewa_kerja_sama') NOT NULL DEFAULT 'tersedia',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  )
`;

const CREATE_COMPETENCY_LABORAN_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS kompetensi_laboran (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    jurusan VARCHAR(100) NOT NULL DEFAULT 'Teknik Informatika',
    prodi VARCHAR(120) NOT NULL,
    academic_year VARCHAR(20) NOT NULL,
    semester ENUM('Ganjil', 'Genap') NOT NULL,
    course_code VARCHAR(30) NOT NULL,
    course_name VARCHAR(150) NOT NULL,
    course_semester TINYINT NOT NULL,
    sks TINYINT NOT NULL DEFAULT 3,
    description TEXT NULL,
    previous_score TINYINT NULL,
    score TINYINT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uniq_laboran_course (user_id, academic_year, semester, prodi, course_code),
    FOREIGN KEY (user_id) REFERENCES pengguna(id) ON DELETE CASCADE
  )
`;

const CREATE_STATUS_PRODI_LABORAN_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS status_prodi_laboran (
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
    UNIQUE KEY uniq_laboran_prodi_status (user_id, academic_year, semester, prodi),
    FOREIGN KEY (user_id) REFERENCES pengguna(id) ON DELETE CASCADE
  )
`;

async function seedLaboran() {
  try {
    await pool.query(CREATE_CATEGORY_TABLE_SQL);
    await pool.query(CREATE_SARPRAS_TABLE_SQL);
    await pool.query(CREATE_COMPETENCY_LABORAN_TABLE_SQL);
    await pool.query(CREATE_STATUS_PRODI_LABORAN_TABLE_SQL);

    // 1. Seed kategori_ruang
    for (const categoryName of DEFAULT_CATEGORIES) {
      await pool.query(
        'INSERT IGNORE INTO kategori_ruang (name) VALUES (?)',
        [categoryName]
      );
    }

    // 2. Seed sarana_prasarana
    for (const room of INITIAL_ROOMS) {
      await pool.query(
        `INSERT INTO sarana_prasarana (code, name, category, facilities, capacity, building, floor, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           name = VALUES(name),
           category = VALUES(category),
           facilities = VALUES(facilities),
           capacity = VALUES(capacity),
           building = VALUES(building),
           floor = VALUES(floor),
           status = VALUES(status)`,
        [
          room.code,
          room.name,
          room.category,
          room.facilities,
          room.capacity,
          room.building,
          room.floor,
          room.status,
        ]
      );
    }

    // 3. Seed kompetensi_laboran & status_prodi_laboran for Laboran users
    const [laboranUsers] = await pool.query(
      "SELECT id, jurusan FROM pengguna WHERE role = 'Laboran'"
    );

    const periods = [
      { academicYear: '2026/2027', semester: 'Ganjil', isHistorical: false },
      { academicYear: '2026/2027', semester: 'Genap', isHistorical: false },
      { academicYear: '2025/2026', semester: 'Ganjil', isHistorical: true },
      { academicYear: '2025/2026', semester: 'Genap', isHistorical: true },
    ];

    for (const laboran of laboranUsers) {
      const jurusan = laboran.jurusan || 'Teknik Informatika';
      const prodis = getProdisByJurusan(jurusan);

      for (const period of periods) {
        const isOdd = period.semester === 'Ganjil';

        for (const prodi of prodis) {
          const baseCourses =
            DEFAULT_COURSES_BY_PRODI[prodi] || buildFallbackCoursesForProdi(prodi);
          const periodCourses = baseCourses.filter((c) =>
            isOdd ? c.semester % 2 !== 0 : c.semester % 2 === 0
          );

          for (const c of periodCourses) {
            const prevScore = period.isHistorical ? null : c.previousScore ?? null;
            const initialScore = period.isHistorical
              ? c.previousScore ?? 6
              : c.previousScore ?? null;

            await pool.query(
              `INSERT IGNORE INTO kompetensi_laboran
                (user_id, jurusan, prodi, academic_year, semester, course_code, course_name, course_semester, sks, description, previous_score, score)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
              [
                laboran.id,
                jurusan,
                prodi,
                period.academicYear,
                period.semester,
                c.code,
                c.name,
                c.semester,
                c.sks,
                c.description,
                prevScore,
                initialScore,
              ]
            );
          }

          await pool.query(
            `INSERT IGNORE INTO status_prodi_laboran
              (user_id, jurusan, academic_year, semester, prodi, is_skipped, is_submitted, submitted_at)
             VALUES (?, ?, ?, ?, ?, 0, ?, ?)`,
            [
              laboran.id,
              jurusan,
              period.academicYear,
              period.semester,
              prodi,
              period.isHistorical ? 1 : 0,
              period.isHistorical ? '2025-10-28 10:00:00' : null,
            ]
          );
        }
      }
    }

    console.log(
      `Berhasil menyiapkan data Laboran (${DEFAULT_CATEGORIES.length} kategori, ${INITIAL_ROOMS.length} sarpras, dan matriks kompetensi untuk ${laboranUsers.length} akun Laboran).`
    );
    process.exit(0);
  } catch (error) {
    console.error('Gagal melakukan seed data Laboran:', error);
    process.exit(1);
  }
}

seedLaboran();
