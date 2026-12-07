// service.js - Logika aplikasi (CRUD, relasi, aturan bisnis) untuk empat resource.
// Dipisahkan dari HTTP agar REST dan GraphQL memakai fungsi yang sama.
// Jika ada masalah, fungsi melempar AppError(status, pesan, detail).
//
// Relasi antarresource:  genre <- musisi <- album <- lagu
//   musisi.genreId   -> genre.id
//   album.musisiId   -> musisi.id
//   lagu.albumId     -> album.id

const store = require('./store');
const { AppError } = require('./errors');
const V = require('./validasi');

const huruf = (s) => String(s).toLowerCase();

// Cari satu data pada koleksi lain (untuk relasi). Mengembalikan null jika tidak ada.
const cariDi = (koleksi, id) => store.baca(koleksi).find((x) => x.id === id) || null;

/*
 * Pola CRUD yang sama dipakai untuk semua resource, sehingga cukup satu fungsi pembuat.
 * Setiap resource hanya perlu menyebutkan aturannya:
 *   koleksi     nama file data (genre -> data/genre.json)
 *   nama        nama untuk pesan ("Genre", "Musisi", ...)
 *   validasi    fungsi pemeriksaan dari validasi.js
 *   kunciUnik   teks pembeda agar tidak ada data kembar (409)
 *   referensi   field yang menunjuk resource lain; harus ada (400 jika tidak)
 *   dipakaiOleh resource yang menunjuk ke resource ini; jika masih ada, hapus ditolak (409)
 *   saring      cara menyaring daftar berdasarkan query string
 *   perluas     tambahan data relasi pada detail (GET /:id)
 */
function buatLayanan(k) {
  const { koleksi, nama, validasi, kunciUnik, referensi = [], dipakaiOleh = [], saring = (d) => d, perluas = (x) => x } = k;
  const namaKecil = nama.toLowerCase();

  function cari(id) {
    const item = store.baca(koleksi).find((x) => x.id === id);
    if (!item) throw new AppError(404, `${nama} dengan ID ${id} tidak ditemukan`);
    return item;
  }

  function periksaNilai(body) {
    const { salah, nilai } = validasi(body);
    if (salah.length) throw new AppError(400, `Data ${namaKecil} tidak valid`, salah);

    const tidakAda = referensi
      .filter((r) => !cariDi(r.koleksi, nilai[r.field]))
      .map((r) => `${r.field} ${nilai[r.field]} tidak ditemukan`);
    if (tidakAda.length) throw new AppError(400, `Data ${namaKecil} tidak valid`, tidakAda);

    return nilai;
  }

  function periksaKembar(data, nilai, idSendiri) {
    if (data.some((x) => x.id !== idSendiri && kunciUnik(x) === kunciUnik(nilai))) {
      throw new AppError(409, `${nama} yang sama sudah ada`);
    }
  }

  return {
    nama,

    daftar(filter = {}) {
      return saring(store.baca(koleksi), filter);
    },

    ambil(id) {
      return perluas(cari(id));
    },

    tambah(body) {
      const nilai = periksaNilai(body);
      const data = store.baca(koleksi);
      periksaKembar(data, nilai, null);

      const baru = { id: store.idBerikutnya(data), ...nilai };
      data.push(baru);
      store.simpan(koleksi, data);
      return baru;
    },

    ubah(id, body) {
      cari(id); // 404 jika tidak ada
      const nilai = periksaNilai(body);
      const data = store.baca(koleksi);
      periksaKembar(data, nilai, id);

      const index = data.findIndex((x) => x.id === id);
      data[index] = { id, ...nilai };
      store.simpan(koleksi, data);
      return data[index];
    },

    hapus(id) {
      cari(id); // 404 jika tidak ada
      for (const d of dipakaiOleh) {
        const jumlah = store.baca(d.koleksi).filter((x) => x[d.field] === id).length;
        if (jumlah > 0) throw new AppError(409, `${nama} tidak dapat dihapus karena masih dipakai oleh ${jumlah} ${d.nama}`);
      }
      const data = store.baca(koleksi);
      const index = data.findIndex((x) => x.id === id);
      const [dihapus] = data.splice(index, 1);
      store.simpan(koleksi, data);
      return dihapus;
    },
  };
}

