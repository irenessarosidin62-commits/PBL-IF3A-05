const express = require('express');
const {
  getCategories,
  createCategory,
  renameCategory,
  getRooms,
  createRoom,
  updateRoom,
  importRooms,
  getCompetencies,
  usePreviousPeriod,
  saveCompetencyDraft,
  submitCompetencies,
} = require('../controllers/laboranController');
const { verifyToken, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(verifyToken, requireRole('Laboran'));

// Kategori Ruang
router.get('/categories', getCategories);
router.post('/categories', createCategory);
router.put('/categories', renameCategory);

// Sarana dan Prasarana
router.get('/sarpras', getRooms);
router.post('/sarpras', createRoom);
router.post('/sarpras/import', importRooms);
router.put('/sarpras/:id', updateRoom);

// Formulir Kompetensi Laboran
router.get('/competencies', getCompetencies);
router.post('/competencies/use-previous', usePreviousPeriod);
router.put('/competencies/draft', saveCompetencyDraft);
router.post('/competencies/submit', submitCompetencies);

module.exports = router;
