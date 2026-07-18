const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../config/db');
const { requireLogin } = require('../middleware/auth');
const XLSX = require('xlsx');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Multer — informasi (gambar + PDF)
const informasiStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../public/uploads/informasi');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, Date.now() + '-' + Math.random().toString(36).slice(2) + ext);
  }
});
const informasiUpload = multer({
  storage: informasiStorage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['.jpg','.jpeg','.png','.webp','.pdf'];
    cb(null, allowed.includes(path.extname(file.originalname).toLowerCase()));
  }
}).fields([{ name: 'gambar', maxCount: 1 }, { name: 'file_pdf', maxCount: 1 }]);

// Helper: flash via session
function flash(req, type, msg) {
  req.session.flash = { type, msg };
}
function getFlash(req) {
  const f = req.session.flash;
  delete req.session.flash;
  return f;
}

// ===================== AUTH =====================
router.get('/login', (req, res) => {
  res.render('admin/login', { flash: getFlash(req) });
});

router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    const [rows] = await db.query('SELECT * FROM admin_users WHERE username=?', [username]);
    if (!rows.length || !bcrypt.compareSync(password, rows[0].password_hash)) {
      flash(req, 'error', 'Username atau password salah');
      return res.redirect('/admin/login');
    }
    req.session.adminId = rows[0].id;
    req.session.adminNama = rows[0].nama || rows[0].username;
    res.redirect('/admin');
  } catch (e) {
    flash(req, 'error', 'Terjadi kesalahan: ' + e.message);
    res.redirect('/admin/login');
  }
});

router.get('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/admin/login'));
});

// ===================== DASHBOARD =====================
router.get('/', requireLogin, async (req, res) => {
  const [[{ total_testi }]]   = await db.query('SELECT COUNT(*) as total_testi FROM testimoni');
  const [[{ total_pesan }]]   = await db.query('SELECT COUNT(*) as total_pesan FROM pengingat_pesan');
  const [[{ total_langkah }]] = await db.query('SELECT COUNT(*) as total_langkah FROM cara_pakai_langkah');
  const [[{ total_sop }]]     = await db.query('SELECT COUNT(*) as total_sop FROM sop_items');
  const [[{ total_quiz }]]    = await db.query('SELECT COUNT(*) as total_quiz FROM quiz_pertanyaan');
  const [[{ total_pekerja }]] = await db.query('SELECT COUNT(*) as total_pekerja FROM pekerja_users').catch(() => [[{ total_pekerja: 0 }]]);
  const [[{ total_survei }]]  = await db.query('SELECT COUNT(*) as total_survei FROM survei_hasil').catch(() => [[{ total_survei: 0 }]]);
  res.render('admin/dashboard', {
    admin: req.session.adminNama,
    flash: getFlash(req),
    stats: { total_testi, total_pesan, total_langkah, total_sop, total_quiz, total_pekerja, total_survei }
  });
});

// ===================== TESTIMONI =====================
router.get('/testimoni', requireLogin, async (req, res) => {
  const [rows] = await db.query('SELECT * FROM testimoni ORDER BY urutan,id');
  res.render('admin/testimoni/index', { admin: req.session.adminNama, rows, flash: getFlash(req) });
});
router.get('/testimoni/tambah', requireLogin, (req, res) => {
  res.render('admin/testimoni/form', { admin: req.session.adminNama, row: null, flash: getFlash(req) });
});
router.post('/testimoni/tambah', requireLogin, async (req, res) => {
  const { nama, jabatan, perusahaan, pesan, rating, is_featured, urutan } = req.body;
  await db.query('INSERT INTO testimoni (nama,jabatan,perusahaan,pesan,rating,is_featured,urutan) VALUES (?,?,?,?,?,?,?)',
    [nama, jabatan, perusahaan, pesan, rating || 5, is_featured ? 1 : 0, urutan || 0]);
  flash(req, 'success', 'Testimoni berhasil ditambahkan');
  res.redirect('/admin/testimoni');
});
router.get('/testimoni/edit/:id', requireLogin, async (req, res) => {
  const [[row]] = await db.query('SELECT * FROM testimoni WHERE id=?', [req.params.id]);
  if (!row) return res.redirect('/admin/testimoni');
  res.render('admin/testimoni/form', { admin: req.session.adminNama, row, flash: getFlash(req) });
});
router.post('/testimoni/edit/:id', requireLogin, async (req, res) => {
  const { nama, jabatan, perusahaan, pesan, rating, is_featured, urutan, is_approved } = req.body;
  await db.query('UPDATE testimoni SET nama=?,jabatan=?,perusahaan=?,pesan=?,rating=?,is_featured=?,urutan=?,is_approved=? WHERE id=?',
    [nama, jabatan, perusahaan, pesan, rating || 5, is_featured ? 1 : 0, urutan || 0, is_approved ? 1 : 0, req.params.id]);
  flash(req, 'success', 'Testimoni berhasil diperbarui');
  res.redirect('/admin/testimoni');
});
router.post('/testimoni/hapus/:id', requireLogin, async (req, res) => {
  await db.query('DELETE FROM testimoni WHERE id=?', [req.params.id]);
  flash(req, 'success', 'Testimoni berhasil dihapus');
  res.redirect('/admin/testimoni');
});

// ===================== PENGINGAT =====================
router.get('/pengingat', requireLogin, async (req, res) => {
  const [positif] = await db.query("SELECT * FROM pengingat_pesan WHERE tipe='positif' ORDER BY urutan,id");
  const [negatif] = await db.query("SELECT * FROM pengingat_pesan WHERE tipe='negatif' ORDER BY urutan,id");
  res.render('admin/pengingat/index', { admin: req.session.adminNama, positif, negatif, flash: getFlash(req) });
});
router.get('/pengingat/tambah', requireLogin, (req, res) => {
  res.render('admin/pengingat/form', { admin: req.session.adminNama, row: null, flash: getFlash(req) });
});
router.post('/pengingat/tambah', requireLogin, async (req, res) => {
  const { tipe, urutan } = req.body;
  // ikon bisa array jika ada duplikat name — ambil yang pertama
  const ikon = Array.isArray(req.body.ikon) ? req.body.ikon[0] : (req.body.ikon || 'fas fa-star');
  const pesan = (req.body.pesan || '').trim();
  if (!pesan) {
    flash(req, 'error', 'Teks pesan tidak boleh kosong');
    return res.redirect('/admin/pengingat/tambah');
  }
  await db.query('INSERT INTO pengingat_pesan (tipe,ikon,pesan,urutan) VALUES (?,?,?,?)',
    [tipe, ikon, pesan, urutan || 0]);
  flash(req, 'success', 'Pesan pengingat berhasil ditambahkan');
  res.redirect('/admin/pengingat');
});
router.get('/pengingat/edit/:id', requireLogin, async (req, res) => {
  const [[row]] = await db.query('SELECT * FROM pengingat_pesan WHERE id=?', [req.params.id]);
  if (!row) return res.redirect('/admin/pengingat');
  res.render('admin/pengingat/form', { admin: req.session.adminNama, row, flash: getFlash(req) });
});
router.post('/pengingat/edit/:id', requireLogin, async (req, res) => {
  const { tipe, urutan, is_active } = req.body;
  const ikon = Array.isArray(req.body.ikon) ? req.body.ikon[0] : (req.body.ikon || 'fas fa-star');
  const pesan = (req.body.pesan || '').trim();
  if (!pesan) {
    flash(req, 'error', 'Teks pesan tidak boleh kosong');
    return res.redirect(`/admin/pengingat/edit/${req.params.id}`);
  }
  await db.query('UPDATE pengingat_pesan SET tipe=?,ikon=?,pesan=?,urutan=?,is_active=? WHERE id=?',
    [tipe, ikon, pesan, urutan || 0, is_active ? 1 : 0, req.params.id]);
  flash(req, 'success', 'Pesan pengingat berhasil diperbarui');
  res.redirect('/admin/pengingat');
});
router.post('/pengingat/hapus/:id', requireLogin, async (req, res) => {
  await db.query('DELETE FROM pengingat_pesan WHERE id=?', [req.params.id]);
  flash(req, 'success', 'Pesan berhasil dihapus');
  res.redirect('/admin/pengingat');
});

