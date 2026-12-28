# SOP pengelolaan website praktik dr. I G N Lanang Indrakusuma
Revisi 1.5 — 29 Desember 2026 (WITA)

## 1. Ruang lingkup dan prinsip
Situs resmi: https://igustiindrakusuma.github.io/praktik-indrakusuma/. Repository `igustiindrakusuma/praktik-indrakusuma`, branch `main`, GitHub Pages dari `docs/`. SOP ini berlaku untuk artikel, desain, SEO, statistik agregat, dan pemeliharaan teknis. Baca juga [AGENTS.md](../AGENTS.md) dan [README](../README.md). Ambil versi terbaru sebelum setiap pekerjaan; jangan memakai template atau snapshot historis sebagai dasar rilis.

Empat prinsip: otomatisasi, simplicity, performance, security; tanpa over-engineering, layanan berbayar atau backend baru tanpa keputusan pemilik. Akurasi klinis, keselamatan, privasi dan kejujuran mendahului target kuantitas, jadwal, ranking, biaya dan estetika. Jangan mengaku mendapat review dokter jika tidak benar-benar ada review. Publikasi langsung hanya dalam cakupan editorial/SEO yang sudah disetujui pemilik; tidak mengizinkan perubahan status praktik, tarif, SIP, jadwal, akun, pelacakan, data pasien, atau komunikasi eksternal. Untuk perubahan baru berskala besar, gunakan preview dan persetujuan desain sesuai arahan pemilik. Jangan taruh izin privat, akses dashboard, informasi pasien, kunci, identitas reviewer atau catatan internal sensitif dalam repo publik.

## 2. Rutinitas editorial
- Target tiga artikel kesehatan orisinal berbahasa Indonesia per hari, 1.000–2.000 kata isi utama per artikel (bukan judul, navigasi, metadata atau daftar referensi). Hari Minggu WITA, satu dari tiga berupa case report populer, bukan artikel tambahan. Jika terlewat karena kualitas/akses, prioritaskan dalam pekan yang sama; cek katalog sebelum retry.
- Jangan memaksakan kuota panjang/jumlah. Kurangi jumlah atau tunda sampai seluruh klaim dan ilustrasi lulus. Jangan publikasi draft, placeholder, atau topik yang tidak dapat diverifikasi.
- Gunakan tulisan natural, humanis dan answer-first: pembuka langsung menjawab pertanyaan, bahasa awam, contoh sehari-hari, subjudul mudah dipindai, penjelasan mekanisme secukupnya, langkah aman, kapan konsultasi / kapan IGD bila relevan, kesimpulan eksplisit. Tidak ada filler, judul menakutkan, diagnosis individual, janji kesembuhan, klaim pengalaman pribadi dokter atau ajakan pemasaran berlebihan.
- Katalog `docs/blog/articles.json` disusun terbaru dahulu; publikasi baru ditambahkan di depan. Generator otomatis menampilkan tiga artikel teratas di section Artikel kesehatan terbaru setelah Edukasi Kesehatan sebelum FAQ pada beranda; tautan HTML statis, judul/excerpt dan thumbnail yang valid, tanpa tracking tambahan.
- Selalu baca katalog `docs/blog/articles.json` dan artikel terkait untuk menghindari duplikasi topik, slug, judul dan keyword cannibalization.

### FLSR: Finding, Listing, Sorting, Recreating
1. Finding: baca `AGENTS.md` dan `INSIGHTS.md` di repo `igustiindrakusuma/FLSR-Medical-Edutainment` jika tersedia. Cari pertanyaan nyata dari search intent, hasil pencarian, data agregat Search Console (GSC), dan literatur resmi aktual. Riset `research/` adalah bukti bertanggal, bukan data terkini otomatis.
2. Listing: daftar kandidat keyword, intent, pertanyaan terkait, hook/premis/payoff, dan potensi sumber primer; catat bukti pencarian, bukan perkiraan volume yang dibuat-buat.
3. Sorting: prioritaskan relevansi kesehatan sehari-hari, Bali/Sukawati/Gianyar bila alami, kebutuhan pembaca, bukti permintaan, kesempatan ranking dan kualitas sumber. Lihat artikel yang sudah ada; perbaiki artikel lama bila intent sama.
4. Recreating: buat naskah asli untuk kebutuhan pembaca, bukan menyalin konten pesaing. Gunakan keyword utama spesifik secara alami dalam judul, H1, pembuka, dan subjudul yang relevan. Jangan keyword stuffing, doorway pages atau konten massal tanpa nilai.

