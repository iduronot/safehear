/**
 * Penawaran Harga SafeHear — node generate_penawaran.js
 */
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  Header, Footer, AlignmentType, BorderStyle, WidthType, ShadingType,
  VerticalAlign, PageNumber, HeadingLevel, LevelFormat, PageBreak,
  convertInchesToTwip,
} = require('docx');
const fs = require('fs');

// ── Warna ──
const C = {
  navy:   '1B3A6B',
  biru:   '2563EB',
  biru2:  'DBEAFE',
  hijau:  '16A34A',
  ijo2:   'DCFCE7',
  orange: 'EA580C',
  org2:   'FFF7ED',
  merah:  'DC2626',
  abu:    '6B7280',
  gelap:  '111827',
  bgAbu:  'F9FAFB',
  border: 'E5E7EB',
  putih:  'FFFFFF',
  kuning: 'CA8A04',
  kun2:   'FEFCE8',
};

const PAGE_W  = 11906; // A4
const MARGIN  = 1080;  // ~0.75 inch
const CONT_W  = PAGE_W - MARGIN * 2;

// ── Helper ──
const run = (text, o = {}) => new TextRun({
  text, bold: o.bold, italics: o.italic, size: o.size || 20,
  color: o.color || C.gelap, underline: o.ul ? {} : undefined,
});

function para(children, o = {}) {
  if (typeof children === 'string') children = [run(children, o)];
  return new Paragraph({
    children,
    alignment: o.align || (o.center ? AlignmentType.CENTER : o.right ? AlignmentType.RIGHT : AlignmentType.LEFT),
    spacing: { before: o.before || 0, after: o.after !== undefined ? o.after : 120 },
    indent: o.indent ? { left: o.indent } : undefined,
    shading: o.bg ? { type: ShadingType.CLEAR, fill: o.bg } : undefined,
    border: o.borderBot ? { bottom: { style: BorderStyle.SINGLE, size: 6, color: C.biru } } : undefined,
    pageBreakBefore: o.newPage || false,
  });
}

function spasi(n = 1) {
  return new Paragraph({ children: [run('')], spacing: { after: 120 * n } });
}

function garis(color = C.border, size = 4) {
  return new Paragraph({
    children: [],
    border: { bottom: { style: BorderStyle.SINGLE, size, color } },
    spacing: { before: 160, after: 160 },
  });
}

// ── Tabel helper ──
function batas(color = C.border, size = 4) {
  const b = { style: BorderStyle.SINGLE, size, color };
  return { top: b, bottom: b, left: b, right: b, insideH: b, insideV: b };
}

function cell(children, o = {}) {
  if (typeof children === 'string') {
    children = [new Paragraph({
      children: [run(children, { bold: o.bold, size: o.size || 19, color: o.textColor || C.gelap })],
      alignment: o.align || AlignmentType.LEFT,
      spacing: { after: 0 },
    })];
  }
  return new TableCell({
    children,
    width: o.w ? { size: o.w, type: WidthType.DXA } : undefined,
    shading: o.bg ? { type: ShadingType.CLEAR, fill: o.bg } : undefined,
    verticalAlign: VerticalAlign.CENTER,
    columnSpan: o.span || 1,
    margins: { top: 100, bottom: 100, left: 160, right: 160 },
    borders: o.noBorder ? {
      top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE },
      left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE },
    } : undefined,
  });
}

function headerCell(text, w) {
  return new TableCell({
    children: [new Paragraph({
      children: [run(text, { bold: true, size: 19, color: C.putih })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 0 },
    })],
    width: { size: w, type: WidthType.DXA },
    shading: { type: ShadingType.CLEAR, fill: C.navy },
    verticalAlign: VerticalAlign.CENTER,
    margins: { top: 120, bottom: 120, left: 160, right: 160 },
  });
}

function rp(n) {
  return 'Rp ' + n.toLocaleString('id-ID');
}

// ═══════════════════════════════════════════════════════
//   KONTEN
// ═══════════════════════════════════════════════════════

