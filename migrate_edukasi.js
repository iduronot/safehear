const db = require('./config/db');

async function run() {
  await db.query(`
    CREATE TABLE IF NOT EXISTS edukasi_video (
      id          INT AUTO_INCREMENT PRIMARY KEY,
      judul       VARCHAR(200) NOT NULL,
      deskripsi   TEXT,
      youtube_id  VARCHAR(50) NOT NULL,
      kategori    VARCHAR(80) DEFAULT 'Umum',
      urutan      INT DEFAULT 0,
      is_active   TINYINT DEFAULT 1,
      created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
  console.log('OK: tabel edukasi_video dibuat');
  process.exit();
}
run();
