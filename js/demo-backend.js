/* SALINAN OTOMATIS dari backend/Kode.gs — dipakai hanya untuk MODE DEMO (GAS_URL kosong). Jangan diedit di sini. */
/**
 * ==================================================================
 *  SiKamling — Sistem Informasi Pos Kamling
 *  Backend Google Apps Script sebagai REST API (JSON)
 * ------------------------------------------------------------------
 *  Cara pakai singkat (lengkapnya di PANDUAN-INSTALASI.md):
 *   1. Buat Google Sheet baru → Ekstensi → Apps Script → tempel berkas ini.
 *   2. Pilih fungsi setupAppEnvironment → Jalankan → izinkan akses.
 *      Buka "Eksekusi → Log" untuk melihat password awal Super Admin.
 *   3. Terapkan → Deployment baru → Aplikasi web →
 *      Jalankan sebagai: Saya · Akses: Siapa saja.
 *   4. Salin URL /exec ke js/config.js (GAS_URL) di frontend.
 *
 *  Fungsi khusus pemilik (jalankan dari editor, TIDAK bisa dipanggil dari internet):
 *   - setupAppEnvironment()      : buat sheet, folder, pengaturan, data contoh (aman diulang)
 *   - resetPasswordSuperadmin()  : buat password baru Super Admin → lihat di Log
 *   - resetDataContoh()          : hapus lalu isi ulang data contoh (data asli aman)
 *   - hapusDataContoh()          : hapus semua data contoh sebelum dipakai sungguhan
 *   - bukaKunciLogin()           : buka kunci login yang terkunci karena salah password
 * ==================================================================
 */

const APP_NAMA = 'SiKamling';
const PW_BAWAAN = '12345';
const SESI_HARI = 30;              // lama sesi tetap masuk
const CACHE_PUBLIK_DETIK = 45;     // cache data beranda di server
const MAKS_BERKAS_MB = 12;         // batas ukuran unggahan

const PERAN = { warga: 1, petugas: 2, koordinator: 3, superadmin: 4 };
const ZONA = { WIB: 7, WITA: 8, WIT: 9 };

// ───────────────────────── STRUKTUR SHEET ─────────────────────────
const SKEMA = {
  Pengaturan: ['kunci', 'nilai'],
  Users: ['id', 'nama', 'hp', 'password_hash', 'salt', 'peran', 'foto', 'alamat', 'rt_rw_blok', 'jabatan', 'status',
    'kelompok_id', 'kontak_darurat_nama', 'kontak_darurat_hp', 'wajib_ganti_pw', 'sesi_ver', 'dibuat', 'login_terakhir', 'is_demo'],
  Kelompok: ['id', 'nama', 'ketua_id', 'warna', 'catatan', 'is_demo'],
  PolaJadwal: ['id', 'hari', 'kelompok_id', 'shift', 'jam_mulai', 'jam_selesai', 'is_demo'],
  Jadwal: ['id', 'tanggal', 'kelompok_id', 'shift', 'jam_mulai', 'jam_selesai', 'catatan', 'is_demo'],
  Absensi: ['id', 'jadwal_id', 'user_id', 'masuk_waktu', 'masuk_foto', 'masuk_lat', 'masuk_lng', 'keluar_waktu', 'keluar_foto',
    'status', 'menit_terlambat', 'catatan', 'is_demo'],
  TukarJadwal: ['id', 'pemohon_id', 'jadwal_asal_id', 'pengganti_id', 'jadwal_tukar_id', 'alasan', 'status', 'diputus_oleh', 'waktu', 'is_demo'],
  Story: ['id', 'jadwal_id', 'kelompok_id', 'user_id', 'waktu', 'media_url', 'tipe', 'caption', 'lat', 'lng', 'tampil', 'is_demo'],
  Laporan: ['id', 'jenis', 'keterangan', 'media_url', 'media_tipe', 'lat', 'lng', 'lokasi_teks', 'waktu_kejadian', 'pelapor_id', 'status',
    'petugas_id', 'dibuat', 'diperbarui', 'is_demo'],
  LaporanLog: ['id', 'laporan_id', 'waktu', 'user_id', 'aksi', 'catatan', 'is_demo'],
  SOS: ['id', 'user_id', 'jenis', 'lat', 'lng', 'waktu', 'status', 'ditangani_oleh', 'waktu_tangani', 'catatan', 'is_demo'],
  Pengumuman: ['id', 'kategori', 'judul', 'isi', 'gambar', 'penting', 'tampil_mulai', 'tampil_sampai', 'penulis_id', 'dibuat', 'is_demo'],
  Pesan: ['id', 'ruang', 'user_id', 'isi', 'waktu', 'is_demo'],
  Darurat: ['id', 'nama', 'nomor', 'ikon', 'urutan', 'aktif', 'is_demo'],
  Inventaris: ['id', 'nama', 'kategori', 'jumlah', 'kondisi', 'foto', 'lokasi', 'catatan', 'is_demo'],
  Peminjaman: ['id', 'barang_id', 'peminjam_id', 'jumlah', 'waktu_pinjam', 'waktu_kembali', 'kondisi_kembali', 'catatan', 'is_demo'],
  Warga: ['id', 'nama_kk', 'no_rumah_lapak', 'rt_rw_blok', 'hp', 'iuran_bulanan', 'status', 'is_demo'],
  Iuran: ['id', 'warga_id', 'periode', 'jumlah', 'tgl_bayar', 'dicatat_oleh', 'kas_id', 'is_demo'],
  Kas: ['id', 'tanggal', 'tipe', 'kategori', 'jumlah', 'keterangan', 'bukti_url', 'dicatat_oleh', 'dibuat', 'is_demo'],
  Berhalangan: ['id', 'jadwal_id', 'user_id', 'opsi', 'perwakilan_nama', 'perwakilan_hp', 'imbalan', 'konsumsi', 'alasan', 'status', 'joki_id',
    'kas_id', 'diputus_oleh', 'dibuat', 'diperbarui', 'is_demo'],
  Log: ['waktu', 'user_id', 'aksi', 'detail']
};

// ───────────────────────── PENGATURAN BAWAAN ─────────────────────────
// Frontend memakai nilai dari server; bawaan ini adalah satu-satunya sumber kebenaran.
const FITUR_BAWAAN = {
  jadwal: true, absen: true, story: true, lapor: true, sos: true, info: true, darurat: true, pesan: true,
  inventaris: true, iuran: true, kas: true, rekap: true, tukar: true, daftar_warga: true,
  kas_publik: true, laporan_publik: true, piket_publik: true, berhalangan: true, joki_publik: true
};
const MENU_BAWAAN = [
  { id: 'jadwal', label: 'Jadwal', ikon: 'calendar', aktif: true },
  { id: 'absen', label: 'Absen', ikon: 'qr', aktif: true },
  { id: 'lapor', label: 'Lapor', ikon: 'report', aktif: true },
  { id: 'sos', label: 'SOS', ikon: 'sos', aktif: true },
  { id: 'info', label: 'Info', ikon: 'campaign', aktif: true },
  { id: 'darurat', label: 'Darurat', ikon: 'call', aktif: true },
  { id: 'kas', label: 'Kas', ikon: 'wallet', aktif: true },
  { id: 'story', label: 'Story', ikon: 'camera', aktif: true },
  { id: 'piket', label: 'Piket', ikon: 'police', aktif: true },
  { id: 'laporan', label: 'Kejadian', ikon: 'list', aktif: true },
  { id: 'pesan', label: 'Pesan', ikon: 'chat', aktif: true },
  { id: 'inventaris', label: 'Inventaris', ikon: 'inventory', aktif: true },
  { id: 'joki', label: 'Joki Ronda', ikon: 'swap', aktif: true }
];
const PENGATURAN_BAWAAN = {
  nama_app: 'SiKamling',
  nama_pos: 'Pos Kamling Pasar Oyehe',
  wilayah: 'Pasar Oyehe, Nabire',
  tagline: 'Situasi wilayah terpantau aman',
  istilah_ketua: 'Ketua Pasar',
  istilah_unit: 'Lapak',
  istilah_kelompok: 'Regu',
  zona: 'WIT',
  logo_url: '',
  warna_primer: '#001835',
  warna_aksen: '#C2410C',
  fitur: JSON.stringify(FITUR_BAWAAN),
  menu_items: JSON.stringify(MENU_BAWAAN),
  nav_items: JSON.stringify(['beranda', 'jadwal', 'sos', 'info', 'akun']),
  toleransi_menit: '15',
  radius_m: '200',
  wajib_gps: '1',
  pos_lat: '-3.358712',
  pos_lng: '135.502266',
  kode_qr: '',
  status_manual: '',
  status_alasan: '',
  wajib_ganti_pw: '1',
  verifikasi_warga: '1',
  jenis_laporan: JSON.stringify(['Laporan Cepat', 'Orang Mencurigakan', 'Pencurian/Kehilangan', 'Kebakaran', 'Keributan', 'Kecelakaan', 'Gangguan Lainnya']),
  jenis_sos: JSON.stringify(['Kejahatan', 'Kebakaran', 'Medis', 'Kecelakaan', 'Lainnya']),
  hp_koordinator: '',
  wa_grup: '',
  iuran_default: '20000',
  cache_segar_detik: '120',
  jam_mulai: '22:00',
  jam_selesai: '05:00',
  denda_ronda: '100000',
  contoh_konsumsi: 'Gorengan, kopi atau teh, air mineral'
};
const KUNCI_RAHASIA = ['kode_qr']; // tidak dikirim ke publik

// ───────────────────────── IZIN AKSI ─────────────────────────
// angka = peran minimal (1 warga, 2 petugas, 3 koordinator, 4 superadmin)
const IZIN = {
  me: 1, gantiPassword: 1, denyut: 1, kirimLaporan: 1, kirimSos: 1, laporanSaya: 1, profilSimpan: 1, riwayatSaya: 1,
  absenMasuk: 2, absenKeluar: 2, unggahStory: 2, pesanList: 2, pesanKirim: 2, tukarAjukan: 2, tukarJawab: 2,
  updateLaporan: 2, sosUpdate: 2, inventarisList: 2, pinjamBarang: 2, kembalikanBarang: 2, daftarPetugas: 2,
  adminData: 3, simpan: 3, hapus: 3, jadwalBuat: 3, absenStatus: 3, tukarPutus: 3, storyTampil: 3, iuranSet: 3,
  rekap: 3, resetPwUser: 3, qrPerbarui: 3, posLokasi: 3, statusPos: 3,
  berhalanganAjukan: 2, berhalanganBatal: 2, jokiAmbil: 2, berhalanganPutus: 3, imporAnggota: 3, jamRonda: 3,
  pengaturanSimpan: 4
};
// Aksi yang tetap boleh walau pengguna wajib ganti password dulu (SOS selalu boleh demi keselamatan)
const AKSI_SAAT_WAJIB_GANTI = ['me', 'gantiPassword', 'denyut', 'kirimSos', 'sosUpdate'];

// Tabel yang bisa disimpan/hapus lewat aksi umum "simpan"/"hapus" (Koordinator ke atas)
const TABEL = {
  Users: ['nama', 'hp', 'peran', 'foto', 'alamat', 'rt_rw_blok', 'jabatan', 'status', 'kelompok_id', 'kontak_darurat_nama', 'kontak_darurat_hp'],
  Kelompok: ['nama', 'ketua_id', 'warna', 'catatan'],
  PolaJadwal: ['hari', 'kelompok_id', 'shift', 'jam_mulai', 'jam_selesai'],
  Jadwal: ['tanggal', 'kelompok_id', 'shift', 'jam_mulai', 'jam_selesai', 'catatan'],
  Pengumuman: ['kategori', 'judul', 'isi', 'gambar', 'penting', 'tampil_mulai', 'tampil_sampai'],
  Darurat: ['nama', 'nomor', 'ikon', 'urutan', 'aktif'],
  Inventaris: ['nama', 'kategori', 'jumlah', 'kondisi', 'foto', 'lokasi', 'catatan'],
  Warga: ['nama_kk', 'no_rumah_lapak', 'rt_rw_blok', 'hp', 'iuran_bulanan', 'status'],
  Kas: ['tanggal', 'tipe', 'kategori', 'jumlah', 'keterangan', 'bukti_url']
};
const WAJIB = {
  Users: ['nama', 'peran'], Kelompok: ['nama'], PolaJadwal: ['hari', 'kelompok_id', 'jam_mulai', 'jam_selesai'],
  Jadwal: ['tanggal', 'kelompok_id', 'jam_mulai', 'jam_selesai'], Pengumuman: ['judul'], Darurat: ['nama', 'nomor'],
  Inventaris: ['nama'], Warga: ['nama_kk'], Kas: ['tanggal', 'tipe', 'jumlah']
};
const FOLDER_MEDIA = { Users: 'Anggota', Pengumuman: 'Info', Inventaris: 'Inventaris', Kas: 'BuktiKas', Pengaturan: 'Logo' };

// ───────────────────────── PINTU MASUK ─────────────────────────

/** GET hanya untuk data publik. Token tidak pernah lewat URL. */
function doGet(e) {
  try {
    const aksi = (e && e.parameter && e.parameter.action) || 'ping';
    if (aksi === 'ping') return jsonOut_({ success: true, message: APP_NAMA + ' siap.', waktu: new Date().toISOString() });
    if (aksi === 'public') return jsonOut_({ success: true, data: publik_() });
    return jsonOut_({ success: false, message: 'Aksi tidak dikenal.' });
  } catch (err) {
    Logger.log('doGet: ' + (err && err.stack || err));
    return jsonOut_({ success: false, message: 'Terjadi kesalahan server. Coba lagi sebentar.' });
  }
}

/** POST = semua aksi lain. Body JSON dikirim sebagai text/plain (tanpa preflight CORS). */
function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    return jsonOut_(proses_(body));
  } catch (err) {
    Logger.log('doPost: ' + (err && err.stack || err));
    return jsonOut_({ success: false, message: pesanGalat_(err) });
  }
}

function proses_(body) {
  const aksi = String(body.action || '');
  if (aksi === 'public') return { success: true, data: publik_() };
  if (aksi === 'login') return login_(body);
  if (aksi === 'daftar') return daftar_(body);

  const sesi = cekToken_(body.token);
  if (!sesi) return { success: false, code: 'SESI_HABIS', message: 'Sesi berakhir. Silakan masuk lagi.' };
  if (aksi === 'logout') return { success: true };
  if (!IZIN[aksi]) return { success: false, message: 'Aksi tidak dikenal.' };
  if (level_(sesi.peran) < IZIN[aksi]) return { success: false, code: 'DILARANG', message: 'Anda tidak punya izin untuk aksi ini.' };
  if (perluGantiPw_(sesi) && AKSI_SAAT_WAJIB_GANTI.indexOf(aksi) === -1) {
    return { success: false, code: 'GANTI_PW', message: 'Ganti password bawaan dulu sebelum melanjutkan.' };
  }
  const d = body.data || {};
  const tulis = ['me', 'denyut', 'laporanSaya', 'riwayatSaya', 'pesanList', 'adminData', 'rekap', 'daftarPetugas', 'inventarisList'].indexOf(aksi) === -1;
  if (!tulis) return jalankan_(aksi, d, sesi);
  return denganKunci_(function () {
    const h = jalankan_(aksi, d, sesi);
    if (h && h.success) naikVersi_();
    return h;
  });
}

function jalankan_(aksi, d, s) {
  switch (aksi) {
    case 'me': return { success: true, data: { user: userAman_(s), wajibGanti: perluGantiPw_(s) } };
    case 'gantiPassword': return gantiPassword_(d, s);
    case 'denyut': return denyut_(d, s);
    case 'kirimLaporan': return kirimLaporan_(d, s);
    case 'kirimSos': return kirimSos_(d, s);
    case 'laporanSaya': return laporanSaya_(s);
    case 'profilSimpan': return profilSimpan_(d, s);
    case 'riwayatSaya': return riwayatSaya_(s);
    case 'absenMasuk': return absenMasuk_(d, s);
    case 'absenKeluar': return absenKeluar_(d, s);
    case 'unggahStory': return unggahStory_(d, s);
    case 'pesanList': return pesanList_(d, s);
    case 'pesanKirim': return pesanKirim_(d, s);
    case 'tukarAjukan': return tukarAjukan_(d, s);
    case 'tukarJawab': return tukarJawab_(d, s);
    case 'updateLaporan': return updateLaporan_(d, s);
    case 'sosUpdate': return sosUpdate_(d, s);
    case 'inventarisList': return inventarisList_(s);
    case 'pinjamBarang': return pinjamBarang_(d, s);
    case 'kembalikanBarang': return kembalikanBarang_(d, s);
    case 'daftarPetugas': return { success: true, data: baca_('Users').filter(function (u) { return level_(u.peran) >= 2 && u.status === 'Aktif'; }).map(userPublik_) };
    case 'adminData': return adminData_(s);
    case 'simpan': return simpanUmum_(d, s);
    case 'hapus': return hapusUmum_(d, s);
    case 'jadwalBuat': return jadwalBuat_(d, s);
    case 'absenStatus': return absenStatus_(d, s);
    case 'tukarPutus': return tukarPutus_(d, s);
    case 'storyTampil': return storyTampil_(d, s);
    case 'iuranSet': return iuranSet_(d, s);
    case 'rekap': return rekap_(d, s);
    case 'resetPwUser': return resetPwUser_(d, s);
    case 'qrPerbarui': return qrPerbarui_(s);
    case 'posLokasi': return posLokasi_(d, s);
    case 'statusPos': return statusPos_(d, s);
    case 'pengaturanSimpan': return pengaturanSimpan_(d, s);
    case 'berhalanganAjukan': return berhalanganAjukan_(d, s);
    case 'berhalanganBatal': return berhalanganBatal_(d, s);
    case 'jokiAmbil': return jokiAmbil_(d, s);
    case 'berhalanganPutus': return berhalanganPutus_(d, s);
    case 'imporAnggota': return imporAnggota_(d, s);
    case 'jamRonda': return jamRonda_(d, s);
  }
  return { success: false, message: 'Aksi tidak dikenal.' };
}

function jsonOut_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/** Galat yang sengaja dilempar (Galat_) boleh diteruskan ke pengguna; sisanya disamarkan. */
function Galat_(pesan) { const e = new Error(pesan); e.ramah = true; return e; }
function pesanGalat_(err) { return err && err.ramah ? err.message : 'Terjadi kesalahan server. Coba lagi sebentar.'; }

