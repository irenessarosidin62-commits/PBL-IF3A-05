const bcrypt = require('bcryptjs');
require('dotenv').config();
const pool = require('../config/db');

const CREATE_USERS_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS pengguna (
    id INT AUTO_INCREMENT PRIMARY KEY,
    role ENUM('Admin', 'Tata Usaha', 'KPS', 'Laboran', 'Sekjur', 'Kajur', 'Dosen') NOT NULL,
    nip VARCHAR(50) NOT NULL,
    nik VARCHAR(50) NULL,
    username VARCHAR(50) NULL,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    password VARCHAR(255) NOT NULL,
    prodi VARCHAR(100) NULL,
    jurusan VARCHAR(100) NULL,
    unit VARCHAR(100) NULL,
    status ENUM('Aktif', 'Nonaktif') NOT NULL DEFAULT 'Aktif',
    has_competency_record TINYINT(1) NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uniq_role_nip (role, nip)
  )
`;

const INITIAL_USERS = [
  { role: 'Admin', nip: 'admin123', nik: null, username: 'admin', name: 'Admin', email: 'admin@polibatam.ac.id', jurusan: null, prodi: null, unit: null, status: 'Aktif', hasCompetencyRecord: 0 },
  { role: 'Tata Usaha', nip: 'tu123', nik: '123456', username: 'irenessa.r', name: 'Irenessa Rosidin', email: 'irenessa.r@polibatam.ac.id', jurusan: 'Teknik Informatika', prodi: null, unit: 'Jurusan Teknik Informatika', status: 'Aktif', hasCompetencyRecord: 0 },
  { role: 'Tata Usaha', nip: '123457', nik: '123457', username: 'rina.s', name: 'Rina Sari', email: 'rina.s@polibatam.ac.id', jurusan: 'Teknik Informatika', prodi: null, unit: 'Jurusan Teknik Informatika', status: 'Aktif', hasCompetencyRecord: 0 },
  { role: 'Tata Usaha', nip: '123458', nik: '123458', username: 'bagus.p', name: 'Bagus Pratama', email: 'bagus.p@polibatam.ac.id', jurusan: 'Teknik Informatika', prodi: null, unit: 'Jurusan Teknik Informatika', status: 'Nonaktif', hasCompetencyRecord: 0 },
  { role: 'KPS', nip: 'kps123', nik: '112093', username: 'yeni.r', name: 'Yeni Rokhayati', email: 'yeni.r@polibatam.ac.id', jurusan: 'Teknik Informatika', prodi: null, unit: null, status: 'Aktif', hasCompetencyRecord: 0 },
  { role: 'Laboran', nip: 'laboran123', nik: '221320', username: 'nizan.s', name: 'Muhammad Sahrul Nizan', email: 'sahrul.n@polibatam.ac.id', jurusan: 'Teknik Informatika', prodi: null, unit: 'Laboran Teknik Informatika', status: 'Aktif', hasCompetencyRecord: 0 },
  { role: 'Sekjur', nip: 'sekjur123', nik: null, username: 'qeysha.n', name: 'Qeysha Nadine', email: 'qeysha.n@polibatam.ac.id', jurusan: 'Teknik Informatika', prodi: null, unit: null, status: 'Aktif', hasCompetencyRecord: 0 },
  { role: 'Kajur', nip: 'kajur123', nik: '115143', username: 'hamim.t', name: 'Ahmad Hamim Thohari', email: 'hamim.t@polibatam.ac.id', jurusan: 'Teknik Informatika', prodi: null, unit: null, status: 'Aktif', hasCompetencyRecord: 0 },
  { role: 'Dosen', nip: '213452', nik: '213452', username: 'qeysha.dosen', name: 'Qeysha Nadine', email: 'qeysha.dosen@polibatam.ac.id', jurusan: 'Teknik Informatika', prodi: 'Program Studi Teknik Informatika', unit: null, status: 'Aktif', hasCompetencyRecord: 0 },
  { role: 'Dosen', nip: 'dosen123', nik: '125351', username: 'nadya.s', name: 'Nadya Satya', email: 'nadya.s@polibatam.ac.id', jurusan: 'Teknik Informatika', prodi: 'Program Studi Teknik Informatika', unit: null, status: 'Aktif', hasCompetencyRecord: 1 },
  { role: 'Sekjur', nip: '122288', nik: '122288', username: 'festy.w', name: 'Festy Winda Sari', email: 'festy.w@polibatam.ac.id', jurusan: 'Teknik Informatika', prodi: null, unit: null, status: 'Aktif', hasCompetencyRecord: 0 },
  { role: 'KPS', nip: '112092', nik: '112092', username: 'happy.y', name: 'Happy Yugo Prasetiya', email: 'happy.y@polibatam.ac.id', jurusan: 'Teknik Informatika', prodi: null, unit: null, status: 'Aktif', hasCompetencyRecord: 0 },
  { role: 'Laboran', nip: '211100', nik: '211100', username: 'andri.a', name: 'Andri Albertha Pratama', email: 'andri.a@polibatam.ac.id', jurusan: 'Teknik Informatika', prodi: null, unit: 'Laboran Teknik Informatika', status: 'Aktif', hasCompetencyRecord: 0 },
  { role: 'Dosen', nip: '119224', nik: '119224', username: 'swono.s', name: 'Swono Sibagariang', email: 'swono.s@polibatam.ac.id', jurusan: 'Teknik Informatika', prodi: 'Program Studi Teknik Informatika', unit: null, status: 'Aktif', hasCompetencyRecord: 0 },
  { role: 'Dosen', nip: '121248', nik: '121248', username: 'dwi.a', name: 'Dwi Amalia Purnamasari', email: 'dwi.a@polibatam.ac.id', jurusan: 'Teknik Informatika', prodi: 'Program Studi Teknik Informatika', unit: null, status: 'Nonaktif', hasCompetencyRecord: 0 },
  { role: 'Dosen', nip: '118301', nik: '118301', username: 'bambang.s', name: 'Bambang Sudarsono', email: 'bambang.s@polibatam.ac.id', jurusan: 'Teknik Informatika', prodi: 'Program Studi Teknik Informatika', unit: null, status: 'Aktif', hasCompetencyRecord: 0 },
  { role: 'Dosen', nip: '119402', nik: '119402', username: 'nurul.h', name: 'Nurul Hidayati', email: 'nurul.h@polibatam.ac.id', jurusan: 'Teknik Informatika', prodi: 'Program Studi Teknik Informatika', unit: null, status: 'Aktif', hasCompetencyRecord: 0 },
  { role: 'Admin', nip: '120503', nik: '120503', username: 'rahmat.h', name: 'Rahmat Hidayat', email: 'rahmat.h@polibatam.ac.id', jurusan: null, prodi: null, unit: null, status: 'Aktif', hasCompetencyRecord: 0 },
  { role: 'Tata Usaha', nip: '121604', nik: '121604', username: 'siti.a', name: 'Siti Aisyah', email: 'siti.a@polibatam.ac.id', jurusan: 'Teknik Elektro', prodi: null, unit: 'Jurusan Teknik Elektro', status: 'Aktif', hasCompetencyRecord: 0 },
  { role: 'Laboran', nip: '212705', nik: '212705', username: 'eko.p', name: 'Eko Prasetyo', email: 'eko.p@polibatam.ac.id', jurusan: 'Teknik Informatika', prodi: null, unit: null, status: 'Aktif', hasCompetencyRecord: 0 },
  { role: 'Dosen', nip: '123806', nik: '123806', username: 'fitri.h', name: 'Fitri Handayani', email: 'fitri.h@polibatam.ac.id', jurusan: 'Teknik Informatika', prodi: 'Program Studi Teknik Informatika', unit: null, status: 'Aktif', hasCompetencyRecord: 0 },
  { role: 'Dosen', nip: '124907', nik: '124907', username: 'gede.a', name: 'Gede Arya Wijaya', email: 'gede.a@polibatam.ac.id', jurusan: 'Teknik Informatika', prodi: 'Program Studi Teknik Informatika', unit: null, status: 'Aktif', hasCompetencyRecord: 0 },
  { role: 'Dosen', nip: '125018', nik: '125018', username: 'hadi.s', name: 'Hadi Susanto', email: 'hadi.s@polibatam.ac.id', jurusan: 'Teknik Informatika', prodi: 'Program Studi Teknik Informatika', unit: null, status: 'Nonaktif', hasCompetencyRecord: 0 },
  { role: 'Tata Usaha', nip: '126129', nik: '126129', username: 'indah.p', name: 'Indah Permata Sari', email: 'indah.p@polibatam.ac.id', jurusan: 'Manajemen Bisnis', prodi: null, unit: 'Jurusan Manajemen Bisnis', status: 'Aktif', hasCompetencyRecord: 0 },
  { role: 'Tata Usaha', nip: '126130', nik: '126130', username: 'rudi.h', name: 'Rudi Hartono', email: 'rudi.h@polibatam.ac.id', jurusan: 'Teknik Mesin', prodi: null, unit: 'Jurusan Teknik Mesin', status: 'Aktif', hasCompetencyRecord: 0 },
  { role: 'Admin', nip: '127230', nik: '127230', username: 'joko.w', name: 'Joko Widodo', email: 'joko.w@polibatam.ac.id', jurusan: null, prodi: null, unit: null, status: 'Aktif', hasCompetencyRecord: 0 },
  { role: 'Dosen', nip: '128341', nik: '128341', username: 'kartika.s', name: 'Kartika Sari', email: 'kartika.s@polibatam.ac.id', jurusan: 'Teknik Informatika', prodi: 'Program Studi Teknik Informatika', unit: null, status: 'Aktif', hasCompetencyRecord: 0 },
  { role: 'Dosen', nip: '129452', nik: '129452', username: 'lukman.h', name: 'Lukman Hakim', email: 'lukman.h@polibatam.ac.id', jurusan: 'Teknik Informatika', prodi: 'Program Studi Teknik Informatika', unit: null, status: 'Aktif', hasCompetencyRecord: 0 },
  { role: 'Laboran', nip: '130563', nik: '130563', username: 'maya.a', name: 'Maya Anggraini', email: 'maya.a@polibatam.ac.id', jurusan: 'Teknik Informatika', prodi: null, unit: null, status: 'Aktif', hasCompetencyRecord: 0 },
  { role: 'Dosen', nip: '131674', nik: '131674', username: 'nugroho.a', name: 'Nugroho Adi', email: 'nugroho.a@polibatam.ac.id', jurusan: 'Teknik Informatika', prodi: 'Program Studi Teknik Informatika', unit: null, status: 'Aktif', hasCompetencyRecord: 0 },
];

async function seedUsers() {
  try {
    await pool.query(CREATE_USERS_TABLE_SQL);

    const [cols] = await pool.query("SHOW COLUMNS FROM pengguna LIKE 'has_competency_record'");
    if (cols.length === 0) {
      await pool.query(
        'ALTER TABLE pengguna ADD COLUMN has_competency_record TINYINT(1) NOT NULL DEFAULT 0 AFTER status'
      );
    }

    const [jurCols] = await pool.query("SHOW COLUMNS FROM pengguna LIKE 'jurusan'");
    if (jurCols.length === 0) {
      await pool.query(
        'ALTER TABLE pengguna ADD COLUMN jurusan VARCHAR(100) NULL AFTER prodi'
      );
    }

    const hashedPassword = await bcrypt.hash('password123', 10);

    const upsertSql = `
      INSERT INTO pengguna (role, nip, nik, username, name, email, password, jurusan, prodi, unit, status, has_competency_record)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        nik = VALUES(nik),
        username = VALUES(username),
        name = VALUES(name),
        email = VALUES(email),
        password = VALUES(password),
        jurusan = VALUES(jurusan),
        prodi = VALUES(prodi),
        unit = VALUES(unit),
        status = VALUES(status),
        has_competency_record = VALUES(has_competency_record)
    `;

    for (const user of INITIAL_USERS) {
      await pool.query(upsertSql, [
        user.role,
        user.nip,
        user.nik,
        user.username,
        user.name,
        user.email,
        hashedPassword,
        user.jurusan,
        user.prodi,
        user.unit,
        user.status,
        user.hasCompetencyRecord,
      ]);
    }

    console.log(`Berhasil membuat/memperbarui ${INITIAL_USERS.length} akun awal di tabel pengguna.`);
  } catch (error) {
    console.error('Gagal melakukan seed database:', error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

seedUsers();
