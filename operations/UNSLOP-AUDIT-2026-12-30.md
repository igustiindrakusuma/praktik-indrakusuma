# Audit visual Unslop — 30 Desember 2026 (WITA)

Acuan metode: [Unslop oleh Damir Sokolovsky (@heydamir)](https://github.com/heydamir/unslop), lisensi CC BY 4.0, ref `86c7e48a902b3ebab404a79489efdf16ae068773`. Audit dan keputusan di bawah adalah adaptasi khusus praktik ini, bukan desain atau tulisan salinan. Baseline website `58d9b63f63fa217575558bc405bd08fa90f196bc`.

## Direction
- **Praktik:** informasi klinik dan edukasi untuk pasien dokter umum di Sukawati.
- **Karakter:** tenang, akrab, teliti.
- **Dunia:** konsultasi sehari-hari di Bali; kertas hangat dan hijau tua dari logo resmi.
- **Fokus:** portrait asli dr. Indra serta kartu tarif konsultasi Rp50.000. Gambar artikel tetap penjelas topik.
- **Signature:** empat kelopak logo resmi dan navigasi recessed dengan gerak sesuai scroll; bukan ornamen pada setiap permukaan.

## Temuan visual dan keputusan
Baseline desktop dan mobile pada beranda, blog, dan artikel menunjukkan light slop, bukan kebutuhan mengganti identitas atau layout.
- Dua CTA utama/sekunder sama-sama mengilap dan berkompetisi; hilangkan glow/background gradient, bedakan CTA utama dan sekunder dengan isi/garis.
- Dock, review, filter/topik, search, plus layanan dan tombol artikel memiliki bayangan tebal yang tidak diperlukan: permukaan dan outline yang lebih tenang, active dock tetap inset, hover/transform/reduced-motion tetap.
- Logo parallax besar bersaing dengan teks; kecilkan footprint dan opasitas (tetap terlihat, arah dan rotasi tetap). Jangan ubah master logo.
- Ritme bagian, hero mobile dan konten edukasi dapat lebih singkat; rapatkan margin/padding seperlunya. Foto asli tetap fokus, tarif tetap pertama dan warna hero.
- Copy intro mengulang lokasi/profesi; ubah menjadi kalimat langsung. Label bantuan dan edukasi lebih spesifik; kategori tampil sentence case. Katalog, isi klinis, judul dan metadata artikel tidak berubah.
- Blog feature dua kolom tidak memerlukan ruang kosong akibat stretch; gunakan tinggi intrinsik dan topik/filter yang lebih sederhana. Semua 17 tautan tetap static dan crawlable.
- FAQ: indikator panah bawah di kanan, garis pemisah dan target sentuh cukup; semantics details, animasi terukur, keyboard dan reduced-motion tetap.
- Artikel: callout pembuka dan kategori lebih tenang; jangan mengubah satu pun kata klinis, sumber atau ilustrasi.

## Bukti
- 6 lebar (320,390,768,1024,1280,1440): 3 template, 18 skenario Chromium, tanpa horizontal overflow, gambar lokal terbaca, filter/search dan like lokal, persetujuan statistik ditolak, tidak ada request eksternal.
- Modal/menu/FAQ interaksi aktual PASS. Scroll lokal Chromium p95 16.8 ms (39 interval) pada mesin uji; bukan jaminan FPS setiap perangkat.
- SEO, security dan analytics gates PASS, sitemap 19 URL, 17 gambar artikel, 3 kartu terbaru. Body artikel, canonical, H1, rujukan, harga/jam/status dan kontak tetap.
- Tidak menambahkan runtime library, font eksternal, layanan, aset gambar baru atau biaya. Browser QA developer opsional `PRAKTIK_PLAYWRIGHT_PATH=/path/to/playwright-core node scripts/test-unslop-ui.cjs`; bukan dependency produksi.
