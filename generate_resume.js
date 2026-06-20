/**
 * Generate Resume Fungsi Menu — SafeHear K3
 * Jalankan: node generate_resume.js
 */
const {
  Document, Packer, Paragraph, Table, TableRow, TableCell,
  TextRun, HeadingLevel, AlignmentType, WidthType, BorderStyle,
  ShadingType, VerticalAlign, Header, Footer, PageNumber,
  NumberFormat, convertInchesToTwip
} = require('docx');
const fs = require('fs');

// ======== WARNA ========
const C = {
  primary:    '3B5BDB',
  success:    '2F9E44',
  warning:    'E67700',
  danger:     'C92A2A',
  sidebar:    '1E3A5F',
  lightBg:    'EEF2FF',
  headerBg:   '1E3A5F',
  rowAlt:     'F8F9FA',
  white:      'FFFFFF',
  gray:       '6B7280',
  border:     'CED4DA',
};

// ======== HELPER TEXT ========
function bold(text, size = 20, color = '000000') {
  return new TextRun({ text, bold: true, size, color });
}
function normal(text, size = 19, color = '374151') {
  return new TextRun({ text, size, color });
}
function italic(text, size = 18, color = C.gray) {
  return new TextRun({ text, italics: true, size, color });
}
function br() {
  return new TextRun({ text: '', break: 1 });
}

// ======== HEADING ========
function h1(text) {
  return new Paragraph({
    children: [new TextRun({ text, bold: true, size: 36, color: C.sidebar })],
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 400, after: 200 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: C.primary } },
  });
}
function h2(text, color = C.primary) {
  return new Paragraph({
    children: [new TextRun({ text, bold: true, size: 26, color })],
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 320, after: 120 },
  });
}
function h3(text) {
  return new Paragraph({
    children: [new TextRun({ text, bold: true, size: 22, color: C.sidebar })],
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 220, after: 80 },
  });
}

// ======== PARAGRAF ========
function para(text, opts = {}) {
  return new Paragraph({
    children: [new TextRun({ text, size: opts.size || 19, color: opts.color || '374151', italics: opts.italic })],
    spacing: { after: 100 },
    indent: opts.indent ? { left: 360 } : undefined,
    alignment: opts.center ? AlignmentType.CENTER : undefined,
  });
}

// ======== BULLET ========
function bullet(text, level = 0) {
  return new Paragraph({
    children: [new TextRun({ text, size: 19, color: '374151' })],
    bullet: { level },
    spacing: { after: 60 },
    indent: { left: (level + 1) * 360, hanging: 260 },
  });
}

// ======== TABEL MENU ========
function menuTable(headers, rows) {
  const COL_W = [3000, 2200, 5500];
  const headerRow = new TableRow({
    tableHeader: true,
    children: headers.map((h, i) => new TableCell({
      children: [new Paragraph({
        children: [bold(h, 20, C.white)],
        alignment: AlignmentType.CENTER,
        spacing: { after: 0 },
      })],
      shading: { type: ShadingType.SOLID, color: C.headerBg },
      verticalAlign: VerticalAlign.CENTER,
      width: { size: COL_W[i], type: WidthType.DXA },
      margins: { top: 100, bottom: 100, left: 120, right: 120 },
    })),
  });

  const dataRows = rows.map((row, ri) => new TableRow({
    children: row.map((cell, ci) => {
      const isFirst = ci === 0;
      const children = Array.isArray(cell)
        ? cell.map(c => new Paragraph({ children: [new TextRun({ text: c, size: 18, color: '374151' })], spacing: { after: 40 }, bullet: cell.length > 1 ? { level: 0 } : undefined }))
        : [new Paragraph({ children: [new TextRun({ text: cell, size: 18, bold: isFirst, color: isFirst ? C.sidebar : '374151' })], spacing: { after: 0 } })];
      return new TableCell({
        children,
        shading: ri % 2 === 1 ? { type: ShadingType.SOLID, color: C.rowAlt } : undefined,
        verticalAlign: VerticalAlign.CENTER,
        width: { size: COL_W[ci], type: WidthType.DXA },
        margins: { top: 80, bottom: 80, left: 120, right: 120 },
      });
    }),
  }));

  return new Table({
    rows: [headerRow, ...dataRows],
    width: { size: 10700, type: WidthType.DXA },
    borders: {
      top:           { style: BorderStyle.SINGLE, size: 4, color: C.border },
      bottom:        { style: BorderStyle.SINGLE, size: 4, color: C.border },
      left:          { style: BorderStyle.SINGLE, size: 4, color: C.border },
      right:         { style: BorderStyle.SINGLE, size: 4, color: C.border },
      insideH:       { style: BorderStyle.SINGLE, size: 2, color: C.border },
      insideV:       { style: BorderStyle.SINGLE, size: 2, color: C.border },
    },
  });
}