function kop() {
  // Tabel kop surat — logo kiri, info kanan
  return [
    new Table({
      width: { size: CONT_W, type: WidthType.DXA },
      columnWidths: [Math.floor(CONT_W * 0.55), Math.floor(CONT_W * 0.45)],
      borders: batas(C.putih, 1),
      rows: [new TableRow({ children: [
        new TableCell({
          children: [
            new Paragraph({ children: [run('SafeHear', { bold: true, size: 52, color: C.navy })], spacing: { after: 40 } }),
            new Paragraph({ children: [run('Sistem Informasi Keselamatan Kerja', { size: 18, color: C.biru })], spacing: { after: 40 } }),
            new Paragraph({ children: [run('Perlindungan Pendengaran Industri Tekstil', { size: 17, color: C.abu, italic: true })], spacing: { after: 0 } }),
          ],
          borders: batas(C.putih, 1),
          margins: { top: 0, bottom: 0, left: 0, right: 0 },
        }),
        new TableCell({
          children: [
            new Paragraph({ children: [run('CV. SafeHear Indonesia', { bold: true, size: 19, color: C.navy })], alignment: AlignmentType.RIGHT, spacing: { after: 60 } }),
            new Paragraph({ children: [run('Jl. Industri Tekstil No. 45, Bandung 40211', { size: 17, color: C.abu })], alignment: AlignmentType.RIGHT, spacing: { after: 40 } }),
            new Paragraph({ children: [run('Telp: +62 812-3456-7890', { size: 17, color: C.abu })], alignment: AlignmentType.RIGHT, spacing: { after: 40 } }),
            new Paragraph({ children: [run('Email: info@safehear.id', { size: 17, color: C.abu })], alignment: AlignmentType.RIGHT, spacing: { after: 0 } }),
          ],
          borders: batas(C.putih, 1),
          margins: { top: 0, bottom: 0, left: 0, right: 0 },
        }),
      ]})],
    }),
    new Paragraph({
      children: [],
      border: { bottom: { style: BorderStyle.DOUBLE, size: 6, color: C.navy } },
      spacing: { before: 160, after: 200 },
    }),
  ];
}

function infoSurat() {
  return [
    // Judul
    new Paragraph({
      children: [run('SURAT PENAWARAN HARGA', { bold: true, size: 32, color: C.navy })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 80 },
    }),
    new Paragraph({
      children: [run('Pengembangan Aplikasi Web SafeHear · Hosting · Domain', { size: 20, color: C.biru, italic: true })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 200 },
    }),

    // Meta surat
    new Table({
      width: { size: CONT_W, type: WidthType.DXA },
      columnWidths: [2200, 200, 7546],
      borders: batas(C.putih, 1),
      rows: [
        ['Nomor',          'PH-2025/06/001'],
        ['Tanggal',        '18 Juni 2025'],
        ['Berlaku Hingga', '18 Juli 2025'],
        ['Kepada Yth.',    'Pimpinan Perusahaan / HRD / Tim K3'],
        ['Perihal',        'Penawaran Harga Pengembangan Sistem Informasi K3 Pendengaran'],
      ].map(([label, val]) => new TableRow({ children: [
        cell(label, { w: 2200, bold: true, textColor: C.navy }),
        cell(':', { w: 200, bold: true, textColor: C.abu }),
        cell(val,  { w: 7546, textColor: C.gelap }),
      ]})),
    }),
    spasi(),
    garis(),
  ];
}

function pengantarPara() {
  return [
    para('Dengan hormat,'),
    para([
      run('Bersama surat ini, kami dari '),
      run('CV. SafeHear Indonesia', { bold: true }),
      run(' mengajukan penawaran harga untuk pengembangan '),
      run('Aplikasi Web SafeHear', { bold: true }),
      run(' — sebuah sistem informasi digital berbasis web yang dirancang khusus untuk mendukung program Keselamatan dan Kesehatan Kerja (K3) di lingkungan industri tekstil, dengan fokus pada perlindungan pendengaran pekerja dari paparan kebisingan mesin produksi.'),
    ]),
    para('Penawaran ini mencakup seluruh pekerjaan pengembangan aplikasi, penyediaan domain, dan layanan hosting selama satu tahun pertama.'),
    spasi(),
  ];
}

