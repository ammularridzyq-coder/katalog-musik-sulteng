// validasi.js - Aturan pemeriksaan data untuk genre, musisi, album, dan lagu.
// Dipakai bersama oleh REST dan (nanti) GraphQL.
// Setiap fungsi mengembalikan { salah: [...pesan], nilai: {...data bersih} }.

// 12 kabupaten dan 1 kota di Sulawesi Tengah.
// CATATAN: periksa kembali daftar ini dengan sumber resmi (BPS / pemerintah provinsi) sebelum dikumpulkan.
const KABUPATEN_KOTA = [
  'Kota Palu', 'Banggai', 'Banggai Kepulauan', 'Banggai Laut', 'Buol', 'Donggala',
  'Morowali', 'Morowali Utara', 'Parigi Moutong', 'Poso', 'Sigi', 'Tojo Una-Una', 'Tolitoli',
];

const KATEGORI_GENRE = ['tradisional', 'modern'];

/* ---------- fungsi bantu ---------- */

function teks(v) {
  return typeof v === 'string' ? v.trim() : '';
}

// Cocokkan teks dengan daftar (tanpa membedakan huruf besar/kecil), kembalikan penulisan baku.
function cocokkan(daftar, v) {
  if (typeof v !== 'string') return null;
  return daftar.find((x) => x.toLowerCase() === v.trim().toLowerCase()) || null;
}

// Teks opsional: boleh kosong; jika diisi harus string dengan panjang maksimal tertentu.
function teksOpsional(v, maks, namaField, salah) {
  if (v === undefined || v === null || v === '') return null;
  if (typeof v !== 'string' || v.trim().length > maks) {
    salah.push(`${namaField} harus berupa teks maksimal ${maks} karakter`);
    return null;
  }
  return v.trim();
}

// Bilangan bulat opsional dalam rentang tertentu.
function bulatOpsional(v, min, maks, namaField, salah) {
  if (v === undefined || v === null) return null;
  if (!Number.isInteger(v) || v < min || v > maks) {
    salah.push(`${namaField} harus bilangan bulat antara ${min} dan ${maks}`);
    return null;
  }
  return v;
}

function idWajib(v, namaField, salah) {
  if (!Number.isInteger(v) || v < 1) salah.push(`${namaField} wajib berupa bilangan bulat positif`);
  return v;
}

/* ---------- validasi per resource ---------- */

function validasiGenre(b) {
  const salah = [];

  const nama = teks(b.nama);
  if (nama.length < 2 || nama.length > 50) salah.push('nama wajib diisi (2-50 karakter)');

  const kategori = cocokkan(KATEGORI_GENRE, b.kategori);
  if (!kategori) salah.push('kategori harus salah satu dari: ' + KATEGORI_GENRE.join(', '));

  const deskripsi = teksOpsional(b.deskripsi, 300, 'deskripsi', salah);

  return { salah, nilai: { nama, kategori, deskripsi } };
}

function validasiMusisi(b) {
  const salah = [];

  const nama = teks(b.nama);
  if (nama.length < 2 || nama.length > 100) salah.push('nama wajib diisi (2-100 karakter)');

  const kabupatenKota = cocokkan(KABUPATEN_KOTA, b.kabupatenKota);
  if (!kabupatenKota) salah.push('kabupatenKota harus salah satu dari: ' + KABUPATEN_KOTA.join(', '));

  const genreId = idWajib(b.genreId, 'genreId', salah);
  const deskripsi = teksOpsional(b.deskripsi, 500, 'deskripsi', salah);
  const judulWikipedia = teksOpsional(b.judulWikipedia, 200, 'judulWikipedia', salah);

  return { salah, nilai: { nama, kabupatenKota, genreId, deskripsi, judulWikipedia } };
}

function validasiAlbum(b) {
  const salah = [];
  const tahunIni = new Date().getFullYear();

  const judul = teks(b.judul);
  if (judul.length < 1 || judul.length > 150) salah.push('judul wajib diisi (1-150 karakter)');

  const musisiId = idWajib(b.musisiId, 'musisiId', salah);

  if (!Number.isInteger(b.tahun) || b.tahun < 1900 || b.tahun > tahunIni) {
    salah.push(`tahun wajib berupa bilangan bulat antara 1900 dan ${tahunIni}`);
  }

  // rating opsional (1-5), dipertahankan dari proyek MusicVault
  let rating = null;
  if (b.rating !== undefined && b.rating !== null) {
    if (typeof b.rating !== 'number' || b.rating < 1 || b.rating > 5) salah.push('rating harus berupa angka antara 1 dan 5');
    else rating = b.rating;
  }

  return { salah, nilai: { judul, musisiId, tahun: b.tahun, rating } };
}

function validasiLagu(b) {
  const salah = [];

  const judul = teks(b.judul);
  if (judul.length < 1 || judul.length > 150) salah.push('judul wajib diisi (1-150 karakter)');

  const albumId = idWajib(b.albumId, 'albumId', salah);
  const durasiDetik = bulatOpsional(b.durasiDetik, 1, 3600, 'durasiDetik', salah);
  const pencipta = teksOpsional(b.pencipta, 100, 'pencipta', salah);

  return { salah, nilai: { judul, albumId, durasiDetik, pencipta } };
}

module.exports = {
  KABUPATEN_KOTA, KATEGORI_GENRE,
  validasiGenre, validasiMusisi, validasiAlbum, validasiLagu,
};
