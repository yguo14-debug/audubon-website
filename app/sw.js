/* Audubon Bird Guide — service worker.
   Bump VERSION whenever app files change: old caches are deleted on activate. */
const VERSION = 'bg-v16';
const SHELL = `${VERSION}-shell`, RUNTIME = `${VERSION}-runtime`, IMAGES = `${VERSION}-img`;
const CORE = [
  './', './index.html', './manifest.webmanifest',
  './app.css', './app.js', './views.js', './move.js', './qa.js', './shot.js', './nobreak.js',
  '../net-track.js', '../assets/logo.svg', '../assets/profile.webp', '../assets/young-birder.webp', '../assets/climate-ice-river.webp',
  './icons/icon-180.png', './fonts/haas-display-45-light.ttf', './fonts/haas-display-55-roman.ttf', './fonts/haas-display-75-bold.ttf', './fonts/haas-text-55-roman.otf', './fonts/haas-text-56-italic.otf', './fonts/haas-text-75-bold.otf', './fonts/akkurat-mono.otf', './fonts/inter-medium.ttf', './icons/icon-192.png', './icons/icon-512.png'
];
const MAX_IMAGES = 120;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(SHELL).then(c => Promise.all(CORE.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {})))));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => !k.startsWith(VERSION)).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

async function trim(name, max) {
  const c = await caches.open(name), keys = await c.keys();
  for (let i = 0; i < keys.length - max; i++) await c.delete(keys[i]);
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  // Videos: Safari needs real byte-range responses, so leave them to the network.
  if (req.headers.has('range') || req.destination === 'video' || req.destination === 'audio' || /\.(mp4|mov|m4a|mp3)(\?|$)/.test(req.url)) return;
  const url = new URL(req.url);

  // Pages: network first (new versions show up), cache as fallback offline.
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(r => { const copy = r.clone(); caches.open(SHELL).then(c => c.put('./index.html', copy)); return r; })
      .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('./index.html'))));
    return;
  }

  // Remote bird photos (media.audubon.org etc.): cache first, capped.
  if (url.origin !== location.origin) {
    if (req.destination !== 'image') return;
    e.respondWith(caches.open(IMAGES).then(async c => {
      const hit = await c.match(req); if (hit) return hit;
      const r = await fetch(req); c.put(req, r.clone()); trim(IMAGES, MAX_IMAGES); return r;
    }).catch(() => fetch(req)));
    return;
  }

  // Same-origin css/js/images: serve cached at once, refresh in the background.
  e.respondWith(caches.open(RUNTIME).then(async c => {
    const hit = await c.match(req) || await caches.match(req);
    const net = fetch(req).then(r => { if (r.ok) c.put(req, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