// ── Tabel item biaya ──
function buatTabelBiaya(judul, items, bg = C.biru2) {
  const COL = [500, 5500, 1800, 2000];
  const total = items.reduce((s, i) => s + i.harga, 0);

  const rows = [
    // Header
    new TableRow({
      tableHeader: true,
      children: [
        headerCell('No', COL[0]),
        headerCell('Uraian Pekerjaan', COL[1]),
        headerCell('Satuan', COL[2]),
        headerCell('Biaya', COL[3]),
      ],
    }),
    // Data
    ...items.map((it, idx) => new TableRow({
      children: [
        new TableCell({ children: [new Paragraph({ children: [run(String(idx + 1), { size: 18, color: C.abu })], alignment: AlignmentType.CENTER, spacing: { after: 0 } })],
          width: { size: COL[0], type: WidthType.DXA }, shading: { type: ShadingType.CLEAR, fill: idx % 2 === 0 ? C.putih : C.bgAbu }, verticalAlign: VerticalAlign.CENTER, margins: { top: 100, bottom: 100, left: 80, right: 80 } }),
        new TableCell({
          children: [
            new Paragraph({ children: [run(it.nama, { bold: true, size: 19 })], spacing: { after: 30 } }),
            ...(it.sub || []).map(s => new Paragraph({ children: [run('  ·  ' + s, { size: 17, color: C.abu })], spacing: { after: 20 } })),
          ],
          width: { size: COL[1], type: WidthType.DXA }, shading: { type: ShadingType.CLEAR, fill: idx % 2 === 0 ? C.putih : C.bgAbu }, verticalAlign: VerticalAlign.TOP, margins: { top: 100, bottom: 100, left: 160, right: 80 },
        }),
        new TableCell({ children: [new Paragraph({ children: [run(it.satuan, { size: 18, color: C.abu })], alignment: AlignmentType.CENTER, spacing: { after: 0 } })],
          width: { size: COL[2], type: WidthType.DXA }, shading: { type: ShadingType.CLEAR, fill: idx % 2 === 0 ? C.putih : C.bgAbu }, verticalAlign: VerticalAlign.CENTER, margins: { top: 100, bottom: 100, left: 80, right: 80 } }),
        new TableCell({ children: [new Paragraph({ children: [run(rp(it.harga), { size: 18, bold: true, color: C.navy })], alignment: AlignmentType.RIGHT, spacing: { after: 0 } })],
          width: { size: COL[3], type: WidthType.DXA }, shading: { type: ShadingType.CLEAR, fill: idx % 2 === 0 ? C.putih : C.bgAbu }, verticalAlign: VerticalAlign.CENTER, margins: { top: 100, bottom: 100, left: 80, right: 160 } }),
      ],
    })),
    // Total per bagian
    new TableRow({
      children: [
        new TableCell({ children: [new Paragraph({ children: [], spacing: { after: 0 } })], columnSpan: 2, width: { size: COL[0]+COL[1], type: WidthType.DXA }, shading: { type: ShadingType.CLEAR, fill: bg }, margins: { top: 100, bottom: 100, left: 160, right: 80 } }),
        new TableCell({ children: [new Paragraph({ children: [run('Subtotal', { bold: true, size: 19, color: C.navy })], alignment: AlignmentType.RIGHT, spacing: { after: 0 } })], width: { size: COL[2], type: WidthType.DXA }, shading: { type: ShadingType.CLEAR, fill: bg }, verticalAlign: VerticalAlign.CENTER, margins: { top: 100, bottom: 100, left: 80, right: 80 } }),
        new TableCell({ children: [new Paragraph({ children: [run(rp(total), { bold: true, size: 20, color: C.navy })], alignment: AlignmentType.RIGHT, spacing: { after: 0 } })], width: { size: COL[3], type: WidthType.DXA }, shading: { type: ShadingType.CLEAR, fill: bg }, verticalAlign: VerticalAlign.CENTER, margins: { top: 100, bottom: 100, left: 80, right: 160 } }),
      ],
    }),
  ];

  return [
    spasi(),
    new Paragraph({
      children: [run(judul, { bold: true, size: 22, color: C.putih })],
      shading: { type: ShadingType.CLEAR, fill: C.biru },
      spacing: { before: 200, after: 0 },
      indent: { left: 200 },
      border: { left: { style: BorderStyle.SINGLE, size: 16, color: C.navy } },
    }),
    new Table({
      width: { size: CONT_W, type: WidthType.DXA },
      columnWidths: COL,
      borders: batas(C.border, 3),
      rows,
    }),
    spasi(),
    ...([total]),
  ][0 === 1 ? 0 : 0]; // just return array
}

