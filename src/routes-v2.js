// routes-v2.js - Routing REST untuk /v2/genre, /v2/musisi, /v2/album, dan /v2/lagu.
// Satu fungsi umum melayani keempat resource karena pola CRUD-nya sama.

const { kirim, bacaBody } = require('./http-util');
const { AppError } = require('./errors');
const layanan = require('./service');
const pub = require('./public-api');
const SUMBER = {
  genre: layanan.genre,
  musisi: layanan.musisi,
  album: layanan.album,
  lagu: layanan.lagu,
};

// Titik sambung pengayaan data dari public API (Anggota 3).
// Isi dengan fungsi async yang menerima data detail dan mengembalikannya beserta data tambahan.
const PERKAYA = {
  musisi: async (d) => ({ ...d, publicApi: await pub.wikipediaMusisi(d.nama, d.judulWikipedia) }),
  album: async (d) => ({ ...d, publicApi: await pub.itunesAlbum(d.judul, layanan.musisi.ambil(d.musisiId).nama) }),
};

// bagian = sisa path setelah /v2, contoh: ["album", "3"]
async function tangani(req, res, url, bagian, user, auth) {
  const [namaSumber, id] = bagian;
  // hasOwnProperty: mencegah nama seperti "constructor" dianggap resource
  if (!Object.prototype.hasOwnProperty.call(SUMBER, namaSumber) || bagian.length > 2) {
    throw new AppError(404, 'Endpoint tidak ditemukan');
  }
  const sumber = SUMBER[namaSumber];
  const metode = req.method;

  // Aturan RBAC:
  // - GET: semua user terautentikasi
  // - POST / PUT pada album & lagu: admin atau editor
  // - DELETE dan resource lainnya (genre, musisi): khusus admin
  if (metode !== 'GET') {
    const bolehEditor = (metode === 'POST' || metode === 'PUT') && (namaSumber === 'album' || namaSumber === 'lagu');
    auth.requireRole(user, bolehEditor ? ['admin', 'editor'] : ['admin']);
  }

  if (id === undefined) {
    // GET /v2/{sumber} : daftar (bisa difilter lewat query string)
    if (metode === 'GET') {
      const hasil = sumber.daftar(Object.fromEntries(url.searchParams));
      return kirim(res, 200, { total: hasil.length, data: hasil });
    }
    // POST /v2/{sumber} : tambah
    if (metode === 'POST') {
      const baru = sumber.tambah(await bacaBody(req));
      return kirim(res, 201, { pesan: `${sumber.nama} berhasil ditambahkan`, data: baru });
    }
  } else {
    const nomor = Number(id);
    if (!Number.isInteger(nomor) || nomor < 1) throw new AppError(400, 'ID harus berupa bilangan bulat positif');

    // GET /v2/{sumber}/:id : detail (dengan data relasi, dan pengayaan jika ada)
    if (metode === 'GET') {
      const detail = sumber.ambil(nomor);
      const perkaya = PERKAYA[namaSumber];
      return kirim(res, 200, { data: perkaya ? await perkaya(detail) : detail });
    }
    // PUT /v2/{sumber}/:id
    if (metode === 'PUT') {
      const diubah = sumber.ubah(nomor, await bacaBody(req));
      return kirim(res, 200, { pesan: `${sumber.nama} berhasil diubah`, data: diubah });
    }
    // DELETE /v2/{sumber}/:id
    if (metode === 'DELETE') {
      const dihapus = sumber.hapus(nomor);
      return kirim(res, 200, { pesan: `${sumber.nama} berhasil dihapus`, data: dihapus });
    }
  }

  throw new AppError(405, 'Method tidak diizinkan');
}

module.exports = { tangani };