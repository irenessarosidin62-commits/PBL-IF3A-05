const express = require('express');
const {
  getCurriculum,
  getEquivalenceCandidates,
  createCurriculumCourse,
  updateCurriculumCourse,
  deleteCurriculumCourse,
  migrateLocalCurriculum,
  importCurriculumBatch,
} = require('../controllers/kpsController');
const { verifyToken, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(verifyToken, requireRole('KPS'));

router.get('/curriculum', getCurriculum);
router.get('/curriculum/equivalence-candidates', getEquivalenceCandidates);
router.post('/curriculum/migrate-local', migrateLocalCurriculum);
router.post('/curriculum/import', importCurriculumBatch);
router.post('/curriculum', createCurriculumCourse);
router.put('/curriculum/:id', updateCurriculumCourse);
router.delete('/curriculum/:id', deleteCurriculumCourse);

module.exports = router;