// ===================== TENTANG =====================
router.get('/tentang', requireLogin, async (req, res) => {
  const [rows] = await db.query("SELECT kunci,nilai FROM halaman_konten WHERE halaman='tentang'");
  const k = {};
  rows.forEach(r => k[r.kunci] = r.nilai);
  res.render('admin/tentang', { admin: req.session.adminNama, k, flash: getFlash(req) });
});
router.post('/tentang', requireLogin, async (req, res) => {
  const fields = ['judul_penelitian','jenis','tahun','grup_riset','skema','deskripsi_app','deskripsi_metode','institusi_nama','institusi_fakultas','institusi_universitas','tujuan_1','tujuan_2','tujuan_3','tujuan_4'];
  for (const kunci of fields) {
    await db.query("UPDATE halaman_konten SET nilai=? WHERE halaman='tentang' AND kunci=?", [req.body[kunci]||'', kunci]);
  }
  flash(req, 'success', 'Konten halaman Tentang berhasil disimpan');
  res.redirect('/admin/tentang');
});

// ===================== PERBANDINGAN APD =====================
router.get('/perbandingan', requireLogin, async (req, res) => {
  const [list] = await db.query('SELECT * FROM perbandingan_apd ORDER BY urutan, id');
  res.render('admin/perbandingan/index', { admin: req.session.adminNama, list, flash: getFlash(req) });
});
router.get('/perbandingan/tambah', requireLogin, (req, res) => {
  res.render('admin/perbandingan/form', { admin: req.session.adminNama, row: null, flash: getFlash(req) });
});
router.post('/perbandingan/tambah', requireLogin, async (req, res) => {
  const { nama, subtitle, deskripsi, nrr_min, nrr_max, material, cara_penggunaan, dapat_berulang, kelebihan, kekurangan, warna, ikon, peringkat, urutan } = req.body;
  await db.query('INSERT INTO perbandingan_apd (nama,subtitle,deskripsi,nrr_min,nrr_max,material,cara_penggunaan,dapat_berulang,kelebihan,kekurangan,warna,ikon,peringkat,urutan) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
    [nama, subtitle||'', deskripsi||'', nrr_min||0, nrr_max||0, material||'', cara_penggunaan||'', dapat_berulang?1:0, kelebihan||'', kekurangan||'', warna||'#3b82f6', ikon||'fas fa-shield-halved', peringkat||0, urutan||0]);
  flash(req, 'success', `${nama} berhasil ditambahkan`);
  res.redirect('/admin/perbandingan');
});
router.get('/perbandingan/edit/:id', requireLogin, async (req, res) => {
  const [[row]] = await db.query('SELECT * FROM perbandingan_apd WHERE id=?', [req.params.id]);
  res.render('admin/perbandingan/form', { admin: req.session.adminNama, row, flash: getFlash(req) });
});
router.post('/perbandingan/edit/:id', requireLogin, async (req, res) => {
  const { nama, subtitle, deskripsi, nrr_min, nrr_max, material, cara_penggunaan, dapat_berulang, kelebihan, kekurangan, warna, ikon, peringkat, urutan, is_active } = req.body;
  await db.query('UPDATE perbandingan_apd SET nama=?,subtitle=?,deskripsi=?,nrr_min=?,nrr_max=?,material=?,cara_penggunaan=?,dapat_berulang=?,kelebihan=?,kekurangan=?,warna=?,ikon=?,peringkat=?,urutan=?,is_active=? WHERE id=?',
    [nama, subtitle||'', deskripsi||'', nrr_min||0, nrr_max||0, material||'', cara_penggunaan||'', dapat_berulang?1:0, kelebihan||'', kekurangan||'', warna||'#3b82f6', ikon||'fas fa-shield-halved', peringkat||0, urutan||0, is_active?1:0, req.params.id]);
  flash(req, 'success', `${nama} berhasil diperbarui`);
  res.redirect('/admin/perbandingan');
});
router.post('/perbandingan/hapus/:id', requireLogin, async (req, res) => {
  await db.query('DELETE FROM perbandingan_apd WHERE id=?', [req.params.id]);
  flash(req, 'success', 'Data APD berhasil dihapus');
  res.redirect('/admin/perbandingan');
});

// ===================== SOSIAL MEDIA =====================
router.get('/sosmed', requireLogin, async (req, res) => {
  const [list] = await db.query('SELECT * FROM sosial_media ORDER BY urutan, id');
  res.render('admin/sosmed/index', { admin: req.session.adminNama, list, flash: getFlash(req) });
});
router.get('/sosmed/tambah', requireLogin, (req, res) => {
  res.render('admin/sosmed/form', { admin: req.session.adminNama, row: null, flash: getFlash(req) });
});
router.post('/sosmed/tambah', requireLogin, async (req, res) => {
  const { platform, ikon, url, warna, urutan } = req.body;
  await db.query('INSERT INTO sosial_media (platform,ikon,url,warna,urutan) VALUES (?,?,?,?,?)',
    [platform, ikon, url, warna || '#64748b', urutan || 0]);
  flash(req, 'success', `${platform} berhasil ditambahkan`);
  res.redirect('/admin/sosmed');
});
router.get('/sosmed/edit/:id', requireLogin, async (req, res) => {
  const [[row]] = await db.query('SELECT * FROM sosial_media WHERE id=?', [req.params.id]);
  res.render('admin/sosmed/form', { admin: req.session.adminNama, row, flash: getFlash(req) });
});
router.post('/sosmed/edit/:id', requireLogin, async (req, res) => {
  const { platform, ikon, url, warna, urutan, is_active } = req.body;
  await db.query('UPDATE sosial_media SET platform=?,ikon=?,url=?,warna=?,urutan=?,is_active=? WHERE id=?',
    [platform, ikon, url, warna || '#64748b', urutan || 0, is_active ? 1 : 0, req.params.id]);
  flash(req, 'success', `${platform} berhasil diperbarui`);
  res.redirect('/admin/sosmed');
});
router.post('/sosmed/hapus/:id', requireLogin, async (req, res) => {
  await db.query('DELETE FROM sosial_media WHERE id=?', [req.params.id]);
  flash(req, 'success', 'Sosial media berhasil dihapus');
  res.redirect('/admin/sosmed');
});