// ======== INFO BOX ========
function infoBox(label, value, color = C.primary) {
  return new Paragraph({
    children: [
      new TextRun({ text: `${label}: `, bold: true, size: 19, color }),
      new TextRun({ text: value, size: 19, color: '374151' }),
    ],
    spacing: { after: 80 },
    indent: { left: 200 },
  });
}

// ======== DIVIDER ========
function divider() {
  return new Paragraph({
    children: [],
    border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: C.border } },
    spacing: { before: 200, after: 200 },
  });
}

function spacer(n = 1) {
  return new Paragraph({ children: [new TextRun({ text: '', size: 10 * n })], spacing: { after: 100 * n } });
}

// ======== COVER PAGE ========
function makeCoverPage() {
  return [
    spacer(6),
    new Paragraph({
      children: [new TextRun({ text: 'RESUME FUNGSI MENU', bold: true, size: 52, color: C.sidebar })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 160 },
    }),
    new Paragraph({
      children: [new TextRun({ text: 'Aplikasi SafeHear', bold: true, size: 38, color: C.primary })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 100 },
    }),
    new Paragraph({
      children: [new TextRun({ text: 'Sistem Informasi Keselamatan Kerja — Perlindungan Pendengaran Industri Tekstil', size: 22, color: C.gray, italics: true })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 600 },
    }),
    divider(),
    spacer(2),
    infoBox('Nama Sistem',  'SafeHear — Platform Edukasi K3 Pendengaran'),
    infoBox('Teknologi',    'Node.js · Express · EJS · MySQL · FontAwesome'),
    infoBox('Port',         '3500 (localhost:3500)'),
    infoBox('Aktor',        'Pengunjung Publik / Pekerja  &  Admin'),
    infoBox('Dibuat',       'Juni 2025'),
    spacer(8),
    new Paragraph({
      children: [new TextRun({ text: 'Dokumen ini berisi deskripsi lengkap fungsi setiap menu\npada masing-masing aktor yang ada di sistem SafeHear.', size: 20, color: C.gray, italics: true })],
      alignment: AlignmentType.CENTER,
    }),
  ];
}