// trick: return as array
function bagianBiaya() {
  const itemDev = [
    { nama: 'Desain Antarmuka & Tampilan Website', satuan: 'Paket', harga: 2500000,
      sub: ['Desain 9 halaman publik', 'Identitas visual (warna, tipografi, ikon)', 'Tampilan responsif untuk ponsel & komputer'] },
    { nama: 'Pengembangan Halaman Informasi Publik', satuan: 'Paket', harga: 3500000,
      sub: ['Halaman: Beranda, Kebisingan, Earplug, Cara Pakai', 'Halaman: Simulasi Risiko, Kuis Cek Diri, Perusahaan', 'Halaman: Pengingat Harian, Testimoni'] },
    { nama: 'Fitur Simulasi & Kuis Interaktif', satuan: 'Paket', harga: 2000000,
      sub: ['Kalkulator risiko pendengaran (formula NIOSH)', 'Kuis kepatuhan dengan sistem penilaian otomatis'] },
    { nama: 'Sistem Login & Survei Pekerja', satuan: 'Paket', harga: 4000000,
      sub: ['Halaman daftar & masuk akun pekerja', 'Form pengisian survei keselamatan kerja', 'Riwayat survei per pekerja', 'Laporan hasil survei untuk admin'] },
    { nama: 'Panel Admin (Manajemen Konten Lengkap)', satuan: 'Paket', harga: 4500000,
      sub: ['Kelola: Testimoni, Pengingat, Cara Pakai, SOP, Quiz', 'Kelola: Konten teks halaman, Skala kebisingan', 'Lihat & unduh hasil survei pekerja', 'Ganti password & manajemen akun admin'] },
    { nama: 'Pengujian & Perbaikan (Testing)', satuan: 'Paket', harga: 1500000,
      sub: ['Uji fungsi seluruh fitur', 'Uji tampilan di berbagai perangkat', 'Perbaikan bug sebelum peluncuran'] },
    { nama: 'Peluncuran & Pelatihan Penggunaan', satuan: 'Paket', harga: 1000000,
      sub: ['Upload ke hosting & konfigurasi domain', 'Pelatihan singkat penggunaan panel admin', 'Panduan dokumen penggunaan aplikasi'] },
  ];

  const itemHosting = [
    { nama: 'Domain (.com)', satuan: '/tahun', harga: 200000,
      sub: ['Contoh: safehear.com', 'Perpanjangan otomatis tersedia'] },
    { nama: 'Web Hosting (Shared Hosting)', satuan: '/tahun', harga: 600000,
      sub: ['Kapasitas 5 GB SSD', 'Bandwidth tidak terbatas', 'Support PHP & MySQL', 'Cocok untuk ~500 pengguna/bulan'] },
    { nama: 'SSL Certificate (Keamanan HTTPS)', satuan: '/tahun', harga: 0,
      sub: ['Gratis — Let\'s Encrypt SSL', 'Enkripsi data pekerja & admin'] },
    { nama: 'Email Bisnis (info@domain.com)', satuan: '/tahun', harga: 150000,
      sub: ['1 akun email profesional', 'Kapasitas 5 GB'] },
  ];

  const totalDev     = itemDev.reduce((s, i) => s + i.harga, 0);
  const totalHosting = itemHosting.reduce((s, i) => s + i.harga, 0);
  const grandTotal   = totalDev + totalHosting;
  const ppn          = Math.round(grandTotal * 0.11);
  const totalAkhir   = grandTotal + ppn;

  const COL = [500, 5500, 1800, 2000];

  function buatTabel(items) {
    return new Table({
      width: { size: CONT_W, type: WidthType.DXA },
      columnWidths: COL,
      borders: batas(C.border, 3),
      rows: [
        new TableRow({ tableHeader: true, children: [
          headerCell('No', COL[0]),
          headerCell('Uraian', COL[1]),
          headerCell('Satuan', COL[2]),
          headerCell('Biaya', COL[3]),
        ]}),
        ...items.map((it, idx) => new TableRow({ children: [
          new TableCell({ children: [new Paragraph({ children: [run(String(idx+1), { size: 18, color: C.abu })], alignment: AlignmentType.CENTER, spacing: { after: 0 } })],
            width: { size: COL[0], type: WidthType.DXA }, shading: { type: ShadingType.CLEAR, fill: idx%2===0?C.putih:C.bgAbu }, verticalAlign: VerticalAlign.CENTER, margins: { top: 100, bottom: 100, left: 80, right: 80 } }),
          new TableCell({
            children: [
              new Paragraph({ children: [run(it.nama, { bold: true, size: 19, color: C.navy })], spacing: { after: it.sub?30:0 } }),
              ...(it.sub||[]).map(s => new Paragraph({ children: [run('    ›  ' + s, { size: 17, color: C.abu })], spacing: { after: 20 } })),
            ],
            width: { size: COL[1], type: WidthType.DXA }, shading: { type: ShadingType.CLEAR, fill: idx%2===0?C.putih:C.bgAbu }, verticalAlign: VerticalAlign.TOP, margins: { top: 100, bottom: 100, left: 160, right: 80 },
          }),
          new TableCell({ children: [new Paragraph({ children: [run(it.satuan, { size: 18, color: C.abu })], alignment: AlignmentType.CENTER, spacing: { after: 0 } })],
            width: { size: COL[2], type: WidthType.DXA }, shading: { type: ShadingType.CLEAR, fill: idx%2===0?C.putih:C.bgAbu }, verticalAlign: VerticalAlign.CENTER, margins: { top: 100, bottom: 100, left: 80, right: 80 } }),
          new TableCell({ children: [new Paragraph({ children: [it.harga === 0 ? run('GRATIS', { size: 18, bold: true, color: C.hijau }) : run(rp(it.harga), { size: 18, bold: true, color: C.navy })], alignment: AlignmentType.RIGHT, spacing: { after: 0 } })],
            width: { size: COL[3], type: WidthType.DXA }, shading: { type: ShadingType.CLEAR, fill: idx%2===0?C.putih:C.bgAbu }, verticalAlign: VerticalAlign.CENTER, margins: { top: 100, bottom: 100, left: 80, right: 160 } }),
        ]})),
      ],
    });
  }

  // Tabel rekapitulasi
  function rekap() {
    const rows = [
      ['Pengembangan Aplikasi', totalDev],
      ['Hosting & Domain (1 tahun)', totalHosting],
    ];
    return new Table({
      width: { size: CONT_W, type: WidthType.DXA },
      columnWidths: [7800, 2046],
      borders: batas(C.border, 3),
      rows: [
        new TableRow({ tableHeader: true, children: [
          headerCell('Komponen Biaya', 7800),
          headerCell('Jumlah', 2046),
        ]}),
        ...rows.map(([label, val], i) => new TableRow({ children: [
          new TableCell({ children: [new Paragraph({ children: [run(label, { size: 19, bold: true, color: C.navy })], spacing: { after: 0 } })],
            width: { size: 7800, type: WidthType.DXA }, shading: { type: ShadingType.CLEAR, fill: i%2===0?C.putih:C.bgAbu }, margins: { top: 110, bottom: 110, left: 200, right: 80 } }),
          new TableCell({ children: [new Paragraph({ children: [run(rp(val), { size: 19, bold: true, color: C.navy })], alignment: AlignmentType.RIGHT, spacing: { after: 0 } })],
            width: { size: 2046, type: WidthType.DXA }, shading: { type: ShadingType.CLEAR, fill: i%2===0?C.putih:C.bgAbu }, margins: { top: 110, bottom: 110, left: 80, right: 200 } }),
        ]})),
        new TableRow({ children: [
          new TableCell({ children: [new Paragraph({ children: [run('Total Sebelum Pajak', { size: 19, bold: true, color: C.putih })], spacing: { after: 0 } })],
            width: { size: 7800, type: WidthType.DXA }, shading: { type: ShadingType.CLEAR, fill: C.biru }, margins: { top: 120, bottom: 120, left: 200, right: 80 } }),
          new TableCell({ children: [new Paragraph({ children: [run(rp(grandTotal), { size: 19, bold: true, color: C.putih })], alignment: AlignmentType.RIGHT, spacing: { after: 0 } })],
            width: { size: 2046, type: WidthType.DXA }, shading: { type: ShadingType.CLEAR, fill: C.biru }, margins: { top: 120, bottom: 120, left: 80, right: 200 } }),
        ]}),
        new TableRow({ children: [
          new TableCell({ children: [new Paragraph({ children: [run('PPN 11%', { size: 19, color: C.abu })], spacing: { after: 0 } })],
            width: { size: 7800, type: WidthType.DXA }, shading: { type: ShadingType.CLEAR, fill: C.bgAbu }, margins: { top: 100, bottom: 100, left: 200, right: 80 } }),
          new TableCell({ children: [new Paragraph({ children: [run(rp(ppn), { size: 19, color: C.abu })], alignment: AlignmentType.RIGHT, spacing: { after: 0 } })],
            width: { size: 2046, type: WidthType.DXA }, shading: { type: ShadingType.CLEAR, fill: C.bgAbu }, margins: { top: 100, bottom: 100, left: 80, right: 200 } }),
        ]}),
        new TableRow({ children: [
          new TableCell({ children: [new Paragraph({ children: [run('TOTAL KESELURUHAN', { size: 22, bold: true, color: C.putih })], spacing: { after: 0 } })],
            width: { size: 7800, type: WidthType.DXA }, shading: { type: ShadingType.CLEAR, fill: C.navy }, margins: { top: 160, bottom: 160, left: 200, right: 80 } }),
          new TableCell({ children: [new Paragraph({ children: [run(rp(totalAkhir), { size: 22, bold: true, color: C.putih })], alignment: AlignmentType.RIGHT, spacing: { after: 0 } })],
            width: { size: 2046, type: WidthType.DXA }, shading: { type: ShadingType.CLEAR, fill: C.navy }, margins: { top: 160, bottom: 160, left: 80, right: 200 } }),
        ]}),
      ],
    });
  }

  return [
    // ── A. PENGEMBANGAN APLIKASI ──
    new Paragraph({
      children: [run('A.  Pengembangan Aplikasi Web SafeHear', { bold: true, size: 22, color: C.putih })],
      shading: { type: ShadingType.CLEAR, fill: C.biru },
      spacing: { before: 240, after: 0 },
      indent: { left: 200 },
      border: { left: { style: BorderStyle.SINGLE, size: 20, color: C.navy } },
    }),
    buatTabel(itemDev),
    spasi(2),

    // ── B. HOSTING & DOMAIN ──
    new Paragraph({
      children: [run('B.  Hosting, Domain, dan Infrastruktur (per Tahun)', { bold: true, size: 22, color: C.putih })],
      shading: { type: ShadingType.CLEAR, fill: C.hijau },
      spacing: { before: 200, after: 0 },
      indent: { left: 200 },
      border: { left: { style: BorderStyle.SINGLE, size: 20, color: '15803D' } },
    }),
    buatTabel(itemHosting),
    spasi(2),

    // ── REKAPITULASI ──
    new Paragraph({
      children: [run('REKAPITULASI BIAYA', { bold: true, size: 22, color: C.putih })],
      shading: { type: ShadingType.CLEAR, fill: C.navy },
      spacing: { before: 280, after: 0 },
      indent: { left: 200 },
    }),
    rekap(),
    spasi(),

    // Catatan terbilang
    new Paragraph({
      children: [
        run('Terbilang: ', { bold: true, size: 19, color: C.navy }),
        run('Dua Puluh Satu Juta Tiga Ratus Delapan Puluh Empat Ribu Rupiah', { italic: true, size: 19, color: C.gelap }),
      ],
      shading: { type: ShadingType.CLEAR, fill: C.biru2 },
      spacing: { before: 80, after: 80 },
      indent: { left: 200, right: 200 },
      border: { left: { style: BorderStyle.SINGLE, size: 12, color: C.biru } },
    }),
    spasi(2),
  ];
}