// ===================== CARA PAKAI =====================
router.get('/cara-pakai', requireLogin, async (req, res) => {
  const [langkah] = await db.query('SELECT * FROM cara_pakai_langkah ORDER BY nomor');
  const [kesalahan] = await db.query('SELECT * FROM cara_pakai_kesalahan ORDER BY urutan');
  res.render('admin/cara-pakai/index', { admin: req.session.adminNama, langkah, kesalahan, flash: getFlash(req) });
});
router.get('/cara-pakai/langkah/tambah', requireLogin, (req, res) => {
  res.render('admin/cara-pakai/form-langkah', { admin: req.session.adminNama, row: null, flash: getFlash(req) });
});
router.post('/cara-pakai/langkah/tambah', requireLogin, async (req, res) => {
  const { nomor, jenis, judul, deskripsi, ikon } = req.body;
  await db.query('INSERT INTO cara_pakai_langkah (nomor,jenis,judul,deskripsi,ikon) VALUES (?,?,?,?,?)',
    [nomor, jenis || 'Busa', judul, deskripsi, ikon || 'fas fa-check']);
  flash(req, 'success', 'Langkah berhasil ditambahkan');
  res.redirect('/admin/cara-pakai');
});
router.get('/cara-pakai/langkah/edit/:id', requireLogin, async (req, res) => {
  const [[row]] = await db.query('SELECT * FROM cara_pakai_langkah WHERE id=?', [req.params.id]);
  res.render('admin/cara-pakai/form-langkah', { admin: req.session.adminNama, row, flash: getFlash(req) });
});
router.post('/cara-pakai/langkah/edit/:id', requireLogin, async (req, res) => {
  const { nomor, jenis, judul, deskripsi, ikon, is_active } = req.body;
  await db.query('UPDATE cara_pakai_langkah SET nomor=?,jenis=?,judul=?,deskripsi=?,ikon=?,is_active=? WHERE id=?',
    [nomor, jenis || 'Busa', judul, deskripsi, ikon, is_active ? 1 : 0, req.params.id]);
  flash(req, 'success', 'Langkah berhasil diperbarui');
  res.redirect('/admin/cara-pakai');
});
router.post('/cara-pakai/langkah/hapus/:id', requireLogin, async (req, res) => {
  await db.query('DELETE FROM cara_pakai_langkah WHERE id=?', [req.params.id]);
  flash(req, 'success', 'Langkah berhasil dihapus');
  res.redirect('/admin/cara-pakai');
});
// Kesalahan umum
router.get('/cara-pakai/kesalahan/tambah', requireLogin, (req, res) => {
  res.render('admin/cara-pakai/form-kesalahan', { admin: req.session.adminNama, row: null, flash: getFlash(req) });
});
router.post('/cara-pakai/kesalahan/tambah', requireLogin, async (req, res) => {
  const { judul, deskripsi, urutan } = req.body;
  await db.query('INSERT INTO cara_pakai_kesalahan (judul,deskripsi,urutan) VALUES (?,?,?)', [judul, deskripsi, urutan || 0]);
  flash(req, 'success', 'Kesalahan umum berhasil ditambahkan');
  res.redirect('/admin/cara-pakai');
});
router.get('/cara-pakai/kesalahan/edit/:id', requireLogin, async (req, res) => {
  const [[row]] = await db.query('SELECT * FROM cara_pakai_kesalahan WHERE id=?', [req.params.id]);
  res.render('admin/cara-pakai/form-kesalahan', { admin: req.session.adminNama, row, flash: getFlash(req) });
});
router.post('/cara-pakai/kesalahan/edit/:id', requireLogin, async (req, res) => {
  const { judul, deskripsi, urutan, is_active } = req.body;
  await db.query('UPDATE cara_pakai_kesalahan SET judul=?,deskripsi=?,urutan=?,is_active=? WHERE id=?',
    [judul, deskripsi, urutan || 0, is_active ? 1 : 0, req.params.id]);
  flash(req, 'success', 'Kesalahan umum berhasil diperbarui');
  res.redirect('/admin/cara-pakai');
});
router.post('/cara-pakai/kesalahan/hapus/:id', requireLogin, async (req, res) => {
  await db.query('DELETE FROM cara_pakai_kesalahan WHERE id=?', [req.params.id]);
  flash(req, 'success', 'Berhasil dihapus');
  res.redirect('/admin/cara-pakai');
});

// ===================== SOP PERUSAHAAN =====================
router.get('/sop', requireLogin, async (req, res) => {
  const [rows] = await db.query('SELECT * FROM sop_items ORDER BY nomor');
  res.render('admin/sop/index', { admin: req.session.adminNama, rows, flash: getFlash(req) });
});
router.get('/sop/tambah', requireLogin, (req, res) => {
  res.render('admin/sop/form', { admin: req.session.adminNama, row: null, flash: getFlash(req) });
});
router.post('/sop/tambah', requireLogin, async (req, res) => {
  const { nomor, judul, deskripsi } = req.body;
  await db.query('INSERT INTO sop_items (nomor,judul,deskripsi) VALUES (?,?,?)', [nomor, judul, deskripsi]);
  flash(req, 'success', 'SOP berhasil ditambahkan');
  res.redirect('/admin/sop');
});
router.get('/sop/edit/:id', requireLogin, async (req, res) => {
  const [[row]] = await db.query('SELECT * FROM sop_items WHERE id=?', [req.params.id]);
  res.render('admin/sop/form', { admin: req.session.adminNama, row, flash: getFlash(req) });
});
router.post('/sop/edit/:id', requireLogin, async (req, res) => {
  const { nomor, judul, deskripsi, is_active } = req.body;
  await db.query('UPDATE sop_items SET nomor=?,judul=?,deskripsi=?,is_active=? WHERE id=?',
    [nomor, judul, deskripsi, is_active ? 1 : 0, req.params.id]);
  flash(req, 'success', 'SOP berhasil diperbarui');
  res.redirect('/admin/sop');
});
router.post('/sop/hapus/:id', requireLogin, async (req, res) => {
  await db.query('DELETE FROM sop_items WHERE id=?', [req.params.id]);
  flash(req, 'success', 'SOP berhasil dihapus');
  res.redirect('/admin/sop');
});

// ===================== QUIZ =====================
router.get('/quiz', requireLogin, async (req, res) => {
  const [rows] = await db.query('SELECT * FROM quiz_pertanyaan ORDER BY nomor');
  res.render('admin/quiz/index', { admin: req.session.adminNama, rows, flash: getFlash(req) });
});
router.get('/quiz/tambah', requireLogin, (req, res) => {
  res.render('admin/quiz/form', { admin: req.session.adminNama, row: null, flash: getFlash(req) });
});
router.post('/quiz/tambah', requireLogin, async (req, res) => {
  const { nomor, pertanyaan, opsi_1, opsi_2, opsi_3, opsi_4, nilai_1, nilai_2, nilai_3, nilai_4 } = req.body;
  await db.query('INSERT INTO quiz_pertanyaan (nomor,pertanyaan,opsi_1,opsi_2,opsi_3,opsi_4,nilai_1,nilai_2,nilai_3,nilai_4) VALUES (?,?,?,?,?,?,?,?,?,?)',
    [nomor, pertanyaan, opsi_1, opsi_2, opsi_3, opsi_4, nilai_1, nilai_2, nilai_3, nilai_4]);
  flash(req, 'success', 'Pertanyaan berhasil ditambahkan');
  res.redirect('/admin/quiz');
});
router.get('/quiz/edit/:id', requireLogin, async (req, res) => {
  const [[row]] = await db.query('SELECT * FROM quiz_pertanyaan WHERE id=?', [req.params.id]);
  res.render('admin/quiz/form', { admin: req.session.adminNama, row, flash: getFlash(req) });
});
router.post('/quiz/edit/:id', requireLogin, async (req, res) => {
  const { nomor, pertanyaan, opsi_1, opsi_2, opsi_3, opsi_4, nilai_1, nilai_2, nilai_3, nilai_4, is_active } = req.body;
  await db.query('UPDATE quiz_pertanyaan SET nomor=?,pertanyaan=?,opsi_1=?,opsi_2=?,opsi_3=?,opsi_4=?,nilai_1=?,nilai_2=?,nilai_3=?,nilai_4=?,is_active=? WHERE id=?',
    [nomor, pertanyaan, opsi_1, opsi_2, opsi_3, opsi_4, nilai_1, nilai_2, nilai_3, nilai_4, is_active ? 1 : 0, req.params.id]);
  flash(req, 'success', 'Pertanyaan berhasil diperbarui');
  res.redirect('/admin/quiz');
});
router.post('/quiz/hapus/:id', requireLogin, async (req, res) => {
  await db.query('DELETE FROM quiz_pertanyaan WHERE id=?', [req.params.id]);
  flash(req, 'success', 'Pertanyaan berhasil dihapus');
  res.redirect('/admin/quiz');
});

// ===================== KONTEN HALAMAN =====================
router.get('/konten', requireLogin, async (req, res) => {
  const halaman = req.query.halaman || null;
  const pageLabels = { home:'Home', kebisingan:'Tentang Kebisingan', earplug:'Earplug', 'cara-pakai':'Cara Pakai', simulasi:'Simulasi Risiko', perusahaan:'Perusahaan' };
  let rows;
  if (halaman) {
    [rows] = await db.query('SELECT * FROM halaman_konten WHERE halaman=? ORDER BY kunci', [halaman]);
  } else {
    [rows] = await db.query('SELECT * FROM halaman_konten ORDER BY halaman,kunci');
  }
  const grouped = {};
  rows.forEach(r => {
    if (!grouped[r.halaman]) grouped[r.halaman] = [];
    grouped[r.halaman].push(r);
  });
  const activeHalaman = halaman ? `konten-${halaman}` : 'konten';
  const pageTitle = halaman ? `Konten — ${pageLabels[halaman]||halaman}` : 'Semua Konten Halaman';
  res.render('admin/konten/index', { admin: req.session.adminNama, grouped, halaman, pageTitle, activeHalaman, flash: getFlash(req) });
});
router.post('/konten/update', requireLogin, async (req, res) => {
  // Field names pakai prefix k_ (misal k_1, k_3) agar tidak di-parse sebagai array
  const body = req.body;
  const promises = [];
  for (const key of Object.keys(body)) {
    if (key.startsWith('k_')) {
      const id = parseInt(key.slice(2));
      if (!isNaN(id)) {
        promises.push(db.query('UPDATE halaman_konten SET nilai=? WHERE id=?', [body[key], id]));
      }
    }
  }
  await Promise.all(promises);
  flash(req, 'success', `${promises.length} konten berhasil disimpan`);
  const redirectHalaman = req.query.halaman ? `?halaman=${req.query.halaman}` : '';
  res.redirect('/admin/konten' + redirectHalaman);
});