function denganKunci_(fn) {
  const kunci = LockService.getScriptLock();
  if (!kunci.tryLock(20000)) return { success: false, message: 'Server sedang sibuk. Coba lagi sebentar.' };
  try {
    return fn();
  } catch (err) {
    Logger.log('aksi: ' + (err && err.stack || err));
    return { success: false, message: pesanGalat_(err) };
  } finally {
    kunci.releaseLock();
  }
}

// ───────────────────────── SPREADSHEET (baca massal + memo per permintaan) ─────────────────────────
var _MEMO = {};
var _SS = null;

function ss_() {
  if (_SS) return _SS;
  const id = prop_('SPREADSHEET_ID');
  if (id) { try { _SS = SpreadsheetApp.openById(id); return _SS; } catch (e) { /* spreadsheet terhapus: cari/buat lagi */ } }
  // Skrip yang dibuat dari Google Sheet (Ekstensi → Apps Script) punya spreadsheet aktif
  _SS = SpreadsheetApp.getActiveSpreadsheet();
  // Skrip berdiri sendiri (dibuat dari script.google.com): buat spreadsheet database otomatis
  if (!_SS) _SS = SpreadsheetApp.create('SiKamling Database');
  setProp_('SPREADSHEET_ID', _SS.getId());
  return _SS;
}

function sh_(nama) {
  const ss = ss_();
  let sh = ss.getSheetByName(nama);
  const kolom = SKEMA[nama];
  if (!sh) {
    sh = ss.insertSheet(nama);
    sh.getRange(1, 1, 1, kolom.length).setValues([kolom]).setFontWeight('bold');
    sh.setFrozenRows(1);
    // Format teks agar nomor HP "0812…" & tanggal tidak diubah otomatis oleh Sheets
    sh.getRange(1, 1, sh.getMaxRows(), kolom.length).setNumberFormat('@');
  } else {
    // Tambah kolom baru bila skema bertambah (aman untuk versi lama)
    const ada = sh.getRange(1, 1, 1, Math.max(sh.getLastColumn(), 1)).getValues()[0];
    kolom.forEach(function (k) {
      if (ada.indexOf(k) === -1) {
        const c = sh.getLastColumn() + 1;
        sh.getRange(1, c).setValue(k).setFontWeight('bold');
        sh.getRange(1, c, sh.getMaxRows(), 1).setNumberFormat('@');
        ada.push(k);
      }
    });
  }
  return sh;
}

function header_(nama) {
  const sh = sh_(nama);
  return sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String);
}

/** Baca seluruh sheet sebagai array objek (sekali per permintaan). */
function baca_(nama) {
  if (_MEMO[nama]) return _MEMO[nama];
  const sh = sh_(nama);
  const n = sh.getLastRow();
  const h = header_(nama);
  let hasil = [];
  if (n > 1) {
    const nilai = sh.getRange(2, 1, n - 1, h.length).getValues();
    hasil = nilai.map(function (r, i) {
      const o = { _r: i + 2 };
      h.forEach(function (k, j) { o[k] = norm_(r[j]); });
      return o;
    }).filter(function (o) { return o.id !== '' || nama === 'Log' || nama === 'Pengaturan'; });
  }
  _MEMO[nama] = hasil;
  return hasil;
}

function norm_(v) {
  if (v instanceof Date) return v.toISOString();
  if (v === null || v === undefined) return '';
  return typeof v === 'number' ? String(v) : String(v);
}

function tambah_(nama, obj) {
  delete _MEMO.__bh;
  const sh = sh_(nama);
  const h = header_(nama);
  const baris = h.map(function (k) { return obj[k] === undefined || obj[k] === null ? '' : String(obj[k]); });
  sh.getRange(sh.getLastRow() + 1, 1, 1, h.length).setValues([baris]);
  delete _MEMO[nama];
  return obj;
}

function tambahBanyak_(nama, list) {
  if (!list.length) return;
  const sh = sh_(nama);
  const h = header_(nama);
  const rows = list.map(function (obj) { return h.map(function (k) { return obj[k] === undefined || obj[k] === null ? '' : String(obj[k]); }); });
  sh.getRange(sh.getLastRow() + 1, 1, rows.length, h.length).setValues(rows);
  delete _MEMO[nama];
}

function cari_(nama, id) {
  const l = baca_(nama);
  for (let i = 0; i < l.length; i++) if (l[i].id === String(id)) return l[i];
  return null;
}

function ubah_(nama, id, patch) {
  delete _MEMO.__bh;
  const row = cari_(nama, id);
  if (!row) throw Galat_('Data tidak ditemukan. Muat ulang halaman.');
  const sh = sh_(nama);
  const h = header_(nama);
  Object.keys(patch).forEach(function (k) { if (h.indexOf(k) !== -1) row[k] = patch[k] === null || patch[k] === undefined ? '' : String(patch[k]); });
  sh.getRange(row._r, 1, 1, h.length).setValues([h.map(function (k) { return row[k] === undefined ? '' : row[k]; })]);
  delete _MEMO[nama];
  return row;
}

function hapusBaris_(nama, id) {
  delete _MEMO.__bh;
  const row = cari_(nama, id);
  if (!row) return false;
  sh_(nama).deleteRow(row._r);
  delete _MEMO[nama];
  return true;
}

/** Hapus banyak baris yang cocok dengan syarat (dari bawah ke atas agar nomor baris tetap benar). */
function hapusJika_(nama, syarat) {
  const sh = sh_(nama);
  const rows = baca_(nama).filter(syarat).map(function (r) { return r._r; }).sort(function (a, b) { return b - a; });
  rows.forEach(function (r) { sh.deleteRow(r); });
  delete _MEMO[nama];
  return rows.length;
}

function catatLog_(s, aksi, detail) {
  try {
    tambah_('Log', { waktu: new Date().toISOString(), user_id: s ? s.id : '', aksi: aksi, detail: String(detail || '').slice(0, 300) });
  } catch (e) { /* log tidak boleh menggagalkan aksi utama */ }
}

// ───────────────────────── PENGATURAN & VERSI ─────────────────────────
function prop_(k) { return PropertiesService.getScriptProperties().getProperty(k); }
function setProp_(k, v) { PropertiesService.getScriptProperties().setProperty(k, String(v)); }

function pengaturan_() {
  if (_MEMO.__set) return _MEMO.__set;
  const s = {};
  Object.keys(PENGATURAN_BAWAAN).forEach(function (k) { s[k] = PENGATURAN_BAWAAN[k]; });
  baca_('Pengaturan').forEach(function (r) { if (r.kunci) s[r.kunci] = r.nilai; });
  _MEMO.__set = s;
  return s;
}

function setPengaturan_(obj) {
  const sh = sh_('Pengaturan');
  const ada = baca_('Pengaturan');
  const peta = {};
  ada.forEach(function (r) { peta[r.kunci] = r._r; });
  const baru = [];
  Object.keys(obj).forEach(function (k) {
    const v = String(obj[k] === null || obj[k] === undefined ? '' : obj[k]);
    if (peta[k]) sh.getRange(peta[k], 2).setValue(v);
    else baru.push([k, v]);
  });
  if (baru.length) sh.getRange(sh.getLastRow() + 1, 1, baru.length, 2).setValues(baru);
  delete _MEMO.Pengaturan; delete _MEMO.__set;
}

function fitur_() {
  const f = jsonAman_(pengaturan_().fitur, {});
  const hasil = {};
  Object.keys(FITUR_BAWAAN).forEach(function (k) { hasil[k] = f[k] === undefined ? FITUR_BAWAAN[k] : !!f[k]; });
  return hasil;
}
function pastikanFitur_(k) { if (!fitur_()[k]) throw Galat_('Fitur ini sedang dimatikan oleh admin.'); }

function naikVersi_() {
  const v = Number(prop_('VERSI_DATA') || 0) + 1;
  setProp_('VERSI_DATA', v);
  return v;
}
function versi_() { return Number(prop_('VERSI_DATA') || 0); }

function jsonAman_(t, cadangan) { try { return t ? JSON.parse(t) : cadangan; } catch (e) { return cadangan; } }

// ───────────────────────── WAKTU (berbasis zona wilayah) ─────────────────────────
function offsetJam_() { return ZONA[pengaturan_().zona] || 9; }
/** Tanggal lokal "YYYY-MM-DD" untuk epoch ms. */
function tglLokal_(ms) {
  const d = new Date(ms + offsetJam_() * 3600000);
  return d.getUTCFullYear() + '-' + dua_(d.getUTCMonth() + 1) + '-' + dua_(d.getUTCDate());
}
function jamLokal_(ms) {
  const d = new Date(ms + offsetJam_() * 3600000);
  return dua_(d.getUTCHours()) + ':' + dua_(d.getUTCMinutes());
}
function dua_(n) { return (n < 10 ? '0' : '') + n; }
/** Epoch ms dari tanggal + jam lokal. */
function epoch_(tgl, jam) {
  const t = String(tgl).split('-').map(Number);
  const j = String(jam || '00:00').split(':').map(Number);
  return Date.UTC(t[0], t[1] - 1, t[2], j[0] || 0, j[1] || 0) - offsetJam_() * 3600000;
}
function tambahHari_(tgl, n) { return tglLokal_(epoch_(tgl, '12:00') + n * 86400000); }
function hariKe_(tgl) { return new Date(epoch_(tgl, '12:00') + offsetJam_() * 3600000).getUTCDay(); } // 0=Minggu
const NAMA_HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

/** Rentang waktu shift; shift yang melewati tengah malam selesai keesokan harinya. */
function rentang_(j) {
  const mulai = epoch_(j.tanggal, j.jam_mulai);
  let selesai = epoch_(j.tanggal, j.jam_selesai);
  if (selesai <= mulai) selesai += 86400000;
  return { mulai: mulai, selesai: selesai };
}

// ───────────────────────── ID, HASH, TOKEN ─────────────────────────
function id_(awal) { return (awal || '') + Date.now().toString(36).slice(-5) + Utilities.getUuid().replace(/-/g, '').slice(0, 6); }
function hex_(bytes) { return bytes.map(function (b) { const h = (b < 0 ? b + 256 : b).toString(16); return h.length === 1 ? '0' + h : h; }).join(''); }
function hmac_(teks, kunci) { return hex_(Utilities.computeHmacSha256Signature(teks, kunci)); }

function hashPw_(pw, salt) {
  let h = String(pw);
  for (let i = 0; i < 300; i++) h = hmac_(h + ':' + i, salt);
  return h;
}

function rahasiaSesi_() {
  let r = prop_('SESI_RAHASIA');
  if (!r) { r = Utilities.getUuid() + Utilities.getUuid(); setProp_('SESI_RAHASIA', r); }
  return r;
}

function b64url_(t) { return Utilities.base64EncodeWebSafe(t, Utilities.Charset.UTF_8).replace(/=+$/, ''); }
function dariB64url_(t) {
  let s = String(t); while (s.length % 4) s += '=';
  return Utilities.newBlob(Utilities.base64DecodeWebSafe(s)).getDataAsString();
}

function buatToken_(u) {
  const isi = b64url_(JSON.stringify({ u: u.id, v: Number(u.sesi_ver || 0), e: Date.now() + SESI_HARI * 86400000 }));
  return isi + '.' + hmac_(isi, rahasiaSesi_()).slice(0, 40);
}

/** Token ditandatangani (HMAC) → tahan lama tanpa disimpan di cache. Dibatalkan saat sesi_ver naik. */
function cekToken_(token) {
  if (!token || typeof token !== 'string' || token.indexOf('.') < 0) return null;
  const p = token.split('.');
  if (hmac_(p[0], rahasiaSesi_()).slice(0, 40) !== p[1]) return null;
  let isi;
  try { isi = JSON.parse(dariB64url_(p[0])); } catch (e) { return null; }
  if (!isi || isi.e < Date.now()) return null;
  const u = cari_('Users', isi.u);
  if (!u || u.status !== 'Aktif' || Number(u.sesi_ver || 0) !== Number(isi.v)) return null;
  return u;
}

function level_(peran) { return PERAN[peran] || 0; }
function perluGantiPw_(u) { return u.wajib_ganti_pw === '1' && pengaturan_().wajib_ganti_pw === '1'; }

function namaKunci_(n) { return String(n || '').toLowerCase().replace(/[^a-z0-9]/g, ''); }

function normHp_(hp) {
  let h = String(hp || '').replace(/[^0-9]/g, '');
  if (h.indexOf('62') === 0) h = '0' + h.slice(2);
  else if (h && h.charAt(0) === '8') h = '0' + h;
  return h;
}

function userAman_(u) {
  return {
    id: u.id, nama: u.nama, hp: u.hp, peran: u.peran, foto: u.foto, alamat: u.alamat, rt_rw_blok: u.rt_rw_blok,
    jabatan: u.jabatan, status: u.status, kelompok_id: u.kelompok_id, kontak_darurat_nama: u.kontak_darurat_nama,
    kontak_darurat_hp: u.kontak_darurat_hp
  };
}
function userPublik_(u) { return { id: u.id, nama: u.nama, foto: u.foto, peran: u.peran, jabatan: u.jabatan, kelompok_id: u.kelompok_id }; }
function namaUser_(id) { const u = cari_('Users', id); return u ? u.nama : '-'; }

// ───────────────────────── LOGIN, DAFTAR, PASSWORD ─────────────────────────
function login_(b) {
  const idMasuk = String(b.id || '').trim();
  const pw = String(b.password || '');
  if (!idMasuk || !pw) return { success: false, message: 'Isi nama/nomor HP dan password.' };
  const cache = CacheService.getScriptCache();
  const kunciLk = 'lk_' + hmac_(idMasuk.toLowerCase(), 'lk').slice(0, 20);
  const gagal = Number(cache.get(kunciLk) || 0);
  if (gagal >= 5) return { success: false, message: 'Terlalu banyak percobaan salah. Coba lagi 10 menit lagi.' };

  const hp = normHp_(idMasuk);
  const users = baca_('Users');
  // Bisa masuk dengan: kode anggota (mis. A06), nomor HP, atau nama (spasi/tanda baca/huruf besar diabaikan)
  let cocok = users.filter(function (u) { return String(u.id).toLowerCase() === idMasuk.toLowerCase(); });
  if (!cocok.length) cocok = users.filter(function (u) { return hp.length >= 8 && normHp_(u.hp) === hp; });
  if (!cocok.length) cocok = users.filter(function (u) { return namaKunci_(u.nama) === namaKunci_(idMasuk); });
  if (cocok.length > 1) return { success: false, message: 'Ada lebih dari satu akun dengan nama itu. Masuk memakai kode anggota (mis. A06) atau nomor HP.' };
  const u = cocok[0];
  const hashUji = hashPw_(pw, u ? u.salt : 'garam-palsu'); // tetap dihitung agar waktu respons tidak membocorkan akun
  if (!u || hashUji !== u.password_hash) {
    cache.put(kunciLk, String(gagal + 1), 600);
    return { success: false, message: 'Nama/nomor HP atau password salah.' };
  }
  if (u.status === 'Menunggu') return { success: false, message: 'Akun Anda masih menunggu verifikasi koordinator.' };
  if (u.status !== 'Aktif') return { success: false, message: 'Akun Anda nonaktif. Hubungi koordinator.' };
  cache.remove(kunciLk);
  denganKunci_(function () { ubah_('Users', u.id, { login_terakhir: new Date().toISOString() }); return { success: true }; });
  return { success: true, data: { token: buatToken_(u), user: userAman_(u), wajibGanti: perluGantiPw_(u) } };
}

function daftar_(b) {
  if (!fitur_().daftar_warga) return { success: false, message: 'Pendaftaran warga sedang ditutup.' };
  const nama = String(b.nama || '').trim();
  const hp = normHp_(b.hp);
  const pw = String(b.password || '');
  if (nama.length < 3) return { success: false, message: 'Nama minimal 3 huruf.' };
  if (hp.length < 9) return { success: false, message: 'Nomor HP tidak valid.' };
  if (pw.length < 5) return { success: false, message: 'Password minimal 5 karakter.' };
  return denganKunci_(function () {
    if (baca_('Users').some(function (u) { return normHp_(u.hp) === hp; })) throw Galat_('Nomor HP sudah terdaftar. Silakan masuk.');
    const verif = pengaturan_().verifikasi_warga === '1';
    const salt = Utilities.getUuid();
    tambah_('Users', {
      id: id_('u'), nama: nama.slice(0, 60), hp: hp, password_hash: hashPw_(pw, salt), salt: salt, peran: 'warga',
      alamat: String(b.alamat || '').slice(0, 120), rt_rw_blok: String(b.rt_rw_blok || '').slice(0, 40),
      status: verif ? 'Menunggu' : 'Aktif', wajib_ganti_pw: '0', sesi_ver: '0', dibuat: new Date().toISOString()
    });
    naikVersi_();
    return {
      success: true, data: { menunggu: verif },
      message: verif ? 'Pendaftaran terkirim. Tunggu verifikasi koordinator, lalu masuk.' : 'Pendaftaran berhasil. Silakan masuk.'
    };
  });
}

function gantiPassword_(d, s) {
  const lama = String(d.lama || ''), baru = String(d.baru || '');
  if (hashPw_(lama, s.salt) !== s.password_hash) return { success: false, message: 'Password lama salah.' };
  if (baru.length < 5) return { success: false, message: 'Password baru minimal 5 karakter.' };
  if (baru === PW_BAWAAN) return { success: false, message: 'Jangan memakai password bawaan 12345.' };
  const salt = Utilities.getUuid();
  const u = ubah_('Users', s.id, { password_hash: hashPw_(baru, salt), salt: salt, wajib_ganti_pw: '0', sesi_ver: Number(s.sesi_ver || 0) + 1 });
  catatLog_(s, 'gantiPassword', '');
  return { success: true, data: { token: buatToken_(u), user: userAman_(u) }, message: 'Password berhasil diganti.' };
}

function resetPwUser_(d, s) {
  const u = cari_('Users', d.id);
  if (!u) throw Galat_('Pengguna tidak ditemukan.');
  if (u.id === s.id) throw Galat_('Untuk akun sendiri, pakai menu Ganti Password.');
  if (level_(u.peran) >= level_(s.peran)) throw Galat_('Anda tidak boleh mereset password peran ini.');
  const salt = Utilities.getUuid();
  ubah_('Users', u.id, { password_hash: hashPw_(PW_BAWAAN, salt), salt: salt, wajib_ganti_pw: '1', sesi_ver: Number(u.sesi_ver || 0) + 1 });
  catatLog_(s, 'resetPwUser', u.nama);
  return { success: true, message: 'Password ' + u.nama + ' kembali ke 12345.' };
}

