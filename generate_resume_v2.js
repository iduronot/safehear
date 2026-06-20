/**
 * Resume Fungsi Menu SafeHear — Versi Awam (v2)
 * node generate_resume_v2.js
 */
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel,
  AlignmentType, BorderStyle, Header, Footer, PageNumber,
  convertInchesToTwip, ShadingType, Table, TableRow, TableCell,
  WidthType, VerticalAlign,
} = require('docx');
const fs = require('fs');

const BIRU   = '1E3A5F';
const BIRU2  = '3B5BDB';
const ABU    = '6B7280';
const HITAM  = '1F2937';
const PUTIH  = 'FFFFFF';
const HIJAU  = '2F9E44';
const ORANGE = 'E67700';
const MERAH  = 'C92A2A';
const BGBIRU = 'EEF2FF';
const BGIJO  = 'EBFBEE';
const BGABU  = 'F3F4F6';

// ── Helper teks ──
const T = (text, opts = {}) => new TextRun({
  text,
  bold:    opts.bold    || false,
  italics: opts.italic  || false,
  size:    opts.size    || 20,
  color:   opts.color   || HITAM,
  break:   opts.break   || undefined,
});

const BOLD   = (text, size = 20, color = HITAM) => T(text, { bold: true, size, color });
const ITALIC = (text, size = 19, color = ABU)   => T(text, { italic: true, size, color });

// ── Paragraf ──
function P(children, opts = {}) {
  if (typeof children === 'string') children = [T(children, { size: opts.size || 20, color: opts.color || HITAM })];
  return new Paragraph({
    children,
    alignment: opts.center ? AlignmentType.CENTER : AlignmentType.JUSTIFIED,
    spacing: { before: opts.before || 0, after: opts.after || 160 },
    indent: opts.indent ? { left: opts.indent } : undefined,
  });
}

// ── Heading ──
function H1(text) {
  return new Paragraph({
    children: [BOLD(text, 36, PUTIH)],
    heading: HeadingLevel.HEADING_1,
    alignment: AlignmentType.LEFT,
    spacing: { before: 480, after: 0 },
    shading: { type: ShadingType.SOLID, color: BIRU },
    indent: { left: 200 },
  });
}
function H2(text) {
  return new Paragraph({
    children: [BOLD(text, 26, BIRU)],
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 360, after: 120 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: BIRU2 } },
  });
}
function H3(text) {
  return new Paragraph({
    children: [BOLD(text, 22, BIRU2)],
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 280, after: 100 },
  });
}

// ── Bullet ──
function BUL(text, level = 0, color = HITAM) {
  return new Paragraph({
    children: [T(text, { size: 20, color })],
    bullet: { level },
    spacing: { after: 100 },
    indent: { left: (level + 1) * 380, hanging: 280 },
  });
}

// ── Nomor ──
function NUM(nomor, text) {
  return new Paragraph({
    children: [BOLD(`${nomor}.  `, 20, BIRU2), T(text, { size: 20 })],
    spacing: { after: 120 },
    indent: { left: 360 },
  });
}

// ── Kotak info berwarna ──
function BOX(label, isi, bgColor = BGBIRU, textColor = BIRU) {
  return new Paragraph({
    children: [BOLD(`${label}:  `, 20, textColor), T(isi, { size: 20, color: HITAM })],
    shading: { type: ShadingType.SOLID, color: bgColor },
    spacing: { before: 80, after: 80 },
    indent: { left: 240, right: 240 },
    border: {
      left: { style: BorderStyle.SINGLE, size: 12, color: textColor },
    },
  });
}

// ── Garis pemisah ──
function GARIS() {
  return new Paragraph({
    children: [],
    border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: 'CED4DA' } },
    spacing: { before: 240, after: 240 },
  });
}

function SPASI(n = 1) {
  return new Paragraph({ children: [T('')], spacing: { after: 120 * n } });
}