// ===================== SKALA dB =====================
router.get('/db-scale', requireLogin, async (req, res) => {
  const [rows] = await db.query('SELECT * FROM db_scale ORDER BY urutan,nilai_db');
  res.render('admin/db-scale/index', { admin: req.session.adminNama, rows, flash: getFlash(req) });
});
router.get('/db-scale/tambah', requireLogin, (req, res) => {
  res.render('admin/db-scale/form', { admin: req.session.adminNama, row: null, flash: getFlash(req) });
});
router.post('/db-scale/tambah', requireLogin, async (req, res) => {
  const { nilai_db, deskripsi, status, warna, lebar_persen, urutan } = req.body;
  await db.query('INSERT INTO db_scale (nilai_db,deskripsi,status,warna,lebar_persen,urutan) VALUES (?,?,?,?,?,?)',
    [nilai_db, deskripsi, status, warna, lebar_persen, urutan || 0]);
  flash(req, 'success', 'Item skala dB ditambahkan');
  res.redirect('/admin/db-scale');
});
router.get('/db-scale/edit/:id', requireLogin, async (req, res) => {
  const [[row]] = await db.query('SELECT * FROM db_scale WHERE id=?', [req.params.id]);
  res.render('admin/db-scale/form', { admin: req.session.adminNama, row, flash: getFlash(req) });
});
router.post('/db-scale/edit/:id', requireLogin, async (req, res) => {
  const { nilai_db, deskripsi, status, warna, lebar_persen, urutan, is_active } = req.body;
  await db.query('UPDATE db_scale SET nilai_db=?,deskripsi=?,status=?,warna=?,lebar_persen=?,urutan=?,is_active=? WHERE id=?',
    [nilai_db, deskripsi, status, warna, lebar_persen, urutan || 0, is_active ? 1 : 0, req.params.id]);
  flash(req, 'success', 'Skala dB berhasil diperbarui');
  res.redirect('/admin/db-scale');
});
router.post('/db-scale/hapus/:id', requireLogin, async (req, res) => {
  await db.query('DELETE FROM db_scale WHERE id=?', [req.params.id]);
  flash(req, 'success', 'Berhasil dihapus');
  res.redirect('/admin/db-scale');
});

// ===================== SURVEI KATEGORI =====================
router.get('/survei-kategori', requireLogin, async (req, res) => {
  const [rows] = await db.query(
    `SELECT sk.*, COUNT(sp.id) AS jumlah_soal
     FROM survei_kategori sk
     LEFT JOIN survei_pertanyaan sp ON sp.kategori_id = sk.id
     GROUP BY sk.id ORDER BY sk.urutan, sk.id`
  );
  res.render('admin/survei/kategori-index', { admin: req.session.adminNama, rows, flash: getFlash(req) });
});

router.get('/survei-kategori/tambah', requireLogin, (req, res) => {
  res.render('admin/survei/kategori-form', { admin: req.session.adminNama, row: null, mode: 'tambah', flash: getFlash(req) });
});

router.post('/survei-kategori/tambah', requireLogin, async (req, res) => {
  const { nama, deskripsi, urutan, is_active } = req.body;
  if (!nama) { flash(req, 'error', 'Nama kategori wajib diisi.'); return res.redirect('/admin/survei-kategori/tambah'); }
  await db.query('INSERT INTO survei_kategori (nama,deskripsi,urutan,is_active) VALUES (?,?,?,?)',
    [nama.trim(), deskripsi || null, parseInt(urutan) || 0, is_active ? 1 : 0]);
  flash(req, 'success', `Kategori "${nama}" berhasil ditambahkan.`);
  res.redirect('/admin/survei-kategori');
});

router.get('/survei-kategori/edit/:id', requireLogin, async (req, res) => {
  const [[row]] = await db.query('SELECT * FROM survei_kategori WHERE id=?', [req.params.id]);
  if (!row) return res.redirect('/admin/survei-kategori');
  res.render('admin/survei/kategori-form', { admin: req.session.adminNama, row, mode: 'edit', flash: getFlash(req) });
});

router.post('/survei-kategori/edit/:id', requireLogin, async (req, res) => {
  const { nama, deskripsi, urutan, is_active } = req.body;
  if (!nama) { flash(req, 'error', 'Nama kategori wajib diisi.'); return res.redirect(`/admin/survei-kategori/edit/${req.params.id}`); }
  await db.query('UPDATE survei_kategori SET nama=?,deskripsi=?,urutan=?,is_active=? WHERE id=?',
    [nama.trim(), deskripsi || null, parseInt(urutan) || 0, is_active ? 1 : 0, req.params.id]);
  flash(req, 'success', 'Kategori berhasil diperbarui.');
  res.redirect('/admin/survei-kategori');
});

router.post('/survei-kategori/hapus/:id', requireLogin, async (req, res) => {
  const [[{ jml }]] = await db.query('SELECT COUNT(*) AS jml FROM survei_pertanyaan WHERE kategori_id=?', [req.params.id]);
  if (jml > 0) { flash(req, 'error', 'Kategori tidak bisa dihapus karena masih digunakan oleh soal.'); return res.redirect('/admin/survei-kategori'); }
  await db.query('DELETE FROM survei_kategori WHERE id=?', [req.params.id]);
  flash(req, 'success', 'Kategori berhasil dihapus.');
  res.redirect('/admin/survei-kategori');
});

