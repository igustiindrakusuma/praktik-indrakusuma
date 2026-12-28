# Development rules
- Simplicity, security, performance, automation; never over-engineer.
- Static HTML and CSS, no build framework or paid services. Separate styles and assets.
- Maintain the official logo, Helvetica, palette #051F20 #0B2B26 #163832 #235347 #8EB69B #DAF1DE.
- Only approved public-facing details. No patient information, private records, secret keys, signatures, or personal documents in this public repository.
- Do not invent exact map pins, services, prices, schedule or credentials; verify with owner. No medical claims without credible evidence and physician review.
- Test responsive layout, accessibility, navigation and public live version. Document changes in Git commits.

- Analytics hanya di beranda dengan opt-in; tolak sebelum pemuatan tag, dapat ditarik. Tidak ada Google tag pada blog/artikel, data identitas, informasi kesehatan, klik kontak, formulir, query URL atau iklan. Pertahankan pengaturan GA4 minim data.

## Static website security
- Run `python3 scripts/security_check.py --apply` and `node scripts/test-analytics.cjs` before every publish. The blog generator applies the same security policy automatically. A read-only GitHub Actions check repeats these validations on pushes and PRs.
- Every page has enforced meta CSP before resources, no-referrer, local assets, no inline executable code, remote frames, forms, or mixed content. Only the opt-in homepage may load the Google Analytics endpoints documented for non-ad Analytics; blog/article pages must never load tracking.
- Do not weaken CSP for new features. Keep patient data, private files and credentials out of the public repo and its history. No paid security tooling or new runtime service.
- GitHub Pages does not let this meta policy enforce frame-ancestors or provide custom response headers; do not claim otherwise.

## SEO maintenance
- Prioritize actual local search intent for Sukawati/Gianyar and useful, narrowly targeted health questions; see research/SEO-2026-12-28.md. Never fabricate rankings, traffic, popularity, search volume, reviews or medical authority.
- Every article must retain its canonical URL, unique title and description, one H1, credible citations, honest byline, BlogPosting and BreadcrumbList with visible parent links. Run `python3 scripts/check-seo.py` after the blog generator. No keyword-stuffed duplicate pages; no changes to verified medical advice without credible sources and physician review.
- Measure search queries and page outcomes in GSC; prefer evidence over speculative rewriting. Keep GA opt-in homepage only.

## Production Care Bento Liquid V5 (approved Dec 28 2026)
- Use the shared `assets/care-bento-v5.css` after base `assets/style.css` and `assets/app.js?v=20261228liquid5` in all new pages (relative path appropriate). Keep static content and canonical URL; no visual bridge/melding between buttons. Use identical sculpted pill material, independent transform/opacity motion, keyboard focus, reduced-motion fallback, no constant animations. Target 60 fps on 60Hz-capable devices; measure rather than promise.
- All website contact controls must point directly to `https://ig.me/m/dokterindrakusuma` only; do not restore email, telephone, WhatsApp or contact-sheet. Instagram education links may point to the profile. Keep the privacy warning and no patient data. Google Business Profile location link is separate.
- Blog search and category filters are local-only on static article cards; one narrowly allowed unnamed search input on blog index, no forms, tracking, network requests, or search persistence. Do not alter CSP or article medical content.
