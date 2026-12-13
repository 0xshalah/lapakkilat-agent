# LapakKilat-Agent: Hero Section Handoff Kit (High Quality)

Paket handoff lengkap untuk membangun **Hero Section Landing Page LapakKilat-Agent** (Tech League 2026) bergaya *Swiss Neo-Industrial* bebas AI slop.

## Isi Direktori
- `01-mockup-reference-hq/` : Referensi visual penuh `2720x1530` (PNG + WebP) dan 4 potongan detail 1:1 per area UI (`navbar`, `left-value-and-metrics`, `scene-decomposition-preview`, `live-proof-and-telemetry`).
- `02-production-visual-assets/` : Plate meja bazar beranotasi siap pakai (`bazaar-table-annotated-plate.png/.webp`) sebagai fallback zero-config + 5 SVG vektor tajam (`lapakkilat-mark-dark.svg`, `lapakkilat-lockup-horizontal-dark.svg`, `carbon-hairline-grid.svg`, `scene-bounding-boxes-overlay.svg`, dan `concession-ladder-mini-diagram.svg`).
- `03-react-nextjs-components/` : 5 file TSX/TS siap tempel (`LapakKilatNavbar.tsx`, `SceneDecompositionStage.tsx`, `LiveBargainingProofPanels.tsx`, `LapakKilatHeroSection.tsx`, `hero.types.ts`) dengan simulasi interaktif Time-Value Queue dan HITL 1-klik.
- `04-content-and-tokens/` : `hero-content.id.json` (koordinat bounding box terkalibrasi untuk foto studio bersih 16:9), `hero-tokens.css`, dan `tailwind.hero.snippet.ts`.
- `05-docs-and-agent-prompts/` : `AGENTS.md` (guardrail keras seluruh repo), `HERO_HANDOFF_SPEC.md`, dan `AI_CODING_AGENT_PROMPT.md` siap tempel ke Cursor, Claude Code, atau Windsurf.
- `06-previews/` : `hero-handoff-verification-sheet.png`.

## Catatan Foto Studio Bersih 16:9
Simpan foto studio meja bazar bersih (tanpa bounding box/teks) yang ditampilkan bersama pesan handoff ke `public/assets/images/bazaar-table-clean-16x9.webp` agar 5 bounding box interaktif di `SceneDecompositionStage.tsx` langsung selaras presisi. Jika file belum ditaruh, komponen otomatis menampilkan `bazaar-table-annotated-plate.webp` dari paket ini.
