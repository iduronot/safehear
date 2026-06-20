// Generate favicon.ico (1x1 placeholder agar browser tidak error 404 /favicon.ico)
// Browser modern pakai SVG, tapi /favicon.ico tetap dicari otomatis oleh browser
const fs = require('fs');
const path = require('path');

// ICO header untuk 16x16 dan 32x32 — berisi pixel biru #2563eb
// Kita buat ICO sederhana 16x16 satu frame
// Format ICO: ICONDIR + ICONDIRENTRY + BMP data

function makeIco() {
  // BMP 16x16, 24-bit
  const w = 32, h = 32;
  const pixelDataSize = w * h * 4; // BGRA
  const bmpHeaderSize = 40;
  const totalBmpSize = bmpHeaderSize + pixelDataSize;

  const buf = Buffer.alloc(6 + 16 + totalBmpSize);
  let o = 0;

  // ICONDIR
  buf.writeUInt16LE(0, o); o += 2;       // reserved
  buf.writeUInt16LE(1, o); o += 2;       // type: 1=ICO
  buf.writeUInt16LE(1, o); o += 2;       // count: 1 image

  // ICONDIRENTRY
  buf.writeUInt8(w, o); o++;             // width
  buf.writeUInt8(h, o); o++;             // height
  buf.writeUInt8(0, o); o++;             // color count
  buf.writeUInt8(0, o); o++;             // reserved
  buf.writeUInt16LE(1, o); o += 2;       // planes
  buf.writeUInt16LE(32, o); o += 2;      // bit count
  buf.writeUInt32LE(totalBmpSize, o); o += 4;  // size of image data
  buf.writeUInt32LE(22, o); o += 4;      // offset to image data (6+16=22)

  // BITMAPINFOHEADER
  buf.writeUInt32LE(40, o); o += 4;      // header size
  buf.writeInt32LE(w, o); o += 4;        // width
  buf.writeInt32LE(h * 2, o); o += 4;   // height * 2 (ICO convention)
  buf.writeUInt16LE(1, o); o += 2;       // planes
  buf.writeUInt16LE(32, o); o += 2;      // bit count
  buf.writeUInt32LE(0, o); o += 4;       // compression: none
  buf.writeUInt32LE(pixelDataSize, o); o += 4;
  buf.writeInt32LE(0, o); o += 4;
  buf.writeInt32LE(0, o); o += 4;
  buf.writeUInt32LE(0, o); o += 4;
  buf.writeUInt32LE(0, o); o += 4;

  // Pixel data BGRA — biru #2563eb dengan rounded corner sederhana
  const R = 0x25, G = 0x63, B = 0xeb;
  // Gambar lingkaran biru di atas background transparan
  const cx = w / 2, cy = h / 2, r = w / 2 - 1;
  for (let y = h - 1; y >= 0; y--) {
    for (let x = 0; x < w; x++) {
      const dx = x - cx + 0.5, dy = y - cy + 0.5;
      const inside = (dx * dx + dy * dy) <= r * r;
      buf.writeUInt8(inside ? B : 0, o++);   // B
      buf.writeUInt8(inside ? G : 0, o++);   // G
      buf.writeUInt8(inside ? R : 0, o++);   // R
      buf.writeUInt8(inside ? 255 : 0, o++); // A
    }
  }

  fs.writeFileSync(path.join(__dirname, 'public', 'favicon.ico'), buf);
  console.log('OK: favicon.ico dibuat di public/');
}

makeIco();
process.exit();