### Gerbang akurasi medis (WAJIB)
- Buka dan baca sumber asli yang relevan untuk setiap klaim medis, mekanisme, angka, batas waktu, tanda bahaya, tindakan dan pernyataan risiko. Utamakan Kemenkes RI/pedoman nasional terkini, WHO, CDC, NIH/NIDDK, BPOM, IDAI/perhimpunan spesialis, dan jurnal peer-reviewed yang sesuai; gunakan sumber lokal untuk epidemiologi Indonesia. Cek status berlaku, tanggal, populasi, unit, pembanding dan keterbatasan; cek silang sumber independen bila tersedia.
- Bedakan panduan klinis dari studi tunggal dan asosiasi dari kausalitas; angka historis lokal tidak boleh diperlakukan sebagai prevalensi hari ini. Cantumkan referensi tepat (judul/instansi/tahun bila tersedia, DOI atau URL sumber) dan cocokkan setiap klaim dengan sumber yang benar-benar mendukungnya. Jangan mengarang statistik, judul, DOI, kutipan atau pengalaman; jika sumber tidak terbuka/tidak konsisten, hilangkan klaim atau cari pengganti sah.
- Hindari resep/dosis individu serta saran terapi yang berisiko; informasi umum bukan diagnosis dan tidak menggantikan konsultasi. Tanda bahaya memerlukan instruksi pertolongan yang tepat dan tidak boleh tertunda oleh CTA Instagram. Jaga byline jujur, misalnya “Artikel edukasi kesehatan praktik”; jangan menambahkan `reviewedBy` atau label “ditinjau dr. Indra” tanpa kajian aktual. Catat pemeriksaan sumber per artikel secara ringkas; tidak menyimpan data pribadi.
- Jika tidak lulus, revisi atau ganti topik; jika tetap meragukan, tahan artikel dan laporkan alasan. Tidak ada jalur pintas.

### Edisi case report
Gunakan laporan kasus jurnal asli yang telah dipublikasikan secara sah dan dibaca (DOI/PubMed dan isi yang memadai). Sebut secara jelas bahwa kisah berasal dari literatur, bukan pasien praktik. Tulis narasi awam yang hormat, pisahkan kronologi yang tercatat dari konteks medis umum; cantumkan sumber/tahun/DOI, batasan satu kasus dan pelajaran praktis, bukan bukti prevalensi atau sebab-akibat. Jangan menciptakan dialog, usia, gejala, pemeriksaan, hasil, prognosis atau ilustrasi sebagai bukti kasus; hindari identitas, foto pasien, detail pengenal sensitif, sensasionalisme, dan rekam medis klinik.

## 3. Ilustrasi artikel — wajib untuk setiap publikasi baru
1. Buat gambar editorial fotorealistik orisinal dengan ImageGen, berbeda untuk setiap artikel: lanskap 3:2, cahaya alami, warna netral/sage, konteks Indonesia bila sesuai. Subjek fiktif, bukan pasien sebenarnya. Jangan tampilkan hasil diagnostik, angka klinis, produk bermerek, teks, teknik pertolongan tidak teruji, foto pasien atau prosedur berbahaya. Tidak boleh menyesuaikan fakta medis demi gambar.
2. Inspeksi visual setiap gambar; tolak artefak, makna yang keliru dan ilustrasi yang menyiratkan diagnosis/fakta palsu. Tulis alt text deskriptif Indonesia sesuai gambar sebenarnya, bukan daftar keyword. Label: “Ilustrasi AI, bukan foto pasien atau dokumentasi kasus.”
3. Simpan asli terpisah; hanya terbitkan WebP lokal, hapus metadata. Cover 1200×800 maksimal 150 KB dan thumbnail 480×320 maksimal 45 KB, nama ASCII pendek deskriptif unik. Contoh (asumsi aspek 3:2 sudah benar; kurangi kualitas jika melebihi ukuran):
   ```bash
   magick input.png -resize 1200x800 -strip -quality 75 -define webp:method=6 docs/assets/articles/topik.webp
   magick input.png -resize 480x320 -strip -quality 70 -define webp:method=6 docs/assets/articles/topik-480.webp
   python3 scripts/add-article-image.py slug.html topik 'Alt text yang akurat'
   ```
