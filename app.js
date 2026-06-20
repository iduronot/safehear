require('dotenv').config();
const express = require('express');
const path = require('path');
const session = require('express-session');
const db = require('./config/db');
const adminRouter  = require('./routes/admin');
const pekerjaRouter = require('./routes/pekerja');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(session({
  secret: 'safehear-secret-k3-2025',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 8 * 60 * 60 * 1000 } // 8 jam
}));

// Admin routes
app.use('/admin', adminRouter);

// Pekerja routes
app.use('/pekerja', pekerjaRouter);

// ===================== PUBLIC ROUTES =====================
app.get('/', async (req, res) => {
  const [testi] = await db.query('SELECT * FROM testimoni WHERE is_approved=1 ORDER BY urutan,id LIMIT 3');
  const [konten] = await db.query("SELECT kunci,nilai FROM halaman_konten WHERE halaman='home'");
  const k = {};
  konten.forEach(c => k[c.kunci] = c.nilai);
  const [stats] = await db.query('SELECT * FROM hero_stats WHERE is_active=1 ORDER BY urutan');
  res.render('home', { page: 'home', testi, k, stats });
});

app.get('/kebisingan', async (req, res) => {
  const [dbScale] = await db.query('SELECT * FROM db_scale WHERE is_active=1 ORDER BY urutan,nilai_db');
  const [konten] = await db.query("SELECT kunci,nilai FROM halaman_konten WHERE halaman='kebisingan'");
  const k = {};
  konten.forEach(c => k[c.kunci] = c.nilai);
  res.render('kebisingan', { page: 'kebisingan', dbScale, k });
});

app.get('/earplug', async (req, res) => {
  const [konten] = await db.query("SELECT kunci,nilai FROM halaman_konten WHERE halaman='earplug'");
  const k = {};
  konten.forEach(c => k[c.kunci] = c.nilai);
  res.render('earplug', { page: 'earplug', k });
});

app.get('/cara-pakai', async (req, res) => {
  const [langkah] = await db.query('SELECT * FROM cara_pakai_langkah WHERE is_active=1 ORDER BY nomor');
  const [kesalahan] = await db.query('SELECT * FROM cara_pakai_kesalahan WHERE is_active=1 ORDER BY urutan');
  res.render('cara-pakai', { page: 'cara-pakai', langkah, kesalahan });
});

app.get('/simulasi', async (req, res) => {
  const [konten] = await db.query("SELECT kunci,nilai FROM halaman_konten WHERE halaman='simulasi'");
  const k = {};
  konten.forEach(c => k[c.kunci] = c.nilai);
  res.render('simulasi', { page: 'simulasi', k });
});

app.get('/cek-diri', async (req, res) => {
  const [pertanyaan] = await db.query('SELECT * FROM quiz_pertanyaan WHERE is_active=1 ORDER BY nomor');
  res.render('cek-diri', { page: 'cek-diri', pertanyaan });
});

app.get('/pengingat', async (req, res) => {
  const [positif] = await db.query("SELECT * FROM pengingat_pesan WHERE tipe='positif' AND is_active=1 ORDER BY urutan,id");
  const [negatif] = await db.query("SELECT * FROM pengingat_pesan WHERE tipe='negatif' AND is_active=1 ORDER BY urutan,id");
  const allMsg = [...positif, ...negatif].map(m => m.pesan);
  res.render('pengingat', { page: 'pengingat', positif, negatif, allMsg });
});

app.get('/perusahaan', async (req, res) => {
  const [sopItems] = await db.query('SELECT * FROM sop_items WHERE is_active=1 ORDER BY nomor');
  const [konten] = await db.query("SELECT kunci,nilai FROM halaman_konten WHERE halaman='perusahaan'");
  const k = {};
  konten.forEach(c => k[c.kunci] = c.nilai);
  res.render('perusahaan', { page: 'perusahaan', sopItems, k });
});

app.get('/testimoni', async (req, res) => {
  const [testi] = await db.query('SELECT * FROM testimoni WHERE is_approved=1 ORDER BY urutan,id');
  res.render('testimoni', { page: 'testimoni', testi });
});

app.get('/edukasi', async (req, res) => {
  const [videos] = await db.query(
    'SELECT * FROM edukasi_video WHERE is_active=1 ORDER BY urutan, created_at DESC'
  );
  res.render('edukasi', { page: 'edukasi', videos });
});

// ===================== ERROR HANDLERS =====================

// 404 — Route tidak ditemukan
app.use((req, res) => {
  res.status(404).render('error', {
    page: '',
    status: 404,
    path: req.originalUrl
  });
});

// 500 — Server error
app.use((err, req, res, next) => {
  console.error('❌ Server Error:', err.stack);
  res.status(err.status || 500).render('error', {
    page: '',
    status: err.status || 500,
    path: req.originalUrl
  });
});

const PORT = 3500;
app.listen(PORT, () => console.log(`✅ Server berjalan di http://localhost:${PORT}`));
