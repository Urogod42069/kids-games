// Keeps a full copy of the game on the device, so it opens with no internet.
// Change VERSION whenever any file changes. Devices then fetch the new copy in the background
// and start using it the next time the game is opened.
const VERSION = 'bumbleburg-2';
const FILES = ['./', 'index.html', 'style.css', 'manifest.webmanifest', 'js/art.js', 'js/sim.js', 'js/puzzles.js', 'js/lines.js', 'js/voice.js', 'js/sound.js', 'voice.mp3', 'js/view.js', 'js/game.js', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('bumbleburg-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true })).then(hit => hit || fetch(e.request)));
});
