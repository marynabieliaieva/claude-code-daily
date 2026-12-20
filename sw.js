// Network-first: always try fresh files, fall back to cache when offline.
const C = 'ccdaily-v6';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'speech.js', 'lessons.js', 'lessons-2.js', 'lessons-adv-01.js', 'lessons-adv-02.js', 'lessons-adv-03.js', 'lessons-adv-04.js', 'lessons-adv-05.js', 'lessons-adv-06.js', 'lessons-adv-07.js', 'lessons-adv-08.js', 'lessons-adv-09.js','icon.svg', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'manifest.webmanifest'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => {
    const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)); return r;
  }).catch(() => caches.match(e.request)));
});
