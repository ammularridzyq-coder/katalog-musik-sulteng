// http-util.js - Fungsi bantu untuk respons dan body request.

const { AppError } = require('./errors');

// Kirim respons JSON dengan status code tertentu.
function kirim(res, status, isi, headerTambahan = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', ...headerTambahan });
  res.end(JSON.stringify(isi));
}

// Baca body request dan ubah menjadi objek. Body kosong dianggap {}.
function bacaBody(req) {
  return new Promise((resolve, reject) => {
    let teks = '';
    req.on('data', (potongan) => (teks += potongan));
    req.on('end', () => {
      if (!teks) return resolve({});
      try {
        resolve(JSON.parse(teks) || {});
      } catch (e) {
        reject(new AppError(400, 'Body bukan JSON yang valid'));
      }
    });
  });
}

module.exports = { kirim, bacaBody };
