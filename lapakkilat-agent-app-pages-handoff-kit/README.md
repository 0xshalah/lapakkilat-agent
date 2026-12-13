# LapakKilat-Agent - Complete App Pages Handoff Kit (Tech League 2026)

Paket handoff lengkap seluruh halaman pasca-Landing Page **LapakKilat-Agent** beserta `PRD.md`, `AGENTS.md`, aset studio, SVG, dual-polarity tokens, komponen React/Next.js 15, dan prompt siap tempel ke AI coding agent.

## Struktur Direktori

- `PRD.md` - Product Requirements Document lengkap (riset pasar & GitHub, arsitektur, skema SQL, tool contracts, security, roadmap 3 minggu, dan skrip demo 3 menit).
- `AGENTS.md` - Aturan guardrail permanen repositori (Zero-Trust Pricing, HITL Escrow Gate, Dual-Polarity Visual System, Anti-AI-Slop).
- `01-production-visual-assets/` - Foto meja bazar bersih 16:9 (`bazaar-table-clean-16x9.webp`), 5 studio item plates (`items/item-01..05.webp`), dan brand mark PNG 512px.
- `02-vector-diagrams-and-svgs/` - Logo Dark/Light SVG, hairline grids (carbon & chalk), `simulated-qris-bazar-kemang.svg`, `closed-loop-app-sitemap.svg`, `security-concurrency-architecture.svg`, dan `scene-bounding-boxes-overlay.svg`.
- `03-react-nextjs-app-components/` - 9 file TSX/TS siap integrasi:
  - `shared/app.types.ts` & `shared/negotiationEngine.ts`
  - `seller/SceneIngestionStudio.tsx` (`/seller/new`)
  - `seller/SellerHitlDashboard.tsx` (`/seller/dashboard/[id]`)
  - `storefront/BuyerMicroStorefront.tsx` (`/s/[slug]`)
  - `storefront/LiveBargainingStage.tsx` (`/s/[slug]/item/[id]`)
  - `storefront/PostApprovalHandoffReceipt.tsx` (Post-Approval Deal Confirmation & COD/QRIS Handoff)
  - `security/SecurityConcurrencyStates.tsx` (`401/403`, `HTTP 429`, `HTTP 409 items.version`)
  - `demo/ThreePaneJudgeHarness.tsx` (`/demo/split` 3-Pane Judge Harness)
- `04-content-and-tokens/` - `app-public-storefront.id.json` (0% floor price), `app-seller-private-seed.id.json` (server-only seed), `app-dual-polarity-tokens.css`, dan `tailwind.app.snippet.ts`.
- `05-docs-and-agent-prompts/` - `APP_PAGES_HANDOFF_SPEC.md` dan `AI_CODING_AGENT_PROMPT.md`.
- `06-previews/` - `app-handoff-verification-sheet.png`.
