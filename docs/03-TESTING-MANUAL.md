# Uji manual cepat

Atur header `x-api-key: dev-api-key-change-me` pada semua request.

1. Login admin: `POST /auth/login`, body `{"username":"admin","password":"Admin123!"}`.
2. Simpan `token` dari response.
3. Tambah genre: `POST /v2/genre`, header `Authorization: Bearer TOKEN`, body `{"nama":"Musik Tradisional","kategori":"tradisional","deskripsi":"Musik daerah Sulawesi Tengah"}`.
4. Ambil daftar: `GET /v2/genre`.
5. Versi lama: `GET /v1/genre`, periksa header `Sunset`.
6. GraphQL query: `{"query":"{ genres { id nama kategori } }"}`.
7. GraphQL query berargumen: `{"query":"{ musisi(id: 1) { id nama genre { nama } } }"}`.
8. GraphQL mutation admin: `{"query":"mutation { tambahGenre(nama: \"Musik Modern\", kategori: \"modern\") { id nama } }"}` dengan bearer token.
9. Cek integrasi: buat data musisi dan album yang valid, lalu GET detail masing-masing. Public API boleh mengembalikan fallback bila internet tidak tersedia.

Data musisi harus memakai `genreId` yang sudah ada. Album memakai `musisiId`, lagu memakai `albumId`. Gunakan data nyata/terverifikasi dan hindari klaim bahwa contoh data adalah representasi lengkap musik daerah.