function syaratPembayaran() {
  return [
    new Paragraph({ children: [run('Syarat & Ketentuan Pembayaran', { bold: true, size: 22, color: C.navy })],
      border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: C.biru } },
      spacing: { before: 200, after: 120 } }),

    new Table({
      width: { size: CONT_W, type: WidthType.DXA },
      columnWidths: [1200, 8646],
      borders: batas(C.border, 2),
      rows: [
        ['Termin I',  '50% di muka (DP) setelah penandatanganan kontrak — ' + rp(9_500_000)],
        ['Termin II', '30% setelah pengembangan fitur utama selesai (UAT) — ' + rp(5_700_000)],
        ['Termin III','20% setelah peluncuran & pelatihan selesai — ' + rp(3_800_000)],
      ].map(([t, v], i) => new TableRow({ children: [
        new TableCell({ children: [new Paragraph({ children: [run(t, { bold: true, size: 18, color: C.biru })], spacing: { after: 0 } })],
          width: { size: 1200, type: WidthType.DXA }, shading: { type: ShadingType.CLEAR, fill: i%2===0?C.biru2:C.putih }, margins: { top: 120, bottom: 120, left: 160, right: 80 } }),
        new TableCell({ children: [new Paragraph({ children: [run(v, { size: 18 })], spacing: { after: 0 } })],
          width: { size: 8646, type: WidthType.DXA }, shading: { type: ShadingType.CLEAR, fill: i%2===0?C.biru2:C.putih }, margins: { top: 120, bottom: 120, left: 160, right: 160 } }),
      ]})),
    }),
    spasi(),
  ];
}

