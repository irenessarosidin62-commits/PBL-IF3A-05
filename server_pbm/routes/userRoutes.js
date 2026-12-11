const express = require('express');
const {
  getUsers,
  createUser,
  updateUser,
  updateUserStatus,
  deleteUser,
  importUsers,
} = require('../controllers/userController');
const { verifyToken, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(verifyToken, requireRole('Admin'));

router.get('/', getUsers);
router.post('/', createUser);
router.post('/import', importUsers);
router.put('/:id', updateUser);
router.patch('/:id/status', updateUserStatus);
router.delete('/:id', deleteUser);

module.exports = router;
