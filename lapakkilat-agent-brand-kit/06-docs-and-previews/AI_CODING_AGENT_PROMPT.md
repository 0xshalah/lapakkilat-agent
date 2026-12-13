# Prompt untuk AI Coding Agent: Integrasi Brand Kit LapakKilat-Agent (Next.js 15)

Salin instruksi di bawah garis ini ke Cursor, Claude Code, atau Windsurf setelah mengekstrak `lapakkilat-agent-brand-kit-hq.zip` ke repo Anda.

---

Integrasikan identitas merek **LapakKilat-Agent** dari folder `lapakkilat-agent-brand-kit/` ke proyek Next.js 15 (App Router + TypeScript + Tailwind CSS):

1. **Salin Aset Publik:**
   - Salin `01-vector-logos-svg/*` ke `public/assets/brand/`.
   - Salin `03-favicons-and-app-icons/*` ke `public/` (root publik) agar `favicon.ico`, `apple-touch-icon-180x180.png`, dan `site.webmanifest` aktif otomatis.
   - Salin `04-social-and-og-cards/og-card-wa-link-preview-1200x630.png` ke `public/og-image.png`.
2. **Konfigurasi Metadata `src/app/layout.tsx`:**
   - Pasang `icons` (`favicon.ico`, `lapakkilat-favicon.svg`, `apple-touch-icon-180x180.png`), `manifest: "/site.webmanifest"`, dan `openGraph.images: ["/og-image.png"]` agar tautan *deep link* WhatsApp & IG Story dari fitur Auto-Pitch selalu menampilkan kartu OG tajam.
3. **Pasang Token & Komponen Logo:**
   - Impor `05-react-nextjs-and-tokens/brand-tokens.css` di `src/app/globals.css` dan gabungkan `tailwind.brand.snippet.ts` ke konfigurasi Tailwind.
   - Salin `05-react-nextjs-and-tokens/LapakKilatLogo.tsx` ke `src/components/brand/LapakKilatLogo.tsx` dan pasang di pojok kiri paling awal `<header>` landing page (`<LapakKilatLogo variant="dark" layout="horizontal" size={30} />`).
4. **Verifikasi Wajib:**
   - Pastikan 0 penggunaan kapsul bulat pada badge `AGENT` atau CTA utama.
   - Pastikan `#CCFF00` hanya dipakai di atas latar gelap `#0C0E10` (atau dengan teks `#0C0E10` di atas tombol `#CCFF00`); untuk mode terang `#F5F4EE` gunakan `#087A42` / `#0B8F4E`.
