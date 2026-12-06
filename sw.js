// GitHub Pages용 오프라인 캐시
const CACHE = 'haru1-v2';
const BASE = '/haru-growth/';
const ASSETS = [BASE, BASE + 'index.html', BASE + 'manifest.json',
  BASE + 'icons/icon-192.png', BASE + 'icons/icon-512.png', BASE + 'icons/icon-maskable-512.png', BASE + 'icons/apple-touch-icon.png',
  BASE + 'Onycs - Shine.mp3', BASE + 'Scott Buckley - A Kind Of Hope.mp3', BASE + 'Jonny Easton - Purpose.mp3'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  if(e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async cache => {
    const hit = await cache.match(e.request, {ignoreSearch:true});
    const net = fetch(e.request).then(res => { if(res.ok) cache.put(e.request, res.clone()); return res; }).catch(() => null);
    return hit || (await net) || cache.match(BASE + 'index.html');
  }));
});
