// Lancar offline: ambil dari jaringan dulu (biar update langsung kepakai dan banner "versi baru" tetap jalan),
// salinan di cache cuma dipakai kalau offline. Cuma file Lancar sendiri; AI, font, dan server suara nggak disentuh.
const CACHE = 'lancar-v1';
const SHELL = ['./', 'index.html', 'style.css', 'content.js', 'core.js', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(fetch(req).then((res) => {
    // Cek versi app minta salinan lama (force-cache); jangan disimpan, biar isi cache nggak campur versi lama dan baru.
    if (res.ok && req.cache !== 'force-cache') { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req, { ignoreSearch: true })
    .then((hit) => hit || (req.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
