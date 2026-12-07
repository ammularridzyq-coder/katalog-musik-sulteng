# Tugas anggota dan rujukan kode

Kode lengkap setiap bagian ada di folder `01-MUSIK-SULTENG-LENGKAP` dengan path yang sama. Baca, pahami, lalu implementasikan sendiri di folder ini. Jangan asal salin kode tanpa memahami karena wawancara individu dapat meminta penjelasan baris kode dan perubahan kecil langsung.

## Anggota 1 — Security
Baca referensi: `src/auth.js`, `server.js`, `src/routes-v2.js`.
Implementasikan API key untuk semua request; endpoint login; password hash; token HMAC bertanda tangan dan expiry; role admin/editor; respons 401 dan 403. Tes API key salah, login gagal, tanpa token, dan editor mencoba operasi admin.

## Anggota 2 — GraphQL
Baca referensi: `src/graphql.js` dan `server.js`.
Tambahkan endpoint POST `/graphql`; query `genres`, `musisi(id)`, `albums`, `album(id)`; related data; mutation tambah genre; pemeriksaan otorisasi mutation. Gunakan service dan validasi yang sama dengan REST.

## Anggota 3 — Integrasi public API
Baca referensi: `src/public-api.js` dan `src/routes-v2.js`.
Panggil Wikipedia untuk ringkasan musisi dan iTunes Search API untuk informasi album. Panggilan wajib dari server. Terapkan timeout dan fallback supaya API utama tetap merespons jika layanan luar gagal.

## Anggota 4 — Versioning
Baca referensi: `src/routes-v1.js`, `src/routes-v2.js`, `server.js`.
Pertahankan `/v2` sebagai kontrak baru dan buat `/v1` untuk GET dalam bentuk respons lama. Tambahkan header Sunset dan tandai deprecated di OpenAPI.

## Anggota 5 — Docs, test, client
Baca referensi: `openapi.yaml`, `postman/MUSIK-SULTENG.postman_collection.json`, `client/console.js`, `README.md`.
Lengkapi semua endpoint/parameter/body/response/security di OpenAPI; minimal lima test termasuk dua negatif; token login tersimpan otomatis; jalankan Collection Runner berulang; client console wajib mengirim API key, login, dan token.

## Semua anggota
Pahami relasi `genre -> musisi -> album -> lagu`, aturan validasi, penyimpanan JSON, dan alur `server.js -> route -> service -> store`. Gunakan data yang sumbernya dapat diverifikasi.
