const bcrypt = require('bcryptjs');
const pool = require('../config/db');

const VALID_ROLES = ['Admin', 'Tata Usaha', 'KPS', 'Laboran', 'Sekjur', 'Kajur', 'Dosen'];
const VALID_STATUSES = ['Aktif', 'Nonaktif'];
const JURUSAN_LIST = ['Manajemen Bisnis', 'Teknik Elektro', 'Teknik Informatika', 'Teknik Mesin'];

const inferJurusan = (row) => {
  if (row.jurusan) return row.jurusan;
  const source = `${row.unit || ''} ${row.prodi || ''}`.toLowerCase();
  const matched = JURUSAN_LIST.find((j) => source.includes(j.toLowerCase()));
  return matched || '';
};

const mapUserRow = (row) => ({
  id: row.id,
  name: row.name,
  nipNik: row.nik || row.nip,
  nip: row.nip,
  nik: row.nik,
  username: row.username || '',
  email: row.email,
  role: row.role,
  jurusan: inferJurusan(row),
  prodi: row.prodi,
  unit: row.unit,
  status: row.status,
  hasCompetencyRecord: Boolean(row.has_competency_record),
});

/**
 * Lists users with optional search, role filter, jurusan filter, and pagination (or all rows when limit=all).
 */
const getUsers = async (req, res) => {
  const { search = '', role = 'Semua Peran', jurusan = 'Semua Jurusan', page = '1', limit = '10' } = req.query;

  const conditions = [];
  const params = [];

  if (search && search.trim() !== '') {
    const keyword = `%${search.trim()}%`;
    conditions.push('(name LIKE ? OR nip LIKE ? OR nik LIKE ? OR username LIKE ? OR email LIKE ? OR jurusan LIKE ?)');
    params.push(keyword, keyword, keyword, keyword, keyword, keyword);
  }

  if (role && role !== 'Semua Peran') {
    conditions.push('role = ?');
    params.push(role);
  }

  if (jurusan && jurusan !== 'Semua Jurusan') {
    conditions.push('jurusan = ?');
    params.push(jurusan);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  try {
    if (limit === 'all') {
      const [rows] = await pool.query(
        `SELECT id, role, nip, nik, username, name, email, jurusan, prodi, unit, status, has_competency_record
         FROM pengguna ${whereClause}
         ORDER BY id DESC`,
        params
      );

      return res.json({
        status: 'success',
        users: rows.map(mapUserRow),
        total: rows.length,
        page: 1,
        totalPages: 1,
        limit: rows.length,
      });
    }

    const parsedLimit = Math.max(1, Number.parseInt(limit, 10) || 10);
    const parsedPage = Math.max(1, Number.parseInt(page, 10) || 1);

    const [countRows] = await pool.query(
      `SELECT COUNT(*) AS total FROM pengguna ${whereClause}`,
      params
    );

    const total = countRows[0]?.total || 0;
    const totalPages = Math.ceil(total / parsedLimit) || 1;
    const validPage = Math.min(parsedPage, totalPages);
    const offset = (validPage - 1) * parsedLimit;

    const [rows] = await pool.query(
      `SELECT id, role, nip, nik, username, name, email, jurusan, prodi, unit, status, has_competency_record
       FROM pengguna ${whereClause}
       ORDER BY id DESC
       LIMIT ? OFFSET ?`,
      [...params, parsedLimit, offset]
    );

    return res.json({
      status: 'success',
      users: rows.map(mapUserRow),
      total,
      page: validPage,
      totalPages,
      limit: parsedLimit,
    });
  } catch (error) {
    console.error('getUsers error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal memuat data pengguna.',
    });
  }
};

/**
 * Creates a new user account with bcrypt-hashed password.
 */
