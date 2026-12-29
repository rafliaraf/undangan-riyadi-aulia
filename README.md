# Undangan Pernikahan Digital — Riyadi & Aulia

Template undangan pernikahan digital statis bernuansa **Adat Sunda / Editorial Olive & Cream** dengan musik latar YouTube, galeri *horizontal auto-scroll*, peta lokasi Google Maps, dan form RSVP.

## Struktur Project

- `index.html` — Halaman utama undangan
- `css/style.css` — Styling responsif, animasi pembuka & scroll-reveal, ornamen sudut bunga emas
- `js/script.js` — Render data dinamis, countdown, galeri auto-scroll, YouTube IFrame music player, dan form RSVP
- `data/riyadi-aulia.json` — Data mempelai, cerita (*Our Story*), jadwal acara, galeri, dan rekening hadiah
- `daftar-tamu.md` — Daftar 123 link undangan personal (`?to=Nama%20Tamu`)
- `assets/` — Foto prewedding dan ornamen SVG/PNG

## Deploy ke GitHub Pages

1. Buat repository baru di GitHub.
2. Hubungkan remote & push:
   ```bash
   git remote add origin https://github.com/<username>/<nama-repo>.git
   git push -u origin main
   ```
3. Aktifkan **Settings → Pages → Deploy from branch (`main` / `/ (root)`)**.
