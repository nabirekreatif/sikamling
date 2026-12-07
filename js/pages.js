/* =====================================================================
   SiKamling — halaman publik, warga & petugas
   ===================================================================== */
(function () {
  'use strict';
  const App = window.App, u = App.u, $ = App.$, $$ = App.$$;
  const esc = u.esc, ico = u.ico;
  const H = App.halaman, A = App.aksi;

  // ───────── Bantuan data ─────────
  const jadwalById = (id) => (App.pub().jadwal || []).find((j) => j.id === id) || null;
  const saya = () => App.state.user || null;
  function piketSekarang() {
    const p = App.pub().piket || {};
    return { j: jadwalById(p.sekarang), berikut: jadwalById(p.berikut), semua: (p.semua || []).map(jadwalById).filter(Boolean) };
  }
  /** Status saya pada shift berjalan (dari data publik). */
  function tugasSaya() {
    const me = saya(); if (!me) return null;
    for (const j of piketSekarang().semua) {
      const p = j.petugas.find((x) => x.id === me.id);
      if (p) return { jadwal: j, p, checkIn: !!p.masuk && !p.keluar };
    }
    return null;
  }
  App.tugasSaya = tugasSaya;
  const WARNA_MENU = { jadwal: 'w-primer', absen: 'w-sukses', lapor: 'w-aksen', sos: 'w-sos', info: 'w-info', darurat: 'w-awas', kas: 'w-sukses',
    story: 'w-aksen', piket: 'w-primer', laporan: 'w-info', pesan: 'w-info', inventaris: 'w-netral', lainnya: 'w-netral', joki: 'w-awas' };
  const IKON_MENU = { calendar: 'calendar', qr: 'qr', report: 'report', sos: 'emergency', campaign: 'campaign', call: 'call', wallet: 'wallet',
    camera: 'camera', police: 'police', list: 'list', chat: 'chat', inventory: 'inventory', swap: 'swap' };
  const FITUR_MENU = { jadwal: 'jadwal', absen: 'absen', lapor: 'lapor', sos: 'sos', info: 'info', darurat: 'darurat', kas: 'kas', story: 'story',
    laporan: 'lapor', pesan: 'pesan', inventaris: 'inventaris', joki: 'joki_publik' };
  const HREF_MENU = { jadwal: '#/jadwal', absen: '#/absen', lapor: '#/lapor', sos: '#/sos', info: '#/info', darurat: '#/darurat', kas: '#/kas',
    story: '#/story', piket: '#/piket', laporan: '#/laporan', pesan: '#/pesan', inventaris: '#/inventaris', joki: '#/joki' };
  App.daftarMenu = function () {
    const simpanan = App.json(App.set('menu_items'), []);
    // Menu sistem baru (mis. Joki) otomatis ditambahkan di akhir bila belum ada di pengaturan lama
    const SISTEM = [['joki', 'Joki Ronda', 'swap']];
    SISTEM.forEach((x) => { if (!simpanan.some((m) => m && m.id === x[0])) simpanan.push({ id: x[0], label: x[1], ikon: x[2], aktif: true }); });
    return simpanan.filter((m) => m && m.aktif !== false && (!FITUR_MENU[m.id] || App.fitur(FITUR_MENU[m.id])));
  };
  function menuItem(m) {
    const ikon = IKON_MENU[m.ikon] || m.ikon || 'apps';
    const href = HREF_MENU[m.id] || m.link || '#/';
    const luar = /^https?:/i.test(href);
    return `<a class="menu-item" href="${esc(luar || /^(#|tel:)/.test(href) ? href : '#/')}" ${luar ? 'target="_blank" rel="noopener"' : ''}>
      <span class="kotak ${WARNA_MENU[m.id] || 'w-netral'}">${ico(ikon)}</span><span>${esc(m.label)}</span></a>`;
  }
  function gridMenu() {
    let list = App.daftarMenu();
    if (list.length > 8) list = list.slice(0, 7).concat([{ id: 'lainnya', label: 'Lainnya', ikon: 'apps', link: '#/lainnya' }]);
    return `<div class="menu-grid">${list.map(menuItem).join('')}</div>`;
  }
  const lencanaKecil = (st) => u.lencanaStatus(st);
  function kartuPetugas(p) {
    const a = App.anggota(p.id) || { nama: '?' };
    return `<div class="petugas-mini">${u.ava(a)}<div style="min-width:0"><div class="nama">${esc(a.nama)}</div>${lencanaKecil(p.status)}</div></div>`;
  }
  function headerHero(aktif) {
    const pub = App.pub(), me = saya();
    const st = pub.statusPos;
    const chip = st === 'aktif' ? '<span class="chip-pos aktif"><i class="dot"></i>Pos Aktif</span>'
      : st === 'tutup' ? '<span class="chip-pos tutup"><i class="dot"></i>Tutup Sementara</span>' : '<span class="chip-pos tidak_aktif"><i class="dot"></i>Pos Tidak Aktif</span>';
    const logo = u.aman(App.set('logo_url'));
    const namaDepan = me ? String(me.nama).split(' ').slice(0, 2).join(' ') : 'Warga';
    const sub = st === 'tutup' && App.set('status_alasan') ? 'Pos tutup: ' + App.set('status_alasan') : App.set('tagline');
    return `<header class="hero"><div class="wadah">
      <div class="hero-atas">
        <div class="merek"><span class="merek-logo">${logo ? `<img src="${esc(logo)}" alt="">` : ico('shield')}</span>
          <div style="min-width:0"><div class="merek-nama">${esc(App.set('nama_pos'))}</div>${chip}</div></div>
        <div class="hero-aksi">${App.navDesk(aktif)}
          <button class="btn btn-ikon hidden" data-install data-act="install" aria-label="Pasang aplikasi">${ico('install')}</button>
          ${me ? `<a class="btn btn-ikon" href="#/notifikasi" aria-label="Notifikasi">${ico('bell')}<span class="hitung hidden" data-lencana-notif></span></a>`
            : `<a class="btn btn-ikon" href="#/masuk" aria-label="Masuk">${ico('person')}</a>`}
        </div>
      </div>
      <h1 class="salam">${esc(u.salam())}, ${esc(namaDepan)}</h1>
      <p class="salam-sub">${u.tgl(App.pub().hariIni || u.hariIni(), true)} · ${esc(sub)}</p>
    </div></header>`;
  }

  // ───────── BERANDA ─────────
  H.beranda = {
    render() {
      const pub = App.pub(), s = pub.statistik || {};
      const pk = piketSekarang();
      const ts = tugasSaya();
      let kartuPiket;
      if (!App.fitur('piket_publik') && App.auth.level() < 2) kartuPiket = '';
      else if (pk.j) {
        const lain = pk.semua.length > 1 ? `<p class="muted kecil" style="margin-top:8px">+${pk.semua.length - 1} shift lain sedang berjalan</p>` : '';
        kartuPiket = `<section aria-label="Petugas sedang piket"><a class="kartu" href="#/piket/${esc(pk.j.id)}">
          <div class="piket-kepala"><div><h2>${ico('police')} Sedang Piket · ${esc(App.namaKelompok(pk.j.kelompok_id))}</h2>
            <p class="mono muted kecil">${esc(pk.j.shift)} · ${u.jamTeks(pk.j.jam_mulai)} – ${u.jamTeks(pk.j.jam_selesai)} ${esc(App.zona())}</p></div>
            <span class="tautan">Detail ${ico('chevron')}</span></div>
          ${pk.j.petugas.length ? `<div class="piket-grid">${pk.j.petugas.slice(0, 6).map(kartuPetugas).join('')}</div>` : u.kosong('Belum ada anggota di regu ini.', 'group')}
          ${pk.j.petugas.length > 6 ? `<p class="muted kecil" style="margin-top:8px">+${pk.j.petugas.length - 6} petugas lain</p>` : ''}${lain}
        </a></section>`;
      } else {
        const b = pk.berikut;
        kartuPiket = `<section class="kartu"><div class="piket-kepala"><div><h2>${ico('police')} Belum ada piket berjalan</h2>
          <p class="muted kecil">${b ? 'Berikutnya: <b>' + esc(App.namaKelompok(b.kelompok_id)) + '</b> · ' + esc(u.hariDari(b.tanggal)) + ', ' + u.tgl(b.tanggal) + ' · ' + u.jamTeks(b.jam_mulai) + ' ' + esc(App.zona()) : 'Jadwal piket belum dibuat.'}</p></div></div>
          ${b ? `<a class="btn btn-garis btn-kecil" href="#/piket/${esc(b.id)}">Lihat regu berikutnya</a>` : ''}</section>`;
      }
      const pitaSaya = ts ? (ts.checkIn
        ? `<div class="pita sukses">${ico('check')}<div>Anda sedang bertugas (${esc(ts.jadwal.shift)}). Dokumentasikan ronda dengan tombol kamera. <a class="tebal" href="#/absen">Check-out</a></div></div>`
        : `<a class="pita awas" href="#/absen">${ico('qr')}<div><b>Giliran piket Anda.</b> Ketuk di sini untuk absen (pindai QR di pos).</div></a>`) : '';
      const pos = pub.statusPos === 'aktif' ? ['Aktif', 'c-sukses'] : pub.statusPos === 'tutup' ? ['Tutup', 'c-sos'] : ['Off', 'c-awas'];
      const stat = `<section aria-label="Ringkasan keamanan"><div class="judul-bagian"><h2>Ringkasan Keamanan</h2></div><div class="stat-grid">
        <div class="stat"><b class="c-primer">${s.anggota || 0}</b><span>Anggota</span></div>
        <div class="stat"><b class="c-sukses">${s.piketHadir || 0}/${s.piketTotal || 0}</b><span>Sedang piket</span></div>
        <div class="stat"><b class="c-primer">${s.jadwalHariIni || 0}</b><span>Shift hari ini</span></div>
        <div class="stat"><b class="${pos[1]}">${pos[0]}</b><span>Status pos</span></div>
        <div class="stat"><b class="c-aksen">${s.laporanBulan || 0}</b><span>Laporan bulan ini</span></div>
        <div class="stat"><b class="${s.laporanTerbuka ? 'c-awas' : 'c-sukses'}">${s.laporanTerbuka || 0}</b><span>Belum selesai</span></div>
      </div></section>`;
      const story = App.fitur('story') ? H.beranda.strip() : '';
      const info = App.fitur('info') ? `<section aria-label="Info terbaru"><div class="judul-bagian"><h2>Info Terbaru</h2><a class="tautan" href="#/info">Semua info</a></div>
        <div class="daftar">${(pub.info || []).slice(0, 3).map(kartuInfo).join('') || u.kosong('Belum ada pengumuman.', 'campaign')}</div></section>` : '';
      const fab = ts && ts.checkIn && App.fitur('story') ? `<button class="fab" data-act="kamera" aria-label="Rekam story ronda">${ico('camera')}</button>` : '';
      return `${App.pitaDemo()}<div class="halaman">${headerHero('beranda')}
        <main class="wadah isi">
          <div class="kolom">${kartuPiket}${pitaSaya}${H.beranda.joki()}<section aria-label="Menu utama">${gridMenu()}</section>${stat}</div>
          <div class="kolom">${story}${info}</div>
        </main></div>${fab}${App.navBawah('beranda')}`;
    },
    joki() {
      const list = App.fitur('joki_publik') ? (App.pub().joki || []) : [];
      if (!list.length) return '';
      const x = list[0];
      return `<a class="kartu" href="#/joki" style="border-color:var(--aksen)"><div class="piket-kepala" style="margin-bottom:6px"><h2 style="font-size:16px">${ico('swap')} Butuh Joki Ronda</h2><span class="badge aksen">${list.length} permintaan</span></div>
        <p class="kecil"><b>${esc(x.nama)}</b> berhalangan · ${esc(u.hariDari(x.tanggal))} ${u.tgl(x.tanggal)} · ${u.jamTeks(x.jam_mulai)}–${u.jamTeks(x.jam_selesai)}${x.imbalan ? ' · imbalan <b>' + esc(x.imbalan) + '</b>' : ''}</p>
        <span class="tautan">Ambil alih ${ico('chevron')}</span></a>`;
    },
    setelah() {
      // Pengumuman "penting": tampil sebagai pop-up (sekali per pengumuman), hanya dari data terbaru
      if (!App.state.pubFresh || App.lembar.tumpuk.length) return;
      const tutup = App.baca('popupTutup', []);
      const p = (App.pub().info || []).find((i) => i.penting === '1' && tutup.indexOf(i.id) < 0);
      if (!p) return;
      App.simpan('popupTutup', tutup.concat([p.id]).slice(-50));
      setTimeout(() => A.bukaInfo({ dataset: { id: p.id } }), 600);
    },
    strip() {
      const list = App.pub().story || [];
      const ts = tugasSaya();
      const dilihat = App.baca('storyDilihat', []);
      const tambah = ts && ts.checkIn ? `<button class="story-b" data-act="kamera"><span class="cincin tambah">${ico('addphoto')}</span><small>Unggah</small></button>` : '';
      return `<section aria-label="Story ronda"><div class="judul-bagian"><h2>Story Ronda</h2>${list.length ? '<a class="tautan" href="#/story">Lihat semua</a>' : ''}</div>
        ${list.length || tambah ? `<div class="story-strip">${tambah}${list.slice(0, 14).map((x, i) => {
          const a = App.anggota(x.user_id) || {};
          const thumb = x.tipe === 'video' ? `<span style="display:grid;place-items:center;background:var(--primer-2);color:#fff">${ico('play')}</span>` : `<img src="${esc(u.aman(x.media_url))}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">`;
          return `<button class="story-b" data-act="lihatStory" data-i="${i}"><span class="cincin ${dilihat.indexOf(x.id) >= 0 ? 'dilihat' : ''}">${thumb}</span>
            <small>${esc(String(a.nama || App.namaKelompok(x.kelompok_id)).split(' ')[0])}</small><small class="mono muted">${u.jam(x.waktu)}</small></button>`;
        }).join('')}</div>` : `<div class="kartu-datar muted kecil">Belum ada story ronda. Petugas yang sedang piket bisa mengunggah foto patroli.</div>`}</section>`;
    }
  };
  function kartuInfo(i) {
    const kat = i.kategori === 'Peringatan' ? `<span class="badge awas">${ico('warning')}Peringatan</span>`
      : i.kategori === 'Info Keamanan' ? `<span class="badge info">${ico('shield')}Info Keamanan</span>` : `<span class="badge">${esc(i.kategori || 'Pengumuman')}</span>`;
    return `<button class="kartu info-k" data-act="bukaInfo" data-id="${esc(i.id)}"><div class="atas">${kat}<span class="muted kecil">${esc(u.relatif(i.dibuat))}</span></div>
      <h3>${esc(i.judul)}</h3>${i.isi ? `<p>${esc(i.isi)}</p>` : ''}</button>`;
  }

  // ───────── STORY: penampil layar penuh ─────────
  A.lihatStory = (el) => bukaStory(App.pub().story || [], Number(el.dataset.i) || 0);
  function bukaStory(list, mulai) {
    if (!list.length) return;
    let i = mulai, t = null;
    const lapis = App.lembar.buka({
      penuh: true, gelap: true, tanpaPadding: true, isi: '<div class="sv"></div>',
      saatTutup() { clearTimeout(t); }
    });
    const wadah = lapis.querySelector('.sv');
    function tampil() {
      clearTimeout(t);
      const x = list[i]; if (!x) { App.lembar.tutup(lapis); return; }
      const dil = App.baca('storyDilihat', []); if (dil.indexOf(x.id) < 0) { dil.push(x.id); App.simpan('storyDilihat', dil.slice(-200)); }
      const a = App.anggota(x.user_id) || { nama: '-' };
      const url = u.aman(x.media_url);
      const media = x.tipe === 'video'
        ? (/drive\.google\.com/.test(url) ? `<iframe src="${esc(url)}" allow="autoplay" title="Video story"></iframe>` : `<video src="${esc(url)}" controls autoplay playsinline></video>`)
        : `<img src="${esc(url)}" alt="${esc(x.caption || 'Story ronda')}">`;
      wadah.innerHTML = `<div class="sv-bar">${list.map((_, k) => `<i class="${k < i ? 'lewat' : ''}"><b ${k === i ? 'id="svJalan"' : ''}></b></i>`).join('')}</div>
        <div class="sv-kepala">${u.ava(a, 'kecil')}<div><b>${esc(a.nama)}</b><div class="kecil" style="opacity:.8">${esc(App.namaKelompok(x.kelompok_id))} · ${u.tglJam(x.waktu)}</div></div></div>
        <div class="sv-media">${media}${x.tipe === 'video' ? '' : '<button class="sv-kiri" aria-label="Sebelumnya"></button><button class="sv-kanan" aria-label="Berikutnya"></button>'}</div>
        ${x.caption ? `<div class="sv-cap">${esc(x.caption)}</div>` : '<div class="sv-cap"></div>'}`;
      const kiri = wadah.querySelector('.sv-kiri'), kanan = wadah.querySelector('.sv-kanan');
      if (kiri) kiri.onclick = () => { i = Math.max(0, i - 1); tampil(); };
      if (kanan) kanan.onclick = () => { i++; tampil(); };
      if (x.tipe !== 'video') {
        const bar = $('#svJalan', wadah);
        requestAnimationFrame(() => { if (bar) { bar.style.transition = 'width 5s linear'; bar.style.width = '100%'; } });
        t = setTimeout(() => { i++; tampil(); }, 5000);
      } else {
        const v = wadah.querySelector('video');
        if (v) v.onended = () => { i++; tampil(); };
        const b = $('#svJalan', wadah); if (b) b.style.width = '100%';
      }
    }
    tampil();
    App.segarkan();
  }
  App.bukaStory = bukaStory;

  H.story = {
    fitur: 'story',
    render() {
      const list = App.pub().story || [];
      const ts = tugasSaya();
      const isi = list.length ? `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px">${list.map((x, i) => {
        const a = App.anggota(x.user_id) || {};
        return `<button class="kartu-datar" style="padding:0;overflow:hidden;cursor:pointer;text-align:left" data-act="lihatStory" data-i="${i}">
          <div style="aspect-ratio:3/4;background:var(--surface-3);display:grid;place-items:center">${x.tipe === 'video' ? ico('play') : `<img src="${esc(u.aman(x.media_url))}" alt="" loading="lazy" style="width:100%;height:100%;object-fit:cover" onerror="this.style.visibility='hidden'">`}</div>
          <div style="padding:8px 10px"><div class="tebal kecil">${esc(a.nama || '-')}</div><div class="muted kecil">${esc(App.namaKelompok(x.kelompok_id))} · ${u.jam(x.waktu)}</div>
          ${x.caption ? `<div class="kecil" style="margin-top:2px">${esc(x.caption)}</div>` : ''}</div></button>`;
      }).join('')}</div>` : u.kosong('Belum ada story ronda dalam 3 hari terakhir.', 'camera');
      return App.kerangka({ judul: 'Story Ronda', nav: '', lebar: true,
        isi: `<p class="muted">Dokumentasi patroli petugas selama piket, 3 hari terakhir.</p>${ts && ts.checkIn ? `<button class="btn btn-aksen" data-act="kamera">${ico('camera')} Rekam story</button>` : ''}${isi}` });
    }
  };

  // ───────── HALAMAN KELOMPOK PIKET ─────────
  H.piket = {
    render(r) {
      const id = r.bagian[1];
      const pk = piketSekarang();
      const j = id ? jadwalById(id) : (pk.j || pk.berikut);
      if (!j) return App.kerangka({ judul: 'Piket', isi: u.kosong('Belum ada jadwal piket.', 'calendar') });
      const nama = App.namaKelompok(j.kelompok_id);
      const kel = (App.pub().kelompok || []).find((k) => k.id === j.kelompok_id) || {};
      const berjalan = (App.pub().piket || {}).semua && App.pub().piket.semua.indexOf(j.id) >= 0;
      const hadir = j.petugas.filter((p) => p.status === 'Hadir' || p.status === 'Terlambat').length;
      const story = (App.pub().story || []).filter((x) => x.jadwal_id === j.id);
      const riwayat = (App.pub().jadwal || []).filter((x) => x.kelompok_id === j.kelompok_id && x.id !== j.id).slice(-6).reverse();
      const anggota = j.petugas.map((p) => {
        const a = App.anggota(p.id) || { nama: '?' };
        const ket = p.masuk ? 'Check-in ' + u.jam(p.masuk) + (p.keluar ? ' · keluar ' + u.jam(p.keluar) : '') + (Number(p.terlambat) ? ' · telat ' + p.terlambat + ' mnt' : '') : (p.status === 'Belum hadir' ? 'Belum check-in' : '');
        return `<div class="baris">${u.ava(a)}<div class="tengah"><div class="judul">${esc(a.nama)}${kel.ketua_id === a.id ? ' <span class="badge info">Ketua</span>' : ''}</div><div class="sub">${esc(a.id)} · ${esc(a.jabatan || 'Petugas')}${ket ? ' · ' + esc(ket) : ''}${p.ket ? '<br><b>' + esc(p.ket) + '</b>' : ''}</div></div>${lencanaKecil(p.status)}</div>`;
      }).join('');
      return App.kerangka({ judul: 'Piket · ' + nama, nav: '',
        isi: `<div class="kartu" style="display:grid;gap:8px">
            <div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><h2 style="font-size:19px">${esc(nama)}</h2>${berjalan ? '<span class="badge sukses"><i class="dot"></i>Sedang bertugas</span>' : `<span class="badge">${esc(u.tgl(j.tanggal, true))}</span>`}</div>
            <p class="mono muted">${esc(j.shift)} · ${u.jamTeks(j.jam_mulai)} – ${u.jamTeks(j.jam_selesai)} ${esc(App.zona())}</p>
            <p><b class="num">${hadir}</b> dari <b class="num">${j.petugas.length}</b> petugas sudah hadir</p></div>
          <section><div class="judul-bagian"><h2>Anggota bertugas</h2></div><div class="daftar">${anggota || u.kosong('Belum ada anggota.', 'group')}</div></section>
          ${App.fitur('story') ? `<section><div class="judul-bagian"><h2>Story selama piket</h2></div>${story.length ? `<div class="story-strip">${story.map((x) => {
            const idx = (App.pub().story || []).indexOf(x);
            return `<button class="story-b" data-act="lihatStory" data-i="${idx}"><span class="cincin">${x.tipe === 'video' ? `<span style="display:grid;place-items:center;background:var(--primer-2);color:#fff">${ico('play')}</span>` : `<img src="${esc(u.aman(x.media_url))}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">`}</span><small class="mono">${u.jam(x.waktu)}</small></button>`;
          }).join('')}</div>` : '<p class="muted kecil">Belum ada dokumentasi pada shift ini.</p>'}</section>` : ''}
          ${riwayat.length ? `<section><div class="judul-bagian"><h2>Piket lain ${esc(nama)}</h2></div><div class="daftar">${riwayat.map((x) => {
            const h = x.petugas.filter((p) => p.status === 'Hadir' || p.status === 'Terlambat').length;
            return `<a class="baris" href="#/piket/${esc(x.id)}"><span class="ikon-bulat w-primer">${ico('calendar')}</span><div class="tengah"><div class="judul">${esc(u.hariDari(x.tanggal))}, ${u.tgl(x.tanggal)}</div><div class="sub">${esc(x.shift)} · ${u.jamTeks(x.jam_mulai)}–${u.jamTeks(x.jam_selesai)} · hadir ${h}/${x.petugas.length}</div></div>${ico('chevron')}</a>`;
          }).join('')}</div></section>` : ''}` });
    }
  };

  // ───────── JADWAL ─────────
  H.jadwal = {
    fitur: 'jadwal',
    render(r) {
      const tab = r.query.get('tab') || 'hari';
      const kel = r.query.get('k') || '';
      const me = saya();
      const hariIni = App.pub().hariIni || u.hariIni();
      let isi = '';
      const segmen = `<div class="segmen" role="tablist">
        <button class="${tab === 'hari' ? 'aktif' : ''}" data-act="tabJadwal" data-tab="hari">Hari ini</button>
        <button class="${tab === 'minggu' ? 'aktif' : ''}" data-act="tabJadwal" data-tab="minggu">7 hari</button>
        ${me && App.auth.level() >= 2 ? `<button class="${tab === 'saya' ? 'aktif' : ''}" data-act="tabJadwal" data-tab="saya">Jadwal saya</button>` : ''}</div>`;
      if (tab === 'saya') isi = H.jadwal.saya();
      else {
        const filterK = `<div class="segmen"><button class="${!kel ? 'aktif' : ''}" data-act="filterKel" data-k="">Semua regu</button>${(App.pub().kelompok || []).map((k) => `<button class="${kel === k.id ? 'aktif' : ''}" data-act="filterKel" data-k="${esc(k.id)}">${esc(k.nama)}</button>`).join('')}</div>`;
        const akhir = tab === 'hari' ? hariIni : u.tambahHari(hariIni, 6);
        const list = (App.pub().jadwal || []).filter((j) => j.tanggal >= hariIni && j.tanggal <= akhir && (!kel || j.kelompok_id === kel));
        const grup = {};
        list.forEach((j) => { (grup[j.tanggal] = grup[j.tanggal] || []).push(j); });
        isi = filterK + (Object.keys(grup).length ? Object.keys(grup).sort().map((t) => `<section><div class="judul-bagian"><h2>${t === hariIni ? 'Hari ini, ' : esc(u.hariDari(t)) + ', '}${u.tgl(t)}</h2></div><div class="daftar">${grup[t].map(barisJadwal).join('')}</div></section>`).join('')
          : u.kosong('Tidak ada jadwal pada rentang ini.', 'calendar'));
      }
      return App.kerangka({ judul: 'Jadwal Ronda', nav: 'jadwal', isi: segmen + isi });
    },
    daftarBh(rw) {
      const list = (rw.berhalangan || []);
      if (!list.length) return '';
      return `<section><div class="judul-bagian"><h2>Berhalangan & joki</h2></div><div class="daftar">${list.map((b) => `<div class="baris"><span class="ikon-bulat w-awas">${ico('swap')}</span><div class="tengah">
        <div class="judul">${b.saya_joki ? 'Saya joki untuk ' + esc(b.nama) : esc(b.opsi === 'Joki' ? 'Cari joki' : b.opsi)}${b.opsi === 'Perwakilan' && !b.saya_joki ? ': ' + esc(b.perwakilan_nama) : ''}</div>
        <div class="sub">${esc(u.hariDari(b.tanggal || hariIniAman()))}, ${u.tgl(b.tanggal)} · ${esc(String(b.jam).replace(/:/g, '.'))}${b.opsi === 'Konsumsi' ? ' · ' + esc(b.konsumsi) : ''}${b.opsi === 'Joki' && b.joki && !b.saya_joki ? ' · joki: ' + esc(b.joki) : ''}${b.imbalan ? ' · ' + esc(b.imbalan) : ''}</div>
        ${!b.saya_joki && ['Cari Joki', 'Menunggu', 'Menunggu Bayar', 'Disetujui'].indexOf(b.status) >= 0 ? `<button class="tautan" data-act="batalBh" data-id="${esc(b.id)}">Batalkan</button>` : ''}</div>${u.lencanaStatus(b.status)}</div>`).join('')}</div></section>`;
    },
    saya() {
      const rw = App.state.riwayat;
      if (!rw) { muatRiwayat().then(() => App.segarkan()); return '<div class="kerangka" style="height:180px"></div>'; }
      const hariIni = App.pub().hariIni || u.hariIni();
      const depan = rw.jadwal.filter((j) => j.tanggal >= hariIni).reverse();
      return `<div class="pita info">${ico('alarm')}<div>Pengingat gratis: tambahkan jadwal ke kalender HP agar alarm berbunyi sebelum piket.</div></div>
        ${depan.length ? `<button class="btn btn-garis" data-act="icsSemua">${ico('event')} Tambahkan semua ke Kalender HP</button>` : ''}
        <div class="daftar">${depan.map((j) => `<div class="baris"><span class="ikon-bulat w-primer">${ico('calendar')}</span><div class="tengah">
          <div class="judul">${esc(u.hariDari(j.tanggal))}, ${u.tgl(j.tanggal)}</div><div class="sub">${esc(j.shift)} · ${u.jamTeks(j.jam_mulai)}–${u.jamTeks(j.jam_selesai)} · ${esc(App.namaKelompok(j.kelompok_id))}</div></div>
          <div class="alat" style="justify-content:flex-end">${j.ket ? `<span class="badge aksen">${esc(j.ket)}</span>` : ''}
          ${App.fitur('berhalangan') && !j.masuk && !j.ket ? `<button class="btn btn-kecil btn-aksen" data-act="berhalangan" data-id="${esc(j.id)}">Berhalangan</button>` : ''}
          ${App.fitur('tukar') && j.tanggal > hariIni && !j.ket ? `<button class="btn btn-kecil btn-garis" data-act="ajukanTukar" data-id="${esc(j.id)}">${ico('swap')} Tukar</button>` : ''}</div></div>`).join('') || u.kosong('Belum ada jadwal ke depan untuk Anda.', 'calendar')}</div>
        ${H.jadwal.daftarBh(rw)}
        <a class="btn btn-hantu" href="#/riwayat">${ico('history')} Riwayat & permintaan tukar</a>`;
    }
  };
  function barisJadwal(j) {
    const hadir = j.petugas.filter((p) => p.status === 'Hadir' || p.status === 'Terlambat').length;
    const berjalan = ((App.pub().piket || {}).semua || []).indexOf(j.id) >= 0;
    const avas = j.petugas.slice(0, 4).map((p) => u.ava(App.anggota(p.id) || {}, 'kecil')).join('');
    return `<a class="baris" href="#/piket/${esc(j.id)}"><div class="tengah"><div class="judul">${esc(App.namaKelompok(j.kelompok_id))} · ${esc(j.shift)}</div>
      <div class="sub mono">${u.jamTeks(j.jam_mulai)} – ${u.jamTeks(j.jam_selesai)} ${esc(App.zona())} · ${j.petugas.length} petugas${berjalan ? ' · hadir ' + hadir : ''}</div>
      <div style="display:flex;margin-top:6px;gap:2px">${avas}</div></div>${berjalan ? '<span class="badge sukses">Berjalan</span>' : ico('chevron')}</a>`;
  }
  A.tabJadwal = (el) => App.pergi('#/jadwal?tab=' + el.dataset.tab);
  A.filterKel = (el) => App.pergi('#/jadwal?tab=' + (App.rute().query.get('tab') || 'hari') + (el.dataset.k ? '&k=' + el.dataset.k : ''));

  async function muatRiwayat() {
    const r = await App.api('riwayatSaya', {}, { diam: true });
    if (r.success) { App.state.riwayat = r.data; App.state.riwayatT = Date.now(); }
    return r;
  }
  App.muatRiwayat = muatRiwayat;

  const hariIniAman = () => App.pub().hariIni || u.hariIni();

  // Kalender (.ics) — pengingat gratis tanpa server notifikasi
  A.icsSemua = () => {
    const rw = App.state.riwayat; if (!rw) return;
    const hariIni = App.pub().hariIni || u.hariIni();
    const off = App.zonaJam();
    const fmt = (tgl, jam, tambah) => { const p = tgl.split('-').map(Number), j = jam.split(':').map(Number); const d = new Date(Date.UTC(p[0], p[1] - 1, p[2], j[0] - off, j[1]) + (tambah || 0)); return d.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, ''); };
    const ev = rw.jadwal.filter((j) => j.tanggal >= hariIni).map((j) => {
      const sel = j.jam_selesai <= j.jam_mulai ? 86400000 : 0;
      return ['BEGIN:VEVENT', 'UID:' + j.id + '@sikamling', 'DTSTAMP:' + fmt(hariIni, '00:00'), 'DTSTART:' + fmt(j.tanggal, j.jam_mulai), 'DTEND:' + fmt(j.tanggal, j.jam_selesai, sel),
        'SUMMARY:Piket ronda ' + App.namaKelompok(j.kelompok_id) + ' (' + j.shift + ')', 'LOCATION:' + App.set('nama_pos'),
        'BEGIN:VALARM', 'TRIGGER:-PT60M', 'ACTION:DISPLAY', 'DESCRIPTION:Piket ronda 1 jam lagi', 'END:VALARM', 'END:VEVENT'].join('\r\n');
    });
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SiKamling//ID', 'CALSCALE:GREGORIAN'].concat(ev, ['END:VCALENDAR']).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = 'jadwal-piket.ics'; document.body.appendChild(a); a.click(); a.remove();
    App.toast('Berkas kalender diunduh. Buka untuk menambahkan ke Kalender HP.', 'sukses', 4000);
  };

  // Tukar jadwal
  A.ajukanTukar = async (el) => {
    const id = el.dataset.id;
    const rw = App.state.riwayat || {};
    const j = (rw.jadwal || []).find((x) => x.id === id) || {};
    const r = await App.api('daftarPetugas');
    if (!r.success) return;
    const me = saya();
    const rekan = r.data.filter((p) => p.id !== me.id && p.kelompok_id !== j.kelompok_id);
    const jadwalLain = (App.pub().jadwal || []).filter((x) => x.tanggal > (App.pub().hariIni || '') && x.kelompok_id !== j.kelompok_id);
    App.lembar.buka({
      judul: 'Ajukan tukar jadwal', penuh: true,
      isi: `<form class="form" id="fTukar"><div class="pita info">${ico('info')}<div>Jadwal Anda: <b>${esc(u.hariDari(j.tanggal || ''))}, ${u.tgl(j.tanggal)}</b> · ${esc(j.shift || '')}. Rekan pengganti menyetujui dulu, lalu koordinator memutuskan.</div></div>
        <div class="field"><label for="tPeng">Rekan pengganti</label><select class="input" id="tPeng" name="pengganti_id" required><option value="">— pilih rekan —</option>
          ${rekan.map((p) => `<option value="${esc(p.id)}">${esc(p.nama)} (${esc(App.namaKelompok(p.kelompok_id))})</option>`).join('')}</select></div>
        <div class="field"><label for="tBal">Saya ganti jadwal rekan (opsional)</label><select class="input" id="tBal" name="jadwal_tukar_id"><option value="">— tidak, hanya digantikan —</option>
          ${jadwalLain.map((x) => `<option value="${esc(x.id)}" data-k="${esc(x.kelompok_id)}">${esc(u.hariDari(x.tanggal))} ${u.tgl(x.tanggal)} · ${esc(x.shift)} · ${esc(App.namaKelompok(x.kelompok_id))}</option>`).join('')}</select>
          <small>Pilih jadwal milik regu rekan bila ingin bertukar shift.</small></div>
        <div class="field"><label for="tAl">Alasan</label><input class="input" id="tAl" name="alasan" placeholder="Contoh: ada acara keluarga"></div></form>`,
      kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-primer" data-kirim>Kirim permintaan</button>',
      setelah(el2, lapis) {
        el2.querySelector('[data-kirim]').onclick = (e) => App.sibuk(e.currentTarget, async () => {
          const d = App.bacaForm(el2.querySelector('form'));
          if (!d.pengganti_id) return App.toast('Pilih rekan pengganti.', 'galat');
          const res = await App.api('tukarAjukan', Object.assign({ jadwal_asal_id: id }, d));
          if (res.success) { App.toast(res.message, 'sukses'); App.lembar.tutup(lapis); muatRiwayat().then(App.segarkan); }
        });
      }
    });
  };

  // ───────── INFO ─────────
  H.info = {
    fitur: 'info',
    render(r) {
      const kat = r.query.get('k') || '';
      const list = (App.pub().info || []).filter((i) => !kat || i.kategori === kat);
      const terbaru = (App.pub().info || []).reduce((m, i) => (i.dibuat > m ? i.dibuat : m), '');
      if (terbaru) App.simpan('lihatInfo', terbaru);
      return App.kerangka({ judul: 'Info & Pengumuman', nav: 'info',
        isi: `<div class="segmen">${['', 'Pengumuman', 'Info Keamanan', 'Peringatan'].map((k) => `<button class="${kat === k ? 'aktif' : ''}" data-act="filterInfo" data-k="${k}">${k || 'Semua'}</button>`).join('')}</div>
          <div class="daftar">${list.map(kartuInfo).join('') || u.kosong('Belum ada info pada kategori ini.', 'campaign')}</div>` });
    }
  };
  A.filterInfo = (el) => App.pergi('#/info' + (el.dataset.k ? '?k=' + encodeURIComponent(el.dataset.k) : ''));
  A.bukaInfo = (el) => {
    const i = (App.pub().info || []).find((x) => x.id === el.dataset.id); if (!i) return;
    App.lembar.buka({
      judul: i.kategori || 'Info',
      isi: `<article style="display:grid;gap:10px">${u.aman(i.gambar) ? `<img src="${esc(u.aman(i.gambar))}" alt="" style="border-radius:12px;width:100%;max-height:300px;object-fit:cover" onerror="this.remove()">` : ''}
        <h2 style="font-size:20px">${esc(i.judul)}</h2><p class="muted kecil">${u.tglJam(i.dibuat)}${i.penulis ? ' · ' + esc(i.penulis) : ''}</p>
        <p style="white-space:pre-wrap">${esc(i.isi)}</p></article>`,
      kaki: `<a class="btn btn-garis" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(i.judul + '\n\n' + i.isi + '\n\n— ' + App.set('nama_pos'))}">${ico('share')} Bagikan</a><button class="btn btn-primer" data-tutup>Tutup</button>`
    });
  };

  // ───────── DARURAT ─────────
  const IKON_DARURAT = { police: ['police', 'w-primer'], fire: ['fire', 'w-sos'], medical: ['medical', 'w-sos'], person: ['person', 'w-aksen'], bolt: ['bolt', 'w-awas'], life: ['life', 'w-info'] };
  H.darurat = {
    fitur: 'darurat',
    render() {
      const hpK = App.set('hp_koordinator'), grup = App.set('wa_grup');
      const list = App.pub().darurat || [];
      return App.kerangka({ judul: 'Nomor Darurat', nav: 'darurat',
        isi: `<div class="pita galat">${ico('emergency')}<div>Dalam keadaan bahaya, <b>telepon 112</b> (gratis, bisa tanpa pulsa) atau tekan tombol SOS di aplikasi.</div></div>
          ${hpK || grup ? `<div class="dua-kolom">${hpK ? `<a class="btn btn-primer" href="${u.tel(hpK)}">${ico('call')} Koordinator</a>` : ''}${grup ? `<a class="btn btn-sukses" target="_blank" rel="noopener" href="${esc(grup)}">${ico('wa')} Grup WA</a>` : ''}</div>` : ''}
          <div class="daftar">${list.map((d) => { const k = IKON_DARURAT[d.ikon] || ['call', 'w-info'];
            return `<a class="baris" href="${u.tel(d.nomor)}"><span class="ikon-bulat ${k[1]}">${ico(k[0])}</span><div class="tengah"><div class="judul">${esc(d.nama)}</div><div class="sub mono">${esc(d.nomor)}</div></div><span class="btn btn-kecil btn-garis">${ico('call')} Telepon</span></a>`; }).join('') || u.kosong('Nomor darurat belum diisi.', 'call')}</div>` });
    }
  };

  // ───────── LAPOR ─────────
  H.lapor = {
    fitur: 'lapor', level: 1,
    render() {
      const jenis = App.json(App.set('jenis_laporan'), ['Laporan Cepat']);
      const ik = { 'Laporan Cepat': 'bolt', 'Orang Mencurigakan': 'suspicious', 'Pencurian/Kehilangan': 'theft', 'Kebakaran': 'fire', 'Keributan': 'noise', 'Kecelakaan': 'crash' };
      const sekarang = (() => { const d = new Date(Date.now() + App.zonaJam() * 3600000); return d.toISOString().slice(0, 16); })();
      return App.kerangka({ judul: 'Laporkan Kejadian', nav: 'lapor',
        isi: `<form class="form" id="fLapor" novalidate>
          <div class="field"><span class="label">Jenis kejadian</span><div class="pilihan-grid" role="radiogroup">${jenis.map((j, i) => `<label class="pilihan ${i === 0 ? 'aktif' : ''}">
            <input type="radio" name="jenis" value="${esc(j)}" ${i === 0 ? 'checked' : ''} class="sr">${ico(ik[j] || 'report')}<span>${esc(j)}</span></label>`).join('')}</div></div>
          <div class="field"><label for="lKet">Apa yang terjadi?</label><textarea class="input" id="lKet" name="keterangan" maxlength="1000" placeholder="Ceritakan singkat: siapa, apa, ciri-ciri…" required></textarea></div>
          <div class="field"><label for="lLok">Lokasi kejadian</label><input class="input" id="lLok" name="lokasi_teks" placeholder="Contoh: Lorong B dekat lapak ikan">
            <button type="button" class="btn btn-garis btn-kecil" data-act="ambilLokasi" style="justify-self:start">${ico('gps')} Pakai lokasi saya</button><small id="lGps">Lokasi GPS belum diambil.</small></div>
          <div class="field"><label for="lWkt">Waktu kejadian (${esc(App.zona())})</label><input class="input" type="datetime-local" id="lWkt" name="waktu" value="${sekarang}"></div>
          <div class="field"><span class="label">Foto / video (opsional, video maks. 15 detik)</span>
            <button type="button" class="unggah" data-act="pilihMediaLapor"><span id="lPrev">${ico('addphoto')}</span><span><b>Ambil foto/video</b><br><small class="muted">Foto otomatis dikecilkan agar cepat terkirim</small></span></button></div>
          <button class="btn btn-aksen btn-blok" type="submit" data-sibuk="Mengirim…">${ico('send')} Kirim Laporan</button>
          <p class="muted kecil">Laporan bersifat rahasia: warga lain hanya melihat jenis & status, bukan nama Anda.</p></form>`
      });
    },
    setelah(el) {
      const f = $('#fLapor', el);
      let media = null, lok = null;
      H.lapor._set = (m) => { media = m; };
      H.lapor._lok = (l) => { lok = l; };
      $$('.pilihan input', f).forEach((i) => i.addEventListener('change', () => { $$('.pilihan', f).forEach((p) => p.classList.toggle('aktif', p.contains(f.querySelector('.pilihan input:checked')))); }));
      App.lokasi(8000).then((l) => { if (l && !lok) { lok = l; const s = $('#lGps'); if (s) s.textContent = 'Lokasi GPS terbaca (±' + l.akurasi + ' m).'; } });
      f.addEventListener('submit', (e) => {
        e.preventDefault();
        const btn = f.querySelector('[type=submit]');
        App.sibuk(btn, async () => {
          const d = App.bacaForm(f);
          if (d.keterangan.length < 5) return App.toast('Ceritakan kejadiannya dulu (minimal 5 huruf).', 'galat');
          let waktu = '';
          if (d.waktu) { const p = d.waktu.split(/[-T:]/).map(Number); waktu = new Date(Date.UTC(p[0], p[1] - 1, p[2], p[3] - App.zonaJam(), p[4])).toISOString(); }
          const res = await App.api('kirimLaporan', { jenis: d.jenis, keterangan: d.keterangan, lokasi_teks: d.lokasi_teks, waktu_kejadian: waktu,
            lat: lok ? lok.lat : '', lng: lok ? lok.lng : '', media: media ? { data: media.data, mime: media.mime, nama: media.nama } : null });
          if (res.success) {
            App.muatPublik({ diam: true, render: false });
            $('main', el).innerHTML = `<div class="kartu" style="text-align:center;display:grid;gap:12px;justify-items:center;padding:28px 18px">
              <span class="ikon-bulat w-sukses" style="width:64px;height:64px">${ico('check')}</span><h2>Laporan terkirim</h2><p class="muted">${esc(res.message)}</p>
              <a class="btn btn-primer" href="#/laporan?tab=saya">Lihat status laporan</a><a class="btn btn-hantu" href="#/">Kembali ke beranda</a></div>`;
          }
        });
      });
    }
  };
  A.ambilLokasi = async (el) => {
    await App.sibuk(el, async () => {
      const l = await App.lokasi(12000);
      const s = $('#lGps');
      if (!l) { App.toast('Lokasi tidak terbaca. Izinkan akses lokasi di browser.', 'galat'); return; }
      if (H.lapor._lok) H.lapor._lok(l);
      if (s) s.innerHTML = 'Lokasi GPS terbaca (±' + l.akurasi + ' m). <a class="tautan" target="_blank" rel="noopener" href="' + u.peta(l.lat, l.lng) + '">Lihat peta</a>';
    });
  };
  A.pilihMediaLapor = async () => {
    const m = await App.media.sumber({ video: true, judul: 'Foto / video kejadian' });
    if (!m) return;
    H.lapor._set && H.lapor._set(m);
    const p = $('#lPrev');
    if (p) p.innerHTML = m.tipe === 'video' ? `<video src="${m.preview}" muted playsinline></video>` : `<img src="${m.preview}" alt="Pratinjau">`;
  };

  // ───────── LAPORAN (publik anonim + laporan saya) ─────────
  H.laporan = {
    fitur: 'lapor',
    render(r) {
      const me = saya();
      let tab = r.query.get('tab') || (App.fitur('laporan_publik') ? 'semua' : 'saya');
      if (tab === 'saya' && !me) tab = 'semua';
      let isi;
      if (tab === 'saya') {
        const d = App.state.laporanSaya;
        if (!d) { App.api('laporanSaya', {}, { diam: true }).then((x) => { if (x.success) { App.state.laporanSaya = x.data; App.segarkan(); } }); isi = '<div class="kerangka" style="height:160px"></div>'; }
        else isi = `<div class="daftar">${d.laporan.map((l) => `<button class="baris" data-act="detailLaporan" data-id="${esc(l.id)}"><span class="ikon-bulat w-aksen">${ico('report')}</span>
          <div class="tengah"><div class="judul">${esc(l.jenis)}</div><div class="sub">${u.tglJam(l.waktu_kejadian)}${l.petugas ? ' · ' + esc(l.petugas) : ''}</div></div>${u.lencanaStatus(l.status)}</button>`).join('') || u.kosong('Anda belum pernah melapor.', 'report')}</div>
          ${d.sos && d.sos.length ? `<section><div class="judul-bagian"><h2>Riwayat SOS saya</h2></div><div class="daftar">${d.sos.map((s) => `<div class="baris"><span class="ikon-bulat w-sos">${ico('emergency')}</span><div class="tengah"><div class="judul">${esc(s.jenis)}</div><div class="sub">${u.tglJam(s.waktu)}</div></div>${u.lencanaStatus(s.status)}</div>`).join('')}</div></section>` : ''}`;
      } else {
        const list = App.pub().laporanPublik || [];
        isi = App.fitur('laporan_publik') ? `<p class="muted kecil">Ringkasan kejadian terbaru (tanpa nama pelapor).</p><div class="daftar">${list.map((l) => `<div class="baris"><span class="ikon-bulat w-info">${ico('report')}</span>
          <div class="tengah"><div class="judul">${esc(l.jenis)}</div><div class="sub">${u.tglJam(l.waktu)}${l.lokasi ? ' · ' + esc(l.lokasi) : ''}</div></div>${u.lencanaStatus(l.status)}</div>`).join('') || u.kosong('Belum ada laporan kejadian.', 'shield')}</div>`
          : u.kosong('Ringkasan laporan publik dimatikan admin.', 'lock');
      }
      return App.kerangka({ judul: 'Laporan Kejadian', nav: 'laporan',
        isi: `<div class="segmen">${App.fitur('laporan_publik') ? `<button class="${tab === 'semua' ? 'aktif' : ''}" data-act="tabLap" data-tab="semua">Semua kejadian</button>` : ''}
          ${me ? `<button class="${tab === 'saya' ? 'aktif' : ''}" data-act="tabLap" data-tab="saya">Laporan saya</button>` : ''}</div>
          <a class="btn btn-aksen" href="#/lapor">${ico('add')} Buat laporan</a>${isi}` });
    }
  };
  A.tabLap = (el) => { if (el.dataset.tab === 'saya') App.state.laporanSaya = null; App.pergi('#/laporan?tab=' + el.dataset.tab); };
  function isiDetailLaporan(l) {
    const media = u.aman(l.media_url) ? (l.media_tipe === 'video'
      ? (/drive\.google/.test(l.media_url) ? `<iframe src="${esc(l.media_url)}" style="width:100%;aspect-ratio:9/16;max-height:420px;border:0;border-radius:12px" title="Video"></iframe>` : `<video src="${esc(l.media_url)}" controls playsinline style="width:100%;border-radius:12px"></video>`)
      : `<img src="${esc(u.aman(l.media_url))}" alt="Foto laporan" style="width:100%;border-radius:12px;max-height:340px;object-fit:cover" onerror="this.remove()">`) : '';
    return `<div style="display:grid;gap:12px">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><h2 style="font-size:19px">${esc(l.jenis)}</h2>${u.lencanaStatus(l.status)}</div>
      <p class="muted kecil">${u.tglJam(l.waktu_kejadian)}${l.lokasi_teks ? ' · ' + esc(l.lokasi_teks) : ''}${l.pelapor ? ' · Pelapor: ' + esc(l.pelapor) : ''}</p>
      ${media}<p style="white-space:pre-wrap">${esc(l.keterangan)}</p>
      <div class="alat">${l.lat ? `<a class="btn btn-kecil btn-garis" target="_blank" rel="noopener" href="${u.peta(l.lat, l.lng)}">${ico('map')} Lokasi di peta</a>` : ''}
        ${l.pelapor_hp ? `<a class="btn btn-kecil btn-garis" href="${u.tel(l.pelapor_hp)}">${ico('call')} Telepon pelapor</a>` : ''}</div>
      <div><div class="label" style="margin-bottom:6px">Riwayat tindak lanjut</div><div class="daftar">${(l.log || []).map((g) => `<div class="baris" style="padding:10px 12px"><div class="tengah"><div class="judul kecil">${esc(g.aksi)}</div><div class="sub">${u.tglJam(g.waktu)} · ${esc(g.oleh)}${g.catatan ? '<br>“' + esc(g.catatan) + '”' : ''}</div></div></div>`).join('')}</div></div></div>`;
  }
  App.isiDetailLaporan = isiDetailLaporan;
  A.detailLaporan = (el) => {
    const d = App.state.laporanSaya || {};
    const l = (d.laporan || []).find((x) => x.id === el.dataset.id); if (!l) return;
    App.lembar.buka({ judul: 'Detail laporan', isi: isiDetailLaporan(l), kaki: '<button class="btn btn-primer" data-tutup>Tutup</button>' });
  };

  // ───────── SOS ─────────
  H.sos = {
    fitur: 'sos',
    render() {
      const me = saya();
      const jenis = App.json(App.set('jenis_sos'), ['Lainnya']);
      const hpK = App.set('hp_koordinator');
      const darurat = (App.pub().darurat || []).slice(0, 3);
      const cepat = `<div class="dua-kolom"><a class="btn btn-garis" href="tel:112">${ico('call')} 112</a>${hpK ? `<a class="btn btn-garis" href="${u.tel(hpK)}">${ico('call')} Koordinator</a>` : (darurat[0] ? `<a class="btn btn-garis" href="${u.tel(darurat[0].nomor)}">${ico('call')} ${esc(darurat[0].nama)}</a>` : '')}</div>`;
      if (!me) return App.kerangka({ judul: 'Tombol Darurat', nav: 'sos',
        isi: `<div class="kartu" style="text-align:center;display:grid;gap:12px">${ico('emergency', 'c-sos')}<h2>Masuk untuk mengirim SOS</h2>
          <p class="muted">Agar petugas tahu siapa dan di mana yang butuh bantuan, SOS hanya bisa dikirim oleh akun terdaftar.</p>
          <a class="btn btn-primer" href="#/masuk">Masuk</a>${App.fitur('daftar_warga') ? '<a class="btn btn-hantu" href="#/daftar">Daftar sebagai warga</a>' : ''}</div>
          <p class="label">Atau telepon langsung:</p>${cepat}<a class="btn btn-hantu" href="#/darurat">Semua nomor darurat</a>` });
      return App.kerangka({ judul: 'Tombol Darurat (SOS)', nav: 'sos',
        isi: `<div id="sosArea" style="display:grid;gap:16px">
          <div class="field"><span class="label">Jenis keadaan darurat</span><div class="segmen" id="sosJenis">${jenis.map((j, i) => `<button type="button" class="${i === 0 ? 'aktif' : ''}" data-j="${esc(j)}">${esc(j)}</button>`).join('')}</div></div>
          <button class="sos-besar" id="sosTombol" type="button" aria-label="Tekan dan tahan 2 detik untuk mengirim SOS"><svg class="cincin-tahan" viewBox="0 0 206 206"><circle cx="103" cy="103" r="99"/></svg>SOS</button>
          <p class="muted" style="text-align:center" id="sosPetunjuk">Tekan & tahan <b>2 detik</b> untuk mengirim. Lokasi Anda ikut terkirim bila diizinkan.</p>
          ${cepat}</div>` });
    },
    setelah(el) {
      const tombol = $('#sosTombol', el); if (!tombol) return;
      let jenis = ($('#sosJenis button.aktif', el) || {}).dataset ? $('#sosJenis button.aktif', el).dataset.j : 'Lainnya';
      $$('#sosJenis button', el).forEach((b) => b.onclick = () => { $$('#sosJenis button', el).forEach((x) => x.classList.remove('aktif')); b.classList.add('aktif'); jenis = b.dataset.j; });
      let t = null, terkirim = false;
      const lokP = App.lokasi(10000);
      const mulai = (e) => { if (terkirim) return; e.preventDefault(); tombol.classList.add('menahan'); if (navigator.vibrate) navigator.vibrate(30); t = setTimeout(kirim, 2000); };
      const batal = () => { clearTimeout(t); tombol.classList.remove('menahan'); };
      tombol.addEventListener('pointerdown', mulai);
      ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => tombol.addEventListener(ev, batal));
      tombol.addEventListener('contextmenu', (e) => e.preventDefault());
      tombol.addEventListener('keydown', async (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault();
        if (await App.konfirmasi({ judul: 'Kirim SOS?', teks: 'Petugas akan langsung menerima peringatan darurat.', ya: 'Kirim SOS', bahaya: true })) kirim();
      });
      async function kirim() {
        if (terkirim) return; terkirim = true;
        tombol.classList.remove('menahan'); tombol.textContent = '…';
        $('#sosPetunjuk').textContent = 'Mengirim SOS & lokasi…';
        if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
        const lok = await Promise.race([lokP, new Promise((r) => setTimeout(() => r(null), 5000))]);
        const res = await App.api('kirimSos', { jenis, lat: lok ? lok.lat : '', lng: lok ? lok.lng : '' });
        if (!res.success) { terkirim = false; tombol.innerHTML = '<svg class="cincin-tahan" viewBox="0 0 206 206"><circle cx="103" cy="103" r="99"/></svg>SOS'; $('#sosPetunjuk').textContent = 'Gagal. Tekan & tahan lagi, atau telepon langsung.'; return; }
        const me = saya();
        const pesan = '🚨 SOS ' + jenis.toUpperCase() + '\nDari: ' + me.nama + (me.alamat ? ' (' + me.alamat + ')' : '') + '\nWaktu: ' + u.tglJam(new Date().toISOString()) +
          (lok ? '\nLokasi: ' + u.peta(lok.lat, lok.lng) : '') + '\n— dikirim lewat ' + App.set('nama_app');
        const hpK = App.set('hp_koordinator'), grup = App.set('wa_grup');
        $('#sosArea', el).innerHTML = `<div class="kartu" style="display:grid;gap:12px;text-align:center;justify-items:center;border-color:var(--sos)">
          <span class="ikon-bulat w-sos" style="width:64px;height:64px">${ico('check')}</span><h2>SOS terkirim</h2><p class="muted">${esc(res.message)}</p>
          ${lok ? '' : '<p class="pita awas">Lokasi tidak terbaca. Sebutkan lokasi Anda saat menelepon.</p>'}</div>
          <p class="label">Percepat bantuan:</p>
          ${hpK ? `<a class="btn btn-primer" href="${u.tel(hpK)}">${ico('call')} Telepon Koordinator</a><a class="btn btn-sukses" target="_blank" rel="noopener" href="${u.wa(hpK, pesan)}">${ico('wa')} Kirim ke WA Koordinator</a>` : ''}
          <a class="btn btn-sukses" target="_blank" rel="noopener" href="${grup ? 'https://wa.me/?text=' + encodeURIComponent(pesan) : 'https://wa.me/?text=' + encodeURIComponent(pesan)}">${ico('wa')} ${grup ? 'Kirim ke grup WA' : 'Bagikan lewat WA'}</a>
          ${grup ? `<a class="btn btn-garis" target="_blank" rel="noopener" href="${esc(grup)}">Buka grup WA</a>` : ''}
          <a class="btn btn-garis" href="tel:112">${ico('call')} Telepon 112</a>`;
      }
    }
  };

  // ───────── KAS (ringkasan publik) ─────────
  H.kas = {
    fitur: 'kas',
    render() {
      const k = App.pub().kas;
      const lv = App.auth.level();
      return App.kerangka({ judul: 'Kas Keamanan', nav: 'kas',
        isi: k ? `<div class="kartu" style="background:var(--primer);color:#fff;border:0"><p style="opacity:.85">Saldo kas saat ini</p><p style="font:800 30px var(--f-judul)" class="num">${u.rupiah(k.saldo)}</p></div>
          <div class="dua-kolom"><div class="kpi"><span>Pemasukan ${esc(u.bulanNama(k.bulan))}</span><b class="c-sukses num">${u.rupiah(k.masuk)}</b></div>
          <div class="kpi"><span>Pengeluaran ${esc(u.bulanNama(k.bulan))}</span><b class="c-sos num">${u.rupiah(k.keluar)}</b></div></div>
          <p class="muted kecil">Iuran keamanan dicatat per ${esc(String(App.set('istilah_unit') || 'unit').toLowerCase())} oleh koordinator. Rincian lengkap tersedia di laporan bulanan.</p>
          ${lv >= 3 ? `<a class="btn btn-primer" href="#/admin/kas">${ico('wallet')} Kelola kas & iuran</a>` : ''}`
          : u.kosong('Ringkasan kas tidak ditampilkan untuk publik.', 'lock') });
    }
  };

  // ───────── MASUK / DAFTAR / GANTI PASSWORD ─────────
  H.masuk = {
    render() {
      if (App.state.token) { setTimeout(() => App.pergi('#/akun'), 0); return ''; }
      return App.kerangka({ judul: 'Masuk', nav: 'akun',
        isi: `<div class="kartu"><form class="form" id="fMasuk">
          <div style="display:flex;gap:12px;align-items:center"><span class="merek-logo" style="width:48px;height:48px">${u.aman(App.set('logo_url')) ? `<img src="${esc(App.set('logo_url'))}" alt="">` : ico('shield')}</span>
            <div><h2 style="font-size:19px">${esc(App.set('nama_app'))}</h2><p class="muted kecil">${esc(App.set('nama_pos'))}</p></div></div>
          <div class="field"><label for="mId">Kode anggota, nama, atau nomor HP</label><input class="input" id="mId" name="id" autocomplete="username" required autofocus placeholder="Contoh: A06 atau 081234567890"></div>
          <div class="field"><label for="mPw">Password</label><div style="position:relative"><input class="input" id="mPw" name="password" type="password" autocomplete="current-password" required>
            <button type="button" class="btn btn-ikon btn-hantu" data-act="lihatPw" style="position:absolute;right:3px;top:3px" aria-label="Tampilkan password">${ico('eye')}</button></div>
            <small>Anggota ronda: masuk dengan <b>kode anggota</b> dari koordinator (mis. A06). Password awal <b>12345</b>.</small></div>
          <button class="btn btn-primer btn-blok" type="submit" data-sibuk="Memeriksa…">${ico('lock')} Masuk</button></form></div>
          ${App.fitur('daftar_warga') ? `<p class="muted" style="text-align:center">Warga belum punya akun? <a class="tautan" href="#/daftar">Daftar di sini</a></p>` : ''}
          <p class="muted kecil" style="text-align:center">Lupa password? Hubungi koordinator untuk direset ke 12345.</p>` });
    },
    setelah(el) {
      const f = $('#fMasuk', el); if (!f) return;
      f.addEventListener('submit', (e) => {
        e.preventDefault();
        App.sibuk(f.querySelector('[type=submit]'), async () => {
          const d = App.bacaForm(f);
          const r = await App.api('login', d);
          if (!r.success) return;
          App.auth.masuk(r.data.token, r.data.user);
          App.toast('Selamat datang, ' + r.data.user.nama + '!', 'sukses');
          if (r.data.wajibGanti) return App.pergi('#/ganti-password');
          const ke = App.baca('kembaliKe', ''); App.hapus('kembaliKe');
          App.pergi(ke && ke !== '#/masuk' ? ke : (App.auth.level() >= 3 ? '#/admin' : '#/'));
        });
      });
    }
  };
  A.lihatPw = (el) => { const i = el.parentNode.querySelector('input'); i.type = i.type === 'password' ? 'text' : 'password'; el.innerHTML = ico(i.type === 'password' ? 'eye' : 'eyeoff'); };

  H.daftar = {
    render() {
      if (!App.fitur('daftar_warga')) return App.kerangka({ judul: 'Daftar', isi: u.kosong('Pendaftaran warga sedang ditutup. Hubungi koordinator.', 'lock') });
      return App.kerangka({ judul: 'Daftar sebagai Warga', nav: 'akun',
        isi: `<div class="kartu"><form class="form" id="fDaftar">
          <div class="field"><label for="dN">Nama lengkap</label><input class="input" id="dN" name="nama" required minlength="3" autocomplete="name"></div>
          <div class="field"><label for="dH">Nomor HP (WhatsApp)</label><input class="input" id="dH" name="hp" inputmode="tel" required autocomplete="tel"></div>
          <div class="dua-kolom"><div class="field"><label for="dA">${esc(App.set('istilah_unit') || 'Alamat')} / alamat</label><input class="input" id="dA" name="alamat" placeholder="Contoh: B-12"></div>
          <div class="field"><label for="dR">RT/RW/Blok</label><input class="input" id="dR" name="rt_rw_blok"></div></div>
          <div class="field"><label for="dP">Buat password</label><input class="input" id="dP" name="password" type="password" minlength="5" required autocomplete="new-password"><small>Minimal 5 karakter.</small></div>
          <div class="field"><label for="dP2">Ulangi password</label><input class="input" id="dP2" name="password2" type="password" required autocomplete="new-password"></div>
          <button class="btn btn-primer btn-blok" type="submit" data-sibuk="Mendaftar…">Daftar</button></form></div>
          <p class="muted" style="text-align:center">Sudah punya akun? <a class="tautan" href="#/masuk">Masuk</a></p>` });
    },
    setelah(el) {
      const f = $('#fDaftar', el); if (!f) return;
      f.addEventListener('submit', (e) => {
        e.preventDefault();
        App.sibuk(f.querySelector('[type=submit]'), async () => {
          const d = App.bacaForm(f);
          if (d.password !== d.password2) return App.toast('Ulangan password tidak sama.', 'galat');
          const r = await App.api('daftar', d);
          if (!r.success) return;
          $('main', el).innerHTML = `<div class="kartu" style="text-align:center;display:grid;gap:12px;justify-items:center;padding:28px 18px">
            <span class="ikon-bulat w-sukses" style="width:64px;height:64px">${ico('check')}</span><h2>Pendaftaran terkirim</h2><p class="muted">${esc(r.message)}</p>
            <a class="btn btn-primer" href="#/masuk">Ke halaman Masuk</a></div>`;
        });
      });
    }
  };
  // Pakai body action langsung untuk login/daftar (tanpa token)
  const apiAsli = App.api;
  App.api = function (action, data, opsi) {
    if (action === 'login' || action === 'daftar') {
      return (async () => {
        let res;
        try {
          const body = Object.assign({ action }, data);
          if (App.DEMO) { await App.demoSiap; res = await App.demoApi(body); }
          else { const rr = await fetch(App.C.GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) }); res = await rr.json(); }
        } catch (e) { res = { success: false, message: 'Gagal menghubungi server. Coba lagi.' }; }
        if (!res.success && !(opsi && opsi.diam)) App.toast(res.message || 'Gagal.', 'galat');
        return res;
      })();
    }
    return apiAsli(action, data, opsi);
  };

  H['ganti-password'] = {
    render() {
      if (!App.state.token) { setTimeout(() => App.pergi('#/masuk'), 0); return ''; }
      return App.kerangka({ judul: 'Ganti Password', nav: 'akun',
        isi: `<div class="pita awas">${ico('key')}<div>Demi keamanan, ganti password bawaan dengan password pribadi yang mudah Anda ingat (jangan 12345).</div></div>
          <div class="kartu"><form class="form" id="fPw">
          <div class="field"><label for="pL">Password saat ini</label><input class="input" id="pL" name="lama" type="password" required autocomplete="current-password"></div>
          <div class="field"><label for="pB">Password baru</label><input class="input" id="pB" name="baru" type="password" minlength="5" required autocomplete="new-password"></div>
          <div class="field"><label for="pU">Ulangi password baru</label><input class="input" id="pU" name="ulang" type="password" required autocomplete="new-password"></div>
          <button class="btn btn-primer btn-blok" type="submit" data-sibuk="Menyimpan…">Simpan password</button></form></div>` });
    },
    setelah(el) {
      const f = $('#fPw', el); if (!f) return;
      f.addEventListener('submit', (e) => {
        e.preventDefault();
        App.sibuk(f.querySelector('[type=submit]'), async () => {
          const d = App.bacaForm(f);
          if (d.baru !== d.ulang) return App.toast('Ulangan password baru tidak sama.', 'galat');
          const r = await App.api('gantiPassword', { lama: d.lama, baru: d.baru });
          if (!r.success) return;
          App.auth.masuk(r.data.token, r.data.user);
          App.toast(r.message, 'sukses');
          App.pergi(App.auth.level() >= 3 ? '#/admin' : '#/');
        });
      });
    }
  };

  // ───────── AKUN ─────────
  H.akun = {
    render() {
      const me = saya();
      const gelap = document.documentElement.getAttribute('data-theme') === 'dark';
      const umum = `<button class="baris" data-act="tema"><span class="ikon-bulat w-netral">${ico(gelap ? 'light' : 'dark')}</span><div class="tengah"><div class="judul">${gelap ? 'Mode terang' : 'Mode gelap'}</div></div></button>
        ${App.pwa.tersedia() ? `<button class="baris" data-act="install"><span class="ikon-bulat w-aksen">${ico('install')}</span><div class="tengah"><div class="judul">Pasang aplikasi di HP</div><div class="sub">Buka seperti aplikasi dari layar utama</div></div></button>` : ''}`;
      if (!me) return App.kerangka({ judul: 'Akun', nav: 'akun',
        isi: `<div class="kartu" style="display:grid;gap:12px;text-align:center;justify-items:center">${u.ava({ nama: '?' }, 'besar')}<h2>Belum masuk</h2>
          <p class="muted">Masuk untuk melapor, mengirim SOS, dan (bagi petugas) absen piket.</p><a class="btn btn-primer btn-blok" href="#/masuk">Masuk</a>
          ${App.fitur('daftar_warga') ? '<a class="btn btn-garis btn-blok" href="#/daftar">Daftar sebagai warga</a>' : ''}</div><div class="daftar">${umum}</div>` });
      const lv = App.auth.level();
      const peran = { warga: 'Warga', petugas: 'Petugas', koordinator: 'Koordinator', superadmin: 'Super Admin' }[me.peran] || me.peran;
      const d = App.state.denyut || {};
      const baris = (href, ikon, w, judul, sub, n) => `<a class="baris" href="${href}"><span class="ikon-bulat ${w}">${ico(ikon)}</span><div class="tengah"><div class="judul">${judul}</div>${sub ? `<div class="sub">${sub}</div>` : ''}</div>${n ? `<span class="badge aksen">${n}</span>` : ico('chevron')}</a>`;
      return App.kerangka({ judul: 'Akun Saya', nav: 'akun',
        isi: `<div class="kartu" style="display:flex;gap:14px;align-items:center">${u.ava(me, 'besar')}<div style="min-width:0;flex:1"><h2 style="font-size:19px">${esc(me.nama)}</h2>
            <p class="muted kecil">${esc(peran)}${me.kelompok_id ? ' · ' + esc(App.namaKelompok(me.kelompok_id)) : ''} · Kode <b class="mono">${esc(me.id)}</b>${me.hp ? ' · ' + esc(me.hp) : ''}</p>
            <button class="tautan" data-act="editProfil">${ico('edit')} Ubah profil</button></div></div>
          <div class="daftar">
            ${lv >= 3 ? baris('#/admin', 'dashboard', 'w-primer', 'Dasbor ' + (lv >= 4 ? 'Super Admin' : 'Koordinator'), 'Kelola anggota, jadwal, laporan, kas', (d.laporanBaru || 0) + (d.tukarMenunggu || 0) + (d.wargaMenunggu || 0)) : ''}
            ${lv >= 2 && App.fitur('absen') ? baris('#/absen', 'qr', 'w-sukses', 'Absen piket', 'Check-in / check-out dengan QR') : ''}
            ${lv >= 2 ? baris('#/riwayat', 'history', 'w-primer', 'Riwayat piket & tukar jadwal', '', d.tukarMasuk) : ''}
            ${lv >= 2 && App.fitur('lapor') ? baris('#/tugas', 'task', 'w-aksen', 'Tugas tindak lanjut laporan', '', d.tugas) : ''}
            ${lv >= 2 && App.fitur('pesan') ? baris('#/pesan', 'chat', 'w-info', 'Pesan antarpetugas', '') : ''}
            ${lv >= 2 && App.fitur('inventaris') ? baris('#/inventaris', 'inventory', 'w-netral', 'Inventaris & peminjaman', '') : ''}
            ${App.fitur('lapor') ? baris('#/laporan?tab=saya', 'report', 'w-aksen', 'Laporan & SOS saya', '') : ''}
            ${baris('#/ganti-password', 'key', 'w-netral', 'Ganti password', '')}
            ${umum}
            <button class="baris" data-act="keluar"><span class="ikon-bulat w-sos">${ico('logout')}</span><div class="tengah"><div class="judul">Keluar</div></div></button>
          </div>` });
    }
  };
  A.editProfil = () => {
    const me = saya(); let foto = null;
    App.lembar.buka({
      judul: 'Ubah profil', penuh: true,
      isi: `<form class="form" id="fProf">
        <button type="button" class="unggah" data-foto>${u.ava(me, 'besar')}<span><b>Ganti foto</b><br><small class="muted">Foto wajah jelas memudahkan warga mengenali petugas</small></span></button>
        <div class="field"><label for="prN">Nama</label><input class="input" id="prN" name="nama" value="${esc(me.nama)}"></div>
        <div class="field"><label for="prH">Nomor HP</label><input class="input" id="prH" name="hp" inputmode="tel" value="${esc(me.hp || '')}"></div>
        <div class="dua-kolom"><div class="field"><label for="prA">Alamat</label><input class="input" id="prA" name="alamat" value="${esc(me.alamat || '')}"></div>
        <div class="field"><label for="prR">RT/RW/Blok</label><input class="input" id="prR" name="rt_rw_blok" value="${esc(me.rt_rw_blok || '')}"></div></div>
        <div class="dua-kolom"><div class="field"><label for="prKN">Kontak darurat (nama)</label><input class="input" id="prKN" name="kontak_darurat_nama" value="${esc(me.kontak_darurat_nama || '')}"></div>
        <div class="field"><label for="prKH">Kontak darurat (HP)</label><input class="input" id="prKH" name="kontak_darurat_hp" inputmode="tel" value="${esc(me.kontak_darurat_hp || '')}"></div></div></form>`,
      kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-primer" data-simpan>Simpan</button>',
      setelah(el, lapis) {
        el.querySelector('[data-foto]').onclick = async () => { const m = await App.media.pilih({ capture: 'user', maks: 600 }); if (m) { foto = m; el.querySelector('[data-foto] .ava').innerHTML = `<img src="${m.preview}" alt="">`; } };
        el.querySelector('[data-simpan]').onclick = (e) => App.sibuk(e.currentTarget, async () => {
          const d = App.bacaForm(el.querySelector('form'));
          if (foto) d.media = { data: foto.data, mime: foto.mime, nama: foto.nama };
          const r = await App.api('profilSimpan', d);
          if (r.success) { App.auth.perbaruiUser(r.data); App.toast(r.message, 'sukses'); App.lembar.tutup(lapis); App.muatPublik({ diam: true }); App.segarkan(); }
        });
      }
    });
  };

  // ───────── NOTIFIKASI ─────────
  H.notifikasi = {
    level: 1,
    render() {
      const d = App.state.denyut || {};
      const lv = App.auth.level();
      const lihatInfo = App.baca('lihatInfo', '');
      const infoBaru = (App.pub().info || []).filter((i) => i.dibuat > lihatInfo);
      const item = [];
      (d.sos || []).forEach((s) => item.push(`<div class="baris" style="border-color:var(--sos)"><span class="ikon-bulat w-sos">${ico('emergency')}</span><div class="tengah"><div class="judul">SOS ${esc(s.jenis)} — ${esc(s.pelapor)}</div><div class="sub">${esc(u.relatif(s.waktu))} · ${esc(s.status)}${s.ditangani ? ' oleh ' + esc(s.ditangani) : ''}</div></div>
        ${lv >= 2 ? `<div class="alat">${s.lat ? `<a class="btn btn-kecil btn-garis" target="_blank" rel="noopener" href="${u.peta(s.lat, s.lng)}">${ico('map')}</a>` : ''}${s.hp ? `<a class="btn btn-kecil btn-garis" href="${u.tel(s.hp)}">${ico('call')}</a>` : ''}${s.status === 'Aktif' ? `<button class="btn btn-kecil btn-aksen" data-act="tanganiSos" data-id="${esc(s.id)}">Tangani</button>` : ''}</div>` : ''}</div>`));
      if (d.tugas) item.push(`<a class="baris" href="#/tugas"><span class="ikon-bulat w-aksen">${ico('task')}</span><div class="tengah"><div class="judul">${d.tugas} laporan perlu Anda tindak lanjuti</div></div>${ico('chevron')}</a>`);
      if (d.jokiDiambil) item.push(`<a class="baris" href="#/jadwal?tab=saya"><span class="ikon-bulat w-sukses">${ico('swap')}</span><div class="tengah"><div class="judul">Permintaan joki Anda sudah diambil alih</div></div>${ico('chevron')}</a>`);
      if (d.berhalanganMenunggu) item.push(`<a class="baris" href="#/admin/berhalangan"><span class="ikon-bulat w-awas">${ico('money')}</span><div class="tengah"><div class="judul">${d.berhalanganMenunggu} denda/konsumsi menunggu konfirmasi</div></div>${ico('chevron')}</a>`);
      if (d.tukarMasuk) item.push(`<a class="baris" href="#/riwayat"><span class="ikon-bulat w-awas">${ico('swap')}</span><div class="tengah"><div class="judul">${d.tukarMasuk} permintaan tukar jadwal untuk Anda</div></div>${ico('chevron')}</a>`);
      if (d.laporanBaru) item.push(`<a class="baris" href="#/admin/laporan"><span class="ikon-bulat w-aksen">${ico('report')}</span><div class="tengah"><div class="judul">${d.laporanBaru} laporan baru belum ditugaskan</div></div>${ico('chevron')}</a>`);
      if (d.tukarMenunggu) item.push(`<a class="baris" href="#/admin/tukar"><span class="ikon-bulat w-awas">${ico('swap')}</span><div class="tengah"><div class="judul">${d.tukarMenunggu} tukar jadwal menunggu keputusan</div></div>${ico('chevron')}</a>`);
      if (d.wargaMenunggu) item.push(`<a class="baris" href="#/admin/anggota?f=Menunggu"><span class="ikon-bulat w-info">${ico('verified')}</span><div class="tengah"><div class="judul">${d.wargaMenunggu} warga menunggu verifikasi</div></div>${ico('chevron')}</a>`);
      if (d.pesanTerakhir && d.pesanTerakhir > App.baca('lihatPesan', '')) item.push(`<a class="baris" href="#/pesan"><span class="ikon-bulat w-info">${ico('chat')}</span><div class="tengah"><div class="judul">Pesan baru dari rekan petugas</div><div class="sub">${esc(u.relatif(d.pesanTerakhir))}</div></div>${ico('chevron')}</a>`);
      infoBaru.forEach((i) => item.push(`<button class="baris" data-act="bukaInfo" data-id="${esc(i.id)}"><span class="ikon-bulat w-info">${ico('campaign')}</span><div class="tengah"><div class="judul">${esc(i.judul)}</div><div class="sub">${esc(i.kategori)} · ${esc(u.relatif(i.dibuat))}</div></div></button>`));
      setTimeout(() => { const t = (App.pub().info || []).reduce((m, i) => (i.dibuat > m ? i.dibuat : m), ''); if (t) App.simpan('lihatInfo', t); App.perbaruiLencana(); }, 1500);
      return App.kerangka({ judul: 'Notifikasi', isi: `<div class="daftar">${item.join('') || u.kosong('Tidak ada pemberitahuan baru.', 'bell')}</div>
        <p class="muted kecil">Aplikasi memeriksa kabar terbaru setiap ±20 detik selama dibuka. Saat aplikasi ditutup, notifikasi tidak muncul — gunakan grup WA sebagai cadangan.</p>` });
    }
  };
  A.tanganiSos = (el) => App.sibuk(el, async () => {
    const r = await App.api('sosUpdate', { id: el.dataset.id, status: 'Ditangani' });
    if (r.success) { App.toast('Anda tercatat menangani SOS ini.', 'sukses'); App.denyut.ketuk(); }
  });

  // ───────── RIWAYAT PIKET & TUKAR ─────────
  H.riwayat = {
    level: 2,
    render() {
      const rw = App.state.riwayat;
      if (!rw) { muatRiwayat().then(() => App.segarkan()); return App.kerangka({ judul: 'Riwayat Piket', isi: '<div class="kerangka" style="height:220px"></div>' }); }
      const hariIni = App.pub().hariIni || u.hariIni();
      const lalu = rw.jadwal.filter((j) => j.tanggal <= hariIni);
      const tukar = rw.tukar.map((t) => `<div class="baris"><span class="ikon-bulat w-awas">${ico('swap')}</span><div class="tengah"><div class="judul">${t.saya_pemohon ? 'Anda → ' + esc(t.pengganti) : esc(t.pemohon) + ' meminta Anda menggantikan'}</div>
        <div class="sub">Jadwal ${esc(t.asal)}${t.balasan ? ' ⇄ ' + esc(t.balasan) : ''}${t.alasan ? ' · “' + esc(t.alasan) + '”' : ''}</div>
        ${!t.saya_pemohon && t.status === 'Menunggu Rekan' ? `<div class="alat" style="margin-top:8px"><button class="btn btn-kecil btn-sukses" data-act="jawabTukar" data-id="${esc(t.id)}" data-v="1">Setuju</button><button class="btn btn-kecil btn-garis" data-act="jawabTukar" data-id="${esc(t.id)}" data-v="0">Tolak</button></div>` : ''}</div>${u.lencanaStatus(t.status)}</div>`).join('');
      const r = rw.rekap;
      return App.kerangka({ judul: 'Riwayat Piket',
        isi: `<div class="stat-grid" style="grid-template-columns:repeat(4,1fr)"><div class="stat"><b class="c-sukses">${r.hadir}</b><span>Hadir</span></div><div class="stat"><b class="c-awas">${r.terlambat}</b><span>Terlambat</span></div>
          <div class="stat"><b class="c-primer">${r.izin}</b><span>Izin</span></div><div class="stat"><b class="c-sos">${r.alpa}</b><span>Alpa</span></div></div>
          ${tukar ? `<section><div class="judul-bagian"><h2>Tukar jadwal</h2></div><div class="daftar">${tukar}</div></section>` : ''}
          <section><div class="judul-bagian"><h2>60 hari terakhir</h2><a class="tautan" href="#/jadwal?tab=saya">Jadwal ke depan</a></div><div class="daftar">${lalu.map((j) => `<div class="baris"><div class="tengah"><div class="judul">${esc(u.hariDari(j.tanggal))}, ${u.tgl(j.tanggal)} · ${esc(j.shift)}</div>
            <div class="sub">${u.jamTeks(j.jam_mulai)}–${u.jamTeks(j.jam_selesai)}${j.masuk ? ' · masuk ' + u.jam(j.masuk) : ''}${j.keluar ? ' · keluar ' + u.jam(j.keluar) : ''}${Number(j.terlambat) ? ' · telat ' + j.terlambat + ' mnt' : ''}</div></div>${u.lencanaStatus(j.status)}</div>`).join('') || u.kosong('Belum ada riwayat piket.', 'history')}</div></section>` });
    }
  };
  A.jawabTukar = (el) => App.sibuk(el, async () => {
    const r = await App.api('tukarJawab', { id: el.dataset.id, terima: el.dataset.v === '1' });
    if (r.success) { App.toast(r.message, 'sukses'); await muatRiwayat(); App.denyut.ketuk(); App.segarkan(); }
  });

  // ───────── TUGAS TINDAK LANJUT ─────────
  H.tugas = {
    level: 2, fitur: 'lapor',
    render() {
      const rw = App.state.riwayat;
      if (!rw) { muatRiwayat().then(() => App.segarkan()); return App.kerangka({ judul: 'Tugas Laporan', isi: '<div class="kerangka" style="height:200px"></div>' }); }
      return App.kerangka({ judul: 'Tugas Laporan',
        isi: `<p class="muted">Laporan kejadian yang ditugaskan koordinator kepada Anda.</p><div class="daftar">${rw.tugas.map((l) => `<button class="baris" data-act="bukaTugas" data-id="${esc(l.id)}"><span class="ikon-bulat w-aksen">${ico('task')}</span>
          <div class="tengah"><div class="judul">${esc(l.jenis)}</div><div class="sub">${u.tglJam(l.waktu_kejadian)}${l.lokasi_teks ? ' · ' + esc(l.lokasi_teks) : ''}</div></div>${u.lencanaStatus(l.status)}</button>`).join('') || u.kosong('Tidak ada tugas untuk Anda.', 'task')}</div>` });
    }
  };
  A.bukaTugas = (el) => {
    const l = (App.state.riwayat.tugas || []).find((x) => x.id === el.dataset.id); if (!l) return;
    App.lembar.buka({
      judul: 'Tindak lanjut', penuh: true,
      isi: isiDetailLaporan(l) + `<form class="form" style="margin-top:16px" id="fTL"><div class="field"><label for="tlS">Ubah status</label><select class="input" id="tlS" name="status">
        ${['Diproses', 'Selesai'].map((s) => `<option ${l.status === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
        <div class="field"><label for="tlC">Catatan tindakan</label><textarea class="input" id="tlC" name="catatan" placeholder="Apa yang sudah dilakukan?"></textarea></div></form>`,
      kaki: '<button class="btn btn-garis" data-tutup>Tutup</button><button class="btn btn-primer" data-simpan>Simpan</button>',
      setelah(e2, lapis) {
        e2.querySelector('[data-simpan]').onclick = (ev) => App.sibuk(ev.currentTarget, async () => {
          const d = App.bacaForm(e2.querySelector('form'));
          const r = await App.api('updateLaporan', { id: l.id, status: d.status, catatan: d.catatan });
          if (r.success) { App.toast(r.message, 'sukses'); App.lembar.tutup(lapis); await muatRiwayat(); App.denyut.ketuk(); App.segarkan(); }
        });
      }
    });
  };

  // ───────── ABSEN (QR + selfie + GPS) ─────────
  H.absen = {
    level: 2, fitur: 'absen',
    render() {
      const rw = App.state.riwayat;
      if (!H.absen._muat && (!rw || Date.now() - (App.state.riwayatT || 0) > 30000)) { H.absen._muat = true; muatRiwayat().then(() => { H.absen._muat = false; App.segarkan(); }); }
      if (!rw) return App.kerangka({ judul: 'Absen Piket', isi: '<div class="kerangka" style="height:260px"></div>' });
      const j = rw.jadwal.find((x) => x.id === rw.jadwalSaatIni);
      if (!j) {
        const hariIni = App.pub().hariIni || u.hariIni();
        const next = rw.jadwal.filter((x) => x.tanggal >= hariIni && x.status === 'Belum hadir').slice(-1)[0];
        return App.kerangka({ judul: 'Absen Piket',
          isi: `<div class="kartu" style="text-align:center;display:grid;gap:10px;justify-items:center">${ico('calendar', 'c-primer')}<h2>Belum waktunya piket</h2>
            <p class="muted">Absen dibuka 60 menit sebelum shift Anda dimulai.</p>
            ${next ? `<p>Jadwal berikutnya: <b>${esc(u.hariDari(next.tanggal))}, ${u.tgl(next.tanggal)}</b><br>${esc(next.shift)} · ${u.jamTeks(next.jam_mulai)}–${u.jamTeks(next.jam_selesai)} ${esc(App.zona())}</p>` : ''}
            <a class="btn btn-garis" href="#/jadwal?tab=saya">Lihat jadwal saya</a></div>` });
      }
      const info = `<div class="kartu-datar"><p class="label">Shift Anda</p><h2 style="font-size:18px">${esc(App.namaKelompok(j.kelompok_id))} · ${esc(j.shift)}</h2>
        <p class="mono muted">${u.tgl(j.tanggal, true)} · ${u.jamTeks(j.jam_mulai)}–${u.jamTeks(j.jam_selesai)} ${esc(App.zona())}</p></div>`;
      if (j.masuk && !j.keluar) {
        return App.kerangka({ judul: 'Absen Piket',
          isi: `${info}<div class="pita sukses">${ico('check')}<div>Check-in ${u.jam(j.masuk)} — status <b>${esc(j.status)}</b>${Number(j.terlambat) ? ' (' + j.terlambat + ' menit)' : ''}. Selamat bertugas!</div></div>
            ${App.fitur('story') ? `<button class="btn btn-aksen btn-blok" data-act="kamera">${ico('camera')} Rekam story ronda</button>` : ''}
            <button class="btn btn-primer btn-blok" data-act="checkout" data-sibuk="Mencatat…">${ico('logout')} Check-out (selesai bertugas)</button>
            <p class="muted kecil">Check-out memakai lokasi GPS Anda. Foto opsional.</p>` });
      }
      if (j.keluar) return App.kerangka({ judul: 'Absen Piket', isi: `${info}<div class="pita sukses">${ico('check')}<div>Anda sudah check-in ${u.jam(j.masuk)} dan check-out ${u.jam(j.keluar)}. Terima kasih!</div></div>` });
      return App.kerangka({ judul: 'Absen Piket',
        isi: `${info}<div class="langkah" aria-hidden="true"><i id="lk1"></i><i id="lk2"></i><i id="lk3"></i></div>
          <div class="daftar">
            <button class="baris" data-act="pindaiQR"><span class="ikon-bulat w-sukses">${ico('qr')}</span><div class="tengah"><div class="judul">1. Pindai QR di pos</div><div class="sub" id="stQr">Belum dipindai</div></div>${ico('chevron')}</button>
            <button class="baris" data-act="selfie"><span class="ikon-bulat w-aksen">${ico('camera')}</span><div class="tengah"><div class="judul">2. Foto selfie di pos</div><div class="sub" id="stFoto">Belum ada foto</div></div><span id="prevSelfie"></span></button>
            <button class="baris" data-act="cekGps"><span class="ikon-bulat w-info">${ico('gps')}</span><div class="tengah"><div class="judul">3. Lokasi GPS</div><div class="sub" id="stGps">Membaca lokasi…</div></div></button>
          </div>
          <div class="field"><label for="abCat">Catatan (opsional, mis. alasan terlambat)</label><input class="input" id="abCat" placeholder="Contoh: hujan deras"></div>
          <button class="btn btn-sukses btn-blok" data-act="kirimAbsen" data-sibuk="Mencatat kehadiran…">${ico('check')} Check-in sekarang</button>` });
    },
    setelah() {
      const st = H.absen.st = H.absen.st && H.absen.st.id === (App.state.riwayat || {}).jadwalSaatIni ? H.absen.st : { id: (App.state.riwayat || {}).jadwalSaatIni };
      H.absen.tampilStatus();
      if (!st.lok && $('#stGps')) App.lokasi(12000).then((l) => { st.lok = l; H.absen.tampilStatus(); });
    },
    tampilStatus() {
      const st = H.absen.st || {};
      const s = (id, teks, ok) => { const e = $(id); if (e) e.innerHTML = ok ? `<span class="c-sukses tebal">${teks}</span>` : teks; };
      s('#stQr', st.kode ? 'Kode cocok terbaca ✓' : 'Belum dipindai', !!st.kode);
      s('#stFoto', st.foto ? 'Foto siap ✓' : 'Belum ada foto', !!st.foto);
      s('#stGps', st.lok ? 'Terbaca (±' + st.lok.akurasi + ' m) ✓' : (st.lok === null ? 'Tidak terbaca — ketuk untuk coba lagi' : 'Membaca lokasi…'), !!st.lok);
      const p = $('#prevSelfie'); if (p && st.foto) p.innerHTML = `<img src="${st.foto.preview}" alt="Selfie" style="width:44px;height:44px;border-radius:10px;object-fit:cover">`;
      ['#lk1', '#lk2', '#lk3'].forEach((id, i) => { const e = $(id); if (e) e.classList.toggle('ok', !![st.kode, st.foto, st.lok][i]); });
    }
  };
  A.selfie = async () => { const m = await App.media.sumber({ capture: 'user', maks: 900, judul: 'Foto selfie di pos' }); if (m) { H.absen.st.foto = m; H.absen.tampilStatus(); } };
  A.cekGps = async (el) => { const st = H.absen.st; $('#stGps').textContent = 'Membaca lokasi…'; st.lok = await App.lokasi(12000); H.absen.tampilStatus(); if (!st.lok) App.toast('Izinkan akses lokasi di browser, lalu coba lagi.', 'galat'); };
  A.pindaiQR = async () => { const k = await pindaiQR(); if (k) { H.absen.st.kode = k; H.absen.tampilStatus(); } };
  A.kirimAbsen = (el) => App.sibuk(el, async () => {
    const st = H.absen.st || {};
    if (!st.kode) return App.toast('Pindai QR di pos dulu.', 'galat');
    if (!st.foto) return App.toast('Ambil foto selfie dulu.', 'galat');
    if (!st.lok) { st.lok = await App.lokasi(8000); H.absen.tampilStatus(); }
    const r = await App.api('absenMasuk', { kode: st.kode, lat: st.lok ? st.lok.lat : '', lng: st.lok ? st.lok.lng : '', catatan: ($('#abCat') || {}).value || '',
      media: { data: st.foto.data, mime: st.foto.mime, nama: st.foto.nama } });
    if (r.success) { H.absen.st = null; App.toast(r.message, r.data.status === 'Hadir' ? 'sukses' : '', 4000); await muatRiwayat(); await App.muatPublik({ diam: true, render: false }); App.segarkan(); }
  });
  A.checkout = (el) => App.sibuk(el, async () => {
    const lok = await App.lokasi(10000);
    const r = await App.api('absenKeluar', { lat: lok ? lok.lat : '', lng: lok ? lok.lng : '' });
    if (r.success) { App.toast(r.message, 'sukses'); await muatRiwayat(); await App.muatPublik({ diam: true, render: false }); App.segarkan(); }
  });

  /** Pindai QR: kamera langsung (BarcodeDetector / jsQR) atau ketik kode manual. */
  function pindaiQR() {
    return new Promise((res) => {
      let stream = null, jalan = true, hasil = null;
      const berhenti = () => { jalan = false; if (stream) stream.getTracks().forEach((t) => t.stop()); };
      const lapis = App.lembar.buka({
        judul: 'Pindai QR pos', penuh: true,
        isi: `<div style="display:grid;gap:14px"><div class="qr-video"><video playsinline muted autoplay></video></div>
          <p class="muted kecil" id="qrMsg" style="text-align:center">Arahkan kamera ke QR yang tertempel di pos.</p>
          <div class="field"><label for="qrManual">Atau ketik kode di bawah QR</label><div style="display:flex;gap:8px"><input class="input mono" id="qrManual" maxlength="20" autocapitalize="characters" placeholder="Contoh: K7MQ2P" style="text-transform:uppercase"><button class="btn btn-primer" type="button" data-pakai>Pakai</button></div></div></div>`,
        saatTutup() { berhenti(); res(hasil); },
        setelah(el, lp) {
          const selesai = (kode) => { hasil = String(kode).trim(); App.lembar.tutup(lp); };
          el.querySelector('[data-pakai]').onclick = () => { const v = el.querySelector('#qrManual').value.trim(); if (v.length >= 4) selesai(v); else App.toast('Kode terlalu pendek.', 'galat'); };
          const video = el.querySelector('video'), msg = el.querySelector('#qrMsg');
          if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { msg.textContent = 'Kamera tidak tersedia di browser ini. Ketik kode manual.'; return; }
          navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false }).then(async (s) => {
            stream = s; video.srcObject = s; await video.play().catch(() => {});
            let det = null;
            if ('BarcodeDetector' in window) { try { det = new window.BarcodeDetector({ formats: ['qr_code'] }); } catch (e) { det = null; } }
            if (!det) { try { await App.muatSkrip('https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js'); } catch (e) { msg.textContent = 'Pemindai tidak termuat. Ketik kode manual.'; } }
            const c = document.createElement('canvas'), cx = c.getContext('2d', { willReadFrequently: true });
            const loop = async () => {
              if (!jalan) return;
              try {
                if (video.readyState >= 2) {
                  if (det) { const r = await det.detect(video); if (r && r[0]) return selesai(r[0].rawValue); }
                  else if (window.jsQR) {
                    c.width = video.videoWidth; c.height = video.videoHeight; cx.drawImage(video, 0, 0);
                    const r = window.jsQR(cx.getImageData(0, 0, c.width, c.height).data, c.width, c.height);
                    if (r && r.data) return selesai(r.data);
                  }
                }
              } catch (e) { /* lanjut */ }
              setTimeout(loop, 250);
            };
            loop();
          }).catch(() => { msg.textContent = 'Izin kamera ditolak. Ketik kode di bawah QR secara manual.'; });
        }
      });
      return lapis;
    });
  }

  // ───────── KAMERA STORY ─────────
  A.kamera = async () => {
    const m = await App.media.sumber({ video: true, judul: 'Story ronda' });
    if (!m) return;
    App.lembar.buka({
      judul: 'Story ronda', penuh: true,
      isi: `<div class="form">${m.tipe === 'video' ? `<video src="${m.preview}" controls playsinline style="width:100%;max-height:50vh;border-radius:12px;background:#000"></video>` : `<img src="${m.preview}" alt="Pratinjau" style="width:100%;max-height:50vh;object-fit:contain;border-radius:12px;background:#000">`}
        <div class="field"><label for="stCap">Keterangan</label><input class="input" id="stCap" maxlength="200" placeholder="Contoh: Patroli lorong B, aman" autofocus></div>
        <p class="muted kecil">Story tampil di beranda dan bisa dilihat warga.</p></div>`,
      kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-aksen" data-kirim data-sibuk="Mengunggah…">Kirim story</button>',
      setelah(el, lapis) {
        el.querySelector('[data-kirim]').onclick = (e) => App.sibuk(e.currentTarget, async () => {
          const lok = await Promise.race([App.lokasi(4000), new Promise((r) => setTimeout(() => r(null), 4000))]);
          const r = await App.api('unggahStory', { media: { data: m.data, mime: m.mime, nama: m.nama }, caption: el.querySelector('#stCap').value, lat: lok ? lok.lat : '', lng: lok ? lok.lng : '' });
          if (r.success) { App.toast(r.message, 'sukses'); App.lembar.tutup(lapis); App.muatPublik({ diam: true, paksa: true }); }
        });
      }
    });
  };

  // ───────── PESAN ANTARPETUGAS ─────────
  H.pesan = {
    level: 2, fitur: 'pesan',
    render(r) {
      const ruang = r.query.get('r') || 'umum';
      const d = App.state.pesan && App.state.pesan.ruangAktif === ruang ? App.state.pesan : null;
      if (!d) setTimeout(() => H.pesan.muat(ruang), 0);
      const daftarRuang = (d && d.ruang) || App.state.ruangPesan || ['umum'];
      const me = saya();
      return App.kerangka({ judul: 'Pesan Petugas', nav: 'pesan',
        isi: `<div class="segmen">${daftarRuang.map((x) => `<button class="${x === ruang ? 'aktif' : ''}" data-act="ruangPesan" data-r="${esc(x)}">${x === 'umum' ? 'Umum' : esc(App.namaKelompok(x.slice(2)))}</button>`).join('')}</div>
          <div class="chat" id="chat">${d ? (d.pesan.map((p) => `<div class="gelembung ${p.user_id === me.id ? 'saya' : ''}">${p.user_id === me.id ? '' : `<small>${esc(p.nama)}</small>`}${esc(p.isi)}<small style="text-align:right;margin:2px 0 0">${u.jam(p.waktu)} · ${esc(u.tgl(p.waktu))}</small></div>`).join('') || u.kosong('Belum ada pesan. Mulai percakapan.', 'chat')) : '<div class="kerangka" style="height:160px"></div>'}</div>`,
        ekstra: `<form class="chat-input" id="fPesan"><div class="wadah" style="max-width:760px"><input class="input" name="isi" maxlength="500" placeholder="Tulis pesan…" autocomplete="off" aria-label="Tulis pesan"><button class="btn btn-primer btn-ikon" style="width:46px;height:46px" aria-label="Kirim">${ico('send')}</button></div></form>` });
    },
    async muat(ruang) {
      const r = await App.api('pesanList', { ruang }, { diam: true });
      if (r.success) {
        App.state.pesan = Object.assign({ ruangAktif: ruang }, r.data);
        App.state.ruangPesan = r.data.ruang;
        const t = r.data.pesan.reduce((m, p) => (p.waktu > m ? p.waktu : m), '');
        if (t) App.simpan('lihatPesan', t);
        if (App.rute().bagian[0] === 'pesan') { App.segarkan(); const c = $('#chat'); if (c) window.scrollTo(0, document.body.scrollHeight); }
      }
    },
    setelah(el, r) {
      const ruang = r.query.get('r') || 'umum';
      const f = $('#fPesan', el);
      f.addEventListener('submit', async (e) => {
        e.preventDefault();
        const inp = f.querySelector('input'); const isi = inp.value.trim(); if (!isi) return;
        inp.value = ''; inp.disabled = true;
        const res = await App.api('pesanKirim', { ruang, isi });
        inp.disabled = false; inp.focus();
        if (res.success) { App.state.pesan = Object.assign({ ruangAktif: ruang }, res.data); App.segarkan(); window.scrollTo(0, document.body.scrollHeight); }
        else inp.value = isi;
      });
      clearInterval(H.pesan._t);
      H.pesan._t = setInterval(() => { if (App.rute().bagian[0] !== 'pesan') return clearInterval(H.pesan._t); if (!document.hidden && !App.lembar.tumpuk.length) H.pesan.muat(ruang); }, 10000);
    }
  };
  A.ruangPesan = (el) => { App.state.pesan = null; App.pergi('#/pesan?r=' + encodeURIComponent(el.dataset.r)); };

  // ───────── INVENTARIS (petugas) ─────────
  H.inventaris = {
    level: 2, fitur: 'inventaris',
    render() {
      const d = App.state.inv;
      if (!d) { App.api('inventarisList', {}, { diam: true }).then((r) => { if (r.success) { App.state.inv = r.data; App.segarkan(); } }); return App.kerangka({ judul: 'Inventaris Pos', isi: '<div class="kerangka" style="height:220px"></div>' }); }
      const aktif = d.pinjam.filter((p) => !p.waktu_kembali);
      return App.kerangka({ judul: 'Inventaris Pos',
        isi: `${aktif.length ? `<section><div class="judul-bagian"><h2>Sedang saya pinjam</h2></div><div class="daftar">${aktif.map((p) => `<div class="baris"><span class="ikon-bulat w-aksen">${ico('inventory')}</span><div class="tengah"><div class="judul">${esc(p.barang)} × ${esc(p.jumlah)}</div><div class="sub">Sejak ${u.tglJam(p.waktu_pinjam)}</div></div><button class="btn btn-kecil btn-primer" data-act="kembalikan" data-id="${esc(p.id)}">Kembalikan</button></div>`).join('')}</div></section>` : ''}
          <section><div class="judul-bagian"><h2>Perlengkapan pos</h2></div><div class="daftar">${d.barang.map((b) => `<div class="baris"><span class="ikon-bulat w-netral">${ico('inventory')}</span><div class="tengah"><div class="judul">${esc(b.nama)}</div>
            <div class="sub">${esc(b.kategori || '')} · tersedia ${b.tersedia}/${esc(b.jumlah)} · ${esc(b.lokasi || '')}</div></div>${u.lencanaStatus(b.kondisi || 'Baik')}
            ${b.tersedia > 0 && b.kondisi !== 'Hilang' && b.kondisi !== 'Rusak Berat' ? `<button class="btn btn-kecil btn-garis" data-act="pinjam" data-id="${esc(b.id)}" data-n="${esc(b.nama)}" data-max="${b.tersedia}">Pinjam</button>` : ''}</div>`).join('') || u.kosong('Belum ada data inventaris.', 'inventory')}</div></section>` });
    }
  };
  A.pinjam = (el) => {
    App.lembar.buka({
      judul: 'Pinjam ' + el.dataset.n,
      isi: `<form class="form"><div class="field"><label for="pjN">Jumlah (maks. ${esc(el.dataset.max)})</label><input class="input" id="pjN" name="jumlah" type="number" min="1" max="${esc(el.dataset.max)}" value="1"></div>
        <div class="field"><label for="pjC">Keperluan</label><input class="input" id="pjC" name="catatan" placeholder="Contoh: patroli malam"></div></form>`,
      kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-primer" data-ok>Pinjam</button>',
      setelah(e2, lapis) {
        e2.querySelector('[data-ok]').onclick = (ev) => App.sibuk(ev.currentTarget, async () => {
          const d = App.bacaForm(e2.querySelector('form'));
          const r = await App.api('pinjamBarang', { barang_id: el.dataset.id, jumlah: d.jumlah, catatan: d.catatan });
          if (r.success) { App.toast(r.message, 'sukses'); App.lembar.tutup(lapis); App.state.inv = null; App.segarkan(); }
        });
      }
    });
  };
  A.kembalikan = (el) => {
    App.lembar.buka({
      judul: 'Kembalikan barang',
      isi: `<form class="form"><div class="field"><span class="label">Kondisi saat dikembalikan</span><div class="pilihan-grid">${['Baik', 'Rusak Ringan', 'Rusak Berat', 'Hilang'].map((k, i) => `<label class="pilihan ${i === 0 ? 'aktif' : ''}"><input class="sr" type="radio" name="kondisi_kembali" value="${k}" ${i === 0 ? 'checked' : ''}>${k}</label>`).join('')}</div></div>
        <div class="field"><label for="kbC">Catatan</label><input class="input" id="kbC" name="catatan"></div></form>`,
      kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-primer" data-ok>Kembalikan</button>',
      setelah(e2, lapis) {
        $$('.pilihan input', e2).forEach((i) => i.onchange = () => $$('.pilihan', e2).forEach((p) => p.classList.toggle('aktif', p.querySelector('input').checked)));
        e2.querySelector('[data-ok]').onclick = (ev) => App.sibuk(ev.currentTarget, async () => {
          const d = App.bacaForm(e2.querySelector('form'));
          const r = await App.api('kembalikanBarang', Object.assign({ id: el.dataset.id }, d));
          if (r.success) { App.toast(r.message, 'sukses'); App.lembar.tutup(lapis); App.state.inv = null; App.segarkan(); }
        });
      }
    });
  };

  // ───────── BERHALANGAN (perwakilan / denda / joki / konsumsi) ─────────
  App.formBerhalangan = function (o) {
    // o: { jadwal, userId (opsional, untuk koordinator), namaAnggota, selesai() }
    const j = o.jadwal;
    const denda = u.rupiah(App.set('denda_ronda') || 100000);
    const pilihan = [
      ['Perwakilan', 'people', 'Diwakilkan', 'Keluarga/kenalan datang menggantikan Anda'],
      ['Joki', 'swap', 'Cari joki', 'Tampil di halaman publik; anggota lain bisa mengambil alih'],
      ['Konsumsi', 'storefront', 'Ganti konsumsi', App.set('contoh_konsumsi') || 'Gorengan, kopi/teh'],
      ['Denda', 'money', 'Bayar ' + denda, 'Uang masuk ke kas keamanan']
    ].filter((x) => x[0] !== 'Joki' || App.fitur('joki_publik'));
    App.lembar.buka({
      judul: 'Berhalangan ronda', penuh: true,
      isi: `<form class="form" id="fBh"><div class="pita info">${ico('calendar')}<div>${o.namaAnggota ? '<b>' + esc(o.namaAnggota) + '</b> · ' : ''}${esc(u.hariDari(j.tanggal))}, ${u.tgl(j.tanggal)} · ${esc(j.shift)} ${u.jamTeks(j.jam_mulai)}–${u.jamTeks(j.jam_selesai)}</div></div>
        <div class="field"><span class="label">Pilih cara mengganti ronda</span><div class="daftar">${pilihan.map((x, i) => `<label class="pilihan ${i === 0 ? 'aktif' : ''}" style="align-items:flex-start">
          <input class="sr" type="radio" name="opsi" value="${x[0]}" ${i === 0 ? 'checked' : ''}>${ico(x[1])}<span><b>${esc(x[2])}</b><br><small class="muted" style="font-weight:400">${esc(x[3])}</small></span></label>`).join('')}</div></div>
        <div data-untuk="Perwakilan" class="form"><div class="field"><label for="bhN">Nama perwakilan</label><input class="input" id="bhN" name="perwakilan_nama" placeholder="Contoh: Rian (anak)"></div>
          <div class="field"><label for="bhH">HP perwakilan (opsional)</label><input class="input" id="bhH" name="perwakilan_hp" inputmode="tel"></div></div>
        <div data-untuk="Joki" class="form hidden"><div class="field"><label for="bhI">Imbalan untuk joki (opsional)</label><input class="input" id="bhI" name="imbalan" placeholder="Contoh: Rp50.000 atau rokok + kopi"></div></div>
        <div data-untuk="Konsumsi" class="form hidden"><div class="field"><label for="bhK">Konsumsi yang dibawa</label><input class="input" id="bhK" name="konsumsi" placeholder="Contoh: gorengan 30 + kopi 1 termos"></div></div>
        <div data-untuk="Denda" class="hidden"><div class="pita awas">${ico('money')}<div>Serahkan <b>${denda}</b> ke koordinator/bendahara. Setelah diterima, koordinator menandai lunas dan uangnya tercatat di kas.</div></div></div>
        <div class="field"><label for="bhA">Alasan</label><input class="input" id="bhA" name="alasan" placeholder="Contoh: sakit, ada acara keluarga"></div></form>`,
      kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-primer" data-kirim>Kirim</button>',
      setelah(el, lapis) {
        const f = el.querySelector('form');
        const ubah = () => {
          const v = (f.querySelector('[name=opsi]:checked') || {}).value;
          $$('.pilihan', f).forEach((p) => p.classList.toggle('aktif', p.querySelector('input').checked));
          $$('[data-untuk]', f).forEach((d) => d.classList.toggle('hidden', d.dataset.untuk !== v));
        };
        $$('[name=opsi]', f).forEach((i) => i.addEventListener('change', ubah));
        el.querySelector('[data-kirim]').onclick = (e) => App.sibuk(e.currentTarget, async () => {
          const d = App.bacaForm(f);
          const r = await App.api('berhalanganAjukan', Object.assign({ jadwal_id: j.id, user_id: o.userId || '' }, d));
          if (r.success) { App.toast(r.message, 'sukses', 4500); App.lembar.tutup(lapis); if (o.selesai) o.selesai(); }
        });
      }
    });
  };
  A.berhalangan = (el) => {
    const j = ((App.state.riwayat || {}).jadwal || []).find((x) => x.id === el.dataset.id); if (!j) return;
    App.formBerhalangan({ jadwal: j, selesai: async () => { await muatRiwayat(); App.muatPublik({ diam: true, paksa: true }); App.segarkan(); } });
  };
  A.batalBh = async (el) => {
    if (!(await App.konfirmasi({ judul: 'Batalkan berhalangan?', teks: 'Anda kembali terjadwal ronda pada tanggal tersebut.', ya: 'Batalkan pengajuan' }))) return;
    const r = await App.api('berhalanganBatal', { id: el.dataset.id });
    if (r.success) { App.toast(r.message, 'sukses'); await muatRiwayat(); App.muatPublik({ diam: true, paksa: true }); App.segarkan(); }
  };

  // ───────── PAPAN JOKI (publik) ─────────
  H.joki = {
    fitur: 'joki_publik',
    render() {
      const list = App.pub().joki || [];
      const me = saya();
      return App.kerangka({ judul: 'Joki Ronda', nav: 'joki',
        isi: `<p class="muted">Anggota yang berhalangan mencari pengganti. Ambil alih bila Anda bisa ronda di jadwal itu; jangan lupa absen QR di pos.</p>
          <div class="daftar">${list.map((x) => `<div class="kartu" style="display:grid;gap:8px">
            <div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start"><div><h3 style="font-size:16px">${esc(u.hariDari(x.tanggal))}, ${u.tgl(x.tanggal)}</h3>
              <p class="mono muted kecil">${esc(App.namaKelompok(x.kelompok_id))} · ${esc(x.shift)} · ${u.jamTeks(x.jam_mulai)}–${u.jamTeks(x.jam_selesai)} ${esc(App.zona())}</p></div>
              ${x.imbalan ? `<span class="badge aksen">${esc(x.imbalan)}</span>` : ''}</div>
            <p>Menggantikan <b>${esc(x.nama)}</b>${x.alasan ? ' — ' + esc(x.alasan) : ''}</p>
            ${me && App.auth.level() >= 2 ? (x.user_id === me.id ? '<span class="badge">Permintaan Anda</span>' : `<button class="btn btn-aksen" data-act="ambilJoki" data-id="${esc(x.id)}" data-n="${esc(x.nama)}">${ico('hand')} Saya ambil alih</button>`)
              : `<a class="btn btn-garis" href="#/masuk">Masuk untuk mengambil alih</a>`}</div>`).join('') || u.kosong('Belum ada permintaan joki. Semua anggota siap ronda.', 'swap')}</div>` });
    }
  };
  A.ambilJoki = async (el) => {
    if (!(await App.konfirmasi({ judul: 'Jadi joki?', teks: 'Anda akan menggantikan ' + esc(el.dataset.n) + ' dan wajib ronda serta absen di jadwal tersebut.', ya: 'Ya, saya ambil alih' }))) return;
    const r = await App.api('jokiAmbil', { id: el.dataset.id });
    if (r.success) { App.toast(r.message, 'sukses', 5000); App.state.riwayat = null; App.muatPublik({ diam: true, paksa: true }); }
  };

  // ───────── LAINNYA (semua menu) ─────────
  H.lainnya = {
    render() {
      const list = App.daftarMenu();
      return App.kerangka({ judul: 'Semua Menu',
        isi: `<div class="kartu"><div class="menu-grid">${list.map(menuItem).join('')}</div></div>
          <div class="daftar"><a class="baris" href="#/akun"><span class="ikon-bulat w-netral">${ico('person')}</span><div class="tengah"><div class="judul">Akun & pengaturan</div></div>${ico('chevron')}</a>
          ${App.auth.level() >= 3 ? `<a class="baris" href="#/admin"><span class="ikon-bulat w-primer">${ico('dashboard')}</span><div class="tengah"><div class="judul">Dasbor</div></div>${ico('chevron')}</a>` : ''}</div>` });
    }
  };

  // Segarkan data saat denyut mendeteksi perubahan yang relevan
  App.saatDenyut = function () {
    const r = App.rute().bagian[0];
    if (r === 'notifikasi' && !App.lembar.tumpuk.length) App.segarkan();
  };
})();
