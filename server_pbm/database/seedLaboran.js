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
    jurusan VARCHAR(100) NOT NULL DEFAULT 'Teknik Informatika',
    code VARCHAR(50) NOT NULL,
    name VARCHAR(150) NOT NULL,
    category VARCHAR(100) NOT NULL,
    facilities TEXT NULL,
    capacity INT NOT NULL,
    building VARCHAR(120) NOT NULL,
    floor INT NOT NULL,
    status ENUM('tersedia', 'bermasalah', 'rusak', 'sewa_kerja_sama') NOT NULL DEFAULT 'tersedia',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uniq_sarpras_jurusan_code (jurusan, code)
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
    sort_order INT NOT NULL DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uniq_laboran_course (user_id, academic_year, semester, prodi, course_code, course_name(80)),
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

    // Ensure jurusan column & composite unique key on sarana_prasarana
    const [sarprasJurCols] = await pool.query("SHOW COLUMNS FROM sarana_prasarana LIKE 'jurusan'");
    if (sarprasJurCols.length === 0) {
      await pool.query(
        "ALTER TABLE sarana_prasarana ADD COLUMN jurusan VARCHAR(100) NOT NULL DEFAULT 'Teknik Informatika' AFTER id"
      );
    }
    const [sarprasIdxRows] = await pool.query('SHOW INDEX FROM sarana_prasarana WHERE Non_unique = 0');
    const sarprasIdxByName = new Map();
    for (const idx of sarprasIdxRows) {
      if (!sarprasIdxByName.has(idx.Key_name)) sarprasIdxByName.set(idx.Key_name, []);
      sarprasIdxByName.get(idx.Key_name).push(idx.Column_name);
    }
    for (const [keyName, colNames] of sarprasIdxByName.entries()) {
      if (keyName !== 'PRIMARY' && colNames.length === 1 && colNames[0] === 'code') {
        await pool.query(`ALTER TABLE sarana_prasarana DROP INDEX \`${keyName}\``);
      }
    }
    if (!sarprasIdxByName.has('uniq_sarpras_jurusan_code')) {
      await pool.query(
        'ALTER TABLE sarana_prasarana ADD UNIQUE KEY uniq_sarpras_jurusan_code (jurusan, code)'
      );
    }

    // Ensure sort_order column and composite unique key exist on kompetensi_laboran
    const [labSortCols] = await pool.query("SHOW COLUMNS FROM kompetensi_laboran LIKE 'sort_order'");
    if (labSortCols.length === 0) {
      await pool.query('ALTER TABLE kompetensi_laboran ADD COLUMN sort_order INT NOT NULL DEFAULT 0 AFTER score');
    }

    const [labIdxRows] = await pool.query(
      "SHOW INDEX FROM kompetensi_laboran WHERE Key_name = 'uniq_laboran_course'"
    );
    const hasCourseNameInIdx = labIdxRows.some((r) => r.Column_name === 'course_name');
    if (labIdxRows.length > 0 && !hasCourseNameInIdx) {
      const [userIdxRows] = await pool.query(
        "SHOW INDEX FROM kompetensi_laboran WHERE Key_name = 'idx_laboran_user_id'"
      );
      if (userIdxRows.length === 0) {
        await pool.query('ALTER TABLE kompetensi_laboran ADD INDEX idx_laboran_user_id (user_id)');
      }
      await pool.query('ALTER TABLE kompetensi_laboran DROP INDEX uniq_laboran_course');
      await pool.query(
        'ALTER TABLE kompetensi_laboran ADD UNIQUE KEY uniq_laboran_course (user_id, academic_year, semester, prodi, course_code, course_name(80))'
      );
    } else if (labIdxRows.length === 0) {
      await pool.query(
        'ALTER TABLE kompetensi_laboran ADD UNIQUE KEY uniq_laboran_course (user_id, academic_year, semester, prodi, course_code, course_name(80))'
      );
    }

    // 1. Seed kategori_ruang
    for (const categoryName of DEFAULT_CATEGORIES) {
      await pool.query(
        'INSERT IGNORE INTO kategori_ruang (name) VALUES (?)',
        [categoryName]
      );
    }

    // 2. Seed sarana_prasarana (currently official rooms belong to Teknik Informatika only)
    for (const room of INITIAL_ROOMS) {
      await pool.query(
        `INSERT INTO sarana_prasarana (jurusan, code, name, category, facilities, capacity, building, floor, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           jurusan = VALUES(jurusan),
           name = VALUES(name),
           category = VALUES(category),
           facilities = VALUES(facilities),
           capacity = VALUES(capacity),
           building = VALUES(building),
           floor = VALUES(floor),
           status = VALUES(status)`,
        [
          room.jurusan || 'Teknik Informatika',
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

    // Remove previously seeded dummy kompetensi_laboran / status for non-TI jurusans
    await pool.query(
      "DELETE FROM kompetensi_laboran WHERE jurusan IN ('Manajemen Bisnis', 'Teknik Mesin', 'Teknik Elektro')"
    );
    await pool.query(
      "DELETE FROM status_prodi_laboran WHERE jurusan IN ('Manajemen Bisnis', 'Teknik Mesin', 'Teknik Elektro')"
    );

    // 3. Seed kompetensi_laboran & status_prodi_laboran for Laboran users
    const [laboranUsers] = await pool.query(
      "SELECT id, jurusan FROM pengguna WHERE role = 'Laboran'"
    );

    const periods = [
      { academicYear: '2026/2027', semester: 'Ganjil' },
      { academicYear: '2026/2027', semester: 'Genap' },
      { academicYear: '2025/2026', semester: 'Ganjil' },
      { academicYear: '2025/2026', semester: 'Genap' },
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

          // For Teknik Informatika, prune obsolete dummy course rows for this period/prodi
          if (jurusan === 'Teknik Informatika') {
            const validKeys = new Set(
              periodCourses.map((c) => `${String(c.code).trim()}||${String(c.name).trim()}`)
            );
            const [existingLabRows] = await pool.query(
              `SELECT id, course_code, course_name FROM kompetensi_laboran
               WHERE user_id = ? AND academic_year = ? AND semester = ? AND prodi = ?`,
              [laboran.id, period.academicYear, period.semester, prodi]
            );
            for (const row of existingLabRows) {
              const key = `${String(row.course_code).trim()}||${String(row.course_name).trim()}`;
              if (!validKeys.has(key)) {
                await pool.query('DELETE FROM kompetensi_laboran WHERE id = ?', [row.id]);
              }
            }
          }

          for (let idx = 0; idx < periodCourses.length; idx += 1) {
            const c = periodCourses[idx];
            const sortOrder = c.sortOrder || idx + 1;

            await pool.query(
              `INSERT INTO kompetensi_laboran
                (user_id, jurusan, prodi, academic_year, semester, course_code, course_name, course_semester, sks, description, previous_score, score, is_skipped, from_previous, sort_order)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL, 0, 0, ?)
               ON DUPLICATE KEY UPDATE
                 course_semester = VALUES(course_semester),
                 sks = VALUES(sks),
                 description = VALUES(description),
                 sort_order = VALUES(sort_order)`,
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
                sortOrder,
              ]
            );
          }

          await pool.query(
            `INSERT IGNORE INTO status_prodi_laboran
              (user_id, jurusan, academic_year, semester, prodi, is_skipped, is_visited, is_submitted, submitted_at)
             VALUES (?, ?, ?, ?, ?, 0, 0, 0, NULL)`,
            [
              laboran.id,
              jurusan,
              period.academicYear,
              period.semester,
              prodi,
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
