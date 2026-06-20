require('dotenv').config();
const db = require('./config/db');

async function run() {
  // 1. Tabel periode survei
  await db.query(`
    CREATE TABLE IF NOT EXISTS survei_periode (
      id            INT AUTO_INCREMENT PRIMARY KEY,
      nama          VARCHAR(150) NOT NULL,
      deskripsi     TEXT,
      kategori      ENUM('bulanan','triwulan','semesteran','tahunan','khusus') DEFAULT 'bulanan',
      tanggal_mulai DATE NOT NULL,
      tanggal_selesai DATE NOT NULL,
      is_active     TINYINT DEFAULT 1,
      created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
  console.log('✅ Tabel survei_periode dibuat');

  // 2. Tambah kolom periode_id ke survei_hasil (jika belum ada)
  const [cols] = await db.query(`SHOW COLUMNS FROM survei_hasil LIKE 'periode_id'`);
  if (cols.length === 0) {
    await db.query(`ALTER TABLE survei_hasil ADD COLUMN periode_id INT NULL AFTER user_id`);
    await db.query(`ALTER TABLE survei_hasil ADD CONSTRAINT fk_periode FOREIGN KEY (periode_id) REFERENCES survei_periode(id) ON DELETE SET NULL`);
    console.log('✅ Kolom periode_id ditambahkan ke survei_hasil');
  } else {
    console.log('ℹ️  Kolom periode_id sudah ada');
  }

  // 3. Unique constraint: 1 pekerja hanya bisa isi 1x per periode
  try {
    await db.query(`ALTER TABLE survei_hasil ADD UNIQUE KEY uniq_user_periode (user_id, periode_id)`);
    console.log('✅ Unique constraint user+periode ditambahkan');
  } catch (e) {
    console.log('ℹ️  Unique constraint sudah ada');
  }

  // 4. Seed 1 periode aktif (bulan ini)
  const [[{ cnt }]] = await db.query('SELECT COUNT(*) as cnt FROM survei_periode');
  if (cnt === 0) {
    const now = new Date();
    const mulai  = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0,10);
    const selesai = new Date(now.getFullYear(), now.getMonth()+1, 0).toISOString().slice(0,10);
    const bulan = now.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
    await db.query(
      `INSERT INTO survei_periode (nama,deskripsi,kategori,tanggal_mulai,tanggal_selesai) VALUES (?,?,?,?,?)`,
      [`Survei K3 Bulanan — ${bulan}`, `Survei keselamatan pendengaran periode ${bulan}`, 'bulanan', mulai, selesai]
    );
    console.log('✅ Seed 1 periode aktif:', bulan);
  }

  console.log('\n✅ Migrasi selesai');
  process.exit(0);
}

run().catch(e => { console.error('❌', e.message); process.exit(1); });
