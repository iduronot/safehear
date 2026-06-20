const db = require('./config/db');

async function run() {
  try {
    await db.query(`ALTER TABLE survei_pertanyaan ADD COLUMN periode_id INT NULL AFTER urutan`);
    console.log('OK: kolom periode_id ditambahkan ke survei_pertanyaan');
  } catch (e) {
    if (e.code === 'ER_DUP_FIELDNAME') console.log('Kolom periode_id sudah ada, skip.');
    else console.error('Error:', e.message);
  }
  process.exit();
}
run();
