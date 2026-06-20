-- =============================================
-- SafeHear - Database Schema
-- =============================================
CREATE DATABASE IF NOT EXISTS safehear CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE safehear;

-- Admin Users
CREATE TABLE IF NOT EXISTS admin_users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  nama VARCHAR(150),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Testimoni
CREATE TABLE IF NOT EXISTS testimoni (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(150) NOT NULL,
  jabatan VARCHAR(150),
  perusahaan VARCHAR(200),
  pesan TEXT NOT NULL,
  rating TINYINT DEFAULT 5,
  is_featured TINYINT DEFAULT 0,
  is_approved TINYINT DEFAULT 1,
  urutan INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Pesan Pengingat
CREATE TABLE IF NOT EXISTS pengingat_pesan (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tipe ENUM('positif','negatif') DEFAULT 'positif',
  ikon VARCHAR(100) DEFAULT 'fas fa-star',
  pesan TEXT NOT NULL,
  is_active TINYINT DEFAULT 1,
  urutan INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Langkah Cara Pakai
CREATE TABLE IF NOT EXISTS cara_pakai_langkah (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nomor INT NOT NULL,
  judul VARCHAR(200) NOT NULL,
  deskripsi TEXT NOT NULL,
  ikon VARCHAR(100) DEFAULT 'fas fa-check',
  is_active TINYINT DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Kesalahan Umum (Cara Pakai)
CREATE TABLE IF NOT EXISTS cara_pakai_kesalahan (
  id INT AUTO_INCREMENT PRIMARY KEY,
  judul VARCHAR(200) NOT NULL,
  deskripsi TEXT NOT NULL,
  urutan INT DEFAULT 0,
  is_active TINYINT DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- SOP Perusahaan
CREATE TABLE IF NOT EXISTS sop_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nomor INT NOT NULL,
  judul VARCHAR(200) NOT NULL,
  deskripsi TEXT NOT NULL,
  is_active TINYINT DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Pertanyaan Kuesioner
CREATE TABLE IF NOT EXISTS quiz_pertanyaan (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nomor INT NOT NULL,
  pertanyaan TEXT NOT NULL,
  opsi_1 VARCHAR(200) NOT NULL,
  opsi_2 VARCHAR(200) NOT NULL,
  opsi_3 VARCHAR(200) NOT NULL,
  opsi_4 VARCHAR(200) NOT NULL,
  nilai_1 TINYINT DEFAULT 4,
  nilai_2 TINYINT DEFAULT 3,
  nilai_3 TINYINT DEFAULT 2,
  nilai_4 TINYINT DEFAULT 1,
  is_active TINYINT DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Skala dB
CREATE TABLE IF NOT EXISTS db_scale (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nilai_db INT NOT NULL,
  deskripsi VARCHAR(200) NOT NULL,
  status ENUM('safe','warn','danger') DEFAULT 'safe',
  warna VARCHAR(20) DEFAULT '#22c55e',
  lebar_persen INT DEFAULT 50,
  urutan INT DEFAULT 0,
  is_active TINYINT DEFAULT 1
);

-- Konten Halaman (untuk teks yang bisa di-edit)
CREATE TABLE IF NOT EXISTS halaman_konten (
  id INT AUTO_INCREMENT PRIMARY KEY,
  halaman VARCHAR(100) NOT NULL,
  kunci VARCHAR(100) NOT NULL,
  label VARCHAR(200),
  nilai TEXT,
  tipe ENUM('text','textarea','html') DEFAULT 'text',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unique_page_key (halaman, kunci)
);

-- Statistik Hero Home
CREATE TABLE IF NOT EXISTS hero_stats (
  id INT AUTO_INCREMENT PRIMARY KEY,
  angka VARCHAR(50) NOT NULL,
  satuan VARCHAR(20),
  keterangan VARCHAR(200) NOT NULL,
  urutan INT DEFAULT 0,
  is_active TINYINT DEFAULT 1
);

-- =============================================
-- DATA AWAL
-- =============================================

-- Admin default: username=admin, password=admin123
INSERT INTO admin_users (username, password_hash, nama) VALUES
('admin', '$2b$10$rOzJqPZ5J5XyqHGOJm8yBOGMeKQHsxPsHJJdN9TiRfCqLGpVTPcIy', 'Administrator SafeHear');

-- Testimoni awal
INSERT INTO testimoni (nama, jabatan, perusahaan, pesan, rating, is_featured, urutan) VALUES
('Budi Wiyanto', 'Operator Mesin Tenun — 8 Tahun', 'PT. Tekstil Jaya, Bandung', 'Saya dulu tidak pakai earplug karena merasa tidak nyaman dan mengganggu. Tapi setelah mencoba simulasi di website ini dan melihat betapa bahayanya, saya langsung berubah kebiasaan. Sekarang saya tidak bisa bekerja tanpa earplug — rasanya justru lebih nyaman karena tidak ada gangguan suara mesin yang melelahkan.', 5, 0, 1),
('Siti Rahayu', 'Supervisor K3 — 12 Tahun Pengalaman', 'Pabrik Garmen Mandiri, Surabaya', 'Website SafeHear sangat membantu tim saya memahami pentingnya earplug dengan cara yang menarik dan tidak membosankan. Kami gunakan sebagai bahan sosialisasi K3 internal. Tingkat kepatuhan penggunaan earplug di divisi saya naik dari 60% menjadi 92% dalam 3 bulan.', 5, 1, 2),
('Ahmad Hidayat', 'Teknisi Mesin — 5 Tahun', 'Industri Manufaktur, Bekasi', 'Fitur cek diri sangat membantu saya mengetahui seberapa patuh saya selama ini. Ternyata skor saya hanya cukup baik dan ada beberapa kebiasaan yang perlu diperbaiki. Sekarang saya lebih perhatian dengan cara memasang earplug yang benar, bukan sekadar asal pakai.', 5, 0, 3),
('Dewi Pratiwi', 'Pekerja Spinning — 3 Tahun', 'Pabrik Spinning, Karawang', 'Awalnya saya kira telinga berdenging itu hal biasa setelah kerja. Setelah baca halaman tentang kebisingan di sini, baru saya sadar itu tanda-tanda awal gangguan pendengaran! Sekarang saya tidak pernah absen pakai earplug.', 4, 0, 4),
('Rudi Nugroho', 'Kepala Divisi Produksi', 'PT. Maju Tekstil, Semarang', 'Kami implementasikan checklist monitoring dari halaman Untuk Perusahaan dan hasilnya luar biasa. Kini kami punya data kepatuhan yang terstruktur dan bisa kami presentasikan ke manajemen puncak.', 5, 0, 5),
('Yuni Susanti', 'Perawat Kesehatan Kerja', 'Klinik Kesehatan Kerja, Jakarta', 'Sebagai tenaga medis di perusahaan, saya sering merekomendasikan SafeHear kepada karyawan yang datang dengan keluhan telinga. Website ini menyajikan informasi medis yang akurat dengan bahasa yang sangat mudah dipahami.', 5, 0, 6);

-- Pesan Pengingat
INSERT INTO pengingat_pesan (tipe, ikon, pesan, urutan) VALUES
('positif', 'fas fa-shield-check', 'Anda melindungi diri Anda hari ini. Setiap penggunaan earplug adalah investasi untuk masa depan pendengaran Anda.', 1),
('positif', 'fas fa-trophy', 'Pakai earplug = pekerja profesional yang peduli K3. Anda adalah contoh terbaik bagi rekan kerja!', 2),
('positif', 'fas fa-heart', 'Pendengaran Anda adalah anugerah. Jaga dengan earplug hari ini agar tetap menikmati suara dunia selamanya.', 3),
('positif', 'fas fa-star', 'Sudah pakai earplug? Bagus! Anda sudah melakukan hal terpenting untuk keselamatan Anda hari ini.', 4),
('positif', 'fas fa-thumbs-up', 'Satu menit memasang earplug = perlindungan sepanjang hari. Pilihan cerdas dari pekerja yang bijak!', 5),
('positif', 'fas fa-medal', 'Kebiasaan kecil, dampak besar. Penggunaan earplug harian membangun hidup yang sehat dan produktif.', 6),
('negatif', 'fas fa-ear-deaf', 'Tanpa earplug, setiap jam di area bising merusak ribuan sel rambut pendengaran yang tidak bisa pulih.', 1),
('negatif', 'fas fa-clock', 'Paparan 95 dB tanpa perlindungan selama 1 tahun sudah cukup untuk memulai gangguan pendengaran permanen.', 2),
('negatif', 'fas fa-circle-xmark', 'Tidak ada dokter, obat, atau operasi yang bisa memulihkan pendengaran yang sudah rusak akibat kebisingan.', 3),
('negatif', 'fas fa-users', 'Bayangkan tidak bisa mendengar suara anak cucu Anda. Itu yang Anda pertaruhkan jika tidak pakai earplug.', 4);

-- Langkah Cara Pakai
INSERT INTO cara_pakai_langkah (nomor, judul, deskripsi, ikon) VALUES
(1, 'Cuci Tangan Terlebih Dahulu', 'Pastikan tangan Anda bersih sebelum menyentuh earplug untuk menghindari kontaminasi dan infeksi telinga.', 'fas fa-hands-bubbles'),
(2, 'Gulung Earplug hingga Kecil', 'Untuk earplug foam: gulung perlahan antara jari telunjuk dan ibu jari hingga bentuknya ramping dan memanjang.', 'fas fa-rotate'),
(3, 'Tarik Daun Telinga ke Atas & Belakang', 'Dengan tangan yang bebas, tarik daun telinga Anda ke atas dan ke belakang untuk meluruskan saluran telinga.', 'fas fa-hand-pointer'),
(4, 'Masukkan Earplug dengan Lembut', 'Masukkan earplug ke dalam saluran telinga. Pastikan posisi rata/sedikit lebih dalam dari pintu masuk telinga.', 'fas fa-arrow-right-to-bracket'),
(5, 'Tahan 20–30 Detik', 'Tahan earplug di tempatnya selama earplug foam mengembang dan mengisi saluran telinga dengan sempurna.', 'fas fa-clock'),
(6, 'Cek Kerapatan', 'Suara sekitar harusnya terdengar lebih teredam. Jika masih terlalu keras, ulangi langkah dari awal.', 'fas fa-circle-check');

-- SOP Perusahaan
INSERT INTO sop_items (nomor, judul, deskripsi) VALUES
(1, 'Identifikasi Area Bising', 'Lakukan pengukuran tingkat kebisingan di semua area produksi. Pasang tanda wajib earplug di semua zona ≥85 dB.'),
(2, 'Penyediaan Earplug', 'Sediakan earplug yang cukup dan mudah diakses di pos kerja. Earplug harus memenuhi standar SNI/ANSI dengan NRR minimal 25 dB.'),
(3, 'Wajib Digunakan', 'Penggunaan earplug bersifat wajib di seluruh area bising. Pelanggaran ditangani melalui prosedur disiplin yang berlaku.'),
(4, 'Pelatihan Rutin', 'Adakan pelatihan cara pakai earplug yang benar minimal setiap 6 bulan. Dokumentasikan kehadiran dan pemahaman peserta.'),
(5, 'Pengawasan Harian', 'Supervisor melakukan inspeksi kepatuhan minimal 2 kali per shift. Catat temuan di checklist harian K3.'),
(6, 'Evaluasi Berkala', 'Review tingkat kepatuhan secara bulanan. Lakukan audiometri karyawan minimal setahun sekali sebagai early detection.');

-- Quiz Pertanyaan
INSERT INTO quiz_pertanyaan (nomor, pertanyaan, opsi_1, opsi_2, opsi_3, opsi_4, nilai_1, nilai_2, nilai_3, nilai_4) VALUES
(1, 'Saya selalu menggunakan earplug setiap kali berada di area bising.', 'Selalu', 'Sering', 'Kadang-kadang', 'Tidak Pernah', 4, 3, 2, 1),
(2, 'Saya merasa earplug penting untuk kesehatan pendengaran saya.', 'Sangat Setuju', 'Setuju', 'Kurang Setuju', 'Tidak Setuju', 4, 3, 2, 1),
(3, 'Saya tahu cara memasang earplug dengan benar.', 'Ya, sangat tahu', 'Cukup tahu', 'Kurang tahu', 'Tidak tahu sama sekali', 4, 3, 2, 1),
(4, 'Saya merasa terganggu atau tidak nyaman saat menggunakan earplug.', 'Selalu terganggu', 'Kadang terganggu', 'Jarang terganggu', 'Tidak pernah terganggu', 1, 2, 3, 4),
(5, 'Di tempat kerja, ketersediaan earplug mudah saya akses.', 'Selalu tersedia & mudah diakses', 'Biasanya tersedia', 'Kadang tidak tersedia', 'Sulit mendapatkannya', 4, 3, 2, 1),
(6, 'Supervisor/atasan saya mendorong penggunaan earplug secara aktif.', 'Selalu mendorong', 'Kadang mengingatkan', 'Jarang', 'Tidak pernah', 4, 3, 2, 1),
(7, 'Saya mengganti earplug foam secara rutin (setiap hari).', 'Selalu setiap hari', 'Sering (2-3 hari sekali)', 'Seminggu sekali', 'Jarang/tidak pernah ganti', 4, 3, 2, 1),
(8, 'Saya percaya bahwa kebisingan di tempat kerja bisa merusak pendengaran saya.', 'Sangat percaya', 'Percaya', 'Kurang percaya', 'Tidak percaya', 4, 3, 2, 1);

-- Skala dB
INSERT INTO db_scale (nilai_db, deskripsi, status, warna, lebar_persen, urutan) VALUES
(30, 'Bisikan, Perpustakaan', 'safe', '#22c55e', 20, 1),
(60, 'Percakapan normal', 'safe', '#84cc16', 45, 2),
(85, 'Lalu lintas padat', 'warn', '#eab308', 65, 3),
(95, 'Mesin tekstil, gergaji', 'danger', '#f97316', 78, 4),
(110, 'Konser musik, bor industri', 'danger', '#ef4444', 90, 5),
(130, 'Mesin jet, ledakan', 'danger', '#dc2626', 100, 6);

-- Konten Halaman
INSERT INTO halaman_konten (halaman, kunci, label, nilai, tipe) VALUES
('home', 'hero_judul', 'Hero - Judul Utama', 'Lindungi Pendengaran Anda dari Kebisingan Industri', 'text'),
('home', 'hero_subjudul', 'Hero - Sub Judul', 'Kebisingan di tempat kerja dapat menyebabkan gangguan pendengaran permanen. Gunakan earplug setiap hari untuk melindungi diri Anda.', 'textarea'),
('home', 'alert_teks', 'Banner Alert - Teks', 'Gangguan pendengaran akibat kebisingan bersifat permanen dan tidak dapat disembuhkan. Satu-satunya cara adalah pencegahan.', 'textarea'),
('home', 'cta_judul', 'CTA - Judul', 'Mulai Lindungi Pendengaran Anda Sekarang', 'text'),
('home', 'cta_deskripsi', 'CTA - Deskripsi', 'Cek tingkat kepatuhan Anda dan dapatkan rekomendasi personal. Gratis, cepat, dan mudah.', 'textarea'),
('kebisingan', 'intro_teks', 'Intro - Teks Pembuka', 'Kebisingan adalah suara yang tidak diinginkan dan dapat mengganggu kesehatan, terutama jika terjadi secara terus-menerus dalam waktu lama.', 'textarea'),
('kebisingan', 'info_batas_db', 'Info - Batas Aman dB', 'Batas aman kebisingan di tempat kerja menurut standar K3 adalah 85 dB untuk paparan 8 jam kerja per hari.', 'textarea'),
('kebisingan', 'risiko_industri', 'Risiko - Teks Industri', 'Lingkungan kerja dengan mesin beroperasi terus-menerus menghasilkan tingkat kebisingan tinggi yang sangat berbahaya jika tidak dikendalikan.', 'textarea'),
('earplug', 'definisi', 'Definisi Earplug', 'Earplug adalah Alat Pelindung Diri (APD) yang dimasukkan ke dalam saluran telinga untuk mengurangi intensitas suara yang masuk.', 'textarea'),
('earplug', 'info_nrr', 'Info - NRR', 'Earplug yang digunakan dengan benar dapat menurunkan tingkat kebisingan sebesar 15–35 dB, membawa zona berbahaya ke batas aman.', 'textarea'),
('simulasi', 'pesan_kuat', 'Pesan Kuat - Teks', 'Tidak ada operasi, obat, atau terapi yang dapat memulihkan sel rambut koklea yang sudah rusak. Satu-satunya solusi adalah pencegahan.', 'textarea'),
('perusahaan', 'intro_supervisor', 'Intro - Supervisor', 'Supervisor adalah kunci keberhasilan program keselamatan kerja di lapangan', 'text');

-- Hero Stats
INSERT INTO hero_stats (angka, satuan, keterangan, urutan) VALUES
('85', 'dB', 'Batas aman kebisingan', 1),
('1 jt+', NULL, 'Pekerja terpapar bising tiap hari', 2),
('90%', NULL, 'Kasus bisa dicegah dengan earplug', 3);

-- Kesalahan Umum Cara Pakai
INSERT INTO cara_pakai_kesalahan (judul, deskripsi, urutan) VALUES
('Tidak Dimasukkan Cukup Dalam', 'Earplug yang hanya menempel di pintu telinga tidak memberikan perlindungan optimal.', 1),
('Memasukkan Tanpa Menggulung Dulu', 'Foam earplug yang tidak digulung tidak bisa masuk dengan baik ke saluran telinga.', 2),
('Memakai dengan Tangan Kotor', 'Dapat menyebabkan infeksi telinga. Selalu cuci tangan terlebih dahulu.', 3),
('Menggunakan Earplug Rusak', 'Earplug yang sudah rusak atau kotor kehilangan kemampuan perlindungannya.', 4);
