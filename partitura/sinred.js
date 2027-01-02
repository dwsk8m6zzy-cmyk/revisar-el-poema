/**
 * Partitura sin conexión, solo en el sitio. Mientras hay internet todo llega de la red, así que nadie se queda con una versión vieja.
 * Un rato después de abrir se guarda una copia entera en el aparato; si al volver la red no responde, la página sale de esa copia.
 * La copia se guarda entera y se usa entera: nunca se mezclan archivos de dos versiones. Los poemas no pasan por acá.
 */
const BASE = new URL('./', self.location).href, DE = 'partitura-sinred-', LISTA = `${BASE}copia-completa`, ESPERA = 6000;
const ARCHIVOS = ['./', 'estilo.css', 'fuentes/lmroman17-regular.ttf', 'fuentes/lmroman17-latin.woff2', 'fuentes/outfit-latin-400-normal.woff2', 'fuentes/outfit-latin-500-normal.woff2',
  'antes.js', 'app.js', 'avances.js', 'borrador.js', 'busca.js', 'cadena.js', 'efectos.js', 'quien.js', 'recorrido.js', 'carriles.js', 'par.js', 'enpar.js', 'capas.js', 'costumbres.js', 'comparar.js', 'copia.js', 'dedo.js', 'dialogo.js', 'emociones.js', 'en.js',
  'entero.js', 'enunciado.js', 'escala.js', 'figuras.js', 'forma.js', 'funciones.js', 'glosas.js', 'grafo.js', 'guiada.js', 'gramatica.js', 'hojamapa.js', 'hojas.js', 'hojear.js', 'idioma.js',
  'implicito.js', 'informe.js', 'ingles.js', 'lamina.js', 'lectura.js', 'letras.js', 'mapa.js', 'mesa.js', 'modos.js', 'motor.js', 'notar.js', 'notas.js', 'operaciones.js',
  'pdf.js', 'perfil.js', 'planos.js', 'probar.js', 'puente.js', 'remendar.js', 'renglones.js', 'signos.js', 'subraya.js', 'tono.js', 'trama.js', 'unidades.js', 'varias.js',
  'voces-en.js', 'voz.js'
];
const deCopia = new Set(); // las pestañas que se abrieron sin conexión: todo lo suyo sale de la copia
const sinCola = (u) => u.split(/[?#]/)[0], esPagina = (u) => [BASE, `${BASE}index.html`].includes(sinCola(u));

/** La última copia que se terminó de guardar, si hay. */
async function copia() {
  for (const k of (await caches.keys()).filter((q) => q.startsWith(DE)).sort().reverse()) { const c = await caches.open(k); if (await c.match(LISTA)) return Object.assign(c, { clave: k }); }
  return null;
}
const enCopia = async (u, c) => (c ||= await copia()) && c.match(esPagina(u) ? BASE : sinCola(u), { ignoreVary: true });

/** Trae todo de nuevo y lo guarda aparte; recién cuando está completo reemplaza a la copia anterior. */
async function guardar(vistos = []) {
  const todo = [...new Set([...ARCHIVOS.map((a) => BASE + a.replace('./', '')), ...vistos.map(sinCola).filter((u) => u.startsWith(BASE) && !esPagina(u) && !u.endsWith('/sinred.js'))])], era = await copia();
  const rs = await Promise.all(todo.map((u) => fetch(u, { cache: 'no-cache' }))); if (rs.some((r) => !r.ok)) return;
  const sello = (r) => r.headers.get('etag') || r.headers.get('last-modified');
  if (era) { const q = await Promise.all(todo.map((u) => enCopia(u, era))); if (q.every((x, i) => x && sello(x) && sello(x) === sello(rs[i]))) return; } // no cambió nada
  const k = DE + String(Date.now()).padStart(15, '0'), c = await caches.open(k);
  try { await Promise.all(todo.map((u, i) => c.put(u, rs[i]))); await c.put(LISTA, new Response('sí')); } catch { await caches.delete(k); return; } // sin lugar: queda la anterior
  for (const q of await caches.keys()) if (q.startsWith(DE) && q !== k) await caches.delete(q);
}

/** Abrir la página: la red primero; si no contesta a tiempo o está caída, la copia. */
async function abrir(e) {
  const c = await copia(), pide = fetch(e.request); if (!c || !esPagina(e.request.url)) return pide;
  const r = await Promise.race([pide, new Promise((s) => setTimeout(s, ESPERA))]).catch(() => null); if (r && r.status < 500) return r;
  pide.catch(() => {}); if (e.resultingClientId) deCopia.add(e.resultingClientId); return (await enCopia(e.request.url, c)) || pide;
}
async function traer(e) {
  if (deCopia.has(e.clientId)) { const r = await enCopia(e.request.url); if (r) return r; }
  try { return await fetch(e.request); } catch (err) { const r = await enCopia(e.request.url); if (r) return r; throw err; }
}

let haciendo = null;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('message', (e) => { if (e.data?.guardar) e.waitUntil(haciendo ||= guardar(e.data.guardar).catch(() => {}).finally(() => { haciendo = null; })); });
self.addEventListener('fetch', (e) => { const r = e.request; if (r.method === 'GET' && r.url.startsWith(BASE)) e.respondWith(r.mode === 'navigate' ? abrir(e) : traer(e)); });
