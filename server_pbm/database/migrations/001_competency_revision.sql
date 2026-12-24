-- Migration 001: Revisi Formulir Kompetensi (Laboran & Dosen) + Kelompok Mata Kuliah Setara
-- Catatan: Non-destruktif, tidak menghapus atau mereset data yang sudah ada.
-- Backup sebelum migrasi: server_pbm/database/backups/siap_pbm_before_competency_revision.sql
-- Rollback SQL: server_pbm/database/migrations/001_competency_revision_rollback.sql

USE siap_pbm;

-- 1. Flag is_skipped & from_previous per mata kuliah pada kompetensi_laboran
ALTER TABLE kompetensi_laboran
  ADD COLUMN is_skipped TINYINT(1) NOT NULL DEFAULT 0 AFTER score,
  ADD COLUMN from_previous TINYINT(1) NOT NULL DEFAULT 0 AFTER is_skipped;

-- 2. Flag is_skipped & from_previous per mata kuliah + status 'Dilewati' pada nilai_kompetensi_pengajar
ALTER TABLE nilai_kompetensi_pengajar
  ADD COLUMN is_skipped TINYINT(1) NOT NULL DEFAULT 0 AFTER score,
  ADD COLUMN from_previous TINYINT(1) NOT NULL DEFAULT 0 AFTER is_skipped,
  MODIFY COLUMN status ENUM('Terisi', 'Belum menginput', 'Dilewati') NOT NULL DEFAULT 'Belum menginput';

-- 3. Penanda is_visited per prodi pada status_prodi_laboran & status_prodi_dosen
ALTER TABLE status_prodi_laboran
  ADD COLUMN is_visited TINYINT(1) NOT NULL DEFAULT 0 AFTER is_skipped;

ALTER TABLE status_prodi_dosen
  ADD COLUMN is_visited TINYINT(1) NOT NULL DEFAULT 0 AFTER is_skipped;

-- 4. Migrasi data "Dilewati" lama (prodi dengan is_skipped = 1 pada status_prodi_*):
--    Mata kuliah yang masih kosong diberi is_skipped = 1 dan score = 0; yang sudah terisi tetap Terisi (is_skipped = 0).
UPDATE kompetensi_laboran kl
INNER JOIN status_prodi_laboran spl
  ON spl.user_id = kl.user_id
 AND spl.academic_year = kl.academic_year
 AND spl.semester = kl.semester
 AND spl.prodi = kl.prodi
SET kl.is_skipped = 1,
    kl.score = 0
WHERE spl.is_skipped = 1
  AND kl.score IS NULL;

INSERT INTO nilai_kompetensi_pengajar
  (form_id, user_id, lecturer_name, lecturer_nip, jurusan, prodi, academic_year, semester, curriculum, course_name, score, is_skipped, from_previous, status)
SELECT
  NULL,
  spd.user_id,
  COALESCE(u.name, 'Dosen'),
  COALESCE(NULLIF(u.nik, ''), u.nip, ''),
  spd.jurusan,
  spd.prodi,
  spd.academic_year,
  spd.semester,
  'Kurikulum 2026',
  mk.name,
  0,
  1,
  0,
  'Dilewati'
FROM status_prodi_dosen spd
INNER JOIN pengguna u ON u.id = spd.user_id
INNER JOIN mata_kuliah mk
  ON mk.jurusan = spd.jurusan
 AND mk.prodi = spd.prodi
 AND mk.academic_year = spd.academic_year
 AND MOD(mk.semester, 2) = IF(spd.semester = 'Ganjil', 1, 0)
LEFT JOIN nilai_kompetensi_pengajar nkp
  ON nkp.user_id = spd.user_id
 AND nkp.prodi = spd.prodi
 AND nkp.academic_year = spd.academic_year
 AND nkp.semester = spd.semester
 AND LOWER(TRIM(nkp.course_name)) = LOWER(TRIM(mk.name))
WHERE spd.is_skipped = 1
  AND nkp.id IS NULL;

UPDATE nilai_kompetensi_pengajar nkp
INNER JOIN status_prodi_dosen spd
  ON spd.user_id = nkp.user_id
 AND spd.academic_year = nkp.academic_year
 AND spd.semester = nkp.semester
 AND spd.prodi = nkp.prodi
SET nkp.is_skipped = 1,
    nkp.score = 0,
    nkp.status = 'Dilewati'
WHERE spd.is_skipped = 1
  AND nkp.score IS NULL;

-- 5. Tabel kelompok mata kuliah setara antar prodi
CREATE TABLE IF NOT EXISTS kelompok_mata_kuliah_setara (
  id INT AUTO_INCREMENT PRIMARY KEY,
  jurusan VARCHAR(100) NOT NULL DEFAULT 'Teknik Informatika',
  nama_kelompok VARCHAR(150) NULL,
  created_by INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_kelompok_setara_creator FOREIGN KEY (created_by) REFERENCES pengguna(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS anggota_mata_kuliah_setara (
  id INT AUTO_INCREMENT PRIMARY KEY,
  group_id INT NOT NULL,
  mata_kuliah_id INT NULL,
  jurusan VARCHAR(100) NOT NULL DEFAULT 'Teknik Informatika',
  prodi VARCHAR(120) NOT NULL,
  course_code VARCHAR(30) NOT NULL,
  course_name VARCHAR(150) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_anggota_setara_mk (jurusan, prodi, course_code, course_name(80)),
  KEY idx_anggota_setara_group (group_id),
  CONSTRAINT fk_anggota_setara_group FOREIGN KEY (group_id) REFERENCES kelompok_mata_kuliah_setara(id) ON DELETE CASCADE,
  CONSTRAINT fk_anggota_setara_mk FOREIGN KEY (mata_kuliah_id) REFERENCES mata_kuliah(id) ON DELETE SET NULL
);
