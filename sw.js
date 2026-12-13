/* My Coach ES Marigny - mise à jour du cache V3.1 */
const CACHE = 'esm-my-coach-v4.10';
const ROOT = new URL('./', self.location.href);
const INDEX = new URL('index.html', ROOT).href;
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const response = await fetch(INDEX, {cache: 'reload'});
    if (!response.ok) throw new Error('Application indisponible');
    await cache.put(INDEX, response);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await Promise.all((await caches.keys()).filter(key => ['esm-v1','esm-v2','esm-v3'].includes(key) || (key.startsWith('esm-my-coach-') && key !== CACHE)).map(key => caches.delete(key)));
    await self.clients.claim();
    const windows = await self.clients.matchAll({type:'window'});
    await Promise.allSettled(windows.filter(client => client.url.startsWith(ROOT.href)).map(client => client.navigate(client.url)));
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(ROOT.href)) return;
  if (request.mode !== 'navigate') return;
  event.respondWith((async () => {
    try {
      const response = await fetch(request, {cache:'no-store'});
      if (response.ok) {
        const cache = await caches.open(CACHE);
        await cache.put(INDEX, response.clone());
      }
      return response;
    } catch (error) {
      return (await caches.open(CACHE)).match(INDEX).then(response => response || Response.error());
    }
  })());
});
