# Prompt Master Siap Tempel ke AI Coding Agent (Cursor / Claude Code / Windsurf)

Salin seluruh blok teks di bawah garis ini setelah Anda mengekstrak `lapakkilat-agent-hero-handoff-kit-hq.zip` ke proyek Next.js 15 Anda.

---

Kamu sedang membangun **LapakKilat-Agent** (Autonomous Re-Commerce & Live-Bargaining Storefront untuk Tech League 2026) berbasis `PRD.md` dan `AGENTS.md`.

Tugasmu sekarang: **Implementasikan Hero Section Landing Page LapakKilat-Agent dengan presisi 1:1 terhadap handoff kit `lapakkilat-agent-hero-handoff-kit/`.**

### Langkah Eksekusi Wajib:
1. **Baca dan patuhi `05-docs-and-agent-prompts/AGENTS.md` dan `HERO_HANDOFF_SPEC.md`**, lalu salin `AGENTS.md` ke root repositori agar menjadi aturan permanen proyek ini.
2. **Salin Aset Visual ke `public/assets/`:**
   - Salin `02-production-visual-assets/svg/*` ke `public/assets/svg/`.
   - Salin `02-production-visual-assets/images/bazaar-table-annotated-plate.webp` ke `public/assets/images/bazaar-table-annotated-plate.webp`.
   - Jika foto studio bersih `bazaar-table-clean-16x9.webp` sudah saya taruh di `public/assets/images/`, gunakan `useCleanPhotoWithInteractiveBoxes={true}` agar 5 corner-bracket bounding box interaktif aktif di atas foto bersih. Jika belum ada, komponen otomatis fallback ke `bazaar-table-annotated-plate.webp` tanpa broken image.
3. **Pasang Content & Design Tokens:**
   - Salin `04-content-and-tokens/hero-content.id.json` ke `src/content/hero-content.id.json`.
   - Impor `04-content-and-tokens/hero-tokens.css` ke `src/app/globals.css` dan gabungkan `tailwind.hero.snippet.ts` ke konfigurasi Tailwind (muat font Google `Plus Jakarta Sans` + `JetBrains Mono` di `src/app/layout.tsx`).
4. **Pasang Komponen Hero:**
   - Salin seluruh file di `03-react-nextjs-components/` ke `src/components/hero/`.
   - Render `<LapakKilatHeroSection data={heroContent} />` di `src/app/page.tsx`.
   - Pastikan rute tujuan tombol (`/seller/new` dan `/s/demo-bazar-kemang`) memiliki stub halaman sementara yang valid atau langsung terhubung ke alur upload & micro-storefront jika sudah ada, sehingga tidak ada 404 saat diklik juri.
5. **Verifikasi Ketat Sebelum Selesai:**
   - Pastikan 0 penggunaan `rounded-full`, 0 gradien ungu/biru, 0 neon glow, dan 0 em/en dash di seluruh kode & copy UI.
   - Uji interaksi Hero secara nyata: (a) klik 5 bounding box untuk inspeksi kondisi & badge `FLOOR_PRICE: ISOLATED`, (b) klik toggle `TENGGAT <= 24J` vs `> 24J` untuk membuktikan perubahan peringkat Time-Value Score antara Pembeli B dan Pembeli A, (c) klik `Setujui 1-Klik` untuk membuktikan transisi `DEAL_PENDING_APPROVAL -> SOLD // BUNDLE RE-ROUTED` dan pembaruan angka `TERKUMPUL` di rel telemetri bawah.
   - Jalankan `npx tsc --noEmit`, `npm run build`, dan cek visual di `320px`, `768px`, serta `1440px` tanpa horizontal scroll.