function profilSimpan_(d, s) {
  const patch = {};
  ['alamat', 'rt_rw_blok', 'kontak_darurat_nama', 'kontak_darurat_hp'].forEach(function (k) {
    if (d[k] !== undefined) patch[k] = String(d[k]).slice(0, 120);
  });
  if (d.nama !== undefined) {
    const n = String(d.nama).trim();
    if (n.length < 3) throw Galat_('Nama minimal 3 huruf.');
    patch.nama = n.slice(0, 60);
  }
  if (d.hp !== undefined) {
    const hp = normHp_(d.hp);
    if (hp && baca_('Users').some(function (u) { return u.id !== s.id && normHp_(u.hp) === hp; })) throw Galat_('Nomor HP dipakai akun lain.');
    patch.hp = hp;
  }
  if (d.media) patch.foto = simpanMedia_(d.media, 'Anggota').url;
  const u = ubah_('Users', s.id, patch);
  return { success: true, data: userAman_(u), message: 'Profil tersimpan.' };
}

// ───────────────────────── JADWAL & PIKET ─────────────────────────
/** Daftar anggota yang bertugas di satu jadwal (memperhitungkan tukar jadwal yang disetujui). */
function roster_(j) {
  const ids = baca_('Users').filter(function (u) {
    return u.kelompok_id === j.kelompok_id && u.status === 'Aktif' && level_(u.peran) >= 2;
  }).map(function (u) { return u.id; });
  baca_('TukarJadwal').forEach(function (t) {
    if (t.status !== 'Disetujui') return;
    if (t.jadwal_asal_id === j.id) { hapusDari_(ids, t.pemohon_id); tambahKe_(ids, t.pengganti_id); }
    if (t.jadwal_tukar_id && t.jadwal_tukar_id === j.id) { hapusDari_(ids, t.pengganti_id); tambahKe_(ids, t.pemohon_id); }
  });
  // Joki yang sudah mengambil alih menggantikan anggota yang berhalangan
  baca_('Berhalangan').forEach(function (b) {
    if (b.jadwal_id === j.id && b.opsi === 'Joki' && b.status === 'Diambil' && b.joki_id) { hapusDari_(ids, b.user_id); tambahKe_(ids, b.joki_id); }
  });
  return ids;
}
function hapusDari_(a, v) { const i = a.indexOf(v); if (i >= 0) a.splice(i, 1); }
function tambahKe_(a, v) { if (v && a.indexOf(v) < 0) a.push(v); }

/** Buat jadwal otomatis dari pola mingguan (dipanggil saat jadwal belum ada). */
function buatDariPola_(dari, sampai, tandaDemo) {
  const pola = baca_('PolaJadwal');
  if (!pola.length) return 0;
  const ada = {};
  baca_('Jadwal').forEach(function (j) { ada[j.tanggal + '|' + j.kelompok_id + '|' + j.shift] = 1; });
  const baru = [];
  let t = dari, aman = 0;
  while (t <= sampai && aman++ < 70) {
    const hari = NAMA_HARI[hariKe_(t)];
    pola.forEach(function (p) {
      if (String(p.hari) !== hari) return;
      const k = t + '|' + p.kelompok_id + '|' + p.shift;
      if (ada[k]) return;
      ada[k] = 1;
      baru.push({ id: id_('j'), tanggal: t, kelompok_id: p.kelompok_id, shift: p.shift, jam_mulai: p.jam_mulai, jam_selesai: p.jam_selesai, catatan: '', is_demo: tandaDemo ? '1' : p.is_demo });
    });
    t = tambahHari_(t, 1);
  }
  tambahBanyak_('Jadwal', baru);
  return baru.length;
}

function jadwalBuat_(d) {
  const dari = String(d.dari || ''), sampai = String(d.sampai || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dari) || !/^\d{4}-\d{2}-\d{2}$/.test(sampai) || sampai < dari) throw Galat_('Rentang tanggal tidak valid.');
  if (epoch_(sampai, '00:00') - epoch_(dari, '00:00') > 62 * 86400000) throw Galat_('Maksimal 62 hari sekali buat.');
  const n = buatDariPola_(dari, sampai);
  return { success: true, data: { jumlah: n }, message: n ? n + ' jadwal dibuat dari pola mingguan.' : 'Semua jadwal pada rentang itu sudah ada.' };
}

/** Pastikan jadwal 14 hari ke depan tersedia (sekali per hari, ringan). */
function autoJadwal_() {
  const hariIni = tglLokal_(Date.now());
  const cache = CacheService.getScriptCache();
  if (cache.get('autojadwal_' + hariIni)) return;
  const kunci = LockService.getScriptLock();
  if (!kunci.tryLock(5000)) return;
  try {
    const n = buatDariPola_(hariIni, tambahHari_(hariIni, 13));
    if (n) naikVersi_();
    cache.put('autojadwal_' + hariIni, '1', 21600);
  } finally { kunci.releaseLock(); }
}

/** Jadwal yang sedang berjalan (atau dimulai ≤ 60 menit lagi); jika tidak ada, jadwal berikutnya. */
function piket_(sekarang) {
  const now = sekarang || Date.now();
  const jadwal = baca_('Jadwal').map(function (j) { const r = rentang_(j); return { j: j, m: r.mulai, s: r.selesai }; });
  const aktif = jadwal.filter(function (x) { return now >= x.m - 3600000 && now <= x.s; }).sort(function (a, b) { return a.m - b.m; });
  const berikut = jadwal.filter(function (x) { return x.m > now; }).sort(function (a, b) { return a.m - b.m; });
  return {
    sekarang: aktif.length ? aktif[0].j : null,
    semuaAktif: aktif.map(function (x) { return x.j; }),
    berikut: berikut.length ? berikut[0].j : null
  };
}

/** Status absen seorang anggota pada satu jadwal (Alpa dihitung otomatis setelah shift selesai). */
function statusAbsen_(j, uid, absenPeta, now) {
  const a = absenPeta[j.id + '|' + uid];
  if (a && a.status) return a.status;
  const r = rentang_(j);
  const b = petaBerhalangan_()[j.id + '|' + uid];
  if (b) {
    if (b.opsi === 'Perwakilan') return 'Diwakili';
    if (b.opsi === 'Konsumsi') return 'Konsumsi';
    if (b.opsi === 'Denda') return b.status === 'Lunas' ? 'Denda' : 'Belum bayar denda';
    if (b.opsi === 'Joki' && b.status === 'Cari Joki' && (now || Date.now()) <= r.selesai) return 'Cari joki';
  }
  if ((now || Date.now()) > r.selesai) return 'Alpa';
  return 'Belum hadir';
}
/** Berhalangan yang masih berlaku, per "jadwal|anggota". */
function petaBerhalangan_() {
  if (_MEMO.__bh) return _MEMO.__bh;
  const p = {};
  baca_('Berhalangan').forEach(function (b) { if (b.status !== 'Dibatalkan' && b.status !== 'Ditolak') p[b.jadwal_id + '|' + b.user_id] = b; });
  _MEMO.__bh = p;
  return p;
}
/** Keterangan singkat untuk ditampilkan di samping nama petugas. */
function ketPetugas_(j, uid) {
  const b = petaBerhalangan_()[j.id + '|' + uid];
  if (b) {
    if (b.opsi === 'Perwakilan') return 'Diwakili ' + b.perwakilan_nama;
    if (b.opsi === 'Konsumsi') return 'Ganti konsumsi: ' + b.konsumsi;
    if (b.opsi === 'Denda') return b.status === 'Lunas' ? 'Denda lunas' : 'Denda belum dibayar';
    if (b.opsi === 'Joki' && b.status === 'Cari Joki') return 'Mencari joki';
  }
  const jk = baca_('Berhalangan').filter(function (x) { return x.jadwal_id === j.id && x.joki_id === uid && x.status === 'Diambil'; })[0];
  return jk ? 'Joki menggantikan ' + namaUser_(jk.user_id) : '';
}

function petaAbsen_() {
  const p = {};
  baca_('Absensi').forEach(function (a) { p[a.jadwal_id + '|' + a.user_id] = a; });
  return p;
}

function statusPos_(d, s) {
  const manual = d.tutup ? 'tutup' : '';
  setPengaturan_({ status_manual: manual, status_alasan: manual ? String(d.alasan || '').slice(0, 120) : '' });
  catatLog_(s, 'statusPos', manual || 'otomatis');
  return { success: true, message: manual ? 'Pos ditandai tutup sementara.' : 'Status pos kembali otomatis.' };
}

// ───────────────────────── DATA PUBLIK (beranda) ─────────────────────────
function publik_() {
  const cache = CacheService.getScriptCache();
  const kunci = 'pub_' + versi_();
  const hit = cache.get(kunci);
  if (hit) return JSON.parse(hit);
  autoJadwal_();
  _MEMO = {};
  const data = susunPublik_();
  try { cache.put('pub_' + versi_(), JSON.stringify(data), CACHE_PUBLIK_DETIK); } catch (e) { /* terlalu besar: lewati cache */ }
  return data;
}

function susunPublik_() {
  const now = Date.now();
  const set = pengaturan_();
  const fitur = fitur_();
  const hariIni = tglLokal_(now);
  const pub = {};
  Object.keys(set).forEach(function (k) { if (KUNCI_RAHASIA.indexOf(k) < 0) pub[k] = set[k]; });

  const users = baca_('Users');
  const anggota = users.filter(function (u) { return u.status === 'Aktif' && (u.peran === 'petugas' || u.peran === 'koordinator'); });
  const kelompok = baca_('Kelompok').map(function (k) { return { id: k.id, nama: k.nama, ketua_id: k.ketua_id, warna: k.warna, catatan: k.catatan }; });
  const batasAwal = tambahHari_(hariIni, -2), batasAkhir = tambahHari_(hariIni, 7);
  const jadwal = baca_('Jadwal').filter(function (j) { return j.tanggal >= batasAwal && j.tanggal <= batasAkhir; })
    .sort(function (a, b) { return (a.tanggal + a.jam_mulai).localeCompare(b.tanggal + b.jam_mulai); });
  const peta = petaAbsen_();
  const pk = piket_(now);

  const jadwalOut = jadwal.map(function (j) {
    const ros = roster_(j);
    return {
      id: j.id, tanggal: j.tanggal, kelompok_id: j.kelompok_id, shift: j.shift, jam_mulai: j.jam_mulai, jam_selesai: j.jam_selesai, catatan: j.catatan,
      petugas: ros.map(function (uid) {
        const a = peta[j.id + '|' + uid];
        return { id: uid, status: statusAbsen_(j, uid, peta, now), masuk: a ? a.masuk_waktu : '', keluar: a ? a.keluar_waktu : '', terlambat: a ? a.menit_terlambat : '', ket: ketPetugas_(j, uid) };
      })
    };
  });

  // Status pos: aktif bila ada petugas check-in (belum check-out) di shift berjalan
  let hadirSekarang = 0, rosterSekarang = 0;
  pk.semuaAktif.forEach(function (j) {
    const ros = roster_(j);
    rosterSekarang += ros.length;
    ros.forEach(function (uid) { const a = peta[j.id + '|' + uid]; if (a && a.masuk_waktu && !a.keluar_waktu) hadirSekarang++; });
  });
  let statusPos = hadirSekarang > 0 ? 'aktif' : 'tidak_aktif';
  if (set.status_manual === 'tutup') statusPos = 'tutup';

  const tigaHari = new Date(now - 3 * 86400000).toISOString();
  const story = fitur.story ? baca_('Story').filter(function (x) { return x.tampil !== '0' && x.waktu >= tigaHari; })
    .sort(function (a, b) { return b.waktu.localeCompare(a.waktu); }).slice(0, 40)
    .map(function (x) { return { id: x.id, jadwal_id: x.jadwal_id, kelompok_id: x.kelompok_id, user_id: x.user_id, waktu: x.waktu, media_url: x.media_url, tipe: x.tipe, caption: x.caption }; }) : [];

  const nowIso = new Date(now).toISOString();
  const info = fitur.info ? baca_('Pengumuman').filter(function (p) {
    return (!p.tampil_mulai || p.tampil_mulai <= hariIni) && (!p.tampil_sampai || p.tampil_sampai >= hariIni);
  }).sort(function (a, b) { return String(b.dibuat).localeCompare(String(a.dibuat)); }).slice(0, 30)
    .map(function (p) { return { id: p.id, kategori: p.kategori, judul: p.judul, isi: p.isi, gambar: p.gambar, penting: p.penting, dibuat: p.dibuat, penulis: namaUser_(p.penulis_id) }; }) : [];

  const darurat = fitur.darurat ? baca_('Darurat').filter(function (x) { return x.aktif !== '0'; })
    .sort(function (a, b) { return Number(a.urutan || 99) - Number(b.urutan || 99); })
    .map(function (x) { return { id: x.id, nama: x.nama, nomor: x.nomor, ikon: x.ikon }; }) : [];

  const bulanIni = hariIni.slice(0, 7);
  const laporan = baca_('Laporan');
  const laporanBulan = laporan.filter(function (l) { return tglLokal_(Date.parse(l.dibuat || l.waktu_kejadian) || 0).slice(0, 7) === bulanIni; }).length;
  const laporanTerbuka = laporan.filter(function (l) { return l.status === 'Baru' || l.status === 'Diproses'; }).length;
  const laporanPublik = fitur.laporan_publik && fitur.lapor ? laporan.slice().sort(function (a, b) { return String(b.waktu_kejadian).localeCompare(String(a.waktu_kejadian)); })
    .slice(0, 30).map(function (l) { return { id: l.id, jenis: l.jenis, waktu: l.waktu_kejadian, status: l.status, lokasi: l.lokasi_teks }; }) : [];

  let kas = null;
  if (fitur.kas && fitur.kas_publik) {
    let saldo = 0, masuk = 0, keluar = 0;
    baca_('Kas').forEach(function (k) {
      const n = Number(k.jumlah) || 0;
      saldo += k.tipe === 'Keluar' ? -n : n;
      if (String(k.tanggal).slice(0, 7) === bulanIni) { if (k.tipe === 'Keluar') keluar += n; else masuk += n; }
    });
    kas = { saldo: saldo, masuk: masuk, keluar: keluar, bulan: bulanIni };
  }

  const joki = fitur.berhalangan && fitur.joki_publik ? baca_('Berhalangan').filter(function (b) {
    if (b.opsi !== 'Joki' || b.status !== 'Cari Joki') return false;
    const j = cari_('Jadwal', b.jadwal_id);
    return j && rentang_(j).selesai > now;
  }).map(function (b) {
    const j = cari_('Jadwal', b.jadwal_id);
    return { id: b.id, jadwal_id: j.id, tanggal: j.tanggal, shift: j.shift, jam_mulai: j.jam_mulai, jam_selesai: j.jam_selesai, kelompok_id: j.kelompok_id,
      user_id: b.user_id, nama: namaUser_(b.user_id), imbalan: b.imbalan, alasan: b.alasan, dibuat: b.dibuat };
  }).sort(function (a, b) { return (a.tanggal + a.jam_mulai).localeCompare(b.tanggal + b.jam_mulai); }) : [];

  return {
    versi: versi_(),
    waktu: nowIso,
    joki: joki,
    hariIni: hariIni,
    pengaturan: pub,
    fitur: fitur,
    kelompok: kelompok,
    anggota: anggota.map(userPublik_),
    jadwal: jadwalOut,
    piket: { sekarang: pk.sekarang ? pk.sekarang.id : '', semua: pk.semuaAktif.map(function (j) { return j.id; }), berikut: pk.berikut ? pk.berikut.id : '' },
    statusPos: statusPos,
    story: story,
    info: info,
    darurat: darurat,
    laporanPublik: laporanPublik,
    kas: kas,
    statistik: {
      anggota: anggota.length,
      piketHadir: hadirSekarang,
      piketTotal: rosterSekarang,
      jadwalHariIni: jadwal.filter(function (j) { return j.tanggal === hariIni; }).length,
      laporanBulan: laporanBulan,
      laporanTerbuka: laporanTerbuka,
      sosAktif: baca_('SOS').filter(function (x) { return x.status === 'Aktif'; }).length
    }
  };
}

// ───────────────────────── DENYUT (cek berkala ±20 dtk) ─────────────────────────
function denyut_(d, s) {
  const lv = level_(s.peran);
  const enamJam = new Date(Date.now() - 6 * 3600000).toISOString();
  const sos = baca_('SOS').filter(function (x) {
    return x.waktu >= enamJam && (x.status === 'Aktif' || x.status === 'Ditangani') && (lv >= 2 || x.user_id === s.id);
  }).map(function (x) {
    const u = cari_('Users', x.user_id) || {};
    return {
      id: x.id, jenis: x.jenis, waktu: x.waktu, status: x.status, lat: x.lat, lng: x.lng, catatan: x.catatan,
      pelapor: u.nama || '-', hp: lv >= 2 ? (u.hp || '') : '', alamat: lv >= 2 ? (u.alamat || '') : '',
      ditangani: x.ditangani_oleh ? namaUser_(x.ditangani_oleh) : ''
    };
  });
  const hasil = { versi: versi_(), sos: sos, waktu: new Date().toISOString() };
  if (lv >= 2) {
    const ruang = ruangSaya_(s);
    const pesan = baca_('Pesan').filter(function (p) { return ruang.indexOf(p.ruang) >= 0 && p.user_id !== s.id; });
    hasil.pesanTerakhir = pesan.reduce(function (m, p) { return p.waktu > m ? p.waktu : m; }, '');
    hasil.tugas = baca_('Laporan').filter(function (l) { return l.petugas_id === s.id && (l.status === 'Baru' || l.status === 'Diproses'); }).length;
    hasil.tukarMasuk = baca_('TukarJadwal').filter(function (t) { return t.pengganti_id === s.id && t.status === 'Menunggu Rekan'; }).length;
    hasil.jokiDiambil = baca_('Berhalangan').filter(function (b) { return b.user_id === s.id && b.status === 'Diambil' && b.diperbarui >= new Date(Date.now() - 86400000).toISOString(); }).length;
  }
  if (lv >= 3) {
    hasil.laporanBaru = baca_('Laporan').filter(function (l) { return l.status === 'Baru'; }).length;
    hasil.tukarMenunggu = baca_('TukarJadwal').filter(function (t) { return t.status === 'Menunggu Koordinator'; }).length;
    hasil.berhalanganMenunggu = baca_('Berhalangan').filter(function (b) { return b.status === 'Menunggu Bayar' || b.status === 'Menunggu'; }).length;
    hasil.wargaMenunggu = baca_('Users').filter(function (u) { return u.status === 'Menunggu'; }).length;
  }
  return { success: true, data: hasil };
}

