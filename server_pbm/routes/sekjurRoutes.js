const express = require('express');
const {
  getTuUsers,
  getTuCandidates,
  createTuUser,
  updateTuUserStatus,
  setActiveTuUser,
  getProdiKpsList,
  createProdiItem,
  updateProdiKps,
  importProdiItems,
  getDosenWaliData,
  assignDosenWali,
  removeDosenWali,
  importDosenWaliItems,
  getDistribusiBeban,
  saveDistribusiKoordinator,
  saveDistribusiSlot,
  saveDistribusiDraft,
  submitDistribusiToKajur,
  applyDistribusiRecommendation,
  importDistribusiExcel,
} = require('../controllers/sekjurController');
const { verifyToken, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(verifyToken, requireRole('Sekjur'));

// Tenaga Administrasi (TU) Jurusan
router.get('/tu-users', getTuUsers);
router.get('/tu-candidates', getTuCandidates);
router.post('/tu-users', createTuUser);
router.patch('/tu-users/:id/status', updateTuUserStatus);
router.put('/tu-users/active', setActiveTuUser);

// Program Studi & KPS (Kelola SDM Jurusan)
router.get('/prodi', getProdiKpsList);
router.post('/prodi', createProdiItem);
router.put('/prodi/:id/kps', updateProdiKps);
router.post('/prodi/import', importProdiItems);

// Pemetaan Dosen Wali
router.get('/dosen-wali', getDosenWaliData);
router.put('/dosen-wali/assign', assignDosenWali);
router.delete('/dosen-wali/:id', removeDosenWali);
router.post('/dosen-wali/import', importDosenWaliItems);

// Distribusi Beban Pengajar & Ruang per Mata Kuliah
router.get('/distribusi-beban', getDistribusiBeban);
router.put('/distribusi-beban/koordinator', saveDistribusiKoordinator);
router.put('/distribusi-beban/slot', saveDistribusiSlot);
router.put('/distribusi-beban/draft', saveDistribusiDraft);
router.post('/distribusi-beban/submit', submitDistribusiToKajur);
router.post('/distribusi-beban/apply-recommendation', applyDistribusiRecommendation);
router.post('/distribusi-beban/import', importDistribusiExcel);

module.exports = router;
