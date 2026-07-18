const express = require('express');
const router  = express.Router();
const db      = require('../config/db');
const oauth   = require('../config/google-oauth');
const { requirePekerja, requireProfilLengkap } = require('../middleware/authPekerja');

function flash(req, type, msg) { req.session.flash = { type, msg }; }
function getFlash(req) { const f = req.session.flash; delete req.session.flash; return f; }

// ─── LOGIN PAGE ───────────────────────────────────────────
router.get('/login', (req, res) => {
  if (req.session.pekerjaId) return res.redirect('/pekerja/dashboard');
  res.render('pekerja/login', { flash: getFlash(req) });
});

// ─── REDIRECT KE GOOGLE ──────────────────────────────────
router.get('/auth/google', (req, res) => {
  res.redirect(oauth.getAuthUrl());
});

// ─── CALLBACK DARI GOOGLE ────────────────────────────────
router.get('/auth/google/callback', async (req, res) => {
  const { code, error } = req.query;
  if (error || !code) {
    flash(req, 'error', 'Login Google dibatalkan.');
    return res.redirect('/pekerja/login');
  }
  try {
    const token    = await oauth.exchangeCode(code);
    const gUser    = await oauth.getUserInfo(token.access_token);

    // Cari atau buat akun pekerja
    let [[existing]] = await db.query('SELECT * FROM pekerja_users WHERE google_id=?', [gUser.id]);
    if (!existing) {
      const [ins] = await db.query(
        'INSERT INTO pekerja_users (google_id,email,nama,foto) VALUES (?,?,?,?)',
        [gUser.id, gUser.email, gUser.name, gUser.picture]
      );
      existing = { id: ins.insertId, nama: gUser.name, email: gUser.email, foto: gUser.picture };
      // Buat baris profil kosong
      await db.query('INSERT INTO pekerja_profil (user_id) VALUES (?)', [existing.id]);
    }

    const [[profil]] = await db.query('SELECT * FROM pekerja_profil WHERE user_id=?', [existing.id]);

    req.session.pekerjaId     = existing.id;
    req.session.pekerjaNama   = existing.nama;
    req.session.pekerjaEmail  = existing.email;
    req.session.pekerjaFoto   = existing.foto;
    req.session.profilLengkap = profil && profil.is_complete ? true : false;

    if (!req.session.profilLengkap) {
      flash(req, 'info', 'Selamat datang! Silakan lengkapi data diri Anda sebelum mengisi survei.');
      return res.redirect('/pekerja/profil');
    }
    res.redirect('/pekerja/dashboard');
  } catch (e) {
    const detail = e.response?.data || e.message;
    console.error('OAuth error detail:', JSON.stringify(detail));
    flash(req, 'error', 'Terjadi kesalahan saat login Google. Coba lagi.');
    res.redirect('/pekerja/login');
  }
});

// ─── LOGOUT ──────────────────────────────────────────────
router.get('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/pekerja/login'));
});

// ─── DASHBOARD ───────────────────────────────────────────
router.get('/dashboard', requirePekerja, async (req, res) => {
  const [[profil]] = await db.query('SELECT * FROM pekerja_profil WHERE user_id=?', [req.session.pekerjaId]);
  const [[{ total }]] = await db.query('SELECT COUNT(*) as total FROM survei_hasil WHERE user_id=?', [req.session.pekerjaId]);
  const [riwayat] = await db.query(
    `SELECT sh.*, sp.nama AS periode_nama, sp.kategori AS periode_kategori
     FROM survei_hasil sh
     LEFT JOIN survei_periode sp ON sp.id = sh.periode_id
     WHERE sh.user_id=? ORDER BY sh.created_at DESC LIMIT 3`,
    [req.session.pekerjaId]
  );
  res.render('pekerja/dashboard', {
    flash: getFlash(req), profil, totalSurvei: total, riwayat,
    nama: req.session.pekerjaNama, foto: req.session.pekerjaFoto,
    profilLengkap: req.session.profilLengkap,
  });
});

// ─── PROFIL ──────────────────────────────────────────────
router.get('/profil', requirePekerja, async (req, res) => {
  const [[profil]] = await db.query('SELECT * FROM pekerja_profil WHERE user_id=?', [req.session.pekerjaId]);
  res.render('pekerja/profil', {
    flash: getFlash(req), profil: profil || {},
    nama: req.session.pekerjaNama, email: req.session.pekerjaEmail, foto: req.session.pekerjaFoto,
  });
});

