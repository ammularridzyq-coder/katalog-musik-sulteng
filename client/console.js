// client/console.js - Klien konsol interaktif berbasis menu untuk menguji MUSIK SULTENG API
const fs = require('fs');
const path = require('path');
const readline = require('readline/promises');
const { stdin: input, stdout: output } = require('process');

// Otomatis baca .env jika variabel environment belum disetel di terminal
function muatEnv() {
  const envPath = path.join(__dirname, '..', '.env');
  if (!fs.existsSync(envPath)) return;
  const baris = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const b of baris) {
    const cocok = b.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (cocok && !process.env[cocok[1]]) {
      process.env[cocok[1]] = cocok[2].replace(/^['"]|['"]$/g, '');
    }
  }
}

muatEnv();

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';
const API_KEY = process.env.API_KEY || 'dev-api-key-change-me';

let tokenAktif = '';
let userAktif = null;

async function panggilApi(method, endpoint, body = null, pakaiToken = true) {
  const headers = { 'x-api-key': API_KEY };
  if (body !== null) headers['Content-Type'] = 'application/json';
  if (pakaiToken && tokenAktif) headers['Authorization'] = `Bearer ${tokenAktif}`;

  try {
    const res = await fetch(`${BASE_URL}${endpoint}`, {
      method,
      headers,
      body: body !== null ? JSON.stringify(body) : undefined,
    });

    const teks = await res.text();
    let data;
    try {
      data = JSON.parse(teks);
    } catch {
      data = teks;
    }

    console.log(`\n--- RESPONS HTTP ${res.status} (${method} ${endpoint}) ---`);
    if (endpoint.startsWith('/v1')) {
      console.log('Header Sunset     :', res.headers.get('sunset') || '-');
      console.log('Header Deprecation:', res.headers.get('deprecation') || '-');
    }
    console.log(JSON.stringify(data, null, 2));
    return { status: res.status, data };
  } catch (err) {
    console.error('\n[Gagal terhubung ke server]:', err.message);
    console.error('Pastikan server sudah berjalan dengan perintah: npm start');
    return null;
  }
}

async function main() {
  const rl = readline.createInterface({ input, output });
  console.log('=====================================================');
  console.log('   KLIEN KONSOL INTERAKTIF - MUSIK SULTENG API v2    ');
  console.log('=====================================================');
  console.log(`Server  : ${BASE_URL}`);
  console.log(`API Key : ${API_KEY.slice(0, 8)}... (terbaca)`);

  while (true) {
    console.log('\n-----------------------------------------------------');
    console.log(
      userAktif
        ? `Status Login: ${userAktif.username} (Role: ${userAktif.role})`
        : 'Status Login: Belum login (tanpa Bearer Token)'
    );
    console.log('-----------------------------------------------------');
    // Menu 1: POST /auth/login untuk mendapatkan token admin atau editor
    console.log('1. Masuk / Login');
    // Menu 2: GET /auth/me untuk melihat info akun & masa berlaku token
    console.log('2. Cek Info Akun Saya');
    // Menu 3: GET /v2/{genre|musisi|album|lagu} beserta filter pencarian ?q=
    console.log('3. Lihat Daftar Data (Genre, Musisi, Album, Lagu)');
    // Menu 4: GET /v2/{sumber}/{id} beserta pengayaan Wikipedia & iTunes API
    console.log('4. Lihat Detail Data & Info Tambahan');
    // Menu 5: POST /v2/{sumber} (admin: semua; editor: khusus album & lagu)
    console.log('5. Tambah Data Baru');
    // Menu 6: PUT /v2/{sumber}/{id} (admin: semua; editor: khusus album & lagu)
    console.log('6. Ubah Data');
    // Menu 7: DELETE /v2/{sumber}/{id} (khusus role admin)
    console.log('7. Hapus Data');
    // Menu 8: GET /v1/album untuk menguji format lama MusicVault & header Sunset
    console.log('8. Cek Data Versi Lama (v1)');
    // Menu 9: POST /graphql query relasi berantai Genre -> Musisi -> Album
    console.log('9. Ambil Data Relasi Sekaligus (GraphQL)');
    // Menu 10: POST /graphql mutation tambahGenre (admin) & tambahAlbum (admin/editor)
    console.log('10. Tambah Data via GraphQL');
    // Menu 11: Menghapus token aktif di memori klien konsol
    console.log('11. Keluar Akun (Logout)');
    console.log('0. Tutup Aplikasi');

    const pilih = (await rl.question('\nPilih nomor menu (0-11): ')).trim();

    if (pilih === '0') {
      console.log('Keluar dari klien konsol.');
      break;
    }

    if (pilih === '1') {
      const username = (await rl.question('Username (admin/editor): ')).trim();
      const password = (await rl.question('Password: ')).trim();
      const hasil = await panggilApi('POST', '/auth/login', { username, password }, false);
      if (hasil && hasil.status === 200 && hasil.data.token) {
        tokenAktif = hasil.data.token;
        userAktif = hasil.data.user;
        console.log(`>> Token tersimpan untuk ${userAktif.username} (${userAktif.role}).`);
      }
    } else if (pilih === '2') {
      await panggilApi('GET', '/auth/me');
    } else if (pilih === '3') {
      const sumber = (await rl.question('Resource (genre/musisi/album/lagu): ')).trim();
      const q = (await rl.question('Kata kunci filter q (kosongkan jika semua): ')).trim();
      const query = q ? `?q=${encodeURIComponent(q)}` : '';
      await panggilApi('GET', `/v2/${sumber}${query}`);
    } else if (pilih === '4') {
      const sumber = (await rl.question('Resource (genre/musisi/album/lagu): ')).trim();
      const id = (await rl.question('Masukkan ID: ')).trim();
      await panggilApi('GET', `/v2/${sumber}/${id}`);
    } else if (pilih === '5') {
      const sumber = (await rl.question('Resource yang ditambah (genre/musisi/album/lagu): ')).trim();
      if (sumber === 'genre') {
        const nama = (await rl.question('Nama genre: ')).trim();
        const kategori = (await rl.question('Kategori (tradisional/modern): ')).trim();
        const deskripsi = (await rl.question('Deskripsi: ')).trim();
        await panggilApi('POST', '/v2/genre', { nama, kategori, deskripsi });
      } else if (sumber === 'musisi') {
        const nama = (await rl.question('Nama musisi: ')).trim();
        const kabupatenKota = (await rl.question('Kabupaten/Kota: ')).trim();
        const genreId = Number(await rl.question('ID Genre (angka): '));
        await panggilApi('POST', '/v2/musisi', { nama, kabupatenKota, genreId });
      } else if (sumber === 'album') {
        const judul = (await rl.question('Judul album: ')).trim();
        const musisiId = Number(await rl.question('ID Musisi (angka): '));
        const tahun = Number(await rl.question('Tahun rilis (contoh 2025): '));
        await panggilApi('POST', '/v2/album', { judul, musisiId, tahun });
      } else if (sumber === 'lagu') {
        const judul = (await rl.question('Judul lagu: ')).trim();
        const albumId = Number(await rl.question('ID Album (angka): '));
        const durasiDetik = Number(await rl.question('Durasi detik (contoh 210): '));
        await panggilApi('POST', '/v2/lagu', { judul, albumId, durasiDetik });
      } else {
        console.log('Resource tidak dikenal.');
      }
    } else if (pilih === '6') {
      const sumber = (await rl.question('Resource yang diubah (genre/musisi/album/lagu): ')).trim();
      const id = (await rl.question('ID data yang diubah: ')).trim();
      if (sumber === 'genre') {
        const nama = (await rl.question('Nama genre baru: ')).trim();
        const kategori = (await rl.question('Kategori (tradisional/modern): ')).trim();
        await panggilApi('PUT', `/v2/genre/${id}`, { nama, kategori });
      } else if (sumber === 'album') {
        const judul = (await rl.question('Judul album baru: ')).trim();
        const musisiId = Number(await rl.question('ID Musisi: '));
        const tahun = Number(await rl.question('Tahun rilis: '));
        await panggilApi('PUT', `/v2/album/${id}`, { judul, musisiId, tahun });
      } else if (sumber === 'lagu') {
        const judul = (await rl.question('Judul lagu baru: ')).trim();
        const albumId = Number(await rl.question('ID Album: '));
        const durasiDetik = Number(await rl.question('Durasi detik: '));
        await panggilApi('PUT', `/v2/lagu/${id}`, { judul, albumId, durasiDetik });
      } else if (sumber === 'musisi') {
        const nama = (await rl.question('Nama musisi baru: ')).trim();
        const kabupatenKota = (await rl.question('Kabupaten/Kota: ')).trim();
        const genreId = Number(await rl.question('ID Genre: '));
        await panggilApi('PUT', `/v2/musisi/${id}`, { nama, kabupatenKota, genreId });
      }
    } else if (pilih === '7') {
      const sumber = (await rl.question('Resource yang dihapus (genre/musisi/album/lagu): ')).trim();
      const id = (await rl.question('ID data yang dihapus: ')).trim();
      await panggilApi('DELETE', `/v2/${sumber}/${id}`);
    } else if (pilih === '8') {
      const id = (await rl.question('ID album v1 (kosongkan untuk semua): ')).trim();
      await panggilApi('GET', id ? `/v1/album/${id}` : '/v1/album', null, false);
    } else if (pilih === '9') {
      const query = `{
        genres {
          id
          nama
          kategori
          musisi {
            id
            nama
            kabupatenKota
            albums { id judul tahun }
          }
        }
      }`;
      await panggilApi('POST', '/graphql', { query }, false);
    } else if (pilih === '10') {
      console.log('Pilih mutation:');
      console.log('  a. tambahGenre (khusus admin)');
      console.log('  b. tambahAlbum (admin & editor)');
      const sub = (await rl.question('Pilihan (a/b): ')).trim().toLowerCase();
      if (sub === 'a') {
        const nama = (await rl.question('Nama genre: ')).trim();
        const kategori = (await rl.question('Kategori (tradisional/modern): ')).trim();
        const query = `mutation($nama: String!, $kategori: String!) {
          tambahGenre(nama: $nama, kategori: $kategori) { id nama kategori }
        }`;
        await panggilApi('POST', '/graphql', { query, variables: { nama, kategori } });
      } else if (sub === 'b') {
        const judul = (await rl.question('Judul album: ')).trim();
        const tahun = Number(await rl.question('Tahun: '));
        const musisiId = Number(await rl.question('ID Musisi: '));
        const query = `mutation($judul: String!, $tahun: Int!, $musisiId: Int!) {
          tambahAlbum(judul: $judul, tahun: $tahun, musisiId: $musisiId) { id judul tahun }
        }`;
        await panggilApi('POST', '/graphql', { query, variables: { judul, tahun, musisiId } });
      }
    } else if (pilih === '11') {
      tokenAktif = '';
      userAktif = null;
      console.log('>> Token lokal dihapus.');
    } else {
      console.log('Pilihan tidak valid.');
    }
  }

  rl.close();
}

main();