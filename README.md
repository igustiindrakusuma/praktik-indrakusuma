# Situs Praktik Mandiri dr. I G N Lanang Indrakusuma
Situs informasi publik praktik dokter umum di Sukawati, Gianyar. HTML/CSS statis, responsive, GitHub Pages. Tidak memiliki backend, formulir pasien, cookies, analytics, atau database. Tidak memuat SIP scan, tanda tangan, rekam medis, kredensial, atau data privat.

## Pengembangan
- `docs/index.html`: isi situs; `docs/assets/style.css`: tata visual; `docs/assets/logo.png`: logo resmi; `docs/assets/icon.png`: potongan emblem asli.
- Jalankan `python3 -m http.server 8000 --directory docs` untuk preview.
- GitHub Pages menerbitkan branch main dari /docs. Setiap push yang lolos review menjadi pembaruan otomatis.
- Periksa tampilan mobile dan desktop, navigasi, tautan kontak, dan informasi lokasi/jam sebelum push.
- Logo dan materi brand bukan lisensi bebas pakai.

## SEO blog
- Gunakan judul unik berbasis search intent, slug deskriptif, meta description alami, subjudul substantif, referensi ilmiah, dan review dokter. Jangan keyword stuffing; jumlah kata bukan jaminan peringkat.
- Setelah mengubah artikel publik dan articles.json, jalankan python3 scripts/update-blog-index.py untuk membuat kartu HTML crawlable dan sitemap.xml. Draf belum disetujui tetap di luar repo.
