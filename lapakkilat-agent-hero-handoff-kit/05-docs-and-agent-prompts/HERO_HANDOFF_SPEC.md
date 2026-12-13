# Hero Section Handoff Specification - LapakKilat-Agent

## 1. Struktur Grid Above-the-Fold (1440px+ Desktop)
- **Top Navbar (`68px` height):** Sticky, `border-b 1px #24282E`, max-width `1600px`. Kiri: `LapakKilatLogo` (`28px` mark + `LapakKilat` + sharp `1px #CCFF00` `AGENT` badge). Tengah: 4 tautan monospace (`CARA KERJA`, `MESIN TAWAR`, `DEMO BAZAR`, `ARSITEKTUR`). Kanan: `Demo Bazar Live` (outlined) + `Upload Foto ->` (solid `#CCFF00`).
- **Workspace 2 Kolom (50/50 Split `lg:grid-cols-12`, dipisah `1px` vertikal `#24282E`):**
  - **Kolom Kiri (`col-span-6`):**
    - Eyebrow kotak `8x8px #CCFF00` + `TECH LEAGUE 2026 // AUTONOMOUS RE-COMMERCE`.
    - Display Headline 3 baris (`40px -> 54px -> 64px`, `leading-[1.06]`, `tracking-[-0.03em]`): `1 Foto Meja.`, `Katalog Studio &`, `Negosiator Otonom.` (baris ke-3 `#CCFF00`).
    - Subheadline maks `560px` (`#A3AAB2`).
    - Pasangan CTA tajam min-height `48px` (`Coba Upload 1 Foto ->` dan `Masuk Demo Bazar Live`).
    - Strip metrik 3 kolom di dasar kolom kiri (`border-t 1px #24282E`): `01 // SCENE SCAN`, `02 // FLOOR PRICE`, `03 // HITL GATE`.
  - **Kolom Kanan (`col-span-6`):**
    - **Atas:** `SceneDecompositionStage` rasio `16:9` menampilkan foto studio bersih 5 barang (`bazaar-table-clean-16x9.webp`) dengan 5 *corner-bracket bounding box* interaktif (`#CCFF00`) dan bar inspektor `FLOOR_PRICE: ISOLATED`.
    - **Bawah:** `LiveBargainingProofPanels` split 2 kolom (`MULTI-BUYER PRIORITY QUEUE` dengan toggle tenggat `<= 24J` vs `> 24J` + `COUNTER-BUNDLE & HITL GATE` dengan tombol interaktif `Setujui 1-Klik`).
- **Bottom Telemetry Rail (`border-t 1px #24282E`):** Menampilkan `TARGET CUCI GUDANG`, `TERKUMPUL` (otomatis bertambah `+Rp 95.000` saat juri mengklik `Setujui 1-Klik` di Hero!), `SISA WAKTU`, dan 3 label protokol kanan.

## 2. Performa & Aksesibilitas
- **LCP Target:** `< 1.8 detik` dengan `loading="eager"` dan dimensi eksplisit `1600x900` pada foto meja bazar (0 CLS).
- **Keyboard & Screen Reader:** Seluruh bounding box adalah `<button>` berfokus (`aria-pressed`, `aria-label`), `Setujui 1-Klik` memperbarui elemen `role="status" aria-live="polite"`, dan `focus-visible` memakai ring `2px solid #CCFF00`.
- **Responsive Breakpoints:**
  - `1440px`: Split 50/50 penuh, 0 scroll untuk melihat seluruh nilai produk dan 2 panel bukti.
  - `768px`: Kolom kiri bertumpuk di atas kolom kanan; panel bukti tetap 2 kolom berdampingan.
  - `320px-640px`: Menu mobile drawer tajam, metrik dan panel bukti bertumpuk rapi 1 kolom tanpa overflow horizontal.