4. Pipeline memberi figure responsif `srcset`, dimensi, prioritas pemuatan, lazy thumb, OG og:image/alt/width/height/type, Twitter card, BlogPosting ImageObject, max-image-preview dan image sitemap. Generator memperbarui kartu blog statis. Periksa hasil dan gambar publik, bukan hanya file lokal.
5. Jika kuota/kualitas visual gagal, catat dan retry terbatas setelah reset; jangan mengganti dengan visual yang tidak relevan atau membuat klaim palsu. Tunda artikel baru yang belum bergambar; khusus backfill artikel historis, jangan mengganti gambar valid dan pertahankan isi medis byte-identical jika hanya menambah gambar.

## 4. SEO teknis dan pemantauan
- Judul, H1 dan intent konsisten; satu H1, slug unik deskriptif, canonical URL permanen, title/meta description unik alami, breadcrumb terlihat, BlogPosting dan BreadcrumbList valid, byline/publisher jujur, CTA dan internal links relevan. Jangan membuat schema rating sendiri, review palsu, atau klaim peringkat. Jangan mengganti URL artikel publik untuk optimasi dangkal.
- Setiap hari cek GSC agregat: klik, impresi, CTR, posisi rata-rata per halaman/query non-sensitif, indeks/sitemap dan URL inspection; bandingkan 7/28 hari lengkap jika data cukup. Prioritaskan keyword lokal dokter umum/praktik dokter Sukawati, artikel dengan impresi cukup posisi 8–20, CTR rendah, query dengan intent belum terjawab, masalah indeks. Target halaman pertama bukan jaminan. Jangan menyamakan posisi rata-rata dengan ranking tetap.
- Perbaiki secara kecil/reversibel berdasarkan data: judul/meta, subjudul yang didukung bukti, internal linking dan perbaikan teknis. Jangan ubah makna medis tanpa kembali ke gerbang akurasi. Jangan mengulang perubahan sebelum cukup data atau waktu evaluasi; cek harian bukan wajib ganti harian. Bila data sedikit, catat baseline/ketidakpastian, jangan mengarang angka.
- Sitemap terbit dari katalog + beranda + blog (jumlah dinamis), image entries hanya untuk gambar yang valid. Verifikasi sitemap HTTP 200 dan isi; submit/URL inspection seperlunya, jangan menyamakan submission dengan indexed.
- GA4 hanya statistik beranda setelah pilihan opt-in dan dapat ditarik; bukan seluruh pengunjung. GSC agregat mencakup blog tanpa tag analytics. Gunakan hanya akun personal yang berwenang, tidak akun bisnis lain; jangan mengekspor data dashboard sensitif ke repo. Jika akses gagal, jangan menebak; coba akses resmi yang telah diotorisasi, laporkan keterbatasan.

