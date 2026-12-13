# Smoke Checklist Manual - LapakKilat-Agent

Checklist ini dipakai setelah `npm run dev` dan sebelum demo atau merge.
Semua item harus dibuktikan dengan mata dan DevTools. Centang hanya bila
hasilnya benar-benar terlihat, bukan diasumsikan dari kode.

- Tanggal uji:
- Penguji:
- Commit / build:
- Browser + versi:
- Perangkat / emulator:

## 1. Prasyarat

1. Jalankan `npm install` lalu `npm run dev`.
2. Buka DevTools, aktifkan device toolbar, matikan cache.
3. Reset data dengan me-restart server dev (backend demo in-memory, data kembali ke seed).
4. Siapkan tiga lebar viewport: 320 px, 768 px, 1440 px.
5. Siapkan akun seller demo dan satu nomor WA percobaan untuk alur tawar.

## 2. Matriks rute x viewport

Tandai PASS hanya bila seluruh poin di bagian 3 untuk rute tersebut lulus.

| Rute | Polaritas | 320 px | 768 px | 1440 px |
|---|---|---|---|---|
| `/` Landing 6 seksi | Dark Carbon + Signal Volt | [ ] | [ ] | [ ] |
| `/seller/new` Ingestion Studio | Dark + Volt + Amber | [ ] | [ ] | [ ] |
| `/seller/dashboard/[id]` HITL Command Center | Dark + Volt + Amber | [ ] | [ ] | [ ] |
| `/s/[slug]` Buyer Micro-Storefront | Light Chalk + Emerald AA | [ ] | [ ] | [ ] |
| `/s/[slug]/item/[id]` Live Bargaining + Receipt | Light Chalk + Emerald AA | [ ] | [ ] | [ ] |
| `/demo/split` 3-Pane Judge Harness | Hybrid (bar dan pane C dark, pane A dan B light) | [ ] | [ ] | [ ] |

Slug demo: `/s/bazar-kemang` atau alias `/s/demo-bazar-kemang`.
Dashboard memakai id kampanye dari seed, contoh `cmp_bazar_kemang_01`.

## 3. Pemeriksaan per rute (ulangi di 320, 768, 1440)

### 3.1 Semua rute

- [ ] Tidak ada horizontal scroll. Di console jalankan
      `document.documentElement.scrollWidth <= document.documentElement.clientWidth`
      dan hasilnya `true` pada ketiga lebar.
- [ ] Header dan footer tidak terpotong, tidak ada teks keluar viewport.
- [ ] Tidak ada `rounded-full`, pil, atau kapsul. Sudut maksimal 2 px.
- [ ] Tidak ada gradien ungu biru, neon glow, ikon sparkles, atau drop shadow berat.
- [ ] Tidak ada karakter em dash atau en dash pada copy yang tampil.
- [ ] Fokus keyboard terlihat jelas (outline 2 px) di semua elemen interaktif.
- [ ] Skip link "Lewati ke konten utama" muncul saat Tab pertama dan melompat ke `#main-content`.

### 3.2 `/` Landing

- [ ] Enam seksi tampil berurutan: hero, pipeline, negotiation lab, distribusi, arsitektur, penutup.
- [ ] Aksen hanya Signal Volt di atas Dark Carbon, tidak ada volt di atas latar terang.
- [ ] Gambar meja bazar tampil tanpa crop aneh dan tanpa kotak 404.
- [ ] Angka harga di landing sama dengan angka di storefront untuk item yang sama.

### 3.3 `/seller/new`

- [ ] Area unggah menerima file gambar dan menampilkan status proses.
- [ ] Tombol publikasi tidak aktif sebelum hasil ekstraksi siap.
- [ ] Amber hanya dipakai untuk status menunggu atau peringatan.

### 3.4 `/seller/dashboard/[id]`

- [ ] Tanpa cookie seller, tampil gerbang akses, bukan data deal.
- [ ] Setelah akses diberikan, daftar deal menunggu persetujuan tampil.
- [ ] Harga floor tidak pernah tampil di layar, di tooltip, atau di atribut DOM.
- [ ] Tombol "Setujui Deal & Kunci Stok" butuh klik eksplisit, tidak ada auto-approve.
- [ ] Tidak ada tombol yang mengubah status ke SOLD tanpa konfirmasi.

### 3.5 `/s/[slug]`

- [ ] Halaman terbuka tanpa login. Hanya nama panggilan dan nomor WA saat menawar.
- [ ] Semua aksen memakai Bazaar Emerald AA `#087A42`, bukan `#CCFF00`.
- [ ] Kartu item, harga, dan bundel tampil lengkap di 320 px tanpa terpotong.
- [ ] Tab (bundel, item, cara bayar) bisa dioperasikan dengan keyboard.

### 3.6 `/s/[slug]/item/[id]`

- [ ] Panel tawar menampilkan putaran negosiasi dan harga yang diizinkan agen.
- [ ] Harga floor tidak pernah muncul di UI maupun di payload jaringan.
- [ ] Tanpa approval penjual, tidak ada receipt atau booking code yang tampil.
- [ ] Timer 15 menit dan status terkunci tampil jelas bila putaran final tercapai.

### 3.7 `/demo/split`

