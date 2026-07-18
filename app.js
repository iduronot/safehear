require('dotenv').config({ override: true });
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

// Inject sosmed ke semua public views via res.locals
app.use(async (req, res, next) => {
  if (!req.path.startsWith('/admin') && !req.path.startsWith('/pekerja')) {
    try {
      const [sosmed] = await db.query('SELECT * FROM sosial_media WHERE is_active=1 ORDER BY urutan, id');
      res.locals.sosmed = sosmed;
    } catch (e) { res.locals.sosmed = []; }
  }
  next();
});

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

app.get('/tentang', async (req, res) => {
  const [rows] = await db.query("SELECT kunci,nilai FROM halaman_konten WHERE halaman='tentang'");
  const k = {};
  rows.forEach(r => k[r.kunci] = r.nilai);
  res.render('tentang', { page: 'tentang', k });
});

app.get('/perbandingan', async (req, res) => {
  const [apd] = await db.query('SELECT * FROM perbandingan_apd WHERE is_active=1 ORDER BY urutan, id');
  res.render('perbandingan', { page: 'perbandingan', apd });
});

app.get('/cara-pakai', async (req, res) => {
  const [langkah] = await db.query('SELECT * FROM cara_pakai_langkah WHERE is_active=1 ORDER BY nomor');
  const [kesalahan] = await db.query('SELECT * FROM cara_pakai_kesalahan WHERE is_active=1 ORDER BY urutan');
  const [konten] = await db.query("SELECT kunci,nilai FROM halaman_konten WHERE halaman='cara-pakai'");
  const k = {};
  konten.forEach(c => k[c.kunci] = c.nilai);
  res.render('cara-pakai', { page: 'cara-pakai', langkah, kesalahan, k });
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

app.get('/informasi', async (req, res) => {
  const [rows] = await db.query('SELECT * FROM informasi WHERE is_published=1 ORDER BY urutan,created_at DESC');
  res.render('informasi', { page: 'informasi', rows });
});
app.get('/informasi/:slug', async (req, res) => {
  const [[info]] = await db.query('SELECT * FROM informasi WHERE slug=? AND is_published=1', [req.params.slug]);
  if (!info) return res.redirect('/informasi');
  const [lainnya] = await db.query('SELECT id,judul,slug FROM informasi WHERE is_published=1 AND id!=? ORDER BY urutan,created_at DESC LIMIT 5', [info.id]);
  res.render('informasi-detail', { page: 'informasi', info, lainnya });
});

app.get('/testimoni', async (req, res) => {
  const [testi] = await db.query('SELECT * FROM testimoni WHERE is_approved=1 ORDER BY urutan,id');
  res.render('testimoni', { page: 'testimoni', testi });
});
// Rate limiter sederhana in-memory: maks 3 submit per IP per jam
const testiRateMap = new Map();
function testiRateLimit(req, res, next) {
  const ip = req.ip || req.connection.remoteAddress;
  const now = Date.now();
  const window = 60 * 60 * 1000; // 1 jam
  const max = 3;
  const entry = testiRateMap.get(ip) || { count: 0, start: now };
  if (now - entry.start > window) { entry.count = 0; entry.start = now; }
  entry.count++;
  testiRateMap.set(ip, entry);
  if (entry.count > max) return res.status(429).json({ ok: false, msg: 'Terlalu banyak kiriman. Coba lagi dalam 1 jam.' });
  next();
}
// Bersihkan map setiap jam agar tidak penuh
setInterval(() => {
  const now = Date.now();
  testiRateMap.forEach((v, k) => { if (now - v.start > 60 * 60 * 1000) testiRateMap.delete(k); });
}, 60 * 60 * 1000);

app.post('/testimoni', testiRateLimit, async (req, res) => {
  const { nama, jabatan, perusahaan, pesan, rating, website } = req.body;
  // Honeypot: field "website" harus kosong — bot biasanya mengisi semua field
  if (website) return res.status(400).json({ ok: false, msg: 'Terdeteksi sebagai bot.' });
  if (!nama || !pesan) return res.status(400).json({ ok: false, msg: 'Nama dan cerita wajib diisi.' });
  if (nama.length > 100 || pesan.length > 1000) return res.status(400).json({ ok: false, msg: 'Input terlalu panjang.' });
  await db.query(
    'INSERT INTO testimoni (nama, jabatan, perusahaan, pesan, rating, is_approved, is_featured, urutan) VALUES (?,?,?,?,?,0,0,99)',
    [nama.trim(), jabatan||'', perusahaan||'', pesan.trim(), parseInt(rating)||5]
  );
  res.json({ ok: true });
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
