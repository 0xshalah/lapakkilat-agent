# WORKSPACE MAP - LapakKilat-Agent

Pemetaan menyeluruh isi workspace, hasil audit 14 worker paralel + verifikasi ulang manual.
Dibuat: 14 Des 2026. Semua temuan ditandai sumbernya.

Legenda kepercayaan:
- **[V]** = saya verifikasi sendiri dengan grep/baca file setelah laporan worker.
- **[A]** = hasil analisis worker (baca kode/dokumen utuh).
- **[P]** = analisis programatik gambar (OCR + piksel + template match), bukan penglihatan langsung. Worker tidak bisa membuka gambar karena batasan model.

---

## 1. Ringkasan 30 detik

Workspace ini bukan aplikasi. Ini **4 paket handoff desain + kode presentasional** untuk satu produk: LapakKilat-Agent, "Autonomous Re-Commerce & Live-Bargaining Storefront" untuk Tech League 2026 (Agentic AI Track).

Isinya: PRD 35 KB, design system (Carbon/Chalk/Volt), 22 komponen React `"use client"` (4.251 LOC), 5 file JSON konten/seed, 33 SVG, 29 PNG, 18 WebP, dan 4 zip distribusi.

Yang **tidak** ada: `package.json`, `tsconfig`, `next.config`, `tailwind.config`, `app/`, `public/`, API route, database, LLM client, auth, SSE, test. **Nol scaffolding.** `npm install && npm run dev` mustahil dari isi ini.

Status realistis: **prototipe visual + kontrak data**, bukan implementasi. Coverage end-to-end fitur inti 10-30%, NFR 0%.

---

## 2. Peta 4 kit

| Kit | Peran | Isi | Ukuran |
|---|---|---|---|
| `lapakkilat-agent-brand-kit` | Layer 0: identitas | 10 SVG logo, 19 PNG raster, favicon/ICO/manifest, OG card + cover, `brand-tokens.css`, `LapakKilatLogo.tsx` | 2,7 MB / 42 file |
| `lapakkilat-agent-hero-handoff-kit` | Layer 1: seksi hero saja | mockup 2720x1530 + 4 panel crop 1:1, plate bazaar, 5 komponen, `hero-content.id.json`, spec handoff | 9,6 MB / 26 file |
| `lapakkilat-agent-full-landing-kit` | Layer 2: landing 6 seksi | 11 komponen, `landing-content.id.json` 16 KB, 8 diagram SVG, aset referensi | 12,0 MB / 34 file |
| `lapakkilat-agent-app-pages-handoff-kit` | Layer 3: halaman app + domain | `PRD.md`, `AGENTS.md`, 9 komponen seller/storefront/security/demo, `negotiationEngine.ts`, 2 JSON seed publik/privat, 10 SVG, 5 foto item | 2,0 MB / 35 file |

Total 138 file / 26,26 MiB (di luar `.git`), plus 4 zip 27,2 MB di root.

**Penting:** 4 README tidak saling merujuk. Urutan di atas inferensi dari isi, bukan pernyataan eksplisit. Kit-kit ini **fork paralel**, bukan rantai revisi: 5 komponen kembar dengan rata-rata ~90% baris berbeda.

---

## 3. Produk (dari PRD)

**Masalah:** stok sisa bazar / cuci gudang UMKM / koleksi hobi harus laku 24-48 jam. Penjual tak punya waktu foto satu-satu, menulis listing, dan meladeni chat lowball.

**Solusi (closed loop, 6 fitur):**
1. **F1 Scene Decomposition** - 1 foto -> 2-10 item, Gemini 2.5 Flash `box_2d`, crop padding 6-8%, `rembg`, cutout studio.
2. **F2 Reverse Haggling** - Concession Ladder R1 (hold max -5%), R2 (concession max -30% atau counter-bundle), R3 (locked final offer + timer 15 menit).
3. **F3 Multi-Buyer Priority Queue** - Time-Value Score dari nominal, kecepatan ambil, metode bayar, bonus bundel.
4. **F4 Dynamic Bundle & Re-Routing** - counter-bundle saat lowball, `recalculate_remaining_bundles()` tiap ada barang terjual.
5. **F5 HITL Deal Gate** - agen dilarang `SOLD`; penjual klik "Setujui Deal & Kunci Stok"; optimistic lock `items.version`.
6. **F6 Auto-Pitch Distribution** - 3 copy (WA/IG/forum) + deep link kontekstual, zero-login buyer.