## 5. UI/UX dan integrasi profil
- Logo utama resmi adalah ikon 3D miring ke kanan (29 Desember 2026, revisi perspektif tanpa mirror siluet); [source of truth](../brand/README.md) berisi master SVG/PNG. Gunakan turunannya untuk semua header, footer, favicon, metadata dan desain praktik. Versi datar lama tidak dipakai. Intro beranda memakai ikon tersebut, ikon diam 2 detik kemudian fade out 400 ms, satu kali per sesi, tidak menghalangi input atau menunggu aset lambat; reduced-motion melewati animasi. Background utama memakai watermark logo 3D yang lebih tegas di pojok kanan bawah, parallax scroll berbasis transform saja, pasif/rAF terjadwal (tidak konstan), tidak menutupi teks, tidak memblokir interaksi, dan statis dengan reduced-motion. Pada hero beranda saja, watermark ditempatkan di kiri di belakang tulisan (hero-copy), bukan di belakang foto dokter; pada mobile mengikuti area tulisan, dengan opasitas untuk menjaga kontras. Watermark global tetap di kanan bawah.
- Pertahankan Care Bento Liquid: logo resmi, Helvetica, palet #051F20 #0B2B26 #163832 #235347 #8EB69B #DAF1DE, hero dan bento cards; blog dengan pencarian/filter lokal dan kartu statis crawlable. Semua halaman memakai shell terbaru, bukan salinan lama. Header sticky dengan logo, review badge, dan DM. Dock bawah beranda/layanan/kunjungan/blog/menu selalu terlihat desktop dan mobile; tidak ada menu navigasi atas.
- Scroll reveal per section utuh (bukan per kartu atau teks), opacity dan translate pendek sekali ketika section memasuki viewport, sekitar 760–860 ms; konten yang sudah terlihat tetap langsung terbaca, reduced-motion tanpa animasi, klik dan fokus tidak tertahan. Isi artikel medis tidak ditunda. Tidak memakai pinning atau scroll hijacking.
- CTA sculpted konsisten (material, bentuk, tinggi), active inset/cekung untuk semua tombol dock, tanpa bridge antar tombol, tanpa ikon panah diagonal. Animasi transform/opacity ringan, akordion terbuka/tertutup halus (tidak tiba-tiba), interruptible, reduced-motion dan keyboard focus. Target 60 fps dengan perangkat 60 Hz yang mampu, ukur frame timing dan jangan mengklaim tanpa bukti. Tidak boleh memperlambat pembacaan atau menambah animasi konstan.
- Periksa 320/390 px dan desktop, tidak overflow, sticky UI tidak menutupi konten, kontras, keyboard/semantik, focus, label, sentuhan. Preview untuk perubahan visual besar; perbaikan kecil tetap cek regresi.
- Pada detail artikel, tombol Suka dan Bagikan disisipkan otomatis oleh generator. Suka hanya keadaan sementara pada halaman tersebut, tanpa penyimpanan atau penghitung palsu; Bagikan menggunakan Web Share atau salin URL canonical atas klik pengguna, tanpa pelacakan/query data kesehatan. Animasi singkat dan reduced-motion.
- Semua CTA kontak langsung DM Instagram `https://ig.me/m/dokterindrakusuma` saja, bukan WA, email, telepon atau contact sheet. Profil edukasi Instagram terpisah. Peringatan privasi tetap; untuk darurat berikan arahan layanan darurat yang tepat, bukan menunggu DM.
- Lokasi langsung ke profil resmi Google Maps bernama dr. I G N Lanang Indrakusuma di Sukawati: gunakan `profileUrl` yang sudah diset pada `docs/assets/review-summary.json` (bukan Plus Code atau duplikat tautan). Jangan mengubah jadwal, alamat, harga, BPJS, SIP, status buka/tutup atau akun Google tanpa konfirmasi fakta/pemilik.

### Google Review
- Cek harian agregat rating/jumlah ulasan profil Sukawati yang tepat; cocokkan nama, alamat dan URL; jangan memakai profil Bona atau Gianyar lain. Baca angka publik atau akun pemilik yang telah diotorisasi, bukan teks dan identitas reviewer.
- Jika berubah dan terverifikasi, perbarui hanya `docs/assets/review-summary.json`: `profileUrl`, `rating` (null jika nol ulasan; selain itu 1–5), `reviewCount` integer nonnegatif, `checkedDate` ISO tanggal lokal. Jangan anggap gagal lookup berarti nol. Jika sama tidak perlu commit; bila tidak pasti simpan snapshot sebelumnya. Fallback adalah tautan biasa, nol ulasan tidak menampilkan bintang palsu.
- Fetch same-origin saja, credentials omit; tidak ada widget/script eksternal, self-serving schema atau API berbayar. Tidak membalas, meminta atau membeli review; jangan mengubah profil Google tanpa izin. Verifikasi JSON live; laporkan review pertama/perubahan bermakna pada laporan SEO.

