# MUSIK SULTENG API — Final Project Rekayasa API

API katalog musik tradisional dan modern Sulawesi Tengah. Proyek ini dibangun menggunakan **Node.js standar (`http`) tanpa framework tambahan**, dengan satu-satunya *dependency* eksternal yaitu **`graphql`** sesuai ketentuan tugas akhir Rekayasa API.

---

## Anggota Kelompok
1. **Nadya Syahara Salihin** (F5512510002) — Keamanan API (API Key, Login, Hash Password `scrypt`, Token HMAC-SHA256, & Role-based Access Control)
2. **Muh. Ammul Arridzyq** (F5512510020) — GraphQL (Query relasi, argumen, dan Mutation terproteksi)
3. **Nurmasyita Alfatia Manaba** (F5512510034) — Integrasi Public API (Wikipedia REST API & iTunes Search API dengan *timeout* dan *fallback*)
4. **Giri Ariska Putri** (F5512510035) — REST API Versioning (Kompatibilitas endpoint `/v1` format MusicVault dengan header `Sunset` & `Deprecation`, berdampingan dengan `/v2`)
5. **Aziza Hijran** (F5512520040) — Dokumentasi & Pengujian (OpenAPI Specification 3.0.3, Postman Collection & Runner, Client Console, serta panduan proyek)

---

## Struktur Proyek
- **`src/auth.js`**: Modul keamanan untuk enkripsi *password* (`scrypt` + *salt*), verifikasi kredensial *login*, penandatanganan token HMAC-SHA256, dan validasi *role* (`admin` / `editor`).
- **`src/graphql.js`**: Modul GraphQL untuk menangani *query* data berelasi (`Genre`, `Musisi`, `Album`, `Lagu`) serta *mutation* penambahan data yang dilindungi hak akses *role*.
- **`src/public-api.js`**: Modul integrasi layanan luar (*Wikipedia REST API* dan *iTunes Search API*) untuk memperkaya detail data musisi dan album secara *asynchronous*.
- **`src/routes-v1.js`**: Kontrak REST API versi 1 untuk menjaga kompatibilitas mundur (*backward compatibility*) format MusicVault lengkap dengan header `Sunset` dan `Deprecation`.
- **`src/routes-v2.js`**: Kontrak REST API versi 2 (utama) yang mendukung operasi CRUD penuh, proteksi *role* (`editor` untuk `POST`/`PUT` album & lagu; `admin` untuk seluruh operasi termasuk `DELETE` & `genre`), serta pengayaan data dari Public API.
- **`src/service.js` & `src/store.js`**: Lapisan logika bisnis, validasi integritas relasi, dan pengelolaan penyimpanan data berbasis file JSON.
- **`src/errors.js` & `src/http-util.js`**: Modul penanganan *custom error* (400, 401, 403, 404, 405, 409) serta utilitas pembacaan bodi dan pengiriman respons HTTP.
- **`data/`**: Berisi file basis data katalog musik (`genre.json`, `musisi.json`, `album.json`, `lagu.json`). File `users.json` otomatis dibuat lokal saat server dijalankan dan dikecualikan dari Git.
- **`openapi.yaml`**: Berkas spesifikasi dokumentasi OpenAPI 3.0.3 yang merangkum seluruh endpoint REST (`/v1`, `/v2`, `/auth`) dan `/graphql`.
- **`postman/`**: Berkas koleksi Postman (`MUSIK-SULTENG.postman_collection.json`) lengkap dengan skrip pengujian otomatis (*test scripts*) dan pembersihan data uji.
- **`client/console.js`**: Program klien konsol interaktif berbasis Node.js untuk menguji alur autentikasi, API key, dan *Bearer token* melalui terminal.
- **`server.js`**: Berkas utama titik masuk (*entry point*) peladen HTTP.

---

## Persiapan & Cara Menjalankan Proyek

1. **Prasyarat**
   Pastikan perangkat Anda telah terpasang **Node.js (versi 18 atau lebih baru)** dan **Git**.

2. **Kloning Repository**
   ```bash
   git clone [https://github.com/ammularridzyq-coder/katalog-musik-sulteng.git](https://github.com/ammularridzyq-coder/katalog-musik-sulteng.git)
   cd katalog-musik-sulteng