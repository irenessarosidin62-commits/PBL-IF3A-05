-- Migration 002: Kosongkan skor contoh (khusus kompetensi_laboran) tanpa menyentuh nilai_pengajar & data dosen
-- Backup sebelum eksekusi: server_pbm/database/backups/siap_pbm_before_sample_cleanup.sql

USE siap_pbm;

-- 1. Kosongkan skor contoh pada 2026/2027 (160 baris: 100 Ganjil + 60 Genap dari SAMPLE_PREVIOUS_SCORES)
UPDATE kompetensi_laboran
SET score = NULL,
    previous_score = NULL,
    from_previous = 0
WHERE academic_year = '2026/2027'
  AND previous_score IS NOT NULL;

-- 2. Kosongkan skor contoh & nilai default 6 pada 2025/2026 (6.860 baris: 3.420 Ganjil + 3.440 Genap)
UPDATE kompetensi_laboran
SET score = NULL,
    previous_score = NULL,
    from_previous = 0
WHERE academic_year = '2025/2026';

-- 3. Untuk prodi yang sudah is_skipped = 1 di status_prodi_laboran (atau sudah memiliki baris is_skipped = 1,
--    mis. user_id 4 D3 TI), mata kuliah yang jadi kosong tetap berstatus Dilewati (score 0, is_skipped 1).
UPDATE kompetensi_laboran kl
LEFT JOIN status_prodi_laboran spl
  ON spl.user_id = kl.user_id
 AND spl.academic_year = kl.academic_year
 AND spl.semester = kl.semester
 AND spl.prodi = kl.prodi
LEFT JOIN (
  SELECT DISTINCT user_id, academic_year, semester, prodi
  FROM kompetensi_laboran
  WHERE is_skipped = 1
) has_skip
  ON has_skip.user_id = kl.user_id
 AND has_skip.academic_year = kl.academic_year
 AND has_skip.semester = kl.semester
 AND has_skip.prodi = kl.prodi
SET kl.is_skipped = 1,
    kl.score = 0,
    kl.previous_score = NULL,
    kl.from_previous = 0
WHERE (spl.is_skipped = 1 OR has_skip.user_id IS NOT NULL)
  AND kl.score IS NULL;
