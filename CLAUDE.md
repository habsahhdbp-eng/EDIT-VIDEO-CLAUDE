# Format video (wajib untuk setiap video menegak)

Balas pengguna dalam Bahasa Melayu.

## Safe zone tulisan
Semua tulisan, checklist, subtitle dan poster mesti berada dalam kawasan ini. Skrin telefon penuh (9:19.5) memotong tepi video 9:16, dan aplikasi menutup bahagian atas dan bawah.

| Kanvas | Kiri | Kanan | Atas | Bawah |
|---|---|---|---|---|
| 720x1280 (komposisi) | 72 | 648 | 96 | 1067 |
| 1080x1920 (render) | 108 | 972 | 144 | 1600 |

- Lebar maksimum tulisan: 576 px pada kanvas 720.
- Ikon hiasan (orbit, confetti) boleh melepasi tepi; tulisan tidak boleh.
- Tulisan tidak boleh menutup muka penyampai atau produk yang ditunjukkan.

## Susun atur (kanvas 720x1280)
- Tajuk/hook: atas, y 104-300, saiz 41-60 px (nombor/hook pertama maksimum 100 px).
- Checklist: tengah bawah, y 692-876, grid 2 + 1, tinggi baris 58 px, tulisan 24-26 px.
- Subtitle: y 893, tinggi 110 px, 38 px, 1-4 perkataan, perkataan aktif dalam kotak putih.
- Penutup: poster lebar 580 px, kemudian CTA, lokasi dan telefon, tamat sebelum y 1067.

## Gaya
- Glass text: tulisan putih Poppins atas kaca kabur neutral (`preview/comp.css`). Jangan terlampau berwarna.
- Tajuk kecil dan kemas. Tiada bingkai hijau. Nama event sebagai tulisan, bukan logo.
- Buang jeda, ulangan dan "tahu" di hujung ayat. Tempoh bawah 1 minit.
- Tunjukkan preview dahulu. Render MP4 (1080x1920, 30fps) hanya selepas pengguna setuju.

## Semakan sebelum hantar
1. Hidangkan `preview/` di `localhost:8123`, jalankan `node tools/safe.js`. Ia menyenaraikan tulisan yang keluar safe zone atau melimpah kotaknya; betulkan. Lebihan 1-6 px sekejap semasa animasi masuk boleh diterima.
2. Selepas render, potong 886x1920 di tengah (`crop=886:1920`) dan lihat gambar setiap babak.

## Fail
- `preview/comp.js`, `comp.css`: animasi dan gaya. `tools/`: transkrip, potongan, audio, render.
- Repo ini public: jangan commit rakaman, gambar atau MP4 (`.gitignore` sudah menyekatnya).