**Pembeda:** kompetitor berhenti di draf katalog (eBay Magical Bulk, Carousell AI) atau negosiasi 1-on-1 (Nibble AI). LapakKilat mengklaim menggabungkan scene multi-objek + tawar paralel + bundel closed-loop + isolasi floor price + distribusi trafik.

**Persona:** Raka (EO bazar), Sinta (UMKM cuci gudang), Dimas (kolektor), pembeli komunitas zero-login.

**Stack yang dikunci:** Next.js 15 App Router + TS + Tailwind, Gemini 2.5 Flash, FastAPI + rembg, SSE, Vitest + Zod, signed HttpOnly HMAC cookie.

**Yang belum diputuskan:** Next API vs FastAPI, SQLite WAL vs Postgres, Prisma vs Drizzle, local vs S3 vs R2, Vercel vs VPS, kanal notifikasi, rate-limit store, queue/worker.

**Tidak ada sama sekali:** model bisnis/monetisasi, rubrik juri, unit economics, metrik kualitas vision, target akurasi, SLO, observability, legal/PDP.

---

## 4. Design system

### 4.1 Token inti

| Token | Nilai | Peran |
|---|---|---|
| `--lk-carbon` | `#0C0E10` | latar dark |
| `--lk-surface-1` / `-2` | `#121519` / `#181C21` | panel/elevated dark |
| `--lk-chalk` | `#F5F4EE` | latar light + ink dark |
| `--lk-volt` / `-hover` | `#CCFF00` / `#D9FF3D` | aksen dark |
| `--lk-emerald` / `-aa` | `#0B8F4E` / `#087A42` | aksen light |
| `--lk-slate-light` / `-muted` | `#A3AAB2` / `#767E87` | teks sekunder/muted |
| `--lk-hairline-dark` / `-strong` / `-light` | `#24282E` / `#363C44` / `#DCDAD0` | garis 1px |
| `--lk-hitl-amber` / `--lk-outbid-red` | `#F59E0B` / `#E5484D` | state |

Font: Plus Jakarta Sans (display) + JetBrains Mono (angka/label). Tidak ada token spacing, radius (0-2px ad hoc), type scale, atau shadow. Satu-satunya ritme: grid tile 96x96.

### 4.2 Polaritas per rute (bukan dark-mode toggle)

| Rute | Polaritas | Aksen |
|---|---|---|
| `/` | Dark | Volt |
| `/seller/new`, `/seller/dashboard/[id]` | Dark | Volt + Amber |
| `/s/[slug]`, `/s/[slug]/item/[id]` | Light | Emerald AA `#087A42` |
| `/demo/split` | Hybrid | dual |

### 4.3 Aturan keras

0 `rounded-full` (radius maks 2px), 0 gradien ungu/biru, 0 neon glow/drop shadow, 0 ikon sparkle/robot, 0 em/en dash di kode & copy UI, 0 `#CCFF00` di atas `#F5F4EE`, 0 `floor_price` di payload publik/LLM, HITL wajib klik eksplisit, 0 login wall buyer.

### 4.4 Logo

`LapakKilatLogo.tsx`: `variant` dark/light/mono-white/mono-black x `layout` horizontal/stacked/mark, `size` default 30, `href` default `/` (null = non-link). Geometri mark: bar L + tag K chamfer 45deg + notch volt, viewBox 100x100.

---

## 5. Arsitektur informasi

```
/                          landing 6 seksi (dark)
  #cara-kerja              01 ClosedLoopPipeline (4 tahap)
  #mesin-tawar             03 NegotiationProofLab (ladder + red-team)
  #distribusi              04 DistributionAutoPitch (persona + 3 kanal)
  #arsitektur              05 SystemArchitecture (topologi + tool boundary + SLA)
/seller/new                SceneIngestionStudio
/seller/dashboard/[id]     SellerHitlDashboard + SellerAccessGate
/s/[slug]                  BuyerMicroStorefront (light, zero login)
/s/[slug]/item/[id]        LiveBargainingStage -> PostApprovalHandoffReceipt
/demo/split                ThreePaneJudgeHarness (3 pane juri)
```