router.post('/profil', requirePekerja, async (req, res) => {
  const { nama, nama_perusahaan, bagian, jabatan, lama_kerja, telepon } = req.body;

  // Validasi field wajib
  if (!bagian || !jabatan) {
    flash(req, 'error', 'Bagian dan jabatan wajib diisi.');
    return res.redirect('/pekerja/profil');
  }

  // Update nama di users
  if (nama) {
    await db.query('UPDATE pekerja_users SET nama=? WHERE id=?', [nama.trim(), req.session.pekerjaId]);
    req.session.pekerjaNama = nama.trim();
  }

  // Generate nomor pekerja otomatis jika belum ada
  const [[existing]] = await db.query('SELECT nomor_pekerja FROM pekerja_profil WHERE user_id=?', [req.session.pekerjaId]);
  if (!existing || !existing.nomor_pekerja) {
    const nomor = 'PKR-' + String(req.session.pekerjaId).padStart(4, '0');
    await db.query(
      `UPDATE pekerja_profil SET nomor_pekerja=?,nama_perusahaan=?,bagian=?,jabatan=?,lama_kerja=?,telepon=?,is_complete=1 WHERE user_id=?`,
      [nomor, nama_perusahaan || '', bagian, jabatan, lama_kerja || '', telepon || '', req.session.pekerjaId]
    );
  } else {
    await db.query(
      `UPDATE pekerja_profil SET nama_perusahaan=?,bagian=?,jabatan=?,lama_kerja=?,telepon=?,is_complete=1 WHERE user_id=?`,
      [nama_perusahaan || '', bagian, jabatan, lama_kerja || '', telepon || '', req.session.pekerjaId]
    );
  }

  req.session.profilLengkap = true;
  flash(req, 'success', 'Data diri berhasil disimpan.');
  res.redirect('/pekerja/dashboard');
});

// ─── SURVEI: DAFTAR PERIODE ──────────────────────────────
router.get('/survei', requireProfilLengkap, async (req, res) => {
  const today = new Date().toISOString().slice(0, 10);
  // Periode aktif & belum lewat tanggal selesai
  const [periode] = await db.query(
    `SELECT p.*,
       (SELECT sh.id FROM survei_hasil sh WHERE sh.user_id=? AND sh.periode_id=p.id LIMIT 1) as sudah_isi
     FROM survei_periode p
     WHERE p.is_active=1 AND p.tanggal_selesai >= ?
     ORDER BY p.tanggal_mulai DESC`,
    [req.session.pekerjaId, today]
  );
  res.render('pekerja/survei-periode', {
    flash: getFlash(req), periode,
    nama: req.session.pekerjaNama, foto: req.session.pekerjaFoto,
  });
});

// ─── SURVEI: ISI PER PERIODE ─────────────────────────────
router.get('/survei/:periodeId', requireProfilLengkap, async (req, res) => {
  const [[periode]] = await db.query(
    'SELECT * FROM survei_periode WHERE id=? AND is_active=1', [req.params.periodeId]
  );
  if (!periode) {
    flash(req, 'error', 'Periode survei tidak ditemukan atau tidak aktif.');
    return res.redirect('/pekerja/survei');
  }

  // Cek sudah pernah isi
  const [[sudahIsi]] = await db.query(
    'SELECT id FROM survei_hasil WHERE user_id=? AND periode_id=?',
    [req.session.pekerjaId, periode.id]
  );
  if (sudahIsi) {
    flash(req, 'warning', `Anda sudah mengisi survei "${periode.nama}". Setiap periode hanya boleh diisi sekali.`);
    return res.redirect('/pekerja/survei');
  }

  // Cek periode masih dalam rentang
  const today = new Date().toISOString().slice(0, 10);
  if (today < periode.tanggal_mulai) {
    flash(req, 'warning', 'Periode survei ini belum dimulai.');
    return res.redirect('/pekerja/survei');
  }
  if (today > periode.tanggal_selesai) {
    flash(req, 'error', 'Periode survei ini sudah berakhir.');
    return res.redirect('/pekerja/survei');
  }

  const [pertanyaan] = await db.query(
    `SELECT sp.* FROM survei_pertanyaan sp
     JOIN survei_periode_pertanyaan spp ON spp.pertanyaan_id = sp.id
     WHERE spp.periode_id=? AND sp.is_active=1 ORDER BY spp.urutan`,
    [req.params.periodeId]
  );
  const opsiAll = {};
  if (pertanyaan.length) {
    const ids = pertanyaan.map(p => p.id);
    const [opsi] = await db.query(
      `SELECT * FROM survei_opsi WHERE pertanyaan_id IN (${ids.map(() => '?').join(',')}) ORDER BY urutan`, ids
    );
    opsi.forEach(o => {
      if (!opsiAll[o.pertanyaan_id]) opsiAll[o.pertanyaan_id] = [];
      opsiAll[o.pertanyaan_id].push(o);
    });
  }

  res.render('pekerja/survei-isi', {
    flash: getFlash(req), pertanyaan, opsiAll, periode,
    nama: req.session.pekerjaNama, foto: req.session.pekerjaFoto,
  });
});

