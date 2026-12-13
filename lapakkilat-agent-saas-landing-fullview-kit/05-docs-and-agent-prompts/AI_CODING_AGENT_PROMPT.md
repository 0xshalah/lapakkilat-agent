Kamu sedang mengimplementasikan **Landing Page versi SaaS Full-View (Natural Copy Framing + Original Logo Lock)** untuk proyek **LapakKilat-Agent** (Tech League 2026) menggunakan paket handoff `lapakkilat-agent-saas-landing-fullview-kit/`.

### Langkah Eksekusi Wajib:
1. **Baca Kontrak & Referensi Visual:**
   - Baca `AGENTS.md`, `PRD.md`, dan `05-docs-and-agent-prompts/SAAS_LANDING_HANDOFF_SPEC.md`, lalu pastikan `AGENTS.md` tersimpan di root repositori.
   - Jadikan `01-mockup-reference-hq/saas-landing-fullview-reference.png` dan 6 potongan per seksi (`section-01` sampai `section-06`) sebagai acuan tata letak 1:1.
   - **PENTING:** Gunakan 100% copy bersih dari `04-content-and-tokens/landing-saas-content.id.json` (bukan menyalin typo render gambar) dan JANGAN mengubah geometris logo original di `LapakKilatBrandLockup.tsx`.
2. **Pasang Aset Produksi & Tokens:**
   - Salin `02-production-visual-assets/images/*` ke `public/assets/images/`.
   - Salin `02-production-visual-assets/svg/*` ke `public/assets/svg/`.
   - Salin `04-content-and-tokens/landing-saas-content.id.json` ke `src/content/landing-saas-content.id.json`.
   - Impor `04-content-and-tokens/landing-saas-tokens.css` di `src/app/globals.css` dan gabungkan `tailwind.landing-saas.snippet.ts` ke `tailwind.config.ts` (muat Google Fonts `Plus_Jakarta_Sans` dan `JetBrains_Mono` di `src/app/layout.tsx`).
3. **Pasang Komponen Landing Page SaaS Full-View:**
   - Salin seluruh file di `03-react-nextjs-components/` ke `src/components/landing-saas/`.
   - Pada `src/app/page.tsx`, impor `landingSaasContent` dari `src/content/landing-saas-content.id.json` dan render `<LapakKilatSaasLandingPage data={landingSaasContent} useCleanPhotoWithInteractiveBoxes={true} />`.
   - Pastikan rute tujuan (`/seller/new`, `/seller/dashboard/demo`, `/s/demo-bazar-kemang`, `/demo/split`) sudah tersedia atau memiliki halaman tujuan valid agar tidak ada 404.
4. **Verifikasi Ketat Sebelum Melapor Selesai:**
   - Jalankan `npx tsc --noEmit` dan `npm run build` (0 error).
   - Verifikasi grep: 0 penggunaan `rounded-full`, 0 em/en dash (`U+2014`, `U+2013`), dan 0 angka `floor_price` pada kode frontend & JSON publik.
   - Verifikasi visual pada lebar `320px`, `768px`, dan `1440px` tanpa horizontal overflow:
     1. Pastikan logo original LK + notch `#CCFF00` + badge `AGENT` tampil identik di navbar kiri atas dan footer kiri bawah.
     2. Klik 5 bounding box pada foto meja bazar bersih di Hero dan cek strip inspeksi + badge `FLOOR: TERISOLASI DI SERVER`.
     3. Klik 3 skenario di `#mesin-tawar` (`Uji Jailbreak`, `Tawar Rendah`, `COD Cepat`) untuk memverifikasi balasan chat & trace deterministik.
     4. Klik tab `WA Grup`, `IG Story`, `Forum` serta tombol `Salin Teks Promosi` di `#segmen-pasar` dan cek sinkronisasi pratinjau sapaan mode terang (`#F5F4EE` + `#087A42`).