// ── Tabel sederhana 2 kolom ──
function TABEL2(rows, col1 = 3000, col2 = 7200) {
  return new Table({
    width: { size: 10200, type: WidthType.DXA },
    rows: rows.map((r, i) => new TableRow({
      children: [
        new TableCell({
          children: [P([BOLD(r[0], 19, BIRU)], { after: 0 })],
          shading: i === 0 ? { type: ShadingType.SOLID, color: BIRU } : { type: ShadingType.SOLID, color: i % 2 === 0 ? 'F8F9FA' : PUTIH },
          verticalAlign: VerticalAlign.CENTER,
          width: { size: col1, type: WidthType.DXA },
          margins: { top: 100, bottom: 100, left: 160, right: 80 },
          children: i === 0
            ? [new Paragraph({ children: [BOLD(r[0], 19, PUTIH)], spacing: { after: 0 } })]
            : [new Paragraph({ children: [BOLD(r[0], 19, BIRU)], spacing: { after: 0 } })],
        }),
        new TableCell({
          children: [new Paragraph({ children: [T(r[1], { size: 19 })], spacing: { after: 0 } })],
          shading: i === 0 ? { type: ShadingType.SOLID, color: BIRU } : { type: ShadingType.SOLID, color: i % 2 === 0 ? 'F8F9FA' : PUTIH },
          verticalAlign: VerticalAlign.CENTER,
          width: { size: col2, type: WidthType.DXA },
          margins: { top: 100, bottom: 100, left: 160, right: 80 },
          children: i === 0
            ? [new Paragraph({ children: [BOLD(r[1], 19, PUTIH)], spacing: { after: 0 } })]
            : [new Paragraph({ children: [T(r[1], { size: 19 })], spacing: { after: 0 } })],
        }),
      ],
    })),
    borders: {
      top:    { style: BorderStyle.SINGLE, size: 4, color: 'CED4DA' },
      bottom: { style: BorderStyle.SINGLE, size: 4, color: 'CED4DA' },
      left:   { style: BorderStyle.SINGLE, size: 4, color: 'CED4DA' },
      right:  { style: BorderStyle.SINGLE, size: 4, color: 'CED4DA' },
      insideH:{ style: BorderStyle.SINGLE, size: 2, color: 'CED4DA' },
      insideV:{ style: BorderStyle.SINGLE, size: 2, color: 'CED4DA' },
    },
  });
}

// ══════════════════════════════════════════════════════════
//   HALAMAN COVER
// ══════════════════════════════════════════════════════════
function cover() {
  return [
    SPASI(5),
    new Paragraph({
      children: [BOLD('SafeHear', 72, BIRU)],
      alignment: AlignmentType.CENTER,
      spacing: { after: 80 },
    }),
    new Paragraph({
      children: [T('Sistem Informasi Keselamatan Kerja', { size: 28, color: BIRU2 })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 60 },
    }),
    new Paragraph({
      children: [ITALIC('Perlindungan Pendengaran untuk Pekerja Industri Tekstil', 22, ABU)],
      alignment: AlignmentType.CENTER,
      spacing: { after: 600 },
    }),
    GARIS(),
    SPASI(),
    new Paragraph({
      children: [BOLD('PANDUAN FUNGSI APLIKASI', 32, BIRU)],
      alignment: AlignmentType.CENTER,
      spacing: { after: 100 },
    }),
    new Paragraph({
      children: [T('Untuk Pengguna Umum & Pengelola', { size: 22, color: ABU })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 600 },
    }),
    SPASI(4),
    BOX('Dibuat oleh', 'Tim SafeHear', BGBIRU, BIRU2),
    SPASI(),
    BOX('Versi', '2.0 — Juni 2025', BGIJO, HIJAU),
  ];
}