router.post('/survei/:periodeId', requireProfilLengkap, async (req, res) => {
  const [[periode]] = await db.query(
    'SELECT * FROM survei_periode WHERE id=? AND is_active=1', [req.params.periodeId]
  );
  if (!periode) return res.redirect('/pekerja/survei');

  // Double-check: cegah submit ganda
  const [[sudahIsi]] = await db.query(
    'SELECT id FROM survei_hasil WHERE user_id=? AND periode_id=?',
    [req.session.pekerjaId, periode.id]
  );
  if (sudahIsi) {
    flash(req, 'warning', 'Anda sudah mengisi survei ini sebelumnya.');
    return res.redirect('/pekerja/survei');
  }

  // Ambil pertanyaan yang DIPAKAI di periode ini saja (beserta opsi untuk kalkulasi nilai)
  const [pertanyaan] = await db.query(
    `SELECT sp.id, sp.tipe FROM survei_pertanyaan sp
     JOIN survei_periode_pertanyaan spp ON spp.pertanyaan_id = sp.id
     WHERE spp.periode_id=? AND sp.is_active=1 ORDER BY spp.urutan`,
    [periode.id]
  );
  if (!pertanyaan.length) {
    flash(req, 'error', 'Tidak ada pertanyaan survei untuk periode ini.');
    return res.redirect('/pekerja/survei');
  }

  // Ambil semua opsi sekaligus untuk lookup nilai
  const pIds = pertanyaan.map(p => p.id);
  const [semuaOpsi] = await db.query(
    `SELECT pertanyaan_id, teks, nilai FROM survei_opsi WHERE pertanyaan_id IN (${pIds.map(()=>'?').join(',')})`,
    pIds
  );
  const opsiNilaiMap = {};
  for (const o of semuaOpsi) {
    if (!opsiNilaiMap[o.pertanyaan_id]) opsiNilaiMap[o.pertanyaan_id] = {};
    opsiNilaiMap[o.pertanyaan_id][o.teks] = parseFloat(o.nilai) || 0;
  }

  // Hitung total skor
  let totalSkor = 0;
  const jawabanList = pertanyaan.map(p => {
    const jawaban = req.body['q_' + p.id] || '';
    if (p.tipe === 'radio' && jawaban && opsiNilaiMap[p.id]) {
      totalSkor += opsiNilaiMap[p.id][jawaban] || 0;
    }
    return { id: p.id, jawaban };
  });

  const [ins] = await db.query(
    'INSERT INTO survei_hasil (user_id, periode_id, total_skor) VALUES (?,?,?)',
    [req.session.pekerjaId, periode.id, totalSkor]
  );
  const hasilId = ins.insertId;

  await Promise.all(jawabanList.map(p =>
    db.query('INSERT INTO survei_jawaban (hasil_id,pertanyaan_id,jawaban) VALUES (?,?,?)',
      [hasilId, p.id, p.jawaban])
  ));

  flash(req, 'success', `Survei "${periode.nama}" berhasil dikirim. Terima kasih atas partisipasi Anda!`);
  res.redirect('/pekerja/riwayat');
});

// ─── RIWAYAT SURVEI ──────────────────────────────────────
router.get('/riwayat', requirePekerja, async (req, res) => {
  const [riwayat] = await db.query(
    `SELECT sh.*, sp.nama as periode_nama, sp.kategori
     FROM survei_hasil sh
     LEFT JOIN survei_periode sp ON sp.id = sh.periode_id
     WHERE sh.user_id=? ORDER BY sh.created_at DESC`,
    [req.session.pekerjaId]
  );
  res.render('pekerja/riwayat', {
    flash: getFlash(req), riwayat,
    nama: req.session.pekerjaNama, foto: req.session.pekerjaFoto,
  });
});

// Detail satu riwayat
router.get('/riwayat/:id', requirePekerja, async (req, res) => {
  const [[hasil]] = await db.query(
    `SELECT sh.*, sp.nama as periode_nama, sp.kategori, sp.tanggal_mulai, sp.tanggal_selesai, sp.nilai_pembagi
     FROM survei_hasil sh
     LEFT JOIN survei_periode sp ON sp.id = sh.periode_id
     WHERE sh.id=? AND sh.user_id=?`,
    [req.params.id, req.session.pekerjaId]
  );
  if (!hasil) return res.redirect('/pekerja/riwayat');

  const [jawaban] = await db.query(
    `SELECT j.jawaban, p.pertanyaan, p.tipe,
            (SELECT o.nilai FROM survei_opsi o WHERE o.pertanyaan_id=p.id AND o.teks=j.jawaban LIMIT 1) AS nilai_jawaban,
            (SELECT MAX(o.nilai) FROM survei_opsi o WHERE o.pertanyaan_id=p.id) AS nilai_maks
     FROM survei_jawaban j
     JOIN survei_pertanyaan p ON p.id = j.pertanyaan_id
     LEFT JOIN survei_periode_pertanyaan spp ON spp.pertanyaan_id=p.id AND spp.periode_id=?
     WHERE j.hasil_id=? ORDER BY COALESCE(spp.urutan, p.urutan)`,
    [hasil.periode_id, hasil.id]
  );
  res.render('pekerja/riwayat-detail', {
    flash: getFlash(req), hasil, jawaban,
    nama: req.session.pekerjaNama, foto: req.session.pekerjaFoto,
  });
});

module.exports = router;
