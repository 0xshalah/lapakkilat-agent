# IMPLEMENTATION NOTES - LapakKilat-Agent

Status: aplikasi Next.js 15 yang bisa `npm run dev` / `npm run build`. Dibangun dari 4 kit handoff, bukan salinan mentah.

## Cara menjalankan

```powershell
npm install
npm run dev          # http://localhost:3000
npm run build        # produksi
npm run typecheck    # tsc --noEmit
npm test             # vitest (30 test engine)
powershell -File scripts\guardrail.ps1
powershell -File scripts\verify-assets.ps1
node scripts\responsive-check.mjs http://localhost:3000   # butuh server hidup
```

Login seller demo: buka `/seller/dashboard/bazar-kemang`, token `lapakkilat-demo` (env `SELLER_MAGIC_TOKEN`).
Studio juga ter-gate: `/seller/new` meminta token yang sama.

## Peta rute

| Rute | Polaritas | Isi |
|---|---|---|
| `/` | Dark | Hero (6 panel mockup) + 4 seksi naratif + closing/footer |
| `/seller/new` | Dark, auth | Scene Ingestion Studio (editor bbox, harga, target) |
| `/seller/dashboard/[id]` | Dark, auth | Revenue target, HITL approval, ranking, re-routing |
| `/s/[slug]` | Light | Micro-storefront zero-login (bundel + 5 item) |
| `/s/[slug]/item/[id]` | Light | Live bargaining R1-R3 + status HITL + receipt |
| `/demo/split` | Hybrid | 3-pane judge harness deterministik |

Alias `/s/demo-bazar-kemang` dan `/app/storefront/*` di-rewrite ke rute kanonik.

## Keputusan yang mengubah kit asli

1. **Satu sumber kebenaran domain**: `src/domain/types.ts` menggantikan 3 deklarasi `DetectedSceneItem`/`BBoxPercent`/`VelocityTag` yang saling bentrok. Velocity kanonik: `FAST_MOVING | NORMAL | SLOW_MOVING`.
2. **Harga kanonik** 340/65/55/180/110 di ketiga permukaan (landing kit tadinya outlier 450/85/35/160/75). Bundle Keyboard+Tas 420.000.
3. **Semua token jadi satu**: `src/styles/tokens.css` + `tailwind.config.ts`, termasuk `grid-cols-20/24` dan `fontFamily.sans`.
4. **HITL tidak bisa di-bypass**: `LiveBargainingStage` hanya memanggil `evaluateTurn`; receipt dirender hanya saat server mengembalikan `APPROVED` + handoff. Booking code, lockVersion, approvedAt, harga sepakat berasal dari server.
5. **Engine harga diperbaiki**: R3 = `floor + 0.15 * band` (bukan floor), counter tidak pernah di bawah tawaran pembeli, savings aritmetika nyata, `toPublicItem()` mapper explisit agar floor tidak ikut spread.
6. **Studio ikut di-gate**. Sebelumnya `/seller/new` mengirim `floorPriceIdr` ke pengunjung anonim.
7. **Optimistic lock nyata**: approve dengan versi stale menjawab `409 {conflict:{currentVersion}}`.
8. **Rate limit nyata**: request ke-16/menit ke `/api/negotiate/turn` menjawab `429` + `Retry-After`.
9. **Klaim palsu dihapus**: "SELESAI 9.4 DTK", "[LIVE SSE CONNECTED]", "+Rp 15K di atas Floor", clipboard fake-success.
10. **Demo harness jujur**: preset 01 benar-benar menampilkan ingestion, preset 04 butuh klik penjual, label "SIMULASI" bukan SSE.

## Bukti verifikasi (terakhir dijalankan)

