const db = require('./config/db');

async function run() {
  // Rename nomor_karyawan → nomor_pekerja
  try {
    await db.query(`ALTER TABLE pekerja_profil CHANGE nomor_karyawan nomor_pekerja VARCHAR(50)`);
    console.log('OK: nomor_karyawan direname ke nomor_pekerja');
  } catch (e) {
    if (e.code === 'ER_BAD_FIELD_ERROR') console.log('Kolom nomor_pekerja sudah ada, skip rename.');
    else console.error('Rename error:', e.message);
  }

  // Tambah nama_perusahaan
  try {
    await db.query(`ALTER TABLE pekerja_profil ADD COLUMN nama_perusahaan VARCHAR(150) NULL AFTER nomor_pekerja`);
    console.log('OK: kolom nama_perusahaan ditambahkan');
  } catch (e) {
    if (e.code === 'ER_DUP_FIELDNAME') console.log('Kolom nama_perusahaan sudah ada, skip.');
    else console.error('Add column error:', e.message);
  }

  // Generate nomor_pekerja otomatis untuk yang sudah ada tapi kosong
  const [rows] = await db.query('SELECT id, user_id FROM pekerja_profil WHERE nomor_pekerja IS NULL OR nomor_pekerja = ""');
  for (const r of rows) {
    const nomor = 'PKR-' + String(r.user_id).padStart(4, '0');
    await db.query('UPDATE pekerja_profil SET nomor_pekerja=? WHERE id=?', [nomor, r.id]);
    console.log(`Nomor pekerja di-set: ${nomor} untuk user_id=${r.user_id}`);
  }

  process.exit();
}
run();
