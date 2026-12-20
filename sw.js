// Network-first: always try fresh files, fall back to cache when offline.
const C = 'ccdaily-v10';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'speech.js', 'lessons.js', 'lessons-2.js', 'lessons-adv-01.js', 'lessons-adv-02.js', 'lessons-adv-03.js', 'lessons-adv-04.js', 'lessons-adv-05.js', 'lessons-adv-06.js', 'lessons-adv-07.js', 'lessons-adv-08.js', 'lessons-adv-09.js', 'lessons-adv-10.js', 'lessons-adv-11.js', 'lessons-adv-12.js', 'lessons-adv-13.js', 'lessons-adv-14.js', 'lessons-adv-15.js', 'lessons-adv-16.js', 'lessons-adv-17.js', 'lessons-adv-18.js', 'lessons-adv-19.js', 'lessons-adv-20.js', 'lessons-adv-21.js', 'lessons-adv-22.js', 'lessons-adv-23.js', 'lessons-adv-24.js', 'lessons-adv-25.js', 'lessons-adv-26.js', 'lessons-adv-27.js', 'lessons-adv-28.js', 'lessons-adv-29.js', 'lessons-adv-30.js', 'lessons-adv-31.js', 'lessons-adv-32.js', 'lessons-adv-33.js', 'lessons-adv-34.js', 'lessons-adv-35.js', 'lessons-adv-36.js', 'lessons-adv-37.js', 'lessons-adv-38.js', 'lessons-adv-39.js', 'lessons-adv-40.js', 'lessons-adv-41.js', 'lessons-adv-42.js', 'lessons-adv-43.js', 'lessons-adv-44.js', 'lessons-adv-45.js', 'lessons-adv-46.js', 'lessons-adv-47.js', 'lessons-adv-48.js', 'lessons-adv-49.js', 'lessons-adv-50.js', 'lessons-adv-51.js', 'lessons-adv-52.js', 'lessons-adv-53.js', 'lessons-adv-54.js', 'lessons-adv-55.js', 'lessons-adv-56.js', 'lessons-adv-57.js', 'lessons-adv-58.js', 'lessons-adv-59.js', 'lessons-adv-60.js', 'lessons-adv-61.js', 'icon.svg', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'manifest.webmanifest'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => {
    const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)); return r;
  }).catch(() => caches.match(e.request)));
});
