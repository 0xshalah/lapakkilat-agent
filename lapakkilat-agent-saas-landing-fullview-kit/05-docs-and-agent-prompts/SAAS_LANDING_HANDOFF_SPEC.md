# SAAS_LANDING_HANDOFF_SPEC.md - LapakKilat-Agent

## Ringkasan Desain
Handoff ini memetakan desain **Landing Page Versi SaaS Full-View (Natural Copy Framing + Original Logo Lock)** ke dalam 8 komponen React/Next.js 15 modular yang siap dipasang langsung di `src/app/page.tsx`.

## Pemetaan 6 Seksi ke Komponen
| Seksi | Anchor | Referensi Slice HQ | Komponen TSX | Interaktivitas Utama |
|---|---|---|---|---|
| Navbar + 01 Hero | `#top` | `section-01-navbar-and-hero.png` | `SaasNavbar.tsx`, `SaasHeroSection.tsx` | Klik 5 bounding box & chip item di atas foto bersih 16:9 + badge `FLOOR: TERISOLASI DI SERVER` |
| 02 Cara Kerja | `#cara-kerja` | `section-02-cara-kerja.png` | `SaasHowItWorksSection.tsx` | 4 kartu Bento proses + bar Rekomendasi Paket Otomatis |
| 03 Mesin Tawar | `#mesin-tawar` | `section-03-mesin-tawar.png` | `SaasNegotiationSection.tsx` | Switcher 3 skenario uji (`Uji Jailbreak`, `Tawar Rendah`, `COD Cepat`) dengan update chat & backend trace |
| 04 Segmen Pasar | `#segmen-pasar` | `section-04-segmen-pasar-and-autopitch.png` | `SaasMarketAndPitchSection.tsx` | Switcher 3 tab (`WA Grup`, `IG Story`, `Forum`), tombol `Salin Teks Promosi`, dan sinkronisasi pratinjau sapaan mode terang (`#F5F4EE` + `#087A42`) |
| 05 Sistem & Keamanan | `#sistem-keamanan` | `section-05-sistem-and-keamanan.png` | `SaasSystemSecuritySection.tsx` | Alur 4 langkah, matriks Otomatis vs Persetujuan Penjual, dan 4 metrik SLA |
| 06 Final CTA & Footer | `#footer` | `section-06-final-cta-and-footer.png` | `SaasFinalCtaFooter.tsx` | CTA akhir 2 tombol + footer 4 kolom dengan logo original terkunci |

## Penempatan File di Proyek Next.js 15
- `02-production-visual-assets/images/*` -> `public/assets/images/`
- `02-production-visual-assets/svg/*` -> `public/assets/svg/`
- `03-react-nextjs-components/*` -> `src/components/landing-saas/`
- `04-content-and-tokens/landing-saas-content.id.json` -> `src/content/landing-saas-content.id.json`
- `04-content-and-tokens/landing-saas-tokens.css` -> impor di `src/app/globals.css`
- `04-content-and-tokens/tailwind.landing-saas.snippet.ts` -> gabung ke `tailwind.config.ts`
