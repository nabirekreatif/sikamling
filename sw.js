/* Service worker SiKamling: utamakan jaringan (selalu versi terbaru), cadangan cache saat offline.
   Hanya berkas aplikasi di situs sendiri yang disimpan; data dari Google Apps Script tidak disentuh. */
const VERSI = new URL(self.location).searchParams.get('v') || '1';
const NAMA = 'sikamling-' + VERSI;
const INTI = ['./', 'index.html', 'css/app.css', 'js/config.js', 'js/icons.js', 'js/core.js', 'js/pages.js', 'js/admin.js', 'assets/icon.svg', 'assets/icon-192.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(NAMA).then((c) => c.addAll(INTI)).catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n !== NAMA).map((n) => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' }).then((res) => {
      if (res.ok) { const salin = res.clone(); caches.open(NAMA).then((c) => c.put(e.request, salin)); }
      return res;
    }).catch(() => caches.match(e.request).then((r) => r || caches.match('index.html')))
  );
});
