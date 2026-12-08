// graphql.js - Implementasi endpoint POST /graphql menggunakan package graphql.
// Menggunakan service.js untuk validasi & data yang sama dengan REST,
// serta auth.requireRole untuk otorisasi mutation.

const { graphql, buildSchema } = require('graphql');
const { genre, musisi, album, lagu } = require('./service');
const { AppError } = require('./errors');
const { bacaBody } = require('./http-util');

const schema = buildSchema(`
  type Genre {
    id: Int!
    nama: String!
    kategori: String
    musisi: [Musisi!]!
  }

  type Musisi {
    id: Int!
    nama: String!
    kabupatenKota: String
    genreId: Int!
    genre: Genre
    albums: [Album!]!
  }

  type Album {
    id: Int!
    judul: String!
    tahun: Int
    musisiId: Int!
    musisi: Musisi
    lagu: [Lagu!]!
  }

  type Lagu {
    id: Int!
    judul: String!
    durasiDetik: Int
    albumId: Int!
    album: Album
  }

  type Query {
    genres(q: String, kategori: String): [Genre!]!
    genre(id: Int!): Genre
    musisiList(q: String, kabupatenKota: String, genreId: Int): [Musisi!]!
    musisi(id: Int!): Musisi
    albums(q: String, musisiId: Int, tahun: Int): [Album!]!
    album(id: Int!): Album
    laguList(q: String, albumId: Int): [Lagu!]!
  }

  type Mutation {
    tambahGenre(nama: String!, kategori: String!): Genre
    tambahAlbum(judul: String!, tahun: Int!, musisiId: Int!): Album
    tambahLagu(judul: String!, durasiDetik: Int!, albumId: Int!): Lagu
  }
`);

// Pembungkus relasi (related data) menggunakan fungsi dari service.js
function bungkusGenre(g) {
  if (!g) return null;
  return {
    ...g,
    musisi: () => musisi.daftar({ genreId: g.id }).map(bungkusMusisi),
  };
}

function bungkusMusisi(m) {
  if (!m) return null;
  return {
    ...m,
    genre: () => {
      try {
        return bungkusGenre(genre.ambil(m.genreId));
      } catch {
        return null;
      }
    },
    albums: () => album.daftar({ musisiId: m.id }).map(bungkusAlbum),
  };
}

function bungkusAlbum(a) {
  if (!a) return null;
  return {
    ...a,
    musisi: () => {
      try {
        return bungkusMusisi(musisi.ambil(a.musisiId));
      } catch {
        return null;
      }
    },
    lagu: () => lagu.daftar({ albumId: a.id }).map(bungkusLagu),
  };
}

function bungkusLagu(l) {
  if (!l) return null;
  return {
    ...l,
    album: () => {
      try {
        return bungkusAlbum(album.ambil(l.albumId));
      } catch {
        return null;
      }
    },
  };
}

const rootValue = {
  // 1. Query Daftar
  genres: (args) => genre.daftar(args).map(bungkusGenre),
  musisiList: (args) => musisi.daftar(args).map(bungkusMusisi),
  albums: (args) => album.daftar(args).map(bungkusAlbum),
  laguList: (args) => lagu.daftar(args).map(bungkusLagu),

  // 2. Query dengan Argument ID
  genre: ({ id }) => bungkusGenre(genre.ambil(id)),
  musisi: ({ id }) => bungkusMusisi(musisi.ambil(id)),
  album: ({ id }) => bungkusAlbum(album.ambil(id)),

  // 3. Mutation dengan pemeriksaan login & role
  tambahGenre: ({ nama, kategori }, context) => {
    context.auth.requireRole(context.user, ['admin']);
    const baru = genre.tambah({ nama, kategori });
    return bungkusGenre(baru);
  },
  tambahAlbum: ({ judul, tahun, musisiId }, context) => {
    context.auth.requireRole(context.user, ['admin', 'editor']);
    const baru = album.tambah({ judul, tahun, musisiId });
    return bungkusAlbum(baru);
  },
  tambahLagu: ({ judul, durasiDetik, albumId }, context) => {
    context.auth.requireRole(context.user, ['admin', 'editor']);
    const baru = lagu.tambah({ judul, durasiDetik, albumId });
    return bungkusLagu(baru);
  },
};

// Dipanggil dari server.js: graphqlRoute.tangani(req, res, auth, kirim)
async function tangani(req, res, auth, kirim) {
  const body = await bacaBody(req);
  if (!body || typeof body.query !== 'string' || !body.query.trim()) {
    throw new AppError(400, "Body JSON wajib menyertakan field 'query'");
  }

  const hasil = await graphql({
    schema,
    source: body.query,
    rootValue,
    contextValue: { req, user: req.user, auth },
    variableValues: body.variables || undefined,
    operationName: body.operationName || undefined,
  });

  // Teruskan status HTTP (401, 403, 400, 409) jika resolver melempar AppError
  if (hasil.errors && hasil.errors.length > 0) {
    const errAsli = hasil.errors[0].originalError;
    if (errAsli instanceof AppError) {
      throw errAsli;
    }
  }

  return kirim(res, 200, hasil);
}

module.exports = { tangani };