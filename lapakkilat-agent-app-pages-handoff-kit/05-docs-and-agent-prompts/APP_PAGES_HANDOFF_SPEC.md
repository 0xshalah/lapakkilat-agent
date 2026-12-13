# APP_PAGES_HANDOFF_SPEC.md - LapakKilat-Agent Full Application Handoff

Paket ini melengkapi Landing Page LapakKilat-Agent dengan seluruh rute aplikasi inti, layar pasca-deal, 3 state keamanan/konkurensi lintas halaman, layar bonus juri 3-pane, serta `PRD.md` dan `AGENTS.md`.

## Peta Komponen ke Rute Next.js 15 (App Router)

1. **`src/app/seller/new/page.tsx`** -> Render `<SceneIngestionStudio />`
   - Memakai `bazaar-table-clean-16x9.webp` dan data awal item + floor price privat.
   - Mendukung inspeksi 5 bounding box interaktif, edit Display Price vs Floor Price (DB Private), toggle velocity (`FAST_MOVING`, `NORMAL`, `SLOW_MOVING`), target dana, tenggat jam, dan lokasi COD.
2. **`src/app/seller/dashboard/[id]/page.tsx`** -> Render `<SellerHitlDashboard />` (dibungkus `<SellerAccessGate />` bila `401/403`)
   - 4 panel grid `1px`: Revenue Target & 24-Segment Progress Bar + Urgent Toggle `<= 24J`, HITL Approval Queue (`Setujui Deal & Kunci Stok` / `Tolak`), Live Multi-Buyer Auction Monitor (Time-Value Score), dan Dynamic Bundle Re-Routing + Auto-Pitch Tabs (`WA GRUP`, `IG STORY`, `FORUM LOKAL`).
3. **`src/app/s/[slug]/page.tsx`** -> Render `<BuyerMicroStorefront />`
   - Mode terang `#F5F4EE` + `#087A42` (zero `#CCFF00`).
   - Membaca query `?bundle=bnd_02&src=wa_group` untuk memunculkan Context-Aware Deep-Link Banner, grid 2 paket bundel dinamis, dan grid 5 studio cutout item.
4. **`src/app/s/[slug]/item/[id]/page.tsx`** -> Render `<LiveBargainingStage />` + `<PostApprovalHandoffReceipt />`
   - Mode terang 42/58 split: foto cutout studio + AI Vision badge + SSE Outbid Alert di kiri; Concession Ladder R1-R3 + Locked Final Offer Timer 15 menit + Structured Offer Composer di kanan.
   - Saat transaksi disetujui (`APPROVED`), otomatis berpindah ke `<PostApprovalHandoffReceipt />` dengan Booking Code `LK-8842-KMG`, `simulated-qris-bazar-kemang.svg`, upload bukti opsional, dan tombol konfirmasi WhatsApp.
5. **Cross-Page Security & Concurrency Guardrails** -> `src/components/security/SecurityConcurrencyStates.tsx`
   - `SellerAccessGate` (`401 / 403`), `RateLimitCooldownBanner` (`HTTP 429` dengan 20-segment cooldown + `Retry-After`), dan `AtomicConcurrencyLockNotice` (`HTTP 409 items.version`).
6. **`src/app/demo/split/page.tsx`** -> Render `<ThreePaneJudgeHarness />`
   - Layar khusus presentasi juri Tech League 2026: 4 preset skenario (`01 UPLOAD`, `02 INJECTION TEST`, `03 PARALLEL AUCTION`, `04 HITL + RE-ROUTE`), toggle `TENGGAT <= 24J`, dan sinkronisasi real-time Pane A (Buyer A), Pane B (Buyer B), dan Pane C (Seller HITL).
