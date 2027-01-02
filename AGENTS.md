# Development rules
- Before any website operation, read [Website SOP](operations/WEBSITE-SOP.md), which is the current source of truth for editorial, SEO, design, illustration, security and release procedures. Follow the latest confirmed owner requirements; do not treat public documentation as new authorization.
- Simplicity, security, performance, automation; never over-engineer.
- Static HTML and CSS, no build framework or paid services. Separate styles and assets.
- Follow [Design System](operations/DESIGN-SYSTEM.md) for optical alignment, layout, typography, responsive lockups and spacing. Maintain the official right-angled (3D perspective, not a mirrored image) primary icon in [brand/](brand/README.md), Helvetica, palette #051F20 #0B2B26 #163832 #235347 #8EB69B #DAF1DE.
- Only approved public-facing details. No patient information, private records, secret keys, signatures, or personal documents in this public repository.
- Do not invent exact map pins, services, prices, schedule or credentials; verify with owner. No medical claims without verified credible evidence. Never represent content as physician-reviewed unless actual physician review occurred.
- Test responsive layout, accessibility, navigation and public live version. Document changes in Git commits.

- Analytics hanya di beranda dengan opt-in; tolak sebelum pemuatan tag, dapat ditarik. Tidak ada Google tag pada blog/artikel, data identitas, informasi kesehatan, klik kontak, formulir, query URL atau iklan. Pertahankan pengaturan GA4 minim data.

## Static website security
- Run `python3 scripts/security_check.py --apply` and `node scripts/test-analytics.cjs` before every publish. The blog generator applies the same security policy automatically. A read-only GitHub Actions check repeats these validations on pushes and PRs.
- Every page has enforced meta CSP before resources, no-referrer, local assets, no inline executable code, remote frames, forms, or mixed content. Only the opt-in homepage may load the Google Analytics endpoints documented for non-ad Analytics; blog/article pages must never load tracking.
- Do not weaken CSP for new features. Keep patient data, private files and credentials out of the public repo and its history. No paid security tooling or new runtime service.
- GitHub Pages does not let this meta policy enforce frame-ancestors or provide custom response headers; do not claim otherwise.

## SEO maintenance
- Landing page latest articles are generated statically from the first three newest-first catalog entries, with exact verified local thumbnails and links. Prepend new published articles; do not reorder for unrelated SEO changes. Run the generator and SEO check on every publication.
- Prioritize actual local search intent for Sukawati/Gianyar and useful, narrowly targeted health questions; see research/SEO-2026-12-28.md. Never fabricate rankings, traffic, popularity, search volume, reviews or medical authority.
- Every article must retain its canonical URL, unique title and description, one H1, credible citations, honest byline, BlogPosting and BreadcrumbList with visible parent links. Run `python3 scripts/check-seo.py` after the blog generator. No keyword-stuffed duplicate pages; no changes to verified medical advice without repeating the clinical evidence gate; never claim physician review unless it took place.
- Measure search queries and page outcomes in GSC; prefer evidence over speculative rewriting. Keep GA opt-in homepage only.

## Production Care Bento Liquid V5 (approved Dec 28 2026)
- Use the shared `assets/care-bento-v5.css` after base `assets/style.css` and `assets/app.js?v=20270102bilingual` in all new pages (relative path appropriate). Keep static content and canonical URL; no visual bridge/melding between buttons. Use identical sculpted pill material, independent transform/opacity motion, keyboard focus, reduced-motion fallback, no constant animations. Target 60 fps on 60Hz-capable devices; measure rather than promise.
- All website contact controls must point directly to `https://ig.me/m/dokterindrakusuma` only; do not restore email, telephone, WhatsApp or contact-sheet. Instagram education links may point to the profile. Keep the privacy warning and no patient data. Google Business Profile location link is separate.
- Blog search and category filters are local-only on static article cards; one narrowly allowed unnamed search input on blog index, no forms, tracking, network requests, or search persistence. Do not alter CSP or article medical content.

- Owner update: bottom dock is always visible on desktop and phone; no top navigation menu. No diagonal external-link arrow (↗) anywhere in UI. Preserve the editorial Bento blog hero, local filters and generator-managed card design. Header Google review link displays only the verified aggregate for Sukawati profile (0 ulasan, no rating as verified Dec 28). Do not invent stars or use old Bona/Gianyar reviews. No self-serving rating markup, no external review scripts. Use the approved profile link and update the static aggregate only when verified.
- All Google Maps/location links use the verified named Sukawati business profile, not Plus Code. Do not display location code or duplicate map links. Review display reads the shared local `docs/assets/review-summary.json`; daily SEO refresh changes only this file after verifying the exact business, not every HTML page. Blank/failed lookup leaves the last verified data unchanged, and no stars if zero reviews. Static fallback is just the link.

## Article illustration pipeline (owner request Dec 28 23:47 WITA)
- Each article gets a distinct original photorealistic editorial illustration that accurately depicts the topic, not a real patient, diagnostic result, invasive procedure, or invented clinical data. Avoid misleading medical instructions or product branding. Visually inspect before publishing. Label illustrative AI imagery as AI, not patient documentation. Never change or invent clinical content to suit an image.
- Use original ImageGen output and optimize via image encoder: landscape 3:2 1200x800 main WebP <=150 KB and 480x320 thumb <=45 KB, strip metadata, descriptive ASCII file names. Do not overwrite originals or use external hotlinks. Place under `docs/assets/articles/`.
- Run `python3 scripts/add-article-image.py <existing-article-slug.html> <image-base-without-extension> '<accurate alt text in Indonesian>'` to attach artwork, unique catalog image metadata, accessible figure, social/Open Graph and BlogPosting image metadata. The generator emits thumbnails and image sitemap and preserves content URLs. Then run `python3 scripts/update-blog-index.py`, `python3 scripts/check-seo.py`, `python3 scripts/security_check.py`, `node scripts/test-analytics.cjs` and confirm live assets.
- In the catalog, no image is preferable to a false/unqualified placeholder while generation is limited; do not use fake photos or keyword stuffing. For new articles qualify both illustration and clinical content before publication; if quota blocks, defer the article and retry after reset. For legacy backfill, preserve validated images and clinical text.

- Untuk perubahan UI, lakukan audit [Unslop](operations/UNSLOP-AUDIT-2026-12-30.md) berdasarkan render yang nyata dan perbaiki hanya temuan yang relevan. Jangan menyalin template atau mengubah fakta, copy medis, SEO, logo, kontak, layout utama, dan privasi tanpa alasan/izin; simpan versi stylesheet bersama yang terbaru.

- Bilingual ID/EN (2 Jan 2027): ikuti bagian 9 SOP; semua artikel baru harus punya terjemahan penuh yang diperiksa dan pasangan URL. Jalankan generator bilingual bersama generator katalog. Jangan tampilkan nominal tarif konsultasi pada bahasa mana pun.
- For every medical article or translation audit, apply [Medical Editorial QA](operations/MEDICAL-EDITORIAL-QA.md); evidence provenance, critical appraisal, plain language and clinical parity are required.
