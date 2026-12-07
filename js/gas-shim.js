/*
 * Tiruan layanan Google Apps Script (SpreadsheetApp, CacheService, DriveApp, dll.)
 * Dipakai untuk MODE DEMO (GAS_URL kosong) agar aplikasi bisa dicoba tanpa server,
 * dan untuk menguji backend di komputer. Data demo disimpan di browser (localStorage).
 */
(function (root) {
  'use strict';

  // ── SHA-256 & HMAC sinkron (tanpa pustaka) ──
  const K = new Uint32Array([0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2]);
  function sha256(bytes) {
    const l = bytes.length, bitLen = l * 8;
    const n = ((l + 9 + 63) >> 6) << 6;
    const m = new Uint8Array(n); m.set(bytes); m[l] = 0x80;
    const dv = new DataView(m.buffer);
    dv.setUint32(n - 4, bitLen >>> 0); dv.setUint32(n - 8, Math.floor(bitLen / 0x100000000));
    const H = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
    const W = new Uint32Array(64);
    for (let o = 0; o < n; o += 64) {
      for (let i = 0; i < 16; i++) W[i] = dv.getUint32(o + i * 4);
      for (let i = 16; i < 64; i++) {
        const a = W[i - 15], b = W[i - 2];
        const s0 = ((a >>> 7) | (a << 25)) ^ ((a >>> 18) | (a << 14)) ^ (a >>> 3);
        const s1 = ((b >>> 17) | (b << 15)) ^ ((b >>> 19) | (b << 13)) ^ (b >>> 10);
        W[i] = (W[i - 16] + s0 + W[i - 7] + s1) | 0;
      }
      let a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (let i = 0; i < 64; i++) {
        const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
        const t1 = (h + S1 + ((e & f) ^ (~e & g)) + K[i] + W[i]) | 0;
        const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
        const t2 = (S0 + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] += a; H[1] += b; H[2] += c; H[3] += d; H[4] += e; H[5] += f; H[6] += g; H[7] += h;
    }
    const out = new Uint8Array(32); const ov = new DataView(out.buffer);
    for (let i = 0; i < 8; i++) ov.setUint32(i * 4, H[i]);
    return out;
  }
  const enc = s => (typeof s === 'string' ? new TextEncoder().encode(s) : Uint8Array.from(s, x => x & 255));
  function hmac(msg, key) {
    let k = enc(key); if (k.length > 64) k = sha256(k);
    const kp = new Uint8Array(64); kp.set(k);
    const ip = kp.map(x => x ^ 0x36), op = kp.map(x => x ^ 0x5c);
    const m = enc(msg);
    const inner = new Uint8Array(64 + m.length); inner.set(ip); inner.set(m, 64);
    const ih = sha256(inner);
    const outer = new Uint8Array(96); outer.set(op); outer.set(ih, 64);
    return sha256(outer);
  }
  const signed = u8 => Array.from(u8, x => (x > 127 ? x - 256 : x));

  // ── base64 ──
  const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  function b64enc(u8) {
    let s = '';
    for (let i = 0; i < u8.length; i += 3) {
      const a = u8[i], b = u8[i + 1], c = u8[i + 2];
      s += B64[a >> 2] + B64[((a & 3) << 4) | ((b || 0) >> 4)] + (b === undefined ? '=' : B64[((b & 15) << 2) | ((c || 0) >> 6)]) + (c === undefined ? '=' : B64[c & 63]);
    }
    return s;
  }
  function b64dec(s) {
    s = String(s).replace(/-/g, '+').replace(/_/g, '/').replace(/[^A-Za-z0-9+/]/g, '');
    const out = new Uint8Array(Math.floor(s.length * 3 / 4));
    let j = 0;
    for (let i = 0; i < s.length; i += 4) {
      const a = B64.indexOf(s[i]), b = B64.indexOf(s[i + 1]), c = s[i + 2] ? B64.indexOf(s[i + 2]) : -1, d = s[i + 3] ? B64.indexOf(s[i + 3]) : -1;
      out[j++] = (a << 2) | (b >> 4);
      if (c >= 0) out[j++] = ((b & 15) << 4) | (c >> 2);
      if (d >= 0) out[j++] = ((c & 3) << 6) | d;
    }
    return out.slice(0, j);
  }

  function uuid() {
    if (root.crypto && root.crypto.randomUUID) return root.crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); });
  }

  /** Buat seperangkat layanan tiruan di atas satu "database". */
  function buatGas(db, opsi) {
    opsi = opsi || {};
    db.sheets = db.sheets || {}; db.order = db.order || []; db.props = db.props || {}; db.files = db.files || {}; db.folders = db.folders || {};
    const simpan = opsi.simpan || function () {};
    const log = [];
    const cache = {};

    function Range(sheet, r, c, nr, nc) {
      const data = () => db.sheets[sheet];
      const api = {
        getValues() {
          const d = data(), out = [];
          for (let i = 0; i < nr; i++) { const row = d[r - 1 + i] || []; const o = []; for (let j = 0; j < nc; j++) o.push(row[c - 1 + j] === undefined ? '' : row[c - 1 + j]); out.push(o); }
          return out;
        },
        setValues(v) {
          const d = data();
          for (let i = 0; i < v.length; i++) { const ri = r - 1 + i; d[ri] = d[ri] || []; for (let j = 0; j < v[i].length; j++) d[ri][c - 1 + j] = v[i][j] === null || v[i][j] === undefined ? '' : v[i][j]; }
          for (let i = 0; i < d.length; i++) if (!d[i]) d[i] = [];
          simpan(); return api;
        },
        setValue(v) { return api.setValues([[v]]); },
        getValue() { return api.getValues()[0][0]; },
        setNumberFormat() { return api; }, setFontWeight() { return api; }
      };
      return api;
    }
    function Sheet(name) {
      const api = {
        getName: () => name,
        getRange(r, c, nr, nc) { return Range(name, r, c, nr || 1, nc || 1); },
        getLastRow() { const d = db.sheets[name]; let n = d.length; while (n > 0 && (!d[n - 1] || d[n - 1].every(x => x === '' || x === undefined))) n--; return n; },
        getLastColumn() { return db.sheets[name].reduce((m, r) => Math.max(m, (r || []).length), 0); },
        getMaxRows() { return Math.max(1000, db.sheets[name].length); },
        setFrozenRows() {}, appendRow(row) { db.sheets[name].push(row.slice()); simpan(); },
        deleteRow(r) { db.sheets[name].splice(r - 1, 1); simpan(); }
      };
      return api;
    }
    const ss = {
      getId: () => 'demo-sheet', getUrl: () => 'demo://spreadsheet',
      getSheetByName: n => (db.sheets[n] ? Sheet(n) : null),
      insertSheet(n) { db.sheets[n] = []; db.order.push(n); simpan(); return Sheet(n); },
      deleteSheet(s) { delete db.sheets[s.getName()]; db.order = db.order.filter(x => x !== s.getName()); simpan(); },
      getSheets: () => db.order.map(Sheet)
    };

    function Folder(id) {
      return {
        getId: () => id,
        createFolder(n) { const fid = 'fd_' + uuid().slice(0, 8); db.folders[fid] = n; simpan(); return Folder(fid); },
        createFile(blob) {
          const fid = 'f_' + uuid().replace(/-/g, '').slice(0, 16);
          const file = { mime: blob.getContentType(), nama: blob.getName(), ukuran: blob.getBytes().length };
          if (opsi.simpanBerkas) file.url = opsi.simpanBerkas(blob);
          db.files[fid] = file; simpan();
          return { getId: () => fid, setSharing() {}, getUrl: () => 'demo://file/' + fid };
        }
      };
    }
    function Blob(bytes, mime, name) {
      const u8 = typeof bytes === 'string' ? new TextEncoder().encode(bytes) : Uint8Array.from(bytes, x => x & 255);
      return { getBytes: () => signed(u8), getDataAsString: () => new TextDecoder().decode(u8), getContentType: () => mime, getName: () => name, _u8: u8 };
    }

    const g = {
      SpreadsheetApp: { getActiveSpreadsheet: () => (opsi.tanpaAktif && !db.dibuat ? null : ss), openById: () => ss, create: () => { db.dibuat = true; return ss; } },
      CacheService: {
        getScriptCache: () => ({
          get(k) { const x = cache[k]; if (!x) return null; if (x.e < Date.now()) { delete cache[k]; return null; } return x.v; },
          put(k, v, t) { cache[k] = { v: String(v), e: Date.now() + (t || 600) * 1000 }; },
          remove(k) { delete cache[k]; },
          removeAll(ks) { (ks || []).forEach(k => delete cache[k]); if (!ks || !ks.length) Object.keys(cache).forEach(k => delete cache[k]); }
        })
      },
      PropertiesService: {
        getScriptProperties: () => ({
          getProperty: k => (db.props[k] === undefined ? null : db.props[k]),
          setProperty(k, v) { db.props[k] = String(v); simpan(); },
          deleteProperty(k) { delete db.props[k]; simpan(); },
          getProperties: () => Object.assign({}, db.props)
        })
      },
      LockService: { getScriptLock: () => ({ tryLock: () => true, waitLock() {}, releaseLock() {}, hasLock: () => true }) },
      DriveApp: {
        getFolderById(id) { if (!db.folders[id]) throw new Error('Folder tidak ada'); return Folder(id); },
        createFolder(n) { const fid = 'fd_' + uuid().slice(0, 8); db.folders[fid] = n; simpan(); return Folder(fid); },
        Access: { ANYONE_WITH_LINK: 'ANYONE_WITH_LINK' }, Permission: { VIEW: 'VIEW' }
      },
      Utilities: {
        getUuid: uuid,
        computeHmacSha256Signature: (v, k) => signed(hmac(v, k)),
        base64Encode: v => b64enc(enc(v)),
        base64EncodeWebSafe: v => b64enc(enc(v)).replace(/\+/g, '-').replace(/\//g, '_'),
        base64Decode: s => signed(b64dec(s)),
        base64DecodeWebSafe: s => signed(b64dec(s)),
        newBlob: Blob,
        Charset: { UTF_8: 'UTF-8' },
        sleep() {}
      },
      ContentService: {
        createTextOutput(s) { const o = { _isi: s, setMimeType() { return o; }, getContent: () => s }; return o; },
        MimeType: { JSON: 'application/json' }
      },
      Logger: { log(x) { log.push(String(x)); if (opsi.tampilLog) opsi.tampilLog(String(x)); } },
      Session: { getEffectiveUser: () => ({ getEmail: () => 'demo@contoh.id' }) },
      _log: log, _cache: cache
    };
    return g;
  }

  const ekspor = { buatGas: buatGas, sha256: sha256, hmac: hmac, b64enc: b64enc, b64dec: b64dec };
  if (typeof module !== 'undefined' && module.exports) module.exports = ekspor;
  else root.GasShim = ekspor;
})(typeof globalThis !== 'undefined' ? globalThis : this);