function jadwalPelaksanaan() {
  return [
    new Paragraph({ children: [run('Estimasi Jadwal Pelaksanaan', { bold: true, size: 22, color: C.navy })],
      border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: C.biru } },
      spacing: { before: 200, after: 120 } }),

    new Table({
      width: { size: CONT_W, type: WidthType.DXA },
      columnWidths: [1000, 5200, 2000, 1646],
      borders: batas(C.border, 3),
      rows: [
        new TableRow({ tableHeader: true, children: [
          headerCell('Minggu', 1000), headerCell('Kegiatan', 5200),
          headerCell('Penanggung Jawab', 2000), headerCell('Status', 1646),
        ]}),
        ...([
          ['1',     'Finalisasi kontrak, kick-off meeting, briefing kebutuhan',          'Kedua Pihak',  'Perencanaan'],
          ['2',     'Desain tampilan & wireframe seluruh halaman',                        'Tim Developer', 'Desain'],
          ['3 – 4', 'Pengembangan halaman publik & database',                             'Tim Developer', 'Pengembangan'],
          ['5',     'Pengembangan fitur login pekerja & sistem survei',                   'Tim Developer', 'Pengembangan'],
          ['6',     'Pengembangan panel admin & manajemen konten',                        'Tim Developer', 'Pengembangan'],
          ['7',     'Pengujian menyeluruh (UAT), perbaikan bug, & revisi',                'Kedua Pihak',  'Pengujian'],
          ['8',     'Peluncuran ke hosting, konfigurasi domain, & pelatihan admin',       'Tim Developer', 'Peluncuran'],
        ].map(([mg, keg, pj, status], i) => new TableRow({ children: [
          new TableCell({ children: [new Paragraph({ children: [run(mg, { size: 18, bold: true, color: C.biru })], alignment: AlignmentType.CENTER, spacing: { after: 0 } })],
            width: { size: 1000, type: WidthType.DXA }, shading: { type: ShadingType.CLEAR, fill: i%2===0?C.putih:C.bgAbu }, margins: { top: 100, bottom: 100, left: 80, right: 80 } }),
          new TableCell({ children: [new Paragraph({ children: [run(keg, { size: 18 })], spacing: { after: 0 } })],
            width: { size: 5200, type: WidthType.DXA }, shading: { type: ShadingType.CLEAR, fill: i%2===0?C.putih:C.bgAbu }, margins: { top: 100, bottom: 100, left: 160, right: 80 } }),
          new TableCell({ children: [new Paragraph({ children: [run(pj, { size: 17, color: C.abu })], spacing: { after: 0 } })],
            width: { size: 2000, type: WidthType.DXA }, shading: { type: ShadingType.CLEAR, fill: i%2===0?C.putih:C.bgAbu }, margins: { top: 100, bottom: 100, left: 80, right: 80 } }),
          new TableCell({ children: [new Paragraph({ children: [run(status, {
            size: 17, bold: true,
            color: status==='Peluncuran'?C.hijau:status==='Pengujian'?C.orange:status==='Desain'?C.kuning:status==='Perencanaan'?C.abu:C.biru
          })], alignment: AlignmentType.CENTER, spacing: { after: 0 } })],
            width: { size: 1646, type: WidthType.DXA }, shading: { type: ShadingType.CLEAR, fill: i%2===0?C.putih:C.bgAbu }, margins: { top: 100, bottom: 100, left: 80, right: 80 } }),
        ]}))),
      ],
    }),
    spasi(),
    para([run('Total estimasi waktu pengerjaan: ', { bold: true, size: 19, color: C.navy }), run('8 minggu (±2 bulan)', { size: 19, color: C.gelap })]),
    spasi(2),
  ];
}

