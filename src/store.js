// store.js - Penyimpanan data pada file JSON memakai module fs.
// Setiap koleksi (seniman, karya) punya satu file di folder data/.

const fs = require('fs');
const path = require('path');

const FOLDER_DATA = path.join(__dirname, '..', 'data');

function berkas(nama) {
  return path.join(FOLDER_DATA, nama + '.json');
}

// Baca seluruh isi koleksi. Jika file belum ada, anggap kosong.
function baca(nama) {
  if (!fs.existsSync(berkas(nama))) return [];
  return JSON.parse(fs.readFileSync(berkas(nama), 'utf8') || '[]');
}

// Tulis seluruh isi koleksi. Dipanggil setiap ada perubahan, sehingga data tetap ada setelah server dimatikan.
function simpan(nama, data) {
  fs.mkdirSync(FOLDER_DATA, { recursive: true });
  fs.writeFileSync(berkas(nama), JSON.stringify(data, null, 2));
}

// ID baru = ID terbesar + 1
function idBerikutnya(data) {
  return data.length ? Math.max(...data.map((x) => x.id)) + 1 : 1;
}

module.exports = { baca, simpan, idBerikutnya };