// ===================== SURVEI PEKERJA (KELOLA PERTANYAAN) =====================
router.get('/survei', requireLogin, async (req, res) => {
  const [pertanyaan] = await db.query(
    `SELECT sp.*, sk.nama AS kategori_nama, COUNT(spp.periode_id) AS jumlah_periode
     FROM survei_pertanyaan sp
     LEFT JOIN survei_kategori sk ON sk.id = sp.kategori_id
     LEFT JOIN survei_periode_pertanyaan spp ON spp.pertanyaan_id = sp.id
     GROUP BY sp.id ORDER BY sp.urutan`
  );
  const [periodeStats] = await db.query(
    `SELECT sp.id, sp.nama, sp.kategori, sp.is_active,
            sp.tanggal_mulai, sp.tanggal_selesai,
            COUNT(sh.id) AS jumlah_isi
     FROM survei_periode sp
     LEFT JOIN survei_hasil sh ON sh.periode_id = sp.id
     GROUP BY sp.id ORDER BY sp.tanggal_mulai DESC`
  ).catch(() => [[]]);
  res.render('admin/survei/index', { admin: req.session.adminNama, pertanyaan, periodeStats, flash: getFlash(req) });
});
router.get('/survei/tambah', requireLogin, async (req, res) => {
  const [kategoriList] = await db.query('SELECT * FROM survei_kategori WHERE is_active=1 ORDER BY urutan,nama');
  res.render('admin/survei/form', { admin: req.session.adminNama, row: null, kategoriList, flash: getFlash(req) });
});
router.post('/survei/tambah', requireLogin, async (req, res) => {
  const { pertanyaan, tipe, urutan, kategori_id } = req.body;
  const [ins] = await db.query('INSERT INTO survei_pertanyaan (pertanyaan,tipe,urutan,kategori_id) VALUES (?,?,?,?)',
    [pertanyaan, tipe || 'radio', urutan || 0, kategori_id || null]);
  // Simpan opsi jika tipe radio
  if ((tipe || 'radio') === 'radio') {
    const opsiArr = Array.isArray(req.body.opsi) ? req.body.opsi : [req.body.opsi].filter(Boolean);
    const nilaiArr = Array.isArray(req.body.nilai) ? req.body.nilai : [req.body.nilai].filter(Boolean);
    for (let i = 0; i < opsiArr.length; i++) {
      if (opsiArr[i]) await db.query('INSERT INTO survei_opsi (pertanyaan_id,teks,nilai,urutan) VALUES (?,?,?,?)',
        [ins.insertId, opsiArr[i], nilaiArr[i] || 0, i + 1]);
    }
  }
  flash(req, 'success', 'Pertanyaan survei berhasil ditambahkan');
  res.redirect('/admin/survei');
});
router.get('/survei/detail/:id', requireLogin, async (req, res) => {
  const [[row]] = await db.query('SELECT * FROM survei_pertanyaan WHERE id=?', [req.params.id]);
  if (!row) return res.redirect('/admin/survei');
  const [opsi] = await db.query('SELECT * FROM survei_opsi WHERE pertanyaan_id=? ORDER BY urutan', [req.params.id]);
  const [periode] = await db.query(
    `SELECT sp.nama FROM survei_periode sp
     JOIN survei_periode_pertanyaan spp ON spp.periode_id = sp.id
     WHERE spp.pertanyaan_id=? ORDER BY sp.tanggal_mulai DESC`,
    [req.params.id]
  );
  res.render('admin/survei/soal-detail', { admin: req.session.adminNama, row, opsi, periode, flash: getFlash(req) });
});
router.get('/survei/edit/:id', requireLogin, async (req, res) => {
  const [[row]] = await db.query('SELECT * FROM survei_pertanyaan WHERE id=?', [req.params.id]);
  if (!row) return res.redirect('/admin/survei');
  const [[{ jml }]] = await db.query('SELECT COUNT(*) AS jml FROM survei_periode_pertanyaan WHERE pertanyaan_id=?', [req.params.id]);
  if (jml > 0) {
    flash(req, 'error', 'Pertanyaan tidak dapat diedit karena sudah digunakan oleh periode survei.');
    return res.redirect('/admin/survei');
  }
  const [opsi] = await db.query('SELECT * FROM survei_opsi WHERE pertanyaan_id=? ORDER BY urutan', [req.params.id]);
  const [kategoriList] = await db.query('SELECT * FROM survei_kategori WHERE is_active=1 ORDER BY urutan,nama');
  res.render('admin/survei/form', { admin: req.session.adminNama, row, opsi, kategoriList, flash: getFlash(req) });
});
router.post('/survei/edit/:id', requireLogin, async (req, res) => {
  const [[{ jml }]] = await db.query('SELECT COUNT(*) AS jml FROM survei_periode_pertanyaan WHERE pertanyaan_id=?', [req.params.id]);
  if (jml > 0) {
    flash(req, 'error', 'Pertanyaan tidak dapat diedit karena sudah digunakan oleh periode survei.');
    return res.redirect('/admin/survei');
  }
  const { pertanyaan, tipe, urutan, is_active, kategori_id } = req.body;
  await db.query('UPDATE survei_pertanyaan SET pertanyaan=?,tipe=?,urutan=?,is_active=?,kategori_id=? WHERE id=?',
    [pertanyaan, tipe, urutan || 0, is_active ? 1 : 0, kategori_id || null, req.params.id]);
  await db.query('DELETE FROM survei_opsi WHERE pertanyaan_id=?', [req.params.id]);
  if (tipe === 'radio') {
    const opsiArr = Array.isArray(req.body.opsi) ? req.body.opsi : [req.body.opsi].filter(Boolean);
    const nilaiArr = Array.isArray(req.body.nilai) ? req.body.nilai : [req.body.nilai].filter(Boolean);
    for (let i = 0; i < opsiArr.length; i++) {
      if (opsiArr[i]) await db.query('INSERT INTO survei_opsi (pertanyaan_id,teks,nilai,urutan) VALUES (?,?,?,?)',
        [req.params.id, opsiArr[i], nilaiArr[i] || 0, i + 1]);
    }
  }
  flash(req, 'success', 'Pertanyaan berhasil diperbarui');
  res.redirect('/admin/survei');
});
router.post('/survei/hapus/:id', requireLogin, async (req, res) => {
  const [[{ jml }]] = await db.query('SELECT COUNT(*) AS jml FROM survei_periode_pertanyaan WHERE pertanyaan_id=?', [req.params.id]);
  if (jml > 0) {
    flash(req, 'error', 'Pertanyaan tidak dapat dihapus karena sudah digunakan oleh periode survei.');
    return res.redirect('/admin/survei');
  }
  await db.query('DELETE FROM survei_pertanyaan WHERE id=?', [req.params.id]);
  flash(req, 'success', 'Pertanyaan berhasil dihapus');
  res.redirect('/admin/survei');
});

// ===================== PERIODE SURVEI =====================
router.get('/survei-periode', requireLogin, async (req, res) => {
  const [rows] = await db.query(
    `SELECT sp.*, COUNT(sh.id) AS jumlah_pengisian
     FROM survei_periode sp
     LEFT JOIN survei_hasil sh ON sh.periode_id = sp.id
     GROUP BY sp.id ORDER BY sp.tanggal_mulai DESC`
  );
  res.render('admin/survei/periode-index', { admin: req.session.adminNama, rows, flash: getFlash(req) });
});
router.get('/survei-periode/:id/detail', requireLogin, async (req, res) => {
  const [[periode]] = await db.query('SELECT * FROM survei_periode WHERE id=?', [req.params.id]);
  if (!periode) return res.redirect('/admin/survei-periode');
  const [pertanyaan] = await db.query(
    `SELECT sp.*, sk.nama AS kategori_nama
     FROM survei_pertanyaan sp
     JOIN survei_periode_pertanyaan spp ON spp.pertanyaan_id = sp.id
     LEFT JOIN survei_kategori sk ON sk.id = sp.kategori_id
     WHERE spp.periode_id=? ORDER BY spp.urutan`,
    [req.params.id]
  );
  const [[{ jumlahPengisian }]] = await db.query(
    'SELECT COUNT(*) AS jumlahPengisian FROM survei_hasil WHERE periode_id=?', [req.params.id]
  );
  res.render('admin/survei/periode-detail', { admin: req.session.adminNama, periode, pertanyaan, jumlahPengisian, flash: getFlash(req) });
});
router.get('/survei-periode/tambah', requireLogin, async (req, res) => {
  const [bankSoal] = await db.query(`SELECT sp.*, sk.nama AS kategori_nama FROM survei_pertanyaan sp LEFT JOIN survei_kategori sk ON sk.id=sp.kategori_id WHERE sp.is_active=1 ORDER BY sp.urutan`);
  res.render('admin/survei/periode-form', { admin: req.session.adminNama, row: null, mode: 'tambah', bankSoal, selectedIds: [], flash: getFlash(req) });
});
router.post('/survei-periode/tambah', requireLogin, async (req, res) => {
  const { nama, deskripsi, kategori, tanggal_mulai, tanggal_selesai, nilai_pembagi, pertanyaan_ids } = req.body;
  const [ins] = await db.query('INSERT INTO survei_periode (nama,deskripsi,kategori,tanggal_mulai,tanggal_selesai,nilai_pembagi) VALUES (?,?,?,?,?,?)',
    [nama, deskripsi, kategori, tanggal_mulai, tanggal_selesai, parseFloat(nilai_pembagi)||100]);
  const ids = Array.isArray(pertanyaan_ids) ? pertanyaan_ids : pertanyaan_ids ? [pertanyaan_ids] : [];
  for (let i = 0; i < ids.length; i++) {
    await db.query('INSERT INTO survei_periode_pertanyaan (periode_id,pertanyaan_id,urutan) VALUES (?,?,?)', [ins.insertId, ids[i], i + 1]);
  }
  flash(req, 'success', 'Periode survei berhasil ditambahkan');
  res.redirect('/admin/survei-periode');
});
router.get('/survei-periode/edit/:id', requireLogin, async (req, res) => {
  const [[row]] = await db.query('SELECT * FROM survei_periode WHERE id=?', [req.params.id]);
  if (!row) return res.redirect('/admin/survei-periode');
  const [[{ jml }]] = await db.query('SELECT COUNT(*) AS jml FROM survei_hasil WHERE periode_id=?', [req.params.id]);
  if (jml > 0) {
    flash(req, 'error', 'Periode tidak dapat diedit karena sudah ada pengisian dari pekerja.');
    return res.redirect('/admin/survei-periode');
  }
  const [bankSoal] = await db.query(`SELECT sp.*, sk.nama AS kategori_nama FROM survei_pertanyaan sp LEFT JOIN survei_kategori sk ON sk.id=sp.kategori_id WHERE sp.is_active=1 ORDER BY sp.urutan`);
  const [selected] = await db.query('SELECT pertanyaan_id FROM survei_periode_pertanyaan WHERE periode_id=? ORDER BY urutan', [req.params.id]);
  const selectedIds = selected.map(s => String(s.pertanyaan_id));
  res.render('admin/survei/periode-form', { admin: req.session.adminNama, row, mode: 'edit', bankSoal, selectedIds, flash: getFlash(req) });
});
router.post('/survei-periode/edit/:id', requireLogin, async (req, res) => {
  const [[{ jml }]] = await db.query('SELECT COUNT(*) AS jml FROM survei_hasil WHERE periode_id=?', [req.params.id]);
  if (jml > 0) {
    flash(req, 'error', 'Periode tidak dapat diedit karena sudah ada pengisian dari pekerja.');
    return res.redirect('/admin/survei-periode');
  }
  const { nama, deskripsi, kategori, tanggal_mulai, tanggal_selesai, is_active, nilai_pembagi, pertanyaan_ids } = req.body;
  await db.query('UPDATE survei_periode SET nama=?,deskripsi=?,kategori=?,tanggal_mulai=?,tanggal_selesai=?,is_active=?,nilai_pembagi=? WHERE id=?',
    [nama, deskripsi, kategori, tanggal_mulai, tanggal_selesai, is_active ? 1 : 0, parseFloat(nilai_pembagi)||100, req.params.id]);
  await db.query('DELETE FROM survei_periode_pertanyaan WHERE periode_id=?', [req.params.id]);
  const ids = Array.isArray(pertanyaan_ids) ? pertanyaan_ids : pertanyaan_ids ? [pertanyaan_ids] : [];
  for (let i = 0; i < ids.length; i++) {
    await db.query('INSERT INTO survei_periode_pertanyaan (periode_id,pertanyaan_id,urutan) VALUES (?,?,?)', [req.params.id, ids[i], i + 1]);
  }
  flash(req, 'success', 'Periode berhasil diperbarui');
  res.redirect('/admin/survei-periode');
});
router.post('/survei-periode/hapus/:id', requireLogin, async (req, res) => {
  const [[{ jml }]] = await db.query('SELECT COUNT(*) AS jml FROM survei_hasil WHERE periode_id=?', [req.params.id]);
  if (jml > 0) {
    flash(req, 'error', 'Periode tidak dapat dihapus karena sudah ada pengisian dari pekerja.');
    return res.redirect('/admin/survei-periode');
  }
  await db.query('DELETE FROM survei_periode WHERE id=?', [req.params.id]);
  flash(req, 'success', 'Periode berhasil dihapus');
  res.redirect('/admin/survei-periode');
});

