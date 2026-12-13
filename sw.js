// Keep StudyTime available offline at its deployed path.
const CACHE = 'studytime-v2';
const APP_SHELL = new URL('index.html', self.registration.scope).href;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.add(APP_SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k.startsWith('studytime-') && k !== CACHE).map(k => caches.delete(k)))
  ).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  const page = url.origin + url.pathname;
  if (e.request.mode !== 'navigate' || e.request.method !== 'GET' ||
      (page !== self.registration.scope && page !== APP_SHELL)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(e.request);
      if (response.ok) await cache.put(APP_SHELL, response.clone()).catch(() => {});
      return response;
    } catch {
      return (await cache.match(APP_SHELL)) || Response.error();
    }
  })());
});
