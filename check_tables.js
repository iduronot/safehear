require('dotenv').config();
const db = require('./config/db');

async function run() {
  const sqls = [
    `CREATE TABLE IF NOT EXISTS pekerja_users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      google_id VARCHAR(100) UNIQUE NOT NULL,
      email VARCHAR(150) UNIQUE NOT NULL,
      nama VARCHAR(120),
      foto VARCHAR(255),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      is_active TINYINT DEFAULT 1
    )`,
    `CREATE TABLE IF NOT EXISTS pekerja_profil (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT UNIQUE NOT NULL,
      nomor_karyawan VARCHAR(50),
      bagian VARCHAR(100),
      jabatan VARCHAR(100),
      lama_kerja VARCHAR(50),
      telepon VARCHAR(20),
      is_complete TINYINT DEFAULT 0,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES pekerja_users(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS survei_pertanyaan (
      id INT AUTO_INCREMENT PRIMARY KEY,
      pertanyaan TEXT NOT NULL,
      tipe ENUM('radio','scale','text') DEFAULT 'radio',
      urutan INT DEFAULT 0,
      is_active TINYINT DEFAULT 1
    )`,
    `CREATE TABLE IF NOT EXISTS survei_opsi (
      id INT AUTO_INCREMENT PRIMARY KEY,
      pertanyaan_id INT NOT NULL,
      teks VARCHAR(255) NOT NULL,
      nilai INT DEFAULT 0,
      urutan INT DEFAULT 0,
      FOREIGN KEY (pertanyaan_id) REFERENCES survei_pertanyaan(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS survei_hasil (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES pekerja_users(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS survei_jawaban (
      id INT AUTO_INCREMENT PRIMARY KEY,
      hasil_id INT NOT NULL,
      pertanyaan_id INT NOT NULL,
      jawaban TEXT,
      FOREIGN KEY (hasil_id) REFERENCES survei_hasil(id) ON DELETE CASCADE,
      FOREIGN KEY (pertanyaan_id) REFERENCES survei_pertanyaan(id) ON DELETE CASCADE
    )`,
  ];

  for (const sql of sqls) {
    try {
      await db.query(sql);
      const name = sql.match(/TABLE IF NOT EXISTS (\w+)/)[1];
      console.log('✅ Tabel dibuat:', name);
    } catch (e) {
      console.log('❌ Error:', e.message);
    }
  }

  // Seed pertanyaan jika belum ada
  const [[{ cnt }]] = await db.query('SELECT COUNT(*) as cnt FROM survei_pertanyaan');
  if (cnt === 0) {
    const pertanyaans = [
      ['Seberapa sering Anda menggunakan earplug saat bekerja di area bising?', 'radio', 1],
      ['Seberapa mudah mendapatkan earplug di tempat kerja Anda?', 'radio', 2],
      ['Pernahkah Anda mengalami gangguan pendengaran (telinga berdengung, sulit mendengar)?', 'radio', 3],
      ['Apakah Anda pernah mendapat pelatihan K3 tentang keselamatan pendengaran?', 'radio', 4],
      ['Seberapa nyaman earplug yang tersedia di tempat kerja Anda? (1 = Tidak nyaman, 5 = Sangat nyaman)', 'scale', 5],
      ['Apa kendala utama yang membuat Anda tidak memakai earplug secara konsisten?', 'text', 6],
      ['Saran Anda untuk meningkatkan keselamatan pendengaran di tempat kerja:', 'text', 7],
    ];
    for (const [p, t, u] of pertanyaans) {
      const [ins] = await db.query('INSERT INTO survei_pertanyaan (pertanyaan,tipe,urutan) VALUES (?,?,?)', [p, t, u]);
      console.log('✅ Pertanyaan:', p.substring(0, 50));

      if (t === 'radio') {
        const opsiMap = {
          1: [['Selalu — setiap kali di area bising',4],['Sering — hampir setiap hari',3],['Kadang-kadang — tidak konsisten',2],['Jarang atau tidak pernah',1]],
          2: [['Sangat mudah — selalu tersedia di pos kerja',4],['Mudah — tersedia di tempat tertentu',3],['Agak sulit — perlu meminta ke pengawas',2],['Sulit atau tidak tersedia',1]],
          3: [['Tidak pernah',4],['Pernah sesekali',3],['Sering — beberapa kali seminggu',2],['Sangat sering — hampir setiap hari',1]],
          4: [['Ya, pernah dan materinya lengkap',4],['Pernah, tapi sudah lama dan kurang detail',3],['Belum pernah sama sekali',1]],
        };
        const opsi = opsiMap[u] || [];
        for (let i = 0; i < opsi.length; i++) {
          await db.query('INSERT INTO survei_opsi (pertanyaan_id,teks,nilai,urutan) VALUES (?,?,?,?)',
            [ins.insertId, opsi[i][0], opsi[i][1], i+1]);
        }
      }
    }
    console.log('✅ Seed pertanyaan selesai');
  } else {
    console.log('ℹ️  Pertanyaan sudah ada:', cnt, 'baris');
  }

  // Verifikasi akhir
  const [tables] = await db.query("SHOW TABLES FROM safehear LIKE 'pekerja%'");
  const [stables] = await db.query("SHOW TABLES FROM safehear LIKE 'survei%'");
  console.log('\n=== Verifikasi Tabel ===');
  [...tables, ...stables].forEach(t => console.log('  ✅', Object.values(t)[0]));

  process.exit(0);
}

run().catch(e => { console.error('FATAL:', e.message); process.exit(1); });
