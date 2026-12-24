const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'siap_pbm_polibatam_dev_secret_2026';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1d';

const AVAILABLE_ROLES = [
  { value: 'Admin', label: 'Admin' },
  { value: 'Tata Usaha', label: 'Tata Usaha' },
  { value: 'KPS', label: 'Kepala Program Studi' },
  { value: 'Laboran', label: 'Laboran' },
  { value: 'Sekjur', label: 'Sekretaris Jurusan' },
  { value: 'Kajur', label: 'Kepala Jurusan' },
  { value: 'Dosen', label: 'Dosen' },
];

// Pejabat akademik jurusan (Kajur, Sekjur, KPS) juga merangkap sebagai Dosen
const DOSEN_ELIGIBLE_ROLES = ['Dosen', 'KPS', 'Sekjur', 'Kajur'];

/**
 * Authenticates a user by role, NIK/NIP, and password, returning a signed JWT and sanitized user profile.
 */
const login = async (req, res) => {
  const { role, nip, password } = req.body || {};

  if (!role || !nip || !password) {
    return res.status(400).json({
      status: 'error',
      message: 'Peran, NIK/NIP, dan kata sandi wajib diisi',
    });
  }

  try {
    const cleanIdentifier = String(nip).trim();
    const roleFilter = role === 'Dosen' ? DOSEN_ELIGIBLE_ROLES : [role];
    const rolePlaceholders = roleFilter.map(() => '?').join(', ');

    const [rows] = await pool.query(
      `SELECT id, role, nip, nik, username, name, email, password, jurusan, prodi, unit, status
       FROM pengguna
       WHERE role IN (${rolePlaceholders}) AND (nip = ? OR nik = ?)
       ORDER BY CASE WHEN role = ? THEN 0 ELSE 1 END, id ASC
       LIMIT 1`,
      [...roleFilter, cleanIdentifier, cleanIdentifier, role]
    );

    const user = rows[0];
    if (!user) {
      return res.status(401).json({
        status: 'error',
        message: 'NIK/NIP atau kata sandi salah',
      });
    }

    if (user.status === 'Nonaktif') {
      return res.status(403).json({
        status: 'error',
        message: 'Akun Anda sedang nonaktif. Hubungi Admin.',
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        status: 'error',
        message: 'NIK/NIP atau kata sandi salah',
      });
    }

    // Active session role follows the chosen login role (e.g. Kajur/Sekjur/KPS logging in as Dosen)
    const activeRole = role;
    const token = jwt.sign(
      {
        id: user.id,
        role: activeRole,
        primaryRole: user.role,
        nip: user.nip,
        name: user.name,
        jurusan: user.jurusan || null,
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    const { password: _password, ...userData } = user;

    return res.json({
      status: 'success',
      token,
      user: {
        ...userData,
        role: activeRole,
        primaryRole: user.role,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Terjadi kesalahan pada server saat proses login',
    });
  }
};

/**
 * Returns the authenticated user's fresh profile from MySQL, preserving the active login role from JWT.
 */
const getMe = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, role, nip, nik, username, name, email, jurusan, prodi, unit, status
       FROM pengguna
       WHERE id = ?
       LIMIT 1`,
      [req.user.id]
    );

    if (!rows[0]) {
      return res.status(404).json({
        status: 'error',
        message: 'Pengguna tidak ditemukan',
      });
    }

    return res.json({
      status: 'success',
      user: {
        ...rows[0],
        role: req.user.role || rows[0].role,
        primaryRole: rows[0].role,
      },
    });
  } catch (error) {
    console.error('Get profile error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal mengambil profil pengguna',
    });
  }
};

/**
 * Returns the list of supported roles for login.
 */
const getRoles = (_req, res) => {
  return res.json({
    status: 'success',
    roles: AVAILABLE_ROLES,
  });
};

module.exports = { login, getMe, getRoles };
