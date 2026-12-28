const cacheName = 'brawlino-074d6f3bd628cbfb'
const files = ['./','manifest.webmanifest','180.png','192.png','512.png']
self.addEventListener('install', e => e.waitUntil(caches.open(cacheName).then(c => c.addAll(files))))
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const key of await caches.keys()) {
    if (key.startsWith('brawlino-') && key !== cacheName) await caches.delete(key)
  }
  await self.clients.claim()
})()))
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET' || !url.href.startsWith(self.registration.scope)) return
  const path = url.pathname.slice(new URL(self.registration.scope).pathname.length)
  const key = !path || path === 'index.html' ? './' : path
  if (files.includes(key)) e.respondWith(caches.open(cacheName).then(async c => await c.match(key) || fetch(e.request)))
})
