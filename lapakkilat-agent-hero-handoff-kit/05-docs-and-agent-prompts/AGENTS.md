# AGENTS.md - LapakKilat-Agent Repository Guardrails (Tech League 2026)

Dokumen ini adalah aturan mengikat bagi setiap AI coding agent (Cursor, Claude Code, Windsurf, Codex) yang bekerja pada repositori **LapakKilat-Agent**.

---

## 1. Prinsip Arsitektur Non-Negotiable (PRD v1.0)
1. **Zero-Trust Floor Price Isolation (0% Kebocoran):**
   - Kolom `items.floor_price_idr` DILARANG KERAS dikirim ke frontend publik (`/s/[slug]`, `/api/storefront/*`) dan DILARANG KERAS masuk ke system prompt atau user prompt LLM.
   - Seluruh keputusan harga (Concession Ladder Putaran 1, 2, 3, counter-bundle, dan `locked_final_offer` 15 menit) WAJIB dijalankan secara deterministik di backend engine (`evaluate_offer()`).
   - LLM hanya berfungsi sebagai *intent parser* dan *natural language renderer* atas `authorized_price` yang sudah diterbitkan backend.
   - WAJIB jalankan *Deterministic Output Price Verifier* pasca-LLM untuk memastikan tidak ada angka `Rp` yang lebih rendah dari `authorized_price`.
2. **Human-in-the-Loop (HITL) Escrow Gate:**
   - Agen DILARANG mengubah status item langsung menjadi `SOLD` atau mengirim instruksi transfer/COD tanpa klik eksplisit penjual pada state `DEAL_PENDING_APPROVAL`.
   - Penguncian stok wajib menggunakan transaksi atomik DB + *optimistic locking* (`items.version`) untuk mencegah *double-booking* saat 2 pembeli menawar bersamaan.
3. **Closed-Loop Autonomy:**
   - Setiap kali penjual menyetujui transaksi (`APPROVED`), backend wajib memicu `recalculate_remaining_bundles()` untuk membatalkan bundel terdampak dan mengusulkan bundel baru berstatus `PROPOSED_REROUTE` yang menutup sisa `RevenueGap`.
4. **Zero Login Wall untuk Pembeli & Zero Custom ML Training:**
   - Pembeli di `/s/[slug]` tidak boleh dipaksa membuat akun/password.
   - Deteksi multi-barang memakai **Gemini 2.5 Flash** (`box_2d` + JSON schema) dengan **padding crop 6-8%** dan *background removal* `rembg` (`birefnet-general` / `u2net`). Tidak ada training model CV/LLM kustom.

---

## 2. Sistem Desain & Guardrail Anti-AI-Slop
1. **Estetika Wajib:** *Swiss Neo-Industrial Editorial* berbasis **Carbon Asphalt** (`#0C0E10`), **Archival Chalk** (`#F5F4EE`), garis rambut `1px` (`#24282E`), dan aksen tunggal **Signal Volt** (`#CCFF00`).
2. **Kontras Polaritas WCAG 2.2 AA:**
   - Mode gelap (`#0C0E10`): gunakan `#F5F4EE` untuk teks dan `#CCFF00` untuk aksen/tombol utama (teks di atas tombol `#CCFF00` WAJIB `#0C0E10`, bukan putih).
   - Mode terang (`#F5F4EE` pada micro-storefront pembeli): DILARANG memakai `#CCFF00` untuk teks/border; alihkan ke **Bazaar Emerald AA** (`#087A42` / `#0B8F4E`).
3. **Larangan Keras Visual (Auto-Reject PR):**
   - **NOL kapsul bulat** (`rounded-full` DILARANG pada badge `AGENT`, tombol CTA, status chip, dan tag deteksi; gunakan sudut tajam `0px` sampai `2px`).
   - **NOL gradien ungu/biru AI**, nol *neon glow drop-shadow*, nol ikon kilauan (*sparkles*), nol ilustrasi robot/keranjang generik.
   - **NOL em dash dan en dash** pada seluruh string UI, JSON konten, dan kode (gunakan `-`, `|`, atau `//`).

---

## 3. Verifikasi Wajib Sebelum Commit / PR
1. `tsc --noEmit` lulus tanpa error.
2. `next build` sukses tanpa warning broken asset.
3. Jalankan audit grep cepat: 0 `rounded-full` di komponen Hero/UI inti, 0 em/en dash di file konten/komponen, dan 0 kemunculan `floor_price` di payload respons publik.
4. Verifikasi responsif di viewport `320px`, `768px`, dan `1440px` tanpa *horizontal scroll*.