/* ========== GENRE ========== */
const genre = buatLayanan({
  koleksi: 'genre',
  nama: 'Genre',
  validasi: V.validasiGenre,
  kunciUnik: (g) => huruf(g.nama),
  dipakaiOleh: [{ koleksi: 'musisi', field: 'genreId', nama: 'musisi' }],
  // filter: q (nama), kategori
  saring: (d, f) => {
    if (f.q) d = d.filter((g) => huruf(g.nama).includes(huruf(f.q)));
    if (f.kategori) d = d.filter((g) => huruf(g.kategori) === huruf(f.kategori));
    return d;
  },
});

/* ========== MUSISI ========== */
const musisi = buatLayanan({
  koleksi: 'musisi',
  nama: 'Musisi',
  validasi: V.validasiMusisi,
  kunciUnik: (m) => huruf(m.nama),
  referensi: [{ field: 'genreId', koleksi: 'genre' }],
  dipakaiOleh: [{ koleksi: 'album', field: 'musisiId', nama: 'album' }],
  // filter: q (nama), kabupatenKota, genreId
  saring: (d, f) => {
    if (f.q) d = d.filter((m) => huruf(m.nama).includes(huruf(f.q)));
    if (f.kabupatenKota) d = d.filter((m) => huruf(m.kabupatenKota) === huruf(f.kabupatenKota));
    if (f.genreId) d = d.filter((m) => m.genreId === Number(f.genreId));
    return d;
  },
  // detail musisi menyertakan objek genre
  perluas: (m) => ({ ...m, genre: cariDi('genre', m.genreId) }),
});

/* ========== ALBUM ========== */
const album = buatLayanan({
  koleksi: 'album',
  nama: 'Album',
  validasi: V.validasiAlbum,
  kunciUnik: (a) => `${a.musisiId}|${huruf(a.judul)}`,
  referensi: [{ field: 'musisiId', koleksi: 'musisi' }],
  dipakaiOleh: [{ koleksi: 'lagu', field: 'albumId', nama: 'lagu' }],
  // filter: q (judul), musisiId, tahun
  saring: (d, f) => {
    if (f.q) d = d.filter((a) => huruf(a.judul).includes(huruf(f.q)));
    if (f.musisiId) d = d.filter((a) => a.musisiId === Number(f.musisiId));
    if (f.tahun) d = d.filter((a) => a.tahun === Number(f.tahun));
    return d;
  },
  // detail album menyertakan musisi (beserta genre-nya) dan daftar lagu
  perluas: (a) => {
    const m = cariDi('musisi', a.musisiId);
    return {
      ...a,
      musisi: m ? { ...m, genre: cariDi('genre', m.genreId) } : null,
      lagu: store.baca('lagu').filter((l) => l.albumId === a.id),
    };
  },
});

/* ========== LAGU ========== */
const lagu = buatLayanan({
  koleksi: 'lagu',
  nama: 'Lagu',
  validasi: V.validasiLagu,
  kunciUnik: (l) => `${l.albumId}|${huruf(l.judul)}`,
  referensi: [{ field: 'albumId', koleksi: 'album' }],
  // filter: q (judul), albumId
  saring: (d, f) => {
    if (f.q) d = d.filter((l) => huruf(l.judul).includes(huruf(f.q)));
    if (f.albumId) d = d.filter((l) => l.albumId === Number(f.albumId));
    return d;
  },
  // detail lagu menyertakan objek album
  perluas: (l) => ({ ...l, album: cariDi('album', l.albumId) }),
});

module.exports = { genre, musisi, album, lagu };
