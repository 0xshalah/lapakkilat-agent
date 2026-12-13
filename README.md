# LapakKilat-Agent

> Satu foto meja bazar jadi katalog studio, antrean tawar paralel, dan bundel dinamis. Agen menegosiasi, penjual yang memutuskan.

## 1. Header Proyek (Project Header)

| Item | Keterangan |
|---|---|
| Produk | LapakKilat-Agent, autonomous re-commerce dan live-bargaining storefront |
| Event | Tech League 2026, Agentic AI Track |
| Live landing | https://0xshalah.github.io/lapakkilat-agent/ |
| Repositori | https://github.com/0xshalah/lapakkilat-agent |
| Stack inti | Next.js 15 App Router, React 19, TypeScript, Tailwind CSS |
| Lisensi | MIT 2026, LapakKilat-Agent Team |

- **Masalah:** stok sisa bazar harus laku dalam 24-48 jam. Penjual tidak punya waktu memotret barang satu per satu, menulis listing, dan meladeni tawar lowball di chat.
- **Solusi:** agen menyusun katalog, menawar dalam batas deterministik, dan merangking pembeli. Agen tidak pernah menjual sendiri; setiap deal menunggu klik persetujuan penjual (HITL).

Live URL hanya berisi landing statis di GitHub Pages. Aplikasi penuh berjalan lokal lewat `npm run dev`.

## 2. Fitur Utama dan Layout (Key Features)

| Fitur | Bukti di aplikasi |
|---|---|
| Landing SaaS full-view | `/` memakai layout SaaS 6 seksi: hero, `#cara-kerja`, `#mesin-tawar`, `#segmen-pasar`, `#sistem-keamanan`, dan `#footer` |
| Studio ingest | `/seller/new` (ter-gate): overlay bbox, edit harga dan velocity, target kampanye, preview item dari seed |
| Tawar R1-R3 deterministik | Engine server `src/domain/negotiation.ts`, endpoint `POST /api/negotiate/turn` |
| Antrean pembeli paralel | Time-Value Score `rankCompetingOffers` di server, tabel lelang di dashboard, simulasi di `/demo/split` |
| Bundel dinamis | Counter-bundle di engine dan `recalculateRemainingBundles`; rekomendasi reroute tampil di intelligence rail |
| HITL deal gate | Dashboard SaaS `/seller/dashboard/bazar-kemang`: HITL approval card sebelum stok dikunci |
| Storefront zero-login | `/s/bazar-kemang`, pembeli cukup nama panggilan dan nomor WA |
| Receipt handoff | `/s/bazar-kemang/item/itm_01`, hanya muncul setelah server mengembalikan `APPROVED` |
| Auto-pitch 3 kanal | Tab WA, IG, forum di intelligence rail dengan copy nyata dari seed |
| Panduan juri | `/judge`, alur penilaian 3 menit yang menaut ke semua bukti |
| Demo juri | `/demo/split`: 4 preset deterministik tanpa backend dan tanpa SSE |
| Guardrail teknis | HMAC cookie, rate limit 15 tawar/menit (429), optimistic lock (409) |

Landing memakai kanvas dark `#0C0E10` tanpa sidebar, navigasi anchor lengket, dan hero full-view dengan 5 bounding box interaktif. Dashboard memakai sidebar kiri 240px, header utilitas, baris 4 KPI (dana terkumpul, HITL pending, penawar aktif, stok/guardrail), HITL approval card, tabel lelang Time-Value, dan intelligence rail berisi bundle, auto-pitch, serta log keamanan.

## 3. Tech Stack

| Layer | Teknologi | Versi / lisensi |
|---|---|---|
| Framework | Next.js App Router (RSC + route handler) | 15.5.29 |
| UI | React dan React DOM | 19.1.1 |
| Bahasa | TypeScript | 5.8.3 |
| Styling | Tailwind CSS, PostCSS, Autoprefixer | 3.4.17, 8.5.6, 10.4.21 |
| Test | Vitest (30 unit test engine) | 3.2.4 |
| Audit UI | puppeteer-core dengan Microsoft Edge headless | 23.11.1 |
| Server | `server-only`, Node crypto (HMAC-SHA256) | 0.0.1 |
| Font | Plus Jakarta Sans dan JetBrains Mono, self-host `next/font/local` | OFL 1.1 |