// ───────────────────────── MEDIA (Google Drive) ─────────────────────────
function folder_(nama) {
  const kunci = 'F_' + nama;
  const id = prop_(kunci);
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) { /* folder terhapus: buat ulang */ } }
  const induk = folderInduk_();
  const f = nama === 'ROOT' ? induk : induk.createFolder(nama);
  setProp_(kunci, f.getId());
  return f;
}
function folderInduk_() {
  const id = prop_('F_ROOT');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) { /* buat ulang */ } }
  const f = DriveApp.createFolder('SiKamling_Media');
  setProp_('F_ROOT', f.getId());
  return f;
}

/** URL tampilan berkas Drive (gambar langsung; video lewat pemutar Drive). */
function urlBerkas_(id, tipe) {
  return tipe === 'video' ? 'https://drive.google.com/file/d/' + id + '/preview' : 'https://lh3.googleusercontent.com/d/' + id + '=w1280';
}

/** media = { data: base64 tanpa awalan, mime: 'image/jpeg', nama } */
function simpanMedia_(media, namaFolder) {
  if (!media || !media.data) throw Galat_('Berkas kosong.');
  const mime = String(media.mime || 'image/jpeg');
  if (!/^(image|video)\//.test(mime)) throw Galat_('Hanya foto atau video yang boleh diunggah.');
  const bytes = Utilities.base64Decode(String(media.data));
  if (bytes.length > MAKS_BERKAS_MB * 1024 * 1024) throw Galat_('Berkas terlalu besar (maks. ' + MAKS_BERKAS_MB + ' MB).');
  const tipe = mime.indexOf('video') === 0 ? 'video' : 'foto';
  const nama = (media.nama || (tipe + '_' + Date.now())).toString().replace(/[^\w.\-]/g, '_').slice(0, 60);
  const file = folder_(namaFolder).createFile(Utilities.newBlob(bytes, mime, nama));
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return { id: file.getId(), url: urlBerkas_(file.getId(), tipe), tipe: tipe };
}

// ───────────────────────── ABSENSI ─────────────────────────
function jarakMeter_(lat1, lng1, lat2, lng2) {
  const R = 6371000, r = Math.PI / 180;
  const dLat = (lat2 - lat1) * r, dLng = (lng2 - lng1) * r;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return Math.round(2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function cekLokasi_(d) {
  const set = pengaturan_();
  if (set.wajib_gps !== '1' || !set.pos_lat || !set.pos_lng) return '';
  const lat = Number(d.lat), lng = Number(d.lng);
  if (!lat || !lng) throw Galat_('Lokasi belum terbaca. Aktifkan GPS lalu coba lagi.');
  const jarak = jarakMeter_(lat, lng, Number(set.pos_lat), Number(set.pos_lng));
  const batas = Number(set.radius_m || 150);
  if (jarak > batas) throw Galat_('Anda berada ' + jarak + ' m dari pos (batas ' + batas + ' m). Dekati pos lalu coba lagi.');
  return jarak;
}

/** Jadwal milik pengguna yang sedang berjalan (boleh absen 60 menit sebelum mulai). */
function jadwalSaya_(s, now) {
  const t = now || Date.now();
  const cocok = baca_('Jadwal').filter(function (j) {
    const r = rentang_(j);
    return t >= r.mulai - 3600000 && t <= r.selesai && roster_(j).indexOf(s.id) >= 0;
  });
  return cocok.length ? cocok[0] : null;
}

function absenMasuk_(d, s) {
  pastikanFitur_('absen');
  const j = jadwalSaya_(s);
  if (!j) throw Galat_('Tidak ada jadwal piket Anda saat ini. Absen bisa mulai 60 menit sebelum shift.');
  const kode = String(d.kode || '').trim().toUpperCase().replace(/^.*:/, '');
  if (!kode || kode !== String(pengaturan_().kode_qr).toUpperCase()) throw Galat_('Kode QR pos tidak cocok. Pindai QR yang tertempel di pos.');
  const jarak = cekLokasi_(d);
  if (!d.media) throw Galat_('Ambil foto selfie sebagai bukti kehadiran.');
  const ada = baca_('Absensi').filter(function (a) { return a.jadwal_id === j.id && a.user_id === s.id; })[0];
  if (ada && ada.masuk_waktu) throw Galat_('Anda sudah check-in pada shift ini.');
  const r = rentang_(j);
  const tol = Number(pengaturan_().toleransi_menit || 15);
  const telat = Math.max(0, Math.floor((Date.now() - r.mulai) / 60000));
  const status = telat > tol ? 'Terlambat' : 'Hadir';
  const foto = simpanMedia_(d.media, 'Absensi');
  const data = {
    masuk_waktu: new Date().toISOString(), masuk_foto: foto.url, masuk_lat: d.lat || '', masuk_lng: d.lng || '',
    status: status, menit_terlambat: status === 'Terlambat' ? telat : '0', catatan: String(d.catatan || '').slice(0, 200)
  };
  if (ada) ubah_('Absensi', ada.id, data);
  else tambah_('Absensi', Object.assign({ id: id_('a'), jadwal_id: j.id, user_id: s.id }, data));
  catatLog_(s, 'absenMasuk', j.id + ' ' + status);
  return {
    success: true, data: { status: status, menitTerlambat: telat, jarak: jarak },
    message: status === 'Hadir' ? 'Check-in berhasil. Selamat bertugas!' : 'Check-in tercatat terlambat ' + telat + ' menit.'
  };
}

function absenKeluar_(d, s) {
  pastikanFitur_('absen');
  const now = Date.now();
  const a = baca_('Absensi').filter(function (x) {
    if (x.user_id !== s.id || !x.masuk_waktu || x.keluar_waktu) return false;
    const j = cari_('Jadwal', x.jadwal_id);
    return j && now <= rentang_(j).selesai + 3 * 3600000;
  })[0];
  if (!a) throw Galat_('Belum ada check-in yang bisa ditutup.');
  cekLokasi_(d);
  const patch = { keluar_waktu: new Date().toISOString() };
  if (d.media) patch.keluar_foto = simpanMedia_(d.media, 'Absensi').url;
  ubah_('Absensi', a.id, patch);
  catatLog_(s, 'absenKeluar', a.jadwal_id);
  return { success: true, message: 'Check-out berhasil. Terima kasih sudah bertugas.' };
}

function absenStatus_(d, s) {
  const j = cari_('Jadwal', d.jadwal_id);
  if (!j) throw Galat_('Jadwal tidak ditemukan.');
  const st = String(d.status);
  if (['Hadir', 'Terlambat', 'Izin', 'Alpa'].indexOf(st) < 0) throw Galat_('Status tidak valid.');
  const ada = baca_('Absensi').filter(function (a) { return a.jadwal_id === j.id && a.user_id === d.user_id; })[0];
  const patch = { status: st, catatan: String(d.catatan || '').slice(0, 200) };
  if (ada) ubah_('Absensi', ada.id, patch);
  else tambah_('Absensi', Object.assign({ id: id_('a'), jadwal_id: j.id, user_id: d.user_id, menit_terlambat: '0' }, patch));
  catatLog_(s, 'absenStatus', j.id + ' ' + d.user_id + ' ' + st);
  return { success: true, message: 'Status kehadiran diperbarui.' };
}

// ───────────────────────── STORY RONDA ─────────────────────────
function unggahStory_(d, s) {
  pastikanFitur_('story');
  let j = jadwalSaya_(s);
  if (level_(s.peran) < 3) {
    const a = j && baca_('Absensi').filter(function (x) { return x.jadwal_id === j.id && x.user_id === s.id && x.masuk_waktu; })[0];
    if (!a) throw Galat_('Story hanya bisa diunggah setelah Anda check-in di shift berjalan.');
  } else if (!j) {
    j = piket_().sekarang;
  }
  if (!d.media) throw Galat_('Ambil foto atau video dulu.');
  const m = simpanMedia_(d.media, 'Story');
  tambah_('Story', {
    id: id_('s'), jadwal_id: j ? j.id : '', kelompok_id: j ? j.kelompok_id : (s.kelompok_id || ''), user_id: s.id,
    waktu: new Date().toISOString(), media_url: m.url, tipe: m.tipe, caption: String(d.caption || '').slice(0, 200),
    lat: d.lat || '', lng: d.lng || '', tampil: '1'
  });
  return { success: true, message: 'Story ronda terkirim dan tampil di beranda.' };
}

function storyTampil_(d, s) {
  ubah_('Story', d.id, { tampil: d.tampil ? '1' : '0' });
  catatLog_(s, 'storyTampil', d.id + '=' + (d.tampil ? 1 : 0));
  return { success: true, message: d.tampil ? 'Story ditampilkan lagi.' : 'Story disembunyikan dari publik.' };
}

// ───────────────────────── LAPORAN KEJADIAN ─────────────────────────
function kirimLaporan_(d, s) {
  pastikanFitur_('lapor');
  const jenis = String(d.jenis || '').trim();
  if (!jenis) throw Galat_('Pilih jenis kejadian.');
  const ket = String(d.keterangan || '').trim();
  if (ket.length < 5) throw Galat_('Ceritakan kejadiannya (minimal 5 huruf).');
  let media = { url: '', tipe: '' };
  if (d.media) media = simpanMedia_(d.media, 'Laporan');
  const now = new Date().toISOString();
  const lap = tambah_('Laporan', {
    id: id_('L'), jenis: jenis.slice(0, 40), keterangan: ket.slice(0, 1000), media_url: media.url, media_tipe: media.tipe,
    lat: d.lat || '', lng: d.lng || '', lokasi_teks: String(d.lokasi_teks || '').slice(0, 160),
    waktu_kejadian: d.waktu_kejadian ? new Date(d.waktu_kejadian).toISOString() : now,
    pelapor_id: s.id, status: 'Baru', petugas_id: '', dibuat: now, diperbarui: now
  });
  tambah_('LaporanLog', { id: id_('g'), laporan_id: lap.id, waktu: now, user_id: s.id, aksi: 'Laporan dibuat', catatan: '' });
  return { success: true, data: { id: lap.id }, message: 'Laporan terkirim. Petugas akan menindaklanjuti.' };
}

function laporanOut_(l, lengkap) {
  const o = {
    id: l.id, jenis: l.jenis, keterangan: l.keterangan, media_url: l.media_url, media_tipe: l.media_tipe, lat: l.lat, lng: l.lng,
    lokasi_teks: l.lokasi_teks, waktu_kejadian: l.waktu_kejadian, status: l.status, petugas_id: l.petugas_id,
    petugas: l.petugas_id ? namaUser_(l.petugas_id) : '', dibuat: l.dibuat, diperbarui: l.diperbarui, pelapor_id: l.pelapor_id
  };
  if (lengkap) {
    const p = cari_('Users', l.pelapor_id) || {};
    o.pelapor = p.nama || '-'; o.pelapor_hp = p.hp || '';
  }
  o.log = baca_('LaporanLog').filter(function (g) { return g.laporan_id === l.id; })
    .sort(function (a, b) { return a.waktu.localeCompare(b.waktu); })
    .map(function (g) { return { waktu: g.waktu, oleh: namaUser_(g.user_id), aksi: g.aksi, catatan: g.catatan }; });
  return o;
}

function laporanSaya_(s) {
  const lap = baca_('Laporan').filter(function (l) { return l.pelapor_id === s.id; })
    .sort(function (a, b) { return String(b.dibuat).localeCompare(String(a.dibuat)); }).map(function (l) { return laporanOut_(l, false); });
  const sos = baca_('SOS').filter(function (x) { return x.user_id === s.id; }).sort(function (a, b) { return b.waktu.localeCompare(a.waktu); }).slice(0, 20);
  return { success: true, data: { laporan: lap, sos: sos } };
}

function updateLaporan_(d, s) {
  const l = cari_('Laporan', d.id);
  if (!l) throw Galat_('Laporan tidak ditemukan.');
  const koord = level_(s.peran) >= 3;
  if (!koord && l.petugas_id !== s.id) throw Galat_('Laporan ini tidak ditugaskan kepada Anda.');
  const patch = { diperbarui: new Date().toISOString() };
  const aksi = [];
  if (d.status && d.status !== l.status) {
    const boleh = koord ? ['Baru', 'Diproses', 'Selesai', 'Ditolak'] : ['Diproses', 'Selesai'];
    if (boleh.indexOf(d.status) < 0) throw Galat_('Status tidak diizinkan.');
    patch.status = d.status; aksi.push('Status → ' + d.status);
  }
  if (koord && d.petugas_id !== undefined && d.petugas_id !== l.petugas_id) {
    patch.petugas_id = d.petugas_id;
    aksi.push(d.petugas_id ? 'Ditugaskan ke ' + namaUser_(d.petugas_id) : 'Penugasan dilepas');
    if (d.petugas_id && l.status === 'Baru' && !patch.status) patch.status = 'Diproses';
  }
  const cat = String(d.catatan || '').trim().slice(0, 500);
  if (!aksi.length && !cat) throw Galat_('Tidak ada perubahan.');
  ubah_('Laporan', l.id, patch);
  tambah_('LaporanLog', { id: id_('g'), laporan_id: l.id, waktu: patch.diperbarui, user_id: s.id, aksi: aksi.join(' · ') || 'Catatan', catatan: cat });
  return { success: true, data: laporanOut_(cari_('Laporan', l.id), true), message: 'Laporan diperbarui.' };
}

// ───────────────────────── SOS ─────────────────────────
function kirimSos_(d, s) {
  pastikanFitur_('sos');
  const satuMenit = new Date(Date.now() - 60000).toISOString();
  if (baca_('SOS').some(function (x) { return x.user_id === s.id && x.waktu >= satuMenit; })) {
    return { success: true, message: 'SOS Anda sudah terkirim. Petugas sedang diberi tahu.', data: { ulang: true } };
  }
  const jenis = String(d.jenis || 'Lainnya').slice(0, 40);
  const x = tambah_('SOS', {
    id: id_('S'), user_id: s.id, jenis: jenis, lat: d.lat || '', lng: d.lng || '', waktu: new Date().toISOString(),
    status: 'Aktif', catatan: String(d.catatan || '').slice(0, 200)
  });
  catatLog_(s, 'SOS', jenis);
  return { success: true, data: { id: x.id }, message: 'SOS terkirim! Petugas yang membuka aplikasi akan langsung melihat peringatan.' };
}

function sosUpdate_(d, s) {
  const x = cari_('SOS', d.id);
  if (!x) throw Galat_('SOS tidak ditemukan.');
  const st = String(d.status);
  const koord = level_(s.peran) >= 3;
  if (st === 'Ditangani') {
    ubah_('SOS', x.id, { status: 'Ditangani', ditangani_oleh: s.id, waktu_tangani: new Date().toISOString(), catatan: d.catatan ? String(d.catatan).slice(0, 200) : x.catatan });
  } else if ((st === 'Selesai' || st === 'Palsu') && (koord || x.ditangani_oleh === s.id)) {
    ubah_('SOS', x.id, { status: st, catatan: d.catatan ? String(d.catatan).slice(0, 200) : x.catatan, ditangani_oleh: x.ditangani_oleh || s.id, waktu_tangani: x.waktu_tangani || new Date().toISOString() });
  } else throw Galat_('Anda tidak boleh mengubah status ini.');
  catatLog_(s, 'sosUpdate', x.id + ' ' + st);
  return { success: true, message: 'Status SOS: ' + st + '.' };
}

// ───────────────────────── PESAN ANTARPETUGAS ─────────────────────────
function ruangSaya_(s) {
  const r = ['umum'];
  if (level_(s.peran) >= 3) baca_('Kelompok').forEach(function (k) { r.push('k-' + k.id); });
  else if (s.kelompok_id) r.push('k-' + s.kelompok_id);
  return r;
}

function pesanList_(d, s) {
  pastikanFitur_('pesan');
  const ruang = String(d.ruang || 'umum');
  if (ruangSaya_(s).indexOf(ruang) < 0) throw Galat_('Anda tidak punya akses ke ruang ini.');
  const list = baca_('Pesan').filter(function (p) { return p.ruang === ruang; })
    .sort(function (a, b) { return a.waktu.localeCompare(b.waktu); }).slice(-80)
    .map(function (p) { const u = cari_('Users', p.user_id) || {}; return { id: p.id, user_id: p.user_id, nama: u.nama || '-', foto: u.foto || '', isi: p.isi, waktu: p.waktu }; });
  return { success: true, data: { pesan: list, ruang: ruangSaya_(s) } };
}

function pesanKirim_(d, s) {
  pastikanFitur_('pesan');
  const ruang = String(d.ruang || 'umum');
  if (ruangSaya_(s).indexOf(ruang) < 0) throw Galat_('Anda tidak punya akses ke ruang ini.');
  const isi = String(d.isi || '').trim();
  if (!isi) throw Galat_('Pesan kosong.');
  tambah_('Pesan', { id: id_('p'), ruang: ruang, user_id: s.id, isi: isi.slice(0, 500), waktu: new Date().toISOString() });
  return pesanList_({ ruang: ruang }, s);
}

// ───────────────────────── TUKAR JADWAL ─────────────────────────
function tukarAjukan_(d, s) {
  pastikanFitur_('tukar');
  const asal = cari_('Jadwal', d.jadwal_asal_id);
  if (!asal || roster_(asal).indexOf(s.id) < 0) throw Galat_('Pilih jadwal piket milik Anda.');
  if (rentang_(asal).mulai < Date.now()) throw Galat_('Jadwal yang sudah dimulai tidak bisa ditukar.');
  const peng = cari_('Users', d.pengganti_id);
  if (!peng || peng.id === s.id || level_(peng.peran) < 2 || peng.status !== 'Aktif') throw Galat_('Pilih rekan petugas pengganti.');
  if (roster_(asal).indexOf(peng.id) >= 0) throw Galat_(peng.nama + ' sudah bertugas di jadwal itu.');
  let tukar = null;
  if (d.jadwal_tukar_id) {
    tukar = cari_('Jadwal', d.jadwal_tukar_id);
    if (!tukar || roster_(tukar).indexOf(peng.id) < 0) throw Galat_('Jadwal balasan bukan milik rekan pengganti.');
  }
  if (baca_('TukarJadwal').some(function (t) { return t.jadwal_asal_id === asal.id && t.pemohon_id === s.id && t.status.indexOf('Menunggu') === 0; })) {
    throw Galat_('Permintaan tukar untuk jadwal ini masih diproses.');
  }
  tambah_('TukarJadwal', {
    id: id_('t'), pemohon_id: s.id, jadwal_asal_id: asal.id, pengganti_id: peng.id, jadwal_tukar_id: tukar ? tukar.id : '',
    alasan: String(d.alasan || '').slice(0, 200), status: 'Menunggu Rekan', waktu: new Date().toISOString()
  });
  return { success: true, message: 'Permintaan terkirim ke ' + peng.nama + '. Setelah ia setuju, koordinator akan memutuskan.' };
}

function tukarJawab_(d, s) {
  const t = cari_('TukarJadwal', d.id);
  if (!t || t.pengganti_id !== s.id || t.status !== 'Menunggu Rekan') throw Galat_('Permintaan tidak ditemukan.');
  ubah_('TukarJadwal', t.id, { status: d.terima ? 'Menunggu Koordinator' : 'Ditolak', diputus_oleh: d.terima ? '' : s.id });
  return { success: true, message: d.terima ? 'Anda setuju. Menunggu keputusan koordinator.' : 'Permintaan ditolak.' };
}

function tukarPutus_(d, s) {
  const t = cari_('TukarJadwal', d.id);
  if (!t || t.status.indexOf('Menunggu') !== 0) throw Galat_('Permintaan tidak ditemukan atau sudah diputus.');
  ubah_('TukarJadwal', t.id, { status: d.setuju ? 'Disetujui' : 'Ditolak', diputus_oleh: s.id });
  catatLog_(s, 'tukarPutus', t.id + ' ' + (d.setuju ? 'setuju' : 'tolak'));
  return { success: true, message: d.setuju ? 'Tukar jadwal disetujui. Jadwal sudah diperbarui.' : 'Tukar jadwal ditolak.' };
}

// ───────────────────────── RIWAYAT SAYA ─────────────────────────
function riwayatSaya_(s) {
  const now = Date.now();
  const hariIni = tglLokal_(now);
  const awal = tambahHari_(hariIni, -60), akhir = tambahHari_(hariIni, 14);
  const peta = petaAbsen_();
  const jadwal = baca_('Jadwal').filter(function (j) { return j.tanggal >= awal && j.tanggal <= akhir && roster_(j).indexOf(s.id) >= 0; })
    .sort(function (a, b) { return (b.tanggal + b.jam_mulai).localeCompare(a.tanggal + a.jam_mulai); })
    .map(function (j) {
      const a = peta[j.id + '|' + s.id] || {};
      return { id: j.id, tanggal: j.tanggal, shift: j.shift, jam_mulai: j.jam_mulai, jam_selesai: j.jam_selesai, kelompok_id: j.kelompok_id,
        status: statusAbsen_(j, s.id, peta, now), masuk: a.masuk_waktu || '', keluar: a.keluar_waktu || '', terlambat: a.menit_terlambat || '', ket: ketPetugas_(j, s.id) };
    });
  const tukar = baca_('TukarJadwal').filter(function (t) { return t.pemohon_id === s.id || t.pengganti_id === s.id; })
    .sort(function (a, b) { return b.waktu.localeCompare(a.waktu); }).slice(0, 30)
    .map(function (t) {
      const ja = cari_('Jadwal', t.jadwal_asal_id) || {}, jt = cari_('Jadwal', t.jadwal_tukar_id) || {};
      return { id: t.id, status: t.status, alasan: t.alasan, waktu: t.waktu, saya_pemohon: t.pemohon_id === s.id,
        pemohon: namaUser_(t.pemohon_id), pengganti: namaUser_(t.pengganti_id),
        asal: ja.tanggal ? ja.tanggal + ' ' + ja.jam_mulai : '-', balasan: jt.tanggal ? jt.tanggal + ' ' + jt.jam_mulai : '' };
    });
  const tugas = level_(s.peran) >= 2 ? baca_('Laporan').filter(function (l) { return l.petugas_id === s.id; })
    .sort(function (a, b) { return String(b.dibuat).localeCompare(String(a.dibuat)); }).slice(0, 40).map(function (l) { return laporanOut_(l, true); }) : [];
  const pinjam = baca_('Peminjaman').filter(function (p) { return p.peminjam_id === s.id; })
    .sort(function (a, b) { return b.waktu_pinjam.localeCompare(a.waktu_pinjam); }).slice(0, 30)
    .map(function (p) { const b = cari_('Inventaris', p.barang_id) || {}; return Object.assign({ barang: b.nama || '-' }, bersih_(p)); });
  const saya = jadwal.filter(function (j) { return j.tanggal <= hariIni; });
  const rekap = { hadir: 0, terlambat: 0, izin: 0, alpa: 0 };
  saya.forEach(function (j) { const k = String(j.status).toLowerCase(); if (rekap[k] !== undefined) rekap[k]++; });
  const bh = baca_('Berhalangan').filter(function (b) { return (b.user_id === s.id || b.joki_id === s.id) && b.status !== 'Dibatalkan'; })
    .sort(function (a, b) { return String(b.dibuat).localeCompare(String(a.dibuat)); }).slice(0, 30)
    .map(function (b) { const j = cari_('Jadwal', b.jadwal_id) || {}; const o = bersih_(b);
      o.tanggal = j.tanggal || ''; o.jam = (j.jam_mulai || '') + '–' + (j.jam_selesai || ''); o.saya_joki = b.joki_id === s.id;
      o.nama = namaUser_(b.user_id); o.joki = b.joki_id ? namaUser_(b.joki_id) : ''; return o; });
  return { success: true, data: { jadwal: jadwal, tukar: tukar, tugas: tugas, pinjam: pinjam, rekap: rekap, berhalangan: bh, jadwalSaatIni: (jadwalSaya_(s) || {}).id || '' } };
}

function bersih_(r) { const o = {}; Object.keys(r).forEach(function (k) { if (k !== '_r' && k !== 'password_hash' && k !== 'salt') o[k] = r[k]; }); return o; }

// ───────────────────────── INVENTARIS ─────────────────────────
function tersedia_(barangId) {
  const b = cari_('Inventaris', barangId);
  if (!b) return 0;
  const dipinjam = baca_('Peminjaman').filter(function (p) { return p.barang_id === barangId && !p.waktu_kembali; })
    .reduce(function (n, p) { return n + (Number(p.jumlah) || 0); }, 0);
  return (Number(b.jumlah) || 0) - dipinjam;
}

function inventarisList_(s) {
  pastikanFitur_('inventaris');
  const barang = baca_('Inventaris').map(function (b) { const o = bersih_(b); o.tersedia = tersedia_(b.id); return o; })
    .sort(function (a, b) { return String(a.nama).localeCompare(String(b.nama)); });
  const pinjam = baca_('Peminjaman').filter(function (p) { return p.peminjam_id === s.id; })
    .sort(function (a, b) { return b.waktu_pinjam.localeCompare(a.waktu_pinjam); }).slice(0, 30)
    .map(function (p) { const b = cari_('Inventaris', p.barang_id) || {}; return Object.assign({ barang: b.nama || '-' }, bersih_(p)); });
  return { success: true, data: { barang: barang, pinjam: pinjam } };
}

function pinjamBarang_(d, s) {
  pastikanFitur_('inventaris');
  const b = cari_('Inventaris', d.barang_id);
  if (!b) throw Galat_('Barang tidak ditemukan.');
  const n = Math.max(1, Number(d.jumlah) || 1);
  if (b.kondisi === 'Hilang' || b.kondisi === 'Rusak Berat') throw Galat_('Barang ini sedang ' + b.kondisi.toLowerCase() + '.');
  if (n > tersedia_(b.id)) throw Galat_('Hanya tersedia ' + tersedia_(b.id) + ' unit.');
  let peminjam = s.id;
  if (d.peminjam_id && level_(s.peran) >= 3) peminjam = d.peminjam_id;
  tambah_('Peminjaman', { id: id_('m'), barang_id: b.id, peminjam_id: peminjam, jumlah: n, waktu_pinjam: new Date().toISOString(), catatan: String(d.catatan || '').slice(0, 200) });
  return { success: true, message: b.nama + ' dipinjam ' + n + ' unit.' };
}

function kembalikanBarang_(d, s) {
  const p = cari_('Peminjaman', d.id);
  if (!p || p.waktu_kembali) throw Galat_('Peminjaman tidak ditemukan atau sudah dikembalikan.');
  if (p.peminjam_id !== s.id && level_(s.peran) < 3) throw Galat_('Hanya peminjam atau koordinator yang bisa mengembalikan.');
  const kondisi = ['Baik', 'Rusak Ringan', 'Rusak Berat', 'Hilang'].indexOf(d.kondisi_kembali) >= 0 ? d.kondisi_kembali : 'Baik';
  ubah_('Peminjaman', p.id, { waktu_kembali: new Date().toISOString(), kondisi_kembali: kondisi, catatan: d.catatan ? String(d.catatan).slice(0, 200) : p.catatan });
  if (kondisi !== 'Baik') ubah_('Inventaris', p.barang_id, { kondisi: kondisi });
  return { success: true, message: 'Barang dikembalikan (' + kondisi + ').' };
}

// ───────────────────────── IURAN & KAS ─────────────────────────
function iuranSet_(d, s) {
  pastikanFitur_('iuran');
  const w = cari_('Warga', d.warga_id);
  if (!w) throw Galat_('Warga tidak ditemukan.');
  const periode = String(d.periode || '');
  if (!/^\d{4}-\d{2}$/.test(periode)) throw Galat_('Periode tidak valid.');
  const ada = baca_('Iuran').filter(function (i) { return i.warga_id === w.id && i.periode === periode; })[0];
  if (d.bayar) {
    if (ada) return { success: true, message: 'Sudah tercatat lunas.' };
    const jumlah = Number(d.jumlah || w.iuran_bulanan || pengaturan_().iuran_default) || 0;
    const tgl = tglLokal_(Date.now());
    const kas = tambah_('Kas', { id: id_('k'), tanggal: tgl, tipe: 'Masuk', kategori: 'Iuran', jumlah: jumlah,
      keterangan: 'Iuran ' + w.nama_kk + ' ' + periode, dicatat_oleh: s.id, dibuat: new Date().toISOString() });
    tambah_('Iuran', { id: id_('i'), warga_id: w.id, periode: periode, jumlah: jumlah, tgl_bayar: tgl, dicatat_oleh: s.id, kas_id: kas.id });
    return { success: true, message: 'Iuran ' + w.nama_kk + ' (' + periode + ') lunas dan masuk kas.' };
  }
  if (!ada) return { success: true, message: 'Memang belum bayar.' };
  if (ada.kas_id) hapusBaris_('Kas', ada.kas_id);
  hapusBaris_('Iuran', ada.id);
  catatLog_(s, 'iuranBatal', w.nama_kk + ' ' + periode);
  return { success: true, message: 'Pembayaran iuran dibatalkan dan kas disesuaikan.' };
}

// ───────────────────────── ADMIN: DATA & CRUD UMUM ─────────────────────────
function adminData_(s) {
  const now = Date.now();
  const hariIni = tglLokal_(now);
  const awal = tambahHari_(hariIni, -62), akhir = tambahHari_(hariIni, 31);
  const set = pengaturan_();
  const super_ = level_(s.peran) >= 4;
  const jadwal = baca_('Jadwal').filter(function (j) { return j.tanggal >= awal && j.tanggal <= akhir; });
  const idJ = {}; jadwal.forEach(function (j) { idJ[j.id] = 1; });
  const peta = petaAbsen_();
  return {
    success: true,
    data: {
      hariIni: hariIni,
      waktu: new Date(now).toISOString(),
      pengaturan: set,
      fitur: fitur_(),
      users: baca_('Users').map(function (u) { const o = bersih_(u); delete o.sesi_ver; return o; })
        .filter(function (u) { return super_ || u.peran !== 'superadmin' || u.id === s.id; }),
      kelompok: baca_('Kelompok').map(bersih_),
      pola: baca_('PolaJadwal').map(bersih_),
      jadwal: jadwal.map(function (j) {
        const o = bersih_(j);
        o.petugas = roster_(j).map(function (uid) {
          const a = peta[j.id + '|' + uid] || {};
          return { id: uid, status: statusAbsen_(j, uid, peta, now), masuk: a.masuk_waktu || '', keluar: a.keluar_waktu || '',
            terlambat: a.menit_terlambat || '', foto: a.masuk_foto || '', catatan: a.catatan || '', ket: ketPetugas_(j, uid) };
        });
        return o;
      }),
      tukar: baca_('TukarJadwal').map(bersih_),
      story: baca_('Story').filter(function (x) { return x.waktu >= new Date(now - 31 * 86400000).toISOString(); }).map(bersih_),
      laporan: baca_('Laporan').map(function (l) { return laporanOut_(l, true); }),
      sos: baca_('SOS').map(bersih_).sort(function (a, b) { return b.waktu.localeCompare(a.waktu); }),
      pengumuman: baca_('Pengumuman').map(bersih_),
      darurat: baca_('Darurat').map(bersih_),
      inventaris: baca_('Inventaris').map(function (b) { const o = bersih_(b); o.tersedia = tersedia_(b.id); return o; }),
      peminjaman: baca_('Peminjaman').map(bersih_),
      warga: baca_('Warga').map(bersih_),
      iuran: baca_('Iuran').map(bersih_),
      kas: baca_('Kas').map(bersih_),
      berhalangan: baca_('Berhalangan').map(bersih_).sort(function (a, b) { return String(b.dibuat).localeCompare(String(a.dibuat)); }),
      demo: ['Users', 'Laporan', 'Kas'].some(function (n) { return baca_(n).some(function (r) { return r.is_demo === '1'; }); })
    }
  };
}

function simpanUmum_(d, s) {
  const tabel = String(d.tabel || '');
  const kolom = TABEL[tabel];
  if (!kolom) throw Galat_('Tabel tidak dikenal.');
  const masukan = d.row || {};
  const row = {};
  kolom.forEach(function (k) { if (masukan[k] !== undefined) row[k] = String(masukan[k] === null ? '' : masukan[k]).slice(0, 2000); });
  if (d.media) {
    const fld = String(d.media.field || '');
    if (kolom.indexOf(fld) < 0) throw Galat_('Kolom berkas tidak valid.');
    row[fld] = simpanMedia_(d.media, FOLDER_MEDIA[tabel] || 'Lainnya').url;
  }
  const lama = masukan.id ? cari_(tabel, masukan.id) : null;
  if (masukan.id && !lama) throw Galat_('Data tidak ditemukan. Muat ulang halaman.');
  (WAJIB[tabel] || []).forEach(function (k) {
    const v = row[k] !== undefined ? row[k] : (lama ? lama[k] : '');
    if (!String(v).trim()) throw Galat_('Kolom "' + k.replace(/_/g, ' ') + '" wajib diisi.');
  });

  if (tabel === 'Users') return simpanUser_(row, lama, s);
  if (tabel === 'Kas') {
    if (['Masuk', 'Keluar'].indexOf(row.tipe || (lama && lama.tipe)) < 0) throw Galat_('Tipe kas harus Masuk atau Keluar.');
    if (row.jumlah !== undefined) { row.jumlah = String(Number(String(row.jumlah).replace(/[^\d]/g, '')) || 0); }
    if (lama && baca_('Iuran').some(function (i) { return i.kas_id === lama.id; })) throw Galat_('Transaksi iuran diubah lewat menu Iuran.');
  }
  if (tabel === 'Jadwal' || tabel === 'PolaJadwal') {
    ['jam_mulai', 'jam_selesai'].forEach(function (k) { if (row[k] !== undefined && !/^\d{2}:\d{2}$/.test(row[k])) throw Galat_('Format jam HH:MM, contoh 22:00.'); });
  }
  if (tabel === 'Inventaris' && row.jumlah !== undefined) row.jumlah = String(Math.max(0, Number(row.jumlah) || 0));
  if (tabel === 'Warga' && row.hp !== undefined) row.hp = normHp_(row.hp);

  let hasil;
  if (lama) hasil = ubah_(tabel, lama.id, row);
  else {
    row.id = id_(tabel.charAt(0).toLowerCase());
    if (tabel === 'Pengumuman') { row.penulis_id = s.id; row.dibuat = new Date().toISOString(); }
    if (tabel === 'Kas') { row.dicatat_oleh = s.id; row.dibuat = new Date().toISOString(); }
    if (tabel === 'Darurat' && row.aktif === undefined) row.aktif = '1';
    if (tabel === 'Warga' && !row.status) row.status = 'Aktif';
    hasil = tambah_(tabel, row);
  }
  catatLog_(s, 'simpan ' + tabel, hasil.id);
  return { success: true, data: bersih_(hasil), message: 'Tersimpan.' };
}

function simpanUser_(row, lama, s) {
  const lvS = level_(s.peran);
  const peranBaru = row.peran || (lama && lama.peran);
  if (!PERAN[peranBaru]) throw Galat_('Peran tidak valid.');
  if (lvS < 4 && level_(peranBaru) >= 3) throw Galat_('Hanya Super Admin yang boleh mengatur koordinator/super admin.');
  if (lama && lvS < 4 && level_(lama.peran) >= 3 && lama.id !== s.id) throw Galat_('Anda tidak boleh mengubah akun ini.');
  if (lama && lama.id === s.id && row.peran && row.peran !== lama.peran) throw Galat_('Tidak bisa mengubah peran akun sendiri.');
  if (lama && lama.peran === 'superadmin' && row.status && row.status !== 'Aktif' && lama.id === s.id) throw Galat_('Tidak bisa menonaktifkan akun sendiri.');
  if (row.hp !== undefined) {
    row.hp = normHp_(row.hp);
    if (row.hp && baca_('Users').some(function (u) { return u.id !== (lama && lama.id) && normHp_(u.hp) === row.hp; })) throw Galat_('Nomor HP sudah dipakai akun lain.');
  }
  if (row.status && ['Aktif', 'Nonaktif', 'Menunggu'].indexOf(row.status) < 0) throw Galat_('Status tidak valid.');
  let hasil;
  if (lama) hasil = ubah_('Users', lama.id, row);
  else {
    const salt = Utilities.getUuid();
    row.id = row.kelompok_id ? kodeBaru_(row.kelompok_id) : id_('u'); row.salt = salt; row.password_hash = hashPw_(PW_BAWAAN, salt);
    row.wajib_ganti_pw = '1'; row.sesi_ver = '0'; row.dibuat = new Date().toISOString();
    if (!row.status) row.status = 'Aktif';
    hasil = tambah_('Users', row);
  }
  catatLog_(s, 'simpan Users', hasil.id);
  return { success: true, data: bersih_(hasil), message: lama ? 'Data anggota tersimpan.' : 'Akun dibuat. Kode masuk ' + hasil.id + ', password awal 12345.' };
}

function hapusUmum_(d, s) {
  const tabel = String(d.tabel || '');
  if (!TABEL[tabel] && ['Story', 'Peminjaman', 'TukarJadwal'].indexOf(tabel) < 0) throw Galat_('Tabel tidak dikenal.');
  const row = cari_(tabel, d.id);
  if (!row) throw Galat_('Data sudah tidak ada.');
  if (tabel === 'Users') {
    if (row.id === s.id) throw Galat_('Tidak bisa menghapus akun sendiri.');
    if (level_(row.peran) >= level_(s.peran)) throw Galat_('Anda tidak boleh menghapus akun ini.');
  }
  if (tabel === 'Kas' && baca_('Iuran').some(function (i) { return i.kas_id === row.id; })) throw Galat_('Transaksi iuran dibatalkan lewat menu Iuran.');
  if (tabel === 'Kelompok' && baca_('Users').some(function (u) { return u.kelompok_id === row.id; })) throw Galat_('Pindahkan anggota kelompok ini dulu.');
  if (tabel === 'Warga') hapusJika_('Iuran', function (i) { return i.warga_id === row.id; });
  hapusBaris_(tabel, row.id);
  catatLog_(s, 'hapus ' + tabel, row.id);
  return { success: true, message: 'Data dihapus.' };
}

function qrPerbarui_(s) {
  const kode = kodeAcak_(6);
  setPengaturan_({ kode_qr: kode });
  catatLog_(s, 'qrPerbarui', '');
  return { success: true, data: { kode: kode }, message: 'Kode QR baru dibuat. Cetak dan tempel ulang di pos.' };
}
function kodeAcak_(n) {
  const huruf = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let k = '';
  for (let i = 0; i < n; i++) k += huruf.charAt(Math.floor(Math.random() * huruf.length));
  return k;
}

function posLokasi_(d, s) {
  const lat = Number(d.lat), lng = Number(d.lng);
  if (!lat || !lng || Math.abs(lat) > 90 || Math.abs(lng) > 180) throw Galat_('Koordinat tidak valid.');
  setPengaturan_({ pos_lat: lat.toFixed(6), pos_lng: lng.toFixed(6) });
  catatLog_(s, 'posLokasi', lat + ',' + lng);
  return { success: true, message: 'Lokasi pos disimpan.' };
}

function pengaturanSimpan_(d, s) {
  const masukan = d.data || {};
  const simpan = {};
  Object.keys(masukan).forEach(function (k) {
    if (PENGATURAN_BAWAAN[k] === undefined || k === 'kode_qr') return;
    let v = masukan[k];
    if (typeof v === 'object') v = JSON.stringify(v);
    simpan[k] = String(v).slice(0, 5000);
  });
  if (simpan.zona && !ZONA[simpan.zona]) throw Galat_('Zona waktu tidak valid.');
  ['warna_primer', 'warna_aksen'].forEach(function (k) { if (simpan[k] && !/^#[0-9a-fA-F]{6}$/.test(simpan[k])) throw Galat_('Format warna harus #RRGGBB.'); });
  if (simpan.nav_items && jsonAman_(simpan.nav_items, []).length > 5) throw Galat_('Navigasi bawah maksimal 5 menu.');
  if (d.media) simpan.logo_url = simpanMedia_(d.media, 'Logo').url;
  setPengaturan_(simpan);
  catatLog_(s, 'pengaturanSimpan', Object.keys(simpan).join(','));
  return { success: true, data: pengaturan_(), message: 'Pengaturan tersimpan.' };
}

// ───────────────────────── REKAP BULANAN ─────────────────────────
function rekap_(d) {
  const bulan = String(d.bulan || '');
  if (!/^\d{4}-\d{2}$/.test(bulan)) throw Galat_('Pilih bulan.');
  const now = Date.now();
  const peta = petaAbsen_();
  const kel = {}; baca_('Kelompok').forEach(function (k) { kel[k.id] = k.nama; });
  const jadwal = baca_('Jadwal').filter(function (j) { return j.tanggal.slice(0, 7) === bulan; })
    .sort(function (a, b) { return (a.tanggal + a.jam_mulai).localeCompare(b.tanggal + b.jam_mulai); });
  const story = baca_('Story');
  const perAnggota = {};
  const ronda = jadwal.map(function (j) {
    const c = { Hadir: 0, Terlambat: 0, Izin: 0, Alpa: 0, 'Belum hadir': 0, Diwakili: 0, Konsumsi: 0, Denda: 0, 'Belum bayar denda': 0, 'Cari joki': 0 };
    roster_(j).forEach(function (uid) {
      const st = statusAbsen_(j, uid, peta, now);
      c[st] = (c[st] || 0) + 1;
      if (!perAnggota[uid]) perAnggota[uid] = { jadwal: 0, Hadir: 0, Terlambat: 0, Izin: 0, Alpa: 0, Diwakili: 0, Konsumsi: 0, Denda: 0, 'Belum bayar denda': 0, 'Cari joki': 0, menit: 0 };
      if (st !== 'Belum hadir') { perAnggota[uid].jadwal++; perAnggota[uid][st]++; }
      const a = peta[j.id + '|' + uid];
      if (a && a.menit_terlambat) perAnggota[uid].menit += Number(a.menit_terlambat) || 0;
    });
    return { tanggal: j.tanggal, kelompok: kel[j.kelompok_id] || '-', shift: j.shift, jam: j.jam_mulai + '–' + j.jam_selesai,
      petugas: roster_(j).length, hadir: c.Hadir, terlambat: c.Terlambat, izin: c.Izin, alpa: c.Alpa,
      berhalangan: c.Diwakili + c.Konsumsi + c.Denda + c['Belum bayar denda'],
      story: story.filter(function (x) { return x.jadwal_id === j.id; }).length };
  });
  const absensi = Object.keys(perAnggota).map(function (uid) {
    const u = cari_('Users', uid) || {}; const p = perAnggota[uid];
    const hadirTot = p.Hadir + p.Terlambat;
    return { nama: u.nama || '-', kelompok: kel[u.kelompok_id] || '-', jadwal: p.jadwal, hadir: p.Hadir, terlambat: p.Terlambat,
      menit_terlambat: p.menit, izin: p.Izin, alpa: p.Alpa, diwakili: p.Diwakili, konsumsi: p.Konsumsi, denda: p.Denda + p['Belum bayar denda'],
      persen: p.jadwal ? Math.round(hadirTot * 100 / p.jadwal) : 0 };
  }).sort(function (a, b) { return a.nama.localeCompare(b.nama); });
  const diBulan = function (iso) { return iso && tglLokal_(Date.parse(iso)).slice(0, 7) === bulan; };
  const kejadian = baca_('Laporan').filter(function (l) { return diBulan(l.waktu_kejadian); })
    .sort(function (a, b) { return a.waktu_kejadian.localeCompare(b.waktu_kejadian); })
    .map(function (l) { return { waktu: l.waktu_kejadian, jenis: l.jenis, lokasi: l.lokasi_teks, keterangan: l.keterangan, status: l.status,
      pelapor: namaUser_(l.pelapor_id), petugas: l.petugas_id ? namaUser_(l.petugas_id) : '-' }; });
  const tindak = baca_('LaporanLog').filter(function (g) { return diBulan(g.waktu); })
    .sort(function (a, b) { return a.waktu.localeCompare(b.waktu); })
    .map(function (g) { const l = cari_('Laporan', g.laporan_id) || {}; return { waktu: g.waktu, laporan: l.jenis || '-', oleh: namaUser_(g.user_id), aksi: g.aksi, catatan: g.catatan }; });
  const sos = baca_('SOS').filter(function (x) { return diBulan(x.waktu); })
    .map(function (x) { return { waktu: x.waktu, jenis: x.jenis, pelapor: namaUser_(x.user_id), status: x.status, ditangani: x.ditangani_oleh ? namaUser_(x.ditangani_oleh) : '-' }; });
  let saldoAwal = 0, masuk = 0, keluar = 0;
  const kasBulan = [];
  baca_('Kas').slice().sort(function (a, b) { return (a.tanggal + a.dibuat).localeCompare(b.tanggal + b.dibuat); }).forEach(function (k) {
    const n = Number(k.jumlah) || 0, b = String(k.tanggal).slice(0, 7);
    if (b < bulan) saldoAwal += k.tipe === 'Keluar' ? -n : n;
    else if (b === bulan) {
      if (k.tipe === 'Keluar') keluar += n; else masuk += n;
      kasBulan.push({ tanggal: k.tanggal, tipe: k.tipe, kategori: k.kategori, keterangan: k.keterangan, jumlah: n });
    }
  });
  const lunas = {}; baca_('Iuran').forEach(function (i) { if (i.periode === bulan) lunas[i.warga_id] = i; });
  const iuran = baca_('Warga').filter(function (w) { return w.status !== 'Nonaktif'; }).map(function (w) {
    const i = lunas[w.id];
    return { nama: w.nama_kk, unit: w.no_rumah_lapak, status: i ? 'Lunas' : 'Belum', jumlah: i ? Number(i.jumlah) : 0, tanggal: i ? i.tgl_bayar : '' };
  });
  const bhList = baca_('Berhalangan').filter(function (b) { const j = cari_('Jadwal', b.jadwal_id); return j && j.tanggal.slice(0, 7) === bulan; })
    .map(function (b) { const j = cari_('Jadwal', b.jadwal_id); return { tanggal: j.tanggal, regu: kel[j.kelompok_id] || '-', nama: namaUser_(b.user_id), opsi: b.opsi,
      rincian: b.opsi === 'Perwakilan' ? b.perwakilan_nama : b.opsi === 'Konsumsi' ? b.konsumsi : b.opsi === 'Joki' ? (b.joki_id ? 'Joki: ' + namaUser_(b.joki_id) : 'Belum ada joki') + (b.imbalan ? ' · ' + b.imbalan : '') : 'Rp ' + (b.status === 'Lunas' ? 'lunas' : 'belum lunas'),
      status: b.status }; }).sort(function (a, b) { return a.tanggal.localeCompare(b.tanggal); });
  return { success: true, data: {
    berhalangan: bhList,
    bulan: bulan, ronda: ronda, absensi: absensi, kejadian: kejadian, tindakLanjut: tindak, sos: sos, iuran: iuran,
    kas: { saldoAwal: saldoAwal, masuk: masuk, keluar: keluar, saldoAkhir: saldoAwal + masuk - keluar, transaksi: kasBulan }
  } };
}


// ───────────────────────── BERHALANGAN: perwakilan, denda, joki, konsumsi ─────────────────────────
const OPSI_BH = { Perwakilan: 'Disetujui', Denda: 'Menunggu Bayar', Joki: 'Cari Joki', Konsumsi: 'Menunggu' };

function berhalanganAjukan_(d, s) {
  pastikanFitur_('berhalangan');
  const j = cari_('Jadwal', d.jadwal_id);
  if (!j) throw Galat_('Jadwal tidak ditemukan.');
  const koord = level_(s.peran) >= 3;
  const uid = koord && d.user_id ? String(d.user_id) : s.id;
  if (roster_(j).indexOf(uid) < 0) throw Galat_('Anggota ini tidak bertugas di jadwal itu.');
  if (Date.now() > rentang_(j).selesai) throw Galat_('Jadwal ini sudah selesai.');
  const opsi = String(d.opsi || '');
  if (!OPSI_BH[opsi]) throw Galat_('Pilih cara mengganti ronda.');
  if (opsi === 'Joki' && !fitur_().joki_publik) throw Galat_('Papan joki sedang dimatikan admin.');
  if (petaBerhalangan_()[j.id + '|' + uid]) throw Galat_('Sudah ada pengajuan berhalangan untuk jadwal ini.');
  const a = baca_('Absensi').filter(function (x) { return x.jadwal_id === j.id && x.user_id === uid && x.masuk_waktu; })[0];
  if (a) throw Galat_('Anggota ini sudah check-in di jadwal tersebut.');
  const row = { id: id_('b'), jadwal_id: j.id, user_id: uid, opsi: opsi, alasan: String(d.alasan || '').slice(0, 200), status: OPSI_BH[opsi],
    dibuat: new Date().toISOString(), diperbarui: new Date().toISOString(), diputus_oleh: koord && uid !== s.id ? s.id : '' };
  if (opsi === 'Perwakilan') {
    row.perwakilan_nama = String(d.perwakilan_nama || '').trim().slice(0, 60);
    row.perwakilan_hp = normHp_(d.perwakilan_hp);
    if (row.perwakilan_nama.length < 3) throw Galat_('Tulis nama perwakilan yang akan datang.');
  }
  if (opsi === 'Konsumsi') {
    row.konsumsi = String(d.konsumsi || '').trim().slice(0, 160);
    if (row.konsumsi.length < 3) throw Galat_('Tulis konsumsi yang akan dibawa, mis. gorengan 20 + kopi 1 termos.');
  }
  if (opsi === 'Joki') row.imbalan = String(d.imbalan || '').trim().slice(0, 80);
  tambah_('Berhalangan', row);
  if (koord && opsi === 'Denda' && d.langsungLunas) berhalanganPutus_({ id: row.id, aksi: 'lunas' }, s);
  catatLog_(s, 'berhalangan', j.id + ' ' + uid + ' ' + opsi);
  const pesan = {
    Perwakilan: 'Tercatat: Anda diwakili ' + row.perwakilan_nama + '.',
    Denda: 'Tercatat. Bayar denda ' + rupiah_(pengaturan_().denda_ronda) + ' ke koordinator/bendahara agar masuk kas.',
    Joki: 'Permintaan joki tampil di halaman publik. Anda dikabari bila ada yang mengambil alih.',
    Konsumsi: 'Tercatat. Serahkan konsumsi ke regu yang bertugas; koordinator akan menandai diterima.'
  }[opsi];
  return { success: true, data: { id: row.id }, message: pesan };
}

function berhalanganBatal_(d, s) {
  const b = cari_('Berhalangan', d.id);
  if (!b) throw Galat_('Data tidak ditemukan.');
  const koord = level_(s.peran) >= 3;
  if (!koord && b.user_id !== s.id) throw Galat_('Bukan pengajuan Anda.');
  if (!koord && (b.status === 'Lunas' || b.status === 'Diambil' || b.status === 'Diterima')) throw Galat_('Sudah diproses. Hubungi koordinator untuk membatalkan.');
  if (b.kas_id) hapusBaris_('Kas', b.kas_id);
  ubah_('Berhalangan', b.id, { status: 'Dibatalkan', kas_id: '', diperbarui: new Date().toISOString(), diputus_oleh: s.id });
  catatLog_(s, 'berhalanganBatal', b.id);
  return { success: true, message: 'Pengajuan berhalangan dibatalkan. Anda kembali terjadwal ronda.' };
}

function jokiAmbil_(d, s) {
  pastikanFitur_('joki_publik');
  const b = cari_('Berhalangan', d.id);
  if (!b || b.opsi !== 'Joki') throw Galat_('Permintaan joki tidak ditemukan.');
  if (b.status !== 'Cari Joki') throw Galat_('Maaf, permintaan ini sudah diambil orang lain.');
  if (b.user_id === s.id) throw Galat_('Ini permintaan Anda sendiri.');
  const j = cari_('Jadwal', b.jadwal_id);
  if (!j || Date.now() > rentang_(j).selesai) throw Galat_('Jadwal ini sudah lewat.');
  if (roster_(j).indexOf(s.id) >= 0) throw Galat_('Anda sudah bertugas di jadwal yang sama.');
  ubah_('Berhalangan', b.id, { status: 'Diambil', joki_id: s.id, diperbarui: new Date().toISOString() });
  catatLog_(s, 'jokiAmbil', b.id);
  return { success: true, message: 'Anda menjadi joki untuk ' + namaUser_(b.user_id) + ' pada ' + NAMA_HARI[hariKe_(j.tanggal)] + ' ' + j.tanggal + ' ' + j.jam_mulai + '. Jangan lupa absen QR di pos.' };
}

function berhalanganPutus_(d, s) {
  const b = cari_('Berhalangan', d.id);
  if (!b) throw Galat_('Data tidak ditemukan.');
  const aksi = String(d.aksi || '');
  const kini = new Date().toISOString();
  if (aksi === 'lunas') {
    if (b.opsi !== 'Denda') throw Galat_('Hanya untuk denda.');
    if (b.status === 'Lunas') return { success: true, message: 'Sudah lunas.' };
    const j = cari_('Jadwal', b.jadwal_id) || {};
    const jumlah = Number(String(d.jumlah || pengaturan_().denda_ronda || 100000).replace(/[^\d]/g, '')) || 0;
    const kas = tambah_('Kas', { id: id_('k'), tanggal: tglLokal_(Date.now()), tipe: 'Masuk', kategori: 'Denda Ronda', jumlah: jumlah,
      keterangan: 'Denda ronda ' + namaUser_(b.user_id) + ' (' + (j.tanggal || '') + ')', dicatat_oleh: s.id, dibuat: kini });
    ubah_('Berhalangan', b.id, { status: 'Lunas', kas_id: kas.id, diputus_oleh: s.id, diperbarui: kini });
    return { success: true, message: 'Denda ' + rupiah_(jumlah) + ' lunas dan masuk kas.' };
  }
  if (aksi === 'diterima') {
    if (b.opsi !== 'Konsumsi') throw Galat_('Hanya untuk konsumsi.');
    ubah_('Berhalangan', b.id, { status: 'Diterima', diputus_oleh: s.id, diperbarui: kini });
    return { success: true, message: 'Konsumsi ditandai sudah diterima.' };
  }
  if (aksi === 'setujui') {
    ubah_('Berhalangan', b.id, { status: OPSI_BH[b.opsi] === 'Disetujui' ? 'Disetujui' : b.status, diputus_oleh: s.id, diperbarui: kini });
    return { success: true, message: 'Disetujui.' };
  }
  if (aksi === 'tolak') return berhalanganBatal_(d, s);
  throw Galat_('Aksi tidak dikenal.');
}

function rupiah_(n) { return 'Rp' + String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }

// ───────────────────────── ANGGOTA: kode, impor massal, jam ronda ─────────────────────────
/** Kode anggota otomatis dari huruf regu: "Regu B" → B29 (nomor berikutnya). */
function kodeBaru_(kelompokId) {
  const k = cari_('Kelompok', kelompokId);
  const m = k ? String(k.nama).trim().match(/([A-Za-z0-9])$/) : null;
  const awal = m ? m[1].toUpperCase() : 'P';
  let maks = 0;
  baca_('Users').forEach(function (u) { const x = String(u.id).match(new RegExp('^' + awal + '(\\d+)$')); if (x) maks = Math.max(maks, Number(x[1])); });
  return awal + dua_(maks + 1);
}

function imporAnggota_(d, s) {
  const k = cari_('Kelompok', d.kelompok_id);
  if (!k) throw Galat_('Pilih regu tujuan.');
  const nama = (Array.isArray(d.nama) ? d.nama : String(d.nama || '').split(/\r?\n/))
    .map(function (n) { return String(n).replace(/^\s*\d+[.)]\s*/, '').replace(/\s+/g, ' ').trim(); }).filter(function (n) { return n.length >= 2; });
  if (!nama.length) throw Galat_('Tempel daftar nama, satu nama per baris.');
  if (nama.length > 100) throw Galat_('Maksimal 100 nama sekali impor.');
  const salt = Utilities.getUuid(), hash = hashPw_(PW_BAWAAN, salt), kini = new Date().toISOString();
  const baru = [];
  nama.forEach(function (n) {
    const id = kodeBaru_(k.id);
    const row = { id: id, nama: n.slice(0, 60), hp: '', password_hash: hash, salt: salt, peran: 'petugas', jabatan: 'Anggota Ronda', status: 'Aktif',
      kelompok_id: k.id, wajib_ganti_pw: '1', sesi_ver: '0', dibuat: kini };
    tambah_('Users', row); baru.push(id);
  });
  catatLog_(s, 'imporAnggota', k.nama + ' ' + baru.length);
  return { success: true, data: { kode: baru }, message: baru.length + ' anggota ditambahkan ke ' + k.nama + ' (kode ' + baru[0] + '–' + baru[baru.length - 1] + ', password 12345).' };
}

function jamRonda_(d, s) {
  const m = String(d.mulai || ''), e = String(d.selesai || '');
  if (!/^\d{2}:\d{2}$/.test(m) || !/^\d{2}:\d{2}$/.test(e)) throw Galat_('Format jam HH:MM, contoh 22:00.');
  const sh = sh_('PolaJadwal'), h = header_('PolaJadwal');
  baca_('PolaJadwal').forEach(function (p) { ubah_('PolaJadwal', p.id, { jam_mulai: m, jam_selesai: e }); });
  let n = 0;
  if (d.terapkan) {
    const now = Date.now();
    baca_('Jadwal').forEach(function (j) { if (rentang_(j).mulai > now) { ubah_('Jadwal', j.id, { jam_mulai: m, jam_selesai: e }); n++; } });
  }
  setPengaturan_({ jam_mulai: m, jam_selesai: e });
  catatLog_(s, 'jamRonda', m + '-' + e);
  return { success: true, message: 'Jam ronda menjadi ' + m + '–' + e + (d.terapkan ? '. ' + n + ' jadwal mendatang ikut diperbarui.' : '.') };
}


// ───────────────────────── DATA ASLI: ANGGOTA RONDA PASAR OYEHE ─────────────────────────
// Disalin dari daftar piket (7 regu). Hari jaga awal: Regu A = Senin 7 Des 2026, lalu B Selasa … G Minggu.
// Semua bisa diubah/dihapus dari Dasbor (Anggota, Regu & Pola). Kode anggota = kode masuk (mis. A06).
const DATA_OYEHE = {
  A: { hari: 'Senin', nama: ['Fahri Cell (Faisal)', 'Makassar Cell', 'Hasar (Es Buah)', 'Yaya (Matahari) / yang ditunjuk', 'Toko Normal', 'Los C 21 (Sakaria)',
    'Los C 22 (Runding)', 'Los D 11 (Yusuf)', 'Tullah', 'Andi Sol', 'Bos Rudy', 'Adella', 'Emi', 'H. Issa', 'H. Rahman Penjahit', 'Los C 1 (Lukman)',
    'Los C 2 (Angga)', 'Lahara', 'Om Rahman Surabaya Indah', 'Arifin Buton', 'Pakde Mie Ayam (Citra Abadi)', 'Bapak Nurul', 'Toko Jaya Mulya', 'Bondan',
    'Los E 6', 'Rusli'] },
  B: { hari: 'Selasa', nama: ['Los A 11', 'Pakde Soto', 'Tiar', 'H. Alam (Toko Fajar)', 'Toko Jawaro / H. Hajje', 'Los D 16 (Arifin)', 'Los C 31 (Sutriadi / Edi)',
    'Toko Rajawali / Los D 13', 'Los E 4 / E 5 (Ardi)', 'Rizky (Lapto)', 'Ustad Rifki', 'Iwan D 10', 'Timmang', 'Umar (Los C 17)', 'H. Munar (Planet Cell) Los A 1',
    'Haeril (Toko Emas Kota Bali)', 'Los C 3 (Kaspan)', 'Los C 4 (H. Sujarman)', 'Los D 2 (Ruslan)', 'Los D 3 (Laramadan)', 'Amiruddin (Kaki Lima)',
    'Pakde Darmanto', 'Anca (Faisya Cell)', 'Kota Bali (Daniel)', 'Los A 8', 'Pandi', 'Akbar', 'La Acini'] },
  C: { hari: 'Rabu', nama: ['Anto (Mutiara)', 'Genggong', 'Rustan (Azka Jaya)', 'Agus Damai', 'Galuh (Nirwana)', 'Los C 36 (H. Sutrisno)', 'H. Suhadi', 'Mas Harun',
    'Bapak Fatur', 'Toko Emas Sinar', 'Mama Ari', 'Los A 9', 'Mutiara Rezki', 'Toko Ridho', 'Mama Herman', 'Mutiara Jaya', 'Los C 9 (La Ode)', 'Latif (Kaki Lima)',
    'Rianto (Kaki Lima)', 'Los C 30 (H. Sua) / Tk. Kami', 'Bapak La Rudi', 'Mutiara Indah', 'Lahalipa (Bapak Rindi)', 'Toko Setia', 'Los A 7'] },
  D: { hari: 'Kamis', nama: ['Hamka', 'Babbu', 'Ilham Cell', 'Yogi', 'Basri', 'Pakde Sol Bambang', 'Jay Service HP', 'Anwar', 'H. Taufik', 'Uppi Service Jam',
    'H. Akke / Nabila Kids', 'Toko Emas Purnama', 'Tk. Beringin', 'Landasong', 'Aso Service HP', 'Rahmat Cell', 'Sukri Service Jam', 'Dian Ceng', 'Mas Solihin',
    'Ipul', 'Arief Baharuddin', 'Ebo', 'Rusdy (Cudi)', 'Fitra Baharuddin', 'Rosidi Terminal', 'Bapak Alif', 'La Raja'] },
  E: { hari: 'Jumat', nama: ['H. Sudirman', 'Nasrul', 'Munir', 'H. Mursalim', 'Toko Raski', 'Toko Noneta', 'Los C 37 (Sutarman)', 'Los D 15 (Irfan)', 'Andika (HP)',
    'Delavida', 'Los C 40', 'Mitra MG', 'Warsidi', 'Tk. Wika Setia', 'Los A 3 (H. Jamal)', 'Los A 6 (Evi Tailor)', 'Om Wardi (Sol Sepatu)', 'Los C 13 (Sayudi)',
    'Los C 14 (Amar / Asmaun)', 'Los D 5 (Rustam)', 'Upick (Jam)', 'Sarman', 'H. Muhajirin', 'Los C 20 (H. Mappe)', 'Bapak Liang', 'Bapak Ridwan', 'Los C 33',
    'Tk. Restu Ibu'] },
  F: { hari: 'Sabtu', nama: ['Sahar (Bapa Fadhil)', 'Toko Purnama 1', 'Abbas', 'Anci / Arya', 'Om Musa', 'H. Sarro', 'Los C 28 (Irianto Mansyur)', 'Los D 14 (Firman)',
    'H. Rosidi', 'Iwan Pisang Ijo', 'H. Daus', 'Bapa Novi', 'Los C 8', 'Tk. H. Rahim', 'Bapak Fairus', 'Aldi', 'Sultan', 'Toko Dunia Mode (Awaluddin)',
    'H. Nursaid (Toko Rajawali)', 'La Ijadi', 'Bahar Elektronik Lorong 2', 'Los C 11 (Baim)', 'Abbas (2)', 'Nasa (Aqila Cell)', 'Basori', 'H. Unding B7',
    'Sofyan C34-C35', 'Mas Dani'] },
  G: { hari: 'Minggu', nama: ['H. Daeng Azis', 'Adi (Om Kumis)', 'Hasrul (Counter)', 'Toni (Penjual Bakso)', 'Cikal', 'H. Sahar Es Buah', 'H. Mayyu', 'Lestari Papua',
    'Los C 29 (H. Hasbul)', 'Los C 26 (Eda)', 'Los D 12 (Yasser)', 'Mas Renaldi', 'Nasti', 'Rahman (Los C 15)', 'Los E 3 (Ani)', 'Wawan Elektronik', 'H. Dodi',
    'Fajar', 'Los D 8 (Herman / Adam)', 'Los D 7 (Bapak Nazar)', 'Los C 5 (Daus)', 'Los C 7 (Wawan)', 'H. Doris', 'Los D 6 (Syaiful)', 'Los D 4',
    'H. Laudus (Los C 24)', 'Hj. Nurwati (Los C 16)', 'Los A 4 (Taskiyah Cell)'] }
};
const LOKASI_OYEHE = { lat: '-3.358712', lng: '135.502266' }; // Plus Code JGR2+GW6 Pasar Oyehe, Nabire

/** Masukkan regu A–G, 190 anggota, dan pola jaga Senin–Minggu. Aman diulang (data yang sudah ada tidak digandakan). */
function imporDataOyehe_() {
  _MEMO = {};
  const set = pengaturan_();
  const mulai = set.jam_mulai || '22:00', selesai = set.jam_selesai || '05:00';
  const adaKel = {}; baca_('Kelompok').forEach(function (k) { adaKel[k.id] = 1; });
  const adaUser = {}; baca_('Users').forEach(function (u) { adaUser[u.id] = 1; });
  const adaPola = {}; baca_('PolaJadwal').forEach(function (p) { adaPola[p.hari + '|' + p.kelompok_id] = 1; });
  const warna = { A: '#0F2D52', B: '#C2410C', C: '#15803D', D: '#7C3AED', E: '#B45309', F: '#0E7490', G: '#BE123C' };
  const salt = Utilities.getUuid(), hash = hashPw_(PW_BAWAAN, salt), kini = new Date().toISOString();
  const kel = [], users = [], pola = [];
  Object.keys(DATA_OYEHE).forEach(function (h) {
    const r = DATA_OYEHE[h], kid = 'k' + h;
    if (!adaKel[kid]) kel.push({ id: kid, nama: 'Regu ' + h, warna: warna[h], catatan: 'Jaga tiap ' + r.hari });
    r.nama.forEach(function (n, i) {
      const id = h + dua_(i + 1);
      if (!adaUser[id]) users.push({ id: id, nama: n, hp: '', password_hash: hash, salt: salt, peran: 'petugas', jabatan: 'Anggota Ronda', status: 'Aktif',
        kelompok_id: kid, alamat: '', rt_rw_blok: 'Pasar Oyehe', wajib_ganti_pw: '1', sesi_ver: '0', dibuat: kini });
    });
    if (!adaPola[r.hari + '|' + kid]) pola.push({ id: id_('pj'), hari: r.hari, kelompok_id: kid, shift: 'Ronda Malam', jam_mulai: mulai, jam_selesai: selesai });
  });
  tambahBanyak_('Kelompok', kel);
  tambahBanyak_('Users', users);
  tambahBanyak_('PolaJadwal', pola);
  return { regu: kel.length, anggota: users.length, pola: pola.length };
}

// ==================================================================
//  FUNGSI EDITOR (khusus pemilik skrip — tidak bisa dipanggil dari internet)
// ==================================================================

/** Siapkan semua sheet, folder, pengaturan, akun Super Admin & data contoh. Aman dijalankan ulang. */
function setupAppEnvironment() {
  _MEMO = {}; _SS = null;
  const ss = ss_();
  if (!prop_('SPREADSHEET_ID')) setProp_('SPREADSHEET_ID', ss.getId());
  Object.keys(SKEMA).forEach(function (n) { sh_(n); });
  const awal = ss.getSheetByName('Sheet1') || ss.getSheetByName('Lembar1');
  if (awal && ss.getSheets().length > 1) ss.deleteSheet(awal);

  // Pengaturan: isi kunci yang belum ada saja (tidak menimpa pilihan admin)
  const ada = {}; baca_('Pengaturan').forEach(function (r) { ada[r.kunci] = 1; });
  const isi = {};
  Object.keys(PENGATURAN_BAWAAN).forEach(function (k) { if (!ada[k]) isi[k] = PENGATURAN_BAWAAN[k]; });
  if (!ada.kode_qr) isi.kode_qr = kodeAcak_(6);
  if (Object.keys(isi).length) setPengaturan_(isi);
  // Versi lama memakai contoh "Pasar Baru": ganti ke Pasar Oyehe bila belum diubah admin
  const lamaSet = pengaturan_();
  if (lamaSet.nama_pos === 'Pos Kamling Pasar Baru') setPengaturan_({ nama_pos: PENGATURAN_BAWAAN.nama_pos, wilayah: PENGATURAN_BAWAAN.wilayah });
  if (!lamaSet.pos_lat) setPengaturan_({ pos_lat: LOKASI_OYEHE.lat, pos_lng: LOKASI_OYEHE.lng });
  const imp = imporDataOyehe_();
  daruratBawaan_();
  rahasiaSesi_();
  folderInduk_();
  ['Story', 'Laporan', 'Absensi', 'Anggota', 'Inventaris', 'BuktiKas', 'Logo', 'Info'].forEach(function (n) { folder_(n); });

  let pesan = '';
  if (!baca_('Users').some(function (u) { return u.peran === 'superadmin'; })) {
    const pw = prop_('SA_PASSWORD_AWAL') || kodeAcak_(10);
    const salt = Utilities.getUuid();
    tambah_('Users', { id: id_('u'), nama: 'admin', hp: '', password_hash: hashPw_(pw, salt), salt: salt, peran: 'superadmin',
      jabatan: 'Super Admin', status: 'Aktif', wajib_ganti_pw: '1', sesi_ver: '0', dibuat: new Date().toISOString() });
    pesan = '\nAKUN SUPER ADMIN DIBUAT\n  Nama   : admin\n  Password sementara: ' + pw + '\n  (Wajib diganti saat masuk pertama. Jangan bagikan password ini.)';
  }
  if (!baca_('Users').some(function (u) { return u.is_demo === '1'; }) && !prop_('DEMO_DIHAPUS')) isiDataContoh_();
  naikVersi_();
  CacheService.getScriptCache().removeAll(['pub_' + versi_()]);
  Logger.log('✅ Setup SiKamling selesai.' + pesan + '\nData Pasar Oyehe: ' + imp.regu + ' regu, ' + imp.anggota + ' anggota, ' + imp.pola + ' pola jaga baru.' +
    '\nAnggota masuk dengan KODE (mis. A01) + password 12345.\nDatabase (Google Sheet): ' + ss.getUrl());
  return 'ok';
}

function daruratBawaan_() {
  if (baca_('Darurat').length) return;
  tambahBanyak_('Darurat', [['Darurat Umum (gratis)', '112', 'life'], ['Polisi', '110', 'police'], ['Pemadam Kebakaran', '113', 'fire'],
    ['Ambulans / Gawat Darurat', '119', 'medical'], ['SAR / Basarnas', '115', 'life'], ['PLN Gangguan', '123', 'bolt']]
    .map(function (x, i) { return { id: id_('d'), nama: x[0], nomor: x[1], ikon: x[2], urutan: String(i + 1), aktif: '1' }; }));
}

/**
 * SUDAH PERNAH SETUP VERSI LAMA? Jalankan fungsi ini sekali.
 * Menghapus data contoh lama (Regu A–F "Pasar Baru"), memasang 190 anggota asli Pasar Oyehe (Regu A–G),
 * pola jaga Senin–Minggu 22.00–05.00, lokasi pos Pasar Oyehe, lalu memuat data contoh baru.
 * Data yang Anda isi sendiri (bukan contoh) tidak dihapus.
 */
function pasangDataPasarOyehe() {
  ss_(); Object.keys(SKEMA).forEach(function (n) { sh_(n); });
  hapusDataContoh(true);
  _MEMO = {};
  const set = pengaturan_(), ubah = { pos_lat: LOKASI_OYEHE.lat, pos_lng: LOKASI_OYEHE.lng };
  if (!set.nama_pos || set.nama_pos === 'Pos Kamling Pasar Baru') { ubah.nama_pos = PENGATURAN_BAWAAN.nama_pos; ubah.wilayah = PENGATURAN_BAWAAN.wilayah; }
  if (set.radius_m === '150') ubah.radius_m = '200';
  ['jam_mulai', 'jam_selesai', 'denda_ronda', 'contoh_konsumsi'].forEach(function (k) { if (!set[k] || set[k] === PENGATURAN_BAWAAN[k]) ubah[k] = PENGATURAN_BAWAAN[k]; });
  setPengaturan_(ubah);
  const imp = imporDataOyehe_();
  daruratBawaan_();
  PropertiesService.getScriptProperties().deleteProperty('DEMO_DIHAPUS');
  isiDataContoh_();
  naikVersi_();
  Logger.log('✅ Data Pasar Oyehe terpasang: ' + imp.regu + ' regu, ' + imp.anggota + ' anggota, ' + imp.pola + ' pola jaga baru.\n' +
    'Anggota masuk dengan KODE (A01–G28) + password 12345.\nData contoh baru dimuat; hapus dengan hapusDataContoh bila sudah siap dipakai.');
}

/** Lupa password Super Admin? Jalankan fungsi ini, lalu baca password baru di Eksekusi → Log. */
function resetPasswordSuperadmin() {
  _MEMO = {};
  const sa = baca_('Users').filter(function (u) { return u.peran === 'superadmin'; });
  const pw = kodeAcak_(10);
  const salt = Utilities.getUuid();
  if (!sa.length) {
    tambah_('Users', { id: id_('u'), nama: 'admin', password_hash: hashPw_(pw, salt), salt: salt, peran: 'superadmin', jabatan: 'Super Admin',
      status: 'Aktif', wajib_ganti_pw: '1', sesi_ver: '0', dibuat: new Date().toISOString() });
    Logger.log('Akun super admin baru dibuat.\n  Nama: admin\n  Password sementara: ' + pw);
    return;
  }
  const u = sa[0];
  ubah_('Users', u.id, { password_hash: hashPw_(pw, salt), salt: salt, wajib_ganti_pw: '1', status: 'Aktif', sesi_ver: Number(u.sesi_ver || 0) + 1 });
  CacheService.getScriptCache().removeAll([]);
  Logger.log('🔑 Password Super Admin direset.\n  Nama   : ' + u.nama + (u.hp ? ' / ' + u.hp : '') + '\n  Password sementara: ' + pw +
    '\n  Semua sesi lama dibatalkan. Ganti password saat masuk.');
}

/** Hapus lalu isi ulang data contoh. Data asli (is_demo kosong) tidak disentuh. */
function resetDataContoh() {
  hapusDataContoh(true);
  PropertiesService.getScriptProperties().deleteProperty('DEMO_DIHAPUS');
  isiDataContoh_();
  naikVersi_();
  Logger.log('✅ Data contoh dimuat ulang. Akun contoh memakai password 12345.');
}

/** Hapus semua data contoh (jalankan sebelum aplikasi dipakai sungguhan). */
function hapusDataContoh(diam) {
  _MEMO = {};
  let total = 0;
  Object.keys(SKEMA).forEach(function (n) {
    if (SKEMA[n].indexOf('is_demo') >= 0) total += hapusJika_(n, function (r) { return r.is_demo === '1'; });
  });
  setProp_('DEMO_DIHAPUS', '1');
  naikVersi_();
  if (!diam) Logger.log('🧹 ' + total + ' baris data contoh dihapus. Data asli tetap aman.');
  return total;
}

/** Buka kunci login yang terkunci 10 menit karena salah password. */
function bukaKunciLogin() {
  CacheService.getScriptCache().removeAll(baca_('Users').map(function (u) {
    return ['lk_' + hmac_(String(u.nama).toLowerCase(), 'lk').slice(0, 20), 'lk_' + hmac_(String(u.hp).toLowerCase(), 'lk').slice(0, 20)];
  }).reduce(function (a, b) { return a.concat(b); }, []));
  Logger.log('🔓 Kunci login dibuka.');
}

// ───────────────────────── DATA CONTOH ─────────────────────────
function isiDataContoh_() {
  _MEMO = {};
  const now = Date.now();
  const hariIni = tglLokal_(now);
  const D = '1';
  const salt = Utilities.getUuid();
  const hash = hashPw_(PW_BAWAAN, salt); // semua akun contoh: password 12345
  const ava = function (n) { return 'https://i.pravatar.cc/240?img=' + n; };
  const foto = function (seed) { return 'https://picsum.photos/seed/' + seed + '/720/960'; };

  // Akun contoh (koordinator & warga). Anggota ronda memakai data asli Pasar Oyehe (A01–G28).
  if (!cari_('Kelompok', 'kA')) imporDataOyehe_();
  _MEMO = {};
  tambahBanyak_('Users', [
    { id: 'uKoor', nama: 'Pak Agus Koordinator', hp: '081200000001', peran: 'koordinator', jabatan: 'Koordinator Ronda', foto: ava(12) },
    { id: 'uWarga', nama: 'Ibu Maria Warga', hp: '081200000099', peran: 'warga', jabatan: 'Pedagang', foto: ava(47), alamat: 'Lapak B-12' }
  ].map(function (u) {
    return Object.assign({ password_hash: hash, salt: salt, status: 'Aktif', wajib_ganti_pw: '0', sesi_ver: '0', dibuat: new Date(now).toISOString(),
      rt_rw_blok: 'Pasar Oyehe', kontak_darurat_nama: 'Keluarga', kontak_darurat_hp: '081299990000', is_demo: D }, u);
  }));
  // Jadwal 14 hari ke belakang (contoh) + 14 hari ke depan (asli, dari pola)
  buatDariPola_(tambahHari_(hariIni, -14), tambahHari_(hariIni, -1), true);
  buatDariPola_(hariIni, tambahHari_(hariIni, 13));
  _MEMO = {};
  // Absensi contoh untuk shift yang sudah lewat + shift berjalan
  const absen = [];
  const jadwal = baca_('Jadwal');
  jadwal.forEach(function (j) {
    const r = rentang_(j);
    if (r.mulai > now) return;
    roster_(j).forEach(function (uid, i) {
      const acak = (j.id.charCodeAt(j.id.length - 1) + i) % 10;
      if (r.selesai > now && i % 4 === 3) return; // shift berjalan: satu orang belum hadir
      if (acak === 0) return; // alpa
      const telat = acak === 1 ? 25 : 0;
      const masuk = r.mulai - 10 * 60000 + telat * 60000;
      absen.push({ id: id_('a'), jadwal_id: j.id, user_id: uid, masuk_waktu: new Date(masuk).toISOString(), masuk_foto: '', masuk_lat: '', masuk_lng: '',
        keluar_waktu: r.selesai < now ? new Date(r.selesai + 5 * 60000).toISOString() : '', status: telat ? 'Terlambat' : (acak === 2 ? 'Izin' : 'Hadir'),
        menit_terlambat: String(telat), catatan: acak === 2 ? 'Sakit' : '', is_demo: D });
    });
  });
  tambahBanyak_('Absensi', absen.filter(function (a) { return a.status !== 'Izin' || true; }).map(function (a) { if (a.status === 'Izin') { a.masuk_waktu = ''; a.keluar_waktu = ''; } return a; }));

  // Story contoh pada shift terakhir yang sudah dimulai
  const lalu = jadwal.filter(function (j) { return rentang_(j).mulai <= now; }).sort(function (a, b) { return rentang_(b).mulai - rentang_(a).mulai; });
  const capt = ['Patroli lorong pasar, situasi aman', 'Cek gerbang barat, gembok terpasang', 'Pos utama siaga', 'Lampu jalan Blok C padam, sudah dilaporkan', 'Pengecekan lapak ikan', 'Patroli parkiran motor'];
  const story = [];
  lalu.slice(0, 3).forEach(function (j, ji) {
    const ros = roster_(j); const r = rentang_(j);
    for (let i = 0; i < 2; i++) story.push({ id: id_('s'), jadwal_id: j.id, kelompok_id: j.kelompok_id, user_id: ros[i] || ros[0],
      waktu: new Date(Math.min(now - 60000 * (ji * 7 + i + 1), r.mulai + (i + 1) * 40 * 60000)).toISOString(), media_url: foto('ronda' + ji + i), tipe: 'foto',
      caption: capt[(ji * 2 + i) % capt.length], tampil: '1', is_demo: D });
  });
  tambahBanyak_('Story', story);

  // Laporan
  const L = [
    ['Orang Mencurigakan', 'Dua orang mondar-mandir di parkiran motor sambil memeriksa jok.', 'Parkiran motor timur', 'Selesai', 'A02'],
    ['Pencurian/Kehilangan', 'Timbangan lapak sayur hilang saat ditinggal sholat.', 'Lapak B-07', 'Diproses', 'B10'],
    ['Keributan', 'Cekcok antar pembeli soal tempat parkir.', 'Gerbang utama', 'Selesai', 'A03'],
    ['Kebakaran', 'Korsleting listrik kecil di kios pulsa, sudah dipadamkan APAR.', 'Kios C-03', 'Selesai', 'C17'],
    ['Kecelakaan', 'Motor terpeleset di jalan basah depan pasar ikan.', 'Depan pasar ikan', 'Diproses', 'C18'],
    ['Gangguan Lainnya', 'Lampu jalan Blok C padam, lorong gelap.', 'Lorong Blok C', 'Baru', ''],
    ['Laporan Cepat', 'Ada anjing liar agresif dekat lapak daging.', 'Lapak daging', 'Baru', ''],
    ['Orang Mencurigakan', 'Mobil boks parkir lama tanpa sopir.', 'Jalan belakang pasar', 'Ditolak', 'A04']
  ];
  const lap = [], log = [];
  L.forEach(function (x, i) {
    const t = new Date(now - (i * 2 + 1) * 86400000 / 2).toISOString();
    const id = 'Ldemo' + i;
    lap.push({ id: id, jenis: x[0], keterangan: x[1], media_url: i < 3 ? foto('lapor' + i) : '', media_tipe: i < 3 ? 'foto' : '', lat: '', lng: '', lokasi_teks: x[2],
      waktu_kejadian: t, pelapor_id: i % 2 ? 'uWarga' : 'B0' + (i + 1), status: x[3], petugas_id: x[4], dibuat: t, diperbarui: t, is_demo: D });
    log.push({ id: id_('g'), laporan_id: id, waktu: t, user_id: i % 2 ? 'uWarga' : 'B0' + (i + 1), aksi: 'Laporan dibuat', catatan: '', is_demo: D });
    if (x[4]) log.push({ id: id_('g'), laporan_id: id, waktu: new Date(Date.parse(t) + 600000).toISOString(), user_id: 'uKoor', aksi: 'Ditugaskan ke ' + namaUser_(x[4]), catatan: '', is_demo: D });
    if (x[3] === 'Selesai') log.push({ id: id_('g'), laporan_id: id, waktu: new Date(Date.parse(t) + 3600000).toISOString(), user_id: x[4], aksi: 'Status → Selesai', catatan: 'Sudah ditangani di lokasi.', is_demo: D });
  });
  tambahBanyak_('Laporan', lap);
  tambahBanyak_('LaporanLog', log);

  tambahBanyak_('SOS', [
    { id: id_('S'), user_id: 'uWarga', jenis: 'Medis', waktu: new Date(now - 5 * 86400000).toISOString(), status: 'Selesai', ditangani_oleh: 'A01', waktu_tangani: new Date(now - 5 * 86400000 + 300000).toISOString(), catatan: 'Pedagang pingsan, dibawa ke puskesmas.', is_demo: D },
    { id: id_('S'), user_id: 'B12', jenis: 'Kejahatan', waktu: new Date(now - 9 * 86400000).toISOString(), status: 'Palsu', ditangani_oleh: 'uKoor', waktu_tangani: new Date(now - 9 * 86400000 + 120000).toISOString(), catatan: 'Tidak sengaja tertekan.', is_demo: D }
  ]);

  tambahBanyak_('Pengumuman', [
    { id: id_('i'), kategori: 'Peringatan', judul: 'Portal Gerbang Blok C ditutup pukul 23.00', isi: 'Warga dan pedagang yang pulang di atas jam 23.00 harap melintas lewat Pos Utama.', penting: '1', penulis_id: 'uKoor', dibuat: new Date(now - 900000).toISOString() },
    { id: id_('i'), kategori: 'Pengumuman', judul: 'Pengecekan lampu jalan & senter pos', isi: '4 unit HT baru sudah siap dipinjam petugas piket mulai malam ini.', penting: '0', penulis_id: 'uKoor', dibuat: new Date(now - 3 * 3600000).toISOString() },
    { id: id_('i'), kategori: 'Info Keamanan', judul: 'Waspada modus hipnotis di area pasar', isi: 'Jangan melayani orang asing yang mengajak bicara sambil memegang bahu. Segera hubungi petugas.', penting: '0', penulis_id: 'uKoor', dibuat: new Date(now - 86400000).toISOString() },
    { id: id_('i'), kategori: 'Pengumuman', judul: 'Rapat evaluasi keamanan bulanan', isi: 'Sabtu pukul 19.30 di Pos Utama. Seluruh ketua regu wajib hadir.', penting: '0', penulis_id: 'uKoor', dibuat: new Date(now - 2 * 86400000).toISOString() },
    { id: id_('i'), kategori: 'Info Keamanan', judul: 'Simpan nomor darurat di HP Anda', isi: 'Buka menu Darurat di aplikasi ini, ketuk nomor untuk langsung menelepon.', penting: '0', penulis_id: 'uKoor', dibuat: new Date(now - 4 * 86400000).toISOString() }
  ].map(function (x) { x.gambar = ''; x.is_demo = D; return x; }));

  tambahBanyak_('Inventaris', [
    ['Senter LED', 'Penerangan', 8, 'Baik'], ['HT Baofeng', 'Komunikasi', 6, 'Baik'], ['Jas Hujan', 'Perlengkapan', 10, 'Baik'], ['Kotak P3K', 'Kesehatan', 2, 'Baik'],
    ['Motor Patroli', 'Kendaraan', 1, 'Rusak Ringan'], ['Buku Inventaris', 'Administrasi', 1, 'Baik'], ['Pentungan', 'Perlengkapan', 6, 'Baik'],
    ['Peluit', 'Perlengkapan', 12, 'Baik'], ['APAR 3 kg', 'Keselamatan', 3, 'Baik'], ['Rompi Reflektor', 'Perlengkapan', 10, 'Baik']
  ].map(function (x, i) { return { id: 'bdemo' + i, nama: x[0], kategori: x[1], jumlah: String(x[2]), kondisi: x[3], foto: '', lokasi: 'Pos Utama', catatan: '', is_demo: D }; }));
  tambahBanyak_('Peminjaman', [
    { id: id_('m'), barang_id: 'bdemo1', peminjam_id: 'A01', jumlah: '2', waktu_pinjam: new Date(now - 3 * 3600000).toISOString(), is_demo: D },
    { id: id_('m'), barang_id: 'bdemo0', peminjam_id: 'A02', jumlah: '1', waktu_pinjam: new Date(now - 2 * 86400000).toISOString(), waktu_kembali: new Date(now - 2 * 86400000 + 6 * 3600000).toISOString(), kondisi_kembali: 'Baik', is_demo: D }
  ]);

  // Warga & iuran 3 bulan
  const namaKK = ['Ibu Maria', 'Pak Daeng', 'Ibu Sri', 'Pak Yakob', 'Ibu Fatimah', 'Pak Simon', 'Ibu Ani', 'Pak Lambert', 'Ibu Wati', 'Pak Habel',
    'Ibu Ros', 'Pak Usman', 'Ibu Kristina', 'Pak Hasan', 'Ibu Yuli', 'Pak Natan', 'Ibu Dewi', 'Pak Rahmat', 'Ibu Agustina', 'Pak Kornelis',
    'Ibu Nur', 'Pak Paulus', 'Ibu Siti', 'Pak Andreas', 'Ibu Lina', 'Pak Benny', 'Ibu Marta', 'Pak Ismail', 'Ibu Ester', 'Pak Tomas'];
  const warga = namaKK.map(function (n, i) { return { id: 'wdemo' + i, nama_kk: n, no_rumah_lapak: 'ABC'.charAt(i % 3) + '-' + dua_(i + 1), rt_rw_blok: 'Blok ' + 'ABC'.charAt(i % 3), hp: '08130000' + dua_(i) + '00', iuran_bulanan: '20000', status: 'Aktif', is_demo: D }; });
  tambahBanyak_('Warga', warga);
  const kas = [], iuran = [];
  for (let b = 2; b >= 0; b--) {
    const per = tambahBulan_(hariIni.slice(0, 7), -b);
    warga.forEach(function (w, i) {
      if (b === 0 && i % 3 === 0) return;
      if (b === 1 && i % 7 === 0) return;
      const kid = id_('k');
      kas.push({ id: kid, tanggal: per + '-05', tipe: 'Masuk', kategori: 'Iuran', jumlah: '20000', keterangan: 'Iuran ' + w.nama_kk + ' ' + per, dicatat_oleh: 'uKoor', dibuat: new Date(now).toISOString(), is_demo: D });
      iuran.push({ id: id_('i'), warga_id: w.id, periode: per, jumlah: '20000', tgl_bayar: per + '-05', dicatat_oleh: 'uKoor', kas_id: kid, is_demo: D });
    });
    kas.push({ id: id_('k'), tanggal: per + '-10', tipe: 'Keluar', kategori: 'Operasional', jumlah: '150000', keterangan: 'Kopi, gula & konsumsi ronda', dicatat_oleh: 'uKoor', dibuat: new Date(now).toISOString(), is_demo: D });
    kas.push({ id: id_('k'), tanggal: per + '-12', tipe: 'Keluar', kategori: 'Operasional', jumlah: '75000', keterangan: 'Token listrik pos', dicatat_oleh: 'uKoor', dibuat: new Date(now).toISOString(), is_demo: D });
  }
  const bulanLalu = tambahBulan_(hariIni.slice(0, 7), -1);
  kas.push({ id: id_('k'), tanggal: bulanLalu + '-15', tipe: 'Keluar', kategori: 'Perlengkapan', jumlah: '480000', keterangan: 'Beli 4 unit senter LED', dicatat_oleh: 'uKoor', dibuat: new Date(now).toISOString(), is_demo: D });
  kas.push({ id: id_('k'), tanggal: bulanLalu + '-20', tipe: 'Masuk', kategori: 'Dana Bantuan', jumlah: '1000000', keterangan: 'Bantuan pengelola pasar', dicatat_oleh: 'uKoor', dibuat: new Date(now).toISOString(), is_demo: D });
  tambahBanyak_('Kas', kas);
  tambahBanyak_('Iuran', iuran);

  tambahBanyak_('Pesan', [
    ['umum', 'uKoor', 'Selamat malam rekan-rekan. Malam ini fokus patroli parkiran timur ya.'],
    ['umum', 'A01', 'Siap, Pak. Regu A sudah di pos.'],
    ['k-kA', 'A02', 'HT nomor 3 baterainya lemah, tolong dicas.'],
    ['umum', 'B09', 'Regu B besok siap.']
  ].map(function (x, i) { return { id: id_('p'), ruang: x[0], user_id: x[1], isi: x[2], waktu: new Date(now - (4 - i) * 1800000).toISOString(), is_demo: D }; }));

  // Contoh berhalangan: joki dicari, diwakili, denda, konsumsi (pada jadwal mendatang)
  _MEMO = {};
  const depan = baca_('Jadwal').filter(function (j) { return rentang_(j).mulai > now; }).sort(function (a, b) { return rentang_(a).mulai - rentang_(b).mulai; });
  const bh = [];
  depan.slice(0, 4).forEach(function (j, i) {
    const ros = roster_(j);
    if (ros.length < 6) return;
    const contoh = [
      { opsi: 'Joki', user_id: ros[2], status: 'Cari Joki', imbalan: 'Rp50.000 + kopi', alasan: 'Antar keluarga berobat ke Jayapura' },
      { opsi: 'Perwakilan', user_id: ros[3], status: 'Disetujui', perwakilan_nama: 'Anak saya (Rian)', alasan: 'Ada acara keluarga' },
      { opsi: 'Denda', user_id: ros[4], status: 'Menunggu Bayar', alasan: 'Sakit' },
      { opsi: 'Konsumsi', user_id: ros[5], status: 'Menunggu', konsumsi: 'Gorengan 30 biji + kopi 1 termos', alasan: 'Jaga toko sampai malam' }
    ][i];
    if (contoh) bh.push(Object.assign({ id: id_('b'), jadwal_id: j.id, dibuat: new Date(now - 3600000).toISOString(), diperbarui: new Date(now - 3600000).toISOString(), is_demo: D }, contoh));
  });
  tambahBanyak_('Berhalangan', bh);
  _MEMO = {};
}

function tambahBulan_(ym, n) {
  const p = ym.split('-').map(Number);
  const d = new Date(Date.UTC(p[0], p[1] - 1 + n, 1));
  return d.getUTCFullYear() + '-' + dua_(d.getUTCMonth() + 1);
}