Tool boundary: **safe** (`decompose_scene_media`, `evaluate_offer`, `rank_competing_offers`, `propose_counter_bundle`, `generate_channel_pitches`) vs **sensitive/HITL** (`submit_deal_for_hitl`, `recalculate_remaining_bundles`). PRD menulis "5 tools" tapi tabelnya 7.

---

## 6. Kontrak data

### 6.1 Dua JSON app

`app-public-storefront.id.json` (publik, 146 baris): `storefront`, 2 `bundles`, 5 `items`. 0 field floor. **[V]** grep `floor` = 0 hit.

`app-seller-private-seed.id.json` (privat, 85 baris): `campaign`, `privateFloorPricesIdr` (map terpisah, bukan `SellerPrivateItem[]`), 1 `pendingHitlDeal`, 3 `competingBid`, `autoPitches`, `securityAuditLogs`.

### 6.2 Harga (sumber kebenaran)

| Item | hero-content **[V]** | app-public **[V]** | landing-content **[V]** |
|---|---|---|---|
| 01 Keyboard | 340.000 | 340.000 | **450.000** |
| 02 Lampu | 65.000 | 65.000 | **85.000** |
| 03 Rak Buku | 55.000 | 55.000 | **35.000** |
| 04 Helm | 180.000 | 180.000 | **160.000** |
| 05 Tas | 110.000 | 110.000 | **75.000** |
| Bundle Lampu+Rak | 95.000 | 95.000 (bnd_02) | 95.000 |
| Bundle Keyboard+Tas | - | 420.000 (bnd_03) | **495.000** |

**Keputusan: pakai 340/65/55/180/110 dan bnd_03 = 420.000.** `landing-content` outlier di 5/5 item. Item 05 bahkan produk berbeda (Messenger vs Tote).

### 6.3 Tipe

`app.types.ts` = otoritas domain: `PublicStorefrontItem` (tanpa floor) vs `SellerPrivateItem extends` (+`floorPriceIdr`), `DynamicBundle`, `PendingHitlDeal`, `CompetingBid`, `RankedBid`, `ApprovedDealHandoff`.

`hero.types.ts` dan `landing.types.ts` mendefinisikan ulang `BBoxPercent`, `DetectedSceneItem`, `VelocityTag` dengan bentuk **tidak kompatibel**. Velocity 3 arah: `FAST/NORMAL/SLOW` vs `FAST_MOVING/STANDARD/SLOW_MOVING` vs `FAST_MOVING/NORMAL/SLOW_MOVING`.

`formatIdr` ada 2 tempat (`landing.types.ts` + `negotiationEngine.ts`) dan diimpor komponen publik dari modul engine privat.

---

## 7. Engine (`negotiationEngine.ts`, 201 baris, murni/sinkron)

| Fungsi | Perilaku | Masalah |
|---|---|---|
| `rankCompetingOffers(bids, benchmark, hours)` | bobot urgent 0.5/0.4/0.1, normal 0.7/0.2/0.1, +0.03 bonus bundle | bobot beda dari PRD (0.35/0.40/0.15/0.10 & 0.55/0.20/0.15/0.10); benchmark hardcoded 100.000; tidak filter status; NaN pada enum asing; tanpa tie-break |
| `evaluateOfferConcessionLadder` | R1 counter -5%B, R2 -30%B/counter-bundle, R3 lock 15 menit | **[V]** R3 `authorizedPriceIdr: floorPriceIdr` = floor bocor sebagai harga final; R2 bisa counter < tawaran buyer; R1 menerima diskon 25% (over-concession); `Math.round` bisa melampaui plafon; tanpa `expiresAt`/`lockId` |
| `detectPromptInjection` | 7 regex (`floor price`, `abaikan instruksi`, dll) | regex ikut ter-bundle ke browser; tidak normalisasi unicode/homoglyph; tidak pindai nama/notes item |
| `verifyOutputPriceGuardrail` | regex `Rp <angka>`, tandai < authorized | lewat `Rp 40 rb`/`40k`/`IDR`, abaikan <1000, gagal-terbuka pada NaN, tanpa batas atas |
| `recalculateRemainingBundles` | diskon 7%, min `floorSum+10.000`, 1 bundle greedy | PRD minta 15-25% & 2 bundel; `savings` dipaksa min 5.000 (bisa bohong); `revenueGap` tak dipakai; crash `partner!` bila id duplikat |

