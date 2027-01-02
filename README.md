# Situs Praktik Mandiri dr. I G N Lanang Indrakusuma
Situs informasi publik praktik dokter umum di Sukawati, Gianyar. HTML/CSS statis, responsive, GitHub Pages. Tidak memiliki backend, formulir pasien atau database. Tidak memuat SIP scan, tanda tangan, rekam medis, kredensial, atau data privat.

## Standar operasional
Baca [SOP Pengelolaan Website](operations/WEBSITE-SOP.md) dan [AGENTS.md](AGENTS.md) sebelum riset, penulisan, perubahan UI, SEO, atau publikasi. SOP berada di luar direktori publikasi dan tidak memuat informasi pasien atau akses privat.

## Pengembangan
- `docs/index.html`: isi situs; `docs/assets/style.css`: tata visual; `docs/assets/logo.png`: wordmark resmi dengan ikon 3D; `docs/assets/icon.png`: ikon 3D resmi. [Master sumber kebenaran](brand/README.md).
- Jalankan `python3 -m http.server 8000 --directory docs` untuk preview.
- GitHub Pages menerbitkan branch main dari /docs. Setiap push yang lolos review menjadi pembaruan otomatis.
- Periksa tampilan mobile dan desktop, navigasi, tautan kontak, dan informasi lokasi/jam sebelum push.
- Logo dan materi brand bukan lisensi bebas pakai.

## SEO blog
- Gunakan judul unik berbasis search intent, slug deskriptif, meta description alami, subjudul substantif, referensi ilmiah yang benar-benar diperiksa, dan byline jujur; jangan klaim review dokter tanpa review aktual. Jangan keyword stuffing; jumlah kata bukan jaminan peringkat.
- Setelah mengubah artikel publik dan articles.json, jalankan python3 scripts/update-blog-index.py untuk membuat kartu HTML crawlable, 3 artikel terbaru di beranda (katalog urutan terbaru dahulu), dan sitemap.xml. Draf yang belum memenuhi seluruh gerbang akurasi dan visual tetap di luar repo.

## Statistik dan privasi
- GA4 hanya di beranda, setelah pengunjung memilih Izinkan statistik. Pilihan dapat ditarik kapan saja. Tidak ada tag GA pada blog/artikel; Search Console mencakup situs secara terpisah.
- Enhanced Measurement dan opsi berbagi data tambahan nonaktif. Tidak mengirim data kontak, formulir, user ID, istilah pencarian, query URL, atau detail artikel. Tag dibatasi ke rute beranda yang dikenal dan referrer aman; page_location dan page_title diset statis. Perolehan data GA4 sengaja terbatas. Jangan gunakan tag atau data untuk iklan/retargeting.
- Measurement ID publik bukan kredensial. Jangan simpan API secret atau data pribadi di repo.

- Uji kontrak persetujuan dan sanitasi dengan `node scripts/test-analytics.cjs` sebelum mengubah script.

## Security
All public HTML pages use a restrictive Content Security Policy and no-referrer. Google Analytics is allowed only on the opt-in homepage, using the [Google non-ad Analytics CSP guidance](https://developers.google.com/tag-platform/security/guides/csp). All other pages allow local resources only. No inline executable JavaScript, forms, external embeds or advertising tags. HTTPS/HSTS are supplied by GitHub Pages. Meta CSP does not enforce frame-ancestors, and GitHub Pages custom response headers are not configured.
 
Before publishing, run `python3 scripts/security_check.py --apply` and `node scripts/test-analytics.cjs`. The security workflow checks every main push and pull request with read-only permission, standard free runners and no new runtime services. The checker flags common secret patterns (not an exhaustive secret scanner); do not introduce credentials or sensitive records. A failing check reports a problem; branch-source Pages deployment remains independent of this workflow.

## Bahasa Indonesia dan English
Static EN homepage/library under `docs/en/`; see SOP section 9 for translation source, clinical QA, localized navigation, reciprocal hreflang and sitemap. No price disclosure; no English-page analytics or external translation service.
