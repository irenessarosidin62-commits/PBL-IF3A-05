const express = require('express');
const { login, getMe, getRoles } = require('../controllers/authController');
const { verifyToken } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/login', login);
router.get('/me', verifyToken, getMe);
router.get('/roles', getRoles);

module.exports = router;