## 6. Security dan privasi
Pertahankan HTML/CSS/JS statis, HTTPS GitHub Pages, restrictive meta CSP sebelum resource, no-referrer, asset lokal (termasuk srcset), tanpa inline executable code, form pasien, external embeds, mixed content, iklan, script tak dikenal atau database. Meta CSP GitHub Pages bukan jaminan header frame-ancestors. GA4 hanya opt-in beranda; no tag blog/health pages, enhanced measurement, retargeting, pelacakan kontak, search/query/referrer sensitif, identifier atau data medis. Blog filter lokal, tanpa form/request/persistence. Jangan melemahkan CSP agar fitur baru berjalan atau mengirimkan data pasien. Repo publik tidak boleh memuat kredensial, dokumen rahasia, data pasien atau tanda tangan.

## 7. Gate publikasi dan verifikasi
1. Ambil HEAD terbaru/fresh checkout, baca `AGENTS.md` dan SOP. Hitung katalog saat ini dan cek apakah tugas sudah selesai/slug sudah ada. Hormati pekerjaan paralel; perubahan kecil saja.
2. Tulis/edit hanya file yang dibutuhkan. Untuk artikel baru, gunakan shell produksi terbaru (CSS bersama, dock bawah, badge Google, DM FAB, canonical, JSON-LD), catat judul/slug/kategori/excerpt di katalog. Tambahkan visual melalui pipeline; cek isi, kata, sumber, link, metadata, struktur, alt, ukuran file dan gambar. Untuk revisi metadata/gambar saja, jangan ubah bagian medis yang sudah valid.
3. Jalankan dari root repository:
   ```bash
   python3 scripts/update-blog-index.py
   python3 scripts/check-seo.py
   python3 scripts/security_check.py
   node --check docs/assets/app.js
   node --check docs/assets/analytics.js
   node scripts/test-analytics.cjs
   node scripts/test-brand.cjs
   node scripts/test-section-engagement.cjs
   ```
   Jika header security perlu diregenerasi gunakan `python3 scripts/security_check.py --apply` lalu jalankan ulang pemeriksaan. Tinjau diff dan pastikan tidak ada perubahan di luar scope; generator harus idempotent. Uji UI/visual bila terdampak; cek hasil aktual bukan hanya syntax.
4. Semua gate harus lulus sebelum publikasi. Commit atomic terhadap HEAD yang tepat dengan compare-and-update ref; jangan force push atau menimpa perubahan lain. Jika HEAD maju, ambil versi baru, terapkan perubahan terbatas dan uji ulang. Gunakan GitHub Actions read-only yang ada; jangan menganggap workflow menjadi gerbang deployment Pages karena source deployment independen.
5. Pastikan GitHub Actions PASS, deployment Pages selesai, URL baru/diubah HTTP 200 dan konten/asset/indeks/sitemap benar-benar cocok hasil commit. Untuk update minor periksa aset bersama. Bila belum terverifikasi, status pending/blocked, bukan tayang. Jika regresi nyata, pulihkan perubahan sendiri secara aman tanpa menghapus publikasi paralel, lalu uji ulang.
6. Ringkas di kanal privat: judul/link artikel, jumlah kata, referensi utama, status terverifikasi, edisi case report; laporan SEO tren dan tindakan nyata minimal mingguan, lebih cepat hanya temuan/perubahan bermakna. Jangan mengganggu pengguna dengan cek tak berubah. Catat blocker nyata, jangan menyembunyikan kegagalan. Retry terbatas tanpa duplikasi, pemantauan tetap berjalan sesuai jadwal yang sudah ditetapkan.

## 8. Pemeliharaan SOP
Simpan SOP dan skrip berulang di repo versi terkendali; personal skill menjadi pintu masuk untuk membaca versi saat ini, bukan salinan statis SOP. Saat pemilik mengubah standar website, perbarui dokumen yang relevan, pengujian dan instruksi otomasi yang terkait. Jangan menggunakan SOP sebagai pemberian izin baru di luar ruang lingkup pemilik, jangan mengubah instruksi global atau pengaturan lain. Catatan dan laporan privat tetap privat.