// ══════════════════════════════════════════════════════════
//   ISI DOKUMEN
// ══════════════════════════════════════════════════════════
function isi() {
  const out = [];

  // ─────────────────────────────────────────
  //  BAB 1: Tentang Aplikasi
  // ─────────────────────────────────────────
  out.push(H1('Bab 1 — Tentang Aplikasi SafeHear'));
  out.push(SPASI());
  out.push(P('SafeHear adalah website yang dibuat untuk membantu pekerja industri tekstil agar lebih memahami pentingnya memakai earplug (penutup telinga) saat bekerja. Mesin-mesin di pabrik tekstil mengeluarkan suara yang sangat keras, dan jika telinga tidak dilindungi, pendengaran bisa rusak secara permanen.'));
  out.push(P('Website ini bisa diakses siapa saja melalui browser di komputer atau ponsel, tanpa perlu mengunduh aplikasi apapun.'));
  out.push(SPASI());
  out.push(H2('Siapa yang Menggunakan Aplikasi Ini?'));
  out.push(SPASI());
  out.push(BOX('Pengunjung / Pekerja', 'Siapa saja yang ingin belajar tentang keselamatan pendengaran. Tidak perlu daftar atau masuk akun untuk membaca informasi.', BGBIRU, BIRU2));
  out.push(SPASI());
  out.push(BOX('Pekerja (Login Survei)', 'Pekerja yang ingin mengisi survei keselamatan kerja. Perlu mendaftar dan masuk dengan akun pekerja.', BGIJO, HIJAU));
  out.push(SPASI());
  out.push(BOX('Admin / Pengelola', 'Orang yang bertugas mengurus isi website. Masuk dengan akun admin khusus.', 'FFF3E0', ORANGE));
  out.push(SPASI(2));

  // ─────────────────────────────────────────
  //  BAB 2: Pengunjung Umum
  // ─────────────────────────────────────────
  out.push(H1('Bab 2 — Fitur untuk Pengunjung Umum'));
  out.push(SPASI());
  out.push(P('Pengunjung umum dapat langsung membuka website dan menggunakan semua fitur berikut tanpa perlu mendaftar. Cukup buka browser dan ketik alamat website.'));
  out.push(SPASI());

  out.push(H2('1. Halaman Utama'));
  out.push(P('Halaman pertama yang muncul saat membuka website. Berisi:'));
  out.push(BUL('Informasi singkat tentang bahaya kebisingan di pabrik tekstil.'));
  out.push(BUL('Angka-angka penting seperti berapa banyak pekerja yang berisiko dan seberapa efektif earplug melindungi pendengaran.'));
  out.push(BUL('Kutipan pengalaman dari pekerja lain yang sudah merasakan manfaat memakai earplug.'));
  out.push(BUL('Tombol navigasi menuju halaman-halaman lain yang lebih lengkap.'));
  out.push(SPASI());

  out.push(H2('2. Halaman Tentang Kebisingan'));
  out.push(P('Halaman ini menjelaskan apa itu kebisingan dan seberapa berbahayanya. Pengunjung bisa melihat:'));
  out.push(BUL('Penjelasan sederhana tentang kebisingan dan batas aman untuk telinga (85 desibel untuk 8 jam kerja).'));
  out.push(BUL('Grafik warna yang menunjukkan tingkat bahaya berbagai jenis suara — dari suara percakapan biasa hingga suara mesin pabrik.'));
  out.push(BUL('Penjelasan apa yang terjadi pada telinga jika terlalu sering terpapar suara keras: pendengaran menurun, telinga berdenging, sulit mendengar percakapan, hingga stres.'));
  out.push(BUL('Fakta khusus tentang risiko di pabrik tekstil.'));
  out.push(SPASI());

  out.push(H2('3. Halaman Tentang Earplug'));
  out.push(P('Halaman ini menjelaskan semua yang perlu diketahui tentang earplug:'));
  out.push(BUL('Jenis-jenis earplug yang tersedia.'));
  out.push(BUL('Seberapa besar kemampuan earplug dalam meredam suara.'));
  out.push(BUL('Manfaat rutin memakai earplug saat bekerja.'));
  out.push(BUL('Tips memilih earplug yang paling sesuai untuk kondisi kerja.'));
  out.push(SPASI());

  out.push(H2('4. Halaman Cara Pakai Earplug'));
  out.push(P('Banyak pekerja yang sudah punya earplug tapi tidak memakainya dengan benar. Halaman ini berisi:'));
  out.push(BUL('Langkah-langkah lengkap cara memasang earplug dengan benar, dari langkah pertama hingga selesai.'));
  out.push(BUL('Daftar kesalahan yang sering dilakukan pekerja saat memakai earplug, beserta cara memperbaikinya.'));
  out.push(SPASI());

  out.push(H2('5. Simulasi Risiko Pendengaran'));
  out.push(P('Fitur interaktif yang membantu pekerja memahami seberapa besar risiko kerusakan pendengaran mereka. Caranya:'));
  out.push(NUM(1, 'Masukkan angka tingkat kebisingan di tempat kerja (misalnya 90 desibel).'));
  out.push(NUM(2, 'Masukkan berapa jam per hari bekerja di lingkungan bising tersebut.'));
  out.push(NUM(3, 'Website langsung menghitung dan menampilkan persentase risiko serta saran yang perlu dilakukan.'));
  out.push(SPASI());

  out.push(H2('6. Kuis Cek Kepatuhan Diri'));
  out.push(P('Kuis sederhana untuk mengukur seberapa konsisten seorang pekerja dalam menggunakan earplug. Caranya:'));
  out.push(NUM(1, 'Jawab pertanyaan-pertanyaan yang muncul — pilih jawaban yang paling sesuai dengan kebiasaan.'));
  out.push(NUM(2, 'Setelah semua pertanyaan dijawab, akan muncul nilai dan kategori: Sangat Patuh, Cukup Patuh, atau Perlu Perhatian.'));
  out.push(NUM(3, 'Tersedia saran yang bisa dilakukan untuk meningkatkan kebiasaan memakai earplug.'));
  out.push(SPASI());

  out.push(H2('7. Halaman Pesan Motivasi Harian'));
  out.push(P('Halaman ini berisi pesan-pesan penyemangat yang mendorong pekerja untuk selalu memakai earplug. Ada dua jenis pesan:'));
  out.push(BUL('Pesan positif: kata-kata motivasi yang membangun semangat menjaga keselamatan diri.'));
  out.push(BUL('Pesan risiko: pengingat tentang bahaya jika tidak memakai earplug.'));
  out.push(BUL('Tombol "Tampilkan Pesan Acak" untuk mendapatkan satu pesan secara acak kapan saja.'));
  out.push(SPASI());

  out.push(H2('8. Halaman SOP Perusahaan'));
  out.push(P('Menampilkan tata cara resmi penggunaan earplug yang berlaku di perusahaan, mulai dari cara mendapatkan earplug hingga cara pelaporan jika ada masalah. Ditampilkan dalam bentuk kartu-kartu yang mudah dibaca.'));
  out.push(SPASI());

  out.push(H2('9. Halaman Testimoni'));
  out.push(P('Kumpulan cerita dan pengalaman nyata dari pekerja lain yang sudah merasakan manfaat menggunakan earplug dalam pekerjaan sehari-hari. Setiap cerita disertai nama, jabatan, dan penilaian bintang.'));
  out.push(SPASI(2));

  // ─────────────────────────────────────────
  //  BAB 3: PEKERJA (LOGIN + SURVEI)
  // ─────────────────────────────────────────
  out.push(H1('Bab 3 — Fitur untuk Pekerja (Login & Survei)'));
  out.push(SPASI());
  out.push(P('Selain membaca informasi secara bebas, pekerja juga dapat membuat akun dan masuk ke dalam sistem untuk mengisi survei keselamatan kerja. Hasil survei ini membantu perusahaan mengetahui kondisi nyata di lapangan.'));
  out.push(SPASI());

  out.push(H2('Cara Mendaftar dan Masuk'));
  out.push(NUM(1, 'Klik tombol "Daftar" atau "Masuk sebagai Pekerja" yang tersedia di website.'));
  out.push(NUM(2, 'Isi data diri: nama lengkap, nomor karyawan, dan buat kata sandi.'));
  out.push(NUM(3, 'Setelah terdaftar, pekerja dapat masuk kapan saja menggunakan nomor karyawan dan kata sandi.'));
  out.push(SPASI());

  out.push(H2('Fitur Setelah Masuk (Login)'));
  out.push(SPASI());

  out.push(H3('A. Isi Survei Keselamatan Kerja'));
  out.push(P('Pekerja dapat mengisi survei yang berisi pertanyaan seputar kondisi keselamatan di tempat kerja. Survei ini mencakup:'));
  out.push(BUL('Seberapa sering memakai earplug saat bekerja.'));
  out.push(BUL('Kondisi earplug yang tersedia di tempat kerja (apakah mudah didapat, layak pakai, dll.).'));
  out.push(BUL('Keluhan atau masalah pendengaran yang pernah dialami.'));
  out.push(BUL('Masukan atau saran untuk perbaikan keselamatan kerja di bagian masing-masing.'));
  out.push(SPASI());

  out.push(H3('B. Lihat Riwayat Survei'));
  out.push(P('Setelah mengisi survei, pekerja dapat melihat kembali jawaban-jawaban yang pernah diberikan di waktu sebelumnya. Ini berguna untuk memantau apakah kebiasaan keselamatan kerja sudah membaik dari waktu ke waktu.'));
  out.push(SPASI());

  out.push(H3('C. Ubah Data Diri'));
  out.push(P('Pekerja dapat memperbarui informasi akun seperti nama, bagian kerja, atau mengganti kata sandi jika diperlukan.'));
  out.push(SPASI());

  out.push(H3('D. Keluar dari Akun'));
  out.push(P('Setelah selesai, pekerja dapat keluar dari akun agar data tetap aman, terutama jika menggunakan komputer bersama.'));
  out.push(SPASI());

  out.push(BOX('Penting', 'Data survei yang diisi pekerja bersifat rahasia dan hanya dapat dilihat oleh admin. Pekerja tidak perlu khawatir jawabannya akan memengaruhi penilaian kerja.', BGIJO, HIJAU));
  out.push(SPASI(2));

  // ─────────────────────────────────────────
  //  BAB 4: ADMIN
  // ─────────────────────────────────────────
  out.push(H1('Bab 4 — Fitur untuk Admin / Pengelola'));
  out.push(SPASI());
  out.push(P('Admin adalah orang yang bertugas mengelola isi website SafeHear. Admin masuk melalui halaman khusus dengan nama pengguna dan kata sandi yang hanya diketahui oleh pengelola resmi.'));
  out.push(SPASI());
  out.push(BOX('Cara Masuk Admin', 'Buka alamat website lalu tambahkan /admin/login — masukkan nama pengguna dan kata sandi yang sudah diberikan.', 'FFF3E0', ORANGE));
  out.push(SPASI());

  out.push(H2('Ringkasan Fitur Admin'));
  out.push(SPASI());

  const fiturAdmin = [
    ['Menu', 'Apa yang Bisa Dilakukan'],
    ['Dasbor (Beranda Admin)', 'Melihat ringkasan jumlah data di semua bagian: berapa banyak testimoni, pesan motivasi, langkah panduan, dan soal kuis yang tersedia.'],
    ['Kelola Testimoni', 'Menambah, mengubah, atau menghapus cerita pengalaman pekerja. Admin juga menentukan mana yang boleh tampil di website dan mana yang ditampilkan di halaman utama.'],
    ['Kelola Pesan Motivasi', 'Menambah, mengubah, atau menghapus pesan-pesan motivasi harian beserta ikon yang mewakili setiap pesan.'],
    ['Kelola Panduan Cara Pakai', 'Mengatur langkah-langkah cara memakai earplug dan daftar kesalahan umum yang ditampilkan kepada pekerja.'],
    ['Kelola SOP Perusahaan', 'Mengatur tata cara resmi penggunaan earplug di perusahaan yang tampil di halaman Perusahaan.'],
    ['Kelola Soal Kuis', 'Menambah atau mengubah pertanyaan dalam kuis Cek Kepatuhan Diri, termasuk pilihan jawaban dan nilainya.'],
    ['Edit Teks Website', 'Mengubah kalimat atau paragraf yang tampil di berbagai halaman website tanpa perlu keahlian teknis.'],
    ['Kelola Skala Kebisingan', 'Mengatur data tingkat kebisingan yang ditampilkan dalam grafik berwarna di halaman Kebisingan.'],
    ['Lihat & Unduh Hasil Survei', 'Melihat semua jawaban survei yang dikirim oleh pekerja, dikelompokkan berdasarkan bagian atau periode waktu.'],
    ['Ganti Kata Sandi', 'Mengubah kata sandi akun admin untuk menjaga keamanan.'],
    ['Keluar', 'Mengakhiri sesi kerja dan kembali ke halaman masuk.'],
  ];

  out.push(TABEL2(fiturAdmin));
  out.push(SPASI(2));

  out.push(H2('Cara Kerja Admin Sehari-hari'));
  out.push(P('Berikut contoh tugas rutin yang biasanya dilakukan admin:'));
  out.push(BUL('Setiap ada testimoni baru dari pekerja, admin membuka menu Testimoni dan menyetujui agar tampil di website.'));
  out.push(BUL('Jika ada informasi baru tentang keselamatan kerja, admin memperbarui teks di halaman yang sesuai melalui menu Edit Teks Website.'));
  out.push(BUL('Setiap bulan, admin membuka menu Hasil Survei untuk melihat laporan kondisi keselamatan dari seluruh pekerja yang sudah mengisi.'));
  out.push(BUL('Jika ada pesan motivasi baru yang ingin ditambahkan, admin membuka menu Pesan Motivasi dan menambahkan pesan beserta ikonnya.'));
  out.push(SPASI(2));

  // ─────────────────────────────────────────
  //  BAB 5: PERBANDINGAN HAK AKSES
  // ─────────────────────────────────────────
  out.push(H1('Bab 5 — Siapa Bisa Apa?'));
  out.push(SPASI());
  out.push(P('Berikut rangkuman sederhana mengenai apa yang dapat dilakukan oleh masing-masing pengguna:'));
  out.push(SPASI());

  const hakAkses = [
    ['Yang Bisa Dilakukan', 'Pengunjung', 'Pekerja (Login)', 'Admin'],
    ['Membaca informasi kebisingan & earplug', '✅', '✅', '✅'],
    ['Menggunakan simulasi risiko pendengaran', '✅', '✅', '✅'],
    ['Mengerjakan kuis cek kepatuhan diri', '✅', '✅', '✅'],
    ['Membaca pesan motivasi harian', '✅', '✅', '✅'],
    ['Mengisi survei keselamatan kerja', '❌', '✅', '✅'],
    ['Melihat riwayat survei sendiri', '❌', '✅', '✅'],
    ['Melihat semua hasil survei pekerja', '❌', '❌', '✅'],
    ['Mengubah isi website', '❌', '❌', '✅'],
    ['Menyetujui atau menghapus testimoni', '❌', '❌', '✅'],
  ];

  // Buat tabel 4 kolom manual
  const COL = [4200, 1900, 2100, 1900];
  const tblRows = hakAkses.map((row, ri) => new TableRow({
    tableHeader: ri === 0,
    children: row.map((cell, ci) => {
      const isHeader = ri === 0;
      const isCheck  = cell === '✅';
      const isCross  = cell === '❌';
      const color    = isCheck ? HIJAU : isCross ? MERAH : (isHeader ? PUTIH : HITAM);
      const bg       = isHeader ? BIRU : ri % 2 === 0 ? 'F8F9FA' : PUTIH;
      return new TableCell({
        children: [new Paragraph({
          children: [new TextRun({ text: cell, bold: isHeader || ci === 0, size: isHeader ? 19 : 19, color })],
          alignment: ci === 0 ? AlignmentType.LEFT : AlignmentType.CENTER,
          spacing: { after: 0 },
        })],
        shading: { type: ShadingType.SOLID, color: bg },
        verticalAlign: VerticalAlign.CENTER,
        width: { size: COL[ci], type: WidthType.DXA },
        margins: { top: 100, bottom: 100, left: 140, right: 80 },
      });
    }),
  }));

  out.push(new Table({
    width: { size: 10100, type: WidthType.DXA },
    rows: tblRows,
    borders: {
      top:    { style: BorderStyle.SINGLE, size: 4, color: 'CED4DA' },
      bottom: { style: BorderStyle.SINGLE, size: 4, color: 'CED4DA' },
      left:   { style: BorderStyle.SINGLE, size: 4, color: 'CED4DA' },
      right:  { style: BorderStyle.SINGLE, size: 4, color: 'CED4DA' },
      insideH:{ style: BorderStyle.SINGLE, size: 2, color: 'CED4DA' },
      insideV:{ style: BorderStyle.SINGLE, size: 2, color: 'CED4DA' },
    },
  }));

  out.push(SPASI(3));
  out.push(GARIS());
  out.push(P([
    ITALIC('Dokumen Panduan Fungsi Aplikasi SafeHear — Versi 2.0, Juni 2025.  '),
    ITALIC('Dibuat untuk memudahkan pemahaman pengguna dari berbagai latar belakang.'),
  ], { center: true }));

  return out;
}

