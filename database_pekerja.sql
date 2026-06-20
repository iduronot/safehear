-- ============================================================
--  SafeHear — Tabel Pekerja & Survei
--  Jalankan di phpMyAdmin atau MySQL client (database: safehear)
-- ============================================================

-- 1. Akun pekerja (via Google OAuth)
CREATE TABLE IF NOT EXISTS pekerja_users (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  google_id   VARCHAR(100) UNIQUE NOT NULL,
  email       VARCHAR(150) UNIQUE NOT NULL,
  nama        VARCHAR(120),
  foto        VARCHAR(255),
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  is_active   TINYINT DEFAULT 1
);

-- 2. Profil lengkap pekerja (wajib diisi sebelum survei)
CREATE TABLE IF NOT EXISTS pekerja_profil (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  user_id         INT UNIQUE NOT NULL,
  nomor_karyawan  VARCHAR(50),
  bagian          VARCHAR(100),
  jabatan         VARCHAR(100),
  lama_kerja      VARCHAR(50),
  telepon         VARCHAR(20),
  is_complete     TINYINT DEFAULT 0,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES pekerja_users(id) ON DELETE CASCADE
);

-- 3. Pertanyaan survei (dikelola admin)
CREATE TABLE IF NOT EXISTS survei_pertanyaan (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  pertanyaan  TEXT NOT NULL,
  tipe        ENUM('radio','scale','text') DEFAULT 'radio',
  urutan      INT DEFAULT 0,
  is_active   TINYINT DEFAULT 1
);

-- 4. Opsi jawaban untuk pertanyaan bertipe radio
CREATE TABLE IF NOT EXISTS survei_opsi (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  pertanyaan_id   INT NOT NULL,
  teks            VARCHAR(255) NOT NULL,
  nilai           INT DEFAULT 0,
  urutan          INT DEFAULT 0,
  FOREIGN KEY (pertanyaan_id) REFERENCES survei_pertanyaan(id) ON DELETE CASCADE
);

-- 5. Sesi pengisian survei (1 baris = 1 kali isi)
CREATE TABLE IF NOT EXISTS survei_hasil (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  user_id     INT NOT NULL,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES pekerja_users(id) ON DELETE CASCADE
);

-- 6. Jawaban per pertanyaan
CREATE TABLE IF NOT EXISTS survei_jawaban (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  hasil_id        INT NOT NULL,
  pertanyaan_id   INT NOT NULL,
  jawaban         TEXT,
  FOREIGN KEY (hasil_id)      REFERENCES survei_hasil(id)      ON DELETE CASCADE,
  FOREIGN KEY (pertanyaan_id) REFERENCES survei_pertanyaan(id) ON DELETE CASCADE
);

-- ============================================================
--  SEED: Pertanyaan Survei Default
-- ============================================================
INSERT INTO survei_pertanyaan (pertanyaan, tipe, urutan) VALUES
('Seberapa sering Anda menggunakan earplug saat bekerja di area bising?', 'radio', 1),
('Seberapa mudah mendapatkan earplug di tempat kerja Anda?',              'radio', 2),
('Pernahkah Anda mengalami gangguan pendengaran (telinga berdengung, sulit mendengar)?', 'radio', 3),
('Apakah Anda pernah mendapat pelatihan K3 tentang keselamatan pendengaran?', 'radio', 4),
('Seberapa nyaman earplug yang tersedia di tempat kerja Anda? (1 = Tidak nyaman, 5 = Sangat nyaman)', 'scale', 5),
('Apa kendala utama yang membuat Anda tidak memakai earplug secara konsisten?', 'text', 6),
('Saran Anda untuk meningkatkan keselamatan pendengaran di tempat kerja:', 'text', 7);

-- Opsi untuk pertanyaan 1
INSERT INTO survei_opsi (pertanyaan_id, teks, nilai, urutan) VALUES
(1, 'Selalu — setiap kali di area bising',     4, 1),
(1, 'Sering — hampir setiap hari',             3, 2),
(1, 'Kadang-kadang — tidak konsisten',         2, 3),
(1, 'Jarang atau tidak pernah',                1, 4);

-- Opsi untuk pertanyaan 2
INSERT INTO survei_opsi (pertanyaan_id, teks, nilai, urutan) VALUES
(2, 'Sangat mudah — selalu tersedia di pos kerja', 4, 1),
(2, 'Mudah — tersedia di tempat tertentu',          3, 2),
(2, 'Agak sulit — perlu meminta ke pengawas',       2, 3),
(2, 'Sulit atau tidak tersedia',                    1, 4);

-- Opsi untuk pertanyaan 3
INSERT INTO survei_opsi (pertanyaan_id, teks, nilai, urutan) VALUES
(3, 'Tidak pernah',                      4, 1),
(3, 'Pernah sesekali',                   3, 2),
(3, 'Sering — beberapa kali seminggu',   2, 3),
(3, 'Sangat sering — hampir setiap hari',1, 4);

-- Opsi untuk pertanyaan 4
INSERT INTO survei_opsi (pertanyaan_id, teks, nilai, urutan) VALUES
(4, 'Ya, pernah dan materinya lengkap',              4, 1),
(4, 'Pernah, tapi sudah lama dan kurang detail',     3, 2),
(4, 'Belum pernah sama sekali',                      1, 3);
