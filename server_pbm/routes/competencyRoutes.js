const express = require('express');
const {
  getKpsCourses,
  getForms,
  createForm,
  updateForm,
  publishForm,
  deleteForm,
  getRecap,
} = require('../controllers/competencyController');
const { verifyToken, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/recap', verifyToken, requireRole('Tata Usaha', 'Sekjur', 'Kajur'), getRecap);

router.use(verifyToken, requireRole('Tata Usaha'));

router.get('/kps-courses', getKpsCourses);
router.get('/forms', getForms);
router.post('/forms', createForm);
router.put('/forms/:id', updateForm);
router.patch('/forms/:id/publish', publishForm);
router.delete('/forms/:id', deleteForm);

module.exports = router;