// ══════════════════════════════════════════════════════════
//   BUILD
// ══════════════════════════════════════════════════════════
async function main() {
  const doc = new Document({
    creator: 'SafeHear',
    title: 'Panduan Fungsi Aplikasi SafeHear',
    sections: [
      // Cover
      {
        properties: { page: { margin: { top: convertInchesToTwip(1.2), bottom: convertInchesToTwip(1.2), left: convertInchesToTwip(1.4), right: convertInchesToTwip(1.4) } } },
        children: cover(),
      },
      // Isi
      {
        properties: { page: { margin: { top: convertInchesToTwip(1), bottom: convertInchesToTwip(1), left: convertInchesToTwip(1.3), right: convertInchesToTwip(1.3) } } },
        headers: {
          default: new Header({
            children: [new Paragraph({
              children: [new TextRun({ text: 'SafeHear — Panduan Fungsi Aplikasi', size: 16, color: ABU })],
              border: { bottom: { style: BorderStyle.SINGLE, size: 2, color: 'CED4DA' } },
            })],
          }),
        },
        footers: {
          default: new Footer({
            children: [new Paragraph({
              children: [
                new TextRun({ text: 'Halaman ', size: 16, color: ABU }),
                new TextRun({ children: [PageNumber.CURRENT], size: 16, color: ABU }),
                new TextRun({ text: ' dari ', size: 16, color: ABU }),
                new TextRun({ children: [PageNumber.TOTAL_PAGES], size: 16, color: ABU }),
                new TextRun({ text: '   |   SafeHear — Keselamatan Pendengaran Industri Tekstil', size: 16, color: ABU }),
              ],
              alignment: AlignmentType.CENTER,
            })],
          }),
        },
        children: isi(),
      },
    ],
  });

  const buf = await Packer.toBuffer(doc);
  const out = 'Panduan_Fungsi_SafeHear_v2.docx';
  fs.writeFileSync(out, buf);
  console.log(`✅ ${out} — ${(buf.length / 1024).toFixed(1)} KB`);
}

main().catch(e => { console.error('❌', e); process.exit(1); });
