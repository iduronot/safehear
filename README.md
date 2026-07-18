# SafeHear — Sistem Informasi K3 Keselamatan Pendengaran

> Platform edukasi dan monitoring berbasis web untuk meningkatkan kepatuhan penggunaan APD Earplug pada pekerja industri tekstil.

Dikembangkan sebagai instrumen intervensi pada **Penelitian Disertasi Doktor (PDD-UNS)**:
**"Model Intervensi untuk Meningkatkan Perilaku Kepatuhan Penggunaan APD Earplug Pada Pekerja di Industri Tekstil: Pendekatan Mixed Method"**
— Grup Riset Occupational Safety, Sarjana Terapan K3 Sekolah Vokasi UNS, 2026.

---

## Daftar Isi

- [Fitur](#fitur)
- [Teknologi](#teknologi)
- [Struktur Direktori](#struktur-direktori)
- [Instalasi](#instalasi)
- [Konfigurasi](#konfigurasi)
- [Skema Database](#skema-database)
- [Aturan Bisnis](#aturan-bisnis)
- [Lisensi](#lisensi)

---

## Fitur

### 🌐 Portal Pengunjung (Publik)

| Halaman | Deskripsi |
|---|---|
| `/` | Beranda — hero stats, testimoni, CTA |
| `/kebisingan` | Edukasi bahaya kebisingan & skala dB interaktif |
| `/earplug` | Panduan jenis earplug (Foam, Silikon, Earmuff) |
| `/cara-pakai` | Langkah pemasangan earplug dengan **3 tab jenis** (Busa / Silikon / Earmuff) |
| `/perbandingan` | Tabel perbandingan APD — NRR, material, kelebihan & kekurangan |
| `/simulasi` | Kalkulator simulasi risiko kebisingan |
| `/cek-diri` | Kuesioner kepatuhan mandiri dengan skor real-time |
| `/pengingat` | Pesan motivasi K3 harian |
| `/edukasi` | Video edukasi YouTube per kategori |
| `/informasi` | Berita & informasi K3 |
| `/perusahaan` | Halaman khusus perusahaan / instansi |
| `/testimoni` | Testimoni pekerja |
| `/tentang` | Informasi penelitian & pengembang aplikasi |

---

### 👷 Portal Pekerja (`/pekerja`)

Login menggunakan **Google OAuth 2.0** — tidak perlu registrasi manual.

| Fitur | Deskripsi |
|---|---|
| Dashboard | Ringkasan survei aktif, riwayat, dan status profil |
| Profil | Isi data diri: nomor pekerja (auto `PKR-XXXX`), bagian, jabatan, perusahaan |
| Isi Survei | Formulir survei aktif dengan **UI Likert 1–5 horizontal** per domain/kategori |
| Riwayat | Daftar survei yang pernah diisi beserta skor & persentase kepatuhan |
| Detail Riwayat | Jawaban per pertanyaan, poin per jawaban, total skor & kategori kepatuhan |

---

### 🔧 Panel Admin (`/admin`)

Login menggunakan username & password.

#### Survei
| Menu | Deskripsi |
|---|---|
| Periode Survei | Buat periode, tentukan tanggal, pilih pertanyaan dari bank soal |
| Detail Periode | Lihat pertanyaan terpilih beserta kategori/domain |
| Hasil Survei | Daftar responden + skor + persentase; tab **Visualisasi per Domain** (progress bar Likert berwarna) |
| Export Excel | Download rekap hasil survei dengan kolom: nama, jawaban, total skor, persentase, kategori kepatuhan |
| Bank Soal | CRUD pertanyaan survei dengan tipe radio/skala/teks, filter per kategori |
| Kategori Soal | CRUD kategori/domain soal (8 domain APD) |

#### Konten Halaman
| Menu | Deskripsi |
|---|---|
| Cara Pakai | CRUD langkah pemasangan earplug per jenis (Busa/Silikon/Earmuff), icon picker visual |
| Perbandingan APD | CRUD data perbandingan APD: NRR, material, kelebihan, kekurangan, peringkat, color picker |
| Video Edukasi | CRUD video YouTube dengan preview thumbnail & kategori |
| Informasi & Berita | CRUD artikel/berita K3 |
| Kuesioner Cek Diri | CRUD pertanyaan quiz publik |
| Pesan Motivasi | CRUD pesan motivasi harian |
| Skala Kebisingan | CRUD referensi nilai dB beserta contoh sumber bunyi |
| Testimoni | CRUD & moderasi testimoni pekerja |
| SOP Perusahaan | CRUD item SOP K3 |
| Konten Halaman | Editor konten dinamis per halaman (teks, textarea, HTML) |

#### Pengaturan
| Menu | Deskripsi |
|---|---|
| Halaman Tentang | Update konten penelitian: judul, institusi, tujuan, deskripsi aplikasi |
| Sosial Media | CRUD link footer (Instagram, YouTube, WhatsApp, dll) dengan platform picker & color picker |
| Profil & Password | Ganti nama dan password akun admin |

---

## Teknologi

| Layer | Stack |
|---|---|
| Runtime | Node.js ≥ 18 |
| Framework | Express 5 |
| Template Engine | EJS |
| Database | MySQL 5.7+ (driver: mysql2/promise) |
| Auth Pekerja | Google OAuth 2.0 (axios manual, express-session) |
| Auth Admin | Session-based (bcrypt) |
| Export | xlsx (SheetJS) |
| Upload | multer |
| Icon | Font Awesome 6.5 |
| Font | Inter (Google Fonts) |

---

## Struktur Direktori

```
safehear/
├── app.js                        # Entry point & public routes
├── config/
│   ├── db.js                     # MySQL connection pool
│   └── google-oauth.js           # Google OAuth helper (getAuthUrl, exchangeCode, getUserInfo)
├── middleware/
│   ├── auth.js                   # requireLogin (admin)
│   └── authPekerja.js            # requirePekerja, requireProfilLengkap
├── routes/
│   ├── admin.js                  # Semua route /admin/*
│   └── pekerja.js                # Semua route /pekerja/*
├── views/
│   ├── partials/
│   │   ├── header.ejs            # Navbar & head
│   │   └── footer.ejs            # Footer dinamis (sosmed dari DB)
│   ├── admin/
│   │   ├── partials/layout.ejs   # Layout sidebar admin
│   │   ├── cara-pakai/           # Form & index langkah pemasangan
│   │   ├── perbandingan/         # Form & index perbandingan APD
│   │   ├── sosmed/               # Form & index sosial media
│   │   ├── survei/               # Periode, bank soal, kategori, hasil
│   │   ├── informasi/            # Berita & informasi
│   │   ├── tentang.ejs           # Editor konten halaman tentang
│   │   └── ...
│   ├── pekerja/
│   │   ├── survei-isi.ejs        # Form survei Likert horizontal per domain
│   │   ├── riwayat-detail.ejs    # Detail jawaban + skor
│   │   └── ...
│   ├── cara-pakai.ejs            # Tab Busa/Silikon/Earmuff
│   ├── perbandingan.ejs          # Kartu perbandingan APD
│   ├── tentang.ejs               # Halaman penelitian & pengembang
│   └── ...
└── public/
    ├── css/
    │   ├── style.css             # Style publik
    │   └── admin.css             # Style panel admin
    └── js/
        └── main.js               # Script publik
```

---

## Instalasi

### Prasyarat
- Node.js ≥ 18
- MySQL 5.7+
- Google Cloud project dengan OAuth 2.0 Client ID

### Langkah

```bash
# 1. Clone repo
git clone https://github.com/iduronot/safehear.git
cd safehear

# 2. Install dependensi
npm install

# 3. Buat database MySQL
mysql -u root -p -e "CREATE DATABASE safehear CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# 4. Import skema & data awal
mysql -u root -p safehear < database.sql

# 5. Salin dan isi konfigurasi
cp .env.example .env
# Edit .env sesuai langkah di bawah

# 6. Jalankan server
node app.js
```

Aplikasi berjalan di `http://localhost:3500`

---

## Konfigurasi

Salin `.env.example` menjadi `.env` lalu isi nilai berikut:

```env
# Database
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=safehear

# Aplikasi
APP_URL=http://localhost:3500
SESSION_SECRET=ganti_dengan_string_acak_panjang

# Google OAuth
# Buat di: https://console.cloud.google.com → APIs & Services → Credentials
# Authorized redirect URI: http://localhost:3500/pekerja/auth/google/callback
GOOGLE_CLIENT_ID=isi_client_id_anda
GOOGLE_CLIENT_SECRET=isi_client_secret_anda
```

> **Catatan:** Jika menjalankan server melalui environment yang menyuntik variabel dari project lain, hardcode nilai DB dan OAuth langsung di `config/db.js` dan `config/google-oauth.js` untuk memastikan nilai yang benar digunakan.

---

## Skema Database

Tabel utama dan fungsinya:

| Tabel | Fungsi |
|---|---|
| `admin_users` | Akun login admin |
| `pekerja_users` | Akun pekerja via Google OAuth |
| `pekerja_profil` | Data profil pekerja (bagian, jabatan, perusahaan) |
| `survei_periode` | Periode survei (nama, tanggal, nilai_pembagi) |
| `survei_pertanyaan` | Bank soal survei dengan kategori/domain |
| `survei_kategori` | Kategori / domain soal (8 domain APD) |
| `survei_opsi` | Pilihan jawaban per pertanyaan (nilai 1–5 Likert) |
| `survei_periode_pertanyaan` | Relasi periode ↔ pertanyaan (dengan urutan) |
| `survei_hasil` | Header pengisian survei (user, periode, total_skor) |
| `survei_jawaban` | Jawaban detail per pertanyaan |
| `cara_pakai_langkah` | Langkah pemasangan earplug (jenis: Busa/Silikon/Earmuff) |
| `cara_pakai_kesalahan` | Kesalahan umum pemasangan earplug |
| `perbandingan_apd` | Data perbandingan APD (NRR, material, kelebihan, kekurangan) |
| `sosial_media` | Link sosial media footer |
| `halaman_konten` | Konten dinamis per halaman (key-value) |
| `edukasi_video` | Video edukasi YouTube |
| `informasi` | Artikel & berita K3 |
| `db_scale` | Referensi skala kebisingan (dB) |
| `hero_stats` | Statistik beranda |
| `testimoni` | Testimoni pekerja |
| `sop_items` | Item SOP perusahaan |
| `pengingat_pesan` | Pesan motivasi harian |
| `quiz_pertanyaan` | Pertanyaan kuesioner cek diri publik |

---

## Aturan Bisnis

- **Survei sekali isi** — pekerja hanya dapat mengisi satu kali per periode (unique constraint `pekerja_id + periode_id`)
- **Skor Likert** — nilai 1–5 per pertanyaan; persentase = `total_skor / nilai_pembagi × 100`
- **Kategori kepatuhan** — ≥80%: Tinggi, 60–79%: Sedang, <60%: Rendah (Bloom's Cut-off)
- **Bank soal yang digunakan** — soal yang sudah masuk ke periode aktif tidak dapat dihapus
- **Nomor pekerja** — dibuat otomatis dengan format `PKR-0001` saat profil pertama kali disimpan
- **Footer sosmed** — diambil dari tabel `sosial_media` secara dinamis via middleware `res.locals`

---

## Lisensi

Proyek ini dikembangkan untuk keperluan **penelitian disertasi doktor** dan implementasi K3 di lingkungan kerja industri tekstil. Hak cipta © 2026 — Sarjana Terapan K3 Sekolah Vokasi UNS.
