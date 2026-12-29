// Service worker: network-first (versi terbaru jika online), cache sebagai cadangan offline.
var CACHE = 'mm-v4'; // samakan dengan APP_VERSION di js/app.js
var ASSETS = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css',
  'js/generators.js', 'js/lessons.js', 'js/daily.js', 'js/storage.js', 'js/rpg.js', 'js/app.js',
  'icons/icon-192.png', 'icons/icon-512.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    // cache:'reload' melewati cache HTTP agar tidak menyimpan versi lama.
    return c.addAll(ASSETS.map(function (u) { return new Request(u, { cache: 'reload' }); }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // Halaman (navigasi) diambil apa adanya: Chrome menolak Request navigasi yang diberi opsi tambahan,
  // sehingga dulu selalu jatuh ke salinan lama di cache. File lain: paksa cek ulang ke server.
  var net = e.request.mode === 'navigate' ? fetch(e.request) : fetch(e.request.url, { cache: 'no-cache' });
  e.respondWith(net.then(function (res) {
    if (res.ok) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
    }
    return res;
  }).catch(function () {
    return caches.match(e.request, { ignoreSearch: true }).then(function (hit) {
      return hit || caches.match('index.html');
    });
  }));
});
