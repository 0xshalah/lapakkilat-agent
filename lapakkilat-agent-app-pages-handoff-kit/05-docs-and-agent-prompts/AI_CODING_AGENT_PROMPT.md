Kamu sedang membangun **LapakKilat-Agent** (Autonomous Re-Commerce & Live-Bargaining Storefront untuk Tech League 2026) dengan referensi penuh `PRD.md`, `AGENTS.md`, dan paket handoff `lapakkilat-agent-app-pages-handoff-kit/`.

Tugasmu sekarang: **Implementasikan seluruh halaman aplikasi inti pasca-Landing Page, layar konfirmasi pasca-deal, 3 state keamanan/konkurensi lintas halaman, dan layar bonus 3-pane juri agar seluruh alur closed-loop LapakKilat-Agent berjalan utuh dari unggah foto sampai stok terkunci.**

### Langkah Eksekusi Wajib:
1. **Pasang Dokumen Kontrak di Root Proyek:**
   - Salin `PRD.md` dan `AGENTS.md` dari root kit ini ke root repositori proyek.
   - Patuhi seluruh larangan keras di `AGENTS.md`: 0 `rounded-full`, 0 gradien ungu/biru, 0 neon glow, 0 em/en dash, 0 `#CCFF00` pada latar terang `#F5F4EE`, dan 0 kebocoran `floor_price_idr` ke rute publik atau prompt LLM.
2. **Salin Aset Produksi ke `public/assets/`:**
   - Salin `01-production-visual-assets/bazaar-table-clean-16x9.webp` ke `public/assets/images/bazaar-table-clean-16x9.webp`.
   - Salin seluruh 5 item di `01-production-visual-assets/items/*` ke `public/assets/items/`.
   - Salin seluruh SVG di `02-vector-diagrams-and-svgs/*` ke `public/assets/svg/`.
3. **Pasang Design Tokens & Data Seed Terpisah:**
   - Impor `04-content-and-tokens/app-dual-polarity-tokens.css` di `src/app/globals.css` dan gabungkan `tailwind.app.snippet.ts` ke konfigurasi Tailwind.
   - Salin `04-content-and-tokens/app-public-storefront.id.json` ke `src/content/app-public-storefront.id.json` (untuk konsumsi publik).
   - Salin `04-content-and-tokens/app-seller-private-seed.id.json` ke `src/server/seed/app-seller-private-seed.id.json` (HANYA boleh dibaca oleh server route `/api/seller/*` dan server component terproteksi).
4. **Pasang Komponen Aplikasi & Rute Next.js 15:**
   - Salin seluruh folder di `03-react-nextjs-app-components/` ke `src/components/app/`.
   - Sambungkan seluruh rute berikut:
     - `src/app/seller/new/page.tsx` -> `<SceneIngestionStudio />`
     - `src/app/seller/dashboard/[id]/page.tsx` -> `<SellerHitlDashboard />` (bungkus dengan `<SellerAccessGate />` saat sesi belum terverifikasi HMAC cookie `401/403`)
     - `src/app/s/[slug]/page.tsx` -> `<BuyerMicroStorefront />` (baca `searchParams.src` dan `searchParams.bundle` untuk Context-Aware Deep-Link Banner)
     - `src/app/s/[slug]/item/[id]/page.tsx` -> `<LiveBargainingStage />` + `<PostApprovalHandoffReceipt />` (integrasikan `<RateLimitCooldownBanner />` saat menerima `HTTP 429` dan `<AtomicConcurrencyLockNotice />` saat menerima `HTTP 409`)
     - `src/app/demo/split/page.tsx` -> `<ThreePaneJudgeHarness />`
5. **Sambungkan Backend Contracts Sesuai `PRD.md` (Section 7 & 8):**
   - Implementasikan skema SQLite WAL (`campaigns`, `items` dengan `floor_price_idr` + `version`, `bundles`, `negotiations`, `hitl_deals`).
   - Pastikan fungsi `rankCompetingOffers()`, `evaluateOfferConcessionLadder()`, `verifyOutputPriceGuardrail()`, dan `recalculateRemainingBundles()` berjalan di server route, memancarkan event SSE ke `/seller/dashboard/[id]` dan `/s/[slug]`, serta mengunci stok secara atomik via `BEGIN IMMEDIATE` + `items.version`.
6. **Verifikasi Ketat Sebelum Melapor Selesai:**
   - Jalankan `npx tsc --noEmit` dan `npm run build` (harus 0 error).
   - Verifikasi grep: 0 `rounded-full`, 0 em/en dash (`U+2014`, `U+2013`), dan 0 kemunculan `floorPriceIdr` / `floor_price` pada bundle/response `/s/[slug]`.
   - Uji alur closed-loop penuh di browser (`320px`, `768px`, `1440px` tanpa horizontal scroll):
     1. `/seller/new`: inspeksi 5 bounding box, edit floor price, klik `Terbitkan Etalase ->`.
     2. `/s/bazar-kemang?bundle=bnd_02&src=wa_group`: cek sapaan deep link dan 5 katalog cutout mode terang.
     3. `/s/bazar-kemang/item/itm_02`: kirim tawar R1-R3, klik `Terima Tawaran Final`, verifikasi tampilan Receipt Handoff `LK-8842-KMG` & QRIS simulasi.
     4. `/seller/dashboard/bazar-kemang`: toggle `<= 24J` vs `> 24J`, klik `Setujui Deal & Kunci Stok`, verifikasi `RevenueGap` turun dan usulan `PROPOSED_REROUTE` muncul.
     5. `/demo/split`: uji seluruh 4 preset juri (`01 UPLOAD` sampai `04 HITL + RE-ROUTE`) dan tawar balik real-time di Pane A.
