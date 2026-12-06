# SiKamling — Sistem Informasi Pos Kamling

Aplikasi web yang bisa di-install di HP (PWA) untuk pos kamling di pasar, RT, atau kompleks. Fiturnya: siapa yang sedang piket, story ronda, absen QR + selfie + GPS, laporan kejadian, SOS, pengumuman, nomor darurat, pesan antarpetugas, inventaris, iuran per nama, kas, dan rekap PDF/Excel.

- **Frontend:** HTML/CSS/JS murni (folder ini), di-host di GitHub Pages.
- **Backend:** Google Apps Script + Google Sheets + Google Drive. Berkas `Kode.gs` diserahkan terpisah dan **tidak** ikut repository.
- **Mode demo:** bila `GAS_URL` di `js/config.js` kosong, aplikasi berjalan dengan data contoh di browser (`js/demo-backend.js` adalah salinan backend khusus demo).

Cara pasang lengkap ada di **PANDUAN-INSTALASI.md**.

```
index.html          ← halaman utama (wajib di akar)
sw.js               ← service worker (cache offline)
css/app.css         ← tampilan (token warna dari dasbor)
js/config.js        ← isi GAS_URL di sini
js/core.js          ← inti: API, cache, splash, PWA, SOS
js/pages.js         ← halaman warga & petugas
js/admin.js         ← dasbor koordinator & super admin
js/icons.js         ← ikon SVG
js/gas-shim.js, js/demo-backend.js ← khusus mode demo
assets/             ← ikon aplikasi
```