router.get('/survei-periode/:id/hasil', requireLogin, async (req, res) => {
  const [[periode]] = await db.query('SELECT * FROM survei_periode WHERE id=?', [req.params.id]);
  if (!periode) return res.redirect('/admin/survei-periode');

  // Daftar responden
  const [responden] = await db.query(
    `SELECT sh.id, sh.created_at, sh.total_skor, pu.nama, pu.email, pp.bagian, pp.jabatan, pp.nomor_pekerja, pp.nama_perusahaan
     FROM survei_hasil sh
     JOIN pekerja_users pu ON pu.id = sh.user_id
     LEFT JOIN pekerja_profil pp ON pp.user_id = sh.user_id
     WHERE sh.periode_id=? ORDER BY sh.created_at DESC`,
    [req.params.id]
  );

  // Pertanyaan yang dipakai di periode ini + kategori
  const [pertanyaan] = await db.query(
    `SELECT sp.*, sk.nama AS kategori_nama
     FROM survei_pertanyaan sp
     JOIN survei_periode_pertanyaan spp ON spp.pertanyaan_id = sp.id
     LEFT JOIN survei_kategori sk ON sk.id = sp.kategori_id
     WHERE spp.periode_id=? ORDER BY spp.urutan`,
    [req.params.id]
  );

  // Opsi setiap pertanyaan (terurut)
  const pIds = pertanyaan.map(p => p.id);
  const opsiMap = {};
  if (pIds.length) {
    const [opsiRows] = await db.query(
      `SELECT * FROM survei_opsi WHERE pertanyaan_id IN (${pIds.map(()=>'?').join(',')}) ORDER BY urutan`,
      pIds
    );
    for (const o of opsiRows) {
      if (!opsiMap[o.pertanyaan_id]) opsiMap[o.pertanyaan_id] = [];
      opsiMap[o.pertanyaan_id].push(o);
    }
  }

  // Semua jawaban untuk periode ini
  const [jawaban] = await db.query(
    `SELECT j.pertanyaan_id, j.jawaban
     FROM survei_jawaban j
     JOIN survei_hasil sh ON sh.id = j.hasil_id
     WHERE sh.periode_id=?`,
    [req.params.id]
  );

  // Rekapitulasi per pertanyaan — ikuti urutan opsi
  const rekap = {};
  for (const p of pertanyaan) {
    const opsiTerurut = opsiMap[p.id] || [];
    const jawabanInit = {};
    for (const o of opsiTerurut) jawabanInit[o.teks] = 0; // inisialisasi 0 sesuai urutan opsi
    rekap[p.id] = {
      pertanyaan: p.pertanyaan, tipe: p.tipe,
      kategori_nama: p.kategori_nama || null,
      opsi: opsiTerurut,
      jawaban: jawabanInit
    };
  }
  for (const j of jawaban) {
    if (!rekap[j.pertanyaan_id]) continue;
    const val = j.jawaban || '(kosong)';
    if (rekap[j.pertanyaan_id].jawaban[val] !== undefined) {
      rekap[j.pertanyaan_id].jawaban[val]++;
    } else {
      rekap[j.pertanyaan_id].jawaban[val] = 1;
    }
  }

  // Distribusi bagian responden
  const bagianMap = {};
  for (const r of responden) {
    const b = r.bagian || 'Tidak diketahui';
    bagianMap[b] = (bagianMap[b] || 0) + 1;
  }

  res.render('admin/survei/periode-hasil', {
    admin: req.session.adminNama, periode, responden, pertanyaan,
    rekap: Object.values(rekap), bagianMap, flash: getFlash(req)
  });
});

