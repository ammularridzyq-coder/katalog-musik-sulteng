// errors.js - Kesalahan yang membawa status code HTTP.
// Dilempar oleh lapisan layanan, lalu server.js mengubahnya menjadi respons JSON.

class AppError extends Error {
  constructor(status, pesan, detail) {
    super(pesan);
    this.status = status; // contoh: 400, 404, 409
    this.detail = detail; // daftar rincian kesalahan (opsional)
  }
}

module.exports = { AppError };