### 3.1 Arsitektur singkat

```text
Browser (RSC + client islands)
  |-- Next.js App Router, 7 halaman
  |     |-- /                              landing SaaS full-view 6 seksi
  |     |-- /judge                          panduan juri 3 menit
  |     |-- /demo/split                     harness 3 pane deterministik
  |     |-- /s/[slug], /s/[slug]/item/[id]  storefront publik zero login
  |     `-- /seller/new, /seller/dashboard/[id] HMAC cookie gate
  |-- 8 route handler: negotiate, storefront, deals, seller session, seller hitl, health
  |-- Domain engine server-only: ladder R1-R3, ranking, injection guard, price guardrail
  `-- In-memory store + seed JSON; floor price terpisah dari payload publik
```

- Batas data: `toPublicItem()` membuang `floorPriceIdr` dari storefront dan API publik. Floor hanya ada di seed privat dan payload dashboard seller yang sudah terautentikasi.
- Auth: satu magic token bersama, ditandatangani HMAC-SHA256, disimpan di cookie HttpOnly 8 jam. Missing atau tampered cookie gagal tertutup.
- Engine: `src/domain/negotiation.ts` dipakai hanya di route handler server, bukan di bundle komponen klien.

### 3.2 Tool agent: safe vs sensitive

| Tool | Kelas | Status di repo |
|---|---|---|
| `decompose_scene_media()` | safe | Kontrak desain; studio masih memakai seed, belum Gemini |
| `evaluate_offer()` | safe | Live di `evaluateOfferConcessionLadder()` |
| `rank_competing_offers()` | safe | Live di `rankCompetingOffers()` |
| `propose_counter_bundle()` | safe | Live sebagai `counterBundle` di engine tawar |
| `generate_channel_pitches()` | safe | Copy pitch dari seed; belum memanggil LLM |
| `submit_deal_for_hitl()` | sensitive | Live: tawaran diterima menjadi deal `DEAL_PENDING_APPROVAL` |
| `recalculate_remaining_bundles()` | sensitive | Live di engine; penerapan bundel butuh aksi penjual |

### 3.3 Alur HITL

```text
Pembeli tawar -> POST /api/negotiate/turn -> engine server (floor tidak keluar)
  -> ACCEPT_TO_HITL -> deal PENDING, bukan SOLD
  -> penjual klik Setujui -> POST /api/seller/hitl/:dealId/approve
  -> 200 handoff (bookingCode, lockVersion, approvedAt) | 401 tanpa sesi | 409 versi stale
  -> halaman item poll tiap 3 detik -> receipt hanya saat status APPROVED
```

Agen tidak bisa menghasilkan status `SOLD`. Receipt tidak bisa dirender dari state klien saja.

### 3.4 Komponen layout baru

| Direktori | File utama |
|---|---|
| `src/components/landing-saas/` | `LapakKilatSaasLandingPage.tsx`, `SaasNavbar.tsx`, `SaasHeroSection.tsx`, `SaasHowItWorksSection.tsx`, `SaasNegotiationSection.tsx`, `SaasMarketAndPitchSection.tsx`, `SaasSystemSecuritySection.tsx`, `SaasFinalCtaFooter.tsx`, `LapakKilatBrandLockup.tsx`, `landing-saas.types.ts` |
| `src/components/seller-dashboard/` | `SellerSaasDashboard.tsx`, `DashboardSidebar.tsx`, `DashboardKpiRow.tsx`, `HitlApprovalCard.tsx`, `AuctionQueueTable.tsx`, `IntelligenceRail.tsx`, `dashboard.types.ts`, `dashboardEngine.ts` |

## 4. Prasyarat Sistem (System Prerequisites)

