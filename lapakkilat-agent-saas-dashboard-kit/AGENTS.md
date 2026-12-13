# AGENTS.md - LapakKilat-Agent Seller SaaS Dashboard Guardrails

Aturan mengikat bagi setiap AI coding agent saat mengimplementasikan atau memperbarui halaman `/seller/dashboard/[id]` (**Seller HITL Command Center - Modern Dark SaaS Layout**).

## 1. Prinsip Keterbacaan & Hirarki SaaS (Linear / Vercel / Stripe Pattern)
1. **Struktur Wajib 4 Lapis:**
   - **Left Sidebar Ramping (`w-60`, `#0F1216`):** Brand lockup, campaign switcher (`Bazar Kemang`), 7 navigasi vertikal dengan indikator aktif garis kiri `2px #CCFF00` dan penghitung kotak tajam, serta status `Signed HttpOnly Auth` + tautan `/s/[slug]` di dasar sidebar.
   - **Top Utility Header:** Breadcrumb `/ Command Center` + judul kampanye di kiri; status `SSE Live`, toggle `Sisa 23j 18m (Urgent <=24j)`, dan tombol `Sebar Auto-Pitch` di kanan.
   - **Baris 4 Kartu KPI (`grid-cols-1 sm:grid-cols-2 xl:grid-cols-4`):** Dana Terkumpul (progress bar tipis `#CCFF00`), Menunggu Persetujuan (`#F59E0B`), Penawar Aktif, dan Stok & Guardrail.
   - **Workspace 65 / 35 (`xl:grid-cols-12` -> `col-span-8` / `col-span-4`):** Kiri untuk **HITL Gate Card** + **Tabel Antrean Lelang Multi-Pembeli** lengkap dengan mini progress bar skor *Time-Value*; kanan untuk **Rekomendasi Bundle Re-Routing**, **Auto-Pitch Tabs**, dan **Log Keamanan Ringkas**.
2. **Tipografi Anti-Kelelahan Mata:**
   - Gunakan font **Sans-Serif** (`Plus Jakarta Sans`) untuk judul, nama pembeli, dan angka KPI besar agar nyaman dipindai cepat.
   - Batasi font **Monospace** (`JetBrains Mono` + `tabular-nums`) khusus untuk nominal harga, skor `91.4`, timestamp log, dan badge status teknis.

## 2. Guardrail Anti-AI-Slop & Keamanan Zero-Trust
- **0 kapsul bulat (`border-radius: 9999px`)** di seluruh badge, tombol, progress bar, dan tab; gunakan sudut tajam `0px` sampai `2px`.
- **0 gradien ungu/biru, 0 neon glow, 0 em dash (`U+2014`) dan 0 en dash (`U+2013`).**
- **Isolasi Floor Price:** File `seller-dashboard-seed.server.json` dan properti `floorPriceIdr` HANYA boleh dibaca oleh server component/API yang sudah lolos validasi signed `HttpOnly` HMAC cookie (`/api/seller/*`). Jika `401/403`, wajib tampilkan `SellerAccessGate`.
- **HITL Safety & Optimistic Lock:** Tombol `Setujui & Kunci Stok` wajib memanggil transaksi atomik backend (`items.version`), memicu `recalculate_remaining_bundles()`, dan tidak pernah mengeksekusi transaksi sepihak tanpa klik penjual.
