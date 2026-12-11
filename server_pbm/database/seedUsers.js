const bcrypt = require('bcryptjs');
require('dotenv').config();
const pool = require('../config/db');

const CREATE_USERS_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    role ENUM('Admin', 'Tata Usaha', 'KPS', 'Laboran', 'Sekjur', 'Kajur', 'Dosen') NOT NULL,
    nip VARCHAR(50) NOT NULL,
    nik VARCHAR(50) NULL,
    username VARCHAR(50) NULL,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    password VARCHAR(255) NOT NULL,
    prodi VARCHAR(100) NULL,
    unit VARCHAR(100) NULL,
    status ENUM('Aktif', 'Nonaktif') NOT NULL DEFAULT 'Aktif',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uniq_role_nip (role, nip)
  )
`;

const INITIAL_USERS = [
  { role: 'Admin', nip: 'admin123', nik: null, username: 'admin', name: 'Admin', email: 'admin@polibatam.ac.id', prodi: null, unit: null },
  { role: 'Tata Usaha', nip: 'tu123', nik: '123456', username: 'irenessa.r', name: 'Irenessa Rosidin', email: 'irenessa.r@polibatam.ac.id', prodi: null, unit: null },
  { role: 'KPS', nip: 'kps123', nik: '112093', username: 'yeni.r', name: 'Yeni Rokhayati', email: 'yeni.r@polibatam.ac.id', prodi: null, unit: null },
  { role: 'Laboran', nip: 'laboran123', nik: '221320', username: 'nizan.s', name: 'Muhammad Sahrul Nizan', email: 'sahrul.n@polibatam.ac.id', prodi: null, unit: 'Laboran Teknik Informatika' },
  { role: 'Sekjur', nip: 'sekjur123', nik: null, username: 'qeysha.n', name: 'Qeysha Nadine', email: 'qeysha.n@polibatam.ac.id', prodi: null, unit: null },
  { role: 'Kajur', nip: 'kajur123', nik: '115143', username: 'hamim.t', name: 'Ahmad Hamim Thohari', email: 'hamim.t@polibatam.ac.id', prodi: null, unit: null },
  { role: 'Dosen', nip: '213452', nik: '213452', username: 'qeysha.dosen', name: 'Qeysha Nadine', email: 'qeysha.n@polibatam.ac.id', prodi: 'Program Studi Teknik Informatika', unit: null },
  { role: 'Dosen', nip: 'dosen123', nik: '125351', username: 'nadya.s', name: 'Nadya Satya', email: 'nadya.s@polibatam.ac.id', prodi: 'Program Studi Teknik Informatika', unit: null },
];

async function seedUsers() {
  try {
    await pool.query(CREATE_USERS_TABLE_SQL);

    const hashedPassword = await bcrypt.hash('password123', 10);

    const upsertSql = `
      INSERT INTO users (role, nip, nik, username, name, email, password, prodi, unit, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Aktif')
      ON DUPLICATE KEY UPDATE
        nik = VALUES(nik),
        username = VALUES(username),
        name = VALUES(name),
        email = VALUES(email),
        password = VALUES(password),
        prodi = VALUES(prodi),
        unit = VALUES(unit),
        status = 'Aktif'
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
        user.prodi,
        user.unit,
      ]);
    }

    console.log(`Berhasil membuat/memperbarui ${INITIAL_USERS.length} akun awal di tabel users.`);
  } catch (error) {
    console.error('Gagal melakukan seed database:', error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

seedUsers();
