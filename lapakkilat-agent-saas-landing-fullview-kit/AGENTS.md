# AGENTS.md - LapakKilat-Agent (SaaS Full-View Landing Page Guardrails)

Dokumen ini adalah kontrak teknis dan visual permanen untuk repositori **LapakKilat-Agent** (Tech League 2026 - Agentic AI Track).

## 1. Kunci Identitas Logo Original (Wajib 1:1)
- Seluruh header dan footer WAJIB menggunakan komponen `LapakKilatBrandLockup.tsx` atau file SVG original `02-production-visual-assets/svg/lapakkilat-mark-dark.svg` (`viewBox="0 0 100 100"`).
- **DILARANG** mengganti, menyederhanakan, atau menggambar ulang simbol monogram LK chamfered 45 derajat + notch `#CCFF00`.
- Badge di sebelah kanan wordmark `LapakKilat` selalu kotak tajam `AGENT` (`rounded-[2px]`, border `1px #CCFF00`).

## 2. Sistem Visual SaaS Dual-Polarity (Anti-AI-Slop)
- **Canvas Utama (Dark SaaS):** `#0C0E10`, Kartu `#121519`, Elevated `#171B20`, Border `1px #24282E`.
- **Teks & Aksen Dark:** Utama `#F5F4EE`, Sekunder `#8B929A`, CTA & Highlight Utama `#CCFF00` (teks di atasnya selalu `#0C0E10`), Aksen Tahap Bundel `#F59E0B`.
- **Preview Pembeli (Light Archival Chalk):** Latar `#F5F4EE`, Kartu `#FFFFFF`, Border `#DCD9CE`, Teks `#0C0E10`, Aksen Wajib WCAG AA `#087A42` (JANGAN pernah menaruh `#CCFF00` pada latar terang `#F5F4EE`).
- **Sudut Tajam Mutlak:** Hanya `rounded-[2px]` atau `rounded-[4px]`. **DILARANG** memakai `rounded-full` di seluruh CSS, komponen, tombol, chip, atau badge.
- **Anti-Slop Mutlak:** Nol gradien ungu/biru, nol neon glow/drop-shadow kabur, nol ikon sparkles/otak robot, dan nol karakter em-dash (`U+2014`) atau en-dash (`U+2013`) di seluruh copy UI.

## 3. Aturan Copywriting Bahasa Indonesia Natural
- Gunakan framing kalimat yang langsung dipahami penjual dan juri tanpa jargon berlebihan (seperti `Cukup Satu Foto, Barang Siap Dijual.`, `Dari satu foto, lanjut sampai transaksi.`, `Agen menawar dengan aturan yang kamu tentukan.`).
- Seluruh copy diambil dari single source of truth `src/content/landing-saas-content.id.json` tanpa typo.

## 4. Zero-Trust Pricing Isolation & HITL Boundary
- Nilai `floor_price_idr` / `floorPriceIdr` TIDAK BOLEH muncul dalam file JSON publik, komponen frontend landing page, payload API `/s/[slug]`, maupun prompt LLM.
- Pada landing page, status floor price hanya boleh tampil sebagai label isolasi (`FLOOR: TERISOLASI DI SERVER`).
- Semua transaksi akhir tetap menghormati gerbang Human-in-the-Loop (`DEAL_PENDING_APPROVAL` -> persetujuan 1-klik penjual).

## 5. Checklist Verifikasi Sebelum Merge
1. `npx tsc --noEmit` dan `npm run build` lulus dengan 0 error.
2. Audit grep: 0 kemunculan `rounded-full`, 0 karakter em/en dash (`U+2014`, `U+2013`), dan 0 angka `floor_price` pada bundle publik.
3. Responsif bersih di `320px`, `768px`, dan `1440px` tanpa horizontal overflow.
4. Uji semua interaksi: klik 5 bounding box Hero, klik 3 skenario simulator tawar-menawar, ganti 3 tab Auto-Pitch + tombol salin teks, dan pastikan seluruh link CTA tidak menghasilkan 404.
