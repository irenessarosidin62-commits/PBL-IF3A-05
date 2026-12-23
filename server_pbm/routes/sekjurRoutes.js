const express = require('express');
const {
  getTuUsers,
  getTuCandidates,
  createTuUser,
  updateTuUserStatus,
  setActiveTuUser,
} = require('../controllers/sekjurController');
const { verifyToken, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(verifyToken, requireRole('Sekjur'));

router.get('/tu-users', getTuUsers);
router.get('/tu-candidates', getTuCandidates);
router.post('/tu-users', createTuUser);
router.patch('/tu-users/:id/status', updateTuUserStatus);
router.put('/tu-users/active', setActiveTuUser);

module.exports = router;
