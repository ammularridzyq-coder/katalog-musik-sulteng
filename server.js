// server.js - Titik masuk API MUSIK SULTENG (katalog musik tradisional dan modern Sulawesi Tengah).
// Dibangun dengan module http tanpa framework.

// Loader .env sederhana.
const fs = require('fs');
const path = require('path');

const envFile = path.join(__dirname, '.env');

if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);

    if (match && process.env[match[1]] === undefined) {
      process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, '');
    }
  }
}

// Identitas anggota kelompok 
console.log("Kelompok 2 - Final Project API MUSIK SULTENG");
console.log("Nadya Syahara Salihin_F5512510002");
console.log("Muh. Ammul Arridzyq_F5512510020");
console.log("Nurmasyita Alfatia Manaba_F5512510034");
console.log("Giri ariska putri_F5512510035");
console.log("Aziza Hijran_F5512520040");

const http = require('http');
const { AppError } = require('./src/errors');
const { kirim, bacaBody } = require('./src/http-util');
const auth = require('./src/auth');
const routesV2 = require('./src/routes-v2');
const routesV1 = require('./src/routes-v1');
const graphqlRoute = require('./src/graphql');

const PORT = Number(process.env.PORT || 3000);
const API_KEY = process.env.API_KEY || 'dev-api-key-change-me';

// Tabel rute: awalan URL -> fungsi penangan.
// Setiap anggota hanya menambah satu baris pada tabel ini.
const RUTE = {
  v2: routesV2.tangani,
  v1: routesV1.tangani,
};
console.log('API KEY terbaca dari .env:', Boolean(process.env.API_KEY));

auth.seedUsers();

// Tabel rute dan penangan request.
const server = http.createServer(async (req, res) => {
  try {
    const suppliedKey = req.headers['x-api-key'];

    if (!suppliedKey || suppliedKey !== API_KEY) {
      throw new AppError(401, 'API key tidak ada atau tidak valid');
    }

    const url = new URL(req.url, 'http://localhost');
    const parts = url.pathname.split('/').filter(Boolean);

    // Login.
    if (parts[0] === 'auth' && parts[1] === 'login' && req.method === 'POST') {
      const body = await bacaBody(req);
      return kirim(res, 200, auth.login(body.username, body.password));
    }

    // Identitas pengguna.
    if (parts[0] === 'auth' && parts[1] === 'me' && req.method === 'GET') {
      const user = auth.verifyToken(req);
      return kirim(res, 200, { user });
    }

    // API versi 2.
    if (parts[0] === 'v2') {
      const user = req.method === 'GET' ? null : auth.verifyToken(req);
      return await routesV2.tangani(req, res, url, parts.slice(1), user, auth);
    }

    // API versi 1.
    if (parts[0] === 'v1') {
      return routesV1.tangani(req, res, url, parts.slice(1));
    }

    // GraphQL.
    if (parts[0] === 'graphql' && req.method === 'POST') {
      req.user = req.headers.authorization ? auth.verifyToken(req) : null;
      return await graphqlRoute.tangani(req, res, auth, kirim);
    }

    throw new AppError(404, 'Endpoint tidak ditemukan');

  } catch (err) {
    if (err instanceof AppError) {
      return kirim(res, err.status, {
        pesan: err.message,
        ...(err.detail ? { detail: err.detail } : {})
      });
    }

    console.error(err);
    return kirim(res, 500, { pesan: 'Terjadi kesalahan pada server' });
  }
});

server.listen(PORT, () => {
  console.log(`API MUSIK SULTENG berjalan di http://localhost:${PORT}`);
});
