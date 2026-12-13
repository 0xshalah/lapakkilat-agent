# Prompt Siap Tempel ke AI Coding Agent (Upgrade Dashboard ke Versi SaaS)

Salin seluruh teks di bawah garis ini ke Cursor, Claude Code, atau Windsurf setelah mengekstrak `lapakkilat-agent-saas-dashboard-kit-hq.zip` ke repositori **LapakKilat-Agent** Anda.

---

Tugasmu sekarang: **Upgrade halaman `/seller/dashboard/[id]` (Seller HITL Command Center) pada proyek LapakKilat-Agent menggunakan layout Modern Dark SaaS yang jauh lebih mudah dipindai mata dari paket handoff `lapakkilat-agent-saas-dashboard-kit/`.**

### Langkah Eksekusi Wajib:
1. **Baca Guardrail & Spesifikasi:**
   - Baca `AGENTS.md` (di root kit) dan `05-docs-and-agent-prompts/SAAS_DASHBOARD_HANDOFF_SPEC.md`.
   - Jadikan `01-mockup-reference-hq/saas-dashboard-reference-full.png` sebagai acuan visual 1:1 (slim sidebar kiri `#0F1216`, top utility header, 4 kartu KPI, grid 65/35 dengan HITL Gate Card + Stripe-style Auction Queue Table ber-mini bar di kiri, serta Intelligence Rail berisi Bundle Re-Routing, Auto-Pitch Tabs, dan Log Keamanan ringkas di kanan).
2. **Pasang Aset & Design Tokens:**
   - Salin `02-production-visual-assets/svg/*` ke `public/assets/svg/` dan `02-production-visual-assets/items/*` ke `public/assets/items/`.
   - Impor `04-content-and-tokens/saas-dashboard-tokens.css` di `src/app/globals.css` dan gabungkan `tailwind.saas-dashboard.snippet.ts` ke konfigurasi Tailwind.
   - Salin `04-content-and-tokens/seller-dashboard-seed.server.json` ke `src/server/seed/seller-dashboard-seed.server.json` (HANYA boleh diakses dari server route/component terproteksi, JANGAN pernah diimpor di `/s/[slug]`).
3. **Ganti Komponen Dashboard:**
   - Salin seluruh file di `03-react-nextjs-components/` ke `src/components/seller-dashboard/`.
   - Update `src/app/seller/dashboard/[id]/page.tsx` untuk merender `<SellerSaasDashboard data={dashboardData} />` dan tetap pertahankan gerbang `SellerAccessGate` saat `401/403` serta koneksi SSE live jika sudah terpasang di backend.
4. **Verifikasi Ketat Sebelum Melapor Selesai:**
   - Jalankan `npx tsc --noEmit` dan `npm run build` (harus 0 error).
   - Pastikan 0 penggunaan `rounded-full` di seluruh komponen/CSS, 0 em/en dash (`U+2014`, `U+2013`), dan 0 kebocoran `floorPriceIdr` ke rute publik.
   - Uji seluruh interaksi di browser (`320px`, `768px`, `1440px` tanpa horizontal overflow):
     1. Klik tombol `Sisa 23j 18m (Urgent <=24j)` untuk memverifikasi perubahan peringkat dan panjang mini progress bar antara Pembeli B (91.4) dan Pembeli A (78.2).
     2. Klik `Setujui & Kunci Stok` pada kartu HITL Gate untuk memverifikasi `Dana Terkumpul` naik (+Rp 95.000), progress bar KPI bertambah, status berubah ke `Approved (LK-8842-KMG)`, dan stok item terkait terkunci.
     3. Klik menu sidebar `Inventory & Floor` untuk mengecek tabel inventaris lengkap dengan kolom `[LOCKED] Floor Price`.
     4. Uji perpindahan tab `WA Grup | IG Story | Forum` dan tombol `Salin Teks & Deep Link`, serta tombol `Terapkan ke Etalase` pada kartu Bundle Re-Routing.
