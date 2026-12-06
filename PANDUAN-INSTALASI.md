# Panduan Instalasi SiKamling

Ikuti langkah-langkah ini berurutan. Waktu yang dibutuhkan sekitar 30–45 menit. Anda hanya butuh akun Gmail dan akun GitHub (gratis).

> **Coba dulu tanpa server:** buka `index.html` lewat GitHub Pages (Langkah C) dengan `GAS_URL` masih kosong. Aplikasi berjalan dalam **mode demo** dengan data contoh yang tersimpan di browser.
> Akun contoh: **admin / admin123** (Super Admin), **081200000001 / 12345** (Koordinator), **081200000112 / 12345** (Petugas), **081200000099 / 12345** (Warga).

---

## A. Backend: Google Sheets + Apps Script

Backend adalah "dapur" aplikasi. Google Sheets berfungsi sebagai buku catatan, dan Apps Script menjadi pelayan yang mengantar data ke aplikasi.

1. Buka [sheets.new](https://sheets.new) dan beri nama, misalnya **SiKamling Database**.
2. Klik menu **Ekstensi → Apps Script**.
3. Hapus semua isi `Kode.gs`, lalu tempel seluruh isi berkas **Kode.gs** dari paket ini. Simpan (ikon disket).
4. Klik ikon ⚙️ **Setelan project**. Centang **"Tampilkan file manifes appsscript.json"**. Kembali ke **Editor**, buka `appsscript.json`, lalu ganti isinya dengan berkas **appsscript.json** dari paket ini. Simpan.
5. Di bilah atas, pilih fungsi **setupAppEnvironment**, lalu klik **Jalankan**.
   - Akan muncul jendela izin: **Tinjau izin → pilih akun Anda → Lanjutan → Buka (tidak aman) → Izinkan**. Ini normal untuk skrip buatan sendiri.
6. Buka **Eksekusi** (ikon ☰ di kiri), klik baris eksekusi terbaru, lalu **catat password sementara Super Admin** yang tertulis di log.
   Nama masuknya: **admin**. Jangan bagikan password ini ke siapa pun.
7. Klik **Terapkan → Deployment baru → ⚙️ Jenis: Aplikasi web**.
   - Deskripsi: `SiKamling v1`
   - Jalankan sebagai: **Saya**
   - Yang memiliki akses: **Siapa saja**
   - Klik **Terapkan**, lalu **salin URL yang berakhiran `/exec`**.

✅ **Tanda berhasil:** URL `/exec?action=ping` yang dibuka di browser menampilkan tulisan `"SiKamling siap."`.

Langkah 5 juga membuat sheet, folder Google Drive `SiKamling_Media`, dan data contoh (6 regu, 24 petugas, jadwal, laporan, kas).

## B. Isi alamat backend di frontend

1. Buka berkas `js/config.js` dari ZIP.
2. Tempel URL `/exec` di antara tanda kutip:
   ```js
   GAS_URL: 'https://script.google.com/macros/s/XXXX/exec',
   ```
3. Simpan.

## C. Unggah frontend ke GitHub Pages

1. Ekstrak ZIP ke folder, misalnya `Dokumen/sikamling`. **Folder inilah yang menjadi repository.** Di dalamnya harus langsung ada `index.html`, folder `css`, `js`, dan `assets`.
2. Buat repository baru di GitHub, misalnya `sikamling`, dengan visibilitas **Public**.
3. Buka terminal **di dalam folder `sikamling` itu** (folder yang berisi `index.html`), lalu jalankan:
   ```bash
   git init
   git add .
   git commit -m "SiKamling v1"
   git branch -M main
   git remote add origin https://github.com/NAMA-ANDA/sikamling.git
   git push -u origin main
   ```
   Saat diminta password, tempelkan **Personal Access Token** GitHub, bukan password akun. Teks token memang tidak tampil saat diketik; itu normal.
4. Di GitHub, buka **Settings → Pages → Branch: main / (root) → Save**. Tunggu 1–2 menit.
5. Buka `https://NAMA-ANDA.github.io/sikamling/`.

✅ **Tanda berhasil:** splash biru muncul sebentar, lalu beranda menampilkan "Pos Kamling Pasar Baru" **tanpa** pita kuning "Mode demo".

## D. Langkah pertama setelah tayang

1. Masuk sebagai **admin** dengan password dari Langkah A.6. Anda akan diminta mengganti password.
2. Buka **Dasbor → Tampilan & Menu**. Ubah nama aplikasi, nama pos, istilah (Ketua Pasar/Ketua RT, Lapak/Rumah), logo, warna, dan fitur yang ingin di-on/off-kan.
3. Buka **Dasbor → QR & Status Pos**:
   - Cetak QR, lalu tempel di pos.
   - Berdiri di pos, lalu klik **"Simpan lokasi saya sekarang sebagai lokasi pos"**.
4. Kalau sudah siap dipakai sungguhan, hapus data contoh: di editor Apps Script, pilih **hapusDataContoh → Jalankan**. Data yang Anda isi sendiri tidak ikut terhapus.
5. Tambahkan regu dan anggota asli (**Dasbor → Anggota**, password awal 12345), lalu isi pola jadwal (**Dasbor → Regu & Pola**).
6. Bagikan link aplikasi ke petugas dan warga. Minta mereka menekan tombol **Install** di pojok kanan atas, atau lewat menu Chrome **⋮ → Instal aplikasi**.

## E. Fungsi pemeliharaan (jalankan dari editor Apps Script)

| Situasi | Jalankan fungsi | Hasil |
|---|---|---|
| Lupa password Super Admin | `resetPasswordSuperadmin` | Password baru tertulis di **Eksekusi → Log** |
| Ingin data contoh lagi (demo ke orang lain) | `resetDataContoh` | Data contoh dimuat ulang; data asli aman |
| Mau mulai bersih | `hapusDataContoh` | Semua baris contoh terhapus |
| Login terkunci (5× salah password) | `bukaKunciLogin` | Kunci dibuka, atau tunggu 10 menit |
| Lupa password petugas/warga | Dasbor → Anggota → pilih nama → **Reset password ke 12345** | — |

Semua fungsi di atas **sengaja tidak bisa dipanggil dari internet**. Hanya pemilik skrip yang bisa menjalankannya.

## F. Cara memperbarui

- **Mengubah Kode.gs:** tempel kode baru → Simpan → **Terapkan → Kelola deployment → ✏️ Edit → Versi: Versi baru → Terapkan**. URL `/exec` tetap sama. **Jangan** membuat deployment baru.
- **Mengubah frontend:** naikkan `VERSI` di `js/config.js`, lalu jalankan di folder `sikamling`:
  ```bash
  git add .
  git commit -m "update"
  git push
  ```

## G. Batasan yang perlu diketahui

- **Notifikasi gratis:** peringatan SOS dan kejadian muncul (dengan bunyi) hanya di HP yang **sedang membuka aplikasi**, sekitar 20 detik setelah dikirim. Saat aplikasi ditutup tidak ada notifikasi. Karena itu tombol "Kirim ke WA Koordinator" disediakan sebagai cadangan.
- **Video** maksimal 15 detik / 10 MB. Foto dikecilkan otomatis.
- **Kuota Google (akun Gmail biasa):** cukup untuk sekitar 20–30 petugas dan ±300 KK. Bila jauh lebih besar, perlu ditingkatkan.
- **Gambar contoh** (avatar & foto story) diambil dari pravatar.cc dan picsum.photos. Semuanya hilang setelah `hapusDataContoh`.
- **Gambar QR & ekspor Excel** memakai pustaka dari internet (jsDelivr). Bila offline, kode QR tetap tampil sebagai teks dan ekspor otomatis menjadi CSV.

## Masalah umum

| Gejala | Penyebab & solusi |
|---|---|
| Situs GitHub 404 | `index.html` tidak berada di akar repository. Pastikan `git init` dijalankan di folder yang langsung berisi `index.html`. |
| Splash "Gagal memuat data" | `GAS_URL` salah, bukan URL `/exec`, atau akses deployment bukan "Siapa saja". |
| Perubahan Kode.gs tidak berpengaruh | Belum membuat **Versi baru** pada deployment yang sama (Langkah F). |
| Absen ditolak "… m dari pos" | Lokasi pos salah simpan atau GPS HP kurang akurat. Simpan ulang lokasi pos, atau naikkan radius di Tampilan → Aturan absen. |
| Tombol Install tidak muncul | Buka di Chrome (bukan dari dalam WhatsApp). Di iPhone: Safari → Bagikan → Tambah ke Layar Utama. |
