# AGENTS.md - LapakKilat-Agent Repository Guardrails (Tech League 2026)

Dokumen ini adalah aturan mengikat bagi setiap AI coding agent (Cursor, Claude Code, Windsurf, Codex) yang membangun atau memodifikasi repositori **LapakKilat-Agent**. Seluruh arsitektur mengacu pada `PRD.md` di root kit ini.

---

## 1. Peta Rute Lengkap & Polaritas Visual

| Rute | Halaman | Polaritas Tema | Aksen Wajib |
|---|---|---|---|
| `/` | Landing Page (6 Seksi) | Dark Carbon (`#0C0E10`) | Signal Volt (`#CCFF00`) |
| `/seller/new` | Scene Ingestion Studio | Dark Carbon (`#0C0E10`) | Signal Volt (`#CCFF00`) + Amber (`#F59E0B`) |
| `/seller/dashboard/[id]` | Seller HITL Command Center | Dark Carbon (`#0C0E10`) | Signal Volt (`#CCFF00`) + Amber (`#F59E0B`) |
| `/s/[slug]` | Buyer Micro-Storefront | Light Archival Chalk (`#F5F4EE`) | Bazaar Emerald WCAG AA (`#087A42`) |
| `/s/[slug]/item/[id]` | Live-Bargaining Stage + Approved Handoff Receipt | Light Archival Chalk (`#F5F4EE`) | Bazaar Emerald (`#087A42`) + Outbid Red (`#C92A2A`) |
| `/demo/split` | 3-Pane Live Judge Demo Harness | Hybrid (Control Bar & Pane C Dark; Pane A & B Light) | Dual-Polarity |

### Larangan Visual Mutlak (Anti-AI-Slop)
- **0 `rounded-full` / kapsul / pill** di seluruh komponen, tombol, tag, badge, dan progress bar. Radius sudut maksimal `0px` sampai `2px`.
- **0 gradien ungu-biru, 0 neon glow, 0 ikon kilauan AI (sparkles), 0 drop shadow berat.**
- **0 em dash (`U+2014`) dan 0 en dash (`U+2013`)** pada seluruh kode dan copy UI. Gunakan `//`, `|`, `:`, atau tanda hubung standar `-`.
- **Jangan pernah memakai `#CCFF00` pada latar terang `#F5F4EE` atau `#FFFFFF`** karena melanggar kontras WCAG AA. Gunakan `#087A42` untuk seluruh aksen mode terang.

---

## 2. Prinsip Keamanan & Arsitektur Non-Negotiable (PRD.md)

1. **Zero-Trust Floor Price Isolation (0% Kebocoran):**
   - Kolom `items.floor_price_idr` DILARANG KERAS masuk ke tipe `PublicStorefrontItem`, payload `/api/storefront/*`, `/s/[slug]`, JSON statis publik, maupun system/user prompt LLM.
   - Seluruh kalkulasi harga (Concession Ladder R1-R3, counter-bundle, `locked_final_offer` 15 menit) WAJIB dieksekusi secara deterministik di backend (`evaluateOfferConcessionLadder()`).
   - WAJIB jalankan `verifyOutputPriceGuardrail()` pasca-LLM untuk memblokir angka `Rp` yang lebih rendah dari `authorizedPriceIdr`.
2. **Human-in-the-Loop (HITL) Escrow Gate:**
   - Agen DILARANG mengubah status item langsung ke `SOLD` atau memunculkan layar `PostApprovalHandoffReceipt` tanpa klik eksplisit penjual di `/seller/dashboard/[id]`.
   - Penguncian stok WAJIB memakai transaksi atomik SQL (`BEGIN IMMEDIATE`) + *optimistic locking* (`WHERE id = ? AND version = ?`). Jika bentrok, kembalikan `HTTP 409` dan tampilkan `AtomicConcurrencyLockNotice`.
3. **Closed-Loop Autonomy:**
   - Setiap klik `Setujui Deal & Kunci Stok` WAJIB menjalankan `recalculateRemainingBundles()` berdasarkan `RevenueGap = revenueTargetIdr - collectedIdr`, lalu menyiarkan pembaruan stok dan bundel ke seluruh pembeli aktif melalui SSE.
4. **Seller Auth & Public Rate Limiting:**
   - Endpoint `/api/seller/*` dan `/seller/dashboard/[id]` wajib dilindungi signed `HttpOnly` HMAC-SHA256 cookie (tampilkan `SellerAccessGate` saat `401/403`).
   - Endpoint `/api/negotiate/turn` (15 req/menit/sesi) dan `/api/ingest` (5 req/menit/IP) wajib menerapkan sliding-window rate limit + header `Retry-After` (tampilkan `RateLimitCooldownBanner` saat `HTTP 429`).
   - Jalur pembeli `/s/[slug]` dan `/s/[slug]/item/[id]` WAJIB **Zero-Login** (cukup Nama Panggilan + Nomor WA saat menawar).
5. **Zero Custom ML Training:**
   - Gunakan **Gemini 2.5 Flash** (`box_2d` + crop padding 6-8%) dan **`rembg`** (`birefnet-general` / `u2net`) sesuai `PRD.md`.

---

## 3. Checklist Verifikasi Wajib Sebelum Selesai

- `npx tsc --noEmit` lulus 0 error.
- `npm run build` lulus 0 error.
- Audit grep: 0 `rounded-full`, 0 karakter em/en dash, 0 kemunculan `floorPriceIdr` / `floor_price` di direktori `storefront/` maupun JSON publik.
- Responsive QA pada lebar `320px`, `768px`, dan `1440px` tanpa horizontal page scroll.
