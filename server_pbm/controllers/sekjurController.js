const bcrypt = require('bcryptjs');
const pool = require('../config/db');

const VALID_STATUSES = ['Aktif', 'Nonaktif'];
const JURUSAN_LIST = [
  'Manajemen Bisnis',
  'Teknik Elektro',
  'Teknik Informatika',
  'Teknik Mesin',
];

const inferJurusanFromText = (text = '') => {
  const lower = String(text).toLowerCase();
  return JURUSAN_LIST.find((j) => lower.includes(j.toLowerCase())) || '';
};

const resolveSekjurJurusan = async (reqUser) => {
  const [rows] = await pool.query(
    'SELECT jurusan, unit, prodi FROM pengguna WHERE id = ? LIMIT 1',
    [reqUser.id]
  );

  const dbUser = rows[0];
  return (
    dbUser?.jurusan ||
    reqUser.jurusan ||
    inferJurusanFromText(`${dbUser?.unit || ''} ${dbUser?.prodi || ''}`) ||
    'Teknik Informatika'
  );
};

const mapTuUserRow = (row, fallbackJurusan) => ({
  id: row.id,
  name: row.name,
  nip: row.nip,
  nik: row.nik,
  username: row.username || '',
  email: row.email,
  jurusan: row.jurusan || inferJurusanFromText(row.unit) || fallbackJurusan,
  unit: row.unit || '',
  status: row.status,
});

const fetchTuUsersByJurusan = async (dbConn, jurusan) => {
  const [rows] = await dbConn.query(
    `SELECT id, role, nip, nik, username, name, email, jurusan, unit, status
     FROM pengguna
     WHERE role = 'Tata Usaha'
       AND (
         LOWER(COALESCE(jurusan, '')) = LOWER(?)
         OR (
           (jurusan IS NULL OR TRIM(jurusan) = '')
           AND LOWER(COALESCE(unit, '')) LIKE LOWER(?)
         )
       )
     ORDER BY id ASC`,
    [jurusan, `%${jurusan}%`]
  );

  return rows.map((row) => mapTuUserRow(row, jurusan));
};

/**
 * Returns all Tata Usaha (TU) user accounts belonging to the Sekjur's jurusan.
 */
const getTuUsers = async (req, res) => {
  try {
    const jurusan = await resolveSekjurJurusan(req.user);
    const tuUsers = await fetchTuUsersByJurusan(pool, jurusan);
    const activeTu = tuUsers.find((u) => u.status === 'Aktif') || null;

    return res.json({
      status: 'success',
      jurusan,
      tuUsers,
      activeTu,
    });
  } catch (error) {
    console.error('getTuUsers error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal memuat daftar pengguna TU jurusan.',
    });
  }
};

/**
 * Returns Tata Usaha (TU) user accounts created by Admin within the Sekjur's jurusan
 * so Sekjur can select a TU from the same jurusan (with NIP/NIK and email).
 */
const getTuCandidates = async (req, res) => {
  try {
    const jurusan = await resolveSekjurJurusan(req.user);
    const candidates = await fetchTuUsersByJurusan(pool, jurusan);

    return res.json({
      status: 'success',
      jurusan,
      candidates,
    });
  } catch (error) {
    console.error('getTuCandidates error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal memuat daftar akun TU dari Admin.',
    });
  }
};

/**
 * Assigns an existing Admin-created Tata Usaha (TU) user account (by userId)
 * to the Sekjur's jurusan, or falls back to inserting if direct payload is sent.
 */