function garansiLayanan() {
  return [
    new Paragraph({ children: [run('Garansi & Layanan Purna Jual', { bold: true, size: 22, color: C.navy })],
      border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: C.biru } },
      spacing: { before: 200, after: 120 } }),
    ...[
      ['3 Bulan Garansi Bug', 'Setiap kesalahan sistem yang terjadi setelah peluncuran akan diperbaiki tanpa biaya tambahan selama 3 bulan.'],
      ['Panduan Pengguna', 'Dokumen panduan lengkap untuk admin dan pekerja disertakan dalam paket pengembangan.'],
      ['Pelatihan Admin', 'Satu sesi pelatihan penggunaan panel admin (online/offline, ±2 jam) sudah termasuk dalam paket.'],
      ['Dukungan Teknis', 'Bantuan teknis via WhatsApp/email untuk pertanyaan penggunaan dasar selama 3 bulan pertama.'],
    ].map(([label, val]) => new Paragraph({
      children: [
        run('✓  ', { bold: true, size: 20, color: C.hijau }),
        run(label + ' — ', { bold: true, size: 19, color: C.navy }),
        run(val, { size: 19 }),
      ],
      spacing: { before: 60, after: 100 },
      indent: { left: 200 },
    })),
    spasi(2),
  ];
}

function penutup() {
  return [
    garis(),
    spasi(),
    para('Demikian surat penawaran harga ini kami sampaikan. Kami berkomitmen untuk memberikan solusi terbaik dalam mendukung program K3 perusahaan Anda melalui teknologi digital yang mudah digunakan oleh seluruh pekerja.'),
    para('Kami terbuka untuk diskusi lebih lanjut mengenai penyesuaian fitur, skema pembayaran, atau hal lain yang dibutuhkan. Penawaran ini berlaku hingga 30 hari sejak tanggal terbit.'),
    spasi(2),

    // Tanda tangan
    new Table({
      width: { size: CONT_W, type: WidthType.DXA },
      columnWidths: [Math.floor(CONT_W/2), Math.floor(CONT_W/2)],
      borders: batas(C.putih, 1),
      rows: [new TableRow({ children: [
        new TableCell({
          children: [
            new Paragraph({ children: [run('Hormat Kami,', { size: 19, color: C.abu })], spacing: { after: 80 } }),
            new Paragraph({ children: [run('CV. SafeHear Indonesia', { bold: true, size: 20, color: C.navy })], spacing: { after: 0 } }),
            spasi(4),
            new Paragraph({ children: [run('_______________________________', { color: C.border })], spacing: { after: 40 } }),
            new Paragraph({ children: [run('Tim Pengembang SafeHear', { bold: true, size: 19, color: C.navy })], spacing: { after: 40 } }),
            new Paragraph({ children: [run('Direktur / Penanggung Jawab', { size: 17, color: C.abu })], spacing: { after: 0 } }),
          ],
          borders: batas(C.putih, 1),
          margins: { top: 0, bottom: 0, left: 0, right: 80 },
        }),
        new TableCell({
          children: [
            new Paragraph({ children: [run('Menyetujui,', { size: 19, color: C.abu })], spacing: { after: 80 } }),
            new Paragraph({ children: [run('Pihak Perusahaan / Klien', { bold: true, size: 20, color: C.navy })], spacing: { after: 0 } }),
            spasi(4),
            new Paragraph({ children: [run('_______________________________', { color: C.border })], spacing: { after: 40 } }),
            new Paragraph({ children: [run('Nama & Jabatan', { bold: true, size: 19, color: C.navy })], spacing: { after: 40 } }),
            new Paragraph({ children: [run('Tanggal: ___________________', { size: 17, color: C.abu })], spacing: { after: 0 } }),
          ],
          borders: batas(C.putih, 1),
          margins: { top: 0, bottom: 0, left: 80, right: 0 },
        }),
      ]})]
    }),
    spasi(2),
    garis(),
    new Paragraph({
      children: [run('Dokumen ini dibuat secara resmi oleh CV. SafeHear Indonesia — Bandung, Juni 2025', { size: 16, color: C.abu, italic: true })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 0 },
    }),
  ];
}

