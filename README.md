# LapakKilat-Agent

LapakKilat-Agent mengubah satu foto meja bazar menjadi katalog studio, antrean tawar paralel, dan bundel dinamis dalam satu alur.
Agen menegosiasi harga secara deterministik, tetapi tidak pernah menjual sendiri: setiap deal menunggu klik persetujuan penjual.
Aplikasi demo ini dibangun dengan Next.js 15 App Router, TypeScript, dan Tailwind CSS untuk Tech League 2026.

## Prasyarat

- Node.js 20 atau lebih baru
- npm 10 atau lebih baru
- Windows PowerShell 5.1 atau PowerShell 7 untuk menjalankan skrip guardrail

## Mulai cepat

```powershell
npm install
npm run dev
```

Buka `http://localhost:3000`.

## Landing page publik

Landing page sudah ter-deploy di GitHub Pages:

**https://0xshalah.github.io/lapakkilat-agent/**

Halaman ini adalah static export dari rute `/` dan `/demo/split`, karena GitHub Pages tidak bisa menjalankan API route, cookie, atau rendering server Next.js.
Tombol "Upload Foto" dan "Demo Bazar Live" di build Pages diarahkan ke `/demo/split/` supaya tidak pernah 404.
Aplikasi lengkap dengan HITL, storefront, dan API tetap dijalankan lokal lewat `npm run dev`.

| Perintah | Fungsi |
|---|---|
| `npm run pages:build` | Membuat `.pages-build/out`, export statis dengan `basePath /lapakkilat-agent` |
| `npm run pages:deploy` | Build lalu push ke branch `gh-pages` dan memicu build Pages |
| `npm run pages:check` | Menyajikan hasil build lokal dan memverifikasinya di Edge headless |

Deploy ulang:

```powershell
npm run pages:deploy
npm run pages:check
```

| Perintah | Fungsi |
|---|---|
| `npm install` | Memasang dependency |
| `npm run dev` | Server development dengan hot reload |
| `npm run build` | Build produksi, harus 0 error |
| `npm start` | Menjalankan hasil build |
| `npm run typecheck` | `tsc --noEmit`, harus 0 error |
| `npm test` | Unit test Vitest sekali jalan |

## Peta rute dan polaritas

| Rute | Halaman | Polaritas | Aksen |
|---|---|---|---|
| `/` | Landing 6 seksi | Dark Carbon `#0C0E10` | Signal Volt `#CCFF00` |
| `/seller/new` | Scene Ingestion Studio | Dark Carbon | Signal Volt + Amber `#F59E0B` |
| `/seller/dashboard/[id]` | Seller HITL Command Center | Dark Carbon | Signal Volt + Amber |
| `/s/[slug]` | Buyer Micro-Storefront | Light Archival Chalk `#F5F4EE` | Bazaar Emerald AA `#087A42` |
| `/s/[slug]/item/[id]` | Live Bargaining Stage dan Approved Handoff Receipt | Light Archival Chalk | Emerald AA + Outbid Red `#C92A2A` |
| `/demo/split` | 3-Pane Live Judge Demo Harness | Hybrid | Dual polarity |

Slug demo yang tersedia: `/s/bazar-kemang` dan alias `/s/demo-bazar-kemang`.
Dashboard memakai slug kampanye dari seed: `/seller/dashboard/bazar-kemang`.

Alias lama tetap diarahkan lewat rewrite di `next.config.ts`, sehingga tautan konten tidak berakhir 404.

## Variabel lingkungan

Buat `.env.local` di root. Nilai di bawah adalah default demo, jangan dipakai di produksi.

| Variabel | Default demo | Fungsi |
|---|---|---|
| `SELLER_MAGIC_TOKEN` | `lapakkilat-demo` | Token pembuka akses seller pada alur dashboard |
| `SELLER_SECRET` | `lapakkilat-dev-secret` | Kunci HMAC untuk cookie sesi seller |

Contoh:

```dotenv
SELLER_MAGIC_TOKEN=lapakkilat-demo
SELLER_SECRET=lapakkilat-dev-secret
```

Ganti kedua nilai sebelum deploy. `SELLER_SECRET` harus acak dan minimal 32 byte.

## Data demo

Backend demo berjalan in-memory. Tidak ada database eksternal dan tidak ada migrasi.
Semua perubahan, termasuk deal yang sudah disetujui, hilang saat server dev di-restart dan data kembali ke seed.

