-- Rollback Migration 001: Revisi Formulir Kompetensi (Laboran & Dosen) + Kelompok Mata Kuliah Setara
-- Catatan: Gunakan file ini untuk membatalkan struktur yang ditambahkan oleh 001_competency_revision.sql,
-- atau restore penuh dari server_pbm/database/backups/siap_pbm_before_competency_revision.sql.

USE siap_pbm;

-- 1. Hapus tabel kelompok mata kuliah setara
DROP TABLE IF EXISTS anggota_mata_kuliah_setara;
DROP TABLE IF EXISTS kelompok_mata_kuliah_setara;

-- 2. Kembalikan nilai otomatis dari migrasi Dilewati lama sebelum drop kolom is_skipped
UPDATE kompetensi_laboran
SET score = NULL
WHERE is_skipped = 1 AND score = 0;

DELETE FROM nilai_kompetensi_pengajar
WHERE is_skipped = 1 AND score = 0 AND status = 'Dilewati';

-- 3. Hapus kolom baru pada nilai_kompetensi_pengajar
UPDATE nilai_kompetensi_pengajar
SET status = 'Belum menginput'
WHERE status = 'Dilewati';

ALTER TABLE nilai_kompetensi_pengajar
  MODIFY COLUMN status ENUM('Terisi', 'Belum menginput') NOT NULL DEFAULT 'Belum menginput',
  DROP COLUMN from_previous,
  DROP COLUMN is_skipped;

-- 4. Hapus kolom baru pada kompetensi_laboran
ALTER TABLE kompetensi_laboran
  DROP COLUMN from_previous,
  DROP COLUMN is_skipped;

-- 5. Hapus kolom is_visited pada status_prodi_*
ALTER TABLE status_prodi_laboran
  DROP COLUMN is_visited;

ALTER TABLE status_prodi_dosen
  DROP COLUMN is_visited;