// ===================== EXPORT EXCEL HASIL SURVEI =====================
router.get('/survei-periode/:id/export', requireLogin, async (req, res) => {
  const [[periode]] = await db.query('SELECT * FROM survei_periode WHERE id=?', [req.params.id]);
  if (!periode) return res.redirect('/admin/survei-periode');

  const [responden] = await db.query(
    `SELECT sh.id AS hasil_id, sh.created_at, sh.total_skor, pu.nama, pu.email, pp.bagian, pp.jabatan, pp.nomor_pekerja, pp.nama_perusahaan
     FROM survei_hasil sh
     JOIN pekerja_users pu ON pu.id = sh.user_id
     LEFT JOIN pekerja_profil pp ON pp.user_id = sh.user_id
     WHERE sh.periode_id=? ORDER BY sh.created_at ASC`,
    [req.params.id]
  );

  const [pertanyaan] = await db.query(
    `SELECT sp.* FROM survei_pertanyaan sp
     JOIN survei_periode_pertanyaan spp ON spp.pertanyaan_id = sp.id
     WHERE spp.periode_id=? ORDER BY spp.urutan`,
    [req.params.id]
  );

  const [semuaJawaban] = await db.query(
    `SELECT j.hasil_id, j.pertanyaan_id, j.jawaban
     FROM survei_jawaban j
     JOIN survei_hasil sh ON sh.id = j.hasil_id
     WHERE sh.periode_id=?`,
    [req.params.id]
  );

  // Map: hasil_id -> pertanyaan_id -> jawaban
  const jawabanMap = {};
  for (const j of semuaJawaban) {
    if (!jawabanMap[j.hasil_id]) jawabanMap[j.hasil_id] = {};
    jawabanMap[j.hasil_id][j.pertanyaan_id] = j.jawaban;
  }

  const wb = XLSX.utils.book_new();

  // ---- Sheet 1: Daftar Responden + Jawaban ----
  const nilaiPembagi = parseFloat(periode.nilai_pembagi) || 100;
  const headers = [
    'No', 'No. Pekerja', 'Nama', 'Email', 'Bagian', 'Jabatan', 'Perusahaan', 'Waktu Isi',
    'Total Skor', `Persentase (/ ${nilaiPembagi})`, 'Kategori Kepatuhan',
    ...pertanyaan.map((p, i) => `P${i+1}: ${p.pertanyaan}`)
  ];

  const rows = responden.map((r, i) => {
    const jwb    = jawabanMap[r.hasil_id] || {};
    const skor   = r.total_skor != null ? parseFloat(r.total_skor) : null;
    const persen = skor !== null ? parseFloat((skor / nilaiPembagi * 100).toFixed(1)) : null;
    const katKepatuhan = persen === null ? '-' : persen >= 80 ? 'Tinggi (≥80%)' : persen >= 60 ? 'Sedang (60–79%)' : 'Rendah (<60%)';
    return [
      i + 1,
      r.nomor_pekerja || '-',
      r.nama || '-',
      r.email,
      r.bagian || '-',
      r.jabatan || '-',
      r.nama_perusahaan || '-',
      new Date(r.created_at).toLocaleString('id-ID'),
      skor !== null ? skor : '-',
      persen !== null ? persen : '-',
      katKepatuhan,
      ...pertanyaan.map(p => jwb[p.id] || '-')
    ];
  });

  const ws1 = XLSX.utils.aoa_to_sheet([headers, ...rows]);
  ws1['!cols'] = headers.map((h, i) => ({
    wch: i < 8 ? Math.max(h.length, 14) : i < 11 ? Math.max(h.length, 18) : Math.min(Math.max(h.length, 12), 40)
  }));
  XLSX.utils.book_append_sheet(wb, ws1, 'Responden & Jawaban');

  // ---- Sheet 2: Rekapitulasi ----
  const rekapHeader = ['No', 'Pertanyaan', 'Tipe', 'Jawaban', 'Jumlah', 'Persentase (%)'];
  const rekapRows = [];
  let no = 1;
  for (const p of pertanyaan) {
    const tally = {};
    for (const j of semuaJawaban) {
      if (j.pertanyaan_id !== p.id) continue;
      const v = j.jawaban || '(kosong)';
      tally[v] = (tally[v] || 0) + 1;
    }
    const total = Object.values(tally).reduce((a, b) => a + b, 0);
    const entries = Object.entries(tally).sort((a, b) => b[1] - a[1]);
    if (entries.length === 0) {
      rekapRows.push([no++, p.pertanyaan, p.tipe, '(belum ada jawaban)', 0, '0%']);
    } else {
      entries.forEach(([jawaban, jumlah], ei) => {
        rekapRows.push([ei === 0 ? no++ : '', ei === 0 ? p.pertanyaan : '', ei === 0 ? p.tipe : '', jawaban, jumlah, total > 0 ? (jumlah/total*100).toFixed(1)+'%' : '0%']);
      });
    }
  }
  const ws2 = XLSX.utils.aoa_to_sheet([rekapHeader, ...rekapRows]);
  ws2['!cols'] = [{ wch: 5 }, { wch: 45 }, { wch: 14 }, { wch: 30 }, { wch: 10 }, { wch: 16 }];
  XLSX.utils.book_append_sheet(wb, ws2, 'Rekapitulasi');

  const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
  const filename = `HasilSurvei_${periode.nama.replace(/[^a-zA-Z0-9]/g, '_')}_${new Date().toISOString().slice(0,10)}.xlsx`;
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.send(buf);
});

// ===================== HASIL SURVEI =====================
router.get('/survei-hasil', requireLogin, async (req, res) => {
  const periodeId = req.query.periode || '';
  const [periode] = await db.query('SELECT * FROM survei_periode ORDER BY tanggal_mulai DESC');
  let query = `SELECT sh.id, sh.created_at, pu.nama, pu.email, pp.bagian, pp.nomor_pekerja,
               sp.nama AS periode_nama, sp.kategori AS periode_kategori
               FROM survei_hasil sh
               JOIN pekerja_users pu ON pu.id = sh.user_id
               LEFT JOIN pekerja_profil pp ON pp.user_id = sh.user_id
               LEFT JOIN survei_periode sp ON sp.id = sh.periode_id`;
  const params = [];
  if (periodeId) { query += ' WHERE sh.periode_id=?'; params.push(periodeId); }
  query += ' ORDER BY sh.created_at DESC';
  const [hasil] = await db.query(query, params);
  const [[{ total_pekerja }]] = await db.query('SELECT COUNT(*) as total_pekerja FROM pekerja_users');
  res.render('admin/survei/hasil', { admin: req.session.adminNama, hasil, total_pekerja, periode, periodeId, flash: getFlash(req) });
});
router.get('/survei-hasil/:id', requireLogin, async (req, res) => {
  const [[info]] = await db.query(
    `SELECT sh.id, sh.created_at, sh.total_skor, pu.nama, pu.email, pu.foto,
            pp.bagian, pp.jabatan, pp.nomor_pekerja, pp.nama_perusahaan,
            sp.nama AS periode_nama, sp.kategori AS periode_kategori, sp.nilai_pembagi
     FROM survei_hasil sh
     JOIN pekerja_users pu ON pu.id = sh.user_id
     LEFT JOIN pekerja_profil pp ON pp.user_id = sh.user_id
     LEFT JOIN survei_periode sp ON sp.id = sh.periode_id
     WHERE sh.id=?`, [req.params.id]
  );
  if (!info) return res.redirect('/admin/survei-hasil');
  // Ambil jawaban sesuai urutan pertanyaan di periode (bukan urutan global)
  const [jawaban] = await db.query(
    `SELECT j.jawaban, p.pertanyaan, p.tipe,
            (SELECT o.nilai FROM survei_opsi o WHERE o.pertanyaan_id=p.id AND o.teks=j.jawaban LIMIT 1) AS nilai_jawaban,
            (SELECT MAX(o.nilai) FROM survei_opsi o WHERE o.pertanyaan_id=p.id) AS nilai_maks
     FROM survei_jawaban j
     JOIN survei_pertanyaan p ON p.id = j.pertanyaan_id
     JOIN survei_hasil sh ON sh.id = j.hasil_id
     LEFT JOIN survei_periode_pertanyaan spp ON spp.pertanyaan_id=p.id AND spp.periode_id=sh.periode_id
     WHERE j.hasil_id=? ORDER BY COALESCE(spp.urutan, p.urutan)`, [req.params.id]
  );
  res.render('admin/survei/detail', { admin: req.session.adminNama, info, jawaban, flash: getFlash(req) });
});

// ===================== EDUKASI VIDEO =====================
router.get('/edukasi', requireLogin, async (req, res) => {
  const [rows] = await db.query('SELECT * FROM edukasi_video ORDER BY urutan, created_at DESC');
  res.render('admin/edukasi/index', { admin: req.session.adminNama, rows, flash: getFlash(req) });
});
router.get('/edukasi/tambah', requireLogin, (req, res) => {
  res.render('admin/edukasi/form', { admin: req.session.adminNama, row: null, flash: getFlash(req) });
});
router.post('/edukasi/tambah', requireLogin, async (req, res) => {
  const { judul, youtube_id, kategori, urutan, deskripsi } = req.body;
  if (!youtube_id) { flash(req, 'error', 'Link YouTube tidak valid.'); return res.redirect('/admin/edukasi/tambah'); }
  await db.query('INSERT INTO edukasi_video (judul,youtube_id,kategori,urutan,deskripsi) VALUES (?,?,?,?,?)',
    [judul, youtube_id, kategori || 'Umum', urutan || 0, deskripsi || '']);
  flash(req, 'success', 'Video edukasi berhasil ditambahkan.');
  res.redirect('/admin/edukasi');
});
router.get('/edukasi/edit/:id', requireLogin, async (req, res) => {
  const [[row]] = await db.query('SELECT * FROM edukasi_video WHERE id=?', [req.params.id]);
  if (!row) return res.redirect('/admin/edukasi');
  res.render('admin/edukasi/form', { admin: req.session.adminNama, row, flash: getFlash(req) });
});
router.post('/edukasi/edit/:id', requireLogin, async (req, res) => {
  const { judul, youtube_id, kategori, urutan, deskripsi, is_active } = req.body;
  if (!youtube_id) { flash(req, 'error', 'Link YouTube tidak valid.'); return res.redirect(`/admin/edukasi/edit/${req.params.id}`); }
  await db.query('UPDATE edukasi_video SET judul=?,youtube_id=?,kategori=?,urutan=?,deskripsi=?,is_active=? WHERE id=?',
    [judul, youtube_id, kategori || 'Umum', urutan || 0, deskripsi || '', is_active ? 1 : 0, req.params.id]);
  flash(req, 'success', 'Video edukasi berhasil diperbarui.');
  res.redirect('/admin/edukasi');
});
router.post('/edukasi/hapus/:id', requireLogin, async (req, res) => {
  await db.query('DELETE FROM edukasi_video WHERE id=?', [req.params.id]);
  flash(req, 'success', 'Video berhasil dihapus.');
  res.redirect('/admin/edukasi');
});