// ======================================================
//   KONTEN UTAMA
// ======================================================
function makeBody() {
  const sections = [];

  // ── BAGIAN 1: GAMBARAN UMUM ──
  sections.push(
    h1('1. Gambaran Umum Sistem'),
    para('SafeHear adalah aplikasi web berbasis Node.js yang bertujuan mengedukasi pekerja industri tekstil tentang pentingnya perlindungan pendengaran dari bahaya kebisingan mesin produksi. Sistem ini memiliki dua aktor utama:'),
    spacer(),
    bullet('Pengunjung Publik / Pekerja — mengakses informasi edukasi melalui halaman-halaman publik yang tersedia.'),
    bullet('Admin — mengelola seluruh konten website melalui panel administrasi yang dilindungi autentikasi.'),
    spacer(),
    para('Aplikasi berjalan di port 3500 dengan database MySQL (safehear) dan menggunakan session-based authentication untuk keamanan panel admin.'),
    spacer(2),
  );

  // ── BAGIAN 2: AKTOR PENGUNJUNG ──
  sections.push(
    h1('2. Aktor: Pengunjung Publik / Pekerja'),
    para('Pengunjung adalah siapa saja yang mengakses website tanpa login. Tidak ada registrasi atau autentikasi yang diperlukan. Semua halaman publik dapat diakses secara bebas melalui browser.'),
    spacer(),
    h2('2.1 Daftar Menu Publik'),
    spacer(),
  );

  sections.push(menuTable(
    ['Menu / Halaman', 'URL', 'Fungsi'],
    [
      ['Home',          '/',               'Halaman utama: menampilkan hero section, statistik (pekerja terdampak, tingkat kebisingan, efektivitas earplug), 3 testimoni unggulan, dan navigasi menuju halaman edukasi lainnya.'],
      ['Kebisingan',    '/kebisingan',     'Edukasi tentang kebisingan: pengertian, batas aman 85 dB, skala tingkat kebisingan (visualisasi bar dinamis dari DB), dampak pada pendengaran (4 kategori), dan risiko khusus di industri tekstil.'],
      ['Earplug',       '/earplug',        'Informasi lengkap tentang earplug: jenis-jenis earplug, spesifikasi NRR (Noise Reduction Rating), manfaat pemakaian, dan panduan memilih earplug yang tepat.'],
      ['Cara Pakai',    '/cara-pakai',     'Panduan langkah demi langkah cara memasang earplug dengan benar (data dari DB), ditambah daftar kesalahan umum yang sering dilakukan pekerja beserta solusinya.'],
      ['Simulasi',      '/simulasi',       'Kalkulator interaktif simulasi risiko pendengaran: pengguna memasukkan tingkat kebisingan (dB) dan durasi paparan (jam/hari), sistem menghitung persentase risiko kerusakan pendengaran secara real-time.'],
      ['Cek Diri',      '/cek-diri',       'Kuis kepatuhan penggunaan earplug: serangkaian pertanyaan dengan 4 pilihan jawaban ber-skor dari DB. Di akhir quiz, pengguna mendapatkan penilaian dan saran berdasarkan total skor.'],
      ['Pengingat',     '/pengingat',      'Halaman pesan motivasi harian: menampilkan pesan framing positif dan framing risiko dalam tab terpisah. Ada tombol "Tampilkan Pesan Acak" untuk mendapatkan motivasi secara interaktif.'],
      ['Perusahaan',    '/perusahaan',     'Halaman profil & SOP: menampilkan 6 langkah SOP penggunaan earplug di perusahaan dalam bentuk kartu ber-ikon berwarna, testimoni pelanggan, dan informasi kontak perusahaan.'],
      ['Testimoni',     '/testimoni',      'Halaman daftar seluruh testimoni yang telah disetujui admin, ditampilkan dengan nama, jabatan, perusahaan, rating bintang, dan kutipan pesan.'],
    ]
  ));

  sections.push(
    spacer(2),
    h2('2.2 Detail Fungsi Setiap Halaman Publik'),
    spacer(),
    h3('A. Home (/)'),
    bullet('Menampilkan hero banner dengan tagline utama K3.'),
    bullet('Statistik angka: jumlah pekerja terdampak, tingkat kebisingan rata-rata, efektivitas earplug — data diambil dari tabel hero_stats.'),
    bullet('Preview 3 testimoni unggulan (is_featured=1) dari tabel testimoni.'),
    bullet('Call-to-action navigasi ke halaman edukasi.'),
    spacer(),
    h3('B. Kebisingan (/kebisingan)'),
    bullet('Deskripsi kebisingan dan batas aman 85 dB — teks dari tabel halaman_konten.'),
    bullet('Visualisasi skala dB: bar berwarna (hijau/kuning/merah) dengan lebar proporsional dari kolom lebar_persen di tabel db_scale.'),
    bullet('4 kartu dampak: Penurunan Pendengaran, Tinnitus, Gangguan Komunikasi, Stres & Kelelahan.'),
    bullet('Informasi khusus risiko industri tekstil (mesin tenun 90–105 dB).'),
    spacer(),
    h3('C. Cara Pakai (/cara-pakai)'),
    bullet('Langkah-langkah pemasangan earplug (nomor, judul, deskripsi, ikon) — dari tabel cara_pakai_langkah.'),
    bullet('Daftar kesalahan umum beserta penjelasan — dari tabel cara_pakai_kesalahan.'),
    spacer(),
    h3('D. Simulasi (/simulasi)'),
    bullet('Form input: tingkat kebisingan (dB) dan jam paparan per hari.'),
    bullet('Kalkulasi otomatis risiko menggunakan formula NIOSH.'),
    bullet('Tampilan hasil: persentase risiko, kategori bahaya, rekomendasi tindakan.'),
    spacer(),
    h3('E. Cek Diri (/cek-diri)'),
    bullet('Menampilkan pertanyaan kuis dari tabel quiz_pertanyaan (4 opsi jawaban per pertanyaan).'),
    bullet('Setiap opsi memiliki nilai skor (nilai_1 sampai nilai_4).'),
    bullet('Di akhir kuis: total skor dijumlahkan, hasilnya dikategorikan (Sangat Patuh / Cukup / Perlu Perhatian).'),
    spacer(),
    h3('F. Pengingat (/pengingat)'),
    bullet('Tab Framing Positif: pesan motivasi membangun semangat keselamatan kerja.'),
    bullet('Tab Framing Risiko: pesan peringatan tentang bahaya tidak menggunakan earplug.'),
    bullet('Tombol "Tampilkan Pesan Acak": memilih satu pesan secara random dari semua pesan aktif.'),
    spacer(),
    h3('G. Perusahaan (/perusahaan)'),
    bullet('SOP Penggunaan Earplug: 6 kartu dengan ikon berwarna unik per nomor.'),
    bullet('Informasi umum perusahaan — teks dari halaman_konten halaman "perusahaan".'),
    spacer(),
    h3('H. Testimoni (/testimoni)'),
    bullet('Grid semua testimoni yang is_approved=1.'),
    bullet('Tampil: nama, jabatan, perusahaan, rating (⭐), dan pesan kutipan.'),
    spacer(2),
  );

  // ── BAGIAN 3: AKTOR ADMIN ──
  sections.push(
    h1('3. Aktor: Admin (Panel Administrasi)'),
    para('Admin adalah pengelola konten website yang login melalui /admin/login menggunakan username dan password. Seluruh halaman admin dilindungi middleware requireLogin — jika belum login, akan di-redirect ke halaman login. Session berlaku selama 8 jam.'),
    spacer(),
    infoBox('URL Panel', '/admin'),
    infoBox('Autentikasi', 'Username + Password (bcrypt hash di tabel admin_users)'),
    infoBox('Default Login', 'username: admin | password: admin123'),
    spacer(),
    h2('3.1 Daftar Menu Admin'),
    spacer(),
  );

  sections.push(menuTable(
    ['Menu Admin', 'URL', 'Fungsi Utama'],
    [
      ['Login',           '/admin/login',      'Halaman autentikasi admin. Memasukkan username & password. Jika salah, muncul pesan error flash. Jika berhasil, session dibuat dan admin diarahkan ke dashboard.'],
      ['Dashboard',       '/admin',            'Ringkasan statistik konten: total testimoni, total pesan pengingat, total langkah cara pakai, total SOP, dan total pertanyaan quiz. Titik awal navigasi ke semua menu.'],
      ['Testimoni',       '/admin/testimoni',  'Kelola testimoni pekerja: lihat daftar, tambah baru, edit, hapus, dan atur status aktif/tampil di homepage (is_featured & is_approved).'],
      ['Pengingat',       '/admin/pengingat',  'Kelola pesan motivasi: lihat daftar (tab positif & risiko), tambah pesan baru dengan pilihan ikon FontAwesome, edit, hapus, aktif/nonaktif.'],
      ['Cara Pakai',      '/admin/cara-pakai', 'Kelola langkah-langkah cara pakai earplug dan kesalahan umum: tambah, edit, hapus, aktif/nonaktif untuk masing-masing data.'],
      ['SOP Perusahaan',  '/admin/sop',        'Kelola item SOP penggunaan earplug di perusahaan: nomor urut, judul, deskripsi, status aktif.'],
      ['Quiz / Cek Diri', '/admin/quiz',       'Kelola pertanyaan kuis kepatuhan: nomor, teks pertanyaan, 4 opsi jawaban, nilai/skor tiap opsi, status aktif.'],
      ['Konten Halaman',  '/admin/konten',     'Edit teks narasi semua halaman website sekaligus dalam satu form panjang (Home, Kebisingan, Earplug, Simulasi, Perusahaan). Simpan semua dengan satu klik.'],
      ['Skala dB',        '/admin/db-scale',   'Kelola data skala tingkat kebisingan: nilai dB, deskripsi, kategori status (aman/batas/berbahaya), warna hex bar, lebar persentase bar visual.'],
      ['Profil / Password','/admin/profil',    'Ganti password admin: verifikasi password lama, isi password baru, konfirmasi. Password disimpan sebagai bcrypt hash.'],
      ['Logout',          '/admin/logout',     'Menghapus session admin dan mengarahkan kembali ke halaman login.'],
    ]
  ));

  sections.push(
    spacer(2),
    h2('3.2 Detail CRUD Setiap Menu Admin'),
    spacer(),
  );

  // ── 3.2.1 Testimoni ──
  sections.push(
    h3('A. Menu Testimoni (/admin/testimoni)'),
    spacer(),
  );
  sections.push(menuTable(
    ['Aksi', 'URL / Method', 'Deskripsi'],
    [
      ['Lihat Daftar', 'GET /admin/testimoni',        'Menampilkan tabel semua testimoni beserta status aktif dan unggulan.'],
      ['Form Tambah',  'GET /admin/testimoni/tambah', 'Form kosong untuk menambahkan testimoni baru.'],
      ['Simpan Baru',  'POST /admin/testimoni/tambah','Menyimpan data: nama, jabatan, perusahaan, pesan, rating (1–5), is_featured, urutan.'],
      ['Form Edit',    'GET /admin/testimoni/edit/:id','Menampilkan form berisi data testimoni yang akan diubah.'],
      ['Update',       'POST /admin/testimoni/edit/:id','Update semua field termasuk status is_approved (persetujuan tampil publik).'],
      ['Hapus',        'POST /admin/testimoni/hapus/:id','Menghapus testimoni dari database secara permanen.'],
    ]
  ));

  sections.push(spacer(), h3('B. Menu Pengingat (/admin/pengingat)'), spacer());
  sections.push(menuTable(
    ['Aksi', 'URL / Method', 'Deskripsi'],
    [
      ['Lihat Daftar', 'GET /admin/pengingat',        'Daftar pesan dalam dua tab: Framing Positif dan Framing Risiko.'],
      ['Form Tambah',  'GET /admin/pengingat/tambah', 'Form dengan picker ikon FontAwesome (16 pilihan + input manual), tipe, urutan, dan teks pesan.'],
      ['Simpan Baru',  'POST /admin/pengingat/tambah','Validasi: pesan tidak boleh kosong. Simpan tipe, ikon, pesan, urutan ke DB.'],
      ['Form Edit',    'GET /admin/pengingat/edit/:id','Form edit berisi data pesan lama, ikon terpilih highlight, checkbox aktif/nonaktif.'],
      ['Update',       'POST /admin/pengingat/edit/:id','Update tipe, ikon, pesan, urutan, is_active.'],
      ['Hapus',        'POST /admin/pengingat/hapus/:id','Hapus pesan dari database.'],
    ]
  ));

  sections.push(spacer(), h3('C. Menu Cara Pakai (/admin/cara-pakai)'), spacer());
  sections.push(menuTable(
    ['Aksi', 'URL / Method', 'Deskripsi'],
    [
      ['Lihat Daftar',     'GET /admin/cara-pakai',                    'Tabel langkah dan tabel kesalahan umum dalam satu halaman.'],
      ['Tambah Langkah',   'POST /admin/cara-pakai/langkah/tambah',    'Simpan: nomor urut, judul, deskripsi, dan kelas ikon FontAwesome.'],
      ['Edit Langkah',     'POST /admin/cara-pakai/langkah/edit/:id',  'Update langkah beserta status aktif/nonaktif.'],
      ['Hapus Langkah',    'POST /admin/cara-pakai/langkah/hapus/:id', 'Hapus satu langkah cara pakai.'],
      ['Tambah Kesalahan', 'POST /admin/cara-pakai/kesalahan/tambah',  'Simpan judul kesalahan, deskripsi, dan urutan tampil.'],
      ['Edit Kesalahan',   'POST /admin/cara-pakai/kesalahan/edit/:id','Update data kesalahan umum + status aktif.'],
      ['Hapus Kesalahan',  'POST /admin/cara-pakai/kesalahan/hapus/:id','Hapus item kesalahan umum.'],
    ]
  ));

  sections.push(spacer(), h3('D. Menu SOP Perusahaan (/admin/sop)'), spacer());
  sections.push(menuTable(
    ['Aksi', 'URL / Method', 'Deskripsi'],
    [
      ['Lihat Daftar', 'GET /admin/sop',        'Tabel semua item SOP dengan nomor, judul, potongan deskripsi, status aktif.'],
      ['Tambah SOP',   'POST /admin/sop/tambah', 'Simpan nomor, judul, dan deskripsi SOP baru.'],
      ['Edit SOP',     'POST /admin/sop/edit/:id','Update seluruh field SOP termasuk status aktif.'],
      ['Hapus SOP',    'POST /admin/sop/hapus/:id','Hapus item SOP dari database.'],
    ]
  ));

  sections.push(spacer(), h3('E. Menu Quiz / Cek Diri (/admin/quiz)'), spacer());
  sections.push(menuTable(
    ['Aksi', 'URL / Method', 'Deskripsi'],
    [
      ['Lihat Daftar',  'GET /admin/quiz',        'Tabel pertanyaan quiz beserta nomor dan status aktif.'],
      ['Tambah Soal',   'POST /admin/quiz/tambah', 'Simpan: nomor, teks pertanyaan, 4 teks opsi jawaban (opsi_1–4), nilai skor tiap opsi (nilai_1–4).'],
      ['Edit Soal',     'POST /admin/quiz/edit/:id','Update pertanyaan, semua opsi, semua nilai, dan status aktif.'],
      ['Hapus Soal',    'POST /admin/quiz/hapus/:id','Hapus pertanyaan dari database.'],
    ]
  ));

  sections.push(spacer(), h3('F. Menu Konten Halaman (/admin/konten)'), spacer());
  sections.push(menuTable(
    ['Aksi', 'URL / Method', 'Deskripsi'],
    [
      ['Lihat & Edit', 'GET /admin/konten',        'Satu halaman form panjang berisi semua field teks dari tabel halaman_konten, dikelompokkan per halaman (Home, Kebisingan, Earplug, Simulasi, Perusahaan).'],
      ['Simpan Semua', 'POST /admin/konten/update', 'Memperbarui semua baris halaman_konten sekaligus. Field dinamai k_{id} untuk menghindari parsing array Express.'],
    ]
  ));
  sections.push(
    spacer(),
    para('Konten yang dapat diedit melalui menu ini:', { italic: true }),
    bullet('Home: teks hero tagline, deskripsi statistik'),
    bullet('Kebisingan: paragraf pengantar, info batas dB, teks risiko industri'),
    bullet('Earplug: deskripsi jenis earplug, informasi NRR'),
    bullet('Simulasi: teks penjelasan kalkulator risiko'),
    bullet('Perusahaan: profil perusahaan, visi misi'),
    spacer(),
  );

  sections.push(spacer(), h3('G. Menu Skala dB (/admin/db-scale)'), spacer());
  sections.push(menuTable(
    ['Aksi', 'URL / Method', 'Deskripsi'],
    [
      ['Lihat Daftar', 'GET /admin/db-scale',        'Tabel skala kebisingan dengan preview bar berwarna.'],
      ['Tambah Item',  'POST /admin/db-scale/tambah', 'Simpan: nilai dB, deskripsi bunyi, status (safe/warn/danger), warna hex (#RRGGBB), lebar_persen (0–100), urutan.'],
      ['Edit Item',    'POST /admin/db-scale/edit/:id','Update semua field termasuk status aktif/nonaktif.'],
      ['Hapus Item',   'POST /admin/db-scale/hapus/:id','Hapus item skala dari database.'],
    ]
  ));

  sections.push(spacer(), h3('H. Menu Profil & Password (/admin/profil)'), spacer());
  sections.push(menuTable(
    ['Aksi', 'URL / Method', 'Deskripsi'],
    [
      ['Tampil Form',   'GET /admin/profil',  'Menampilkan form ganti password untuk admin yang sedang login.'],
      ['Ganti Password','POST /admin/profil', 'Validasi: (1) password lama cocok dengan hash di DB, (2) password baru dan konfirmasi cocok. Jika valid, hash baru disimpan menggunakan bcrypt (salt 10).'],
    ]
  ));

  sections.push(spacer(2));

  // ── BAGIAN 4: STRUKTUR DATABASE ──
  sections.push(
    h1('4. Struktur Tabel Database (safehear)'),
    spacer(),
  );
  sections.push(menuTable(
    ['Tabel', 'Dipakai Oleh', 'Fungsi'],
    [
      ['admin_users',          'Admin',          'Data akun admin: username, password_hash (bcrypt), nama.'],
      ['testimoni',            'Publik & Admin', 'Testimoni pekerja: nama, jabatan, perusahaan, pesan, rating, is_featured, is_approved, urutan.'],
      ['pengingat_pesan',      'Publik & Admin', 'Pesan motivasi harian: tipe (positif/negatif), ikon FontAwesome, pesan, urutan, is_active.'],
      ['cara_pakai_langkah',   'Publik & Admin', 'Langkah cara pakai earplug: nomor, judul, deskripsi, ikon, is_active.'],
      ['cara_pakai_kesalahan', 'Publik & Admin', 'Kesalahan umum pemakaian: judul, deskripsi, urutan, is_active.'],
      ['sop_items',            'Publik & Admin', 'SOP perusahaan: nomor, judul, deskripsi, is_active.'],
      ['quiz_pertanyaan',      'Publik & Admin', 'Soal kuis cek diri: pertanyaan, 4 opsi, 4 nilai skor, is_active.'],
      ['db_scale',             'Publik & Admin', 'Skala kebisingan: nilai_db, deskripsi, status, warna, lebar_persen, urutan, is_active.'],
      ['halaman_konten',       'Publik & Admin', 'Teks narasi semua halaman: halaman, kunci, label, nilai, tipe (text/textarea/html).'],
      ['hero_stats',           'Publik',         'Angka statistik hero section homepage: label, nilai, ikon, urutan, is_active.'],
    ]
  ));

  sections.push(spacer(2));

  // ── BAGIAN 5: RINGKASAN AKSES ──
  sections.push(
    h1('5. Ringkasan Hak Akses per Aktor'),
    spacer(),
  );
  sections.push(menuTable(
    ['Fitur / Halaman', 'Pengunjung Publik', 'Admin'],
    [
      ['Lihat halaman publik (Home, Kebisingan, dst.)', '✅ Bebas akses', '✅ Bebas akses'],
      ['Menggunakan simulasi risiko kalkulator',         '✅ Interaktif',  '✅ Interaktif'],
      ['Mengerjakan kuis cek diri',                      '✅ Interaktif',  '✅ Interaktif'],
      ['Melihat pesan motivasi pengingat',               '✅ Bebas akses', '✅ Bebas akses'],
      ['Login panel admin',                              '❌ Tidak bisa',  '✅ Via /admin/login'],
      ['Tambah / Edit / Hapus data konten',             '❌ Tidak bisa',  '✅ Via panel admin'],
      ['Kelola testimoni (approve/featured)',            '❌ Tidak bisa',  '✅ Via panel admin'],
      ['Edit teks narasi halaman website',               '❌ Tidak bisa',  '✅ Via /admin/konten'],
      ['Kelola skala dB dan data quiz',                  '❌ Tidak bisa',  '✅ Via panel admin'],
      ['Ganti password akun',                            '❌ Tidak bisa',  '✅ Via /admin/profil'],
    ]
  ));

  sections.push(
    spacer(2),
    divider(),
    spacer(),
    new Paragraph({
      children: [
        italic('Dokumen ini dibuat otomatis dari source code aplikasi SafeHear. '),
        italic('Versi: 1.0 — Juni 2025.'),
      ],
      alignment: AlignmentType.CENTER,
    }),
  );

  return sections;
}

