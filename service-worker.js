const CACHE_VERSION = 'kuzuboshi-atelier-v1';
const APP_SHELL = [
  './',
  './index.html',
  './style.css?v=37',
  './data.js?v=12',
  './ui.js?v=40',
  './game.js?v=21',
  './pwa.js?v=1',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.svg',
  './icons/apple-touch-icon.png',
  './kuzuboshi/kuzuboshi_idle.png',
  './kuzuboshi/kuzuboshi_blink01.png',
  './kuzuboshi/kuzuboshi_blink02.png',
  './kuzuboshi/kuzuboshi_o.png',
  './kuzuboshi/kuzuboshi_sweat01.png',
  './kuzuboshi/kuzuboshi_sweat02.png',
  './kuzuboshi/kuzuboshi_sweat03.png',
  './kuzuboshi/kuzuboshi_talk.png',
  './kuzuboshi/kuzuboshi_talk_blink01.png',
  './kuzuboshi/kuzuboshi_talk_blink02.png',
  './kuzuboshi/kuzuboshi_wide.png',
  './SE/click.mp3',
  './SE/renkinon.mp3',
  './SE/result.mp3',
  './atelierBGM_2.mp3'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_VERSION);
    await cache.addAll(APP_SHELL);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('kuzuboshi-atelier-') && key !== CACHE_VERSION).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const fresh = await fetch(request);
        const cache = await caches.open(CACHE_VERSION);
        cache.put('./index.html', fresh.clone());
        return fresh;
      } catch {
        return (await caches.match(request)) || (await caches.match('./index.html')) || Response.error();
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cached = await caches.match(request);
    if (cached) return cached;
    try {
      const fresh = await fetch(request);
      if (fresh.ok) {
        const cache = await caches.open(CACHE_VERSION);
        cache.put(request, fresh.clone());
      }
      return fresh;
    } catch {
      return Response.error();
    }
  })());
});