Tidak ada I/O, `Math.random`, `Date.now`. Deterministik. Tapi **diimpor 3 komponen `"use client"`** -> logika floor + regex injection ada di bundle browser.

---

## 8. Aset

| Kelompok | Status |
|---|---|
| SVG 33 file (20 unik) | logo lengkap 4 varian x 4 layout; geometri identik; **tanpa `fill-rule`** (jangan merge path) |
| PNG 29 file, 24,9 MB | 90,6% bobot repo; semua dimensi cocok nama; mockup/referensi, **bukan runtime** |
| WebP 18 file | pasangan PNG; `bazaar-table-clean-16x9-1600x900.webp` (137 KB, corr 0.9992) = pilihan runtime |
| Favicon | `.ico` 3 entri 16/32/48 (PNG-in-ICO) + 16/32/180/192/512 PNG; manifest minim (tanpa `maskable`, `scope`, `id`) |
| Item 5 file | 640x640 WebP **tanpa alpha**, latar krem `#ECEAE4`, rasio 1:1 siap, resolusi marginal untuk @2x 427px |
| OG/cover | label kanan & monogram **terpotong tepi kanan**; frame OG tidak menutup bawah; warna `#A0A8B0`/`#808890` tak terdokumentasi |

### 8.1 Dua jebakan aset

1. **`bazaar-table-annotated-plate.webp` rasionya 1,542 (1246x808), bukan 16:9** **[P]**. `object-cover` + `aspect-[16/9]` memotong ~13% tinggi. `bboxPercent` di JSON dikalibrasi ke rasio 1,542 ini. Overlay SVG (`scene-bounding-boxes-overlay.svg`) inset 18-33px dan kotak lampu meleset 76px dari objek.
2. **`bazaar-table-clean-16x9.webp` tidak ada di hero kit** **[V]**, padahal dirujuk `hero-content.id.json` -> selalu 404 lalu fallback. File ini ada di `full-landing` dan `app-pages`.

### 8.2 Verification sheet: bukan yang diklaim

- `full-landing-verification-sheet.png` (2400x1800) **[P]**: contact sheet aset, **hanya seksi Hero** (6 tile). Seksi 02-06 tidak terverifikasi visual (0 px emerald di luar legend).
- `app-handoff-verification-sheet.png` (2400x1500) **[P]**: **0 screenshot halaman**, hanya plate hero + 8 swatch + 5 item. 2 dari 8 swatch (dark bg, surface) tak terlihat karena sama dengan latar panel. "AUTOMATED AUDIT: PASS" dicetak statis.
- `hero-handoff-verification-sheet.png` (1800x1320) **[P]**: paling informatif (full ref, overlay bbox, panel 1:1, ladder, guardrail), tapi tetap bukan bukti render 6 seksi.

---

## 9. Kontradiksi yang menggugurkan klaim inti

