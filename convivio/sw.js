/* El Convivio: guarda la página en el teléfono para que abra al instante.
   Solo la página (el programa); los poemas y comentarios siempre se piden a la base.
   Al abrir se muestra la guardada y, en paralelo, se baja la del sitio: si cambió, se guarda
   y la página ofrece «Actualizar». Sin conexión, abre igual la guardada. */
const CACHE = 'convivio-pagina-1';
const PAGINA = '/convivio/';
let pendiente = false; // se mostró la guardada y llegó una distinta: la página lo pregunta al abrir

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || r.mode !== 'navigate') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin || !u.pathname.startsWith('/convivio') || /\.[a-z0-9]+$/i.test(u.pathname)) return;
  // La vuelta del inicio de sesión por enlace lleva un código de un solo uso: siempre del sitio.
  if (u.searchParams.has('code') || u.hash.includes('access_token')) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const guardada = await c.match(PAGINA);
    const viejaP = guardada ? guardada.clone().text() : Promise.resolve(null); // antes de entregarla
    const red = fetch(r).then(async (res) => {
      if (res.ok && (res.headers.get('content-type') || '').includes('text/html')) {
        const nueva = await res.clone().text();
        const vieja = await viejaP;
        if (nueva !== vieja) {
          await c.put(PAGINA, new Response(nueva, { headers: { 'content-type': 'text/html; charset=utf-8' } }));
          if (vieja) { pendiente = true; (await self.clients.matchAll({ type: 'window' })).forEach((w) => w.postMessage('convivio-version-nueva')); }
        }
      }
      return res;
    });
    if (guardada) { e.waitUntil(red.catch(() => {})); return guardada; }
    return red;
  })());
});

self.addEventListener('message', (e) => {
  if (e.data === 'convivio-consulta' && pendiente && e.source) { pendiente = false; e.source.postMessage('convivio-version-nueva'); }
});
