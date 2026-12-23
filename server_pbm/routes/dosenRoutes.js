const express = require('express');
const {
  getCompetencies,
  saveDraft,
  submitCompetencies,
} = require('../controllers/dosenController');
const { verifyToken, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(verifyToken, requireRole('Dosen'));

router.get('/competencies', getCompetencies);
router.put('/competencies/draft', saveDraft);
router.post('/competencies/submit', submitCompetencies);

module.exports = router;
