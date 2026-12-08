const { kirim } = require('./http-util');
const { AppError } = require('./errors');
const layanan = require('./service');

// Transformasi bentuk data asli MusicVault (v1) untuk resource album
function formatAlbumV1(item) {
  return {
    id: item.id,
    namaAlbum: item.judul,
    tahunRilis: item.tahun,
    musisiId: item.musisiId,
  };
}

// Kontrak kompatibilitas: format lama memakai properti items dan bentuk data asli MusicVault.
function tangani(req, res, url, bagian) {
  if (req.method !== 'GET') throw new AppError(405, 'Versi v1 hanya mendukung GET');
  const [resource, id] = bagian;
  const map = { genre: layanan.genre, musisi: layanan.musisi, album: layanan.album, lagu: layanan.lagu };
  if (!map[resource] || bagian.length > 2) throw new AppError(404, 'Endpoint v1 tidak ditemukan');

  let data = id ? [map[resource].ambil(Number(id))] : map[resource].daftar(Object.fromEntries(url.searchParams));
  if (resource === 'album') {
    data = data.map(formatAlbumV1);
  }

  return kirim(res, 200, { items: data }, { Sunset: 'Wed, 31 Dec 2027 23:59:59 GMT', Deprecation: 'true' });
}

module.exports = { tangani };