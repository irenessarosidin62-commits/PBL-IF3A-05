CREATE DATABASE IF NOT EXISTS siap_pbm
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE siap_pbm;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  role ENUM('Admin', 'Tata Usaha', 'KPS', 'Laboran', 'Sekjur', 'Kajur', 'Dosen') NOT NULL,
  nip VARCHAR(50) NOT NULL,
  nik VARCHAR(50) NULL,
  username VARCHAR(50) NULL,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL,
  password VARCHAR(255) NOT NULL,
  prodi VARCHAR(100) NULL,
  unit VARCHAR(100) NULL,
  status ENUM('Aktif', 'Nonaktif') NOT NULL DEFAULT 'Aktif',
  has_competency_record TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_role_nip (role, nip)
);