// ===================== GANTI PASSWORD =====================
router.get('/profil', requireLogin, (req, res) => {
  res.render('admin/profil', { admin: req.session.adminNama, flash: getFlash(req) });
});
router.post('/profil', requireLogin, async (req, res) => {
  const { password_lama, password_baru, password_konfirmasi } = req.body;
  if (password_baru !== password_konfirmasi) {
    flash(req, 'error', 'Password baru tidak cocok');
    return res.redirect('/admin/profil');
  }
  const [[user]] = await db.query('SELECT * FROM admin_users WHERE id=?', [req.session.adminId]);
  if (!bcrypt.compareSync(password_lama, user.password_hash)) {
    flash(req, 'error', 'Password lama tidak benar');
    return res.redirect('/admin/profil');
  }
  const newHash = bcrypt.hashSync(password_baru, 10);
  await db.query('UPDATE admin_users SET password_hash=? WHERE id=?', [newHash, req.session.adminId]);
  flash(req, 'success', 'Password berhasil diubah');
  res.redirect('/admin/profil');
});

// ===================== INFORMASI =====================
function slugify(str) {
  return str.toLowerCase()
    .replace(/[àáâã]/g,'a').replace(/[èéê]/g,'e').replace(/[ìíî]/g,'i')
    .replace(/[òóô]/g,'o').replace(/[ùúû]/g,'u')
    .replace(/[^a-z0-9\s-]/g,'').trim().replace(/\s+/g,'-').replace(/-+/g,'-');
}

// Upload gambar inline (untuk Quill editor)
const inlineImgUpload = multer({
  storage: informasiStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    cb(null, ['.jpg','.jpeg','.png','.webp','.gif'].includes(path.extname(file.originalname).toLowerCase()));
  }
}).single('gambar');

router.post('/informasi/upload-gambar', requireLogin, (req, res) => {
  inlineImgUpload(req, res, (err) => {
    if (err || !req.file) return res.json({ error: err?.message || 'Tidak ada file' });
    res.json({ url: '/uploads/informasi/' + req.file.filename });
  });
});

router.get('/informasi', requireLogin, async (req, res) => {
  const [rows] = await db.query('SELECT * FROM informasi ORDER BY urutan,created_at DESC');
  res.render('admin/informasi/index', { admin: req.session.adminNama, rows, flash: getFlash(req) });
});

router.get('/informasi/tambah', requireLogin, (req, res) => {
  res.render('admin/informasi/form', { admin: req.session.adminNama, row: null, flash: getFlash(req) });
});

router.post('/informasi/tambah', requireLogin, (req, res, next) => {
  informasiUpload(req, res, async (err) => {
    if (err) { flash(req,'error','Upload gagal: ' + err.message); return res.redirect('/admin/informasi/tambah'); }
    const { judul, slug, ringkasan, konten, kategori, urutan, is_published } = req.body;
    const finalSlug = (slug || slugify(judul)).replace(/\s+/g,'-');
    const gambar = req.files?.gambar?.[0]?.filename || null;
    const file_pdf = req.files?.file_pdf?.[0]?.filename || null;
    try {
      await db.query(
        'INSERT INTO informasi (judul,slug,ringkasan,konten,gambar,file_pdf,kategori,is_published,urutan) VALUES (?,?,?,?,?,?,?,?,?)',
        [judul, finalSlug, ringkasan||null, konten||null, gambar, file_pdf, kategori||'Umum', is_published?1:0, parseInt(urutan)||0]
      );
      flash(req,'success','Informasi berhasil ditambahkan');
      res.redirect('/admin/informasi');
    } catch(e) {
      flash(req,'error','Gagal simpan: ' + (e.code==='ER_DUP_ENTRY'?'Slug sudah digunakan':e.message));
      res.redirect('/admin/informasi/tambah');
    }
  });
});

router.get('/informasi/edit/:id', requireLogin, async (req, res) => {
  const [[row]] = await db.query('SELECT * FROM informasi WHERE id=?', [req.params.id]);
  if (!row) return res.redirect('/admin/informasi');
  res.render('admin/informasi/form', { admin: req.session.adminNama, row, flash: getFlash(req) });
});

router.post('/informasi/edit/:id', requireLogin, (req, res) => {
  informasiUpload(req, res, async (err) => {
    if (err) { flash(req,'error','Upload gagal: ' + err.message); return res.redirect('/admin/informasi/edit/'+req.params.id); }
    const { judul, slug, ringkasan, konten, kategori, urutan, is_published, hapus_gambar, hapus_pdf } = req.body;
    const [[old]] = await db.query('SELECT gambar,file_pdf FROM informasi WHERE id=?', [req.params.id]);
    const uploadsDir = path.join(__dirname,'../public/uploads/informasi');

    let gambar = old?.gambar || null;
    if (hapus_gambar && gambar) { try { fs.unlinkSync(path.join(uploadsDir,gambar)); } catch{} gambar = null; }
    if (req.files?.gambar?.[0]) {
      if (gambar) { try { fs.unlinkSync(path.join(uploadsDir,gambar)); } catch{} }
      gambar = req.files.gambar[0].filename;
    }

    let file_pdf = old?.file_pdf || null;
    if (hapus_pdf && file_pdf) { try { fs.unlinkSync(path.join(uploadsDir,file_pdf)); } catch{} file_pdf = null; }
    if (req.files?.file_pdf?.[0]) {
      if (file_pdf) { try { fs.unlinkSync(path.join(uploadsDir,file_pdf)); } catch{} }
      file_pdf = req.files.file_pdf[0].filename;
    }

    const finalSlug = (slug || slugify(judul)).replace(/\s+/g,'-');
    try {
      await db.query(
        'UPDATE informasi SET judul=?,slug=?,ringkasan=?,konten=?,gambar=?,file_pdf=?,kategori=?,is_published=?,urutan=? WHERE id=?',
        [judul, finalSlug, ringkasan||null, konten||null, gambar, file_pdf, kategori||'Umum', is_published?1:0, parseInt(urutan)||0, req.params.id]
      );
      flash(req,'success','Informasi berhasil diperbarui');
      res.redirect('/admin/informasi');
    } catch(e) {
      flash(req,'error','Gagal simpan: ' + (e.code==='ER_DUP_ENTRY'?'Slug sudah digunakan':e.message));
      res.redirect('/admin/informasi/edit/'+req.params.id);
    }
  });
});

router.post('/informasi/hapus/:id', requireLogin, async (req, res) => {
  const [[row]] = await db.query('SELECT gambar,file_pdf FROM informasi WHERE id=?', [req.params.id]);
  if (row) {
    const dir = path.join(__dirname,'../public/uploads/informasi');
    if (row.gambar) try { fs.unlinkSync(path.join(dir,row.gambar)); } catch{}
    if (row.file_pdf) try { fs.unlinkSync(path.join(dir,row.file_pdf)); } catch{}
  }
  await db.query('DELETE FROM informasi WHERE id=?', [req.params.id]);
  flash(req,'success','Informasi berhasil dihapus');
  res.redirect('/admin/informasi');
});

module.exports = router;