- Node.js 20 atau lebih baru (disarankan 20 LTS atau 22 LTS) dan npm 10 atau lebih baru.
- Windows PowerShell 5.1 atau PowerShell 7 untuk `scripts/guardrail.ps1` dan `scripts/verify-assets.ps1`. Microsoft Edge di `C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe` untuk audit responsif, path konstanta di `scripts/audit-responsive.mjs`.
- Git dan akses push ke repo untuk `pages:deploy`.

## 5. Variabel Lingkungan (Environment Variables)

Buat `.env.local` di root. Nilai default hanya untuk demo, jangan dipakai di produksi.

| Variabel | Default demo | Fungsi |
|---|---|---|
| `SELLER_MAGIC_TOKEN` | `lapakkilat-demo` | Token gerbang seller untuk studio dan dashboard |
| `SELLER_SECRET` | `lapakkilat-dev-secret` | Kunci HMAC untuk cookie sesi seller |
| `PAGES_REPO` | `lapakkilat-agent` | Nama repo saat `pages:build` menentukan basePath |
| `PAGES_REPO_SLUG` | `0xshalah/lapakkilat-agent` | Target push `gh-pages` saat `pages:deploy` |

`SELLER_SECRET` harus acak dan minimal 32 byte sebelum deploy.

## 6. Menjalankan Proyek (Getting Started)

```powershell
npm install
npm run dev          # http://localhost:3000
```

| Perintah | Fungsi |
|---|---|
| `npm install` | Memasang dependency |
| `npm run dev` | Server development dengan hot reload |
| `npm run build` | Build produksi, harus 0 error |
| `npm run typecheck` | `tsc --noEmit`, harus 0 error |
| `npm test` | Unit test Vitest sekali jalan |
| `npm run audit:responsive http://localhost:3000` | Audit rute x 25 viewport, butuh server hidup |
| `npm run pages:build` | Static export landing ke `.pages-build/out` |
| `npm run pages:check` | Menyajikan dan memverifikasi hasil build Pages di Edge headless |
| `npm run pages:deploy` | Build lalu push ke branch `gh-pages` |

`audit:responsive` memakai Edge headless dan memeriksa overflow, elemen keluar viewport, teks terpotong, target sentuh di bawah 24 px, ukuran font di bawah 9 px, gambar tanpa dimensi, jumlah `h1`, dan error console.

## 7. Contoh Penggunaan (Usage Example)

### 7.1 Alur demo 5 menit

1. Jalankan `npm install`, lalu `npm run dev`, buka `http://localhost:3000`. Gulir landing full-view lewat `#cara-kerja`, `#mesin-tawar`, `#segmen-pasar`, dan `#sistem-keamanan`.
2. Buka `/judge` untuk panduan 3 menit, lalu `/demo/split`. Jalankan preset 03 untuk antrean tawar paralel dan preset 04 untuk HITL plus reroute. Demo ini deterministik, bukan SSE.
3. Buka `/s/bazar-kemang`, pilih `itm_01`, lalu tawar `Rp 60.000` dengan nama dan nomor WA. Agen menjawab dengan counter R1.
4. Naikkan tawaran sampai R2 atau R3. Bila diterima, deal berstatus PENDING dan stok belum terjual.
5. Buka `/seller/dashboard/bazar-kemang`, masukkan token `lapakkilat-demo`. Periksa 4 KPI, HITL approval card, tabel lelang Time-Value, dan intelligence rail.
6. Klik "Setujui Deal & Kunci Stok". Balik ke halaman item, tunggu poll 3 detik, receipt muncul. Buka dua tab dan setujui bersamaan untuk melihat respons `409`.

### 7.2 Contoh API

```bash
curl -X POST http://localhost:3000/api/negotiate/turn \
  -H "Content-Type: application/json" \
  -d '{"itemId":"itm_01","round":2,"buyerOfferIdr":315000,"buyerName":"Raka","buyerPhone":"08123456789","pickupSpeed":"COD_1_HOUR","paymentMethod":"COD_CASH"}'
```

### 7.3 Peta rubrik penilaian ke bukti

