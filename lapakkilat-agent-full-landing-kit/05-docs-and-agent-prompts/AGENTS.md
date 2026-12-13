# AGENTS.md - LapakKilat-Agent Repository Guardrails (Tech League 2026)

Dokumen ini adalah aturan mengikat bagi setiap AI coding agent (Cursor, Claude Code, Windsurf, Codex) yang membangun atau memodifikasi repositori **LapakKilat-Agent**.

---

## 1. Prinsip Arsitektur Non-Negotiable (PRD v1.0)
1. **Zero-Trust Floor Price Isolation (0% Kebocoran):**
   - Kolom `items.floor_price_idr` DILARANG KERAS dikirim ke frontend publik (`/`, `/s/[slug]`, `/api/storefront/*`, JSON statis) dan DILARANG KERAS masuk ke system prompt atau user prompt LLM.
   - Seluruh perhitungan harga (Concession Ladder R1-R3, counter-bundle, dan `locked_final_offer` 15 menit) WAJIB dijalankan secara deterministik di backend (`evaluate_offer()`).
   - LLM hanya berfungsi sebagai *intent parser* dan *natural language renderer* atas `authorized_price` yang diterbitkan backend.
   - WAJIB jalankan *Deterministic Output Price Verifier* pasca-LLM untuk memastikan tidak ada nominal `Rp` yang lebih rendah dari `authorized_price`.
2. **Human-in-the-Loop (HITL) Escrow Gate:**
   - Agen DILARANG mengubah status item langsung menjadi `SOLD` atau mengirim instruksi transfer/COD tanpa klik eksplisit penjual pada state `DEAL_PENDING_APPROVAL`.
   - Penguncian stok WAJIB menggunakan transaksi atomik SQL + *optimistic locking* (`items.version`) untuk mencegah *double-booking* saat dua pembeli menawar paralel.
3. **Closed-Loop Autonomy:**
   - Setiap kali penjual menyetujui transaksi (`APPROVED`), backend WAJIB memicu `recalculate_remaining_bundles()` berdasarkan `RevenueGap = target_revenue_idr - total_collected_idr`, lalu memperbarui etalase dan antrean pembeli secara real-time (SSE).
4. **Zero Custom ML Training:**
   - Dilarang melatih YOLO atau model visi kustom. Gunakan **Gemini 2.5 Flash** (`box_2d` + crop padding 6-8%) dan **`rembg`** (`birefnet-general` / `u2net`) untuk studio cutout.
5. **Rate Limiting & Anti-Abuse:**
   - Endpoint publik negosiasi dan ingest WAJIB dilindungi *sliding-window rate limiter* yang mengembalikan `HTTP 429` beserta header `Retry-After`.

---

## 2. Guardrail Visual & Tipografi (Swiss Neo-Industrial, Anti-AI-Slop)
1. **Palet Resmi:**
   - Seller / Landing Dark Surface: `#0C0E10` (Carbon Asphalt), `#121519` (Surface 1), `#181C21` (Surface 2), `#24282E` (Hairline 1px), `#F5F4EE` (Archival Chalk), `#CCFF00` (Signal Volt).
   - Buyer Storefront Light Polarity: `#F5F4EE` (Chalk), `#087A42` (Bazaar Emerald WCAG AA).
   - Status Semantik: `#F59E0B` (HITL Pending Amber), `#E5484D` (Outbid / Prompt Injection Blocked Red).
2. **Larangan Keras Anti-AI-Slop:**
   - **0 penggunaan `rounded-full` / pill / kapsul** di seluruh tombol, badge, tag, dan kartu. Gunakan sudut tajam `0px` sampai `2px` (`rounded-none` atau `rounded-[2px]`).
   - **0 gradien ungu/biru**, **0 ikon sparkle**, **0 efek neon glow/drop-shadow kabur**, dan **0 karakter robot kartun**.
   - **0 fake testimonials**, **0 pricing table SaaS**, dan **0 login wall** di sisi pembeli (`/s/[slug]`).
3. **Higiene Copywriting & Aksesibilitas:**
   - **0 em dash** dan **0 en dash** di seluruh kode, JSON, dan copy UI. Gunakan tanda hubung ASCII (`-`), titik dua (`:`), atau pemisah `//` dan `|`.
   - Gunakan `tabular-nums` / font monospace (`JetBrains Mono`) untuk seluruh angka harga, skor antrean, dan timer.
   - Semua tombol interaktif minimal `40px-48px` dan memiliki focus ring terlihat (`lk-focus-ring`).
   - Pastikan tidak ada horizontal overflow di viewport `320px`, `768px`, dan `1440px`.

---

## 3. Daftar Rute Resmi & Boundary
- `/` : Full Landing Page (6 seksi: Hero, `#cara-kerja`, `#mesin-tawar`, `#distribusi`, `#arsitektur`, Closing Band + Footer).
- `/seller/new` : Upload 1 foto meja / video 5 dtk + layar verifikasi bounding box + set target dana & tenggat.
- `/seller/dashboard/[id]` : Seller HITL Command Center (antrean paralel SSE, tombol `Setujui 1-Klik`, `RevenueGap`, dan `Auto-Pitch`).
- `/s/[slug]` : Buyer Live-Bargaining Micro-Storefront (Zero Login, Light Archival Chalk polarity, Context-Aware Deep-Link Greeting).
- `/s/[slug]/item/[id]` : Detail item + chat tawar-menawar langsung.

---

## 4. Checklist Verifikasi Wajib Sebelum Commit
- [ ] `npx tsc --noEmit` lulus tanpa error.
- [ ] `npm run build` lulus tanpa error.
- [ ] Grep audit: `0` kemunculan `rounded-full`, `0` em/en dash, dan `0` kolom `floor_price` pada payload frontend publik.
- [ ] Uji interaktif Landing Page: 5 bounding box Hero, toggle tenggat Time-Value Score, tombol `Setujui 1-Klik`, 3 preset Red-Team Anti-Jailbreak, dan 3 tab Auto-Pitch (`WA GRUP`, `IG STORY`, `FORUM LOKAL`).
- [ ] Cek responsif `320px`, `768px`, dan `1440px` tanpa horizontal page scroll.
