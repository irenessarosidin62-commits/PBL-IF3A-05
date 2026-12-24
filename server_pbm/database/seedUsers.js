const bcrypt = require('bcryptjs');
require('dotenv').config();
const pool = require('../config/db');
const { TI_USERS } = require('../constants/tiUsersCatalog');
const { MB_USERS } = require('../constants/mbUsersCatalog');
const { TM_USERS } = require('../constants/tmUsersCatalog');
const { TE_USERS } = require('../constants/teUsersCatalog');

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
    UNIQUE KEY uniq_role_nip_jurusan (role, nip, jurusan)
  )
`;

const BASE_SYSTEM_AND_OTHER_JURUSAN_USERS = [
  { role: 'Admin', nip: 'admin123', nik: 'admin123', username: 'admin', name: 'Admin', email: 'admin@polibatam.ac.id', jurusan: null, prodi: null, unit: null, status: 'Aktif', hasCompetencyRecord: 0 },
];

const INITIAL_USERS = [
  ...BASE_SYSTEM_AND_OTHER_JURUSAN_USERS,
  ...TI_USERS,
  ...MB_USERS,
  ...TM_USERS,
  ...TE_USERS,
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

    // Enforce composite uniqueness on (role, nip, jurusan) so same NIK can exist across roles or jurusans
    const [uniqIndexes] = await pool.query('SHOW INDEX FROM pengguna WHERE Non_unique = 0');
    const idxByName = new Map();
    for (const idx of uniqIndexes) {
      if (!idxByName.has(idx.Key_name)) idxByName.set(idx.Key_name, []);
      idxByName.get(idx.Key_name).push(idx.Column_name);
    }
    for (const [keyName, colNames] of idxByName.entries()) {
      if (
        keyName !== 'PRIMARY' &&
        (colNames.length === 1 && ['email', 'username', 'nip', 'nik'].includes(colNames[0]) ||
          keyName === 'uniq_role_nip')
      ) {
        await pool.query(`ALTER TABLE pengguna DROP INDEX \`${keyName}\``);
      }
    }
    if (!idxByName.has('uniq_role_nip_jurusan')) {
      await pool.query(
        'ALTER TABLE pengguna ADD UNIQUE KEY uniq_role_nip_jurusan (role, nip, jurusan)'
      );
    }

    // Prune obsolete dummy accounts for jurusans that already have official Data SDM lists
    const validOfficialKeys = new Set(
      [...TI_USERS, ...MB_USERS, ...TM_USERS, ...TE_USERS].map(
        (u) => `${u.role}::${String(u.nip).trim()}::${u.jurusan || ''}`
      )
    );
    const [existingManagedUsers] = await pool.query(
      "SELECT id, role, nip, jurusan FROM pengguna WHERE jurusan IN ('Teknik Informatika', 'Manajemen Bisnis', 'Manajemen dan Bisnis', 'Teknik Mesin', 'Teknik Elektro') AND role <> 'Admin'"
    );
    const obsoleteUserIds = existingManagedUsers
      .filter((u) => !validOfficialKeys.has(`${u.role}::${String(u.nip).trim()}::${u.jurusan || ''}`))
      .map((u) => u.id);

    if (obsoleteUserIds.length > 0) {
      const cleanupTables = [
        { name: 'kompetensi_laboran', mode: 'delete', col: 'user_id' },
        { name: 'nilai_pengajar', mode: 'delete', col: 'user_id' },
        { name: 'nilai_kompetensi_pengajar', mode: 'setnull', col: 'user_id' },
        { name: 'nilai_kompetensi_wali', mode: 'setnull', col: 'user_id' },
      ];
      for (const tbl of cleanupTables) {
        const [exists] = await pool.query(`SHOW TABLES LIKE '${tbl.name}'`);
        if (exists.length === 0) continue;
        if (tbl.mode === 'delete') {
          await pool.query(`DELETE FROM \`${tbl.name}\` WHERE \`${tbl.col}\` IN (?)`, [obsoleteUserIds]);
        } else {
          await pool.query(`UPDATE \`${tbl.name}\` SET \`${tbl.col}\` = NULL WHERE \`${tbl.col}\` IN (?)`, [obsoleteUserIds]);
        }
      }
      await pool.query('DELETE FROM pengguna WHERE id IN (?)', [obsoleteUserIds]);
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
      const [existing] = await pool.query(
        'SELECT id FROM pengguna WHERE role = ? AND nip = ? AND (jurusan <=> ?) LIMIT 1',
        [user.role, user.nip, user.jurusan]
      );
      if (existing[0]) {
        await pool.query(
          `UPDATE pengguna
           SET nik = ?, username = ?, name = ?, email = ?, password = ?, jurusan = ?, prodi = ?, unit = ?, status = ?, has_competency_record = ?
           WHERE id = ?`,
          [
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
            existing[0].id,
          ]
        );
      } else {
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
    }

    // Re-link recap tables (nilai_kompetensi_pengajar / nilai_kompetensi_wali) by lecturer_nip where user_id is NULL
    for (const recapTbl of ['nilai_kompetensi_pengajar', 'nilai_kompetensi_wali']) {
      const [exists] = await pool.query(`SHOW TABLES LIKE '${recapTbl}'`);
      if (exists.length > 0) {
        await pool.query(
          `UPDATE \`${recapTbl}\` r
           INNER JOIN pengguna p ON (p.nip = r.lecturer_nip OR p.nik = r.lecturer_nip)
             AND p.role IN ('Dosen', 'KPS', 'Sekjur', 'Kajur')
           SET r.user_id = p.id
           WHERE r.user_id IS NULL`
        );
      }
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
