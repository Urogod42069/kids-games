// Keeps this home page available offline. Each game has its own sw.js in its own folder.
// Change VERSION whenever the home page changes or a game is added.
const VERSION = 'home-3';
const FILES = ['./', 'index.html', 'home-180.png', 'home-192.png', 'bumbleburg/icons/icon-512.png', 'royal-ball/icons/icon-512.png', 'captains-call/icons/icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('home-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true })).then(hit => hit || fetch(e.request)));
});
