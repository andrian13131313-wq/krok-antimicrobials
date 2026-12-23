/* Service worker застосунку «Цифрова Фармакологія ВМІ. Марченко»:
   зберігає головну сторінку для швидкого запуску; тести, підручники й тренажери — завжди з мережі */
var C = 'lbfmk-hub-v3',
    B = '/krok-antimicrobials/',
    SHELL = [B + 'app.html', B + 'tests.json', B + 'manifest.webmanifest',
             B + 'icon-192.png', B + 'icon-512.png', B + 'apple-touch-icon.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(C).then(function (c) { return c.addAll(SHELL); })
    .then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (k) {
    return Promise.all(k.filter(function (x) { return x !== C; })
      .map(function (x) { return caches.delete(x); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (SHELL.indexOf(u.pathname) < 0) return;
  e.respondWith(fetch(e.request).then(function (r) {
    var cp = r.clone(); caches.open(C).then(function (c) { c.put(e.request, cp); }); return r;
  }).catch(function () { return caches.match(e.request, {ignoreSearch: true}); }));
});