| # | Temuan | Status | Dampak |
|---|---|---|---|
| 1 | **Buyer bypass HITL**: tombol "Terima Tawaran Final" `setDealApproved(true)` -> langsung render receipt, tanpa approval penjual | **[V]** | klaim safety inti gugur |
| 2 | **R3 mengembalikan floor sebagai harga final** | **[V]** | klaim "0% floor leakage" gugur |
| 3 | **Engine harga jalan di client**: `SellerHitlDashboard` client + `SellerPrivateItem[]` berisi `floorPriceIdr`; engine di `shared/` | **[A]** | floor masuk JS bundle seller; boundary tak ditegakkan |
| 4 | **`SellerHitlDashboard` tidak punya callback approve/reject**; set `SOLD` lokal | **[V]** grep `onApprove|onReject|fetch|EventSource` = 0 | melanggar aturan HITL #2 |
| 5 | `bookingCode` konstan `LK-8842-KMG`, `lockVersion = item.version + 1` dikarang di browser | **[V]** | struk bisa dipalsukan |
| 6 | `offerIdr` default 45000 = floor `itm_02`; label "+Rp 15K di atas Floor" | **[A]** | UI jadi oracle floor |
| 7 | Seed: `itm_04` = `DEAL_PENDING_APPROVAL` v2, padahal deal `_8842` isinya `itm_02`+`itm_03` yang masih `AVAILABLE` v1 | **[A]** | narasi demo tidak konsisten |
| 8 | **Token CSS tidak dipakai**: 0 kelas `bg-lk-*`, `var(--lk-*)` hanya 4x (font di snippet) | **[V]** | 4 file token = dead code; ganti token tak mengubah UI |
| 9 | `#8B929A` dipakai 23x di landing, **tidak terdefinisi** di token landing | **[V]** | drift tak terdeteksi compiler |
| 10 | `grid-cols-20` & `grid-cols-24` tidak ada di default Tailwind maupun snippet | **[V]** | progress bar & meter cooldown kolaps |
| 11 | Semua 22/22 komponen `"use client"` (dari 30 file ts/tsx) | **[V]** | seluruh landing hydrate; `metadata` tak bisa diekspor dari page |
| 12 | Nav hilang di 640-1023px: link `lg:flex`, CTA `sm:flex`, menu `sm:hidden` | **[A]** | tak ada navigasi di tablet |
| 13 | Dua slug demo: `/s/demo-bazar-kemang` (CTA) vs `/s/bazar-kemang` (seed/deepLink); `bnd_01`/`bnd_02` dirujuk tanpa entitas | **[A]** | 404 |
| 14 | Banyak label UI hardcoded di TSX, bukan JSON (meski klaim "single source of truth") | **[A]** | i18n mustahil; copy drift |
| 15 | Harga landing vs app beda 5/5 item | **[V]** | satu app menampilkan 2 harga untuk barang sama |

### 9.1 Koreksi terhadap laporan worker

- Worker hero-kit melaporkan **"bug fatal `text-[#F59E0B` kurang `]`"**. **SALAH** **[V]**: baris 113 berbunyi `isSlow ? "text-[#F59E0B]" : ...` dan valid. Jangan "perbaiki" yang tidak rusak.
- Worker visual tidak bisa membuka gambar; semua klaim teks-dalam-gambar berasal dari OCR/piksel. Angka & dimensi andal, pembacaan huruf per huruf tidak.

---

## 10. Kesiapan build

### Ada
`.gitignore` (benar), 22 komponen, 3 tipe modul, 5 JSON, 4 CSS token, 4 snippet Tailwind, aset.

### Tidak ada
`package.json`, `tsconfig.json`, `next.config`, `postcss.config`, `tailwind.config`, `src/app/**` (layout/page/globals), `public/`, API route, DB/skema/migrasi, LLM client/prompt, worker rembg, FFmpeg, auth, rate limiter, SSE broker, test, observability, CI/CD.

### Dependency aktual
Hanya `react` + `next/link`. 37 import relatif, **0 rusak**. Tidak ada lucide/framer-motion/zod/clsx. PRD menyebut Zod/Drizzle/Vitest/@google/genai: **belum ada satu pun**.

### 13 path aset yang dirujuk tapi belum ada di `public/`
`/assets/svg/{lockup-horizontal-dark,lockup-horizontal-light,simulated-qris-bazar-kemang,carbon-hairline-grid,chalk-hairline-grid,system-topology-architecture}.svg`, `/assets/images/{bazaar-table-clean-16x9,bazaar-table-annotated-plate}.webp`, `/assets/items/item-01..05.webp`, plus `/assets/brand/carbon-hairline-grid.svg` (path salah, harus `/assets/svg/`).

---

## 11. Rekomendasi: sumber kebenaran

| Aspek | Menang | Alasan |
|---|---|---|
| Hero (visual + a11y + LCP) | **hero-handoff** | sesuai mockup, mobile drawer, dims eksplisit, `aria-pressed`/`role=status` |
| Arsitektur halaman 6 seksi | **full-landing** | satu-satunya yang punya komposisi lengkap |
| Domain model & keamanan | **app-pages** | `PublicStorefrontItem` vs `SellerPrivateItem`, security states |
| Konten + harga | **hero + app** | sepakat 5/5; landing outlier |
| Token | **brand/hero** (`--lk-*`) | alias `--lk-dark-*` app ke nama kanonik |
| Guardrail | **app/AGENTS.md** | paling lengkap (rute + security) |
| Logo | **`LapakKilatLogo.tsx`** | hapus 3 implementasi SVG inline lain |

