const express = require('express');
const {
  resolveSekjurJurusan,
  fetchDistribusiBebanPayload,
  saveKajurGapDecision,
} = require('../controllers/sekjurController');
const { verifyToken, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(verifyToken, requireRole('Kajur'));

/**
 * Read-only view for Kajur Analisis Gap combining mata_kuliah,
 * nilai_kompetensi_pengajar, Sekjur's distribusi_beban_slot, and Laboran's sarana_prasarana.
 */
router.get('/analisis-gap', async (req, res) => {
  const academicYear = String(req.query?.academicYear || '2026/2027').trim();
  const semester = req.query?.semester === 'Genap' ? 'Genap' : 'Ganjil';

  try {
    const jurusan = await resolveSekjurJurusan(req.user);
    const payload = await fetchDistribusiBebanPayload(
      jurusan,
      academicYear,
      semester
    );

    return res.json({
      status: 'success',
      ...payload,
    });
  } catch (error) {
    console.error('GET /api/kajur/analisis-gap error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal memuat data analisis gap dari database.',
    });
  }
});

router.put('/analisis-gap/decision', saveKajurGapDecision);

module.exports = router;