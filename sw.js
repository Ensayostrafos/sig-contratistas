// SIG Contratistas: guarda la app en el teléfono para abrirla sin señal.
// Las teselas del mapa NO pasan por acá (se guardan en IndexedDB desde la app).
const VERSION = 'e4e3dd38fc';
const CACHE = 'sigc-' + VERSION;
const ARCHIVOS = ['./', 'index.html', 'pc.html', 'manifest.webmanifest', 'icono-180.png', 'icono-192.png', 'icono-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('sigc-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;   // mapas externos: no se tocan
  // primero lo guardado (abre al instante y sin señal); en segundo plano busca una versión nueva
  e.respondWith(caches.open(CACHE).then(async c => {
    const guardado = await c.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' ? await c.match('index.html') : null);
    const red = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => null);
    return guardado || (await red) || new Response('Sin conexión', { status: 503 });
  }));
});