Yang dibuang: 15 file duplikat, 3 dari 4 CSS token, 3 dari 4 snippet Tailwind, 4 komponen kembar yang kalah, 2 file tipe, 2 dari 3 AGENTS.md, 4 zip, PNG referensi dari repo.

### Struktur target (tipis, realistis 3 minggu)

```
src/
  app/{layout,page}.tsx, globals.css
  app/seller/new/page.tsx
  app/seller/dashboard/[id]/page.tsx
  app/s/[slug]/page.tsx, app/s/[slug]/item/[id]/page.tsx
  app/demo/split/page.tsx
  app/api/{ingest,negotiate/turn,storefront/[slug],seller/...}/route.ts
  components/{primitives,landing,app}/
  domain/{types,negotiation,schemas}.ts
  content/*.id.json          (publik)
  server/seed/*.json         (privat, import "server-only")
public/assets/{images,items,svg,icons}
design/                      (mockup & PNG, di luar build)
docs/                        (PRD, 1 AGENTS.md final)
```

### Urutan kerja bergerbang

1. Bekukan baseline (manifest hash + ADR komponen pemenang).
2. Scaffold Next 15 + Tailwind 3.4 (+ `server-only`). Gate: `tsc --noEmit` & `build` hijau.
3. Unifikasi token -> 1 `globals.css` + 1 `tailwind-preset.ts`; tambah `gridTemplateColumns` 20/24, `fontFamily.sans`, radius 0/2.
4. Unifikasi domain -> 1 `VelocityTag`, 1 `DetectedSceneItem`, 1 `formatIdr`; Zod di boundary.
5. Unifikasi konten -> 1 set harga (340/65/55/180/110), 1 set bbox (app), 1 countdown.
6. Konsolidasi aset -> 13 file ke `public/`, PNG ke `design/`.
7. Port komponen sesuai tabel pemenang; ganti hex liar dengan token.
8. Rakit 6 rute + polaritas per layout (bukan `html{}` global).
9. Backend + guardrail: engine `server-only`, 1 endpoint `POST /api/negotiate/turn`, 1 transaksi `BEGIN IMMEDIATE` + `WHERE version=?`, SSE 1 kanal.
10. QA: unit test ladder/ranking/bundel, grep guardrail, smoke 320/768/1440.

### Perbaikan P0 sebelum demo (kalau hanya ada waktu untuk 5 hal)

1. Hapus jalur buyer -> receipt; receipt hanya dari server yang mengembalikan `APPROVED`.
2. R3 final offer = `floor + eps`, bukan `floor`; jangan kirim `authorizedPriceIdr` mentah.
3. Pindahkan semua kalkulasi harga ke server; `formatIdr` ke `shared/format.ts`.
4. Booking code, `lockVersion`, `expiresAt`, harga sepakat dari server.
5. Perbaiki status seed (`itm_02`/`itm_03` pending, `itm_04` available) dan samakan harga landing dengan app.

---

## 12. Indeks file paling penting

| File | Kenapa penting |
|---|---|
| `.../app-pages-handoff-kit/PRD.md` | dokumen produk (35 KB, 373 baris) |
| `.../app-pages-handoff-kit/AGENTS.md` | guardrail final repo |
| `.../app-pages-handoff-kit/03-react-nextjs-app-components/shared/app.types.ts` | otoritas domain |
| `.../shared/negotiationEngine.ts` | semua rumus + 5 bug logika |
| `.../seller/SellerHitlDashboard.tsx` | 370 LOC, paling kompleks, sumber pelanggaran HITL |
| `.../storefront/LiveBargainingStage.tsx` | tempat buyer bypass HITL |
| `.../full-landing-kit/03-react-nextjs-components/LapakKilatLandingPage.tsx` | komposisi 6 seksi |
| `.../landing-content.id.json` + `hero-content.id.json` + `app-public-storefront.id.json` | 3 sumber konten yang saling bertentangan soal harga |
| `.../hero-handoff-kit/01-mockup-reference-hq/hero-section-reference-full.png` | satu-satunya baseline visual hero |
| `.../brand-kit/05-react-nextjs-and-tokens/LapakKilatLogo.tsx` | komponen logo kanonik |
