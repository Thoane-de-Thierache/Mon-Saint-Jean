// SPDX-License-Identifier: GPL-3.0-only
const VERSION = 'mon-saint-jean-0.1.1';
const FILES = ['./','./index.html','./style.css','./src/app.mjs','./src/calculs.mjs','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(VERSION).then(cache => cache.addAll(FILES)));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith('mon-saint-jean-') && key !== VERSION) await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return;
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      return (await caches.match('./index.html')) || fetch(req);
    })());
  } else {
    event.respondWith((async () => (await caches.match(req)) || fetch(req))());
  }
});
