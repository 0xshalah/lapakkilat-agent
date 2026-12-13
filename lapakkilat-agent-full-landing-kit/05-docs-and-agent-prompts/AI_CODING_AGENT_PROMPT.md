# AI_CODING_AGENT_PROMPT.md - Siap Tempel ke Cursor / Claude Code / Windsurf

Salin seluruh teks di bawah garis ini dan tempelkan ke AI coding agent Anda:

---

Kamu sedang membangun **LapakKilat-Agent** (Autonomous Re-Commerce & Live-Bargaining Storefront untuk Tech League 2026) berbasis `PRD.md` dan `AGENTS.md`.

Tugasmu sekarang: **Implementasikan seluruh Landing Page LapakKilat-Agent (semua 6 seksi: Hero, #cara-kerja, #mesin-tawar, #distribusi, #arsitektur, dan Closing CTA + Footer) dengan presisi 1:1 terhadap paket handoff `lapakkilat-agent-full-landing-kit/`.**

### Langkah Eksekusi Wajib:
1. **Pasang Guardrail Permanen:**
   - Baca `05-docs-and-agent-prompts/AGENTS.md` dan `FULL_LANDING_HANDOFF_SPEC.md`, lalu salin `AGENTS.md` ke root repositori proyek.
   - Patuhi seluruh larangan keras: 0 `rounded-full`, 0 gradien ungu/biru, 0 neon glow, 0 em/en dash, dan 0 kebocoran `floor_price_idr` ke payload publik.
2. **Salin Seluruh Aset Produksi ke `public/assets/`:**
   - Salin `01-visual-assets-and-references/bazaar-table-clean-16x9.webp` dan `bazaar-table-annotated-plate.webp` ke `public/assets/images/`.
   - Salin seluruh file SVG di `02-vector-diagrams-svg/` ke `public/assets/svg/`.
3. **Pasang Konten & Design Tokens:**
   - Salin `04-content-and-tokens/landing-content.id.json` ke `src/content/landing-content.id.json`.
   - Impor `04-content-and-tokens/landing-tokens.css` di `src/app/globals.css`.
   - Gabungkan `04-content-and-tokens/tailwind.landing.snippet.ts` ke konfigurasi Tailwind.
   - Muat `Plus_Jakarta_Sans` dan `JetBrains_Mono` lewat `next/font/google` di `src/app/layout.tsx`, lalu set metadata judul `LapakKilat-Agent | Autonomous Re-Commerce & Live-Bargaining Storefront`.
4. **Rakit Semua 6 Seksi Landing Page:**
   - Salin seluruh file di `03-react-nextjs-components/` ke `src/components/landing/`.
   - Di `src/app/page.tsx`, impor `landingContent` dari `src/content/landing-content.id.json` dan render `<LapakKilatLandingPage data={landingContent} useCleanPhotoWithInteractiveBoxes={true} />`.
   - Pastikan tautan rute tujuan (`/seller/new`, `/seller/dashboard/demo`, dan `/s/demo-bazar-kemang`) sudah memiliki halaman tujuan atau stub sementara yang valid dan konsisten dengan sistem desain agar juri tidak menemui 404 saat mengklik tombol CTA apa pun.
5. **Verifikasi Ketat Sebelum Melapor Selesai:**
   - Jalankan `npx tsc --noEmit` dan `npm run build` (harus 0 error).
   - Jalankan audit grep untuk memastikan 0 `rounded-full`, 0 em/en dash (`U+2014`, `U+2013`), dan 0 angka `floor_price` pada kode frontend dan JSON publik.
   - Uji seluruh 5 interaksi di browser (`320px`, `768px`, `1440px`, tanpa horizontal overflow):
     1. Klik 5 bounding box pada foto meja bazar bersih di Hero untuk mengecek detail item dan badge `FLOOR_PRICE: ISOLATED`.
     2. Toggle `TENGGAT <= 24J` vs `TENGGAT > 24J` untuk membuktikan perubahan peringkat Pembeli B vs Pembeli A.
     3. Klik `Setujui 1-Klik` untuk membuktikan transisi `DEAL_PENDING_APPROVAL -> SOLD // BUNDLE RE-ROUTED` dan pembaruan angka `TERKUMPUL` pada rel telemetri bawah.
     4. Uji 3 skenario serangan Red-Team pada Seksi `#mesin-tawar` (memastikan preview Buyer Storefront terang `#F5F4EE` + `#087A42` dan Backend Guardrail Trace berubah akurat).
     5. Uji tab `WA GRUP`, `IG STORY`, `FORUM LOKAL` dan tombol `Salin Teks` pada Seksi `#distribusi`.
