# SafeHear — Sistem Informasi K3 Keselamatan Pendengaran

Aplikasi web manajemen Keselamatan dan Kesehatan Kerja (K3) khusus perlindungan pendengaran pekerja di lingkungan bising. Dibangun dengan Node.js + Express + EJS + MySQL.

---

## Fitur Utama

### Portal Pengunjung (Publik)
- Halaman beranda informasi K3 pendengaran
- Kalkulator skala kebisingan (dB)
- Kuesioner cek diri mandiri
- Langkah cara pakai APD telinga
- Pesan motivasi K3
- Video edukasi (YouTube embed, dikelompokkan per kategori)
- Testimoni pekerja

### Portal Pekerja (Login Google OAuth)
- Dashboard personal — statistik survei & status profil
- Profil pekerja (nomor pekerja otomatis, bagian, jabatan, perusahaan)
- Isi survei per periode (sekali isi, dilindungi duplikasi)
- Riwayat pengisian survei

### Panel Admin
- **Dashboard** — ringkasan data sistem
- **Bank Soal** — kelola pertanyaan survei yang dapat digunakan berulang
- **Periode Survei** — buat periode, pilih pertanyaan dari bank soal, kelola status
- **Hasil Survei** — daftar responden per periode + visualisasi grafik batang (Chart.js) + export Excel
- **Video Edukasi** — CRUD video YouTube dengan preview thumbnail
- **Kuesioner Cek Diri** — kelola pertanyaan quiz publik
- **Pesan Motivasi** — kelola pesan motivasi harian
- **Skala Kebisingan** — kelola data referensi dB
- **Testimoni & SOP** — konten dinamis halaman publik
- **Profil & Password** — manajemen akun admin

---

## Teknologi

| Layer | Stack |
|---|---|
| Runtime | Node.js |
| Framework | Express 5 |
| Template | EJS |
| Database | MySQL (mysql2) |
| Auth Pekerja | Google OAuth 2.0 (axios, express-session) |
| Visualisasi | Chart.js 4.4 |
| Export | xlsx |
| Upload | multer |

---

## Instalasi

### Prasyarat
- Node.js >= 16
- MySQL >= 5.7
- Akun Google Cloud (untuk OAuth)

### Langkah

```bash
# 1. Clone repo
git clone https://github.com/iduronot/safehear.git
cd safehear

# 2. Install dependensi
npm install

# 3. Buat file .env (lihat .env.example)
cp .env.example .env

# 4. Import database
mysql -u root -p < database.sql
mysql -u root -p < database_pekerja.sql

# 5. Jalankan migrasi (jika perlu)
node migrate_bank_soal.js
node migrate_profil_v2.js
node migrate_edukasi.js

# 6. Jalankan aplikasi
node app.js
```

Aplikasi berjalan di `http://localhost:3500`

---

## Konfigurasi `.env`

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=safehear

SESSION_SECRET=your_secret_key

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:3500/pekerja/auth/google/callback

PORT=3500
```

---

## Struktur Direktori

```
safehear/
├── app.js                  # Entry point
├── config/
│   ├── db.js               # Koneksi MySQL pool
│   └── google-oauth.js     # Konfigurasi OAuth
├── middleware/
│   ├── auth.js             # requireLogin admin
│   └── authPekerja.js      # requirePekerja, requireProfilLengkap
├── routes/
│   ├── admin.js            # Semua route /admin
│   ├── pekerja.js          # Semua route /pekerja
│   └── public.js           # Route publik
├── views/
│   ├── admin/              # Halaman panel admin (EJS)
│   ├── pekerja/            # Halaman portal pekerja (EJS)
│   └── partials/           # Layout, header, footer
├── public/
│   ├── css/                # Stylesheet
│   ├── js/                 # Script frontend
│   └── uploads/            # File upload (excluded from git)
└── database.sql            # Skema database utama
```

---

## Aturan Bisnis Utama

- Pekerja hanya dapat mengisi survei **sekali per periode** (unique constraint `user_id + periode_id`)
- Bank soal yang sudah digunakan oleh periode survei **tidak dapat diedit atau dihapus**
- Periode survei yang sudah memiliki pengisian **tidak dapat diedit atau dihapus**
- Nomor pekerja dibuat otomatis dengan format `PKR-0001`

---

## Lisensi

Proyek ini dikembangkan untuk keperluan penelitian dan implementasi K3 di lingkungan kerja.