| Pemeriksaan | Hasil |
|---|---|
| `npx tsc --noEmit` | 0 error |
| `npm run build` | sukses, 15 rute (6 halaman + 8 API + not-found) |
| `npm test` | 30/30 lulus |
| `scripts/guardrail.ps1` | 0 pelanggaran (pill, dash, volt di light, floor di publik, grid, file wajib) |
| `scripts/verify-assets.ps1` | 25 file, 641 KB, 0 hilang |
| `scripts/responsive-check.mjs` | 18/18 (6 rute x 320/768/1440): overflow 0, h1 tunggal, target <24px 0, tombol tanpa label 0, error console 0 |
| `scripts/copy-audit.mjs` | Landing 876 kata terlihat (limit 900), 0 paragraf >140 karakter; storefront 116, item 94, demo 218, judge 362 |
| `scripts/audit-responsive.mjs` | **150/150** (6 rute x 25 viewport dari 280px sampai 3440px, termasuk landscape): overflow 0, elemen keluar 0, teks terpotong 0, target <24px 0, gambar tanpa dimensi 0, error console 0 |
| `scripts/check-pages.mjs` (deployed) | **63/63** (3 rute x 21 viewport, termasuk /judge): semua 200, 0 request gagal, 0 error console |
| Smoke API | negotiate ACCEPT -> deal, approve tanpa auth 401, stale 409, approve valid -> handoff, GET deal APPROVED, request ke-16 429 |

## Batasan yang masih berlaku

- Backend **in-memory** (`src/server/store.ts`): deal hilang saat server restart; seed tidak ikut berubah setelah approve.
- Belum ada SSE live; polling 3 detik di halaman item dan label simulasi di demo.
- Gemini, `rembg`, FFmpeg, dan QRIS dinamis belum tersambung. Studio memakai seed + preview lokal.
- Upload bukti bayar hanya divalidasi di klien dan tidak diunggah.
- Reroute belum punya endpoint; tombol diberi label simulasi.
- `/seller/dashboard` membaca seed, jadi setelah approve + reload deal pending muncul lagi. Perilaku ini bisa dibaca sebagai demo optimistic lock, bukan bug data.
- Login seller memakai satu magic token bersama, bukan akun per penjual.
- Empat zip distribusi masih ada di riwayat git (di luar build).

## Layout SaaS (terbaru)

- Landing `/` memakai `src/components/landing-saas/` (6 seksi: hero, cara kerja, mesin tawar, segmen pasar, sistem & keamanan, CTA/footer).
- Dashboard `/seller/dashboard/[id]` memakai `src/components/seller-dashboard/` (sidebar 240px, 4 KPI, HITL card, tabel lelang Time-Value, intelligence rail).
- Copy audit: landing 807 kata, dashboard 241, judge 392, storefront 116, item 94, demo 218. Semua 0 paragraf >140 karakter.
- Responsif 150/150 dan Pages 63/63 setelah migrasi.

## Font dan parity mockup

- Body dan landing memakai Plus Jakarta Sans yang benar-benar dimuat (`--font-plus-jakarta`), mono memakai JetBrains Mono (`--font-jetbrains-mono`). Sebelumnya CSS memanggil nama keluarga yang tidak pernah dimuat, sehingga teks jatuh ke Segoe UI.
- Berkas diperiksa dengan fontTools: Plus Jakarta Sans variable (`wght`) dan JetBrains Mono variable (`wght`).
- Hero 6/6 (50/50), H1 2 baris di 1024 dan 1440, sidebar dashboard 240px `#111419`, topbar 74px, kartu HITL 216px.
- Tint mockup dipulihkan: banner `#1B2116`, ladder `#252B22`, CTA `#0F1816`, frame terang `#E6E8E1`.
- Radius tetap 2-4px sesuai guardrail brand; mockup 8-11px sengaja tidak diikuti.

## Struktur

```
src/
  app/            6 rute + 8 route handler + layout/globals
  components/
    hero/         4 komponen (navbar, stage, proof, hero section)
    landing/      5 seksi + SectionHeading
    app/seller/   studio, dashboard, publish bridge, helpers
    app/storefront/ storefront, stage, receipt, transport client
    app/security/ gate 403, banner 429, notice 409
    app/demo/     3-pane harness
  domain/         types, format, negotiation (+ 30 test)
  content/        3 JSON publik + index bertipe
  server/         auth HMAC, rate limit, deal store, data loader
  styles/         tokens.css
public/assets/    images, items, svg, og (25 file)
scripts/          guardrail, verify-assets, responsive-check, smoke checklist
```
