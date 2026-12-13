# SAAS_DASHBOARD_HANDOFF_SPEC.md - Upgrade `/seller/dashboard/[id]` ke Modern Dark SaaS

## Perubahan Utama Dibanding Layout Konsol 2x2 Sebelumnya
1. **Navigasi & Konteks Terpisah Rapi:** Sidebar kiri 240px menampung perpindahan kampanye, daftar modul, dan status auth, memberi ruang bernapas luas pada area operasional utama.
2. **Pemindaian 1 Detik via 4 KPI Cards:** Penjual dan juri langsung melihat rasio *Dana Terkumpul*, jumlah *HITL Pending*, jumlah *Penawar Aktif*, dan status *0 Floor Leaks* sebelum menyentuh tabel.
3. **Tabel Lelang Bergaya Stripe:** Baris lebih lapang (`py-3.5`), pemisahan kolom tegas, dan **mini horizontal progress bar** di kolom `Skor Time-Value` sehingga dominasi Pembeli B (`91.4`, COD 1 Jam) atas Pembeli A (`78.2`, Minggu Depan) terbaca instan.
4. **Right Intelligence Rail:** Aksi sekunder (Bundle Re-Routing, Auto-Pitch 3 kanal, Log Keamanan 2-3 baris) tidak lagi berebut ruang dengan kartu persetujuan HITL utama.

## Pemetaan File ke Next.js 15 App Router
- Salin `02-production-visual-assets/svg/*` ke `public/assets/svg/`.
- Salin `02-production-visual-assets/items/*` ke `public/assets/items/`.
- Salin `03-react-nextjs-components/*` ke `src/components/seller-dashboard/`.
- Salin `04-content-and-tokens/seller-dashboard-seed.server.json` ke `src/server/seed/seller-dashboard-seed.server.json`.
- Impor `04-content-and-tokens/saas-dashboard-tokens.css` di `src/app/globals.css`.
- Pasang `<SellerSaasDashboard data={dashboardData} />` di `src/app/seller/dashboard/[id]/page.tsx` (tetap dibungkus pengecekan signed `HttpOnly` cookie / `<SellerAccessGate />`).
