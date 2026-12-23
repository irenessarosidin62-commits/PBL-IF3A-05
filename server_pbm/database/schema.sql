CREATE DATABASE IF NOT EXISTS siap_pbm
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE siap_pbm;

CREATE TABLE IF NOT EXISTS pengguna (
  id INT AUTO_INCREMENT PRIMARY KEY,
  role ENUM('Admin', 'Tata Usaha', 'KPS', 'Laboran', 'Sekjur', 'Kajur', 'Dosen') NOT NULL,
  nip VARCHAR(50) NOT NULL,
  nik VARCHAR(50) NULL,
  username VARCHAR(50) NULL,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL,
  password VARCHAR(255) NOT NULL,
  prodi VARCHAR(100) NULL,
  jurusan VARCHAR(100) NULL,
  unit VARCHAR(100) NULL,
  status ENUM('Aktif', 'Nonaktif') NOT NULL DEFAULT 'Aktif',
  has_competency_record TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_role_nip (role, nip)
);

CREATE TABLE IF NOT EXISTS mata_kuliah (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(30) NOT NULL UNIQUE,
  name VARCHAR(150) NOT NULL,
  description TEXT NULL,
  semester TINYINT NOT NULL,
  sks TINYINT NOT NULL DEFAULT 2,
  sesi_teori TINYINT NOT NULL DEFAULT 14,
  sesi_praktik TINYINT NOT NULL DEFAULT 14,
  teori_luring TINYINT NOT NULL DEFAULT 14,
  teori_daring TINYINT NOT NULL DEFAULT 0,
  praktik_luring TINYINT NOT NULL DEFAULT 14,
  praktik_daring TINYINT NOT NULL DEFAULT 0,
  peserta INT NOT NULL DEFAULT 90,
  kelas_teori_luring TINYINT NOT NULL DEFAULT 3,
  kelas_praktik_luring TINYINT NOT NULL DEFAULT 3,
  peralatan TEXT NULL,
  jurusan VARCHAR(100) NOT NULL DEFAULT 'Teknik Informatika',
  prodi VARCHAR(100) NOT NULL DEFAULT 'Teknik Informatika',
  academic_year VARCHAR(20) NOT NULL DEFAULT '2026/2027',
  curriculum VARCHAR(50) NOT NULL DEFAULT 'Kurikulum 2026',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS formulir_kompetensi (
  id INT AUTO_INCREMENT PRIMARY KEY,
  jurusan VARCHAR(100) NOT NULL DEFAULT 'Teknik Informatika',
  prodi VARCHAR(120) NOT NULL DEFAULT 'D3 Teknik Informatika',
  academic_year VARCHAR(20) NOT NULL,
  semester ENUM('Ganjil', 'Genap') NOT NULL,
  curriculum VARCHAR(50) NOT NULL,
  start_date VARCHAR(20) NOT NULL,
  end_date VARCHAR(20) NOT NULL,
  status ENUM('Draf', 'Dipublikasikan') NOT NULL DEFAULT 'Draf',
  created_by INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES pengguna(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS formulir_mata_kuliah (
  id INT AUTO_INCREMENT PRIMARY KEY,
  form_id INT NOT NULL,
  course_id INT NULL,
  code VARCHAR(30) NOT NULL,
  name VARCHAR(150) NOT NULL,
  semester TINYINT NOT NULL,
  sks TINYINT NOT NULL,
  description TEXT NULL,
  FOREIGN KEY (form_id) REFERENCES formulir_kompetensi(id) ON DELETE CASCADE,
  FOREIGN KEY (course_id) REFERENCES mata_kuliah(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS nilai_kompetensi_pengajar (
  id INT AUTO_INCREMENT PRIMARY KEY,
  form_id INT NULL,
  user_id INT NULL,
  lecturer_name VARCHAR(100) NOT NULL,
  lecturer_nip VARCHAR(50) NOT NULL,
  jurusan VARCHAR(100) NOT NULL DEFAULT 'Teknik Informatika',
  prodi VARCHAR(120) NOT NULL DEFAULT 'D3 Teknik Informatika',
  academic_year VARCHAR(20) NOT NULL DEFAULT '2026/2027',
  semester ENUM('Ganjil', 'Genap') NOT NULL DEFAULT 'Ganjil',
  curriculum VARCHAR(50) NOT NULL DEFAULT 'Kurikulum 2026',
  course_name VARCHAR(150) NOT NULL,
  score TINYINT NULL,
  status ENUM('Terisi', 'Belum menginput') NOT NULL DEFAULT 'Belum menginput',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (form_id) REFERENCES formulir_kompetensi(id) ON DELETE SET NULL,
  FOREIGN KEY (user_id) REFERENCES pengguna(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS kategori_ruang (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sarana_prasarana (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(50) NOT NULL UNIQUE,
  name VARCHAR(150) NOT NULL,
  category VARCHAR(100) NOT NULL,
  facilities TEXT NULL,
  capacity INT NOT NULL,
  building VARCHAR(120) NOT NULL,
  floor INT NOT NULL,
  status ENUM('tersedia', 'bermasalah', 'rusak', 'sewa_kerja_sama') NOT NULL DEFAULT 'tersedia',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS kompetensi_laboran (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  jurusan VARCHAR(100) NOT NULL DEFAULT 'Teknik Informatika',
  prodi VARCHAR(120) NOT NULL,
  academic_year VARCHAR(20) NOT NULL,
  semester ENUM('Ganjil', 'Genap') NOT NULL,
  course_code VARCHAR(30) NOT NULL,
  course_name VARCHAR(150) NOT NULL,
  course_semester TINYINT NOT NULL,
  sks TINYINT NOT NULL DEFAULT 3,
  description TEXT NULL,
  previous_score TINYINT NULL,
  score TINYINT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_laboran_course (user_id, academic_year, semester, prodi, course_code),
  FOREIGN KEY (user_id) REFERENCES pengguna(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS status_prodi_laboran (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  jurusan VARCHAR(100) NOT NULL DEFAULT 'Teknik Informatika',
  academic_year VARCHAR(20) NOT NULL,
  semester ENUM('Ganjil', 'Genap') NOT NULL,
  prodi VARCHAR(120) NOT NULL,
  is_skipped TINYINT(1) NOT NULL DEFAULT 0,
  is_submitted TINYINT(1) NOT NULL DEFAULT 0,
  submitted_at DATETIME NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_laboran_prodi_status (user_id, academic_year, semester, prodi),
  FOREIGN KEY (user_id) REFERENCES pengguna(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS nilai_kompetensi_wali (
  id INT AUTO_INCREMENT PRIMARY KEY,
  form_id INT NULL,
  user_id INT NULL,
  lecturer_name VARCHAR(100) NOT NULL,
  lecturer_nip VARCHAR(50) NOT NULL,
  jurusan VARCHAR(100) NOT NULL DEFAULT 'Teknik Informatika',
  prodi VARCHAR(120) NOT NULL DEFAULT 'D3 Teknik Informatika',
  academic_year VARCHAR(20) NOT NULL DEFAULT '2026/2027',
  semester ENUM('Ganjil', 'Genap') NOT NULL DEFAULT 'Ganjil',
  curriculum VARCHAR(50) NOT NULL DEFAULT 'Kurikulum 2026',
  aspect_a TINYINT NULL,
  aspect_b TINYINT NULL,
  aspect_c TINYINT NULL,
  aspect_d TINYINT NULL,
  aspect_e TINYINT NULL,
  aspect_f TINYINT NULL,
  status ENUM('Terisi', 'Belum menginput') NOT NULL DEFAULT 'Belum menginput',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (form_id) REFERENCES formulir_kompetensi(id) ON DELETE SET NULL,
  FOREIGN KEY (user_id) REFERENCES pengguna(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS kategori_ruang (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sarana_prasarana (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(50) NOT NULL UNIQUE,
  name VARCHAR(150) NOT NULL,
  category VARCHAR(100) NOT NULL,
  facilities TEXT NULL,
  capacity INT NOT NULL,
  building VARCHAR(120) NOT NULL,
  floor INT NOT NULL,
  status ENUM('tersedia', 'bermasalah', 'rusak', 'sewa_kerja_sama') NOT NULL DEFAULT 'tersedia',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS kompetensi_laboran (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  jurusan VARCHAR(100) NOT NULL DEFAULT 'Teknik Informatika',
  prodi VARCHAR(120) NOT NULL,
  academic_year VARCHAR(20) NOT NULL,
  semester ENUM('Ganjil', 'Genap') NOT NULL,
  course_code VARCHAR(30) NOT NULL,
  course_name VARCHAR(150) NOT NULL,
  course_semester TINYINT NOT NULL,
  sks TINYINT NOT NULL DEFAULT 3,
  description TEXT NULL,
  previous_score TINYINT NULL,
  score TINYINT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_laboran_course (user_id, academic_year, semester, prodi, course_code),
  FOREIGN KEY (user_id) REFERENCES pengguna(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS status_prodi_laboran (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  jurusan VARCHAR(100) NOT NULL DEFAULT 'Teknik Informatika',
  academic_year VARCHAR(20) NOT NULL,
  semester ENUM('Ganjil', 'Genap') NOT NULL,
  prodi VARCHAR(120) NOT NULL,
  is_skipped TINYINT(1) NOT NULL DEFAULT 0,
  is_submitted TINYINT(1) NOT NULL DEFAULT 0,
  submitted_at DATETIME NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_laboran_prodi_status (user_id, academic_year, semester, prodi),
  FOREIGN KEY (user_id) REFERENCES pengguna(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS status_prodi_dosen (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  jurusan VARCHAR(100) NOT NULL DEFAULT 'Teknik Informatika',
  academic_year VARCHAR(20) NOT NULL,
  semester ENUM('Ganjil', 'Genap') NOT NULL,
  prodi VARCHAR(120) NOT NULL,
  is_skipped TINYINT(1) NOT NULL DEFAULT 0,
  is_submitted TINYINT(1) NOT NULL DEFAULT 0,
  submitted_at DATETIME NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_dosen_prodi_status (user_id, academic_year, semester, prodi),
  FOREIGN KEY (user_id) REFERENCES pengguna(id) ON DELETE CASCADE
);
