# MUSIK SULTENG — Folder Implementasi Bertahap

Ini adalah baseline untuk dikerjakan secara kolaboratif. Fitur belum lengkap; ikuti `docs/` dan gunakan folder `01-MUSIK-SULTENG-LENGKAP` sebagai referensi akhir.

## Jalankan baseline

```bash
npm install
node server.js
```

Endpoint REST awal `/v2/{genre|musisi|album|lagu}` menggunakan data JSON. Fitur autentikasi, GraphQL, integrasi public API, versioning, dokumentasi dan test harus diselesaikan melalui branch anggota.

## Integrasi Public API

- Detail musisi (GET /v2/musisi/:id) memanggil Wikipedia REST API (id.wikipedia.org) dan hasilnya ada di properti `publicApi`.
- Detail album (GET /v2/album/:id) memanggil iTunes Search API dan hasilnya ada di properti `publicApi`.
- Pemanggilan dilakukan dari server dengan batas waktu 4,5 detik.
- Jika API luar gagal atau timeout, `publicApi` berisi `tersedia: false` beserta `alasan`, dan server tetap berjalan.
