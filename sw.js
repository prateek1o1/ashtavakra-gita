const CACHE = 'ashtavakra-v1';
const STATIC = [
  '/', '/index.html', '/chapter.html', '/shloka.html',
  '/bookmarks.html', '/progress.html',
  '/css/style.css',
  '/js/main.js', '/js/storage.js', '/js/search.js',
];
const CHAPTERS = 20;
const DATA = Array.from({length: CHAPTERS}, (_, i) => `/data/chapter${i + 1}.json`);

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll([...STATIC, ...DATA])).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then(cached => cached || fetch(e.request).then(res => {
      if (res.ok) caches.open(CACHE).then(c => c.put(e.request, res.clone()));
      return res;
    }))
  );
});