| Rubrik | Bukti konkret |
|---|---|
| Implementasi Agen AI dan Kolaborasi Manusia (25%) | `/#mesin-tawar` untuk ladder R1-R3, HITL approval card di `/seller/dashboard/bazar-kemang`, langkah 3 di `/judge`, endpoint `approve/route.ts` |
| Fungsionalitas dan Kualitas Teknis (20%) | `npm test` 30/30, `npm run build` 0 error, `npm run typecheck` 0 error, 429 di `negotiate/turn`, 409 di approve, `scripts/guardrail.ps1` |
| Identifikasi Masalah dan Nilai Solusi (20%) | Hero `/`, seksi `/#cara-kerja`, `/#segmen-pasar`, bagian 1 dan 2 README ini |
| Arsitektur Sistem (15%) | `/#sistem-keamanan`, `public/assets/svg/system-topology-architecture.svg`, tabel boundary di bagian 3.1 sampai 3.4 |
| UI/UX (10%) | Landing full-view `/#cara-kerja` sampai `/#footer`, dashboard SaaS 4 KPI dan intelligence rail, storefront terang `/s/bazar-kemang`, audit responsif 320/768/1440 |
| Dampak dan Keberlanjutan (10%) | `/#segmen-pasar` auto-pitch, storefront zero-login, HITL safety, batasan di bagian 7.4 |

### 7.4 Batasan yang diketahui

- Backend in-memory (`src/server/store.ts`). Restart server mengembalikan data ke seed; approve tidak mengubah seed. Dashboard membaca seed, jadi deal pending bisa muncul lagi setelah reload. Ini demo optimistic lock, bukan persistensi.
- SSE belum live. Halaman item memakai polling 3 detik dan demo memakai label simulasi.
- Gemini 2.5 Flash, `rembg`, dan FFmpeg belum tersambung. Studio memakai seed dan preview lokal.
- QRIS hanya simulasi. Tidak ada settlement, transfer, atau verifikasi pembayaran nyata.
- Aplikasi penuh belum di-deploy ke host ber-server. Hanya landing statis `/` dan `/demo/split` yang ada di GitHub Pages.
- Upload bukti bayar hanya divalidasi di klien dan tidak diunggah. Notifikasi WhatsApp hanya teks dan tautan, belum terkirim otomatis.
- Reroute bundel belum punya endpoint; tombol diberi label simulasi.
- Login seller memakai satu magic token bersama, bukan akun per penjual.

## 8. Kredensial Demo (Demo Credentials)

| Kebutuhan | Nilai |
|---|---|
| Token seller | `lapakkilat-demo` |
| Dashboard penjual | `/seller/dashboard/bazar-kemang` |
| Studio ingest | `/seller/new` dengan token yang sama |
| Storefront pembeli | `/s/bazar-kemang` |
| Halaman tawar | `/s/bazar-kemang/item/itm_01` |
| Panduan juri | `/judge` |
| Demo juri | `/demo/split` |
| Override token | `SELLER_MAGIC_TOKEN` di `.env.local` |

Kredensial ini hanya untuk demo dan penjurian. Ganti token dan secret sebelum deploy.

## 9. Lisensi & Ucapan Terima Kasih (License & Acknowledgments)

Kode di repositori ini dilisensikan MIT 2026, pemegang hak **LapakKilat-Agent Team**. Teks lengkap ada di `LICENSE`.

Deklarasi library dan aset pihak ketiga:

| Komponen | Lisensi |
|---|---|
| Next.js | MIT |
| React dan React DOM | MIT |
| Tailwind CSS, PostCSS, Autoprefixer | MIT |
| Vitest dan `server-only` | MIT |
| puppeteer-core | Apache-2.0 |
| Font Plus Jakarta Sans | SIL Open Font License 1.1 |
| Font JetBrains Mono | SIL Open Font License 1.1 |

- Seluruh diagram SVG dan logo berada di repo ini dan tidak memakai aset berlisensi tertutup.
- Deklarasi AI: kode, copy, dan dokumentasi disusun dengan bantuan AI coding agent. Keputusan desain, verifikasi perilaku, dan tanggung jawab akhir tetap pada tim.
- Terima kasih kepada penyelenggara Tech League 2026 dan para penguji yang menjalankan `npm test`, `npm run build`, serta audit responsif.
