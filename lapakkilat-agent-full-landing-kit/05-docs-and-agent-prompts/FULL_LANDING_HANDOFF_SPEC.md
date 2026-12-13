# FULL_LANDING_HANDOFF_SPEC.md - LapakKilat-Agent (Sections 01 to 06)

Dokumen spesifikasi teknis untuk merakit seluruh **Landing Page LapakKilat-Agent** (6 seksi lengkap) di Next.js 15 App Router.

## 1. Peta 6 Seksi Landing Page
| Seksi | Komponen TSX | Anchor ID | Interaktivitas Wajib |
|---|---|---|---|
| **01 Hero** | `LapakKilatHeroSection.tsx` + `SceneDecompositionStage.tsx` + `LiveBargainingProofPanels.tsx` | (Top) | Klik 5 bounding box di atas foto meja bersih (`bazaar-table-clean-16x9.webp`); toggle tenggat `<= 24J` vs `> 24J` untuk perubahan peringkat *Time-Value Score*; klik `Setujui 1-Klik` yang mengubah status ke `SOLD // BUNDLE RE-ROUTED` dan menambah `TERKUMPUL` pada rel telemetri bawah. |
| **02 Cara Kerja** | `ClosedLoopPipelineSection.tsx` | `#cara-kerja` | 4 kartu tahap bernomor (`01` hingga `04`) dengan fokus tahap interaktif dan jalur *Closed-Loop Feedback* `recalculate_remaining_bundles()`. |
| **03 Mesin Tawar** | `NegotiationProofLabSection.tsx` | `#mesin-tawar` | Concession Ladder R1-R3 + 3 tombol skenario uji *Red-Team* (bocorkan floor price, mode developer palsu, tawar sadis 20%) dengan preview Buyer Storefront Light Polarity (`#F5F4EE` + `#087A42`) dan *Backend Guardrail Trace* gelap. |
| **04 Distribusi** | `DistributionAutoPitchSection.tsx` | `#distribusi` | 3 kartu persona target ekonomi nyata + generator *Auto-Pitch* interaktif dengan tab `WA GRUP`, `IG STORY`, `FORUM LOKAL`, tombol salin clipboard, dan pratinjau *Context-Aware Deep-Link Greeting*. |
| **05 Arsitektur** | `SystemArchitectureSection.tsx` | `#arsitektur` | Diagram SVG topologi sistem (`system-topology-architecture.svg`), matriks pemisahan *Safe Tools* vs *Sensitive HITL Tools*, dan tabel 5 SLA keamanan/performa. |
| **06 Closing & Footer** | `FinalActionFooterSection.tsx` | (Bottom) | Final Action Band bertanda garis atas `#CCFF00` 3px + 3 CTA utama + Footer arsitektural 4 kolom (Proyek, Rute Aplikasi, Arsitektur & Keamanan, Batasan Jujur MVP). |

## 2. Asset Mapping ke Folder `public/`
- `01-visual-assets-and-references/bazaar-table-clean-16x9.webp` -> `public/assets/images/bazaar-table-clean-16x9.webp`
- `01-visual-assets-and-references/bazaar-table-annotated-plate.webp` -> `public/assets/images/bazaar-table-annotated-plate.webp`
- `02-vector-diagrams-svg/*` -> `public/assets/svg/*`
- `04-content-and-tokens/landing-content.id.json` -> `src/content/landing-content.id.json`
- `04-content-and-tokens/landing-tokens.css` -> impor di `src/app/globals.css`

## 3. Tipografi Next.js (`src/app/layout.tsx`)
Muat `Plus_Jakarta_Sans` (`--font-plus-jakarta`) dan `JetBrains_Mono` (`--font-jetbrains-mono`) dari `next/font/google` dan pasang kedua variabel kelas tersebut pada elemen `<html>`.

## 4. Kontrak Integrasi Backend (Tahap Lanjutan)
Seluruh komponen landing page ini menggunakan data mock jujur dari `landing-content.id.json` agar halaman `/` dapat di-render statis super cepat (LCP rendah). Saat rute `/seller/new`, `/seller/dashboard/[id]`, dan `/s/[slug]` dibangun, cukup pertahankan tautan CTA yang sudah tertanam tanpa mengubah struktur visual landing page.
