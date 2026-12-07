# Panduan kerja per anggota

Setiap anggota membaca kode referensi pada folder `01-MUSIK-SULTENG-LENGKAP`, kemudian mengerjakan bagian miliknya di folder kerja `02-MUSIK-SULTENG-BERTAHAP`. Nama anggota dan NIM diisi sendiri oleh kelompok; jangan mengarang identitas.

## Anggota 1 — Keamanan
File utama: `src/auth.js`, `server.js`, `src/routes-v2.js`.
Pahami API key pada setiap request, hash password scrypt, token HMAC bertanda tangan dan kedaluwarsa, serta perbedaan 401 (belum terautentikasi) dan 403 (sudah login tetapi role tidak berhak). Uji login benar/salah, request tanpa API key, tanpa token, dan role editor saat mengakses operasi admin.

## Anggota 2 — GraphQL
File utama: `src/graphql.js`, `server.js`.
Buat `POST /graphql`, minimal dua query (salah satunya memakai argumen), related data antarsumber, dan satu mutation. Gunakan service yang sama dengan REST agar aturan validasi konsisten. Mutation harus memeriksa role dan menghasilkan 401/403 secara tepat.

## Anggota 3 — Public API
File utama: `src/public-api.js`, `src/routes-v2.js`.
Integrasikan Wikipedia untuk ringkasan musisi dan iTunes Search API untuk pencarian album. Panggilan harus dilakukan dari server, hasilnya muncul pada response API lokal, dan timeout/kegagalan layanan luar tidak boleh menjatuhkan server. Cantumkan dokumentasi resmi dan sumber data di laporan.

## Anggota 4 — Versioning
File utama: `src/routes-v1.js`, `src/routes-v2.js`, `server.js`.
Pastikan `/v1` dan `/v2` hidup berdampingan. `/v1` tetap GET dengan bentuk data lama dan header `Sunset`; `/v2` memakai kontrak baru. Jelaskan breaking change berdasarkan bentuk respons proyek sebelumnya.

## Anggota 5 — Dokumentasi dan pengujian
File utama: `openapi.yaml`, `postman/`, `README.md`, `client/`.
Dokumentasikan endpoint, parameter, request body, response, API key dan bearer token. Buat minimal lima test case dengan sekurang-kurangnya dua negatif, simpan token otomatis dari login, jalankan Collection Runner berulang kali. Perbarui client console agar mengirim API key, login, dan bearer token.

## Wajib semua anggota
- Pahami alur request dari `server.js` ke route, service, validasi, dan store.
- Jalankan server dan minimal satu skenario fitur anggota lain.
- Siapkan penjelasan kode dan commit sendiri untuk wawancara.
- Jangan mengaku mengerjakan bagian yang tidak dikerjakan.
