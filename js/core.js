/* =====================================================================
   SiKamling — inti aplikasi: API, cache, splash, router, lembar, toast,
   PWA (Install), tema, sesi, denyut SOS, kamera & lokasi.
   ===================================================================== */
(function () {
  'use strict';
  const C = window.SIKAMLING_CONFIG || {};
  const DEMO = !C.GAS_URL;
  const P = 'skm:v1:';
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));

  const App = window.App = {
    C, DEMO, $, $$,
    state: { pub: null, pubFresh: false, user: null, token: null, denyut: null, admin: null },
    halaman: {}, aksi: {}, u: {}
  };

  // ───────── Penyimpanan lokal ─────────
  App.simpan = (k, v) => { try { localStorage.setItem(P + k, JSON.stringify(v)); } catch (e) { /* penuh/terlarang: abaikan */ } };
  App.baca = (k, d) => { try { const v = localStorage.getItem(P + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
  App.hapus = (k) => { try { localStorage.removeItem(P + k); } catch (e) {} };

  // ───────── Utilitas tampilan ─────────
  const u = App.u;
  u.esc = (s) => String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  u.ico = (n, cls) => {
    const d = (window.IKON || {})[n] || (window.IKON || {}).shield || '';
    if (d && typeof d === 'object') return `<svg class="ikon ${cls || ''}" viewBox="${d.vb}" aria-hidden="true">${d.p}</svg>`;
    return `<svg class="ikon ${cls || ''}" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  };
  u.inisial = (n) => String(n || '?').replace(/^(pak|bu|ibu|mas|mbak|bpk)\.?\s+/i, '').split(/\s+/).filter(Boolean).slice(0, 2).map((x) => x[0]).join('').toUpperCase() || '?';
  u.aman = (url) => /^(https?:|data:image\/|data:video\/|blob:|assets\/)/i.test(String(url || '')) ? String(url) : '';
  u.ava = (o, cls) => {
    o = o || {};
    const url = u.aman(o.foto);
    const ini = u.esc(u.inisial(o.nama));
    return `<span class="ava ${cls || ''}" data-ini="${ini}">${url ? `<img src="${u.esc(url)}" alt="" loading="lazy" onerror="this.parentNode.textContent=this.parentNode.dataset.ini">` : ini}</span>`;
  };
  u.gambar = (url, alt, cls) => {
    const s = u.aman(url);
    if (!s) return '';
    return `<img src="${u.esc(s)}" alt="${u.esc(alt || '')}" class="${cls || ''}" loading="lazy" onerror="this.style.visibility='hidden'">`;
  };
  App.zonaJam = () => ({ WIB: 7, WITA: 8, WIT: 9 }[App.set('zona')] || 9);
  App.zona = () => App.set('zona') || 'WIT';
  const geser = (ms) => new Date(ms + App.zonaJam() * 3600000);
  const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const BULAN_P = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  u.BULAN_P = BULAN_P; u.HARI = HARI;
  u.ymd = (ms) => { const d = geser(ms === undefined ? Date.now() : ms); return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0'); };
  u.hariIni = () => u.ymd(Date.now());
  u.tambahHari = (ymd, n) => { const p = ymd.split('-').map(Number); const d = new Date(Date.UTC(p[0], p[1] - 1, p[2] + n)); return d.toISOString().slice(0, 10); };
  u.hariDari = (ymd) => { const p = ymd.split('-').map(Number); return HARI[new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDay()]; };
  u.tgl = (v, panjang) => {
    if (!v) return '-';
    let d;
    if (/^\d{4}-\d{2}-\d{2}$/.test(v)) { const p = v.split('-').map(Number); d = new Date(Date.UTC(p[0], p[1] - 1, p[2])); }
    else { const ms = Date.parse(v); if (isNaN(ms)) return u.esc(v); d = geser(ms); }
    const s = d.getUTCDate() + ' ' + BULAN[d.getUTCMonth()] + ' ' + d.getUTCFullYear();
    return panjang ? HARI[d.getUTCDay()] + ', ' + s : s;
  };
  u.jam = (iso) => { const ms = Date.parse(iso); if (isNaN(ms)) return '-'; const d = geser(ms); return String(d.getUTCHours()).padStart(2, '0') + '.' + String(d.getUTCMinutes()).padStart(2, '0'); };
  u.tglJam = (iso) => (iso ? u.tgl(iso) + ' · ' + u.jam(iso) : '-');
  u.jamTeks = (hhmm) => String(hhmm || '').replace(':', '.');
  u.bulanNama = (ym) => { const p = String(ym).split('-'); return BULAN_P[Number(p[1]) - 1] + ' ' + p[0]; };
  u.relatif = (iso) => {
    const ms = Date.parse(iso); if (isNaN(ms)) return '';
    const s = Math.round((Date.now() - ms) / 1000);
    if (s < 60) return 'baru saja';
    if (s < 3600) return Math.floor(s / 60) + ' menit lalu';
    if (s < 86400) return Math.floor(s / 3600) + ' jam lalu';
    if (s < 172800) return 'kemarin';
    if (s < 604800) return Math.floor(s / 86400) + ' hari lalu';
    return u.tgl(iso);
  };
  u.rupiah = (n) => 'Rp ' + (Math.round(Number(n) || 0)).toLocaleString('id-ID');
  u.hp62 = (hp) => { let h = String(hp || '').replace(/\D/g, ''); if (h[0] === '0') h = '62' + h.slice(1); return h; };
  u.wa = (hp, teks) => 'https://wa.me/' + u.hp62(hp) + (teks ? '?text=' + encodeURIComponent(teks) : '');
  u.tel = (n) => 'tel:' + String(n || '').replace(/[^\d+]/g, '');
  u.peta = (lat, lng) => 'https://www.google.com/maps?q=' + encodeURIComponent(lat + ',' + lng);
  u.salam = () => { const h = geser(Date.now()).getUTCHours(); return h < 11 ? 'Selamat Pagi' : h < 15 ? 'Selamat Siang' : h < 18 ? 'Selamat Sore' : 'Selamat Malam'; };
  u.debounce = (fn, ms) => { let t; return function () { const a = arguments; clearTimeout(t); t = setTimeout(() => fn.apply(this, a), ms); }; };
  u.kosong = (teks, ikon) => `<div class="kosong">${u.ico(ikon || 'info')}<p>${u.esc(teks)}</p></div>`;
  u.lencanaStatus = (st) => {
    const m = { Hadir: ['sukses', 'check'], Terlambat: ['awas', 'schedule'], Izin: ['info', 'event'], Alpa: ['galat', 'cancel'], 'Belum hadir': ['', ''],
      Baru: ['aksen', ''], Diproses: ['info', ''], Selesai: ['sukses', ''], Ditolak: ['', ''], Aktif: ['galat', ''], Ditangani: ['awas', ''], Palsu: ['', ''],
      Disetujui: ['sukses', ''], 'Menunggu Rekan': ['awas', ''], 'Menunggu Koordinator': ['awas', ''], Menunggu: ['awas', ''], Nonaktif: ['', ''],
      Lunas: ['sukses', ''], Belum: ['galat', ''], Diwakili: ['info', 'people'], Konsumsi: ['info', 'storefront'], Denda: ['sukses', 'money'],
      'Belum bayar denda': ['awas', 'money'], 'Cari joki': ['aksen', 'swap'], 'Cari Joki': ['aksen', 'swap'], Diambil: ['sukses', 'swap'], Diterima: ['sukses', ''],
      'Menunggu Bayar': ['awas', ''], Dibatalkan: ['', ''], Baik: ['sukses', ''], 'Rusak Ringan': ['awas', ''], 'Rusak Berat': ['galat', ''], Hilang: ['galat', ''] }[st] || ['', ''];
    return `<span class="badge ${m[0]}">${m[1] ? u.ico(m[1]) : ''}${u.esc(st)}</span>`;
  };

  // ───────── Data publik & pengaturan ─────────
  App.pub = () => App.state.pub || {};
  App.set = (k) => { const p = App.pub().pengaturan || {}; return p[k] !== undefined ? p[k] : ''; };
  App.json = (t, d) => { try { return t ? (typeof t === 'string' ? JSON.parse(t) : t) : d; } catch (e) { return d; } };
  App.fitur = (k) => { const f = App.pub().fitur; return !f || f[k] !== false; };
  App.namaKelompok = (id) => ((App.pub().kelompok || []).find((k) => k.id === id) || {}).nama || '-';
  App.anggota = (id) => (App.pub().anggota || []).find((a) => a.id === id) || null;

  // ───────── API ─────────
  async function kirim(body) {
    if (DEMO) { await App.demoSiap; return App.demoApi(body); }
    const r = await fetch(C.GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body), redirect: 'follow' });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }
  App.api = async function (action, data, opsi) {
    opsi = opsi || {};
    let res;
    try {
      res = await kirim({ action, token: App.state.token, data: data || {} });
    } catch (e) {
      res = { success: false, message: navigator.onLine === false ? 'Tidak ada koneksi internet. Periksa jaringan Anda.' : 'Gagal menghubungi server. Coba lagi.' };
    }
    if (!res || typeof res !== 'object') res = { success: false, message: 'Jawaban server tidak dikenali.' };
    if (!res.success && res.code === 'SESI_HABIS') {
      App.auth.keluarLokal();
      if (!opsi.diam) { App.toast('Sesi berakhir. Silakan masuk lagi.', 'galat'); App.pergi('#/masuk'); }
    } else if (!res.success && res.code === 'GANTI_PW') {
      App.pergi('#/ganti-password');
    } else if (!res.success && !opsi.diam && res.message) {
      App.toast(res.message, 'galat');
    }
    return res;
  };

  async function ambilPublik() {
    if (DEMO) { await App.demoSiap; return App.demoApi({ action: 'public' }); }
    if (window.__pubP) { const p = window.__pubP; window.__pubP = null; try { return await p; } catch (e) { /* ulangi di bawah */ } }
    const r = await fetch(C.GAS_URL + '?action=public', { cache: 'no-store' });
    return r.json();
  }

  App.terapkanPublik = function (data) {
    App.state.pub = data;
    App.simpan('pub', data);
    App.simpan('pubT', Date.now());
    const s = data.pengaturan || {};
    const boot = { primer: s.warna_primer, aksen: s.warna_aksen, nama: s.nama_app, judul: (s.nama_app || 'SiKamling') + ' — ' + (s.nama_pos || ''),
      logo: s.logo_url, segar: Number(s.cache_segar_detik === '' ? 120 : s.cache_segar_detik) };
    App.simpan('boot', boot);
    App.terapkanTema(boot);
    App.pwa.manifest();
  };

  /** Muat data publik terbaru. diam=true → tanpa toast, render ulang hanya bila versi berubah. */
  App.muatPublik = async function (opsi) {
    opsi = opsi || {};
    try {
      const res = await ambilPublik();
      if (!res || !res.success) throw new Error((res && res.message) || 'gagal');
      const lama = App.state.pub;
      App.terapkanPublik(res.data);
      App.state.pubFresh = true;
      if (opsi.render !== false && (!lama || lama.versi !== res.data.versi || opsi.paksa || lama.hariIni !== res.data.hariIni)) App.segarkan();
      return true;
    } catch (e) {
      if (!opsi.diam) App.toast('Gagal memuat data terbaru.', 'galat');
      return false;
    }
  };

  App.terapkanTema = function (b) {
    const d = document.documentElement;
    if (b.primer && /^#[0-9a-f]{6}$/i.test(b.primer)) d.style.setProperty('--primer', b.primer);
    if (b.aksen && /^#[0-9a-f]{6}$/i.test(b.aksen)) d.style.setProperty('--aksen', b.aksen);
    if (b.judul) document.title = b.judul;
    const m = $('meta[name=theme-color]'); if (m && b.primer) m.setAttribute('content', b.primer);
    const t = $('meta[name=apple-mobile-web-app-title]'); if (t && b.nama) t.setAttribute('content', b.nama);
  };
  App.gantiTema = function () {
    const d = document.documentElement;
    const baru = d.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    d.setAttribute('data-theme', baru);
    try { localStorage.setItem(P + 'tema', baru); } catch (e) {}
    App.segarkan();
  };

  // ───────── Splash berbasis status nyata ─────────
  App.splash = {
    el: () => $('#splash'),
    step(pct, msg) {
      const bar = $('#splashBar'); if (bar) bar.style.width = Math.max(8, Math.min(100, pct)) + '%';
      if (msg) { const m = $('#splashMsg'); if (m) m.textContent = msg; }
    },
    selesai() {
      const el = this.el(); if (!el || el.dataset.selesai) return;
      el.dataset.selesai = '1'; clearTimeout(this._t1); clearTimeout(this._t2);
      this.step(100);
      el.classList.add('pudar');
      setTimeout(() => { el.remove(); document.dispatchEvent(new Event('siap')); }, 420);
    },
    gagal(msg) {
      const el = this.el(); if (!el) return;
      el.classList.add('gagal');
      this.step(100, msg || 'Gagal memuat data. Periksa koneksi lalu coba lagi.');
      const b = $('#splashUlang');
      if (b) b.onclick = () => { el.classList.remove('gagal'); this.step(10, 'Mencoba lagi…'); mulaiData(true); };
    },
    pantau() {
      this._t1 = setTimeout(() => this.step(45, 'Koneksi lambat, masih memuat…'), 6000);
      this._t2 = setTimeout(() => this.step(60, 'Sinyal lemah. Tunggu sebentar lagi…'), 14000);
    }
  };

  // ───────── Toast ─────────
  App.toast = function (teks, jenis, ms) {
    const wadah = $('#toasts'); if (!wadah || !teks) return;
    const t = document.createElement('div');
    t.className = 'toast ' + (jenis || '');
    t.setAttribute('role', jenis === 'galat' ? 'alert' : 'status');
    t.innerHTML = (jenis === 'sukses' ? u.ico('check') : jenis === 'galat' ? u.ico('warning') : '') + '<span>' + u.esc(teks) + '</span>';
    wadah.appendChild(t);
    setTimeout(() => { t.style.transition = 'opacity .3s'; t.style.opacity = '0'; setTimeout(() => t.remove(), 320); }, ms || (jenis === 'galat' ? 4200 : 2800));
  };

  // ───────── Lembar (pop-up) — selalu ada tombol X, klik di luar hanya menggoyang ─────────
  App.lembar = {
    tumpuk: [],
    buka(o) {
      o = o || {};
      const lapis = document.createElement('div');
      lapis.className = 'lapis';
      const kaki = o.kaki ? `<div class="lembar-kaki">${o.kaki}</div>` : '';
      const kepala = o.judul
        ? `<div class="lembar-kepala"><h3>${u.esc(o.judul)}</h3><button type="button" class="btn btn-ikon btn-hantu" data-tutup aria-label="Tutup">${u.ico('close')}</button></div>`
        : `<button type="button" class="btn btn-ikon x-lepas" data-tutup aria-label="Tutup">${u.ico('close')}</button>`;
      lapis.innerHTML = `<div class="lembar ${o.penuh ? 'penuh' : ''} ${o.lebar ? 'lebar' : ''} ${o.gelap ? 'gelap' : ''} ${o.kelas || ''}" role="dialog" aria-modal="true" aria-label="${u.esc(o.judul || 'Jendela')}">
        ${kepala}<div class="lembar-isi ${o.tanpaPadding ? 'tanpa-pad' : ''}" ${o.tanpaPadding ? 'style="padding:0"' : ''}>${o.isi || ''}</div>${kaki}</div>`;
      const lembar = lapis.firstElementChild;
      lapis.addEventListener('click', (e) => {
        if (e.target === lapis) { lembar.classList.remove('goyang'); void lembar.offsetWidth; lembar.classList.add('goyang'); }
        if (e.target.closest('[data-tutup]')) this.tutup(lapis);
      });
      lapis._opsi = o;
      $('#lembar-akar').appendChild(lapis);
      this.tumpuk.push(lapis);
      document.body.style.overflow = 'hidden';
      if (o.setelah) o.setelah(lembar, lapis);
      const f = lembar.querySelector('[autofocus]'); if (f) setTimeout(() => f.focus(), 60);
      return lapis;
    },
    tutup(lapis) {
      lapis = lapis || this.tumpuk[this.tumpuk.length - 1];
      if (!lapis) return;
      this.tumpuk = this.tumpuk.filter((x) => x !== lapis);
      if (lapis._opsi && lapis._opsi.saatTutup) { try { lapis._opsi.saatTutup(); } catch (e) {} }
      lapis.remove();
      if (!this.tumpuk.length) {
        document.body.style.overflow = '';
        if (App._tundaSegar) { App._tundaSegar = false; App.segarkan(); }
      }
    },
    tutupSemua() { while (this.tumpuk.length) this.tutup(); }
  };
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && App.lembar.tumpuk.length) App.lembar.tutup(); });

  /** Dialog konfirmasi yang menyebut akibatnya. */
  App.konfirmasi = function (o) {
    return new Promise((res) => {
      let ok = false;
      App.lembar.buka({
        judul: o.judul || 'Yakin?',
        isi: `<p>${o.teks || ''}</p>`,
        kaki: `<button class="btn btn-garis" data-tutup>Batal</button><button class="btn ${o.bahaya ? 'btn-sos' : 'btn-primer'}" data-ok>${u.esc(o.ya || 'Ya, lanjutkan')}</button>`,
        setelah(el, lapis) { el.querySelector('[data-ok]').onclick = () => { ok = true; App.lembar.tutup(lapis); }; },
        saatTutup() { res(ok); }
      });
    });
  };

  /** Tombol sibuk: tampilkan putaran dan nonaktifkan selama proses. */
  App.sibuk = async function (btn, fn) {
    if (!btn) return fn();
    if (btn.disabled) return;
    const asli = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<span class="spin" aria-hidden="true"></span> ' + (btn.dataset.sibuk || 'Memproses…');
    try { return await fn(); } finally { if (btn.isConnected) { btn.disabled = false; btn.innerHTML = asli; } }
  };

  App.bacaForm = function (el) {
    const o = {};
    $$('[name]', el).forEach((i) => {
      if (i.type === 'checkbox') o[i.name] = i.checked ? '1' : '0';
      else if (i.type === 'radio') { if (i.checked) o[i.name] = i.value; }
      else if (i.type !== 'file') o[i.name] = i.value.trim();
    });
    return o;
  };

  // ───────── Sesi ─────────
  App.auth = {
    level() { const p = (App.state.user || {}).peran; return { warga: 1, petugas: 2, koordinator: 3, superadmin: 4 }[p] || 0; },
    masuk(token, user) {
      App.state.token = token; App.state.user = user;
      App.simpan('token', token); App.simpan('user', user);
      App.denyut.mulai();
    },
    perbaruiUser(user) { App.state.user = Object.assign({}, App.state.user, user); App.simpan('user', App.state.user); },
    keluarLokal() {
      App.state.token = null; App.state.user = null; App.state.admin = null; App.state.denyut = null; App.state.riwayat = null;
      App.hapus('token'); App.hapus('user'); App.hapus('admin');
      App.denyut.henti();
    },
    async keluar() {
      const ok = await App.konfirmasi({ judul: 'Keluar dari akun?', teks: 'Anda perlu memasukkan nama/HP dan password lagi untuk masuk.', ya: 'Keluar' });
      if (!ok) return;
      App.auth.keluarLokal();
      App.toast('Anda sudah keluar.');
      App.pergi('#/');
    },
    wajib(level) {
      if (!App.state.token) { App.simpan('kembaliKe', location.hash); App.pergi('#/masuk'); return false; }
      if (App.auth.level() < (level || 1)) { App.toast('Menu ini khusus ' + (level >= 3 ? 'koordinator' : 'petugas') + '.', 'galat'); App.pergi('#/'); return false; }
      return true;
    }
  };

  // ───────── Denyut: cek berkala SOS, pesan, tugas (±20 dtk saat aplikasi terbuka) ─────────
  App.denyut = {
    _t: null,
    mulai() { this.henti(); if (!App.state.token) return; this.ketuk(); this._t = setInterval(() => { if (!document.hidden) this.ketuk(); }, 20000); },
    henti() { clearInterval(this._t); this._t = null; },
    async ketuk() {
      if (!App.state.token) return;
      const res = await App.api('denyut', {}, { diam: true });
      if (!res.success) return;
      const d = res.data;
      const lama = App.state.denyut;
      App.state.denyut = d;
      if (App.state.pub && d.versi !== App.state.pub.versi) App.muatPublik({ diam: true });
      if (App.auth.level() >= 2) cekAlarm(d.sos || []);
      if (!lama || JSON.stringify(lama) !== JSON.stringify(d)) App.perbaruiLencana();
      if (App.saatDenyut) App.saatDenyut(d);
    }
  };
  App.jumlahNotif = function () {
    const d = App.state.denyut || {};
    let n = (d.tugas || 0) + (d.tukarMasuk || 0) + (d.laporanBaru || 0) + (d.tukarMenunggu || 0) + (d.wargaMenunggu || 0) + (d.jokiDiambil || 0) + (d.berhalanganMenunggu || 0);
    if (d.pesanTerakhir && d.pesanTerakhir > App.baca('lihatPesan', '')) n++;
    const lihatInfo = App.baca('lihatInfo', '');
    n += (App.pub().info || []).filter((i) => i.dibuat > lihatInfo).length;
    n += (d.sos || []).filter((s) => s.status === 'Aktif').length;
    return n;
  };
  App.perbaruiLencana = function () {
    const n = App.jumlahNotif();
    $$('[data-lencana-notif]').forEach((el) => { el.textContent = n > 9 ? '9+' : n; el.classList.toggle('hidden', !n); });
  };

  // Alarm SOS untuk petugas/koordinator
  let audioCtx = null, bunyiT = null;
  function bunyi(nyala) {
    clearInterval(bunyiT);
    if (!nyala) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const beep = () => {
        const o = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.type = 'square'; o.frequency.value = 880; g.gain.value = 0.08;
        o.connect(g); g.connect(audioCtx.destination); o.start();
        o.frequency.setValueAtTime(660, audioCtx.currentTime + 0.25);
        o.stop(audioCtx.currentTime + 0.5);
      };
      beep(); bunyiT = setInterval(beep, 900);
    } catch (e) { /* audio diblokir browser */ }
    if (navigator.vibrate) navigator.vibrate([400, 200, 400, 200, 400]);
  }
  function cekAlarm(list) {
    const dilihat = App.baca('sosDilihat', []);
    const baru = list.filter((s) => s.status === 'Aktif' && dilihat.indexOf(s.id) < 0);
    if (!baru.length || $('.alarm')) return;
    const s = baru[0];
    const el = document.createElement('div');
    el.className = 'alarm'; el.setAttribute('role', 'alertdialog');
    el.innerHTML = `${u.ico('emergency')}<h2>SOS DARURAT</h2>
      <p style="font-size:18px"><b>${u.esc(s.jenis)}</b> — ${u.esc(s.pelapor)}</p>
      <p>${u.esc(u.relatif(s.waktu))}${s.alamat ? ' · ' + u.esc(s.alamat) : ''}${s.catatan ? '<br>' + u.esc(s.catatan) : ''}</p>
      <button class="btn btn-aksen" data-a="tangani">${u.ico('hand')} Saya tangani</button>
      ${s.lat ? `<a class="btn" style="background:#fff;color:#991B1B" target="_blank" rel="noopener" href="${u.peta(s.lat, s.lng)}">${u.ico('map')} Buka lokasi</a>` : ''}
      ${s.hp ? `<a class="btn" style="background:#fff;color:#991B1B" href="${u.tel(s.hp)}">${u.ico('call')} Telepon pelapor</a>` : ''}
      <button class="btn btn-hantu" style="color:#fff" data-a="tutup">Tutup peringatan</button>`;
    document.body.appendChild(el);
    bunyi(true);
    const tandai = () => { App.simpan('sosDilihat', dilihat.concat(baru.map((x) => x.id)).slice(-50)); bunyi(false); el.remove(); };
    el.addEventListener('click', async (e) => {
      const a = e.target.closest('[data-a]'); if (!a) return;
      if (a.dataset.a === 'tutup') tandai();
      if (a.dataset.a === 'tangani') {
        await App.sibuk(a, async () => {
          const r = await App.api('sosUpdate', { id: s.id, status: 'Ditangani' });
          if (r.success) { App.toast('Anda tercatat menangani SOS ini. Segera ke lokasi.', 'sukses'); tandai(); }
        });
      }
    });
  }

  // ───────── Media: foto (dikompres) & video pendek ─────────
  App.media = {
    pilih(o) {
      o = o || {};
      return new Promise((res) => {
        const inp = document.createElement('input');
        inp.type = 'file';
        inp.accept = o.hanyaVideo ? 'video/*' : o.video ? 'image/*,video/*' : 'image/*';
        if (o.capture) inp.setAttribute('capture', o.capture);
        inp.style.display = 'none';
        document.body.appendChild(inp);
        inp.addEventListener('cancel', () => { inp.remove(); res(null); });
        inp.onchange = async () => {
          const f = inp.files && inp.files[0];
          inp.remove();
          if (!f) return res(null);
          try { res(await App.media.olah(f, o)); } catch (e) { App.toast(e.message || 'Berkas tidak bisa dibaca.', 'galat'); res(null); }
        };
        inp.click();
      });
    },
    /** Lembar pilihan sumber: kamera foto, rekam video (≤15 dtk), atau galeri. */
    sumber(o) {
      o = o || {};
      return new Promise((res) => {
        let hasil = null;
        const tombol = (k, ikon, judul, sub) => `<button type="button" class="baris" data-sumber="${k}"><span class="ikon-bulat w-primer">${u.ico(ikon)}</span><div class="tengah"><div class="judul">${judul}</div><div class="sub">${sub}</div></div></button>`;
        App.lembar.buka({
          judul: o.judul || 'Tambah foto/video',
          isi: `<div class="daftar">${tombol('foto', 'camera', 'Ambil foto', 'Buka kamera HP')}${o.video ? tombol('video', 'video', 'Rekam video', 'Maksimal 15 detik') : ''}${tombol('galeri', 'image', 'Pilih dari galeri', o.video ? 'Foto atau video yang sudah ada' : 'Foto yang sudah ada')}</div>`,
          saatTutup() { res(hasil); },
          setelah(el, lapis) {
            el.querySelectorAll('[data-sumber]').forEach((b) => b.addEventListener('click', async () => {
              const k = b.dataset.sumber;
              // input file harus diklik langsung dari ketukan pengguna (aturan browser HP)
              const p = App.media.pilih(k === 'foto' ? { capture: o.capture || 'environment', maks: o.maks } : k === 'video' ? { video: true, hanyaVideo: true, capture: 'environment' } : { video: o.video, maks: o.maks });
              hasil = await p;
              App.lembar.tutup(lapis);
            }));
          }
        });
      });
    },
    async olah(f, o) {
      o = o || {};
      if (f.type.indexOf('video') === 0) {
        if (!o.video) throw new Error('Pilih foto, bukan video.');
        if (f.size > 10 * 1024 * 1024) throw new Error('Video maksimal 10 MB (±15 detik). Rekam lebih pendek.');
        const durasi = await new Promise((r) => {
          const v = document.createElement('video'); v.preload = 'metadata';
          v.onloadedmetadata = () => { r(v.duration); URL.revokeObjectURL(v.src); };
          v.onerror = () => r(0);
          v.src = URL.createObjectURL(f);
        });
        if (durasi > 16) throw new Error('Video maksimal 15 detik (video Anda ' + Math.round(durasi) + ' detik).');
        const data = await new Promise((r, j) => { const fr = new FileReader(); fr.onload = () => r(String(fr.result).split(',')[1]); fr.onerror = j; fr.readAsDataURL(f); });
        return { data, mime: f.type || 'video/mp4', nama: f.name || 'video.mp4', tipe: 'video', preview: URL.createObjectURL(f) };
      }
      if (f.type.indexOf('image') !== 0) throw new Error('Hanya foto atau video.');
      return App.media.kompres(f, o.maks || 1280);
    },
    async kompres(f, maks) {
      const url = URL.createObjectURL(f);
      const img = await new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => j(new Error('Foto tidak bisa dibaca.')); i.src = url; });
      const s = Math.min(1, maks / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      const dataUrl = c.toDataURL('image/jpeg', 0.78);
      return { data: dataUrl.split(',')[1], mime: 'image/jpeg', nama: 'foto_' + Date.now() + '.jpg', tipe: 'foto', preview: dataUrl };
    }
  };

  /** Ambil lokasi GPS (dengan batas waktu). Mengembalikan null bila ditolak/gagal. */
  App.lokasi = function (ms) {
    return new Promise((res) => {
      if (!navigator.geolocation) return res(null);
      let selesai = false;
      const t = setTimeout(() => { if (!selesai) { selesai = true; res(null); } }, ms || 12000);
      navigator.geolocation.getCurrentPosition(
        (p) => { if (selesai) return; selesai = true; clearTimeout(t); res({ lat: +p.coords.latitude.toFixed(6), lng: +p.coords.longitude.toFixed(6), akurasi: Math.round(p.coords.accuracy) }); },
        () => { if (selesai) return; selesai = true; clearTimeout(t); res(null); },
        { enableHighAccuracy: true, timeout: ms || 12000, maximumAge: 30000 }
      );
    });
  };

  const skrip = {};
  App.muatSkrip = function (src) {
    if (!skrip[src]) skrip[src] = new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => { delete skrip[src]; rej(new Error('Gagal memuat ' + src)); }; document.head.appendChild(s); });
    return skrip[src];
  };

  // ───────── PWA: tombol Install + manifest dinamis satu origin ─────────
  App.pwa = {
    terpasang: () => !!(window.matchMedia && (matchMedia('(display-mode: standalone)').matches || navigator.standalone)),
    tersedia: () => !App.pwa.terpasang(),
    ada() { $$('[data-install]').forEach((b) => b.classList.toggle('hidden', !App.pwa.tersedia())); },
    async pasang() {
      const e = window.__bip;
      if (e) {
        e.prompt();
        const pilihan = await e.userChoice.catch(() => null);
        window.__bip = null;
        if (pilihan && pilihan.outcome === 'accepted') { App.toast('Aplikasi sedang dipasang di HP Anda.', 'sukses'); App.pwa.ada(); }
        return;
      }
      const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
      App.lembar.buka({
        judul: 'Pasang aplikasi di HP',
        isi: `<div class="form">
          <p>Pasang ${u.esc(App.set('nama_app') || 'SiKamling')} agar bisa dibuka seperti aplikasi, langsung dari layar utama.</p>
          ${ios
            ? `<ol style="margin:0;padding-left:20px;display:grid;gap:8px"><li>Buka halaman ini di <b>Safari</b>.</li><li>Ketuk tombol <b>Bagikan</b> (kotak dengan panah ke atas).</li><li>Pilih <b>Tambah ke Layar Utama</b>, lalu <b>Tambah</b>.</li></ol>`
            : `<ol style="margin:0;padding-left:20px;display:grid;gap:8px"><li>Buka halaman ini di <b>Chrome</b> (bukan dari dalam WhatsApp/Facebook).</li><li>Ketuk menu <b>⋮</b> di pojok kanan atas.</li><li>Pilih <b>Instal aplikasi</b> atau <b>Tambahkan ke layar utama</b>.</li></ol>`}
        </div>`,
        kaki: '<button class="btn btn-primer" data-tutup>Mengerti</button>'
      });
    },
    _url: null,
    manifest() {
      try {
        const s = App.pub().pengaturan || {};
        const dasar = location.origin + location.pathname.replace(/[^/]*$/, '');
        const logo = u.aman(s.logo_url);
        const ikon = logo && !/^data:/.test(logo)
          ? [{ src: logo.replace(/=w\d+$/, '=s512-c'), sizes: '512x512', type: 'image/png', purpose: 'any' }]
          : [{ src: dasar + 'assets/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: dasar + 'assets/icon-512.png', sizes: '512x512', type: 'image/png' },
            { src: dasar + 'assets/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }];
        const m = {
          id: dasar, start_url: dasar + '#/', scope: dasar, display: 'standalone', orientation: 'portrait',
          name: (s.nama_app || 'SiKamling') + ' — ' + (s.nama_pos || 'Pos Kamling'), short_name: s.nama_app || 'SiKamling',
          description: 'Informasi keamanan lingkungan, piket ronda, laporan & SOS.',
          background_color: s.warna_primer || '#001835', theme_color: s.warna_primer || '#001835', lang: 'id', icons: ikon
        };
        const url = URL.createObjectURL(new Blob([JSON.stringify(m)], { type: 'application/manifest+json' }));
        let l = $('link[rel=manifest]');
        if (!l) { l = document.createElement('link'); l.rel = 'manifest'; document.head.appendChild(l); }
        if (App.pwa._url) URL.revokeObjectURL(App.pwa._url);
        l.href = url; App.pwa._url = url;
        if (logo) { const a = $('link[rel=apple-touch-icon]'); if (a) a.href = logo; }
      } catch (e) { /* manifest opsional */ }
    }
  };
  if (window.matchMedia) matchMedia('(display-mode: standalone)').addEventListener && matchMedia('(display-mode: standalone)').addEventListener('change', () => App.pwa.ada());
  window.addEventListener('appinstalled', () => { window.__bip = null; App.pwa.ada(); });

  // ───────── Router ─────────
  App.rute = () => {
    const h = location.hash.replace(/^#\/?/, '');
    const [jalur, q] = h.split('?');
    return { bagian: jalur.split('/').filter(Boolean), query: new URLSearchParams(q || '') };
  };
  App.pergi = (hash) => { if (location.hash === hash) App.render(); else location.hash = hash; };
  App.kembali = () => { if (history.length > 1 && App._adaRiwayat) history.back(); else App.pergi('#/'); };

  App.segarkan = function () {
    if (App.lembar.tumpuk.length) { App._tundaSegar = true; return; }
    App.render({ tetap: true });
  };

  App.render = function (o) {
    o = o || {};
    const app = $('#app');
    if (!App.state.pub || !app) return;
    const r = App.rute();
    const posisi = window.scrollY;
    if (r.bagian[0] === 'admin') {
      if (App.admin) App.admin.render(r);
    } else {
      const nama = r.bagian[0] || 'beranda';
      const h = App.halaman[nama] || App.halaman.beranda;
      if (h.fitur && !App.fitur(h.fitur)) { app.innerHTML = App.kerangka({ judul: 'Fitur dimatikan', isi: u.kosong('Fitur ini sedang dimatikan oleh admin.', 'toggle') }); return; }
      if (h.level && !App.auth.wajib(h.level)) return;
      const html = h.render(r);
      app.innerHTML = typeof html === 'string' ? html : '';
      if (h.setelah) h.setelah(app, r);
    }
    App.pwa.ada();
    App.perbaruiLencana();
    if (o.tetap) window.scrollTo(0, posisi); else window.scrollTo(0, 0);
  };
  window.addEventListener('hashchange', () => { App._adaRiwayat = true; App.lembar.tutupSemua(); App.render(); });

  // Delegasi klik: data-act="nama" → App.aksi.nama(el, ev)
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el || el.closest('.lapis') && !el.closest('.lapis').contains(el)) return;
    const fn = App.aksi[el.dataset.act];
    if (fn) { e.preventDefault(); fn(el, e); }
  });

  // ───────── Kerangka halaman umum ─────────
  App.NAV = {
    beranda: { label: 'Beranda', ikon: 'home', href: '#/' },
    jadwal: { label: 'Jadwal', ikon: 'calendar', href: '#/jadwal', fitur: 'jadwal' },
    sos: { label: 'SOS', ikon: 'emergency', href: '#/sos', fitur: 'sos' },
    info: { label: 'Info', ikon: 'campaign', href: '#/info', fitur: 'info' },
    akun: { label: 'Akun', ikon: 'person', href: '#/akun' },
    darurat: { label: 'Darurat', ikon: 'call', href: '#/darurat', fitur: 'darurat' },
    lapor: { label: 'Lapor', ikon: 'report', href: '#/lapor', fitur: 'lapor' },
    absen: { label: 'Absen', ikon: 'qr', href: '#/absen', fitur: 'absen' },
    piket: { label: 'Piket', ikon: 'police', href: '#/piket' },
    story: { label: 'Story', ikon: 'camera', href: '#/story', fitur: 'story' },
    pesan: { label: 'Pesan', ikon: 'chat', href: '#/pesan', fitur: 'pesan' },
    kas: { label: 'Kas', ikon: 'wallet', href: '#/kas', fitur: 'kas' },
    laporan: { label: 'Kejadian', ikon: 'list', href: '#/laporan', fitur: 'lapor' },
    joki: { label: 'Joki', ikon: 'swap', href: '#/joki', fitur: 'joki_publik' },
    lainnya: { label: 'Lainnya', ikon: 'apps', href: '#/lainnya' }
  };
  App.navItems = function () {
    let ids = App.json(App.set('nav_items'), ['beranda', 'jadwal', 'sos', 'info', 'akun']);
    ids = ids.filter((id) => App.NAV[id] && (!App.NAV[id].fitur || App.fitur(App.NAV[id].fitur))).slice(0, 5);
    if (ids.indexOf('beranda') < 0) ids.unshift('beranda');
    return ids.slice(0, 5);
  };
  App.navBawah = function (aktif) {
    return `<nav class="nav-bawah" aria-label="Navigasi utama">${App.navItems().map((id) => {
      const n = App.NAV[id];
      if (id === 'sos') return `<a href="#/sos" class="sos-btn" aria-label="Tombol darurat SOS"><i>${u.ico('emergency')}</i><span>SOS</span></a>`;
      return `<a href="${n.href}" class="${aktif === id ? 'aktif' : ''}" ${aktif === id ? 'aria-current="page"' : ''}>${u.ico(n.ikon)}<span>${n.label}</span></a>`;
    }).join('')}</nav>`;
  };
  App.navDesk = function (aktif) {
    return `<nav class="nav-desk" aria-label="Navigasi">${App.navItems().map((id) => {
      const n = App.NAV[id];
      return `<a href="${n.href}" class="${id === 'sos' ? 'sos-d' : ''} ${aktif === id ? 'aktif' : ''}">${u.ico(n.ikon)}${n.label}</a>`;
    }).join('')}</nav>`;
  };
  App.pitaDemo = function () {
    if (!DEMO && !App.pub().demo) return '';
    return `<div class="pita-demo">Mode demo: data contoh tersimpan di browser ini. <button data-act="infoDemo">Akun contoh</button>${DEMO ? ' · <button data-act="resetDemo">Ulang data</button>' : ''}</div>`;
  };
  /** Kerangka sub-halaman: kepala biru + tombol kembali + konten + navigasi bawah. */
  App.kerangka = function (o) {
    return `${App.pitaDemo()}<div class="halaman">
      <header class="kepala"><div class="wadah">
        <button class="btn btn-ikon" data-act="kembali" aria-label="Kembali">${u.ico('back')}</button>
        <h1>${u.esc(o.judul)}</h1>${o.aksi || ''}
        <div class="hero-aksi" style="margin-left:auto">${App.navDesk(o.nav)}</div>
      </div></header>
      <main class="wadah konten" ${o.lebar ? '' : 'style="max-width:760px"'}>${o.isi}</main>
    </div>${o.tanpaNav ? '' : App.navBawah(o.nav)}${o.ekstra || ''}`;
  };

  App.aksi.kembali = () => App.kembali();
  App.aksi.tema = () => App.gantiTema();
  App.aksi.install = () => App.pwa.pasang();
  App.aksi.keluar = () => App.auth.keluar();
  App.aksi.infoDemo = () => App.lembar.buka({
    judul: 'Akun contoh (mode demo)',
    isi: `<div class="daftar">
      <div class="baris"><div class="tengah"><div class="judul">Super Admin</div><div class="sub">Nama: <b>admin</b> · Password: <b>admin123</b></div></div></div>
      <div class="baris"><div class="tengah"><div class="judul">Koordinator</div><div class="sub">HP: <b>081200000001</b> · Password: <b>12345</b></div></div></div>
      <div class="baris"><div class="tengah"><div class="judul">Anggota ronda (190 orang, Regu A–G)</div><div class="sub">Kode: <b>A01</b> s.d. <b>G28</b> · Password: <b>12345</b> (wajib diganti saat masuk pertama)</div></div></div>
      <div class="baris"><div class="tengah"><div class="judul">Warga</div><div class="sub">HP: <b>081200000099</b> · Password: <b>12345</b></div></div></div>
      <p class="muted kecil">Daftar anggota adalah data asli Pasar Oyehe. Laporan, kas, story, dan akun koordinator/warga di atas hanya contoh — hapus dengan fungsi hapusDataContoh di editor Apps Script.</p>
    </div>`,
    kaki: '<a class="btn btn-primer" href="#/masuk" data-tutup>Ke halaman Masuk</a>'
  });
  App.aksi.resetDemo = async () => {
    const ok = await App.konfirmasi({ judul: 'Ulang data demo?', teks: 'Semua perubahan yang Anda buat di mode demo akan dihapus dan diganti data contoh baru.', ya: 'Ulang data', bahaya: true });
    if (!ok) return;
    try { localStorage.removeItem('skm:demo-db'); } catch (e) {}
    App.auth.keluarLokal();
    location.hash = '#/'; location.reload();
  };

  // ───────── Mode demo (tanpa server) ─────────
  App.demoSiap = Promise.resolve();
  if (DEMO) {
    App.demoSiap = (async () => {
      await App.muatSkrip('js/gas-shim.js');
      const KUNCI = 'skm:demo-db';
      let db = {};
      try { db = JSON.parse(localStorage.getItem(KUNCI) || '{}') || {}; } catch (e) { db = {}; }
      const simpanDb = u.debounce(() => { try { localStorage.setItem(KUNCI, JSON.stringify(db)); } catch (e) { /* kuota penuh: tetap jalan di memori */ } }, 250);
      const g = GasShim.buatGas(db, { simpan: simpanDb });
      ['SpreadsheetApp', 'CacheService', 'PropertiesService', 'LockService', 'DriveApp', 'Utilities', 'ContentService', 'Logger', 'Session'].forEach((k) => { window[k] = g[k]; });
      await App.muatSkrip('js/demo-backend.js');
      // Berkas demo disimpan sebagai data URL (foto) / blob URL sementara (video)
      window.simpanMedia_ = function (media) {
        const tipe = String(media.mime).indexOf('video') === 0 ? 'video' : 'foto';
        let url;
        if (tipe === 'video') {
          const bin = atob(media.data); const arr = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
          url = URL.createObjectURL(new Blob([arr], { type: media.mime }));
        } else url = 'data:' + media.mime + ';base64,' + media.data;
        return { id: 'demo', url, tipe };
      };
      if (!db.sheets || !db.sheets.Users) {
        g.PropertiesService.getScriptProperties().setProperty('SA_PASSWORD_AWAL', 'admin123');
        window.setupAppEnvironment();
        // Demo: Super Admin tidak dipaksa ganti password agar mudah dicoba
        window._MEMO = {};
        const sa = window.baca_('Users').filter((x) => x.peran === 'superadmin')[0];
        if (sa) window.ubah_('Users', sa.id, { wajib_ganti_pw: '0' });
      }
      App.demoApi = async function (body) {
        await new Promise((r) => setTimeout(r, 120 + Math.random() * 160));
        window._MEMO = {};
        const out = body.action === 'public' ? window.doGet({ parameter: { action: 'public' } }) : window.doPost({ postData: { contents: JSON.stringify(body) } });
        return JSON.parse(out.getContent());
      };
    })();
  }

  // ───────── Mulai ─────────
  function tunggu(p, ms) { return Promise.race([p, new Promise((_, j) => setTimeout(() => j(new Error('waktu habis')), ms))]); }

  async function siapLayar() {
    // Tunggu font + gambar di layar pertama (dibatasi ±3,5 detik)
    const gambar = $$('#app img').slice(0, 8).filter((i) => !i.complete).map((i) => new Promise((r) => { i.addEventListener('load', r, { once: true }); i.addEventListener('error', r, { once: true }); }));
    const font = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    await Promise.race([Promise.all([font].concat(gambar)), new Promise((r) => setTimeout(r, 3500))]);
  }

  async function mulaiData(ulang) {
    const cache = App.baca('pub', null);
    const hangat = document.documentElement.classList.contains('warm') && cache && !ulang;
    if (hangat) {
      App.state.pub = cache;
      App.terapkanTema(App.baca('boot', {}));
      App.render();
      App.splash.selesai();
      App.muatPublik({ diam: true });
      return;
    }
    App.splash.step(15, 'Memuat data…');
    App.splash.pantau();
    try {
      const res = await tunggu(ambilPublik(), cache ? 10000 : 25000);
      if (!res || !res.success) throw new Error('gagal');
      App.splash.step(70, 'Menyiapkan tampilan…');
      App.terapkanPublik(res.data);
      App.state.pubFresh = true;
    } catch (e) {
      if (cache) {
        App.state.pub = cache;
        App.toast('Koneksi lambat — menampilkan data terakhir tersimpan.', 'galat');
        setTimeout(() => App.muatPublik({ diam: true }), 4000);
      } else { App.splash.gagal(); return; }
    }
    App.render();
    App.splash.step(85, 'Hampir siap…');
    await siapLayar();
    App.splash.selesai();
  }

  async function mulai() {
    App.state.token = App.baca('token', null);
    App.state.user = App.baca('user', null);
    if (!navigator.onLine && !App.baca('pub', null)) App.splash.step(10, 'Tidak ada koneksi internet…');
    await mulaiData();
    if (App.state.token) {
      App.denyut.mulai();
      App.api('me', {}, { diam: true }).then((r) => {
        if (r.success) { App.auth.perbaruiUser(r.data.user); if (r.data.wajibGanti) App.pergi('#/ganti-password'); else App.segarkan(); }
        else if (r.code === 'SESI_HABIS') App.segarkan();
      });
    }
    // Pengunjung tanpa login: segarkan data saat kembali ke aplikasi setelah > 60 dtk
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) return;
      if (Date.now() - App.baca('pubT', 0) > 60000) App.muatPublik({ diam: true });
      if (App.state.token) App.denyut.ketuk();
    });
    // Service worker: hanya bila dimuat dari situs sendiri (bukan mode demo file://)
    if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.ACC_BASE) {
      navigator.serviceWorker.register('sw.js?v=' + encodeURIComponent(C.VERSI || '1')).catch(() => {});
    }
  }

  document.addEventListener('DOMContentLoaded', () => { setTimeout(mulai, 0); });
})();
