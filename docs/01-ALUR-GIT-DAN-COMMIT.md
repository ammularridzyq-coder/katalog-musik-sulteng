# Alur GitHub yang wajib diikuti

Contoh nama branch:
- `feature/anggota-1-auth`
- `feature/anggota-2-graphql`
- `feature/anggota-3-public-api`
- `feature/anggota-4-versioning`
- `feature/anggota-5-docs-testing`

## Baseline oleh ketua
```bash
git init
git branch -M main
git add .
git commit -m "chore: inisialisasi struktur proyek MUSIK SULTENG"
git remote add origin https://github.com/USERNAME/musik-sulteng.git
git push -u origin main
```

## Setiap anggota (jalankan dengan akun masing-masing)
```bash
git config user.name "Nama Anggota"
git config user.email "email-github-anggota@example.com"
git checkout main
git pull origin main
git checkout -b feature/anggota-N-tugas
# edit file sesuai tanggung jawab
npm run check
git add file-yang-dikerjakan
git commit -m "feat(auth): menambahkan autentikasi dan role"
git push -u origin feature/anggota-N-tugas
```

Lalu buat Pull Request melalui GitHub, minta review, dan merge ke `main`. Commit harus benar-benar berasal dari anggota yang mengerjakan. Jangan mengubah author commit untuk mengakali kontribusi.

## Tag rilis
```bash
git checkout main
git pull origin main
git tag -a v1.0.0 -m "Rilis final MUSIK SULTENG"
git push origin v1.0.0
```

## Bukti untuk laporan
Screenshot halaman Commits, daftar Branches, Pull Requests yang sudah merged, tag `v1.0.0`, Swagger Editor, Collection Runner, dan demo endpoint.
