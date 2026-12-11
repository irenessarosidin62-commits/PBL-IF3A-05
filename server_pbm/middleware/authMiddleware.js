const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'siap_pbm_polibatam_dev_secret_2026';

/**
 * Verifies the Bearer JWT token from the Authorization header and attaches the decoded payload to req.user.
 */
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      status: 'error',
      message: 'Token autentikasi tidak ditemukan',
    });
  }

  const token = authHeader.slice(7);

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    return next();
  } catch {
    return res.status(401).json({
      status: 'error',
      message: 'Token tidak valid atau sudah kedaluwarsa',
    });
  }
};

/**
 * Restricts route access to users whose JWT role matches one of the allowed roles.
 */
const requireRole = (...allowedRoles) => (req, res, next) => {
  if (!req.user || !allowedRoles.includes(req.user.role)) {
    return res.status(403).json({
      status: 'error',
      message: 'Anda tidak memiliki hak akses untuk fitur ini',
    });
  }
  return next();
};

module.exports = { verifyToken, requireRole };