- `src/content/storefront.id.json`: katalog publik, tanpa harga floor
- `src/server/seed/seller-private.id.json`: seed privat penjual, termasuk peta harga floor
- `src/server/data.ts`: pemuat server-only yang menggabungkan keduanya

Jangan menambahkan field harga floor ke JSON publik atau ke payload storefront.

## Guardrail otomatis

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\guardrail.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\verify-assets.ps1
```

`scripts/guardrail.ps1` memindai kode dan mencetak PASS/FAIL per aturan. Exit code 1 bila ada pelanggaran, 0 bila bersih.
Yang diperiksa:

1. Tidak ada `rounded-full` di `src`.
2. Tidak ada em dash U+2014 atau en dash U+2013 di `src`.
3. Tidak ada `#CCFF00` atau `#ccff00` di `src/components/app/storefront` dan `src/app/s`.
4. Tidak ada `floorPriceIdr` atau `floor_price` di komponen storefront, rute `/s`, `storefront.id.json`, API storefront, dan API deals.
5. Pemakaian `grid-cols-20` dan `grid-cols-24` di `src/components/app` dilaporkan sebagai INFO bila kolomnya terdaftar di `tailwind.config.ts`, dan sebagai FAIL bila tidak.
6. File wajib tersedia: `package.json`, `src/app/layout.tsx`, `src/app/page.tsx`, `public/assets/images/bazaar-table-clean-16x9.webp`, `public/site.webmanifest`.

`scripts/verify-assets.ps1` memeriksa keberadaan dan dimensi aset yang dirujuk halaman.

## Guardrail visual

Aturan berikut mengikat semua komponen dan copy:

- 0 `rounded-full`, pil, atau kapsul. Radius sudut maksimal 2 px.
- 0 em dash dan 0 en dash. Gunakan `//`, `|`, `:`, atau tanda hubung biasa.
- 0 gradien ungu biru, 0 neon glow, 0 ikon sparkles, 0 drop shadow berat.
- `#CCFF00` hanya untuk latar gelap. Di latar terang `#F5F4EE` atau putih, aksen wajib `#087A42`.
- Harga floor tidak boleh muncul di UI publik, payload API publik, JSON publik, maupun prompt LLM.
- Receipt hanya boleh tampil setelah penjual menekan "Setujui Deal & Kunci Stok".
- Pembeli tidak boleh diwajibkan login. Cukup nama panggilan dan nomor WA saat menawar.
- Tidak ada horizontal page scroll pada 320 px, 768 px, dan 1440 px.
- Navigasi harus tetap bisa dipakai pada 640 sampai 1023 px.
- Tab dan menu harus bisa dioperasikan penuh dengan keyboard.

Checklist uji manual lengkap ada di `scripts/smoke-checklist.md`.

## Responsif

Audit otomatis memakai Edge headless pada 25 viewport (280, 320, 360, 375, 390, 414, 480, 600, 640, 768, 820, 912, 1024, 1180, 1280, 1366, 1440, 1680, 1920, 2560, 3440, plus landscape 568x320, 667x375, 812x375, dan 1024x600) untuk 6 rute.

```powershell
npm run audit:responsive http://localhost:3000
```

Yang diuji per kombinasi: overflow halaman, elemen yang keluar viewport, teks terpotong, target sentuh di bawah 24 px, ukuran font di bawah 9 px, gambar tanpa dimensi, jumlah `h1`, dan error console. Hasil terakhir: 150 dari 150 kombinasi lulus tanpa overflow dan tanpa error.

Situs Pages diuji terpisah oleh `npm run pages:check` pada 21 viewport untuk 2 rute (42 kombinasi, semua lulus).

Font Plus Jakarta Sans dan JetBrains Mono di-self-host di `src/fonts` lewat `next/font/local`, jadi build tidak bergantung pada Google Fonts. Jalankan `npm run fonts:fetch` hanya bila ingin memperbarui berkas font.

## Batasan

- Sinkronisasi realtime antar pembeli lewat SSE belum diimplementasikan.
- Pembayaran nyata, termasuk settlement QRIS dan transfer, belum diimplementasikan. Kode QRIS di aplikasi hanya simulasi.
- Panggilan LLM live, termasuk Gemini 2.5 Flash, belum diimplementasikan.
- Pipeline `rembg` dan crop otomatis belum diimplementasikan. Data item demo berasal dari seed.
- Rate limit, gerbang akses seller, dan persistensi data masih tahap demo, belum siap produksi.
- Notifikasi WhatsApp hanya berupa teks dan tautan, belum terkirim otomatis.
