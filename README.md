# MUSIK SULTENG API — Final Project Rekayasa API

API katalog musik tradisional dan modern Sulawesi Tengah. Proyek ini dibangun menggunakan **Node.js standar (`http`) tanpa framework tambahan**, di mana satu-satunya *dependency* eksternal yang digunakan adalah **GraphQL** sesuai dengan ketentuan tugas besar.

---

## 👥 Anggota Kelompok
1. **Nadya Syahara Salihin** (F5512510002) — Keamanan API (API Key, Login, Hash Password, Token JWT/HMAC, & Role-based Access Control)
2. **Muh. Ammul Arridzyq** (F5512510020) — GraphQL (Query relasi, argumen, dan Mutation terproteksi)
3. **Nurmasyita Alfatia Manaba** (F5512510034) — Integrasi Public API (Wikipedia & iTunes Search API dengan sistem *timeout* dan *fallback*)
4. **Giri Ariska Putri** (F5512510035) — REST API Versioning (Kompatibilitas endpoint `/v1` lama dengan header `Sunset` dan `Deprecation`, berdampingan dengan `/v2`)
5. **Aziza Hijran** (F5512520040) — Dokumentasi & Pengujian (OpenAPI Specification 3.0, Postman Collection & Runner, Client Console, serta panduan proyek)

---

## 📂 Struktur & Penjelasan Isi Proyek
* **`src/auth.js`**: Modul keamanan untuk enkripsi *password* (scrypt + salt), verifikasi kredensial *login*, penandatanganan token HMAC-SHA256, dan validasi *role* (`admin` / `editor`)[cite: 1].
* **`src/graphql.js`**: Modul GraphQL untuk menangani *query* data berelasi (Genre, Musisi, Album, Lagu) serta *mutation* penambahan data yang dilindungi hak akses *admin*[cite: 1].
* **`src/public-api.js`**: Modul integrasi layanan luar (*Wikipedia REST API* dan *iTunes Search API*) untuk memperkaya detail data musisi dan album secara *asynchronous*[cite: 1].
* **`src/routes-v1.js`**: Kontrak REST API versi 1 untuk menjaga kompatibilitas mundur (*backward compatibility*) lengkap dengan header `Sunset` dan `Deprecation`[cite: 1].
* **`src/routes-v2.js`**: Kontrak REST API versi 2 (utama) yang mendukung operasi CRUD penuh, proteksi *role* untuk metode tulis (POST, PUT, DELETE), serta pengayaan data dari Public API[cite: 1].
* **`src/service.js` & `src/store.js`**: Lapisan logika bisnis dan pengelolaan penyimpanan data lokal berbasis file JSON.
* **`src/errors.js` & `src/http-util.js`**: Modul penanganan *custom error* (seperti status 401, 403, 404, 405) serta utilitas pembacaan bodi HTTP.
* **`data/`**: Berisi file basis data lokal (seperti `users.json` dan data katalog musik).
* **`openapi.yaml`**: Berkas spesifikasi dokumentasi OpenAPI 3.0 yang merangkum seluruh endpoint REST dan GraphQL[cite: 1].
* **`postman/`**: Berkas koleksi Postman (*JSON Collection*) lengkap dengan skrip pengujian otomatis (*test scripts*)[cite: 1].
* **`client/console.js`**: Program konsol interaktif berbasis Node.js untuk menguji alur autentikasi, API key, dan *Bearer token* melalui terminal[cite: 1].
* **`server.js`**: Berkas utama titik masuk (*entry point*) peladen HTTP yang merangkute seluruh modul di atas[cite: 1].

---

## ⚙️ Persiapan & Instalasi Lokal

1. **Prasyarat:** Pastikan komputer Anda telah terpasang **Node.js (versi 18 atau lebih baru)** dan **Git**[cite: 1].
2. **Kloning Repository:**
   ```bash
   git clone [https://github.com/ammularridzyq-coder/katalog-musik-sulteng.git](https://github.com/ammularridzyq-coder/katalog-musik-sulteng.git)
   cd katalog-musik-sulteng
