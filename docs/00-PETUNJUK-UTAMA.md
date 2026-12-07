# Petunjuk utama tim

## Tujuan dua folder
- `01-MUSIK-SULTENG-LENGKAP`: referensi akhir. Baca struktur, bandingkan kode, jalankan, dan gunakan untuk memahami target fitur.
- `02-MUSIK-SULTENG-BERTAHAP`: folder kerja GitHub. Mulai dari kode dasar, lalu setiap anggota mengambil tugas pada branch masing-masing dan menambahkan implementasi yang benar-benar dipahami.

Jangan mengunggah folder referensi lengkap sebagai satu commit jika tujuan kelompok adalah menunjukkan proses kontribusi bertahap. Jangan membuat commit palsu atau memakai identitas anggota lain.

## Urutan kerja yang disarankan
1. Ketua membuat repository kosong dan mengunggah baseline dari folder 02.
2. Setiap anggota mengatur `git config user.name` dan `git config user.email` memakai identitas GitHub miliknya sendiri.
3. Anggota membuat branch sesuai tugas, implementasi, pengujian, lalu commit.
4. Push branch dan buat Pull Request ke `main`. Anggota lain melakukan review.
5. Merge hanya setelah fitur diuji. Jangan menggabungkan file `.env`, `node_modules`, atau token.
6. Setelah seluruh fitur stabil, jalankan semua pengujian, buat tag rilis `v1.0.0`, dan dokumentasikan kontribusi.

## Pembagian default untuk 5 orang
- Anggota 1: API key, login, token, hash password, role, status 401/403.
- Anggota 2: GraphQL query, related data, mutation dan otorisasi mutation.
- Anggota 3: integrasi Wikipedia dan iTunes, timeout dan fallback.
- Anggota 4: REST versioning v1/v2, kompatibilitas, header Sunset.
- Anggota 5: OpenAPI, Postman test, README, client console, integrasi akhir dan release.

Jika kelompok hanya 4 orang, gabungkan tugas anggota 4 dan 5 atau sesuaikan berdasarkan kesepakatan. Semua anggota tetap wajib punya commit sendiri.

## Aturan penting dari lembar tugas
Node.js `http` tanpa framework; package tambahan yang diizinkan hanya `graphql`. Data JSON (MongoDB dengan driver resmi adalah opsi nilai tambah). Proyek harus relevan dengan Untad/Sulawesi Tengah. Codebase wisata praktikum tidak boleh dipakai. Dua public API harus dipanggil dari sisi server. Laporan maksimal 25 halaman isi; demo 15 menit dan tanya jawab 5 menit; seluruh anggota ikut demo dan wawancara.