const createTuUser = async (req, res) => {
  const { userId, name, nipNik, username, email, status, password } = req.body || {};
  const normalizedStatus = VALID_STATUSES.includes(status) ? status : 'Aktif';

  if (userId !== undefined && userId !== null && String(userId).trim() !== '') {
    const targetId = Number.parseInt(userId, 10);
    if (!Number.isInteger(targetId) || targetId <= 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Silakan pilih pengguna TU yang valid.',
      });
    }

    try {
      const jurusan = await resolveSekjurJurusan(req.user);
      const [rows] = await pool.query(
        `SELECT id, name, role
         FROM pengguna
         WHERE id = ? AND role = 'Tata Usaha'
         LIMIT 1`,
        [targetId]
      );

      if (!rows[0]) {
        return res.status(404).json({
          status: 'error',
          message: 'Akun Tenaga Administrasi (TU) tidak ditemukan di data Admin.',
        });
      }

      await pool.query(
        `UPDATE pengguna
         SET jurusan = ?,
             unit = ?,
             status = ?
         WHERE id = ?`,
        [jurusan, `Jurusan ${jurusan}`, normalizedStatus, targetId]
      );

      const tuUsers = await fetchTuUsersByJurusan(pool, jurusan);
      const updatedUser = tuUsers.find((u) => u.id === targetId) || null;

      return res.status(201).json({
        status: 'success',
        message: `Tenaga Administrasi "${rows[0].name}" berhasil ditambahkan ke Jurusan ${jurusan}.`,
        jurusan,
        user: updatedUser,
        tuUsers,
      });
    } catch (error) {
      console.error('createTuUser assign error:', error);
      return res.status(500).json({
        status: 'error',
        message: 'Gagal menambahkan Tenaga Administrasi (TU) ke jurusan.',
      });
    }
  }

  if (!name?.trim() || !nipNik?.trim() || !email?.trim()) {
    return res.status(400).json({
      status: 'error',
      message: 'Nama, NIP/NIK, dan email wajib diisi.',
    });
  }

  const cleanName = name.trim();
  const cleanNip = nipNik.trim();
  const cleanUsername = username?.trim() || null;
  const cleanEmail = email.trim();

  try {
    const jurusan = await resolveSekjurJurusan(req.user);

    const dupConditions = [
      'LOWER(email) = LOWER(?)',
      "(role = 'Tata Usaha' AND nip = ?)",
    ];
    const dupParams = [cleanEmail, cleanNip];

    if (cleanUsername) {
      dupConditions.push('LOWER(username) = LOWER(?)');
      dupParams.push(cleanUsername);
    }

    const [existing] = await pool.query(
      `SELECT id, username, email, role, nip
       FROM pengguna
       WHERE ${dupConditions.join(' OR ')}
       LIMIT 1`,
      dupParams
    );

    if (existing[0]) {
      if (cleanUsername && existing[0].username?.toLowerCase() === cleanUsername.toLowerCase()) {
        return res.status(409).json({
          status: 'error',
          message: 'Nama pengguna sudah terdaftar.',
        });
      }
      if (existing[0].email?.toLowerCase() === cleanEmail.toLowerCase()) {
        return res.status(409).json({
          status: 'error',
          message: 'Email sudah terdaftar.',
        });
      }
      return res.status(409).json({
        status: 'error',
        message: 'NIP/NIK untuk peran Tata Usaha sudah terdaftar.',
      });
    }

    const hashedPassword = await bcrypt.hash(password || 'password123', 10);
    const [result] = await pool.query(
      `INSERT INTO pengguna (role, nip, nik, username, name, email, password, jurusan, unit, status, has_competency_record)
       VALUES ('Tata Usaha', ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
      [
        cleanNip,
        cleanNip,
        cleanUsername,
        cleanName,
        cleanEmail,
        hashedPassword,
        jurusan,
        `Jurusan ${jurusan}`,
        normalizedStatus,
      ]
    );

    const tuUsers = await fetchTuUsersByJurusan(pool, jurusan);
    const createdUser = tuUsers.find((u) => u.id === result.insertId) || null;

    return res.status(201).json({
      status: 'success',
      message: `Tenaga Administrasi "${cleanName}" berhasil ditambahkan.`,
      jurusan,
      user: createdUser,
      tuUsers,
    });
  } catch (error) {
    console.error('createTuUser error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal menambahkan Tenaga Administrasi (TU).',
    });
  }
};

/**
 * Toggles an individual Tata Usaha (TU) user's status ('Aktif' or 'Nonaktif')
 * within the Sekjur's jurusan.
 */
const updateTuUserStatus = async (req, res) => {
  const targetUserId = Number.parseInt(req.params.id, 10);
  const { status } = req.body || {};

  if (!Number.isInteger(targetUserId) || targetUserId <= 0) {
    return res.status(400).json({
      status: 'error',
      message: 'ID pengguna TU tidak valid.',
    });
  }

  if (!VALID_STATUSES.includes(status)) {
    return res.status(400).json({
      status: 'error',
      message: 'Status harus Aktif atau Nonaktif.',
    });
  }

  try {
    const jurusan = await resolveSekjurJurusan(req.user);

    const [targetRows] = await pool.query(
      `SELECT id, name, status
       FROM pengguna
       WHERE id = ?
         AND role = 'Tata Usaha'
         AND (
           LOWER(COALESCE(jurusan, '')) = LOWER(?)
           OR (
             (jurusan IS NULL OR TRIM(jurusan) = '')
             AND LOWER(COALESCE(unit, '')) LIKE LOWER(?)
           )
         )
       LIMIT 1`,
      [targetUserId, jurusan, `%${jurusan}%`]
    );

    if (!targetRows[0]) {
      return res.status(404).json({
        status: 'error',
        message: `Pengguna TU tidak ditemukan pada Jurusan ${jurusan}.`,
      });
    }

    await pool.query(
      `UPDATE pengguna
       SET status = ?,
           jurusan = COALESCE(NULLIF(TRIM(jurusan), ''), ?),
           unit = COALESCE(NULLIF(TRIM(unit), ''), ?)
       WHERE id = ?`,
      [status, jurusan, `Jurusan ${jurusan}`, targetUserId]
    );

    const tuUsers = await fetchTuUsersByJurusan(pool, jurusan);
    const updatedUser = tuUsers.find((u) => u.id === targetUserId) || null;

    return res.json({
      status: 'success',
      message:
        status === 'Aktif'
          ? `${targetRows[0].name} berhasil diaktifkan sebagai TU.`
          : `${targetRows[0].name} berhasil dinonaktifkan.`,
      jurusan,
      user: updatedUser,
      tuUsers,
    });
  } catch (error) {
    console.error('updateTuUserStatus error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal memperbarui status pengguna TU.',
    });
  }
};

/**
 * Legacy single-active TU switcher kept for compatibility.
 */
const setActiveTuUser = async (req, res) => {
  const targetUserId = Number.parseInt(req.body?.userId, 10);

  if (!Number.isInteger(targetUserId) || targetUserId <= 0) {
    return res.status(400).json({
      status: 'error',
      message: 'Silakan pilih pengguna TU yang valid.',
    });
  }

  let connection;
  try {
    const jurusan = await resolveSekjurJurusan(req.user);
    connection = await pool.getConnection();
    await connection.beginTransaction();

    const [targetRows] = await connection.query(
      `SELECT id, role, name, jurusan, unit, status
       FROM pengguna
       WHERE id = ?
         AND role = 'Tata Usaha'
         AND (
           LOWER(COALESCE(jurusan, '')) = LOWER(?)
           OR (
             (jurusan IS NULL OR TRIM(jurusan) = '')
             AND LOWER(COALESCE(unit, '')) LIKE LOWER(?)
           )
         )
       LIMIT 1`,
      [targetUserId, jurusan, `%${jurusan}%`]
    );

    if (!targetRows[0]) {
      await connection.rollback();
      return res.status(404).json({
        status: 'error',
        message: `Pengguna TU tidak ditemukan pada Jurusan ${jurusan}.`,
      });
    }

    await connection.query(
      `UPDATE pengguna
       SET status = 'Nonaktif'
       WHERE role = 'Tata Usaha'
         AND id <> ?
         AND (
           LOWER(COALESCE(jurusan, '')) = LOWER(?)
           OR (
             (jurusan IS NULL OR TRIM(jurusan) = '')
             AND LOWER(COALESCE(unit, '')) LIKE LOWER(?)
           )
         )`,
      [targetUserId, jurusan, `%${jurusan}%`]
    );

    await connection.query(
      `UPDATE pengguna
       SET status = 'Aktif',
           jurusan = COALESCE(NULLIF(TRIM(jurusan), ''), ?),
           unit = COALESCE(NULLIF(TRIM(unit), ''), ?)
       WHERE id = ?`,
      [jurusan, `Jurusan ${jurusan}`, targetUserId]
    );

    await connection.commit();

    const tuUsers = await fetchTuUsersByJurusan(pool, jurusan);
    const activeTu = tuUsers.find((u) => u.id === targetUserId) || null;

    return res.json({
      status: 'success',
      message: `TU aktif Jurusan ${jurusan} berhasil diperbarui menjadi ${targetRows[0].name}.`,
      jurusan,
      tuUsers,
      activeTu,
    });
  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch {
        // ignore rollback error
      }
    }
    console.error('setActiveTuUser error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal memperbarui TU aktif jurusan.',
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

module.exports = {
  getTuUsers,
  getTuCandidates,
  createTuUser,
  updateTuUserStatus,
  setActiveTuUser,
};