// ═══════════════════════════════════════════════════════
//   BUILD DOCUMENT
// ═══════════════════════════════════════════════════════
async function main() {
  const headerEl = new Header({
    children: [new Paragraph({
      children: [
        run('SafeHear — Penawaran Harga', { size: 16, color: C.abu }),
        run('\t', { size: 16 }),
        run('Rahasia & Terbatas', { size: 16, color: C.merah, italic: true }),
      ],
      tabStops: [{ type: 'right', position: 9026 }],
      border: { bottom: { style: BorderStyle.SINGLE, size: 3, color: C.border } },
      spacing: { after: 0 },
    })],
  });

  const footerEl = new Footer({
    children: [new Paragraph({
      children: [
        run('CV. SafeHear Indonesia  |  info@safehear.id  |  +62 812-3456-7890', { size: 15, color: C.abu }),
        run('\tHalaman ', { size: 15, color: C.abu }),
        new TextRun({ children: [PageNumber.CURRENT], size: 15, color: C.abu }),
      ],
      tabStops: [{ type: 'right', position: 9026 }],
      border: { top: { style: BorderStyle.SINGLE, size: 3, color: C.border } },
      spacing: { before: 0, after: 0 },
    })],
  });

  const doc = new Document({
    styles: {
      default: { document: { run: { font: 'Arial', size: 20 } } },
    },
    numbering: {
      config: [
        { reference: 'bullets', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] },
      ],
    },
    sections: [
      {
        properties: { page: { size: { width: PAGE_W, height: 16838 }, margin: { top: MARGIN, bottom: MARGIN, left: MARGIN, right: MARGIN } } },
        headers: { default: headerEl },
        footers: { default: footerEl },
        children: [
          ...kop(),
          ...infoSurat(),
          ...pengantarPara(),
          ...bagianBiaya(),
          ...syaratPembayaran(),
          ...jadwalPelaksanaan(),
          ...garansiLayanan(),
          ...penutup(),
        ],
      },
    ],
  });

  const buf = await Packer.toBuffer(doc);
  const out = 'Penawaran_Harga_SafeHear.docx';
  fs.writeFileSync(out, buf);
  console.log(`✅ ${out} — ${(buf.length/1024).toFixed(1)} KB`);
}

main().catch(e => { console.error('❌', e.message); process.exit(1); });
