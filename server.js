// server.js - Titik masuk API MUSIK SULTENG (katalog musik tradisional dan modern Sulawesi Tengah).
// Dibangun dengan module http tanpa framework.
console.log("Kelompok 2 - Final Project API MUSIK SULTENG");
console.log("Nadya Syahara Salihin_F5512510002");
console.log("Muh. Ammul Arridzyq_F5512510020");
console.log("Nurmasyita Alfatia Manaba_F5512510034");
console.log("Giri ariska putri_F5512510035");
console.log("Aziza Hijran_F5512520040");
const http = require('http');
const { AppError } = require('./src/errors');
const { kirim } = require('./src/http-util');
const routesV2 = require('./src/routes-v2');
const routesV1 = require('./src/routes-v1');

const PORT = process.env.PORT || 3000;

// Tabel rute: awalan URL -> fungsi penangan.
// Setiap anggota hanya menambah satu baris pada tabel ini.
const RUTE = {
  v2: routesV2.tangani,
  v1: routesV1.tangani,
};

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    const bagian = url.pathname.split('/').filter(Boolean); // "/v2/album/3" -> ["v2", "album", "3"]

    // Anggota 1: pemeriksaan API key untuk semua request dipasang di sini, sebelum memilih rute.

    const tangani = Object.prototype.hasOwnProperty.call(RUTE, bagian[0]) ? RUTE[bagian[0]] : null;
    if (tangani) return await tangani(req, res, url, bagian.slice(1));

    throw new AppError(404, 'Endpoint tidak ditemukan');
  } catch (err) {
    // Semua kesalahan yang disengaja (400, 404, 409, ...) berasal dari AppError.
    if (err instanceof AppError) {
      return kirim(res, err.status, err.detail ? { pesan: err.message, detail: err.detail } : { pesan: err.message });
    }
    console.error(err);
    kirim(res, 500, { pesan: 'Terjadi kesalahan pada server' });
  }
});

server.listen(PORT, () => {
  console.log(`API MUSIK SULTENG berjalan di http://localhost:${PORT}`);
});
