/* =====================================================================
   SiKamling — Dasbor Koordinator & Super Admin (ala aplikasi)
   HP: bilah atas + tombol kembali + navigasi bawah. Desktop: menu samping.
   ===================================================================== */
(function () {
  'use strict';
  const App = window.App, u = App.u, $ = App.$, $$ = App.$$;
  const esc = u.esc, ico = u.ico;
  const ADM = App.admin = { hal: {} };
  const D = () => App.state.admin || {};
  const A = App.aksi;

  // ───────── Menu dasbor ─────────
  const MENU = [
    { id: '', label: 'Beranda', ikon: 'dashboard', ket: 'Ringkasan hari ini' },
    { id: 'anggota', label: 'Anggota', ikon: 'people', ket: 'Petugas, koordinator, warga' },
    { id: 'kelompok', label: 'Regu & Pola', ikon: 'group', ket: 'Regu ronda & pola mingguan' },
    { id: 'jadwal', label: 'Jadwal & Absensi', ikon: 'calendar', ket: 'Kehadiran per shift', fitur: 'jadwal' },
    { id: 'berhalangan', label: 'Berhalangan & Joki', ikon: 'hand', ket: 'Perwakilan, denda, joki, konsumsi', fitur: 'berhalangan' },
    { id: 'tukar', label: 'Tukar Jadwal', ikon: 'swap', ket: 'Setujui permintaan', fitur: 'tukar' },
    { id: 'laporan', label: 'Laporan Kejadian', ikon: 'report', ket: 'Tugaskan & tindak lanjut', fitur: 'lapor' },
    { id: 'sos', label: 'Riwayat SOS', ikon: 'emergency', ket: 'Alarm darurat', fitur: 'sos' },
    { id: 'story', label: 'Story Ronda', ikon: 'camera', ket: 'Moderasi dokumentasi', fitur: 'story' },
    { id: 'pengumuman', label: 'Pengumuman', ikon: 'campaign', ket: 'Info & peringatan', fitur: 'info' },
    { id: 'darurat', label: 'Nomor Darurat', ikon: 'call', ket: 'Daftar nomor penting', fitur: 'darurat' },
    { id: 'inventaris', label: 'Inventaris', ikon: 'inventory', ket: 'Barang & peminjaman', fitur: 'inventaris' },
    { id: 'iuran', label: 'Warga & Iuran', ikon: 'storefront', ket: 'Iuran per nama per bulan', fitur: 'iuran' },
    { id: 'kas', label: 'Kas', ikon: 'wallet', ket: 'Pemasukan & pengeluaran', fitur: 'kas' },
    { id: 'rekap', label: 'Rekap & Unduh', ikon: 'print', ket: 'Laporan bulanan PDF/Excel', fitur: 'rekap' },
    { id: 'pos', label: 'QR & Status Pos', ikon: 'qr', ket: 'Cetak QR, lokasi pos' },
    { id: 'tampilan', label: 'Tampilan & Menu', ikon: 'palette', ket: 'Nama, warna, on/off fitur', level: 4 }
  ];
  const menuBoleh = () => MENU.filter((m) => (!m.fitur || App.fitur(m.fitur)) && (!m.level || App.auth.level() >= m.level));
  const lencanaMenu = (id) => {
    const d = App.state.denyut || {};
    const n = { laporan: d.laporanBaru, tukar: d.tukarMenunggu, anggota: d.wargaMenunggu, berhalangan: d.berhalanganMenunggu, sos: (d.sos || []).filter((s) => s.status === 'Aktif').length }[id];
    return n ? `<span class="hitung">${n}</span>` : '';
  };

  ADM.kerangka = function (o) {
    const aktif = o.aktif !== undefined ? o.aktif : '';
    const lv = App.auth.level();
    const logo = u.aman(App.set('logo_url'));
    const samping = `<aside class="adm-samping" aria-label="Menu dasbor">
      <div class="merek"><span class="merek-logo">${logo ? `<img src="${esc(logo)}" alt="">` : ico('shield')}</span><div style="min-width:0"><b style="font-family:var(--f-judul)">${esc(App.set('nama_app'))}</b><div class="merek-nama">Dasbor ${lv >= 4 ? 'Super Admin' : 'Koordinator'}</div></div></div>
      ${menuBoleh().map((m) => `<a href="#/admin${m.id ? '/' + m.id : ''}" class="${aktif === m.id ? 'aktif' : ''}">${ico(m.ikon)}${esc(m.label)}${lencanaMenu(m.id)}</a>`).join('')}
      <hr><a href="#/">${ico('external')}Lihat aplikasi</a><a href="#/akun">${ico('person')}Akun saya</a><button data-act="tema">${ico('dark')}Mode gelap/terang</button><button data-act="keluar">${ico('logout')}Keluar</button></aside>`;
    const navB = [['', 'dashboard', 'Beranda'], ['jadwal', 'calendar', 'Piket'], ['laporan', 'report', 'Laporan'], ['kas', 'wallet', 'Kas'], ['menu', 'apps', 'Menu']]
      .filter((x) => !(x[0] === 'kas' && !App.fitur('kas')) && !(x[0] === 'laporan' && !App.fitur('lapor')));
    const nav = `<nav class="nav-bawah" aria-label="Navigasi dasbor">${navB.map((x) => `<a href="#/admin${x[0] ? '/' + x[0] : ''}" class="${(o.nav !== undefined ? o.nav : aktif) === x[0] ? 'aktif' : ''}">${ico(x[1])}<span>${x[2]}</span>${x[0] === 'laporan' ? lencanaMenu('laporan') : ''}</a>`).join('')}</nav>`;
    return `${App.pitaDemo()}<div class="adm">${samping}<div style="min-width:0">
      <header class="adm-atas"><div class="wadah">
        ${o.kembali ? `<a class="btn btn-ikon btn-hantu" href="${o.kembali}" aria-label="Kembali">${ico('back')}</a>` : ''}
        <h1>${esc(o.judul)}</h1>${o.aksi || ''}
        <a class="btn btn-ikon btn-hantu kembali-hp" href="#/" aria-label="Lihat situs">${ico('external')}</a></div></header>
      <main class="adm-isi"><div class="wadah">${o.isi}</div></main></div></div>${nav}`;
  };

  ADM.muat = async function () {
    const r = await App.api('adminData', {}, { diam: true });
    if (r.success) { App.state.admin = r.data; App.state.adminT = Date.now(); }
    else if (r.code !== 'SESI_HABIS' && r.code !== 'GANTI_PW') App.toast(r.message || 'Gagal memuat data dasbor.', 'galat');
    return r.success;
  };
  /** Setelah simpan: muat ulang data, lalu render (ditunda bila masih ada lembar terbuka). */
  ADM.segar = async function () { await ADM.muat(); App.muatPublik({ diam: true, render: false }); App.segarkan(); };

  ADM.render = function (r) {
    const app = $('#app');
    if (!App.auth.wajib(3)) return;
    const hal = r.bagian[1] || '';
    const def = ADM.hal[hal] || ADM.hal[''];
    if (def.level && App.auth.level() < def.level) { App.toast('Menu ini khusus Super Admin.', 'galat'); App.pergi('#/admin'); return; }
    if (!App.state.admin || Date.now() - (App.state.adminT || 0) > 60000 && !ADM._muat) {
      if (!ADM._muat) { ADM._muat = true; ADM.muat().then(() => { ADM._muat = false; App.segarkan(); }); }
      if (!App.state.admin) { app.innerHTML = ADM.kerangka({ judul: 'Memuat…', aktif: hal, isi: '<div class="kpi-grid">' + '<div class="kerangka" style="height:84px"></div>'.repeat(4) + '</div><div class="kerangka" style="height:260px"></div>' }); return; }
    }
    app.innerHTML = def.render(r);
    if (def.setelah) def.setelah(app, r);
  };

  // ───────── Formulir umum (lembar edit layar penuh) ─────────
  /** fields: [{k,label,type,opsi:[[v,l]],bantuan,wajib,lebar}] */
  ADM.isiForm = function (fields, row) {
    row = row || {};
    return fields.map((f) => {
      const v = row[f.k] !== undefined && row[f.k] !== null ? row[f.k] : (f.bawaan !== undefined ? f.bawaan : '');
      const id = 'f_' + f.k;
      const bantu = f.bantuan ? `<small>${f.bantuan}</small>` : '';
      if (f.type === 'cek') return `<label class="saklar"><span>${esc(f.label)}${f.bantuan ? `<br><small class="muted">${f.bantuan}</small>` : ''}</span><input type="checkbox" name="${f.k}" ${String(v) === '1' || v === true ? 'checked' : ''}></label>`;
      if (f.type === 'foto') {
        const url = u.aman(v);
        return `<div class="field"><span class="label">${esc(f.label)}</span><button type="button" class="unggah" data-foto="${f.k}">${url ? `<img src="${esc(url)}" alt="">` : `<span class="ikon-bulat w-netral">${ico('addphoto')}</span>`}<span><b>${url ? 'Ganti foto' : 'Pilih foto'}</b><br><small class="muted">Otomatis dikecilkan</small></span></button>${bantu}</div>`;
      }
      let input;
      if (f.type === 'select') input = `<select class="input" id="${id}" name="${f.k}">${(f.opsi || []).map((o) => { const ov = Array.isArray(o) ? o[0] : o, ol = Array.isArray(o) ? o[1] : o; return `<option value="${esc(ov)}" ${String(ov) === String(v) ? 'selected' : ''}>${esc(ol)}</option>`; }).join('')}</select>`;
      else if (f.type === 'textarea') input = `<textarea class="input" id="${id}" name="${f.k}" ${f.wajib ? 'required' : ''}>${esc(v)}</textarea>`;
      else input = `<input class="input ${f.type === 'time' || f.type === 'kode' ? 'mono' : ''}" id="${id}" name="${f.k}" type="${f.type === 'kode' ? 'text' : (f.type || 'text')}" value="${esc(v)}" ${f.wajib ? 'required' : ''} ${f.type === 'tel' ? 'inputmode="tel"' : ''} ${f.ph ? `placeholder="${esc(f.ph)}"` : ''} ${f.type === 'number' ? 'inputmode="numeric" min="0"' : ''}>`;
      return `<div class="field" ${f.lebar === 'setengah' ? 'data-setengah' : ''}><label for="${id}">${esc(f.label)}${f.wajib ? ' *' : ''}</label>${input}${bantu}</div>`;
    }).join('');
  };
  ADM.edit = function (o) {
    const baru = !(o.row && o.row.id);
    let media = null;
    App.lembar.buka({
      judul: (baru ? 'Tambah ' : 'Ubah ') + o.nama, penuh: true,
      isi: `<form class="form" novalidate>${o.atas || ''}${ADM.isiForm(o.fields, o.row)}${o.bawah || ''}</form>`,
      kaki: `${!baru && o.hapus !== false ? `<button class="btn btn-garis" data-hapus style="flex:0 0 auto" aria-label="Hapus">${ico('delete')}</button>` : ''}<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-primer" data-simpan>Simpan</button>`,
      setelah(el, lapis) {
        const f = el.querySelector('form');
        f.addEventListener('submit', (e) => e.preventDefault());
        $$('[data-foto]', el).forEach((b) => b.onclick = async () => {
          const m = await App.media.pilih({ maks: o.maksFoto || 1280 }); if (!m) return;
          media = { field: b.dataset.foto, data: m.data, mime: m.mime, nama: m.nama };
          b.querySelector('img, .ikon-bulat').outerHTML = `<img src="${m.preview}" alt="">`;
        });
        if (o.setelah) o.setelah(el);
        el.querySelector('[data-simpan]').onclick = (e) => App.sibuk(e.currentTarget, async () => {
          const d = App.bacaForm(f);
          if (o.ubahData) o.ubahData(d);
          const miss = o.fields.find((x) => x.wajib && !String(d[x.k] || '').trim());
          if (miss) return App.toast('Isi "' + miss.label + '" dulu.', 'galat');
          if (!baru) d.id = o.row.id;
          const r = o.simpan ? await o.simpan(d, media) : await App.api('simpan', { tabel: o.tabel, row: d, media });
          if (r && r.success) { App.toast(r.message || 'Tersimpan.', 'sukses'); App.lembar.tutup(lapis); ADM.segar(); }
        });
        const h = el.querySelector('[data-hapus]');
        if (h) h.onclick = async () => {
          const ok = await App.konfirmasi({ judul: 'Hapus ' + o.nama + '?', teks: o.teksHapus || 'Data ini akan dihapus permanen dan tidak bisa dikembalikan.', ya: 'Hapus', bahaya: true });
          if (!ok) return;
          const r = await App.api('hapus', { tabel: o.tabel, id: o.row.id });
          if (r.success) { App.toast(r.message, 'sukses'); App.lembar.tutup(lapis); ADM.segar(); }
        };
      }
    });
  };
  const nama = (id) => ((D().users || []).find((x) => x.id === id) || {}).nama || '-';
  const kel = (id) => ((D().kelompok || []).find((x) => x.id === id) || {}).nama || '-';
  const cari = (teks, q) => !q || String(teks).toLowerCase().indexOf(q.toLowerCase()) >= 0;
  const tabel = (kepala, baris, kosong) => baris.length
    ? `<div class="tabel-wadah"><table class="tabel"><thead><tr>${kepala.map((k) => `<th class="${/^(Jumlah|Saldo|Masuk|Keluar|%|Hadir|Telat|Izin|Alpa|Jadwal|Story|Petugas|Menit)/.test(k) ? 'angka' : ''}">${esc(k)}</th>`).join('')}</tr></thead><tbody>${baris.join('')}</tbody></table></div>`
    : u.kosong(kosong || 'Belum ada data.', 'list');

  // ───────── BERANDA DASBOR ─────────
  ADM.hal[''] = {
    render() {
      const d = D(), dn = App.state.denyut || {}, pub = App.pub(), s = pub.statistik || {};
      const hariIni = d.hariIni;
      const petugas = (d.users || []).filter((x) => (x.peran === 'petugas' || x.peran === 'koordinator') && x.status === 'Aktif').length;
      const laporanBaru = (d.laporan || []).filter((l) => l.status === 'Baru').length;
      const sosAktif = (d.sos || []).filter((x) => x.status === 'Aktif').length;
      const tukar = (d.tukar || []).filter((t) => t.status === 'Menunggu Koordinator').length;
      const menunggu = (d.users || []).filter((x) => x.status === 'Menunggu').length;
      const bhTunggu = (d.berhalangan || []).filter((b) => b.status === 'Menunggu Bayar' || b.status === 'Menunggu').length;
      let saldo = 0; (d.kas || []).forEach((k) => { saldo += (k.tipe === 'Keluar' ? -1 : 1) * (Number(k.jumlah) || 0); });
      const bulan = hariIni.slice(0, 7);
      const wargaAktif = (d.warga || []).filter((w) => w.status !== 'Nonaktif');
      const lunas = (d.iuran || []).filter((i) => i.periode === bulan && wargaAktif.some((w) => w.id === i.warga_id)).length;
      const kpi = (n, label, perlu, href) => `<a class="kpi ${perlu ? 'perlu' : ''}" href="${href || '#/admin'}"><b class="num">${n}</b><span>${label}</span></a>`;
      const shiftHariIni = (d.jadwal || []).filter((j) => j.tanggal === hariIni).sort((a, b) => a.jam_mulai.localeCompare(b.jam_mulai));
      const aktivitas = [].concat(
        (d.sos || []).slice(0, 5).map((x) => ({ t: x.waktu, html: `<span class="ikon-bulat w-sos">${ico('emergency')}</span><div class="tengah"><div class="judul">SOS ${esc(x.jenis)} — ${esc(nama(x.user_id))}</div><div class="sub">${u.tglJam(x.waktu)}</div></div>${u.lencanaStatus(x.status)}`, href: '#/admin/sos' })),
        (d.laporan || []).map((l) => ({ t: l.dibuat, html: `<span class="ikon-bulat w-aksen">${ico('report')}</span><div class="tengah"><div class="judul">${esc(l.jenis)}</div><div class="sub">${u.tglJam(l.dibuat)} · ${esc(l.pelapor)}</div></div>${u.lencanaStatus(l.status)}`, href: '#/admin/laporan' }))
      ).sort((a, b) => String(b.t).localeCompare(String(a.t))).slice(0, 6);
      return ADM.kerangka({ judul: 'Dasbor', aktif: '',
        isi: `<div><h2 style="font-size:20px">${esc(u.salam())}, ${esc(String((App.state.user || {}).nama || '').split(' ')[0])}</h2><p class="muted">${u.tgl(hariIni, true)} · ${esc(App.set('nama_pos'))}</p></div>
          ${d.demo ? `<div class="pita awas">${ico('info')}<div><b>Data contoh masih aktif.</b> Sebelum dipakai sungguhan, buka editor Apps Script lalu jalankan <span class="mono">hapusDataContoh</span>. Data asli tidak ikut terhapus.</div></div>` : ''}
          ${sosAktif ? `<a class="pita galat" href="#/admin/sos">${ico('emergency')}<div><b>${sosAktif} SOS aktif!</b> Segera tangani.</div></a>` : ''}
          <div class="kpi-grid">
            ${kpi(`${s.piketHadir || 0}/${s.piketTotal || 0}`, 'Petugas sedang piket', false, '#/admin/jadwal')}
            ${kpi(laporanBaru, 'Laporan baru (perlu ditugaskan)', laporanBaru > 0, '#/admin/laporan')}
            ${kpi(tukar + menunggu + bhTunggu, 'Menunggu persetujuan', tukar + menunggu + bhTunggu > 0, bhTunggu ? '#/admin/berhalangan' : tukar ? '#/admin/tukar' : '#/admin/anggota?f=Menunggu')}
            ${kpi(petugas, 'Anggota keamanan aktif', false, '#/admin/anggota')}
            ${App.fitur('kas') ? kpi(u.rupiah(saldo), 'Saldo kas', false, '#/admin/kas') : ''}
            ${App.fitur('iuran') ? kpi(`${lunas}/${wargaAktif.length}`, 'Iuran lunas ' + u.BULAN_P[Number(bulan.slice(5)) - 1], false, '#/admin/iuran') : ''}
            ${kpi((s.laporanTerbuka || 0), 'Laporan belum selesai', false, '#/admin/laporan')}
            ${kpi(pub.statusPos === 'aktif' ? 'Aktif' : pub.statusPos === 'tutup' ? 'Tutup' : 'Off', 'Status pos', pub.statusPos !== 'aktif', '#/admin/pos')}
          </div>
          <section><div class="judul-bagian"><h2>Shift hari ini</h2><a class="tautan" href="#/admin/jadwal">Kelola</a></div>
            ${tabel(['Shift', 'Regu', 'Petugas', 'Hadir', 'Belum'], shiftHariIni.map((j) => {
              const h = j.petugas.filter((p) => p.status === 'Hadir' || p.status === 'Terlambat').length;
              return `<tr><td>${esc(j.shift)}<br><span class="mono muted kecil">${u.jamTeks(j.jam_mulai)}–${u.jamTeks(j.jam_selesai)}</span></td><td>${esc(kel(j.kelompok_id))}</td><td class="angka">${j.petugas.length}</td><td class="angka">${h}</td><td class="angka">${j.petugas.filter((p) => p.status === 'Belum hadir').length}</td></tr>`;
            }), 'Tidak ada shift hari ini.')}</section>
          <section><div class="judul-bagian"><h2>Aktivitas terbaru</h2></div><div class="daftar">${aktivitas.map((a) => `<a class="baris" href="${a.href}">${a.html}</a>`).join('') || u.kosong('Belum ada aktivitas.', 'history')}</div></section>` });
    }
  };

  // ───────── MENU (HP) ─────────
  ADM.hal.menu = {
    render() {
      return ADM.kerangka({ judul: 'Menu Dasbor', aktif: 'menu', nav: 'menu',
        isi: `<div class="menu-adm">${menuBoleh().filter((m) => m.id).map((m) => `<a href="#/admin/${m.id}"><span class="ikon-bulat w-primer">${ico(m.ikon)}</span><span><b>${esc(m.label)}</b><small>${esc(m.ket)}</small></span>${lencanaMenu(m.id)}</a>`).join('')}
          <a href="#/akun"><span class="ikon-bulat w-netral">${ico('person')}</span><span><b>Akun saya</b><small>Profil & password</small></span></a>
          <a href="#/"><span class="ikon-bulat w-info">${ico('external')}</span><span><b>Lihat aplikasi</b><small>Halaman warga</small></span></a>
          <button data-act="keluar"><span class="ikon-bulat w-sos">${ico('logout')}</span><span><b>Keluar</b><small>Akhiri sesi</small></span></button></div>` });
    }
  };

  // ───────── ANGGOTA ─────────
  ADM.hal.anggota = {
    render(r) {
      const f = r.query.get('f') || 'semua', q = r.query.get('q') || '';
      const lv = App.auth.level();
      const users = (D().users || []).filter((x) => {
        if (f === 'petugas' && x.peran !== 'petugas') return false;
        if (f === 'koordinator' && x.peran !== 'koordinator' && x.peran !== 'superadmin') return false;
        if (f === 'warga' && x.peran !== 'warga') return false;
        if ((f === 'Menunggu' || f === 'Nonaktif') && x.status !== f) return false;
        return cari(x.nama + ' ' + x.hp + ' ' + x.id, q);
      }).sort((a, b) => String(a.nama).localeCompare(String(b.nama)));
      const nMenunggu = (D().users || []).filter((x) => x.status === 'Menunggu').length;
      const peranTeks = { petugas: 'Petugas', koordinator: 'Koordinator', superadmin: 'Super Admin', warga: 'Warga' };
      return ADM.kerangka({ judul: 'Anggota', aktif: 'anggota', nav: 'menu', kembali: '#/admin/menu',
        aksi: `<button class="btn btn-primer btn-kecil" data-act="tambahUser">${ico('add')} Tambah</button>`,
        isi: `<div class="alat"><button class="btn btn-garis btn-kecil" data-act="imporAnggota">${ico('upload')} Impor daftar nama</button><a class="btn btn-garis btn-kecil" href="#/admin/kode">${ico('print')} Cetak kode masuk</a></div>
          <div class="segmen">${[['semua', 'Semua'], ['petugas', 'Petugas'], ['koordinator', 'Koordinator'], ['warga', 'Warga'], ['Menunggu', 'Menunggu' + (nMenunggu ? ' (' + nMenunggu + ')' : '')], ['Nonaktif', 'Nonaktif']]
            .map((x) => `<button class="${f === x[0] ? 'aktif' : ''}" data-act="filterAdm" data-hal="anggota" data-k="f" data-v="${x[0]}">${x[1]}</button>`).join('')}</div>
          <input class="input" type="search" placeholder="Cari nama atau HP…" value="${esc(q)}" data-cari="anggota" aria-label="Cari anggota">
          <p class="muted kecil">${users.length} orang · akun baru memakai password awal 12345</p>
          <div class="daftar">${users.map((x) => `<button class="baris" data-act="editUser" data-id="${esc(x.id)}">${u.ava(x)}<div class="tengah"><div class="judul">${esc(x.nama)}</div>
            <div class="sub"><b class="mono">${esc(x.id)}</b> · ${esc(peranTeks[x.peran] || x.peran)}${x.kelompok_id ? ' · ' + esc(kel(x.kelompok_id)) : ''}${x.hp ? ' · ' + esc(x.hp) : ''}</div></div>
            ${x.status === 'Menunggu' ? `<span class="btn btn-kecil btn-sukses" data-act="verifikasi" data-id="${esc(x.id)}">Verifikasi</span>` : x.status !== 'Aktif' ? u.lencanaStatus(x.status) : ''}</button>`).join('') || u.kosong('Tidak ada anggota yang cocok.', 'people')}</div>` });
    },
    setelah(el) { ADM.pasangCari(el); }
  };
  ADM.pasangCari = (el) => {
    const i = el.querySelector('[data-cari]'); if (!i) return;
    i.addEventListener('input', u.debounce(() => {
      const r = App.rute(); r.query.set('q', i.value);
      history.replaceState(null, '', '#/' + r.bagian.join('/') + '?' + r.query.toString());
      App.render({ tetap: true });
      const baru = $('[data-cari]'); if (baru) { baru.focus(); baru.setSelectionRange(baru.value.length, baru.value.length); }
    }, 300));
  };
  A.filterAdm = (el) => { const r = App.rute(); r.query.set(el.dataset.k, el.dataset.v); App.pergi('#/admin/' + el.dataset.hal + '?' + r.query.toString()); };
  function fieldUser(row) {
    const lv = App.auth.level();
    const peran = [['petugas', 'Petugas ronda'], ['warga', 'Warga']].concat(lv >= 4 ? [['koordinator', 'Koordinator'], ['superadmin', 'Super Admin']] : []);
    if (row && (row.peran === 'koordinator' || row.peran === 'superadmin') && lv < 4) peran.push([row.peran, row.peran]);
    return [
      { k: 'foto', label: 'Foto', type: 'foto' },
      { k: 'nama', label: 'Nama lengkap', wajib: true },
      { k: 'hp', label: 'Nomor HP (untuk masuk & WA)', type: 'tel' },
      { k: 'peran', label: 'Peran', type: 'select', opsi: peran, bawaan: 'petugas' },
      { k: 'kelompok_id', label: 'Regu', type: 'select', opsi: [['', '— tanpa regu —']].concat((D().kelompok || []).map((k) => [k.id, k.nama])) },
      { k: 'jabatan', label: 'Jabatan', ph: 'Contoh: Ketua Regu' },
      { k: 'alamat', label: 'Alamat / ' + (App.set('istilah_unit') || 'unit') },
      { k: 'rt_rw_blok', label: 'RT/RW/Blok' },
      { k: 'status', label: 'Status keanggotaan', type: 'select', opsi: ['Aktif', 'Nonaktif', 'Menunggu'], bawaan: 'Aktif' },
      { k: 'kontak_darurat_nama', label: 'Kontak darurat (nama)' },
      { k: 'kontak_darurat_hp', label: 'Kontak darurat (HP)', type: 'tel' }
    ];
  }
  A.tambahUser = () => ADM.edit({ nama: 'anggota', tabel: 'Users', fields: fieldUser(), maksFoto: 600 });
  A.editUser = (el, ev) => {
    if (ev.target.closest('[data-act="verifikasi"]')) return;
    const row = (D().users || []).find((x) => x.id === el.dataset.id); if (!row) return;
    const me = App.state.user || {};
    const riw = (D().jadwal || []).filter((j) => j.petugas.some((p) => p.id === row.id) && j.tanggal <= D().hariIni);
    const c = { Hadir: 0, Terlambat: 0, Izin: 0, Alpa: 0 }; riw.forEach((j) => { const p = j.petugas.find((x) => x.id === row.id); if (c[p.status] !== undefined) c[p.status]++; });
    ADM.edit({
      nama: 'anggota', tabel: 'Users', row, fields: fieldUser(row), maksFoto: 600,
      atas: `<div class="pita sukses">${ico('key')}<div>Kode masuk: <b class="mono">${esc(row.id)}</b> (password awal 12345)</div></div>` + ((row.peran === 'petugas' || row.peran === 'koordinator') ? `<div class="pita info">${ico('history')}<div>Riwayat piket 60 hari: hadir ${c.Hadir}, terlambat ${c.Terlambat}, izin ${c.Izin}, alpa ${c.Alpa}.</div></div>` : ''),
      bawah: row.id !== me.id ? `<div class="alat"><button type="button" class="btn btn-garis btn-kecil" data-resetpw>${ico('key')} Reset password ke 12345</button>${row.hp ? `<a class="btn btn-garis btn-kecil" target="_blank" rel="noopener" href="${u.wa(row.hp)}">${ico('wa')} Chat WA</a>` : ''}</div>` : '',
      teksHapus: 'Akun ' + esc(row.nama) + ' akan dihapus. Riwayat absen & laporan tetap tersimpan. Pilih status Nonaktif bila hanya ingin menonaktifkan.',
      setelah(el2) {
        const b = el2.querySelector('[data-resetpw]');
        if (b) b.onclick = async () => {
          if (!(await App.konfirmasi({ judul: 'Reset password?', teks: 'Password ' + esc(row.nama) + ' kembali ke 12345 dan semua sesinya keluar. Ia wajib menggantinya saat masuk.', ya: 'Reset' }))) return;
          const r = await App.api('resetPwUser', { id: row.id }); if (r.success) App.toast(r.message, 'sukses');
        };
      }
    });
  };
  A.verifikasi = (el) => App.sibuk(el, async () => {
    const row = (D().users || []).find((x) => x.id === el.dataset.id);
    const r = await App.api('simpan', { tabel: 'Users', row: { id: row.id, status: 'Aktif' } });
    if (r.success) { App.toast(row.nama + ' sudah diverifikasi dan bisa masuk.', 'sukses'); ADM.segar(); App.denyut.ketuk(); }
  });

  // ───────── REGU & POLA ─────────
  const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
  ADM.hal.kelompok = {
    render() {
      const d = D();
      const pola = (d.pola || []).slice().sort((a, b) => (HARI.indexOf(a.hari) - HARI.indexOf(b.hari)) || a.jam_mulai.localeCompare(b.jam_mulai));
      return ADM.kerangka({ judul: 'Regu & Pola Jadwal', aktif: 'kelompok', nav: 'menu', kembali: '#/admin/menu',
        aksi: `<button class="btn btn-primer btn-kecil" data-act="tambahKel">${ico('add')} Regu</button>`,
        isi: `<section><div class="judul-bagian"><h2>Regu ronda</h2></div><div class="daftar">${(d.kelompok || []).map((k) => {
            const ang = (d.users || []).filter((x) => x.kelompok_id === k.id && x.status === 'Aktif');
            return `<button class="baris" data-act="editKel" data-id="${esc(k.id)}"><span class="ikon-bulat" style="background:${esc(/^#[0-9a-f]{6}$/i.test(k.warna) ? k.warna : '#0F2D52')};color:#fff">${ico('group')}</span><div class="tengah"><div class="judul">${esc(k.nama)}</div>
              <div class="sub">${ang.length} anggota${k.ketua_id ? ' · Ketua: ' + esc(nama(k.ketua_id)) : ''}</div><div style="display:flex;gap:2px;margin-top:6px">${ang.slice(0, 8).map((a) => u.ava(a, 'kecil')).join('')}</div></div>${ico('edit')}</button>`;
          }).join('') || u.kosong('Belum ada regu. Tambahkan regu dulu.', 'group')}</div></section>
          <section><div class="judul-bagian"><h2>Pola jadwal mingguan</h2><button class="btn btn-garis btn-kecil" data-act="tambahPola">${ico('add')} Pola</button></div>
            <p class="muted kecil">Jadwal harian dibuat otomatis 14 hari ke depan dari pola ini. Ubah per tanggal di menu Jadwal.</p>
            ${tabel(['Hari', 'Shift', 'Jam', 'Regu', ''], pola.map((p) => `<tr><td>${esc(p.hari)}</td><td>${esc(p.shift)}</td><td class="mono">${u.jamTeks(p.jam_mulai)}–${u.jamTeks(p.jam_selesai)}</td><td>${esc(kel(p.kelompok_id))}</td><td><button class="btn btn-kecil btn-hantu" data-act="editPola" data-id="${esc(p.id)}" aria-label="Ubah pola">${ico('edit')}</button></td></tr>`), 'Belum ada pola. Tambahkan pola, misalnya Senin · Shift Malam · 22:00–04:00 · Regu A.')}
            <div class="alat"><button class="btn btn-garis" data-act="jamRonda">${ico('schedule')} Ubah jam ronda semua regu</button><button class="btn btn-garis" data-act="buatJadwal">${ico('event')} Buat jadwal dari pola</button></div></section>` });
    }
  };
  const fKel = () => [{ k: 'nama', label: 'Nama regu', wajib: true, ph: 'Contoh: Regu A' },
    { k: 'ketua_id', label: 'Ketua regu', type: 'select', opsi: [['', '— pilih —']].concat((D().users || []).filter((x) => x.peran === 'petugas' || x.peran === 'koordinator').map((x) => [x.id, x.nama + (x.kelompok_id ? ' (' + kel(x.kelompok_id) + ')' : '')])) },
    { k: 'warna', label: 'Warna penanda', type: 'color', bawaan: '#0F2D52' }, { k: 'catatan', label: 'Catatan', type: 'textarea' }];
  A.tambahKel = () => ADM.edit({ nama: 'regu', tabel: 'Kelompok', fields: fKel() });
  A.editKel = (el) => ADM.edit({ nama: 'regu', tabel: 'Kelompok', row: (D().kelompok || []).find((x) => x.id === el.dataset.id), fields: fKel(), teksHapus: 'Regu hanya bisa dihapus bila tidak punya anggota.' });
  const fPola = () => [{ k: 'hari', label: 'Hari', type: 'select', opsi: HARI }, { k: 'shift', label: 'Nama shift', wajib: true, ph: 'Shift Malam', bawaan: 'Shift Malam' },
    { k: 'jam_mulai', label: 'Jam mulai', type: 'time', wajib: true, bawaan: '22:00' }, { k: 'jam_selesai', label: 'Jam selesai', type: 'time', wajib: true, bawaan: '04:00', bantuan: 'Boleh melewati tengah malam (mis. 22:00–04:00).' },
    { k: 'kelompok_id', label: 'Regu', type: 'select', opsi: (D().kelompok || []).map((k) => [k.id, k.nama]) }];
  A.tambahPola = () => ADM.edit({ nama: 'pola', tabel: 'PolaJadwal', fields: fPola() });
  A.editPola = (el) => ADM.edit({ nama: 'pola', tabel: 'PolaJadwal', row: (D().pola || []).find((x) => x.id === el.dataset.id), fields: fPola() });
  A.buatJadwal = () => {
    const h = D().hariIni;
    App.lembar.buka({
      judul: 'Buat jadwal dari pola',
      isi: `<form class="form"><p class="muted">Tanggal yang sudah punya jadwal tidak akan digandakan.</p><div class="dua-kolom"><div class="field"><label for="bjD">Dari</label><input class="input" type="date" id="bjD" name="dari" value="${h}"></div>
        <div class="field"><label for="bjS">Sampai</label><input class="input" type="date" id="bjS" name="sampai" value="${u.tambahHari(h, 27)}"></div></div></form>`,
      kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-primer" data-ok>Buat jadwal</button>',
      setelah(el, lapis) {
        el.querySelector('[data-ok]').onclick = (e) => App.sibuk(e.currentTarget, async () => {
          const r = await App.api('jadwalBuat', App.bacaForm(el.querySelector('form')));
          if (r.success) { App.toast(r.message, 'sukses'); App.lembar.tutup(lapis); ADM.segar(); }
        });
      }
    });
  };

  // ───────── JADWAL & ABSENSI ─────────
  ADM.hal.jadwal = {
    render(r) {
      const d = D();
      const tgl = r.query.get('t') || d.hariIni;
      const list = (d.jadwal || []).filter((j) => j.tanggal === tgl).sort((a, b) => a.jam_mulai.localeCompare(b.jam_mulai));
      const nav = `<div class="alat"><button class="btn btn-ikon btn-garis" data-act="geserTgl" data-n="-1" aria-label="Hari sebelumnya">${ico('back')}</button>
        <input class="input" type="date" value="${tgl}" data-tgl aria-label="Pilih tanggal" style="max-width:200px">
        <button class="btn btn-ikon btn-garis" data-act="geserTgl" data-n="1" aria-label="Hari berikutnya" style="transform:scaleX(-1)">${ico('back')}</button>
        ${tgl !== d.hariIni ? `<button class="btn btn-kecil btn-hantu" data-act="geserTgl" data-n="0">Hari ini</button>` : ''}</div>`;
      const kartu = list.map((j) => {
        const rows = j.petugas.map((p) => {
          const a = (d.users || []).find((x) => x.id === p.id) || { nama: '?' };
          return `<div class="baris" style="padding:10px">${u.ava(a, 'kecil')}<div class="tengah"><div class="judul kecil">${esc(a.nama)}</div><div class="sub"><span class="mono">${esc(a.id || '')}</span> · ${p.masuk ? 'Masuk ' + u.jam(p.masuk) : '—'}${p.keluar ? ' · keluar ' + u.jam(p.keluar) : ''}${Number(p.terlambat) ? ' · telat ' + p.terlambat + 'm' : ''}${p.catatan ? ' · ' + esc(p.catatan) : ''}${p.ket ? '<br><b>' + esc(p.ket) + '</b>' : ''}</div></div>
            ${p.foto ? `<button class="btn btn-ikon btn-hantu" data-act="lihatFoto" data-url="${esc(p.foto)}" aria-label="Lihat foto absen">${ico('image')}</button>` : ''}
            <button class="badge-btn" data-act="ubahAbsen" data-j="${esc(j.id)}" data-u="${esc(p.id)}" style="background:none;border:0;padding:0;cursor:pointer" aria-label="Ubah status ${esc(a.nama)}">${u.lencanaStatus(p.status)}</button></div>`;
        }).join('');
        return `<div class="kartu" style="display:grid;gap:10px"><div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start">
          <div><h3 style="font-size:16px">${esc(kel(j.kelompok_id))} · ${esc(j.shift)}</h3><p class="mono muted kecil">${u.jamTeks(j.jam_mulai)}–${u.jamTeks(j.jam_selesai)} ${esc(App.zona())}${j.catatan ? ' · ' + esc(j.catatan) : ''}</p></div>
          <div class="alat"><button class="btn btn-kecil btn-garis" data-act="ingatkanWA" data-id="${esc(j.id)}">${ico('wa')} Ingatkan</button><button class="btn btn-ikon btn-hantu" data-act="editJadwal" data-id="${esc(j.id)}" aria-label="Ubah jadwal">${ico('edit')}</button></div></div>
          <div class="daftar">${rows || '<p class="muted kecil">Regu ini belum punya anggota.</p>'}</div></div>`;
      }).join('');
      return ADM.kerangka({ judul: 'Jadwal & Absensi', aktif: 'jadwal',
        aksi: `<button class="btn btn-primer btn-kecil" data-act="tambahJadwal" data-t="${tgl}">${ico('add')} Jadwal</button>`,
        isi: `${nav}<h2 style="font-size:17px">${u.tgl(tgl, true)}</h2>${kartu || u.kosong('Tidak ada jadwal pada tanggal ini. Tambahkan manual atau buat dari pola di menu Regu & Pola.', 'calendar')}
          <p class="muted kecil">Ketuk lencana status untuk mencatat Izin/Alpa/Hadir. Alpa otomatis bila shift selesai tanpa check-in.</p>` });
    },
    setelah(el) { const i = el.querySelector('[data-tgl]'); if (i) i.onchange = () => App.pergi('#/admin/jadwal?t=' + i.value); }
  };
  A.geserTgl = (el) => { const t = App.rute().query.get('t') || D().hariIni; const n = Number(el.dataset.n); App.pergi('#/admin/jadwal?t=' + (n === 0 ? D().hariIni : u.tambahHari(t, n))); };
  const fJadwal = () => [{ k: 'tanggal', label: 'Tanggal', type: 'date', wajib: true }, { k: 'kelompok_id', label: 'Regu', type: 'select', opsi: (D().kelompok || []).map((k) => [k.id, k.nama]) },
    { k: 'shift', label: 'Nama shift', bawaan: 'Shift Malam' }, { k: 'jam_mulai', label: 'Jam mulai', type: 'time', wajib: true, bawaan: '22:00' },
    { k: 'jam_selesai', label: 'Jam selesai', type: 'time', wajib: true, bawaan: '04:00' }, { k: 'catatan', label: 'Catatan', ph: 'Contoh: malam takbiran, tambah personel' }];
  A.tambahJadwal = (el) => ADM.edit({ nama: 'jadwal', tabel: 'Jadwal', row: { tanggal: el.dataset.t }, fields: fJadwal() });
  A.editJadwal = (el) => ADM.edit({ nama: 'jadwal', tabel: 'Jadwal', row: (D().jadwal || []).find((x) => x.id === el.dataset.id), fields: fJadwal(), teksHapus: 'Jadwal dihapus. Catatan absensi pada jadwal ini tidak lagi tampil di rekap.' });
  A.lihatFoto = (el) => App.lembar.buka({ tanpaPadding: true, isi: `<img src="${esc(u.aman(el.dataset.url))}" alt="Foto absen" style="width:100%;max-height:80vh;object-fit:contain;background:#000">` });
  A.ubahAbsen = (el) => {
    const a = nama(el.dataset.u);
    App.lembar.buka({
      judul: 'Status ' + a,
      isi: `<form class="form"><div class="pilihan-grid">${['Hadir', 'Terlambat', 'Izin', 'Alpa'].map((s, i) => `<label class="pilihan ${i === 2 ? 'aktif' : ''}"><input class="sr" type="radio" name="status" value="${s}" ${i === 2 ? 'checked' : ''}>${s}</label>`).join('')}</div>
        <div class="field"><label for="uaC">Keterangan</label><input class="input" id="uaC" name="catatan" placeholder="Contoh: sakit, ada surat"></div>
        ${App.fitur('berhalangan') ? `<button type="button" class="btn btn-garis" data-bh>${ico('hand')} Catat berhalangan (perwakilan/denda/joki/konsumsi)</button>` : ''}</form>`,
      kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-primer" data-ok>Simpan</button>',
      setelah(e2, lapis) {
        const bh = e2.querySelector('[data-bh]');
        if (bh) bh.onclick = () => { const j = (D().jadwal || []).find((x) => x.id === el.dataset.j); App.lembar.tutup(lapis); App.formBerhalangan({ jadwal: j, userId: el.dataset.u, namaAnggota: a, selesai: ADM.segar }); };
        $$('.pilihan input', e2).forEach((i) => i.onchange = () => $$('.pilihan', e2).forEach((p) => p.classList.toggle('aktif', p.querySelector('input').checked)));
        e2.querySelector('[data-ok]').onclick = (ev) => App.sibuk(ev.currentTarget, async () => {
          const d = App.bacaForm(e2.querySelector('form'));
          const r = await App.api('absenStatus', { jadwal_id: el.dataset.j, user_id: el.dataset.u, status: d.status, catatan: d.catatan });
          if (r.success) { App.toast(r.message, 'sukses'); App.lembar.tutup(lapis); ADM.segar(); }
        });
      }
    });
  };
  A.ingatkanWA = (el) => {
    const j = (D().jadwal || []).find((x) => x.id === el.dataset.id); if (!j) return;
    const teks = (n) => `Halo ${n}, pengingat piket ronda ${App.set('nama_pos')}:\n📅 ${u.hariDari(j.tanggal)}, ${u.tgl(j.tanggal)}\n⏰ ${j.shift} ${u.jamTeks(j.jam_mulai)}–${u.jamTeks(j.jam_selesai)} ${App.zona()}\nJangan lupa absen dengan memindai QR di pos. Terima kasih 🙏`;
    App.lembar.buka({
      judul: 'Ingatkan via WhatsApp',
      isi: `<p class="muted kecil" style="margin-bottom:10px">Ketuk tiap nama: WhatsApp terbuka dengan pesan siap kirim (gratis, tanpa layanan tambahan).</p><div class="daftar">${j.petugas.map((p) => {
        const a = (D().users || []).find((x) => x.id === p.id) || {};
        return a.hp ? `<a class="baris" target="_blank" rel="noopener" href="${u.wa(a.hp, teks(String(a.nama).split(' ')[0]))}">${u.ava(a, 'kecil')}<div class="tengah"><div class="judul">${esc(a.nama)}</div><div class="sub">${esc(a.hp)}</div></div>${ico('wa')}</a>`
          : `<div class="baris">${u.ava(a, 'kecil')}<div class="tengah"><div class="judul">${esc(a.nama)}</div><div class="sub">Nomor HP belum diisi</div></div></div>`;
      }).join('')}</div>${App.set('wa_grup') ? `<a class="btn btn-sukses btn-blok" style="margin-top:12px" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(teks('rekan ' + kel(j.kelompok_id)))}">${ico('wa')} Kirim ke grup</a>` : ''}`
    });
  };

  // ───────── TUKAR JADWAL ─────────
  ADM.hal.tukar = {
    render() {
      const d = D();
      const jd = (id) => (d.jadwal || []).find((x) => x.id === id);
      const teksJ = (id) => { const j = jd(id); return j ? `${u.hariDari(j.tanggal)} ${u.tgl(j.tanggal)} · ${j.shift} (${kel(j.kelompok_id)})` : '-'; };
      const list = (d.tukar || []).slice().sort((a, b) => String(b.waktu).localeCompare(String(a.waktu)));
      const baris = (t) => `<div class="baris" style="align-items:flex-start"><span class="ikon-bulat w-awas">${ico('swap')}</span><div class="tengah">
        <div class="judul">${esc(nama(t.pemohon_id))} → ${esc(nama(t.pengganti_id))}</div><div class="sub">${esc(teksJ(t.jadwal_asal_id))}${t.jadwal_tukar_id ? '<br>⇄ ' + esc(teksJ(t.jadwal_tukar_id)) : ''}${t.alasan ? '<br>“' + esc(t.alasan) + '”' : ''}</div>
        ${t.status.indexOf('Menunggu') === 0 ? `<div class="alat" style="margin-top:8px"><button class="btn btn-kecil btn-sukses" data-act="putusTukar" data-id="${esc(t.id)}" data-v="1">Setujui</button><button class="btn btn-kecil btn-garis" data-act="putusTukar" data-id="${esc(t.id)}" data-v="0">Tolak</button></div>` : ''}</div>${u.lencanaStatus(t.status)}</div>`;
      const tunggu = list.filter((t) => t.status === 'Menunggu Koordinator'), lain = list.filter((t) => t.status !== 'Menunggu Koordinator');
      return ADM.kerangka({ judul: 'Tukar Jadwal', aktif: 'tukar', nav: 'menu', kembali: '#/admin/menu',
        isi: `<section><div class="judul-bagian"><h2>Menunggu keputusan</h2></div><div class="daftar">${tunggu.map(baris).join('') || u.kosong('Tidak ada permintaan yang menunggu.', 'done')}</div></section>
          <section><div class="judul-bagian"><h2>Riwayat</h2></div><div class="daftar">${lain.slice(0, 30).map(baris).join('') || '<p class="muted kecil">Belum ada riwayat.</p>'}</div></section>` });
    }
  };
  A.putusTukar = (el) => App.sibuk(el, async () => {
    const r = await App.api('tukarPutus', { id: el.dataset.id, setuju: el.dataset.v === '1' });
    if (r.success) { App.toast(r.message, 'sukses'); ADM.segar(); App.denyut.ketuk(); }
  });

  // ───────── LAPORAN KEJADIAN ─────────
  ADM.hal.laporan = {
    render(r) {
      const f = r.query.get('f') || 'terbuka', q = r.query.get('q') || '';
      const list = (D().laporan || []).filter((l) => (f === 'semua' || (f === 'terbuka' ? (l.status === 'Baru' || l.status === 'Diproses') : l.status === f)) && cari(l.jenis + ' ' + l.keterangan + ' ' + l.lokasi_teks + ' ' + l.pelapor, q))
        .sort((a, b) => String(b.dibuat).localeCompare(String(a.dibuat)));
      return ADM.kerangka({ judul: 'Laporan Kejadian', aktif: 'laporan',
        isi: `<div class="segmen">${[['terbuka', 'Belum selesai'], ['Baru', 'Baru'], ['Diproses', 'Diproses'], ['Selesai', 'Selesai'], ['Ditolak', 'Ditolak'], ['semua', 'Semua']]
            .map((x) => `<button class="${f === x[0] ? 'aktif' : ''}" data-act="filterAdm" data-hal="laporan" data-k="f" data-v="${x[0]}">${x[1]}</button>`).join('')}</div>
          <input class="input" type="search" placeholder="Cari jenis, lokasi, pelapor…" value="${esc(q)}" data-cari="laporan" aria-label="Cari laporan">
          <div class="daftar">${list.map((l) => `<button class="baris" data-act="kelolaLaporan" data-id="${esc(l.id)}"><span class="ikon-bulat w-aksen">${ico('report')}</span><div class="tengah"><div class="judul">${esc(l.jenis)}</div>
            <div class="sub">${u.tglJam(l.waktu_kejadian)}${l.lokasi_teks ? ' · ' + esc(l.lokasi_teks) : ''} · ${esc(l.pelapor)}${l.petugas ? '<br>Petugas: ' + esc(l.petugas) : ''}</div></div>${u.lencanaStatus(l.status)}</button>`).join('') || u.kosong('Tidak ada laporan pada filter ini.', 'report')}</div>` });
    },
    setelah(el) { ADM.pasangCari(el); }
  };
  A.kelolaLaporan = (el) => {
    const l = (D().laporan || []).find((x) => x.id === el.dataset.id); if (!l) return;
    const petugas = (D().users || []).filter((x) => (x.peran === 'petugas' || x.peran === 'koordinator') && x.status === 'Aktif');
    App.lembar.buka({
      judul: 'Kelola laporan', penuh: true,
      isi: App.isiDetailLaporan(l) + `<form class="form" style="margin-top:16px">
        <div class="field"><label for="klP">Tugaskan ke petugas</label><select class="input" id="klP" name="petugas_id"><option value="">— belum ditugaskan —</option>${petugas.map((p) => `<option value="${esc(p.id)}" ${l.petugas_id === p.id ? 'selected' : ''}>${esc(p.nama)}${p.kelompok_id ? ' (' + esc(kel(p.kelompok_id)) + ')' : ''}</option>`).join('')}</select></div>
        <div class="field"><label for="klS">Status</label><select class="input" id="klS" name="status">${['Baru', 'Diproses', 'Selesai', 'Ditolak'].map((s) => `<option ${l.status === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
        <div class="field"><label for="klC">Catatan tindak lanjut</label><textarea class="input" id="klC" name="catatan"></textarea></div></form>`,
      kaki: '<button class="btn btn-garis" data-tutup>Tutup</button><button class="btn btn-primer" data-ok>Simpan</button>',
      setelah(e2, lapis) {
        e2.querySelector('[data-ok]').onclick = (ev) => App.sibuk(ev.currentTarget, async () => {
          const d = App.bacaForm(e2.querySelector('form'));
          const r = await App.api('updateLaporan', Object.assign({ id: l.id }, d));
          if (r.success) { App.toast(r.message, 'sukses'); App.lembar.tutup(lapis); ADM.segar(); App.denyut.ketuk(); }
        });
      }
    });
  };

  // ───────── SOS ─────────
  ADM.hal.sos = {
    render() {
      const list = D().sos || [];
      return ADM.kerangka({ judul: 'Riwayat SOS', aktif: 'sos', nav: 'menu', kembali: '#/admin/menu',
        isi: `<p class="muted kecil">Petugas yang membuka aplikasi menerima alarm merah ±20 detik setelah SOS dikirim.</p><div class="daftar">${list.map((x) => {
          const p = (D().users || []).find((y) => y.id === x.user_id) || {};
          return `<div class="baris" style="align-items:flex-start;${x.status === 'Aktif' ? 'border-color:var(--sos)' : ''}"><span class="ikon-bulat w-sos">${ico('emergency')}</span><div class="tengah">
            <div class="judul">${esc(x.jenis)} — ${esc(p.nama || '-')}</div><div class="sub">${u.tglJam(x.waktu)}${x.ditangani_oleh ? ' · ditangani ' + esc(nama(x.ditangani_oleh)) : ''}${x.catatan ? '<br>' + esc(x.catatan) : ''}</div>
            <div class="alat" style="margin-top:8px">${x.lat ? `<a class="btn btn-kecil btn-garis" target="_blank" rel="noopener" href="${u.peta(x.lat, x.lng)}">${ico('map')} Lokasi</a>` : ''}${p.hp ? `<a class="btn btn-kecil btn-garis" href="${u.tel(p.hp)}">${ico('call')} Telepon</a>` : ''}
            ${x.status === 'Aktif' ? `<button class="btn btn-kecil btn-aksen" data-act="sosSt" data-id="${esc(x.id)}" data-s="Ditangani">Tangani</button>` : ''}
            ${x.status === 'Aktif' || x.status === 'Ditangani' ? `<button class="btn btn-kecil btn-sukses" data-act="sosSt" data-id="${esc(x.id)}" data-s="Selesai">Selesai</button><button class="btn btn-kecil btn-garis" data-act="sosSt" data-id="${esc(x.id)}" data-s="Palsu">Alarm palsu</button>` : ''}</div></div>${u.lencanaStatus(x.status)}</div>`;
        }).join('') || u.kosong('Belum pernah ada SOS.', 'shield')}</div>` });
    }
  };
  A.sosSt = (el) => App.sibuk(el, async () => {
    const r = await App.api('sosUpdate', { id: el.dataset.id, status: el.dataset.s });
    if (r.success) { App.toast(r.message, 'sukses'); ADM.segar(); App.denyut.ketuk(); }
  });

  // ───────── STORY (moderasi) ─────────
  ADM.hal.story = {
    render() {
      const list = (D().story || []).slice().sort((a, b) => String(b.waktu).localeCompare(String(a.waktu)));
      return ADM.kerangka({ judul: 'Story Ronda', aktif: 'story', nav: 'menu', kembali: '#/admin/menu',
        isi: `<p class="muted kecil">30 hari terakhir. Sembunyikan story yang tidak pantas agar tidak tampil ke publik.</p>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px">${list.map((x) => `<div class="kartu-datar" style="padding:0;overflow:hidden;${x.tampil === '0' ? 'opacity:.55' : ''}">
            <div style="aspect-ratio:1;background:var(--surface-3);display:grid;place-items:center">${x.tipe === 'video' ? ico('play') : `<img src="${esc(u.aman(x.media_url))}" alt="" loading="lazy" style="width:100%;height:100%;object-fit:cover" onerror="this.style.visibility='hidden'">`}</div>
            <div style="padding:8px 10px;display:grid;gap:6px"><div class="kecil"><b>${esc(nama(x.user_id))}</b><br><span class="muted">${u.tglJam(x.waktu)}</span></div>${x.caption ? `<div class="kecil">${esc(x.caption)}</div>` : ''}
            <div class="alat"><button class="btn btn-kecil btn-garis" data-act="storyTampil" data-id="${esc(x.id)}" data-v="${x.tampil === '0' ? 1 : 0}">${x.tampil === '0' ? 'Tampilkan' : 'Sembunyikan'}</button>
            <button class="btn btn-ikon btn-hantu" data-act="hapusStory" data-id="${esc(x.id)}" aria-label="Hapus story">${ico('delete')}</button></div></div></div>`).join('')}</div>${list.length ? '' : u.kosong('Belum ada story.', 'camera')}` });
    }
  };
  A.storyTampil = (el) => App.sibuk(el, async () => { const r = await App.api('storyTampil', { id: el.dataset.id, tampil: el.dataset.v === '1' }); if (r.success) { App.toast(r.message, 'sukses'); ADM.segar(); } });
  A.hapusStory = async (el) => {
    if (!(await App.konfirmasi({ judul: 'Hapus story?', teks: 'Story dihapus dari aplikasi (berkas di Google Drive tetap ada).', ya: 'Hapus', bahaya: true }))) return;
    const r = await App.api('hapus', { tabel: 'Story', id: el.dataset.id }); if (r.success) { App.toast(r.message, 'sukses'); ADM.segar(); }
  };

  // ───────── PENGUMUMAN ─────────
  const fInfo = () => [{ k: 'kategori', label: 'Kategori', type: 'select', opsi: ['Pengumuman', 'Info Keamanan', 'Peringatan'] }, { k: 'judul', label: 'Judul', wajib: true },
    { k: 'isi', label: 'Isi', type: 'textarea' }, { k: 'gambar', label: 'Gambar (opsional)', type: 'foto' },
    { k: 'penting', label: 'Penting — tampil sebagai pop-up di beranda', type: 'cek' },
    { k: 'tampil_mulai', label: 'Tampil mulai (opsional)', type: 'date' }, { k: 'tampil_sampai', label: 'Tampil sampai (opsional)', type: 'date', bantuan: 'Kosongkan agar tampil terus.' }];
  ADM.hal.pengumuman = {
    render() {
      const list = (D().pengumuman || []).slice().sort((a, b) => String(b.dibuat).localeCompare(String(a.dibuat)));
      return ADM.kerangka({ judul: 'Pengumuman', aktif: 'pengumuman', nav: 'menu', kembali: '#/admin/menu',
        aksi: `<button class="btn btn-primer btn-kecil" data-act="tambahInfo">${ico('add')} Buat</button>`,
        isi: `<div class="daftar">${list.map((i) => `<button class="baris" data-act="editInfo" data-id="${esc(i.id)}"><span class="ikon-bulat ${i.kategori === 'Peringatan' ? 'w-awas' : 'w-info'}">${ico(i.kategori === 'Peringatan' ? 'warning' : 'campaign')}</span>
          <div class="tengah"><div class="judul">${esc(i.judul)}</div><div class="sub">${esc(i.kategori)} · ${u.tglJam(i.dibuat)}${i.tampil_sampai ? ' · s/d ' + u.tgl(i.tampil_sampai) : ''}</div></div>${i.penting === '1' ? '<span class="badge aksen">Pop-up</span>' : ''}</button>`).join('') || u.kosong('Belum ada pengumuman.', 'campaign')}</div>` });
    }
  };
  A.tambahInfo = () => ADM.edit({ nama: 'pengumuman', tabel: 'Pengumuman', fields: fInfo() });
  A.editInfo = (el) => ADM.edit({ nama: 'pengumuman', tabel: 'Pengumuman', row: (D().pengumuman || []).find((x) => x.id === el.dataset.id), fields: fInfo() });

  // ───────── NOMOR DARURAT ─────────
  const fDar = () => [{ k: 'nama', label: 'Nama', wajib: true, ph: 'Contoh: Polsek Nabire' }, { k: 'nomor', label: 'Nomor telepon', type: 'tel', wajib: true },
    { k: 'ikon', label: 'Ikon', type: 'select', opsi: [['police', 'Polisi'], ['fire', 'Pemadam'], ['medical', 'Medis'], ['person', 'Orang/koordinator'], ['bolt', 'Listrik'], ['life', 'SAR/bantuan']] },
    { k: 'urutan', label: 'Urutan tampil', type: 'number', bawaan: '9' }, { k: 'aktif', label: 'Tampilkan', type: 'cek', bawaan: '1' }];
  ADM.hal.darurat = {
    render() {
      const list = (D().darurat || []).slice().sort((a, b) => Number(a.urutan || 99) - Number(b.urutan || 99));
      return ADM.kerangka({ judul: 'Nomor Darurat', aktif: 'darurat', nav: 'menu', kembali: '#/admin/menu',
        aksi: `<button class="btn btn-primer btn-kecil" data-act="tambahDar">${ico('add')} Tambah</button>`,
        isi: `<div class="daftar">${list.map((x) => `<button class="baris" data-act="editDar" data-id="${esc(x.id)}"><span class="ikon-bulat w-info">${ico('call')}</span><div class="tengah"><div class="judul">${esc(x.nama)}</div><div class="sub mono">${esc(x.nomor)}</div></div>${x.aktif === '0' ? '<span class="badge">Disembunyikan</span>' : ico('edit')}</button>`).join('') || u.kosong('Belum ada nomor.', 'call')}</div>` });
    }
  };
  A.tambahDar = () => ADM.edit({ nama: 'nomor darurat', tabel: 'Darurat', fields: fDar() });
  A.editDar = (el) => ADM.edit({ nama: 'nomor darurat', tabel: 'Darurat', row: (D().darurat || []).find((x) => x.id === el.dataset.id), fields: fDar() });

  // ───────── INVENTARIS ─────────
  const fInv = () => [{ k: 'foto', label: 'Foto barang', type: 'foto' }, { k: 'nama', label: 'Nama barang', wajib: true }, { k: 'kategori', label: 'Kategori', ph: 'Penerangan, Komunikasi, …' },
    { k: 'jumlah', label: 'Jumlah unit', type: 'number', bawaan: '1' }, { k: 'kondisi', label: 'Kondisi', type: 'select', opsi: ['Baik', 'Rusak Ringan', 'Rusak Berat', 'Hilang'] },
    { k: 'lokasi', label: 'Lokasi simpan', bawaan: 'Pos Utama' }, { k: 'catatan', label: 'Catatan', type: 'textarea' }];
  ADM.hal.inventaris = {
    render(r) {
      const tab = r.query.get('tab') || 'barang';
      const d = D();
      const pinjam = (d.peminjaman || []).slice().sort((a, b) => String(b.waktu_pinjam).localeCompare(String(a.waktu_pinjam)));
      const brg = (id) => ((d.inventaris || []).find((x) => x.id === id) || {}).nama || '-';
      return ADM.kerangka({ judul: 'Inventaris Pos', aktif: 'inventaris', nav: 'menu', kembali: '#/admin/menu',
        aksi: tab === 'barang' ? `<button class="btn btn-primer btn-kecil" data-act="tambahInv">${ico('add')} Barang</button>` : '',
        isi: `<div class="segmen"><button class="${tab === 'barang' ? 'aktif' : ''}" data-act="filterAdm" data-hal="inventaris" data-k="tab" data-v="barang">Daftar barang</button>
            <button class="${tab === 'pinjam' ? 'aktif' : ''}" data-act="filterAdm" data-hal="inventaris" data-k="tab" data-v="pinjam">Peminjaman</button></div>
          ${tab === 'barang' ? `<div class="daftar">${(d.inventaris || []).map((b) => `<button class="baris" data-act="editInv" data-id="${esc(b.id)}">${u.aman(b.foto) ? `<img src="${esc(u.aman(b.foto))}" alt="" style="width:42px;height:42px;border-radius:10px;object-fit:cover">` : `<span class="ikon-bulat w-netral">${ico('inventory')}</span>`}
              <div class="tengah"><div class="judul">${esc(b.nama)}</div><div class="sub">${esc(b.kategori || '-')} · ${b.tersedia}/${esc(b.jumlah)} tersedia · ${esc(b.lokasi || '')}</div></div>${u.lencanaStatus(b.kondisi || 'Baik')}</button>`).join('') || u.kosong('Belum ada barang.', 'inventory')}</div>`
            : tabel(['Barang', 'Peminjam', 'Jumlah', 'Dipinjam', 'Kembali', ''], pinjam.map((p) => `<tr><td>${esc(brg(p.barang_id))}</td><td>${esc(nama(p.peminjam_id))}</td><td class="angka">${esc(p.jumlah)}</td><td>${u.tglJam(p.waktu_pinjam)}</td>
              <td>${p.waktu_kembali ? u.tglJam(p.waktu_kembali) + '<br>' + u.lencanaStatus(p.kondisi_kembali || 'Baik') : '<span class="badge awas">Dipinjam</span>'}</td><td>${p.waktu_kembali ? '' : `<button class="btn btn-kecil btn-garis" data-act="kembalikan" data-id="${esc(p.id)}">Kembali</button>`}</td></tr>`), 'Belum ada riwayat peminjaman.')}` });
    }
  };
  A.tambahInv = () => ADM.edit({ nama: 'barang', tabel: 'Inventaris', fields: fInv() });
  A.editInv = (el) => ADM.edit({ nama: 'barang', tabel: 'Inventaris', row: (D().inventaris || []).find((x) => x.id === el.dataset.id), fields: fInv() });

  // ───────── WARGA & IURAN ─────────
  const fWarga = () => [{ k: 'nama_kk', label: 'Nama (kepala keluarga / pemilik ' + (App.set('istilah_unit') || 'unit').toLowerCase() + ')', wajib: true },
    { k: 'no_rumah_lapak', label: 'No. ' + (App.set('istilah_unit') || 'rumah/lapak') }, { k: 'rt_rw_blok', label: 'RT/RW/Blok' }, { k: 'hp', label: 'Nomor HP', type: 'tel' },
    { k: 'iuran_bulanan', label: 'Iuran per bulan (Rp)', type: 'number', bawaan: App.set('iuran_default') || '20000' }, { k: 'status', label: 'Status', type: 'select', opsi: ['Aktif', 'Nonaktif'] }];
  ADM.hal.iuran = {
    render(r) {
      const d = D();
      const bulan = r.query.get('b') || d.hariIni.slice(0, 7), q = r.query.get('q') || '';
      const lunas = {}; (d.iuran || []).forEach((i) => { if (i.periode === bulan) lunas[i.warga_id] = i; });
      const warga = (d.warga || []).filter((w) => cari(w.nama_kk + ' ' + w.no_rumah_lapak, q)).sort((a, b) => String(a.no_rumah_lapak + a.nama_kk).localeCompare(String(b.no_rumah_lapak + b.nama_kk)));
      const aktif = warga.filter((w) => w.status !== 'Nonaktif');
      const nL = aktif.filter((w) => lunas[w.id]).length;
      const total = aktif.reduce((n, w) => n + (lunas[w.id] ? Number(lunas[w.id].jumlah) || 0 : 0), 0);
      const geser = (n) => { const p = bulan.split('-').map(Number); const x = new Date(Date.UTC(p[0], p[1] - 1 + n, 1)); return x.toISOString().slice(0, 7); };
      return ADM.kerangka({ judul: 'Warga & Iuran', aktif: 'iuran', nav: 'menu', kembali: '#/admin/menu',
        aksi: `<button class="btn btn-primer btn-kecil" data-act="tambahWarga">${ico('add')} Warga</button>`,
        isi: `<div class="alat"><a class="btn btn-ikon btn-garis" href="#/admin/iuran?b=${geser(-1)}" aria-label="Bulan sebelumnya">${ico('back')}</a><b style="flex:1;text-align:center">${esc(u.bulanNama(bulan))}</b>
            <a class="btn btn-ikon btn-garis" href="#/admin/iuran?b=${geser(1)}" aria-label="Bulan berikutnya" style="transform:scaleX(-1)">${ico('back')}</a></div>
          <div class="kpi-grid"><div class="kpi"><b class="num c-sukses">${nL}/${aktif.length}</b><span>Sudah bayar</span></div><div class="kpi"><b class="num">${u.rupiah(total)}</b><span>Iuran terkumpul</span></div></div>
          <input class="input" type="search" placeholder="Cari nama / nomor ${esc((App.set('istilah_unit') || '').toLowerCase())}…" value="${esc(q)}" data-cari="iuran" aria-label="Cari warga">
          <p class="muted kecil">Ketuk kotak untuk menandai lunas — otomatis tercatat sebagai pemasukan kas. Ketuk lagi untuk membatalkan.</p>
          <div class="daftar">${warga.map((w) => { const l = lunas[w.id];
            return `<div class="baris" style="${w.status === 'Nonaktif' ? 'opacity:.55' : ''}"><button class="iuran-sel ${l ? 'lunas' : ''}" data-act="togIuran" data-id="${esc(w.id)}" data-b="${bulan}" data-v="${l ? 0 : 1}" aria-label="${l ? 'Batalkan lunas' : 'Tandai lunas'} ${esc(w.nama_kk)}">${l ? ico('done') : ''}</button>
              <div class="tengah"><div class="judul">${esc(w.nama_kk)}</div><div class="sub">${esc(w.no_rumah_lapak || '-')} · ${u.rupiah(w.iuran_bulanan || App.set('iuran_default'))}${l ? ' · dibayar ' + u.tgl(l.tgl_bayar) : ''}</div></div>
              ${!l && w.hp ? `<a class="btn btn-ikon btn-hantu" target="_blank" rel="noopener" href="${u.wa(w.hp, 'Halo ' + w.nama_kk + ', mengingatkan iuran keamanan ' + u.bulanNama(bulan) + ' sebesar ' + u.rupiah(w.iuran_bulanan || App.set('iuran_default')) + '. Terima kasih 🙏 — ' + App.set('nama_pos'))}" aria-label="Ingatkan via WA">${ico('wa')}</a>` : ''}
              <button class="btn btn-ikon btn-hantu" data-act="editWarga" data-id="${esc(w.id)}" aria-label="Ubah data">${ico('edit')}</button></div>`; }).join('') || u.kosong('Belum ada data warga.', 'storefront')}</div>` });
    },
    setelah(el) { ADM.pasangCari(el); }
  };
  A.tambahWarga = () => ADM.edit({ nama: 'warga', tabel: 'Warga', fields: fWarga() });
  A.editWarga = (el) => ADM.edit({ nama: 'warga', tabel: 'Warga', row: (D().warga || []).find((x) => x.id === el.dataset.id), fields: fWarga(), teksHapus: 'Data warga dan seluruh catatan iurannya akan dihapus. Transaksi kas iuran tetap ada.' });
  A.togIuran = (el) => App.sibuk(el, async () => {
    const r = await App.api('iuranSet', { warga_id: el.dataset.id, periode: el.dataset.b, bayar: el.dataset.v === '1' });
    if (r.success) { App.toast(r.message, 'sukses'); ADM.segar(); }
  });

  // ───────── KAS ─────────
  const fKas = () => [{ k: 'tanggal', label: 'Tanggal', type: 'date', wajib: true, bawaan: D().hariIni }, { k: 'tipe', label: 'Jenis', type: 'select', opsi: [['Masuk', 'Pemasukan'], ['Keluar', 'Pengeluaran']] },
    { k: 'kategori', label: 'Kategori', type: 'select', opsi: ['Iuran', 'Denda Ronda', 'Donasi', 'Dana Bantuan', 'Operasional', 'Perlengkapan', 'Lainnya'] },
    { k: 'jumlah', label: 'Jumlah (Rp)', type: 'number', wajib: true }, { k: 'keterangan', label: 'Keterangan', ph: 'Contoh: beli baterai senter' }, { k: 'bukti_url', label: 'Foto bukti / nota', type: 'foto' }];
  ADM.hal.kas = {
    render(r) {
      const d = D();
      const bulan = r.query.get('b') || d.hariIni.slice(0, 7);
      let saldo = 0, saldoAwal = 0, masuk = 0, keluar = 0;
      const list = [];
      (d.kas || []).slice().sort((a, b) => String(a.tanggal + a.dibuat).localeCompare(String(b.tanggal + b.dibuat))).forEach((k) => {
        const n = Number(k.jumlah) || 0, s = k.tipe === 'Keluar' ? -n : n; saldo += s;
        const b = String(k.tanggal).slice(0, 7);
        if (b < bulan) saldoAwal += s; else if (b === bulan) { if (s < 0) keluar += n; else masuk += n; list.push(k); }
      });
      const iuranKas = {}; (d.iuran || []).forEach((i) => { iuranKas[i.kas_id] = 1; });
      const geser = (n) => { const p = bulan.split('-').map(Number); return new Date(Date.UTC(p[0], p[1] - 1 + n, 1)).toISOString().slice(0, 7); };
      return ADM.kerangka({ judul: 'Kas Keamanan', aktif: 'kas',
        aksi: `<button class="btn btn-primer btn-kecil" data-act="tambahKas">${ico('add')} Transaksi</button>`,
        isi: `<div class="kartu" style="background:var(--primer);color:#fff;border:0"><p style="opacity:.85">Saldo kas saat ini</p><p class="num" style="font:800 28px var(--f-judul)">${u.rupiah(saldo)}</p></div>
          <div class="alat"><a class="btn btn-ikon btn-garis" href="#/admin/kas?b=${geser(-1)}" aria-label="Bulan sebelumnya">${ico('back')}</a><b style="flex:1;text-align:center">${esc(u.bulanNama(bulan))}</b>
            <a class="btn btn-ikon btn-garis" href="#/admin/kas?b=${geser(1)}" aria-label="Bulan berikutnya" style="transform:scaleX(-1)">${ico('back')}</a></div>
          <div class="kpi-grid"><div class="kpi"><span>Saldo awal</span><b class="num">${u.rupiah(saldoAwal)}</b></div><div class="kpi"><span>Pemasukan</span><b class="num c-sukses">${u.rupiah(masuk)}</b></div>
            <div class="kpi"><span>Pengeluaran</span><b class="num c-sos">${u.rupiah(keluar)}</b></div><div class="kpi"><span>Saldo akhir bulan</span><b class="num">${u.rupiah(saldoAwal + masuk - keluar)}</b></div></div>
          <div class="daftar">${list.reverse().map((k) => `<button class="baris" data-act="editKas" data-id="${esc(k.id)}"><span class="ikon-bulat ${k.tipe === 'Keluar' ? 'w-sos' : 'w-sukses'}">${ico(k.tipe === 'Keluar' ? 'up' : 'down')}</span>
            <div class="tengah"><div class="judul">${esc(k.keterangan || k.kategori)}</div><div class="sub">${u.tgl(k.tanggal)} · ${esc(k.kategori)}${iuranKas[k.id] ? ' · otomatis dari iuran' : ''}</div></div>
            <b class="num ${k.tipe === 'Keluar' ? 'c-sos' : 'c-sukses'}">${k.tipe === 'Keluar' ? '−' : '+'}${u.rupiah(k.jumlah)}</b></button>`).join('') || u.kosong('Belum ada transaksi bulan ini.', 'wallet')}</div>
          <a class="btn btn-garis" href="#/admin/rekap?b=${bulan}">${ico('print')} Cetak laporan keuangan</a>` });
    }
  };
  A.tambahKas = () => ADM.edit({ nama: 'transaksi', tabel: 'Kas', fields: fKas(), row: { tipe: 'Keluar', kategori: 'Operasional' } });
  A.editKas = (el) => {
    const row = (D().kas || []).find((x) => x.id === el.dataset.id);
    if ((D().iuran || []).some((i) => i.kas_id === row.id)) { App.toast('Transaksi iuran diubah lewat menu Warga & Iuran.', 'galat'); return; }
    ADM.edit({ nama: 'transaksi', tabel: 'Kas', row, fields: fKas() });
  };

  // ───────── REKAP & UNDUH ─────────
  ADM.hal.rekap = {
    render(r) {
      const bulan = r.query.get('b') || D().hariIni.slice(0, 7);
      const data = ADM._rekap && ADM._rekap.bulan === bulan ? ADM._rekap : null;
      if (!data) {
        if (!ADM._muatRekap) { ADM._muatRekap = true; App.api('rekap', { bulan }).then((x) => { ADM._muatRekap = false; if (x.success) { ADM._rekap = x.data; App.segarkan(); } }); }
      }
      const pilih = `<div class="alat tak-cetak"><input class="input" type="month" value="${bulan}" data-bulan aria-label="Pilih bulan" style="max-width:200px">
        <button class="btn btn-primer" data-act="cetak">${ico('pdf')} Cetak / PDF</button><button class="btn btn-sukses" data-act="unduhExcel">${ico('excel')} Excel</button></div>`;
      if (!data) return ADM.kerangka({ judul: 'Rekap & Unduh', aktif: 'rekap', nav: 'menu', kembali: '#/admin/menu', isi: pilih + '<div class="kerangka" style="height:300px"></div>' });
      const k = data.kas;
      const sumAbs = data.absensi.reduce((o, a) => { o.j += a.jadwal; o.h += a.hadir + a.terlambat; return o; }, { j: 0, h: 0 });
      return ADM.kerangka({ judul: 'Rekap & Unduh', aktif: 'rekap', nav: 'menu', kembali: '#/admin/menu',
        isi: `${pilih}<div class="hanya-cetak"><h1 style="font-size:20px">${esc(App.set('nama_app'))} — ${esc(App.set('nama_pos'))}</h1><p>Laporan bulanan ${esc(u.bulanNama(bulan))} · dicetak ${u.tglJam(new Date().toISOString())}</p></div>
          <div class="kpi-grid"><div class="kpi"><b class="num">${data.ronda.length}</b><span>Shift ronda</span></div><div class="kpi"><b class="num">${sumAbs.j ? Math.round(sumAbs.h * 100 / sumAbs.j) : 0}%</b><span>Kehadiran rata-rata</span></div>
            <div class="kpi"><b class="num">${data.kejadian.length}</b><span>Kejadian dilaporkan</span></div><div class="kpi"><b class="num">${u.rupiah(k.saldoAkhir)}</b><span>Saldo akhir</span></div></div>
          <section><h2 style="font-size:17px;margin-bottom:8px">1. Kegiatan ronda harian</h2>${tabel(['Tanggal', 'Regu', 'Shift', 'Petugas', 'Hadir', 'Telat', 'Izin', 'Alpa', 'Story'], data.ronda.map((x) => `<tr><td>${u.tgl(x.tanggal)}</td><td>${esc(x.kelompok)}</td><td>${esc(x.shift)}<br><span class="mono muted kecil">${esc(x.jam)}</span></td><td class="angka">${x.petugas}</td><td class="angka">${x.hadir}</td><td class="angka">${x.terlambat}</td><td class="angka">${x.izin}</td><td class="angka">${x.alpa}</td><td class="angka">${x.story}</td></tr>`))}</section>
          <section><h2 style="font-size:17px;margin-bottom:8px">2. Rekap absensi anggota</h2>${tabel(['Nama', 'Regu', 'Jadwal', 'Hadir', 'Telat', 'Izin', 'Alpa', 'Diwakili', 'Konsumsi', 'Denda', '%'], data.absensi.map((x) => `<tr><td>${esc(x.nama)}</td><td>${esc(x.kelompok)}</td><td class="angka">${x.jadwal}</td><td class="angka">${x.hadir}</td><td class="angka">${x.terlambat}</td><td class="angka">${x.izin}</td><td class="angka">${x.alpa}</td><td class="angka">${x.diwakili || 0}</td><td class="angka">${x.konsumsi || 0}</td><td class="angka">${x.denda || 0}</td><td class="angka"><b>${x.persen}%</b></td></tr>`))}</section>
          ${App.fitur('berhalangan') ? `<section><h2 style="font-size:17px;margin-bottom:8px">2b. Berhalangan & joki</h2>${tabel(['Tanggal', 'Regu', 'Anggota', 'Cara', 'Rincian', 'Status'], (data.berhalangan || []).map((x) => `<tr><td>${u.tgl(x.tanggal)}</td><td>${esc(x.regu)}</td><td>${esc(x.nama)}</td><td>${esc(x.opsi)}</td><td>${esc(x.rincian)}</td><td>${esc(x.status)}</td></tr>`), 'Tidak ada anggota berhalangan bulan ini.')}</section>` : ''}
          <section><h2 style="font-size:17px;margin-bottom:8px">3. Kejadian keamanan</h2>${tabel(['Waktu', 'Jenis', 'Lokasi', 'Keterangan', 'Pelapor', 'Petugas', 'Status'], data.kejadian.map((x) => `<tr><td>${u.tglJam(x.waktu)}</td><td>${esc(x.jenis)}</td><td>${esc(x.lokasi)}</td><td>${esc(x.keterangan)}</td><td>${esc(x.pelapor)}</td><td>${esc(x.petugas)}</td><td>${esc(x.status)}</td></tr>`), 'Tidak ada kejadian bulan ini.')}</section>
          <section><h2 style="font-size:17px;margin-bottom:8px">4. Riwayat tindak lanjut</h2>${tabel(['Waktu', 'Laporan', 'Oleh', 'Tindakan', 'Catatan'], data.tindakLanjut.map((x) => `<tr><td>${u.tglJam(x.waktu)}</td><td>${esc(x.laporan)}</td><td>${esc(x.oleh)}</td><td>${esc(x.aksi)}</td><td>${esc(x.catatan)}</td></tr>`), 'Tidak ada tindak lanjut.')}</section>
          <section><h2 style="font-size:17px;margin-bottom:8px">5. SOS darurat</h2>${tabel(['Waktu', 'Jenis', 'Pelapor', 'Ditangani', 'Status'], data.sos.map((x) => `<tr><td>${u.tglJam(x.waktu)}</td><td>${esc(x.jenis)}</td><td>${esc(x.pelapor)}</td><td>${esc(x.ditangani)}</td><td>${esc(x.status)}</td></tr>`), 'Tidak ada SOS bulan ini.')}</section>
          <section><h2 style="font-size:17px;margin-bottom:8px">6. Laporan kas</h2>
            <div class="kpi-grid" style="margin-bottom:10px"><div class="kpi"><span>Saldo awal</span><b class="num">${u.rupiah(k.saldoAwal)}</b></div><div class="kpi"><span>Pemasukan</span><b class="num c-sukses">${u.rupiah(k.masuk)}</b></div><div class="kpi"><span>Pengeluaran</span><b class="num c-sos">${u.rupiah(k.keluar)}</b></div><div class="kpi"><span>Saldo akhir</span><b class="num">${u.rupiah(k.saldoAkhir)}</b></div></div>
            ${tabel(['Tanggal', 'Jenis', 'Kategori', 'Keterangan', 'Jumlah'], k.transaksi.map((x) => `<tr><td>${u.tgl(x.tanggal)}</td><td>${esc(x.tipe)}</td><td>${esc(x.kategori)}</td><td>${esc(x.keterangan)}</td><td class="angka">${x.tipe === 'Keluar' ? '−' : ''}${u.rupiah(x.jumlah)}</td></tr>`), 'Tidak ada transaksi.')}</section>
          ${App.fitur('iuran') ? `<section><h2 style="font-size:17px;margin-bottom:8px">7. Iuran warga</h2>${tabel(['Nama', App.set('istilah_unit') || 'Unit', 'Status', 'Jumlah', 'Tgl bayar'], data.iuran.map((x) => `<tr><td>${esc(x.nama)}</td><td>${esc(x.unit)}</td><td>${esc(x.status)}</td><td class="angka">${x.jumlah ? u.rupiah(x.jumlah) : '-'}</td><td>${x.tanggal ? u.tgl(x.tanggal) : '-'}</td></tr>`))}</section>` : ''}
          <p class="hanya-cetak" style="margin-top:30px">Mengetahui,<br><br><br>( ${esc(App.set('istilah_ketua') || 'Ketua')} )&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;( Koordinator Keamanan )</p>` });
    },
    setelah(el) { const i = el.querySelector('[data-bulan]'); if (i) i.onchange = () => { ADM._rekap = null; App.pergi('#/admin/rekap?b=' + i.value); }; }
  };
  A.cetak = () => window.print();
  A.unduhExcel = (el) => App.sibuk(el, async () => {
    const d = ADM._rekap; if (!d) return;
    const lembar = [
      ['Ronda Harian', ['Tanggal', 'Regu', 'Shift', 'Jam', 'Petugas', 'Hadir', 'Terlambat', 'Izin', 'Alpa', 'Story'], d.ronda.map((x) => [x.tanggal, x.kelompok, x.shift, x.jam, x.petugas, x.hadir, x.terlambat, x.izin, x.alpa, x.story])],
      ['Absensi', ['Nama', 'Regu', 'Jadwal', 'Hadir', 'Terlambat', 'Menit terlambat', 'Izin', 'Alpa', 'Diwakili', 'Konsumsi', 'Denda', 'Persen hadir'], d.absensi.map((x) => [x.nama, x.kelompok, x.jadwal, x.hadir, x.terlambat, x.menit_terlambat, x.izin, x.alpa, x.diwakili || 0, x.konsumsi || 0, x.denda || 0, x.persen])],
      ['Berhalangan', ['Tanggal', 'Regu', 'Anggota', 'Cara', 'Rincian', 'Status'], (d.berhalangan || []).map((x) => [x.tanggal, x.regu, x.nama, x.opsi, x.rincian, x.status])],
      ['Kejadian', ['Waktu', 'Jenis', 'Lokasi', 'Keterangan', 'Pelapor', 'Petugas', 'Status'], d.kejadian.map((x) => [u.tglJam(x.waktu), x.jenis, x.lokasi, x.keterangan, x.pelapor, x.petugas, x.status])],
      ['Tindak Lanjut', ['Waktu', 'Laporan', 'Oleh', 'Tindakan', 'Catatan'], d.tindakLanjut.map((x) => [u.tglJam(x.waktu), x.laporan, x.oleh, x.aksi, x.catatan])],
      ['SOS', ['Waktu', 'Jenis', 'Pelapor', 'Ditangani', 'Status'], d.sos.map((x) => [u.tglJam(x.waktu), x.jenis, x.pelapor, x.ditangani, x.status])],
      ['Kas', ['Tanggal', 'Jenis', 'Kategori', 'Keterangan', 'Jumlah'], d.kas.transaksi.map((x) => [x.tanggal, x.tipe, x.kategori, x.keterangan, x.tipe === 'Keluar' ? -x.jumlah : x.jumlah])
        .concat([[], ['', '', '', 'Saldo awal', d.kas.saldoAwal], ['', '', '', 'Pemasukan', d.kas.masuk], ['', '', '', 'Pengeluaran', -d.kas.keluar], ['', '', '', 'Saldo akhir', d.kas.saldoAkhir]])],
      ['Iuran', ['Nama', 'Unit', 'Status', 'Jumlah', 'Tanggal bayar'], d.iuran.map((x) => [x.nama, x.unit, x.status, x.jumlah, x.tanggal])]
    ];
    const namaFile = 'Rekap-SiKamling-' + d.bulan;
    try {
      await App.muatSkrip('https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js');
      const wb = window.XLSX.utils.book_new();
      lembar.forEach((l) => { const ws = window.XLSX.utils.aoa_to_sheet([l[1]].concat(l[2])); ws['!cols'] = l[1].map(() => ({ wch: 18 })); window.XLSX.utils.book_append_sheet(wb, ws, l[0]); });
      window.XLSX.writeFile(wb, namaFile + '.xlsx');
      App.toast('Berkas Excel diunduh.', 'sukses');
    } catch (e) {
      // Cadangan tanpa internet: CSV (bisa dibuka Excel)
      const csv = lembar.map((l) => '"' + l[0] + '"\n' + [l[1]].concat(l[2]).map((r) => r.map((c) => '"' + String(c === undefined ? '' : c).replace(/"/g, '""') + '"').join(';')).join('\n')).join('\n\n');
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv' })); a.download = namaFile + '.csv'; document.body.appendChild(a); a.click(); a.remove();
      App.toast('Pustaka Excel tidak termuat — diunduh sebagai CSV (bisa dibuka di Excel).', '', 4500);
    }
  });

  // ───────── QR & STATUS POS ─────────
  ADM.hal.pos = {
    render() {
      const s = D().pengaturan || {};
      const tutup = s.status_manual === 'tutup';
      return ADM.kerangka({ judul: 'QR & Status Pos', aktif: 'pos', nav: 'menu', kembali: '#/admin/menu',
        isi: `<div class="kartu qr-cetak"><h2>${esc(s.nama_pos)}</h2><p class="muted tak-cetak">Cetak & tempel QR ini di pos. Petugas memindainya saat check-in.</p>
            <div id="qrGambar" style="min-height:240px;display:grid;place-items:center">${u.kosong('Membuat QR…', 'qr')}</div>
            <p>Kode manual: <b class="mono" style="font-size:22px;letter-spacing:3px">${esc(s.kode_qr)}</b></p>
            <div class="alat tak-cetak"><button class="btn btn-primer" data-act="cetak">${ico('print')} Cetak QR</button><button class="btn btn-garis" data-act="qrBaru">${ico('refresh')} Buat kode baru</button></div></div>
          <section class="kartu tak-cetak" style="display:grid;gap:10px"><h2 style="font-size:17px">Lokasi pos (untuk validasi GPS)</h2>
            <p class="muted">${s.pos_lat ? `Tersimpan: <span class="mono">${esc(s.pos_lat)}, ${esc(s.pos_lng)}</span> · radius ${esc(s.radius_m)} m · ${s.wajib_gps === '1' ? 'GPS wajib' : 'GPS tidak wajib'} <a class="tautan" target="_blank" rel="noopener" href="${u.peta(s.pos_lat, s.pos_lng)}">Lihat peta</a>` : 'Belum diatur. Selama kosong, absen tidak memeriksa jarak.'}</p>
            <button class="btn btn-garis" data-act="setLokasiPos">${ico('gps')} Simpan lokasi saya sekarang sebagai lokasi pos</button>
            <small class="muted">Lakukan sambil berdiri di pos. Radius & aturan GPS diubah Super Admin di Tampilan → Aturan absen.</small></section>
          <section class="kartu tak-cetak" style="display:grid;gap:10px"><h2 style="font-size:17px">Status pos</h2>
            <p class="muted">Otomatis <b>Aktif</b> bila ada petugas check-in pada shift berjalan. Tandai tutup sementara bila pos tidak beroperasi (mis. renovasi).</p>
            ${tutup ? `<div class="pita galat">${ico('lock')}<div>Pos ditandai <b>tutup sementara</b>${s.status_alasan ? ': ' + esc(s.status_alasan) : ''}.</div></div><button class="btn btn-sukses" data-act="statusPos" data-v="0">Kembalikan ke otomatis</button>`
              : `<input class="input" id="alasanTutup" placeholder="Alasan tutup (opsional)"><button class="btn btn-garis" data-act="statusPos" data-v="1">${ico('lock')} Tandai tutup sementara</button>`}</section>` });
    },
    async setelah(el) {
      const s = D().pengaturan || {}, w = $('#qrGambar', el);
      try {
        await App.muatSkrip('https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js');
        const qr = window.qrcode(0, 'M'); qr.addData('SIKAMLING:' + s.kode_qr); qr.make();
        if (w) w.innerHTML = qr.createSvgTag({ cellSize: 6, margin: 2, scalable: true });
      } catch (e) { if (w) w.innerHTML = '<p class="muted">Gambar QR butuh internet. Untuk sementara petugas bisa mengetik kode manual di bawah.</p>'; }
    }
  };
  A.qrBaru = async () => {
    if (!(await App.konfirmasi({ judul: 'Buat kode QR baru?', teks: 'QR lama yang tertempel di pos tidak berlaku lagi. Cetak dan tempel ulang QR baru.', ya: 'Buat kode baru' }))) return;
    const r = await App.api('qrPerbarui'); if (r.success) { App.toast(r.message, 'sukses'); ADM.segar(); }
  };
  A.setLokasiPos = (el) => App.sibuk(el, async () => {
    const l = await App.lokasi(15000);
    if (!l) return App.toast('Lokasi tidak terbaca. Izinkan akses lokasi lalu coba lagi.', 'galat');
    if (l.akurasi > 80 && !(await App.konfirmasi({ judul: 'Akurasi rendah', teks: 'Akurasi GPS ±' + l.akurasi + ' m. Sebaiknya coba di luar ruangan. Tetap simpan?', ya: 'Tetap simpan' }))) return;
    const r = await App.api('posLokasi', l); if (r.success) { App.toast(r.message, 'sukses'); ADM.segar(); }
  });
  A.statusPos = (el) => App.sibuk(el, async () => {
    const r = await App.api('statusPos', { tutup: el.dataset.v === '1', alasan: ($('#alasanTutup') || {}).value || '' });
    if (r.success) { App.toast(r.message, 'sukses'); ADM.segar(); }
  });


  // ───────── BERHALANGAN & JOKI ─────────
  ADM.hal.berhalangan = {
    render(r) {
      const f = r.query.get('f') || 'perlu';
      const d = D();
      const jd = (id) => (d.jadwal || []).find((x) => x.id === id) || {};
      const list = (d.berhalangan || []).filter((b) => f === 'semua' || (f === 'perlu' ? (b.status === 'Menunggu Bayar' || b.status === 'Menunggu' || b.status === 'Cari Joki') : b.opsi === f));
      const denda = u.rupiah(App.set('denda_ronda') || 100000);
      return ADM.kerangka({ judul: 'Berhalangan & Joki', aktif: 'berhalangan', nav: 'menu', kembali: '#/admin/menu',
        isi: `<div class="pita info">${ico('info')}<div>Anggota yang tidak bisa ronda memilih: <b>diwakilkan</b>, <b>cari joki</b> (tampil di halaman publik), <b>ganti konsumsi</b>, atau <b>bayar denda ${denda}</b> (masuk kas). Catat atas nama anggota dari menu Jadwal & Absensi.</div></div>
          <div class="segmen">${[['perlu', 'Perlu tindakan'], ['Denda', 'Denda'], ['Konsumsi', 'Konsumsi'], ['Joki', 'Joki'], ['Perwakilan', 'Perwakilan'], ['semua', 'Semua']]
            .map((x) => `<button class="${f === x[0] ? 'aktif' : ''}" data-act="filterAdm" data-hal="berhalangan" data-k="f" data-v="${x[0]}">${x[1]}</button>`).join('')}</div>
          <div class="daftar">${list.map((b) => { const j = jd(b.jadwal_id);
            const rinci = b.opsi === 'Perwakilan' ? 'Diwakili: ' + esc(b.perwakilan_nama) + (b.perwakilan_hp ? ' (' + esc(b.perwakilan_hp) + ')' : '')
              : b.opsi === 'Konsumsi' ? 'Konsumsi: ' + esc(b.konsumsi) : b.opsi === 'Joki' ? (b.joki_id ? 'Joki: <b>' + esc(nama(b.joki_id)) + '</b>' : 'Belum ada joki') + (b.imbalan ? ' · ' + esc(b.imbalan) : '') : 'Denda ' + denda;
            const aksi = [];
            if (b.opsi === 'Denda' && b.status === 'Menunggu Bayar') aksi.push(`<button class="btn btn-kecil btn-sukses" data-act="putusBh" data-id="${esc(b.id)}" data-a="lunas">${ico('money')} Tandai lunas</button>`);
            if (b.opsi === 'Konsumsi' && b.status === 'Menunggu') aksi.push(`<button class="btn btn-kecil btn-sukses" data-act="putusBh" data-id="${esc(b.id)}" data-a="diterima">Sudah diterima</button>`);
            if (['Dibatalkan', 'Ditolak'].indexOf(b.status) < 0) aksi.push(`<button class="btn btn-kecil btn-garis" data-act="putusBh" data-id="${esc(b.id)}" data-a="tolak">${b.status === 'Lunas' ? 'Batalkan (hapus kas)' : 'Batalkan'}</button>`);
            return `<div class="baris" style="align-items:flex-start"><span class="ikon-bulat w-awas">${ico(b.opsi === 'Denda' ? 'money' : b.opsi === 'Joki' ? 'swap' : b.opsi === 'Konsumsi' ? 'storefront' : 'people')}</span><div class="tengah">
              <div class="judul">${esc(nama(b.user_id))} <span class="mono muted kecil">${esc(b.user_id)}</span></div>
              <div class="sub">${j.tanggal ? esc(u.hariDari(j.tanggal)) + ', ' + u.tgl(j.tanggal) + ' · ' + esc(kel(j.kelompok_id)) : 'Jadwal lama'} · ${rinci}${b.alasan ? '<br>Alasan: ' + esc(b.alasan) : ''}</div>
              ${aksi.length ? `<div class="alat" style="margin-top:8px">${aksi.join('')}</div>` : ''}</div>${u.lencanaStatus(b.status)}</div>`; }).join('') || u.kosong('Tidak ada data pada filter ini.', 'done')}</div>` });
    }
  };
  A.putusBh = async (el) => {
    const a = el.dataset.a;
    if (a === 'tolak' && !(await App.konfirmasi({ judul: 'Batalkan?', teks: 'Anggota kembali terjadwal ronda. Bila denda sudah lunas, catatan kasnya ikut dihapus.', ya: 'Batalkan', bahaya: true }))) return;
    await App.sibuk(el, async () => {
      const r = await App.api('berhalanganPutus', { id: el.dataset.id, aksi: a });
      if (r.success) { App.toast(r.message, 'sukses'); ADM.segar(); App.denyut.ketuk(); }
    });
  };

  // ───────── CETAK KODE MASUK ─────────
  ADM.hal.kode = {
    render() {
      const d = D();
      const isi = (d.kelompok || []).map((k) => {
        const ang = (d.users || []).filter((x) => x.kelompok_id === k.id && x.status !== 'Nonaktif').sort((a, b) => String(a.id).localeCompare(String(b.id), 'id', { numeric: true }));
        return `<section style="break-inside:avoid"><h2 style="font-size:17px;margin:8px 0">${esc(k.nama)} · ${esc(((d.pola || []).filter((p) => p.kelompok_id === k.id).map((p) => p.hari)).join(', '))}</h2>
          ${tabel(['Kode', 'Nama', 'Password awal'], ang.map((a) => `<tr><td class="mono"><b>${esc(a.id)}</b></td><td>${esc(a.nama)}</td><td class="mono">12345</td></tr>`), 'Belum ada anggota.')}</section>`;
      }).join('');
      return ADM.kerangka({ judul: 'Kode Masuk Anggota', aktif: 'anggota', nav: 'menu', kembali: '#/admin/anggota',
        isi: `<div class="alat tak-cetak"><button class="btn btn-primer" data-act="cetak">${ico('print')} Cetak / PDF</button></div>
          <div class="pita info tak-cetak">${ico('info')}<div>Bagikan potongan kertas ini ke tiap anggota. Masuk di aplikasi: <b>kode anggota</b> + password <b>12345</b>, lalu wajib ganti password.</div></div>
          <div class="hanya-cetak"><h1 style="font-size:20px">${esc(App.set('nama_pos'))} — Kode masuk aplikasi ${esc(App.set('nama_app'))}</h1><p>Buka: ${esc(location.origin + location.pathname)} · masuk dengan kode + password 12345</p></div>${isi}` });
    }
  };

  A.jamRonda = () => {
    App.lembar.buka({
      judul: 'Ubah jam ronda',
      isi: `<form class="form"><p class="muted">Berlaku untuk semua pola regu. Jam selesai boleh melewati tengah malam.</p>
        <div class="dua-kolom"><div class="field"><label for="jrM">Mulai</label><input class="input mono" type="time" id="jrM" name="mulai" value="${esc(App.set('jam_mulai') || '22:00')}"></div>
        <div class="field"><label for="jrS">Selesai</label><input class="input mono" type="time" id="jrS" name="selesai" value="${esc(App.set('jam_selesai') || '05:00')}"></div></div>
        <label class="saklar"><span>Terapkan juga ke jadwal mendatang yang sudah dibuat</span><input type="checkbox" name="terapkan" checked></label></form>`,
      kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-primer" data-ok>Simpan</button>',
      setelah(el, lapis) {
        el.querySelector('[data-ok]').onclick = (e) => App.sibuk(e.currentTarget, async () => {
          const d = App.bacaForm(el.querySelector('form'));
          const r = await App.api('jamRonda', { mulai: d.mulai, selesai: d.selesai, terapkan: d.terapkan === '1' });
          if (r.success) { App.toast(r.message, 'sukses'); App.lembar.tutup(lapis); ADM.segar(); }
        });
      }
    });
  };
  A.imporAnggota = () => {
    App.lembar.buka({
      judul: 'Impor daftar nama', penuh: true,
      isi: `<form class="form"><div class="field"><label for="imK">Regu tujuan</label><select class="input" id="imK" name="kelompok_id">${(D().kelompok || []).map((k) => `<option value="${esc(k.id)}">${esc(k.nama)}</option>`).join('')}</select></div>
        <div class="field"><label for="imN">Daftar nama (satu nama per baris)</label><textarea class="input" id="imN" name="nama" style="min-height:220px" placeholder="1. Fahri Cell (Faisal)&#10;2. Makassar Cell&#10;3. …"></textarea>
        <small>Nomor urut di depan nama otomatis dibuang. Tiap nama mendapat kode masuk (mis. A27) dan password 12345.</small></div></form>`,
      kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-primer" data-ok>Impor</button>',
      setelah(el, lapis) {
        el.querySelector('[data-ok]').onclick = (e) => App.sibuk(e.currentTarget, async () => {
          const d = App.bacaForm(el.querySelector('form'));
          const r = await App.api('imporAnggota', d);
          if (r.success) { App.toast(r.message, 'sukses', 5000); App.lembar.tutup(lapis); ADM.segar(); }
        });
      }
    });
  };

  // ───────── TAMPILAN & MENU (Super Admin) ─────────
  const TAMPILAN = [
    { id: 'identitas', label: 'Identitas', ikon: 'badge', ket: 'Nama aplikasi, pos, wilayah, logo' },
    { id: 'istilah', label: 'Istilah', ikon: 'edit', ket: 'Ketua Pasar/RT, Lapak/Rumah, Regu' },
    { id: 'warna', label: 'Warna', ikon: 'palette', ket: 'Warna utama & aksen' },
    { id: 'fitur', label: 'Fitur on/off', ikon: 'toggle', ket: 'Nyalakan/matikan menu & fitur' },
    { id: 'menu', label: 'Menu beranda', ikon: 'apps', ket: 'Urutan, nama, ikon, menu kustom' },
    { id: 'nav', label: 'Navigasi bawah', ikon: 'menu', ket: 'Maksimal 5 tombol' },
    { id: 'absen', label: 'Aturan absen', ikon: 'qr', ket: 'Toleransi telat, radius GPS, zona' },
    { id: 'akun', label: 'Akun & keamanan', ikon: 'lock', ket: 'Wajib ganti password, verifikasi warga' },
    { id: 'kontak', label: 'Kontak & laporan', ikon: 'call', ket: 'HP koordinator, grup WA, jenis laporan' },
    { id: 'lain', label: 'Denda & lainnya', ikon: 'settings', ket: 'Denda ronda, konsumsi, iuran, cache' }
  ];
  const PRESET = [['#001835', '#C2410C', 'Siaga (bawaan)'], ['#14532D', '#CA8A04', 'Linmas hijau'], ['#1E1B4B', '#DB2777', 'Ungu malam'], ['#0C4A6E', '#EA580C', 'Biru laut'], ['#3F2A14', '#B45309', 'Cokelat kayu']];
  const FITUR_LABEL = { jadwal: 'Jadwal ronda', absen: 'Absensi petugas (QR)', story: 'Story ronda', lapor: 'Laporan kejadian', sos: 'Tombol SOS', info: 'Pengumuman & info', darurat: 'Nomor darurat',
    pesan: 'Pesan antarpetugas', inventaris: 'Inventaris pos', iuran: 'Iuran warga', kas: 'Kas & keuangan', rekap: 'Rekap & unduh laporan', tukar: 'Tukar jadwal',
    berhalangan: 'Berhalangan (perwakilan/denda/konsumsi)', joki_publik: 'Papan joki ronda di halaman publik', daftar_warga: 'Warga bisa daftar sendiri', kas_publik: 'Ringkasan kas terlihat publik', laporan_publik: 'Ringkasan kejadian terlihat publik', piket_publik: 'Kartu "Sedang Piket" terlihat publik' };
  ADM.hal.tampilan = {
    level: 4,
    render(r) {
      const sub = r.bagian[2];
      const s = D().pengaturan || {};
      if (!sub) return ADM.kerangka({ judul: 'Tampilan & Menu', aktif: 'tampilan', nav: 'menu', kembali: '#/admin/menu',
        isi: `<p class="muted">Semua yang tampil di aplikasi bisa diubah di sini tanpa menyentuh kode. Perubahan langsung terlihat di HP warga.</p>
          <div class="menu-adm">${TAMPILAN.map((t) => `<a href="#/admin/tampilan/${t.id}"><span class="ikon-bulat w-primer">${ico(t.ikon)}</span><span><b>${esc(t.label)}</b><small>${esc(t.ket)}</small></span></a>`).join('')}</div>` });
      const t = TAMPILAN.find((x) => x.id === sub) || TAMPILAN[0];
      let isi = '';
      const fld = (arr) => ADM.isiForm(arr, s);
      if (sub === 'identitas') isi = fld([{ k: 'nama_app', label: 'Nama aplikasi', wajib: true }, { k: 'nama_pos', label: 'Nama pos', wajib: true, ph: 'Pos Kamling RT 05' },
        { k: 'wilayah', label: 'Wilayah', ph: 'Pasar Baru, Nabire' }, { k: 'tagline', label: 'Kalimat di bawah salam', ph: 'Situasi wilayah terpantau aman' },
        { k: 'logo_url', label: 'Logo (persegi, akan jadi ikon aplikasi)', type: 'foto' }]);
      else if (sub === 'istilah') isi = fld([{ k: 'istilah_ketua', label: 'Sebutan pimpinan wilayah', ph: 'Ketua Pasar / Ketua RT / Kepala Kompleks' },
        { k: 'istilah_unit', label: 'Sebutan unit tempat tinggal/usaha', ph: 'Lapak / Rumah / Kios' }, { k: 'istilah_kelompok', label: 'Sebutan kelompok ronda', ph: 'Regu / Kelompok / Tim' }]);
      else if (sub === 'warna') isi = `<div class="field"><span class="label">Pilihan cepat</span><div class="pilihan-grid">${PRESET.map((p) => `<button type="button" class="pilihan" data-preset="${p[0]},${p[1]}"><span style="display:flex;gap:3px"><i style="width:18px;height:18px;border-radius:50%;background:${p[0]};display:block"></i><i style="width:18px;height:18px;border-radius:50%;background:${p[1]};display:block"></i></span>${p[2]}</button>`).join('')}</div></div>`
        + fld([{ k: 'warna_primer', label: 'Warna utama (header, tombol)', type: 'color' }, { k: 'warna_aksen', label: 'Warna aksen (sorotan)', type: 'color' }])
        + '<p class="muted kecil">Pilih warna utama yang gelap agar teks putih tetap terbaca.</p>';
      else if (sub === 'fitur') {
        const f = App.json(s.fitur, {});
        isi = Object.keys(FITUR_LABEL).map((k) => `<label class="saklar"><span>${esc(FITUR_LABEL[k])}</span><input type="checkbox" data-fitur="${k}" ${f[k] === false ? '' : 'checked'}></label>`).join('');
      } else if (sub === 'menu') isi = ADM.editorMenu(App.json(s.menu_items, []));
      else if (sub === 'nav') {
        const pil = App.json(s.nav_items, []);
        isi = `<p class="muted">Pilih maksimal 5 tombol untuk navigasi bawah di HP (di desktop tampil di header). SOS tampil sebagai tombol merah di tengah.</p>` +
          Object.keys(App.NAV).filter((k) => k !== 'lainnya').map((k) => `<label class="saklar"><span>${ico(App.NAV[k].ikon)} ${esc(App.NAV[k].label)}</span><input type="checkbox" data-nav="${k}" ${pil.indexOf(k) >= 0 ? 'checked' : ''}></label>`).join('');
      } else if (sub === 'absen') isi = fld([{ k: 'toleransi_menit', label: 'Toleransi terlambat (menit)', type: 'number' }, { k: 'radius_m', label: 'Radius pos (meter)', type: 'number', bantuan: 'Petugas harus berada dalam jarak ini dari pos saat absen.' },
        { k: 'wajib_gps', label: 'Wajib berada di dekat pos (cek GPS)', type: 'cek' }, { k: 'zona', label: 'Zona waktu wilayah', type: 'select', opsi: [['WIB', 'WIB (UTC+7)'], ['WITA', 'WITA (UTC+8)'], ['WIT', 'WIT (UTC+9)']] }]);
      else if (sub === 'akun') isi = fld([{ k: 'wajib_ganti_pw', label: 'Wajib ganti password 12345 saat masuk pertama', type: 'cek' }, { k: 'verifikasi_warga', label: 'Warga yang daftar sendiri harus diverifikasi koordinator', type: 'cek' }])
        + `<div class="pita info">${ico('key')}<div>Lupa password Super Admin? Buka editor Apps Script → pilih fungsi <span class="mono">resetPasswordSuperadmin</span> → Jalankan → baca password baru di <b>Eksekusi → Log</b>.</div></div>`;
      else if (sub === 'kontak') isi = fld([{ k: 'hp_koordinator', label: 'HP koordinator (untuk tombol telepon & SOS)', type: 'tel' }, { k: 'wa_grup', label: 'Tautan grup WhatsApp', type: 'url', ph: 'https://chat.whatsapp.com/…' },
        { k: 'jenis_laporan', label: 'Jenis laporan (pisahkan dengan koma)', type: 'textarea' }, { k: 'jenis_sos', label: 'Jenis SOS (pisahkan dengan koma)', type: 'textarea' }]);
      else isi = fld([{ k: 'denda_ronda', label: 'Denda tidak ronda (Rp)', type: 'number', bantuan: 'Masuk ke kas sebagai "Denda Ronda" saat ditandai lunas.' }, { k: 'contoh_konsumsi', label: 'Contoh konsumsi pengganti', ph: 'Gorengan, kopi atau teh' }, { k: 'iuran_default', label: 'Iuran bawaan per bulan (Rp)', type: 'number' }, { k: 'cache_segar_detik', label: 'Tampil instan dari cache selama (detik)', type: 'number', bantuan: '0 = selalu tunggu data terbaru. Bawaan 120.' }]);
      return ADM.kerangka({ judul: t.label, aktif: 'tampilan', nav: 'menu', kembali: '#/admin/tampilan',
        isi: `<form class="form kartu" id="fSet">${isi}</form><button class="btn btn-primer btn-blok" data-act="simpanSet" data-sub="${sub}" data-sibuk="Menyimpan…">${ico('check')} Simpan</button>` });
    },
    setelah(el, r) {
      const sub = r.bagian[2]; if (!sub) return;
      ADM._logo = null;
      $$('[data-preset]', el).forEach((b) => b.onclick = () => { const p = b.dataset.preset.split(','); $('#f_warna_primer').value = p[0]; $('#f_warna_aksen').value = p[1]; });
      $$('[data-foto]', el).forEach((b) => b.onclick = async () => { const m = await App.media.pilih({ maks: 512 }); if (!m) return; ADM._logo = m; b.querySelector('img, .ikon-bulat').outerHTML = `<img src="${m.preview}" alt="">`; });
      if (sub === 'kontak') ['jenis_laporan', 'jenis_sos'].forEach((k) => { const i = $('#f_' + k); if (i) i.value = App.json(i.value, []).join(', '); });
      if (sub === 'menu') ADM.pasangEditorMenu(el);
    }
  };
  A.simpanSet = (el) => App.sibuk(el, async () => {
    const sub = el.dataset.sub, f = $('#fSet');
    let data = App.bacaForm(f);
    if (sub === 'fitur') { const o = {}; $$('[data-fitur]', f).forEach((i) => { o[i.dataset.fitur] = i.checked; }); data = { fitur: o }; }
    if (sub === 'nav') {
      const pil = $$('[data-nav]', f).filter((i) => i.checked).map((i) => i.dataset.nav);
      if (pil.length > 5) return App.toast('Maksimal 5 tombol navigasi.', 'galat');
      if (!pil.length) return App.toast('Pilih minimal satu tombol.', 'galat');
      data = { nav_items: pil };
    }
    if (sub === 'menu') data = { menu_items: ADM.bacaMenu(f) };
    if (sub === 'kontak') { ['jenis_laporan', 'jenis_sos'].forEach((k) => { data[k] = String(data[k] || '').split(',').map((x) => x.trim()).filter(Boolean); }); }
    delete data.logo_url;
    const media = sub === 'identitas' && ADM._logo ? { data: ADM._logo.data, mime: ADM._logo.mime, nama: 'logo.jpg' } : null;
    const r = await App.api('pengaturanSimpan', { data, media });
    if (r.success) { App.toast('Tersimpan. Tampilan sudah diperbarui.', 'sukses'); await ADM.muat(); await App.muatPublik({ diam: true, render: false }); App.segarkan(); }
  });

  // Editor menu beranda: urutan, nama, ikon, aktif, menu kustom
  const IKON_PILIH = ['calendar', 'qr', 'report', 'sos', 'campaign', 'call', 'wallet', 'camera', 'police', 'list', 'chat', 'inventory', 'swap', 'hand', 'link', 'map', 'info', 'storefront', 'people', 'help', 'event', 'shield'];
  ADM.editorMenu = (list) => `<p class="muted kecil">Geser urutan dengan panah. Menu pertama sampai ke-7 tampil di beranda; sisanya ada di "Lainnya". Menu kustom bisa berupa tautan (https://…) atau nomor telepon (tel:…).</p>
    <div class="daftar" id="edMenu">${list.map(barisMenu).join('')}</div>
    <button type="button" class="btn btn-garis" data-tambah-menu>${ico('add')} Tambah menu kustom</button>`;
  function barisMenu(m) {
    const sistem = !String(m.id).startsWith('c-');
    return `<div class="baris" data-menu-id="${esc(m.id)}" style="flex-wrap:wrap;gap:8px"><input type="checkbox" class="cek" data-m="aktif" ${m.aktif === false ? '' : 'checked'} aria-label="Tampilkan" style="width:20px;height:20px;accent-color:var(--aksen)">
      <span class="ikon-bulat w-primer" style="width:36px;height:36px">${ico({ sos: 'emergency', inventory: 'inventory' }[m.ikon] || m.ikon)}</span>
      <input class="input" data-m="label" value="${esc(m.label)}" style="flex:1;min-width:110px;min-height:40px" aria-label="Nama menu">
      <select class="input" data-m="ikon" style="width:auto;min-height:40px" aria-label="Ikon">${IKON_PILIH.map((i) => `<option ${i === m.ikon ? 'selected' : ''}>${i}</option>`).join('')}</select>
      ${sistem ? '' : `<input class="input" data-m="link" value="${esc(m.link || '')}" placeholder="https://… atau tel:…" style="flex-basis:100%;min-height:40px" aria-label="Tautan">`}
      <span class="alat"><button type="button" class="btn btn-ikon btn-hantu" data-naik aria-label="Naikkan">${ico('up')}</button><button type="button" class="btn btn-ikon btn-hantu" data-turun aria-label="Turunkan">${ico('down')}</button>
      ${sistem ? '' : `<button type="button" class="btn btn-ikon btn-hantu" data-buang aria-label="Hapus menu">${ico('delete')}</button>`}</span></div>`;
  }
  ADM.pasangEditorMenu = (el) => {
    const form = $('#fSet', el), wadah = $('#edMenu', el);
    if (!form || !wadah) return;
    form.addEventListener('click', (e) => {
      const b = e.target.closest('[data-naik],[data-turun],[data-buang],[data-tambah-menu]'); if (!b) return;
      const row = b.closest('[data-menu-id]');
      if (b.hasAttribute('data-naik') && row.previousElementSibling) wadah.insertBefore(row, row.previousElementSibling);
      if (b.hasAttribute('data-turun') && row.nextElementSibling) wadah.insertBefore(row.nextElementSibling, row);
      if (b.hasAttribute('data-buang')) row.remove();
      if (b.hasAttribute('data-tambah-menu')) wadah.insertAdjacentHTML('beforeend', barisMenu({ id: 'c-' + Date.now().toString(36), label: 'Menu baru', ikon: 'link', link: 'https://', aktif: true }));
    });
    form.addEventListener('change', (e) => { if (e.target.matches('[data-m="ikon"]')) e.target.closest('[data-menu-id]').querySelector('.ikon-bulat').innerHTML = ico(e.target.value === 'sos' ? 'emergency' : e.target.value); });
  };
  ADM.bacaMenu = (f) => $$('[data-menu-id]', f).map((row) => {
    const o = { id: row.dataset.menuId, aktif: row.querySelector('[data-m="aktif"]').checked, label: row.querySelector('[data-m="label"]').value.trim() || 'Menu', ikon: row.querySelector('[data-m="ikon"]').value };
    const l = row.querySelector('[data-m="link"]'); if (l) o.link = l.value.trim();
    return o;
  });
})();