const createUser = async (req, res) => {
  const { name, nipNik, username, email, password, role, jurusan, unit, status } = req.body || {};

  if (!name?.trim() || !nipNik?.trim() || !username?.trim() || !email?.trim() || !password || !role) {
    return res.status(400).json({
      status: 'error',
      message: 'Semua field wajib diisi.',
    });
  }

  if (!VALID_ROLES.includes(role)) {
    return res.status(400).json({
      status: 'error',
      message: 'Peran tidak valid.',
    });
  }

  const normalizedStatus = VALID_STATUSES.includes(status) ? status : 'Aktif';
  const cleanName = name.trim();
  const cleanNip = nipNik.trim();
  const cleanUsername = username.trim();
  const cleanEmail = email.trim();

  try {
    const [existing] = await pool.query(
      `SELECT id, username, email, role, nip
       FROM pengguna
       WHERE LOWER(username) = LOWER(?) OR LOWER(email) = LOWER(?) OR (role = ? AND nip = ?)
       LIMIT 1`,
      [cleanUsername, cleanEmail, role, cleanNip]
    );

    if (existing[0]) {
      if (existing[0].username?.toLowerCase() === cleanUsername.toLowerCase()) {
        return res.status(409).json({ status: 'error', message: 'Nama pengguna sudah terdaftar.' });
      }
      if (existing[0].email?.toLowerCase() === cleanEmail.toLowerCase()) {
        return res.status(409).json({ status: 'error', message: 'Surel sudah terdaftar.' });
      }
      return res.status(409).json({ status: 'error', message: 'Kombinasi peran dan NIP/NIK sudah terdaftar.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const cleanJurusan = role === 'Admin' ? (jurusan?.trim() || null) : (jurusan?.trim() || 'Teknik Informatika');
    const cleanUnit = unit?.trim() || (role === 'Tata Usaha' && cleanJurusan ? `Jurusan ${cleanJurusan}` : null);

    const [result] = await pool.query(
      `INSERT INTO pengguna (role, nip, nik, username, name, email, password, jurusan, unit, status, has_competency_record)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
      [role, cleanNip, cleanNip, cleanUsername, cleanName, cleanEmail, hashedPassword, cleanJurusan, cleanUnit, normalizedStatus]
    );

    const [rows] = await pool.query(
      `SELECT id, role, nip, nik, username, name, email, jurusan, prodi, unit, status, has_competency_record
       FROM pengguna WHERE id = ? LIMIT 1`,
      [result.insertId]
    );

    return res.status(201).json({
      status: 'success',
      user: mapUserRow(rows[0]),
    });
  } catch (error) {
    console.error('createUser error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal menyimpan data pengguna.',
    });
  }
};

/**
 * Updates an existing user's profile and optionally hashes a new password.
 */
const updateUser = async (req, res) => {
  const userId = Number.parseInt(req.params.id, 10);
  const { name, nipNik, username, email, password, role, jurusan, unit, status } = req.body || {};

  if (!userId) {
    return res.status(400).json({ status: 'error', message: 'ID pengguna tidak valid.' });
  }

  if (!name?.trim() || !nipNik?.trim() || !username?.trim() || !email?.trim() || !role) {
    return res.status(400).json({ status: 'error', message: 'Data pengguna wajib diisi lengkap.' });
  }

  if (!VALID_ROLES.includes(role)) {
    return res.status(400).json({ status: 'error', message: 'Peran tidak valid.' });
  }

  const normalizedStatus = VALID_STATUSES.includes(status) ? status : 'Aktif';
  const cleanName = name.trim();
  const cleanNip = nipNik.trim();
  const cleanUsername = username.trim();
  const cleanEmail = email.trim();

  try {
    const [currentRows] = await pool.query(
      'SELECT id, nip, nik, jurusan, unit FROM pengguna WHERE id = ? LIMIT 1',
      [userId]
    );

    if (!currentRows[0]) {
      return res.status(404).json({ status: 'error', message: 'Pengguna tidak ditemukan.' });
    }

    const current = currentRows[0];

    const [duplicates] = await pool.query(
      `SELECT id, username, email
       FROM pengguna
       WHERE id <> ? AND (LOWER(username) = LOWER(?) OR LOWER(email) = LOWER(?))
       LIMIT 1`,
      [userId, cleanUsername, cleanEmail]
    );

    if (duplicates[0]) {
      if (duplicates[0].username?.toLowerCase() === cleanUsername.toLowerCase()) {
        return res.status(409).json({ status: 'error', message: 'Nama pengguna sudah terdaftar.' });
      }
      return res.status(409).json({ status: 'error', message: 'Surel sudah terdaftar.' });
    }

    // Preserve custom login alias (e.g. 'tu123') when nip differs from numeric nik
    const nextNip = !current.nik || current.nip === current.nik ? cleanNip : current.nip;
    const nextJurusan =
      role === 'Admin'
        ? (jurusan !== undefined ? jurusan?.trim() || null : current.jurusan)
        : (jurusan?.trim() || current.jurusan || 'Teknik Informatika');
    const nextUnit =
      role === 'Tata Usaha'
        ? `Jurusan ${nextJurusan || 'Teknik Informatika'}`
        : unit !== undefined
          ? unit?.trim() || null
          : current.unit;

    if (password && password.length > 0) {
      const hashedPassword = await bcrypt.hash(password, 10);
      await pool.query(
        `UPDATE pengguna
         SET name = ?, nip = ?, nik = ?, username = ?, email = ?, password = ?, role = ?, jurusan = ?, unit = ?, status = ?
         WHERE id = ?`,
        [cleanName, nextNip, cleanNip, cleanUsername, cleanEmail, hashedPassword, role, nextJurusan, nextUnit, normalizedStatus, userId]
      );
    } else {
      await pool.query(
        `UPDATE pengguna
         SET name = ?, nip = ?, nik = ?, username = ?, email = ?, role = ?, jurusan = ?, unit = ?, status = ?
         WHERE id = ?`,
        [cleanName, nextNip, cleanNip, cleanUsername, cleanEmail, role, nextJurusan, nextUnit, normalizedStatus, userId]
      );
    }

    const [updatedRows] = await pool.query(
      `SELECT id, role, nip, nik, username, name, email, jurusan, prodi, unit, status, has_competency_record
       FROM pengguna WHERE id = ? LIMIT 1`,
      [userId]
    );

    return res.json({
      status: 'success',
      user: mapUserRow(updatedRows[0]),
    });
  } catch (error) {
    console.error('updateUser error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal memperbarui data pengguna.',
    });
  }
};

/**
 * Updates only the active/inactive status of a user.
 */
const updateUserStatus = async (req, res) => {
  const userId = Number.parseInt(req.params.id, 10);
  const { status } = req.body || {};

  if (!userId || !VALID_STATUSES.includes(status)) {
    return res.status(400).json({ status: 'error', message: 'Status akun tidak valid.' });
  }

  try {
    const [result] = await pool.query('UPDATE pengguna SET status = ? WHERE id = ?', [status, userId]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ status: 'error', message: 'Pengguna tidak ditemukan.' });
    }

    const [rows] = await pool.query(
      `SELECT id, role, nip, nik, username, name, email, jurusan, prodi, unit, status, has_competency_record
       FROM pengguna WHERE id = ? LIMIT 1`,
      [userId]
    );

    return res.json({
      status: 'success',
      user: mapUserRow(rows[0]),
    });
  } catch (error) {
    console.error('updateUserStatus error:', error);
    return res.status(500).json({ status: 'error', message: 'Gagal memperbarui status pengguna.' });
  }
};

/**
 * Deletes a user unless linked to a competency record (returns 409 Conflict).
 */
const deleteUser = async (req, res) => {
  const userId = Number.parseInt(req.params.id, 10);

  if (!userId) {
    return res.status(400).json({ status: 'error', message: 'ID pengguna tidak valid.' });
  }

  try {
    const [rows] = await pool.query(
      `SELECT id, role, nip, nik, username, name, email, jurusan, prodi, unit, status, has_competency_record
       FROM pengguna WHERE id = ? LIMIT 1`,
      [userId]
    );

    if (!rows[0]) {
      return res.status(404).json({ status: 'error', message: 'Pengguna tidak ditemukan.' });
    }

    if (rows[0].has_competency_record) {
      return res.status(409).json({
        status: 'error',
        message: 'Pengguna sudah mengisi form kompetensi, datanya masih terhubung.',
        user: mapUserRow(rows[0]),
      });
    }

    await pool.query('DELETE FROM pengguna WHERE id = ?', [userId]);

    return res.json({
      status: 'success',
      id: userId,
    });
  } catch (error) {
    console.error('deleteUser error:', error);
    return res.status(500).json({ status: 'error', message: 'Gagal menghapus pengguna.' });
  }
};

/**
 * Imports a batch of validated user rows atomically inside a MySQL transaction.
 */
const importUsers = async (req, res) => {
  const { users: rowsToImport } = req.body || {};

  if (!Array.isArray(rowsToImport) || rowsToImport.length === 0) {
    return res.status(400).json({
      status: 'error',
      errors: [{ row: 1, reason: 'Tidak ada data pengguna untuk diimpor.' }],
    });
  }

  let connection;
  try {
    const [existingRows] = await pool.query('SELECT username, email, role, nip FROM pengguna');
    const existingUsernames = new Set(
      existingRows.map((u) => (u.username || '').toLowerCase()).filter(Boolean)
    );
    const existingEmails = new Set(existingRows.map((u) => u.email.toLowerCase()));
    const existingRoleNips = new Set(existingRows.map((u) => `${u.role}:${u.nip}`));

    const batchUsernames = new Set();
    const batchEmails = new Set();
    const batchRoleNips = new Set();
    const errors = [];
    const validRows = [];

    for (const item of rowsToImport) {
      const rowNumber = item.rowNumber || 0;
      const cleanName = String(item.name || '').trim();
      const cleanNip = String(item.nipNik || '').trim();
      const cleanUsername = String(item.username || '').trim();
      const cleanEmail = String(item.email || '').trim();
      const role = item.role;

      if (!cleanName || !cleanNip || !cleanUsername || !cleanEmail || !VALID_ROLES.includes(role)) {
        errors.push({ row: rowNumber, reason: 'Data baris tidak lengkap atau peran tidak valid.' });
        continue;
      }

      if (existingUsernames.has(cleanUsername.toLowerCase()) || batchUsernames.has(cleanUsername.toLowerCase())) {
        errors.push({ row: rowNumber, reason: 'Nama pengguna sudah terdaftar.' });
        continue;
      }

      if (existingEmails.has(cleanEmail.toLowerCase()) || batchEmails.has(cleanEmail.toLowerCase())) {
        errors.push({ row: rowNumber, reason: 'Surel sudah terdaftar.' });
        continue;
      }

      const roleNipKey = `${role}:${cleanNip}`;
      if (existingRoleNips.has(roleNipKey) || batchRoleNips.has(roleNipKey)) {
        errors.push({ row: rowNumber, reason: 'Kombinasi peran dan NIP/NIK sudah terdaftar.' });
        continue;
      }

      batchUsernames.add(cleanUsername.toLowerCase());
      batchEmails.add(cleanEmail.toLowerCase());
      batchRoleNips.add(roleNipKey);

      const cleanJurusan =
        role === 'Admin'
          ? (item.jurusan ? String(item.jurusan).trim() : null)
          : (JURUSAN_LIST.find((j) => j.toLowerCase() === String(item.jurusan || '').trim().toLowerCase()) || 'Teknik Informatika');

      validRows.push({
        name: cleanName,
        nip: cleanNip,
        username: cleanUsername,
        email: cleanEmail,
        role,
        jurusan: cleanJurusan,
        unit: role === 'Tata Usaha' && cleanJurusan ? `Jurusan ${cleanJurusan}` : null,
      });
    }

    if (errors.length > 0) {
      return res.status(400).json({ status: 'error', errors });
    }

    const defaultPasswordHash = await bcrypt.hash('password123', 10);

    connection = await pool.getConnection();
    await connection.beginTransaction();

    for (const row of validRows) {
      await connection.query(
        `INSERT INTO pengguna (role, nip, nik, username, name, email, password, jurusan, unit, status, has_competency_record)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Aktif', 0)`,
        [row.role, row.nip, row.nip, row.username, row.name, row.email, defaultPasswordHash, row.jurusan, row.unit]
      );
    }

    await connection.commit();

    return res.status(201).json({
      status: 'success',
      count: validRows.length,
    });
  } catch (error) {
    if (connection) await connection.rollback();
    console.error('importUsers error:', error);
    return res.status(500).json({
      status: 'error',
      errors: [{ row: 1, reason: 'Terjadi kesalahan pada server saat mengimpor data.' }],
    });
  } finally {
    if (connection) connection.release();
  }
};

module.exports = {
  getUsers,
  createUser,
  updateUser,
  updateUserStatus,
  deleteUser,
  importUsers,
};
