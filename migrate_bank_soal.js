const db = require('./config/db');

async function run() {
  // Hapus kolom periode_id dari bank soal
  try {
    await db.query('ALTER TABLE survei_pertanyaan DROP COLUMN periode_id');
    console.log('OK: periode_id dihapus dari survei_pertanyaan');
  } catch (e) {
    if (e.code === 'ER_CANT_DROP_FIELD_OR_KEY') console.log('periode_id sudah tidak ada, skip.');
    else console.error(e.message);
  }

  // Buat tabel relasi periode ↔ pertanyaan
  await db.query(`
    CREATE TABLE IF NOT EXISTS survei_periode_pertanyaan (
      id           INT AUTO_INCREMENT PRIMARY KEY,
      periode_id   INT NOT NULL,
      pertanyaan_id INT NOT NULL,
      urutan       INT DEFAULT 0,
      UNIQUE KEY uniq_pp (periode_id, pertanyaan_id),
      FOREIGN KEY (periode_id)    REFERENCES survei_periode(id)    ON DELETE CASCADE,
      FOREIGN KEY (pertanyaan_id) REFERENCES survei_pertanyaan(id) ON DELETE CASCADE
    )
  `);
  console.log('OK: tabel survei_periode_pertanyaan dibuat');

  process.exit();
}
run();