// ======================================================
//   BUILD DOCUMENT
// ======================================================
async function main() {
  const coverChildren = makeCoverPage();
  const bodyChildren  = makeBody();

  const doc = new Document({
    creator: 'SafeHear System',
    title: 'Resume Fungsi Menu — SafeHear K3',
    description: 'Deskripsi fungsi setiap menu per aktor dalam aplikasi SafeHear',
    sections: [
      // COVER PAGE
      {
        properties: {
          page: {
            margin: { top: convertInchesToTwip(1), bottom: convertInchesToTwip(1), left: convertInchesToTwip(1.2), right: convertInchesToTwip(1.2) },
          },
        },
        children: coverChildren,
      },
      // MAIN CONTENT
      {
        properties: {
          page: {
            margin: { top: convertInchesToTwip(1), bottom: convertInchesToTwip(1), left: convertInchesToTwip(1.2), right: convertInchesToTwip(1.2) },
          },
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: 'SafeHear — Resume Fungsi Menu', size: 16, color: C.gray }),
                ],
                border: { bottom: { style: BorderStyle.SINGLE, size: 2, color: C.border } },
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: 'Halaman ', size: 16, color: C.gray }),
                  new TextRun({ children: [PageNumber.CURRENT], size: 16, color: C.gray }),
                  new TextRun({ text: ' dari ', size: 16, color: C.gray }),
                  new TextRun({ children: [PageNumber.TOTAL_PAGES], size: 16, color: C.gray }),
                  new TextRun({ text: '   |   Sistem Informasi K3 — SafeHear 2025', size: 16, color: C.gray }),
                ],
                alignment: AlignmentType.CENTER,
              }),
            ],
          }),
        },
        children: bodyChildren,
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);
  const outPath = 'Resume_Fungsi_Menu_SafeHear.docx';
  fs.writeFileSync(outPath, buffer);
  console.log(`✅ Berhasil dibuat: ${outPath} (${(buffer.length/1024).toFixed(1)} KB)`);
}

main().catch(e => { console.error('❌', e); process.exit(1); });
