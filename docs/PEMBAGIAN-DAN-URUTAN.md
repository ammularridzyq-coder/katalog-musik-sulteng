# Pembagian dan urutan implementasi

## Baseline ketua
Unggah kode dasar proyek ini ke `main` dengan pesan `chore: inisialisasi proyek MUSIK SULTENG`. Pastikan baseline dapat dijalankan (`node server.js`). Lalu setiap anggota bekerja pada branch terpisah.

| Urutan | Penanggung jawab | Branch | Berkas utama | Hasil yang harus terlihat |
|---|---|---|---|---|
| 1 | Anggota 1 | `feature/auth` | `src/auth.js`, `server.js`, `src/routes-v2.js` | API key, login, hash, token, role, 401/403 |
| 2 | Anggota 2 | `feature/graphql` | `src/graphql.js`, `server.js` | 2+ query, query argumen, relasi, mutation |
| 3 | Anggota 3 | `feature/public-api` | `src/public-api.js`, `src/routes-v2.js` | Wikipedia + iTunes, fallback kegagalan |
| 4 | Anggota 4 | `feature/versioning` | `src/routes-v1.js`, `server.js` | /v1 dan /v2, header Sunset |
| 5 | Anggota 5 | `feature/docs-testing` | `openapi.yaml`, `postman/`, `client/`, `README.md` | Swagger valid, 5+ test, console client |

Setiap anggota membuat commit sendiri. Setelah fitur diuji, push branch dan buat Pull Request. Reviewer memberi komentar; pemilik branch memperbaiki lalu merge. Anggota berikutnya selalu pull `main` terbaru sebelum mulai.

## Template per anggota
```bash
git checkout main
git pull origin main
git checkout -b feature/NAMA-FITUR
# kerjakan dan uji bagian sendiri
npm run check
git add src/file-yang-diubah
git commit -m "feat: jelaskan perubahan yang dibuat"
git push -u origin feature/NAMA-FITUR
```

## Bukti kontribusi
Catat nama, NIM, file yang diubah, nomor PR, hash commit, hasil test, dan bagian demo. Dilarang membuat commit kosong atau mengubah author untuk memanipulasi riwayat.