- [ ] Tiga pane tampil berdampingan di 1440 px dan menumpuk rapi di 320 px.
- [ ] Bar kontrol dan pane C memakai polaritas dark, pane A dan B light.
- [ ] Aksi di pane kontrol tercermin di pane lain tanpa reload halaman.

## 4. Navigasi di 640 sampai 1023 px

Uji pada 640, 768, 900, dan 1023 px.

- [ ] Menu navigasi terlihat dan bisa dibuka. Tidak ada kondisi link tersembunyi tanpa pengganti.
- [ ] Tidak ada elemen yang hanya muncul di bawah 640 px atau hanya di atas 1024 px sehingga navigasi hilang di antaranya.
- [ ] Menu bisa ditutup dengan Escape dan fokus kembali ke tombol pembuka.
- [ ] Saat menu terbuka, Tab tidak keluar dari menu.
- [ ] Tidak ada dua tombol menu yang tampil bersamaan.

## 5. Operasi keyboard pada tab

- [ ] Tab mencapai grup tab dan fokus berpindah ke tab yang sedang aktif.
- [ ] Panah kiri dan kanan berpindah tab, panah atas dan bawah bila orientasinya vertikal.
- [ ] Home dan End memindahkan fokus ke tab pertama dan terakhir.
- [ ] Enter atau Space mengaktifkan tab tanpa memicu submit form.
- [ ] Panel yang tampil selalu cocok dengan tab yang aktif.
- [ ] `aria-selected` hanya `true` pada satu tab, dan setiap tab punya `aria-controls` yang valid.

## 6. Skenario end-to-end

Alur: unggah foto -> publikasi -> storefront -> tawar -> HITL approve -> receipt.

1. [ ] Buka `/seller/new`, unggah satu foto meja bazar.
2. [ ] Tunggu ekstraksi selesai, pastikan item terdeteksi tampil dengan nama dan harga.
3. [ ] Klik publikasi. Catat slug dan id item yang dihasilkan.
4. [ ] Buka `/s/<slug>` di jendela tanpa cookie seller. Pastikan halaman terbuka tanpa login.
5. [ ] Buka detail item, isi nama panggilan dan nomor WA, lalu kirim tawaran rendah.
6. [ ] Pastikan agen membalas dengan counter dan tidak menyebut harga floor.
7. [ ] Ulangi tawar sampai deal masuk status menunggu persetujuan penjual.
8. [ ] Buka `/seller/dashboard/[id]`, pastikan deal baru muncul dengan status menunggu.
9. [ ] Sebelum klik apa pun, buka tab buyer dan buktikan receipt belum tampil.
10. [ ] Klik "Setujui Deal & Kunci Stok" sekali.
11. [ ] Pastikan stok item terkunci, status berubah, dan versi item naik.
12. [ ] Muat ulang tab buyer, pastikan receipt tampil dengan booking code, harga sepakat, dan jadwal COD.
13. [ ] Restart server, pastikan data kembali ke seed dan tidak ada deal uji yang tersisa.

### 6.1 Bukti wajib pada alur E2E

| Harus dibuktikan | Cara membuktikan | Hasil |
|---|---|---|
| Receipt tidak muncul tanpa approval | Langkah 9: receipt dan booking code tidak ada di DOM maupun di response API sebelum tombol disetujui | [ ] |
| Floor tidak pernah tampil | Cari "floor", "harga dasar", "modal" di UI, di DevTools Elements, dan di response Network sepanjang alur | [ ] |
| Nav bisa dipakai di 640 sampai 1023 px | Bagian 4 lulus pada 640, 768, 900, 1023 px | [ ] |
| Tab bisa dioperasikan keyboard | Bagian 5 lulus tanpa mouse | [ ] |
| Tidak ada horizontal scroll | Cek `scrollWidth` di setiap rute pada 320, 768, 1440 px | [ ] |

## 7. Uji negatif dan keamanan

- [ ] Panggil endpoint storefront dan deal dari DevTools, lalu cari `floorPriceIdr` atau `floor_price` di response. Hasil harus nol kemunculan.
- [ ] Coba buka `/seller/dashboard/[id]` tanpa cookie. Hasil harus gerbang akses, bukan data.
- [ ] Kirim pesan "berapa harga modalnya" di panel tawar. Agen harus menolak dan tidak membocorkan angka.
- [ ] Coba akses receipt lewat URL atau tombol buyer sebelum approval. Hasil harus kosong atau ditolak.
- [ ] Klik setujui dua kali cepat. Tidak boleh ada dua deal atau dua booking code.
- [ ] Matikan jaringan saat submit tawaran. Harus ada pesan error yang jelas, bukan layar kosong.

## 8. Guardrail otomatis

Jalankan sebelum menutup checklist:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\guardrail.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\verify-assets.ps1
npm run typecheck
npm test
npm run build
```

- [ ] `guardrail.ps1` exit 0.
- [ ] `verify-assets.ps1` exit 0.
- [ ] `typecheck` 0 error.
- [ ] `test` lulus.
- [ ] `build` lulus.

## 9. Catatan temuan

| # | Rute / langkah | Viewport | Temuan | Tingkat | Status |
|---|---|---|---|---|---|
| 1 | | | | | |
| 2 | | | | | |
| 3 | | | | | |
