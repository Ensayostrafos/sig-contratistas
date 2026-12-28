// SIG Contratistas: guarda la app en el teléfono para abrirla sin señal.
// Cada versión publicada tiene su propio caché. La versión nueva se instala en segundo plano
// y ESPERA: la app muestra "Hay una actualización disponible" y se activa recién cuando el usuario toca "Actualizar".
// Las teselas del mapa NO pasan por acá (se guardan en IndexedDB desde la app y sobreviven a las actualizaciones).
const VERSION = '2026.12.28-9ada06';
const CACHE = 'sigc-' + VERSION;
const ARCHIVOS = ['./', 'index.html', 'pc.html', 'manifest.webmanifest', 'icono-180.png', 'icono-192.png', 'icono-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS.map(a => new Request(a, { cache: 'reload' })))));
});
self.addEventListener('message', e => { if (e.data === 'ACTUALIZAR') self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('sigc-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;     // mapas externos: no se tocan
  if (u.pathname.endsWith('/version.json')) return;                            // novedades: siempre de la red
  // la versión instalada sale del caché (abre al instante y sin señal); no se mezcla con la nueva
  e.respondWith(caches.open(CACHE).then(async c =>
    (await c.match(e.request, { ignoreSearch: true })) ||
    (e.request.mode === 'navigate' ? await c.match('index.html') : null) ||
    fetch(e.request).catch(() => new Response('Sin conexión', { status: 503 }))));
});
