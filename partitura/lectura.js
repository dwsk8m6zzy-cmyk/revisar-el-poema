// Leer: el poema vertical para la voz. Tres momentos en la misma pantalla.
//   Mapa      cómo se lo quiere decir: volumen, velocidad, énfasis, pausas y tono se dibujan sobre el poema (mapa.js), se ponen con un signo del
//             glosario, que está siempre a la vista, o se eligen al tocar. El poema se ve verso sobre verso o acostado, todo en una línea:
//             ahí el tono, el volumen y la velocidad tienen cada uno su franja y se dibujan de corrido, como una cordillera.
//   Leo       el poema solo. Tocar una palabra deja una marca; deslizarla hacia arriba pide más, hacia abajo pide menos. Se puede grabar.
//   Decido    la grabación verso por verso, lo que hizo la voz, y al lado de cada marca las capas con su control.
// Nada cambia en el poema hasta que se decide. El análisis de la voz está en voz.js; el poema llega por el puente A.
import { $t, LENGUA } from './idioma.js';
import { vacio, hayMapa, reconocer, poner, parecidas, unida, unidas, desunir, queCubre, altura, zona, enOrden, desdeSignos, pideVerso } from './mapa.js';
import { HZ, envolvente, ubicar, medir, contrastes, signo, aWav } from './voz.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`), junto = (w) => (w.pre || '') + w.t + (w.post || ''), id = () => Math.random().toString(36).slice(2, 9);
const seg = (x) => $t`${x.toLocaleString(LENGUA, { maximumFractionDigits: 1, minimumFractionDigits: 1 })} s`, reloj = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const ICONO = { va: '<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg>', para: '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>', x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>', menos: '<svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg>', mas: '<svg viewBox="0 0 24 24"><path d="M5 12h14M12 5v14"/></svg>', lapiz: '<svg viewBox="0 0 24 24"><path d="M4 20l1-5L16 4l4 4L9 19zM13.5 6.5l4 4"/></svg>', mover: '<svg viewBox="0 0 24 24"><path d="M3 12h18M6.5 8L3 12l3.5 4M17.5 8L21 12l-3.5 4"/></svg>', goma: '<svg viewBox="0 0 24 24"><path d="M5 15L14 5l6 6-9 9H8zM9 10l6 6"/></svg>', dibuja: '<svg viewBox="0 0 24 24"><path d="M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2M12 18v.1"/></svg>', signos: '<svg viewBox="0 0 24 24"><path d="M5 17v.1M10 16c1 1 0 3-1 4M15 17v.1M19 5v8M19 17v.1"/></svg>', todo: '<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>', atras: '<svg viewBox="0 0 24 24"><path d="M9 7L4 12l5 5M4 12h10a5 5 0 0 1 0 10h-2"/></svg>' };

/** Lo que se puede escuchar en una lectura: nombre, qué piden los dos sentidos del gesto, y las capas que después quedan a mano. */
const LENTES = {
  tension: { n: $t('Tensión'), mas: $t('más tensión'), menos: $t('menos tensión'), cs: ['tension', 'busco', 'val'] },
  intensidad: { n: $t('Intensidad'), mas: $t('más intensidad'), menos: $t('menos intensidad'), cs: ['busco', 'oigo', 'tension'] },
  relevancia: { n: $t('Relevancia'), mas: $t('más relevancia'), menos: $t('menos relevancia'), cs: ['imp', 'busco', 'tension'] },
  animo: { n: $t('Ánimo'), mas: $t('un ánimo más luminoso'), menos: $t('un ánimo más oscuro'), cs: ['val', 'tension', 'busco'] },
};
const CAPAS = { tension: { n: $t('Tensión del verso'), polar: true }, busco: { n: $t('Intensidad que busco') }, oigo: { n: $t('Intensidad que oigo') }, imp: { n: $t('Relevancia') }, val: { n: $t('Ánimo'), polar: true } };

// ---------- los signos del mapa: dónde se dibujan y cómo se ven ----------

const VOL = ['', $t('bajo'), $t('medio'), $t('alto')], ALT = ['', $t('grave'), $t('medio'), $t('agudo')], TONOS = { sube: $t('la voz sube'), baja: $t('la voz baja'), queda: $t('la voz queda en el aire') };
const PARTES = {
  f: { n: $t('Volumen'), d: $t('Arriba del verso. Una línea alta pide más volumen; una baja, menos. Puede subir y bajar las veces que quieras en un solo trazo, como una cordillera.') },
  h: { n: $t('Tono'), d: $t('Qué tan grave o aguda va la voz. En la vista horizontal tiene su franja, encima del volumen, y se dibuja igual: de corrido.') },
  r: { n: $t('Velocidad'), d: $t('Sobre las palabras; en la vista horizontal, debajo. En ondas, más lento; derecha, más rápido. Si en un mismo trazo pasa de ondas a recta, o al revés, la velocidad cambia de a poco.') },
  e: { n: $t('Énfasis'), d: $t('Subrayá la palabra que más pesa, o rodeala. Una o dos por verso: si todo pesa, nada pesa.') },
  p: { n: $t('Pausa y unión'), d: $t('Una barra vertical entre dos palabras o al final: pausa breve. Otra barra encima: pausa larga. Una más: vuelve a breve.') },
  t: { n: $t('Cadencia'), d: $t('Cómo termina la voz en una palabra. Cruzala con una línea inclinada: hacia arriba, sube, como en una pregunta; hacia abajo, baja y cierra. Con una línea recta, queda en el aire. El signo aparece al lado, sin tapar la palabra.') },
  u: { n: $t('Unir'), d: $t('Una curva por debajo, de una palabra a otra: se leen de una vez, sin separarlas. Puede ser dentro de un verso, o del final de uno al comienzo del próximo.') },
};
const VEL = { lenta: $t('más lento'), rapida: $t('más rápido'), acelera: $t('de lento a rápido'), frena: $t('de rápido a lento') };
/** El glosario: todos los signos, por familia. Cada uno es también una herramienta: se toca y después se desliza por las palabras. */
const GLOSARIO = [
  ['f', [['1,1', $t('Bajo')], ['2,2', $t('Medio')], ['3,3', $t('Alto')], ['1,3', $t('Crece')], ['3,1', $t('Decrece')]]],
  ['h', [['1,1', $t('Grave')], ['2,2', $t('Medio')], ['3,3', $t('Agudo')], ['1,3', $t('Sube')], ['3,1', $t('Baja')]]],
  ['r', [['lenta', $t('Más lento')], ['rapida', $t('Más rápido')]]],
  ['p', [['1', $t('Breve')], ['2', $t('Larga')]]], ['u', [['1', $t('Unir')]]],
  ['e', [['1', $t('Énfasis')]]],
  ['t', [['sube', $t('Sube')], ['baja', $t('Baja')], ['queda', $t('Queda en el aire')]]],
];
const LINEA = (k) => k === 'f' || k === 'h', valorDe = (k, v) => (LINEA(k) ? v.split(',').map(Number) : k === 'p' ? +v : v);
/** Con qué signos del glosario se lee una marca de volumen o de tono. */
const formas = (q) => { if (q.c) return ['1,3', '3,1']; const [x, y] = [Math.round(q.x), Math.round(q.y)]; return [q.x === q.y ? `${x},${x}` : q.x < q.y ? '1,3' : '3,1']; };
/** Una curva que pasa por todos los puntos sin inventar cumbres entre ellos (cúbica monótona). ps: [[lugar, valor]]. */
function suave(ps) {
  const z = ps.filter((p, i) => !i || p[0] - ps[i - 1][0] > 1e-6), n = z.length; if (n < 2) return () => z[0]?.[1] ?? 1; const d = z.slice(1).map((p, i) => (p[1] - z[i][1]) / (p[0] - z[i][0]));
  const m = z.map((_, i) => (!i ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]))); if (n > 2) { m[0] *= 0.6; m[n - 1] *= 0.6; }
  return (x) => { let i = z.findIndex((p) => p[0] >= x); if (i < 0) i = n - 1; i = Math.max(1, i); const [a, y] = z[i - 1], [b, w] = z[i], h = b - a, t = Math.max(0, Math.min(1, (x - a) / h)), u = t * t, c = u * t; return (2 * c - 3 * u + 1) * y + (c - 2 * u + t) * h * m[i - 1] + (3 * u - 2 * c) * w + (c - u) * h * m[i]; };
}
/** Cada signo, en una unidad de letra (em) con origen a la izquierda, en la línea media de la palabra. */
/** La cadencia se dibuja atravesando la palabra, pero su signo va después, sin tocarla. */
const curva = { sube: 'M0 .3C.45 .3 .8 .1 1 -.45M.72 -.3L1 -.45 1.1 -.14', baja: 'M0 -.3C.45 -.3 .8 -.1 1 .45M.72 .3L1 .45 1.1 .14', queda: 'M0 0H1.1' };
const cuna = (x0, x1, y0, y1, a, b) => { const g = [0, 0.05, 0.11, 0.19]; const h = (z) => g[Math.floor(z)] + (g[Math.ceil(z)] - g[Math.floor(z)]) * (z % 1); return `M${x0} ${y0 - h(a) / 2}L${x1} ${y1 - h(b) / 2}V${y1 + h(b) / 2}L${x0} ${y0 + h(a) / 2}Z`; };
/** La velocidad es una sola línea: cuanto más ondea, más lento. De i a j: qué parte del recorrido entero es, si pasa por varios renglones. */
const ONDEA = { lenta: () => 1, rapida: () => 0, acelera: (t) => Math.max(0, 1 - 1.5 * t), frena: (t) => Math.max(0, 1.5 * t - 0.5) };
function rapidez(k, x0, x1, y, i = 0, j = 1, paso = 0.42) {
  const n = Math.max(2, Math.round((x1 - x0) / paso)), d = (x1 - x0) / n; let c = `M${x0} ${y}`, a = 0;
  for (let m = 0; m < n; m++) { a = ONDEA[k](i + ((j - i) * (m + 0.5)) / n); c += a > 0.06 ? `q${d / 2} ${(m % 2 ? 0.28 : -0.28) * a} ${d} 0` : `h${d}`; }
  return c + (a <= 0.06 && j === 1 ? `M${x1 - 0.42} ${y - 0.14}l.17 .14-.17 .14M${x1 - 0.2} ${y - 0.14}l.2 .14-.2 .14` : '');
}
/** El dibujo chico de un botón. */
const chico = (k, v) => `<svg class="sg" viewBox="-.2 -.75 2.2 1.5">${k === 'h' ? `<path d="M0 ${0.8 - v[0] * 0.4}L1.8 ${0.8 - v[1] * 0.4}"/><path class="pt" d="M0 ${0.8 - v[0] * 0.4}h0M1.8 ${0.8 - v[1] * 0.4}h0"/>` : k === 'f' ? `<path class="ll" d="${cuna(0, 1.8, 0.7 - v[0] * 0.35, 0.7 - v[1] * 0.35, v[0], v[1])}"/>` : k === 'r' ? `<path d="${rapidez(v, 0, 1.8, 0, 0, 1, 0.36)}"/>` : k === 'e' ? '<path d="M.1 .1H1.7" style="stroke-width:.16"/>' : k === 'p' ? `<path d="${v === 2 ? 'M.75 -.5V.5M1.05 -.5V.5' : 'M.9 -.5V.5'}"/>`  : k === 't' ? `<path transform="translate(.35 0)" d="${curva[v]}"/>` : '<path d="M0 -.35H.65M1.15 -.35H1.8" style="opacity:.45"/><path d="M.3 -.08C.5 .5 1.3 .5 1.5 -.08"/>'}</svg>`;

// ---------- las grabaciones quedan en este dispositivo ----------

const enMemoria = new Map();
const base = () => new Promise((si, no) => { const r = indexedDB.open('partitura', 1); r.onupgradeneeded = () => r.result.createObjectStore('lecturas'); r.onsuccess = () => si(r.result); r.onerror = () => no(r.error); });
async function pedir(modo, f) { const b = await base(); try { return await new Promise((si, no) => { const t = b.transaction('lecturas', modo), r = f(t.objectStore('lecturas')); t.oncomplete = () => si(r.result); t.onerror = t.onabort = () => no(t.error); }); } finally { b.close(); } }
/** true si quedó guardada; si el navegador no lo permite, dura hasta cerrar la página. */
async function guardarAudio(k, x) { try { await pedir('readwrite', (s) => s.put(x, k)); return true; } catch { enMemoria.set(k, x); return false; } }
async function traerAudio(k) { try { return (await pedir('readonly', (s) => s.get(k))) || enMemoria.get(k); } catch { return enMemoria.get(k); } }
async function borrarAudio(k) { enMemoria.delete(k); try { await pedir('readwrite', (s) => s.delete(k)); } catch { /* no estaba */ } }

export function crearLectura(caja, A) {
  let vista = '', capa = 'tension', marcas = [], grab = null, gesto = null; // Leo
  let L = null, audio = null, onda = null, med = null, con = [], sel = null, todas = false, url = null, cuadro = 0; // Decido
  const $ = (q) => caja.querySelector(q), abierta = () => !caja.hidden, versos = (l) => l.versos.filter((v) => !v.corte), nMarcas = (n) => (n === 1 ? $t('una marca') : $t`${n} marcas`);
  const recordar = () => A.recordar(abierta() ? { capa, marcas: vista === 'leo' ? marcas : [], vista, L: L?.id } : null);

  // ---------- lo que comparten Mapa y Leo ----------

  const mapa = () => { const m = A.mapa() || vacio(); m.h ||= []; m.u ||= []; return m; };
  /** Los rótulos de las franjas: [franja, altura, texto]. */
  const ROTULOS = [['h', 3, ALT[3]], ['h', 2, PARTES.h.n], ['h', 1, ALT[1]], ['f', 3, VOL[3]], ['f', 2, PARTES.f.n], ['f', 1, VOL[1]], ['r', 1, PARTES.r.n]];
  function hojaDe(p, fila) { let n = 0; return `<div class="hojal ${fila ? 'fila' : ''}">${fila ? `<div class="alturas" aria-hidden="true">${ROTULOS.map(([k, n, t]) => `<span class="a-${k} ${n === 2 || k === 'r' ? 'pral' : ''}">${t}</span>`).join('')}</div>` : ''}<h2>${esc(p.titulo)}</h2>${p.versos.map((v, i) => (v.corte ? '<div class="blanco"></div>' : `<p data-i="${i}" data-n="${++n}" style="--sang:${(v.sang || 0) * 0.33}em">${v.ws.map((w) => `<button class="lp" data-w="${w.id}">${esc(junto(w))}</button>`).join(' ')}</p>`)).join('')}${p.autor ? `<div class="autor">${esc(p.autor)}</div>` : ''}<svg class="signos" aria-hidden="true"></svg></div>`; }
  const pasos = () => `<div class="lentes pasosl" role="group" aria-label="${$t('Momentos de la lectura')}"><button data-l="irmapa" aria-pressed="${vista === 'mapa'}">${$t('Mi mapa')}</button><button data-l="irleo" aria-pressed="${vista === 'leo'}">${$t('Leer y grabar')}</button></div>`;
  const cerrar = () => `<button data-l="salir" class="cruz" aria-label="${$t('Cerrar')}" title="${$t('Cerrar')}">${ICONO.x}</button>`;
  /** Los renglones como se ven: un verso largo puede ocupar varios. Medidos sin contar lo que una palabra se corre. */
  function renglones(p = A.poema()) {
    const em = parseFloat(getComputedStyle($('.hojal')).fontSize), out = [], h = $('.hojal').classList.contains('conh');
    if ($('.hojal.fila')) { // acostado: un renglón solo, con todos los versos
      const ws = [...caja.querySelectorAll('.hojal p')].flatMap((e) => { const v = p.versos[e.dataset.i], bs = [...e.querySelectorAll('.lp')]; return bs.map((b, k) => ({ w: b.dataset.w, v: v.id, fin: k === bs.length - 1, x0: b.offsetLeft, x1: b.offsetLeft + b.offsetWidth })); }), b = $('.hojal .lp');
      return b ? [{ v: null, em, b0: b.offsetTop, b1: b.offsetTop + b.offsetHeight, y0: b.offsetTop - em * 5.1, y1: b.offsetTop + b.offsetHeight + em * 1.2, fin: false, fila: true, ws }] : [];
    }
    for (const e of caja.querySelectorAll('.hojal p')) {
      const v = p.versos[e.dataset.i], ws = [...e.querySelectorAll('.lp')], de = out.length;
      for (const b of ws) { const y = b.offsetTop, q = out.length > de && out.at(-1); if (q && Math.abs(q.b0 - y) < em * 0.6) q.ws.push({ w: b.dataset.w, x0: b.offsetLeft, x1: b.offsetLeft + b.offsetWidth }); else out.push({ v: v.id, em, b0: y, b1: y + b.offsetHeight, h, y0: y - em * (h ? 2.1 : 1.12), y1: y + b.offsetHeight + em * 0.52, fin: false, ws: [{ w: b.dataset.w, x0: b.offsetLeft, x1: b.offsetLeft + b.offsetWidth }] }); }
      if (out.length > de) out.at(-1).fin = true;
    }
    return out;
  }
  /** Una línea de volumen o de tono, renglón por renglón: [{ R, a, b, val, nudos }]; val(x) es el valor en ese lugar; nudos, donde dobla. */
  function serie(q, ids, de) {
    const i = ids.indexOf(q.a), j = ids.indexOf(q.b); if (i < 0 || j < i) return []; const zs = ids.slice(i, j + 1).map((w) => de.get(w)); if (zs.some((z) => !z)) return [];
    const rs = [...new Set(zs.map((z) => z.R))], ps = []; let ac = 0; for (const R of rs) { const h = zs.filter((z) => z.R === R).map((z) => z.z), a = Math.min(...h.map((z) => z.x0)), b = Math.max(...h.map((z) => z.x1)); ps.push({ R, a, b, ac }); ac += b - a; }
    const lugar = (u) => { const n = Math.min(zs.length - 1, Math.floor(u)), { R, z } = zs[n], p = ps.find((x) => x.R === R); return p.ac + z.x0 - p.a + (u - n) * (z.x1 - z.x0); }, puntos = [[0, q.x], ...(q.c || []).map(([u, v]) => [lugar(u), v]), [ac, q.y]], f = suave(puntos);
    return ps.map((p) => ({ ...p, val: (x) => f(p.ac + x - p.a), nudos: puntos.map(([s, v]) => [s - p.ac + p.a, v]).filter(([x]) => x >= p.a - 0.5 && x <= p.b + 0.5) }));
  }
  /** Los puntos de una línea, con sus alturas, para dibujarla. */
  const recorre = (t, paso) => { const n = Math.max(1, Math.ceil((t.b - t.a) / paso)); return Array.from({ length: n + 1 }, (_, i) => { const x = t.a + ((t.b - t.a) * i) / n; return [x, t.val(x)]; }); };
  const GROSOR = [0, 0.05, 0.11, 0.19], grosor = (v) => { const z = Math.max(1, Math.min(3, v)), i = Math.min(2, Math.floor(z)); return GROSOR[i] + (GROSOR[i + 1] - GROSOR[i]) * (z - i); };
  function linea(q, k, ids, de) {
    return serie(q, ids, de).map((t) => {
      const { R } = t, em = R.em, ps = recorre({ ...t, a: t.a + 0.06 * em, b: t.b - 0.06 * em }, q.c ? 0.2 * em : Infinity), xy = (x, y) => `${x.toFixed(1)} ${y.toFixed(1)}`;
      if (k === 'h') return `<path class="alt" style="stroke-width:${0.075 * em}" d="M${ps.map(([x, v]) => xy(x, altura(R, k, v))).join('L')}"/><path class="alt" style="stroke-width:${0.22 * em}" d="${t.nudos.filter(([x, v], i, a) => !i || i === a.length - 1 || ((v - a[i - 1][1]) * (a[i + 1][1] - v) <= 0 && x - a[i - 1][0] > 0.4 * em)).map(([x, v]) => `M${xy(Math.max(t.a + 0.1 * em, Math.min(t.b - 0.1 * em, x)), altura(R, k, v))}h0`).join('')}"/>`;
      return `<path class="ll vol" style="stroke-width:${0.03 * em}" d="M${ps.map(([x, v]) => xy(x, altura(R, k, v) - (grosor(v) * em) / 2)).join('L')}L${ps.reverse().map(([x, v]) => xy(x, altura(R, k, v) + (grosor(v) * em) / 2)).join('L')}Z"/>`;
    }).join('');
  }
  /** El medio del espacio que sigue a una palabra, o a su flecha si la tiene; al final del verso, cerca de ella. */
  const hueco = (R, z, ya = 0) => { const n = R.ws[R.ws.indexOf(z) + 1]; return z.fin || !n ? ya + 0.32 * R.em : (n.x0 - z.x1 + ya) / 2; };
  /** El mapa dibujado sobre el poema. m: el mapa; p: el poema. */
  function trazos(m, p, Rs, todo = true) { // el énfasis ya puesto lo lleva la palabra, para que se corra con ella
    const de = new Map(Rs.flatMap((R) => R.ws.map((z) => [z.w, { R, z }]))), out = [], T = (R, x, y, d, c = '') => out.push(`<path class="${c}" transform="translate(${x} ${y}) scale(${R.em})" d="${d}"/>`);
    const conU = new Set(); const ids = enOrden(p.versos), tramo = (q, f) => { const i = ids.indexOf(q.a), j = ids.indexOf(q.b); if (i < 0 || j < i) return; const zs = ids.slice(i, j + 1).map((w) => de.get(w)).filter(Boolean), rs = [...new Set(zs.map((z) => z.R))], ancho = rs.map((R) => { const h = zs.filter((z) => z.R === R).map((z) => z.z); return [Math.min(...h.map((z) => z.x0)), Math.max(...h.map((z) => z.x1))]; }), tot = ancho.reduce((s, [a, b]) => s + b - a, 0); let ac = 0; rs.forEach((R, n) => { const [a, b] = ancho[n]; f(R, a, b, ac / tot, (ac += b - a) / tot); }); };
    for (const R of Rs) R.enf = R.ws.some((z) => m.e[z.w]);
    const pegados = Object.keys(m.s).map((v) => { const vs = p.versos.filter((x) => x.ws?.length), k = vs.findIndex((x) => x.id === v), w = vs[k]?.ws.at(-1)?.id; return { a: w, b: ids[ids.indexOf(w) + 1] }; }).filter((q) => q.a && q.b);
    for (const q of [...(m.u || []), ...pegados]) tramo(q, (R, a, b, i, j) => { // la curva sale del medio de la primera y llega al medio de la última; si cambia de renglón, queda abierta
      conU.add(R); const em = R.em, mz = (w) => { const z = de.get(w).z; return (z.x0 + z.x1) / 2; }, x0 = i < 1e-6 ? mz(q.a) : a - 0.45 * em, x1 = j > 1 - 1e-6 ? mz(q.b) : b + 0.6 * em, an = (x1 - x0) / em, h = Math.min(0.5, 0.28 + 0.03 * an), c = Math.min(0.3 * an, 1.2), y = -0.1;
      T(R, x0, R.b1 + R.em * (R.fila ? 0 : R.enf ? 0.3 : 0.14), `M0 ${i < 1e-6 ? y : y + 0.75 * h}C${i < 1e-6 ? c * 0.6 : c} ${y + h} ${an - (j > 1 - 1e-6 ? c * 0.6 : c)} ${y + h} ${an} ${j > 1 - 1e-6 ? y : y + 0.75 * h}`, 'uni');
    });
    for (const k of ['h', 'f']) for (const q of m[k] || []) out.push(linea(q, k, ids, de));
    for (const q of m.r) { let dicho = false; tramo(q, (R, a, b, i, j) => { // la palabra va escrita al lado del signo, donde entre
      const t = VEL[q.k], an = t.length * 6.6 + 10, va = !dicho && b - a > an + R.em * 1.3, x = va ? a + an : a, y = R.b1 + R.em * (R.fila ? 0.62 : (R.enf ? 0.42 : 0.3) + (conU.has(R) ? 0.5 : 0)); // debajo del subrayado y de la unión, si los hay
      if (va) { dicho = true; out.push(`<text class="dice" x="${a + 2}" y="${y + 4}">${t}</text>`); }
      T(R, x, y, rapidez(q.k, 0.1, (b - x) / R.em - 0.1, 0, i, Math.abs(j - 1) < 1e-6 ? 1 : j), 'vel');
    }); }
    if (todo) for (const w in m.e) { const q = de.get(w); if (q) T(q.R, q.z.x0, q.R.b1 - q.R.em * 0.02, `M.1 0H${(q.z.x1 - q.z.x0) / q.R.em - 0.1}`, 'enf'); }
    for (const w in m.t) { const q = de.get(w); if (q) T(q.R, q.z.x1 + q.R.em * 0.2, (q.R.b0 + q.R.b1) / 2, curva[m.t[w]], 'ton'); }
    for (const w in m.p) { const q = de.get(w); if (q) T(q.R, q.z.x1 + hueco(q.R, q.z, m.t[w] ? 1.3 * q.R.em : 0) - (m.p[w] === 2 ? 0.11 * q.R.em : 0), (q.R.b0 + q.R.b1) / 2, m.p[w] === 2 ? 'M0 -.62V.62M.22 -.62V.62' : 'M0 -.62V.62', 'pau'); }
    return out.join('');
  }
  function verMapa(m = mapa()) {
    const h = $('.hojal'), g = h && $('.signos'); if (!g) return; const p = A.poema(), orden = enOrden(p.versos), acostada = h.classList.contains('fila'); // acostado, el hueco ya está: una pausa no corre las palabras
    for (const e of caja.querySelectorAll('.hojal .lp')) { const w = e.dataset.w, v = queCubre(m.r, orden, w); e.classList.toggle('lenta', v?.k === 'lenta'); e.classList.toggle('rapida', v?.k === 'rapida'); e.classList.toggle('enf', !!m.e[w]); e.style.marginRight = `${acostada ? (m.t[w] && e.nextElementSibling ? 1.36 : 0.14) : (m.p[w] ? (m.p[w] === 2 ? 0.5 : 0.3) : 0) + (m.t[w] ? 1.32 : 0) - 0.02}em`; }
    h.classList.toggle('conh', !acostada && (m.h.length > 0 || (vista === 'mapa' && sello?.k === 'h'))); if (!acostada) espaciar(h, m, p); g.setAttribute('width', h.scrollWidth); g.setAttribute('height', h.offsetHeight); const Rs = renglones(p); g.innerHTML = pauta(Rs) + trazos(m, p, Rs, false);
    const al = $('.alturas'); if (al && Rs[0]) ROTULOS.forEach(([k, n], i) => { al.children[i].style.top = `${(k === 'r' ? Rs[0].b1 + 0.62 * Rs[0].em : altura(Rs[0], k, n)) - al.offsetTop}px`; });
    if (vista === 'mapa' && fila) pintarTira(m, Rs);
  }

  /** Vertical: cuánto se separan los versos para que cada cosa tenga su lugar. Arriba, el tono y el volumen; abajo, el énfasis, la unión y la velocidad. Todos los renglones miden lo mismo. */
  function espaciar(h, m, p) {
    const b = h.querySelector('.lp'); if (!b) return; const em = parseFloat(getComputedStyle(h).fontSize), alto = b.offsetHeight / em, ids = enOrden(p.versos), hay = (q, v) => ids.indexOf(q.a) <= ids.indexOf(v.ws.at(-1).id) && ids.indexOf(q.b) >= ids.indexOf(v.ws[0].id); let abajo = 0.56;
    for (const v of p.versos) if (v.ws?.length) { const i = p.versos.filter((x) => x.ws?.length).indexOf(v), ant = p.versos.filter((x) => x.ws?.length)[i - 1], u = m.u.some((q) => hay(q, v)) || m.s[v.id] || (ant && m.s[ant.id]), e = v.ws.some((w) => m.e[w.id]), r = m.r.some((q) => hay(q, v)); abajo = Math.max(abajo, (e ? 0.14 : 0) + (u ? 0.5 : 0) + (r ? 0.52 : 0)); }
    const arriba = h.classList.contains('conh') ? 2 : 1, L = (alto + arriba + abajo + 0.14).toFixed(3), y = ((arriba - abajo) / 2).toFixed(3); if (h.dataset.renglon === `${L}/${y}`) return;
    const z = $('.poema'), ps = [...h.querySelectorAll('p')], cual = ps.length && ps.reduce((a, q) => { const d = (x) => { const r = x.getBoundingClientRect(); return Math.max(r.top - manoY, manoY - r.bottom, 0); }; return d(q) < d(a) ? q : a; }), pal = cual && cual.querySelector('.lp'), era = pal && pal.getBoundingClientRect().top;
    h.dataset.renglon = `${L}/${y}`; h.style.lineHeight = L; h.style.setProperty('--baja', `${y}em`); if (pal && z) z.scrollTop += pal.getBoundingClientRect().top - era; // el verso que se está marcando no se mueve
  }

  /** Acostado, las franjas donde se dibuja: el tono, el volumen y, debajo, la velocidad. */
  function pauta(Rs) {
    const R = Rs[0]; if (!R?.fila) return ''; const x = R.ws[0].x0, X = R.ws.at(-1).x1, em = R.em, caja = (k, a, b) => `<rect class="banda b-${k}" x="${x - 0.3 * em}" y="${a}" width="${X - x + 0.6 * em}" height="${b - a}" rx="6"/>`, ln = (k) => `<path class="pauta p-${k}" d="${[1, 2, 3].map((n) => `M${x} ${altura(R, k, n)}H${X}`).join('')}"/>`;
    return caja('h', R.b0 - 4.92 * em, R.b0 - 2.7 * em) + caja('f', R.b0 - 2.4 * em, R.b0 - 0.08 * em) + caja('r', R.b1 + 0.14 * em, R.b1 + 1.1 * em) + ln('h') + ln('f');
  }

  // ---------- la tira: el poema entero en chico, para ver toda la línea y para moverse ----------

  function pintarTira(m, Rs) {
    const t = $('.friso'), R = Rs[0]; if (!t || !R) return; const h = $('.hojal').scrollWidth, W = 1000, H = 40, e = W / h, p = A.poema(), ids = enOrden(p.versos), de = new Map(R.ws.map((z) => [z.w, { R, z }])), y = (k, v) => (k === 'h' ? 13 - (v - 1) * 4 : 34 - (v - 1) * 7);
    const li = (k) => m[k].flatMap((q) => serie(q, ids, de)).map((s) => `<path class="t-${k}" d="M${recorre(s, Math.max(4, h / 900)).map(([x, v]) => `${(x * e).toFixed(1)} ${y(k, v).toFixed(1)}`).join('L')}"/>`).join(''), ini = R.ws.filter((z, i) => !i || R.ws[i - 1].fin);
    $('.friso .toda').innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><path class="t-v" d="${R.ws.map((z) => `M${(z.x0 * e).toFixed(1)} 37H${(z.x1 * e).toFixed(1)}`).join('')}"/><path class="t-n" d="${ini.map((z) => `M${(z.x0 * e).toFixed(1)} 0V40`).join('')}"/>${li('h')}${li('f')}</svg>`; correrTira();
  }
  /** La ventana de la tira sigue a lo que se ve. */
  function correrTira() { const t = $('.friso .ve'), z = $('.poema'); if (!t || !z) return; const T = z.scrollWidth, a = T <= z.clientWidth + 1; t.hidden = a; t.style.left = `${(100 * z.scrollLeft) / T}%`; t.style.width = `${(100 * z.clientWidth) / T}%`; t.parentNode.setAttribute('aria-valuenow', Math.round((100 * z.scrollLeft) / Math.max(1, T - z.clientWidth))); }
  caja.addEventListener('scroll', (e) => { if (vista === 'mapa' && fila && e.target.classList?.contains('poema')) correrTira(); }, { capture: true, passive: true });
  let tira = null;
  const llevarTira = (e) => { const r = $('.friso').getBoundingClientRect(), z = $('.poema'); z.scrollLeft = ((e.clientX - r.left) / r.width) * z.scrollWidth - tira.en; };
  caja.addEventListener('pointerdown', (e) => { const t = e.target.closest('.friso'); if (!t || e.button || !e.isPrimary) return; frenar(); if (menuM) cerrarMenuM(); const z = $('.poema'), r = t.getBoundingClientRect(), en = ((e.clientX - r.left) / r.width) * z.scrollWidth - z.scrollLeft; tira = { id: e.pointerId, en: en > 0 && en < z.clientWidth ? en : z.clientWidth / 2 }; try { t.setPointerCapture(e.pointerId); } catch { /* el puntero ya no está */ } llevarTira(e); });
  caja.addEventListener('pointermove', (e) => { if (tira?.id === e.pointerId) llevarTira(e); }); for (const n of ['pointerup', 'pointercancel']) caja.addEventListener(n, (e) => { if (tira?.id === e.pointerId) tira = null; });

  // ---------- recorrer el poema: sigue al dedo y, al soltar, sigue solo y frena ----------

  let inercia = 0; const frenar = () => cancelAnimationFrame(inercia);
  function llevarHoja(g, e) {
    g.va = [g.lado - (e.clientX - g.x0), g.tope - (e.clientY - g.y0)]; g.pasos.push([e.timeStamp, e.clientX, e.clientY]); while (g.pasos.length > 2 && e.timeStamp - g.pasos[0][0] > 90) g.pasos.shift();
    if (!g.cuadro) g.cuadro = requestAnimationFrame(() => { g.cuadro = 0; const z = $('.poema'); if (z) { z.scrollLeft = g.va[0]; z.scrollTop = g.va[1]; } });
  }
  function soltarHoja(g, e) {
    const z = $('.poema'); if (!g.va || !z) return; cancelAnimationFrame(g.cuadro); z.scrollLeft = g.va[0]; z.scrollTop = g.va[1]; const [t0, x0, y0] = g.pasos[0], [t1, x1, y1] = g.pasos.at(-1), dt = t1 - t0; if (dt <= 0 || e.timeStamp - t1 > 60 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let vx = (x0 - x1) / dt, vy = (y0 - y1) / dt, x = z.scrollLeft, y = z.scrollTop, ant = performance.now(); if (Math.hypot(vx, vy) < 0.08) return;
    const sigue = (t) => { const d = Math.max(0, Math.min(40, t - ant)), f = 0.9972 ** d; ant = t; x += vx * d; y += vy * d; vx *= f; vy *= f; z.scrollLeft = x; z.scrollTop = y; if (Math.hypot(vx, vy) > 0.03 && (Math.abs(z.scrollLeft - x) < 2 || Math.abs(z.scrollTop - y) < 2)) inercia = requestAnimationFrame(sigue); }; inercia = requestAnimationFrame(sigue);
  }
  // acostado, la rueda del mouse también lleva hacia el costado
  caja.addEventListener('wheel', (e) => { if (vista !== 'mapa') return; frenar(); if (!fila || e.ctrlKey || e.shiftKey || !e.target.closest('.poema, .friso')) return; e.preventDefault(); const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; $('.poema').scrollLeft += d * (e.deltaMode ? 30 : 1); }, { passive: false });

  // ---------- Mapa ----------

  let manoY = 0; // dónde se tocó por última vez: ese verso queda quieto cuando los renglones se separan
  caja.addEventListener('pointerdown', (e) => { if (e.target.closest?.('.poema')) manoY = e.clientY; }, true);
  let trazoM = null, menuM = null, lapiz = A.conLapiz(), borrando = false, ultLapiz = -1e4; // trazoM: {id, pts, Rs, recorre}; menuM: palabra con el menú abierto
  let anchoH = 0, fila = A.acostado(), letraF = innerHeight < 500 ? 19 : innerWidth < 760 ? 21 : 29, sello = null; // sello: lo que se tiene en la mano, { k, v }: un signo del glosario, la goma (x) o mover; null, dibujar
  /** Los parámetros, cada familia en su lugar y en su orden: lo que se dibuja en líneas primero, lo puntual después. Lo que gobierna todo va aparte, en las herramientas. */
  const boton = (k, v, n) => `<button data-l="sello" data-k="${k}" data-v="${v}" aria-pressed="${sello?.k === k && sello.v === v}" aria-label="${k === 'e' || k === 'u' ? n : `${k === 'p' ? $t('Pausa') : PARTES[k].n}: ${n}`}">${chico(k, valorDe(k, v))}<span>${n}</span></button>`;
  const glosario = () => { const F = Object.fromEntries(GLOSARIO); return `<aside class="glos" aria-label="${$t('Glosario de signos')}">${[['f'], ['h'], ['r'], ['p', 'u'], ['e'], ['t']].map((ks) => `<div class="g-${ks[0]}" role="group" aria-label="${PARTES[ks[0]].n}"><button class="tit" data-l="parte" data-k="${ks[0]}" title="${$t('Cómo se dibuja')}">${ks[0] === 'e' ? $t('Palabra') : PARTES[ks[0]].n}</button><div>${ks.flatMap((k) => F[k].map(([v, n]) => boton(k, v, n))).join('')}</div></div>`).join('')}</aside>`; };
  const herramienta = (k, i, n) => `<button data-l="sello" data-k="${k}" data-v="1" aria-pressed="${(sello?.k === 'x' || sello?.k === 'mover' ? sello.k : sello ? '-' : '') === k}">${ICONO[i]}<span>${n}</span></button>`;
  /** Para leer lo marcado: la clave de los signos que hay en el mapa, y solo de esos. */
  function clave() {
    const m = mapa(), hay = (k, v) => (LINEA(k) ? m[k].some((q) => formas(q).includes(v)) : k === 'r' ? m.r.some((q) => q.k === v) : k === 'p' ? Object.values(m.p).includes(+v) : k === 't' ? Object.values(m.t).includes(v) : k === 'u' ? m.u.length + Object.keys(m.s).length > 0 : Object.keys(m[k]).length > 0);
    const xs = GLOSARIO.flatMap(([k, xs]) => { const vs = k === 'r' ? Object.entries(VEL).map(([v, n]) => [v, n[0].toUpperCase() + n.slice(1)]) : xs; return vs.filter(([v]) => hay(k, v)).map(([v, n]) => `<span data-k="${k}">${chico(k, valorDe(k, v))}${vs.length > 1 && k !== 'r' ? `${k === 'p' ? $t('Pausa') : PARTES[k].n}: ${n.toLowerCase()}` : n}</span>`); }); return xs.length ? `<div class="signario" aria-label="${$t('Glosario de signos')}">${xs.join('')}</div>` : '';
  }
  const miras = () => `<div class="lentes" role="group" aria-label="${$t('Cómo se ve el poema')}"><button data-l="mirar" data-v="" aria-pressed="${!fila}">${$t('Vertical')}</button><button data-l="mirar" data-v="1" aria-pressed="${fila}">${$t('Horizontal')}</button></div>${fila ? `<div class="lentes andar"><button data-l="letra" data-d="-1" aria-label="${$t('Letra más chica: entran más versos')}" title="${$t('Letra más chica: entran más versos')}">${ICONO.menos}</button><button data-l="letra" data-d="1" aria-label="${$t('Letra más grande')}" title="${$t('Letra más grande')}">${ICONO.mas}</button></div>` : ''}`;
  function verMapeo() {
    parar(); vista = 'mapa'; menuM = null; primera = null; borrando = false; const p = A.poema();
    caja.className = `leo mapa ${fila ? 'acostado' : ''} ${sello ? (sello.k === 'mover' ? 'moviendo' : 'sellando') : ''}`; caja.innerHTML = `<header>${cerrar()}${pasos()}${miras()}</header><footer><div class="grupo" role="group" aria-label="${$t('Herramientas')}"></div><p id="lAyuda" role="status"></p></footer><div class="poema">${hojaDe(p, fila)}</div>${fila ? `<div class="friso" role="scrollbar" tabindex="0" aria-orientation="horizontal" aria-valuemin="0" aria-valuemax="100" aria-label="${$t('El poema entero: tocá un lugar para ir hasta ahí')}"><div class="toda"></div><div class="ve"></div></div>` : ''}${glosario()}`;
    new ResizeObserver(([x]) => { const a = Math.round(x.contentRect.width); if (abierta() && vista === 'mapa' && !trazoM && a !== anchoH) { anchoH = a; verMapa(); } }).observe($('.hojal')); // al llegar las letras, los signos se acomodan
    decirMapa(); acomodar(); recordar();
  }
  function acomodar() { verMapa(); medirLetra(); verMapa(); }
  function decirMapa(t) {
    const hay = hayMapa(mapa()); $('#lAyuda').textContent = t || (sello ? diceSello() : fila ? $t('Dibujá de corrido en cada franja, como una cordillera. Una barra entre dos palabras es una pausa.') : $t('Dibujá sobre el poema, o tocá un signo y deslizá por las palabras. Tocar una palabra abre su lista.'));
    $('footer .grupo').innerHTML = `<div class="juntos">${herramienta('', 'lapiz', $t('Dibujar'))}${herramienta('mover', 'mover', $t('Mover'))}${herramienta('x', 'goma', $t('Borrar'))}</div><button data-l="deshacer" ${A.hayAtras() ? '' : 'disabled'}>${ICONO.atras}<span>${$t('Deshacer')}</span></button>${hay ? `<button data-l="borrarmapa">${ICONO.todo}<span>${borrando ? $t('¿Seguro?') : $t('Borrar todo')}</span></button>` : `<button data-l="signos">${ICONO.signos}<span>${$t('Desde la puntuación')}</span></button>`}<button class="mano" data-l="amano">${ICONO.dibuja}<span>${$t('Cómo se dibuja')}</span></button>`;
  }
  const cambiarMapa = (f) => { A.mapear(f); borrando = false; verMapa(); decirMapa(); };
  const palabra = (w) => A.poema().versos.flatMap((v) => v.ws || []).find((x) => x.id === w)?.t || '', volumen = (q) => { const N = q.k === 'h' ? ALT : VOL, xs = [q.x, ...(q.c || []).map((p) => p[1]), q.y].map((v) => N[Math.round(v)]).filter((v, i, a) => !i || v !== a[i - 1]), ys = xs.length > 7 ? [...xs.slice(0, 6), '…'] : xs; return `${PARTES[q.k].n.toLowerCase()}: ${ys.join(', ')}`; };
  function decirMarca(q) {
    const t = LINEA(q.k) ? volumen(q) : q.k === 'r' ? VEL[q.d] : q.k === 'e' ? $t`énfasis en «${palabra(q.w)}»` : q.k === 'p' ? (q.n === 2 ? $t`pausa larga después de «${palabra(q.w)}»` : $t`pausa breve después de «${palabra(q.w)}»`) : q.k === 't' ? `«${palabra(q.w)}»: ${TONOS[q.d]}` : q.k === 'u' ? $t`«${palabra(q.a)}» y «${palabra(q.b)}», unidas: sin cortar entre ellas` : $t('sigue sin cortar en el verso próximo');
    return t[0].toUpperCase() + t.slice(1);
  }
  const lugarM = (e, g) => { const z = $('.poema');  return { x: e.clientX - g.caja0.left + z.scrollLeft - g.lado, y: e.clientY - g.caja0.top + z.scrollTop - g.tope }; };
  const nombreSello = () => { if (sello.k === 'x') return $t('Borrar'); if (sello.k === 'mover') return $t('Mover'); const [, xs] = GLOSARIO.find(([k]) => k === sello.k), n = xs.find(([v]) => v === sello.v)[1]; return xs.length > 1 ? `${sello.k === 'p' ? $t('Pausa') : PARTES[sello.k].n}: ${n.toLowerCase()}` : n; };
  const diceSello = () => (sello.k === 'mover' ? $t('Mover: arrastrá el poema para recorrerlo. No se marca nada.') : sello.k === 'x' ? (fila ? $t('Borrar: deslizá por las palabras para borrar todo lo que tienen, o por una franja para borrar solo esa línea.') : $t('Borrar: deslizá por las palabras cuyas marcas querés sacar.')) : `${nombreSello()}. ${sello.k === 'p' ? $t('Tocá el lugar donde va, entre dos palabras.') : sello.k === 't' ? $t('Tocá la palabra donde la voz sube, baja o queda en el aire.') : sello.k === 'u' ? $t('Tocá una palabra y después otra, o deslizá de una a la otra: se leen de una vez.') : $t('Tocá una palabra, o deslizá desde la primera hasta la última, también de un verso a otro.')}`);
  let primera = null; // la palabra que espera a otra para unirse
  const olvidar = () => { primera = null; for (const e of caja.querySelectorAll('.lp.espera')) e.classList.remove('espera'); };
  /** Las marcas que deja el signo elegido de una palabra a otra. */
  function selladas(a, b, solo) {
    const vs = A.poema().versos.filter((v) => !v.corte), orden = enOrden(vs), [i, j] = [orden.indexOf(a), orden.indexOf(b)].sort((x, y) => x - y), { k, v } = sello, de = orden[i], hasta = orden[j], [x, y] = LINEA(k) ? valorDe(k, v) : [];
    return LINEA(k) ? [{ k, a: de, b: hasta, x, y }] : k === 'r' ? [{ k, a: de, b: hasta, d: v }] : k === 'x' ? [{ k, a: de, b: hasta, solo }] : k === 'e' ? orden.slice(i, j + 1).map((w) => ({ k, w })) : k === 'p' ? [{ k, w: b, n: +v }] : k === 't' ? [{ k, w: b, d: v }] : de === hasta ? [] : [{ k, a: de, b: hasta }];
  }
  /** Lo mismo otra vez, en el mismo lugar, lo saca. */
  const yaEsta = (m, q) => (q.k === 'u' ? unidas(m, A.poema().versos.filter((v) => !v.corte), q.a, q.b) : LINEA(q.k) ? m[q.k].some((z) => !z.c && z.a === q.a && z.b === q.b && z.x === q.x && z.y === q.y) : q.k === 'r' ? m.r.some((z) => z.a === q.a && z.b === q.b && z.k === q.d) : q.k === 'e' ? !!m.e[q.w] : q.k === 'p' ? m.p[q.w] === q.n : q.k === 't' ? m.t[q.w] === q.d : false);
  function sellar(a, b, solo) {
    if (sello.k === 'u') { // de a dos: la primera espera a la segunda
      if (a === b && !primera) { primera = a; for (const e of caja.querySelectorAll('.lp')) e.classList.toggle('espera', e.dataset.w === a); return decirMapa($t`«${palabra(a)}» con… Tocá la otra palabra.`); }
      if (a === b) { a = primera; if (a === b) { olvidar(); return decirMapa(); } } olvidar();
    }
    const qs = selladas(a, b, solo), vs = A.poema().versos.filter((v) => !v.corte), m0 = mapa(), quita = qs.every((q) => yaEsta(m0, q)); navigator.vibrate?.(6);
    cambiarMapa((m) => { for (const q of qs) if (!quita) poner(m, q, vs); else if (q.k === 'u') desunir(m, vs, q.a, q.b); else if (LINEA(q.k) || q.k === 'r') m[q.k] = m[q.k].filter((z) => z.a !== q.a || z.b !== q.b); else delete m[q.k][q.w ?? q.v]; });
    decirMapa(quita ? $t('Quitado.') : sello.k === 'x' ? $t('Borrado.') : `${qs.map(decirMarca).slice(0, 2).join('. ')}.`);
  }
  /** La palabra más cercana a un punto de la hoja. */
  const cercaM = (q, Rs) => { const lejos = (R) => Math.max(R.y0 - q.y, q.y - R.y1, 0), R = Rs.reduce((m, r) => (lejos(r) < lejos(m) ? r : m)), d = (z) => Math.max(z.x0 - q.x, q.x - z.x1, 0); return R.ws.reduce((m, z) => (d(z) < d(m) ? z : m)).w; };
  /** Lo que toca un punto con el signo que se tiene en la mano. Una pausa va en el hueco que se tocó: después de la palabra de la izquierda. */
  function tocaM(q, Rs) {
    const w = cercaM(q, Rs); if (sello.k !== 'p') return w; const R = Rs.find((r) => r.ws.some((z) => z.w === w)), i = R.ws.findIndex((z) => z.w === w), z = R.ws[i];
    return i && q.x < z.x0 + Math.min(0.3 * R.em, 0.3 * (z.x1 - z.x0)) ? R.ws[i - 1].w : w;
  }
  /** Cerca del borde, el poema acostado corre solo: así un regulador puede seguir más allá de lo que se ve. */
  function correrM(g) {
    if (trazoM !== g || !fila) return; const z = $('.poema'), r = z.getBoundingClientRect(), v = g.recorre || !g.anda ? 0 : g.x > r.right - 44 && g.x > g.x0 + 40 ? (g.x - r.right + 44) / 5 : g.x < r.left + 44 && g.x < g.x0 - 40 ? (g.x - r.left - 44) / 5 : 0; // solo si la mano va hacia ese borde
    if (v) { const era = z.scrollLeft; z.scrollLeft += Math.max(-11, Math.min(11, v)); if (z.scrollLeft !== era) llevarM(g, [{ clientX: g.x, clientY: g.y }]); } requestAnimationFrame(() => correrM(g));
  }
  /** El trazo sigue a la mano: con un signo elegido, pinta las palabras por las que pasa; si no, reconoce lo que se dibuja. */
  function llevarM(g, es) {
    for (const q of es) g.pts.push(lugarM(q, g)); if (!g.pinta) g.pinta = requestAnimationFrame(() => { g.pinta = 0; if (trazoM === g && !g.recorre) pintarM(g); }); // una vez por cuadro: el lápiz avisa mucho más seguido
  }
  /** Con un signo en la mano, ¿este trazo es a mano alzada? Sí, si empieza en una franja y dibuja una forma, o si la franja es de otra cosa. */
  function libreM(g) { if (!sello) return true; if (!g.banda || sello.k === 'x') return false; const ys = g.pts.map((p) => p.y); return g.banda !== sello.k || Math.max(...ys) - Math.min(...ys) > 0.45 * g.Rs[0].em; }
  function pintarM(g) {
    const p = A.poema(); g.abajo ||= `${pauta(g.Rs)}<g class="quieto">${trazos(mapa(), p, g.Rs, false)}</g>`; const abajo = g.abajo;
    if (!libreM(g)) {
      const b = tocaM(g.pts.at(-1), g.Rs); if (b === g.b) return; g.b = b; const qs = selladas(g.a, b), orden = enOrden(p.versos), [i, j] = [orden.indexOf(g.a), orden.indexOf(b)].sort((x, y) => x - y), va = new Set(sello.k === 'p' || sello.k === 't' ? [b] : orden.slice(i, j + 1));
      for (const e of caja.querySelectorAll('.hojal .lp')) e.classList.toggle('va', va.has(e.dataset.w)); $('.signos').innerHTML = `${abajo}${sello.k === 'x' ? '' : muestra(qs, g.Rs)}`; return;
    }
    if (g.b) { g.b = null; soltarVa(); }
    g.que = reconocer(g.pts, g.Rs, mapa()); const d = g.que.length ? guias(g) + muestra(g.que, g.Rs) : ''; $('.signos').innerHTML = `${abajo}${d}<polyline class="mano" points="${g.pts.map((q) => `${q.x.toFixed(1)},${q.y.toFixed(1)}`).join(' ')}"/>`;
    const t = g.que.map(decirMarca).join('. '); if (t !== g.t) { g.t = t; $('#lAyuda').textContent = t || $t('Seguí el trazo…'); encender(g.que); }
  }
  /** En el glosario se enciende el signo que se está dibujando. */
  function encender(qs = []) {
    const es = new Set(qs.flatMap((q) => (LINEA(q.k) ? formas(q).map((f) => `${q.k}/${f}`) : q.k === 'r' && ONDEA[q.d](0) !== ONDEA[q.d](1) ? ['r/lenta', 'r/rapida'] : [`${q.k === 's' ? 'u' : q.k}/${q.k === 'p' ? q.n : q.d || 1}`])));
    for (const b of caja.querySelectorAll('.glos [data-l=sello]')) b.classList.toggle('es', es.has(`${b.dataset.k}/${b.dataset.v}`));
  }
  caja.addEventListener('pointerdown', (e) => {
    if (vista !== 'mapa' || e.button || e.target.closest('.menum')) return; const pluma = e.pointerType === 'pen', dedo = e.pointerType === 'touch';
    if (dedo && lapiz && performance.now() - ultLapiz < 700) return; if (pluma) { if (!lapiz) A.conLapiz(true); lapiz = true; ultLapiz = performance.now(); if (trazoM?.dedo) trazoM = null; } // la palma apoyada no cuenta ni le quita el lugar al lápiz
    if (!e.target.closest('.poema')) return; frenar(); if (menuM) cerrarMenuM(); if (dedo && trazoM?.dedo && !trazoM.recorre && e.pointerId !== trazoM.id) { Object.assign(trazoM, { recorre: true, dos: true }); soltarVa(); encender(); return verMapa(); } // un segundo dedo: se recorre
    if (trazoM || !e.isPrimary) return;
    const z = $('.poema'), caja0 = $('.hojal').getBoundingClientRect(), Rs = renglones(), y = e.clientY - caja0.top, em = Rs[0]?.em || 1, lejos = !e.target.closest('.hojal') || !Rs.some((R) => y > R.y0 - (fila ? 0.05 : 0.6) * em && y < R.y1 + (fila ? 0.05 : 0.6) * em), mover = sello?.k === 'mover'; if (!Rs.length || (!fila && !dedo && !e.target.closest('.hojal') && !mover)) return;
    trazoM = { id: e.pointerId, caja0, pts: [], Rs, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, tope: z.scrollTop, lado: z.scrollLeft, dedo, lejos, pasos: [[e.timeStamp, e.clientX, e.clientY]], recorre: mover || (dedo && (lapiz || lejos)) || (fila && lejos) }; trazoM.pts.push(lugarM(e, trazoM)); if (sello && !mover) trazoM.a = tocaM(trazoM.pts[0], Rs); if (fila) trazoM.banda = zona(trazoM.pts[0].y, Rs[0]); if (fila) correrM(trazoM); try { z.setPointerCapture(e.pointerId); } catch { /* el puntero ya no está */ }
  });
  caja.addEventListener('pointermove', (e) => {
    if (vista === 'mapa' && e.pointerType === 'pen' && e.buttons) ultLapiz = performance.now(); const g = trazoM; if (!g || e.pointerId !== g.id) return; const dy = e.clientY - g.y0;
    // con el dedo, un movimiento vertical más largo que un renglón recorre el poema; con el lápiz se dibuja y el dedo queda para recorrer
    g.x = e.clientX; g.y = e.clientY; if (g.recorre || (g.dedo && !fila && !sello && Math.abs(dy) > g.Rs[0].em * 3.1 && Math.abs(dy) > 3 * Math.abs(e.clientX - g.x0))) { if (!g.recorre) { g.recorre = true; verMapa(); } if (!g.corre && Math.hypot(e.clientX - g.x0, dy) < 6) return; g.corre = true; return llevarHoja(g, e); }
    let es = e.getCoalescedEvents?.() || []; if (!es.length || Math.hypot(es.at(-1).clientX - e.clientX, es.at(-1).clientY - e.clientY) > 2) es = [e]; // hay navegadores que dan los intermedios corridos
    if (Math.hypot(e.clientX - g.x0, dy) < 6 && !g.anda) { for (const q of es) g.pts.push(lugarM(q, g)); return; } g.anda = true; llevarM(g, es);
  });
  /** Mientras se marca el volumen, las tres alturas del renglón. */
  const guias = (g) => { const q = !g.Rs[0].fila && g.que.find((x) => LINEA(x.k)), R = q && g.Rs.find((r) => r.ws.some((z) => z.w === q.a)); return R ? `<path class="guia" d="${[1, 2, 3].map((n) => `M${R.ws[0].x0} ${altura(R, q.k, n)}H${R.ws.at(-1).x1}`).join('')}"/>` : ''; };
  /** La marca ya prolija, mientras se dibuja. */
  const muestra = (q, Rs) => `<g class="nueva">${trazos(q.reduce((m, x) => poner(m, x, A.poema().versos.filter((v) => !v.corte)), vacio()), A.poema(), Rs)}</g>`;
  const soltarVa = () => { for (const e of caja.querySelectorAll('.lp.va')) e.classList.remove('va'); };
  /** Un trazo a mano se puede entender de otro modo: lo parecido queda a un toque. */
  let otras = null;
  function ofrecer(q, antes, vs) {
    const xs = parecidas(q, vs); if (!xs.length) return; otras = { xs, antes };
    $('#lAyuda').insertAdjacentHTML('beforeend', `<span class="parecidas" role="group" aria-label="${$t('¿Era otra cosa?')}"><i>${$t('¿Era otra cosa?')}</i>${xs.map((x, i) => { const v = String(x.d ?? x.n ?? 1), n = x.k === 'p' ? $t('Pausa') : GLOSARIO.find(([k]) => k === x.k)[1].find(([z]) => z === v)[1]; return `<button data-l="parecida" data-i="${i}" aria-label="${n}" title="${n}">${chico(x.k, valorDe(x.k, v))}<span>${n}</span></button>`; }).join('')}</span>`);
  }
  function soltarM(si, e) {
    const g = trazoM; trazoM = null; if (!g) return; soltarVa(); encender(); if (g.corre) return soltarHoja(g, e); if (!si || g.dos || (g.recorre && sello?.k === 'mover')) return verMapa();
    g.pts.push(lugarM(e, g)); if (sello && (!g.anda || !libreM(g))) return !g.lejos || g.anda ? sellar(g.a, tocaM(g.pts.at(-1), g.Rs), g.banda) : verMapa(); if (g.anda || Math.hypot(e.clientX - g.x0, e.clientY - g.y0) >= 6) { g.anda = true; g.que = reconocer(g.pts, g.Rs, mapa()); } // un trazo rápido termina al levantar
    if (!g.anda) { const p = document.elementFromPoint(e.clientX, e.clientY)?.closest('#lectura .lp'); return p ? abrirMenuM(p.dataset.w) : verMapa(); }
    if (!g.que?.length) { verMapa(); return decirMapa($t('No reconocí ese trazo. Probá otra vez o tocá la palabra para elegir de la lista.')); }
    const vs = A.poema().versos.filter((v) => !v.corte), antes = JSON.stringify(mapa()); navigator.vibrate?.(6); cambiarMapa((m) => { for (const q of g.que) poner(m, q, vs); }); decirMapa(`${g.que.map(decirMarca).join('. ')}.${g.que[0].k === 'p' ? ` ${g.que[0].n === 1 ? $t('Otra barra encima la hace larga.') : $t('Una barra más la vuelve breve.')}` : ''}`); if (g.que.length === 1) ofrecer(g.que[0], antes, vs);
  }
  caja.addEventListener('pointerup', (e) => { if (e.pointerId === trazoM?.id) soltarM(true, e); }); caja.addEventListener('pointercancel', (e) => { if (e.pointerId === trazoM?.id) soltarM(false, e); });
  /** Cambiar lo que se tiene en la mano. */
  function tomar(x) { olvidar(); const alto = !fila && (sello?.k === 'h') !== (x?.k === 'h'); sello = x; for (const b of caja.querySelectorAll('.glos [data-l=sello]')) b.setAttribute('aria-pressed', sello?.k === b.dataset.k && sello.v === b.dataset.v); caja.classList.toggle('sellando', !!sello && sello.k !== 'mover'); caja.classList.toggle('moviendo', sello?.k === 'mover'); if (alto) verMapa(); decirMapa(); }
  /** La lista de valores de una palabra y de su verso. */
  function abrirMenuM(w) {
    menuM = w; $('.menum')?.remove(); const b = caja.querySelector(`.lp[data-w="${w}"]`), m = mapa(), v = A.poema().versos.find((x) => x.ws?.some((y) => y.id === w)); if (!b || !v) return; const todas = enOrden(A.poema().versos), f = queCubre(m.f, todas, w), h = queCubre(m.h, todas, w), r = queCubre(m.r, todas, w);
    const bt = (k, val, n, on) => `<button data-l="valorm" data-k="${k}" data-v="${val}" aria-pressed="${!!on}">${chico(k, valorDe(k, val))}<span>${n}</span></button>`, fila = (t, xs) => `<p class="rot">${t}</p><div class="opm">${xs.join('')}</div>`, li = (k, q) => fila(`${PARTES[k].n} · ${q ? $t('este tramo') : $t('todo el verso')}`, GLOSARIO.find(([x]) => x === k)[1].map(([v, n]) => bt(k, v, n, q && (k === 'r' ? q.k === v : !q.c && formas(q)[0] === v))));
    const d = document.createElement('div'); d.className = 'menum'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', $t`Cómo decir «${palabra(w)}»`);
    d.innerHTML = `<header><b>«${esc(palabra(w))}»</b><button data-l="menuno" class="cruz" aria-label="${$t('Cerrar')}">${ICONO.x}</button></header>${fila($t('Esta palabra'), [bt('e', '1', $t('Énfasis'), m.e[w])])}${fila($t('Al terminar esta palabra'), [bt('p', '1', $t('Pausa breve'), m.p[w] === 1), bt('p', '2', $t('Pausa larga'), m.p[w] === 2), bt('t', 'baja', $t('El tono baja'), m.t[w] === 'baja'), bt('t', 'queda', $t('Queda en el aire'), m.t[w] === 'queda'), bt('t', 'sube', $t('El tono sube'), m.t[w] === 'sube'), ...(todas.at(-1) !== w ? [bt('u', '1', $t('Unida a la que sigue'), unida(m, A.poema().versos.filter((x) => !x.corte), w))] : [])])}${li('f', f)}${li('h', h)}${li('r', r)}`;
    caja.append(d); for (const x of caja.querySelectorAll('.lp.sel')) x.classList.remove('sel'); b.classList.add('sel');
    const q = b.getBoundingClientRect(), H = innerHeight, abajo = H - q.bottom - 20 > d.offsetHeight || q.top < H / 2; const lado = $('.hojal').getBoundingClientRect().right + 14; if (!fila && innerWidth - lado > 300) { d.style.width = `${Math.min(430, innerWidth - lado - 10)}px`; d.style.left = `${lado}px`; d.style.top = `${ajuste(q.top - 60, 8, H - d.offsetHeight - 8)}px`; return; } // al costado, si hay lugar
    d.style.left = `${ajuste(q.left + q.width / 2 - d.offsetWidth / 2, 8, innerWidth - d.offsetWidth - 8)}px`; d.style.maxHeight = `${Math.max(200, (abajo ? H - q.bottom : q.top) - 24)}px`; d.style.top = `${abajo ? q.bottom + 12 : Math.max(8, q.top - 12 - d.offsetHeight)}px`;
  }
  const ajuste = (x, a, b) => Math.max(a, Math.min(b, x));
  function cerrarMenuM(foco) { const w = menuM; menuM = null; $('.menum')?.remove(); for (const x of caja.querySelectorAll('.lp.sel')) x.classList.remove('sel'); if (foco) caja.querySelector(`.lp[data-w="${w}"]`)?.focus({ preventScroll: true }); }
  /** Elegir un valor lo pone; elegir el que ya está lo quita. */
  function valorM(k, x) {
    const w = menuM, vs = A.poema().versos.filter((v) => !v.corte), v = vs.find((q) => q.ws.some((y) => y.id === w)), ids = v.ws.map((y) => y.id);
    cambiarMapa((m) => {
      if (k === 'e') { if (m.e[w]) delete m.e[w]; else m.e[w] = 1; } else if (k === 'p') { if (m.p[w] === +x) delete m.p[w]; else poner(m, { k, w, n: +x }, vs); } else if (k === 't') { if (m.t[w] === x) delete m.t[w]; else poner(m, { k, w, d: x }, vs); } else if (k === 'u') { const o = enOrden(vs), b = o[o.indexOf(w) + 1]; if (unida(m, vs, w)) desunir(m, vs, w, b); else poner(m, { k, a: w, b }, vs); } else {
        const q = queCubre(m[k], enOrden(vs), w), [a, b] = q ? [q.a, q.b] : [ids[0], ids.at(-1)], [i, j] = LINEA(k) ? valorDe(k, x) : [];
        if (q && (LINEA(k) ? !q.c && q.x === i && q.y === j : q.k === x)) m[k] = m[k].filter((z) => z !== q); else poner(m, LINEA(k) ? { k, v: v.id, a, b, x: i, y: j } : { k, v: v.id, a, b, d: x }, vs);
      }
    });
    abrirMenuM(w);
  }

  // ---------- Leo ----------

  function verLeo() {
    parar(); vista = 'leo'; const p = A.poema(); marcas = marcas.filter((m) => p.versos.some((v) => v.ws?.some((w) => w.id === m.w)));
    caja.className = 'leo leyendo'; caja.innerHTML = `<header>${cerrar()}${pasos()}<span class="rot">${$t('Escucho')}</span><div class="lentes" role="group" aria-label="${$t('Qué escucho en esta lectura')}">${Object.entries(LENTES).map(([k, x]) => `<button data-l="lente" data-k="${k}" aria-pressed="${k === capa}">${x.n}</button>`).join('')}</div></header>
    <div class="poema">${hojaDe(p)}</div>
    <footer>${clave()}<p id="lAyuda"></p><div class="grupo"><button data-l="grabar" class="fuerte"><i class="luz"></i><span></span></button><button data-l="listo"></button>${A.lecturas().length ? `<button data-l="volver">${$t('Lecturas guardadas')}</button>` : ''}</div></footer>`;
    decirLeo(); acomodar(); pintarMarcas(); recordar();
  }
  /** La letra más grande con la que el poema entra entero; si es muy largo, una cómoda en la que ningún verso se parta, y se desliza. */
  function medirLetra() {
    const h = $('.hojal'), z = $('.poema'), g = $('.signos'); if (!h) return; if (h.classList.contains('fila')) { h.style.fontSize = `${letraF}px`; return; } if (g) { g.innerHTML = ''; g.setAttribute('width', 0); g.setAttribute('height', 0); } h.classList.add('midiendo');
    const ancho = (f) => { h.style.fontSize = `${f}px`; return h.scrollWidth <= z.clientWidth - (z.clientWidth < 500 ? 28 : 48); }, entero = (f) => ancho(f) && h.scrollHeight <= z.clientHeight - 8, mayor = (a, b, f) => { while (b - a > 1) { const m = Math.round((a + b) / 2); if (f(m)) a = m; else b = m; } return a; }, tope = z.clientWidth < 500 ? 21 : 25;
    if (entero(19)) h.style.fontSize = `${mayor(19, 44, entero)}px`; else if (ancho(16)) h.style.fontSize = `${mayor(16, tope + 1, ancho)}px`; else { h.classList.remove('midiendo'); h.style.fontSize = `${tope - 2}px`; }
  }
  const flechas = (m) => (m.d ? (m.d > 0 ? '↑' : '↓').repeat(m.g) : '');
  function pintarMarcas() {
    for (const e of caja.querySelectorAll('.leo .lp, .lp')) { const m = marcas.find((x) => x.w === e.dataset.w); e.dataset.f = m ? flechas(m) : ''; e.style.translate = m?.d ? `0 ${-m.d * m.g * 0.11}em` : ''; e.classList.toggle('mas', m?.d > 0); e.classList.toggle('menos', m?.d < 0); e.classList.toggle('aca', m?.d === 0); }
  }
  function decirLeo(t) {
    const x = LENTES[capa]; $('#lAyuda').textContent = t || $t`Tocá la palabra donde sientas algo. Deslizala hacia arriba para pedir ${x.mas}; hacia abajo, ${x.menos}. Tocar una marca la quita.`;
    const g = $('[data-l=grabar]'); g.lastElementChild.textContent = grab ? $t`Terminar ${reloj(grab.t0 ? (performance.now() - grab.t0) / 1000 : 0)}` : $t('Grabar mi voz'); g.classList.toggle('grabando', !!grab); g.disabled = grab === 'espera';
    const l = $('[data-l=listo]'); l.hidden = !!grab; l.disabled = !marcas.length; l.textContent = marcas.length ? $t`Decidir ${nMarcas(marcas.length)}` : $t('Sin marcas todavía');
  }
  function marcar(w, d, g, t) { marcas = marcas.filter((m) => m.w !== w); if (d != null) marcas.push({ w, d, g, ...(t != null ? { t } : {}) }); pintarMarcas(); if (!grab) decirLeo(); recordar(); }
  caja.addEventListener('pointerdown', (e) => {
    const p = e.target.closest('.lp'); if (vista !== 'leo' || !p || e.button || !e.isPrimary || gesto) return; const ya = marcas.find((m) => m.w === p.dataset.w);
    gesto = { p, w: p.dataset.w, x: e.clientX, y: e.clientY, id: e.pointerId, ya, t: grab?.t0 ? Math.round((performance.now() - grab.t0) / 10) / 100 : null, d: 0, g: 0 }; try { p.setPointerCapture(e.pointerId); } catch { /* el puntero ya no está */ } p.classList.add('toca');
  });
  caja.addEventListener('pointermove', (e) => {
    if (!gesto || e.pointerId !== gesto.id) return; const dy = gesto.y - e.clientY, dx = Math.abs(e.clientX - gesto.x); if (!gesto.d && dx > 24 && dx > Math.abs(dy) * 1.5) return soltar(false);
    const z = Math.abs(dy), g = z < 14 ? 0 : z < 48 ? 1 : z < 90 ? 2 : 3, d = g ? Math.sign(dy) : 0; if (g !== gesto.g || d !== gesto.d) { if (g) navigator.vibrate?.(6); gesto.g = g; gesto.d = d; }
    // lo que se corre nunca llega al verso vecino: el renglón reserva ese lugar
    const p = gesto.p; p.style.translate = `0 ${-Math.max(-0.36, Math.min(0.36, dy / 200))}em`; p.dataset.f = d ? (d > 0 ? '↑' : '↓').repeat(g) : ''; p.classList.toggle('mas', d > 0); p.classList.toggle('menos', d < 0);
  });
  function soltar(si) { const q = gesto; gesto = null; if (!q) return; q.p.classList.remove('toca'); if (!si) return pintarMarcas(); if (!q.d && q.ya) return marcar(q.w, null); marcar(q.w, q.d, q.g, q.t); }
  caja.addEventListener('pointerup', (e) => { if (e.pointerId === gesto?.id) soltar(true); }); caja.addEventListener('pointercancel', (e) => { if (e.pointerId === gesto?.id) soltar(false); });

  // ---------- grabar ----------

  async function grabar() {
    if (grab) return grab === 'espera' ? null : grab.rec.stop(); grab = 'espera'; decirLeo();
    let flujo; try { if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) throw new DOMException('', 'NotSupportedError'); flujo = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); } catch (e) {
      grab = null; if (!abierta() || vista !== 'leo') return; return decirLeo(e.name === 'NotFoundError' ? $t('No encontré ningún micrófono. Podés leer y marcar igual.') : $t('El micrófono no se abrió. Si acabás de permitirlo, tocá Grabar otra vez. Dentro de la aplicación de Claude no se puede: abrí Partitura en Safari o en otro navegador. Mientras tanto, podés leer y marcar igual.'));
    }
    if (!abierta() || vista !== 'leo') { flujo.getTracks().forEach((t) => t.stop()); grab = null; return; }
    const trozos = [], rec = new MediaRecorder(flujo), ctx = new (window.AudioContext || window.webkitAudioContext)(), an = ctx.createAnalyser(), b = new Float32Array(an.fftSize = 1024); ctx.createMediaStreamSource(flujo).connect(an);
    marcas = marcas.map(({ t, ...m }) => m); // lo marcado antes de grabar no tiene momento en esta voz
    const g = { rec, flujo, ctx, t0: performance.now(), sirve: true }; grab = g; rec.ondataavailable = (e) => { if (e.data.size) trozos.push(e.data); };
    rec.onstop = async () => { flujo.getTracks().forEach((t) => t.stop()); clearInterval(g.r); grab = null; if (g.sirve) await terminar(new Blob(trozos, { type: rec.mimeType }), ctx); ctx.close(); };
    rec.start(1000); g.r = setInterval(() => { an.getFloatTimeDomainData(b); let s = 0; for (const x of b) s += x * x; const luz = $('.luz'); if (luz) luz.style.scale = 1 + Math.min(1.2, Math.sqrt(s / b.length) * 9); if (vista === 'leo') $('[data-l=grabar] span').textContent = $t`Terminar ${reloj((performance.now() - g.t0) / 1000)}`; if (performance.now() - g.t0 > 6e5) rec.stop(); }, 100);
    decirLeo($t`Leé con calma. Las marcas quedan en el momento en que las tocás.`);
  }
  async function terminar(blob, ctx) {
    if (vista === 'leo') decirLeo($t('Escuchando la grabación…')); const reg = { blob, env: null, dur: null };
    try { // a un solo canal y a una calidad de voz: pesa poco y se puede saltar a cualquier punto
      const d = await ctx.decodeAudioData(await blob.arrayBuffer()), tasa = 22050, off = new OfflineAudioContext(1, Math.ceil(d.duration * tasa), tasa), f = off.createBufferSource(); f.buffer = d; f.connect(off.destination); f.start(); const m = (await off.startRendering()).getChannelData(0);
      reg.env = envolvente(m, tasa); reg.dur = d.duration; reg.blob = new Blob([aWav(m, tasa)], { type: 'audio/wav' });
    } catch { /* se guarda como vino: suena, sin análisis */ }
    await cerrarLectura(reg);
  }
  async function cerrarLectura(reg) {
    const p = A.poema(), mm = A.mapa(), l = { id: id(), fecha: Date.now(), capa, av: p.av, marcas: marcas.map((m) => ({ ...m })), versos: p.versos.map((v) => (v.corte ? { corte: true } : { id: v.id, sang: v.sang || 0, sil: v.sil, pal: v.pal, ws: v.ws.map((w) => ({ id: w.id, x: junto(w), t: w.t, s: signo(w.post) })), ...(hayMapa(mm) ? { m: pideVerso(mm, v, p.versos) } : {}) })), ...(reg ? { voz: true, dur: reg.dur } : {}) };
    if (reg && !(await guardarAudio(l.id, { blob: reg.blob, env: reg.env }))) A.avisar($t('Este navegador no permitió guardar la grabación: dura hasta que cierres la página.'));
    A.guardarLecturas([...A.lecturas(), l]); marcas = []; if (abierta()) verDecido(l.id);
  }

  // ---------- Decido ----------

  async function verDecido(k) {
    parar(); const l = A.lecturas().find((x) => x.id === k) || A.lecturas().at(-1); if (!l) return verLeo(); L = l; vista = 'decido'; sel = null; todas = false; onda = med = null; con = []; audio = null; if (url) URL.revokeObjectURL(url); url = null;
    if (L.voz) { const r = await traerAudio(L.id); if (L !== l || vista !== 'decido') return; if (r) { url = URL.createObjectURL(r.blob); audio = new Audio(url); audio.preload = 'auto'; audio.onended = () => { pintarSonido(); }; audio.onplay = audio.onpause = () => pintarSonido(); onda = r.env; analizar(); } }
    const m = L.marcas.findIndex((x) => !x.hecha); if (m >= 0) irMarca(m, false); dibujar(); recordar();
  }
  const verso = (i) => versos(L)[i], indice = (w) => versos(L).findIndex((v) => v.ws.some((x) => x.id === w));
  function analizar() {
    const vs = versos(L), datos = L.versos.map((v, n) => (v.corte ? null : { sil: v.sil, pal: v.pal, cierre: v.ws.at(-1).s, corte: !!L.versos[n + 1]?.corte, signos: v.ws.map((w) => w.s), m: v.m, pide: Math.sign(L.marcas.filter((m) => v.ws.some((w) => w.id === m.w)).reduce((s, m) => s + m.d * m.g, 0)), busca: A.busca(v.id) })).filter(Boolean);
    const lu = onda && ubicar(onda, datos, L.marcas.filter((m) => m.t != null).map((m) => ({ i: indice(m.w), t: m.t })), L.anclas || {}); med = lu ? medir(onda, lu, datos) : null; con = med && vs.length ? contrastes(med, datos) : [];
  }
  function pregunta(c) {
    const v = verso(c.i), x = LENTES[L.capa];
    switch (c.clase) {
      case 'pidemas': return $t`Pediste ${x.mas} y es de los versos que leíste más bajo. ¿Está ahí, en la voz baja, o el verso todavía no lo sostiene?`;
      case 'pidemenos': return $t`Pediste ${x.menos} y la voz subió. ¿Qué palabra la empuja?`;
      case 'cortedentro': return $t`Te detuviste ${seg(c.d)} después de «${v.ws[c.j].t}», donde no hay signo. ¿Va ahí una coma, un corte de verso o nada?`;
      case 'sesuspende': return $t`Te quedaste ${seg(c.d)} al final, y ahí no hay signo. ¿El corte pide esa pausa, o falta algo?`;
      case 'delargo': return $t('Pasaste casi sin pausa por el final de la frase. ¿Ese signo hace falta?');
      case 'faltapausa': return $t`En tu mapa hay una pausa después de «${v.ws[c.j].t}», y la voz siguió. ¿Sobra en el mapa o falta en la lectura?`;
      case 'separa': return $t`En tu mapa «${v.ws[c.j].t}» va unida a «${v.ws[c.j + 1].t}», y te detuviste ${seg(c.d)} entre las dos. ¿Qué te pidió parar?`;
      case 'nosigue': return $t`En tu mapa este verso sigue sin cortar, y te detuviste ${seg(c.d)} al final. ¿Qué te pidió parar?`;
      case 'mapaalto': return $t('En tu mapa este verso va alto, y es de los que leíste más bajo. ¿Cuál de los dos lo dice mejor?');
      case 'mapabajo': return $t('En tu mapa este verso va bajo, y es de los que leíste más alto. ¿Cuál de los dos lo dice mejor?');
      case 'mapalento': return $t('En tu mapa este verso va más lento, y lo leíste más rápido que los demás. ¿Le falta tiempo?');
      case 'maparapido': return $t('En tu mapa este verso va más rápido, y lo leíste más lento que los demás. ¿Qué lo frena?');
      case 'cima': return $t`Buscabas acá lo más intenso, y tu voz lo puso en el verso ${c.otro + 1}. ¿Cuál de los dos es?`;
    }
  }
  function trazo(i) { // la fuerza de la voz en el verso, con el ancho de lo que duró
    if (!med || !onda) return ''; const x = med[i], larga = Math.max(...med.map((q) => q.dur)), W = Math.max(8, 200 * x.dur / larga), n = Math.max(3, Math.floor(W / 4)), hi = Math.max(...onda) || 1; let b = '';
    for (let k = 0; k < n; k++) { const e = onda.slice(Math.floor((x.a + x.dur * k / n) * HZ), Math.max(1, Math.ceil((x.a + x.dur * (k + 1) / n) * HZ))), h = Math.max(1.5, 30 * Math.sqrt(Math.max(...e, 0) / hi)); b += `<rect x="${k * 4}" y="${(32 - h) / 2}" width="2.6" height="${h}" rx="1.3" data-t="${x.a + x.dur * k / n}"/>`; }
    return `<svg class="onda" width="${n * 4}" height="32" viewBox="0 0 ${n * 4} 32" aria-hidden="true">${b}</svg>`;
  }
  const nivel = (k, v) => (v == null ? '' : CAPAS[k].polar ? `<i style="left:${50 + Math.min(0, v) * 5}%;width:${Math.abs(v) * 5}%"></i>` : `<i style="left:0;width:${v * 10}%"></i>`);
  function mando(k) { const v = A.valor(k, verso(sel.i).id, sel.w); return `<div class="mando"><span>${CAPAS[k].n}</span><button data-l="paso" data-k="${k}" data-d="-1" aria-label="${$t`Menos: ${CAPAS[k].n}`}">–</button><span class="nivel ${CAPAS[k].polar ? 'polar' : ''}" data-k="${k}">${nivel(k, v)}<b>${v == null ? $t('sin marcar') : A.decir(k, v)}</b></span><button data-l="paso" data-k="${k}" data-d="1" aria-label="${$t`Más: ${CAPAS[k].n}`}">+</button></div>`; }
  function tarjeta(i) {
    const v = verso(i), hoy = A.verso(v.id); if (!hoy) return `<div class="tarjeta"><p>${$t('Este verso ya no está en el poema.')}</p></div>`;
    const m = L.marcas.find((x) => x.w === sel.w), viva = hoy.ws.find((w) => w.id === sel.w), x = LENTES[L.capa], ks = todas ? Object.keys(CAPAS) : x.cs, mia = x.cs[0]; let ped = '';
    if (m) { const pal = v.ws.find((w) => w.id === m.w).t, va = A.valor(mia, v.id, sel.w), a = m.d ? A.siguiente(mia, va, m.d, m.g) : null, tope = a != null && va != null && A.decir(mia, a) === A.decir(mia, va); ped = `<p class="pedido">${m.d ? $t`En «${esc(pal)}» pediste ${m.d > 0 ? x.mas : x.menos}.` : $t`Marcaste «${esc(pal)}».`}${m.hecha ? ` <small>${$t('ya decidida')}</small>` : `${a != null && viva && !tope ? ` <button data-l="aplicar" class="fuerte">${$t`${CAPAS[mia].n}: ${A.decir(mia, a)}`}</button>` : ''} <button data-l="dejar">${$t('Dejar como está')}</button>${tope ? `<span class="tope">${m.d > 0 ? $t('Ya está en lo más alto de la escala: lo que falta está en las palabras o en la voz.') : $t('Ya está en lo más bajo de la escala: lo que sobra está en las palabras o en la voz.')}</span>` : ''}`}</p>`; }
    return `<div class="tarjeta">${ped}${viva ? `<p class="sobre">${$t`Valores de «${esc(viva.t)}»`}</p><div class="mandos2">${ks.map(mando).join('')}</div>${todas ? '' : `<button data-l="mas" class="liso">${$t('Más capas')}</button>`}` : `<p>${$t('Esa palabra ya no está. Tocá otra del verso.')}</p>`}${A.fijo() ? '' : `<label>${$t('Reescribir el verso')}<input id="lTx" value="${esc(hoy.ws.map(junto).join(' '))}" enterkeyhint="done" autocomplete="off" spellcheck="true"></label>`}${med ? `<button data-l="aca" class="liso">${$t('El verso empieza donde está sonando ahora')}</button>` : ''}</div>`;
  }
  function dibujar() {
    if (vista !== 'decido') return; const z = $('.poema')?.scrollTop || 0, ls = A.lecturas(), falta = L.marcas.filter((m) => !m.hecha).length; let i = -1;
    const largas = med ? med.reduce((s, x) => s + x.dentro.length + (x.pausa >= 0.5 ? 1 : 0), 0) : 0, res = [med ? $t`${reloj(L.dur)} de lectura, ${largas === 1 ? $t('una pausa larga') : $t`${largas} pausas largas`}` : L.voz ? (audio ? $t('No pude separar los versos en esta grabación.') : $t('La grabación no está en este dispositivo.')) : $t('Lectura sin grabar'), L.av].filter(Boolean).join(' · ');
    caja.className = 'decido'; caja.innerHTML = `<header><button data-l="salir" class="cruz" aria-label="${$t('Cerrar')}" title="${$t('Cerrar')}">${ICONO.x}</button><select id="lCual" aria-label="${$t('Qué lectura')}">${ls.map((x, n) => `<option value="${x.id}" ${x === L || x.id === L.id ? 'selected' : ''}>${$t`Lectura ${n + 1}`}: ${LENTES[x.capa].n.toLowerCase()}, ${A.cuando(x.fecha)}</option>`).reverse().join('')}</select><button data-l="otra">${$t('Leer otra vez')}</button><button data-l="quitar">${$t('Quitar lectura')}</button><span class="hueco"></span><button data-l="deshacer" aria-label="${$t('Deshacer')}" title="${$t('Deshacer')}" ${A.hayAtras() ? '' : 'disabled'}>${ICONO.atras}</button><button data-l="avance">${$t('Guardar avance')}</button></header>
    <div class="poema"><div class="hojal"><p class="dicho">${esc(res)}</p>${L.versos.map((v) => {
      if (v.corte) return '<div class="blanco"></div>'; i++; const hoy = A.verso(v.id), leido = v.ws.map((w) => w.x).join(' '), tx = hoy ? hoy.ws.map(junto).join(' ') : leido, c = con.find((q) => q.i === i), p = med?.[i]?.pausa;
      const pal = (w, x) => { const m = L.marcas.find((q) => q.w === w.id); return `<button class="lp ${m ? (m.d > 0 ? 'mas' : m.d < 0 ? 'menos' : 'aca') : ''} ${m?.hecha ? 'hecha' : ''} ${sel?.i === i && sel.w === w.id ? 'sel' : ''}" data-w="${w.id}" data-f="${m ? flechas(m) : ''}">${esc(x)}</button>`; };
      return `<div class="lr ${sel?.i === i ? 'abierto' : ''} ${hoy ? '' : 'fue'}" data-i="${i}"><button class="nl" data-l="suena" ${med ? '' : 'disabled'} aria-label="${$t`Escuchar desde el verso ${i + 1}`}">${med ? ICONO.va : ''}<small>${i + 1}</small></button><div class="tx" style="padding-left:${(v.sang || 0) * 0.33}em">${(hoy || v).ws.map((w) => pal(w, hoy ? junto(w) : w.x)).join(' ')}${tx !== leido ? `<small class="leiste">${$t`Leíste: ${esc(leido)}`}</small>` : ''}</div>${trazo(i)}${c ? `<p class="preg">${esc(pregunta(c))}</p>` : ''}${sel?.i === i ? `<button data-l="plegar" class="cruz" aria-label="${$t('Cerrar')}" title="${$t('Cerrar')}">${ICONO.x}</button>${tarjeta(i)}` : ''}</div>${p >= 0.5 ? `<div class="pausa" style="height:${Math.min(44, 14 + p * 14)}px"><span>${$t`pausa de ${seg(p)}`}</span></div>` : ''}`;
    }).join('')}</div></div>
    <footer>${audio ? `<div class="fila"><button data-l="play" class="fuerte" aria-label="${$t('Escuchar')}"></button><input type="range" id="lDonde" min="0" max="${L.dur || 1}" step="0.05" value="${audio.currentTime}" aria-label="${$t('Lugar de la grabación')}"><output></output></div>` : ''}${L.marcas.length ? `<div class="fila"><span class="rot">${falta ? $t`Por decidir: ${nMarcas(falta)}` : $t('Marcas decididas')}</span><button data-l="marca" data-d="-1">${$t('Anterior')}</button><button data-l="marca" data-d="1">${$t('Siguiente')}</button></div>` : `<div class="fila"><span class="rot">${$t('Tocá una palabra para cambiar sus valores.')}</span></div>`}</footer>`;
    $('.poema').scrollTop = z; pintarSonido();
  }
  function pintarSonido() {
    cancelAnimationFrame(cuadro); if (!audio || vista !== 'decido' || !$('[data-l=play]')) return; const t = audio.currentTime, va = !audio.paused && !audio.ended, b = $('[data-l=play]'); if (b.dataset.va !== String(va)) { b.dataset.va = va; b.innerHTML = va ? ICONO.para : ICONO.va; }
    const d = $('#lDonde'); if (!d.matches(':active')) d.value = t; $('footer output').textContent = `${reloj(t)} / ${reloj(L.dur || audio.duration || 0)}`;
    if (med) { let k = med.findLastIndex((x) => t >= x.a - 0.05); if (!va && !t) k = -1; for (const r of caja.querySelectorAll('.lr')) { const es = +r.dataset.i === k; if (es && !r.classList.contains('suena') && va) r.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); r.classList.toggle('suena', es); if (es) for (const q of r.querySelectorAll('rect')) q.classList.toggle('ya', +q.dataset.t <= t); } }
    if (va) cuadro = requestAnimationFrame(pintarSonido);
  }
  function sonarDesde(t) { if (!audio) return; audio.currentTime = Math.max(0, t); audio.play().catch(() => A.avisar($t('El navegador no permitió reproducir el sonido.'))); }
  function parar() { cancelAnimationFrame(cuadro); audio?.pause(); }
  function irMarca(n, dib = true) { const m = L.marcas[n]; if (!m) return; sel = { i: indice(m.w), w: m.w }; if (dib) { dibujar(); $('.lr.abierto')?.scrollIntoView({ block: 'center', behavior: 'smooth' }); } }
  const guardarL = () => A.guardarLecturas(A.lecturas().map((x) => (x.id === L.id ? L : x)));

  /** Cierra la tarjeta del verso; el foco vuelve a la palabra. */
  function plegar() { const w = sel?.w; sel = null; todas = false; dibujar(); caja.querySelector(`.lp[data-w="${w}"]`)?.focus({ preventScroll: true }); }

  // ---------- la barra de cada valor se lleva con el dedo ----------

  let barra = null, apretado = false; // barra: {k, el, id, v, x0}
  function llevar(e) {
    const r = barra.el.getBoundingClientRect(), p = CAPAS[barra.k].polar, f = (e.clientX - r.left) / r.width, x = p ? (f - 0.5) * 20 : f * 10, e_ = A.escalera(barra.k).filter((q) => q != null);
    const v = !p && x < -0.6 ? null : e_.reduce((m, q) => (Math.abs(q - x) < Math.abs(m - x) ? q : m)); if (v === barra.v) return;
    barra.v = v; navigator.vibrate?.(5); barra.el.innerHTML = `${nivel(barra.k, v)}<b>${v == null ? $t('sin marcar') : A.decir(barra.k, v)}</b>`;
  }
  caja.addEventListener('pointerdown', (e) => { apretado = true; const el = e.target.closest('.nivel'); if (!el || !sel || e.button || !e.isPrimary) return; barra = { k: el.dataset.k, el, id: e.pointerId, x0: e.clientX, v: undefined }; try { el.setPointerCapture(e.pointerId); } catch { /* el puntero ya no está */ } });
  caja.addEventListener('pointermove', (e) => { if (barra?.id === e.pointerId && (barra.va ||= Math.abs(e.clientX - barra.x0) > 4)) llevar(e); });
  window.addEventListener('pointerup', (e) => { apretado = false; if (barra?.id !== e.pointerId) return; llevar(e); const { k, v } = barra, i = verso(sel.i).id; barra = null; if (v !== A.valor(k, i, sel.w)) A.poner(k, i, sel.w, v); if (med) analizar(); dibujar(); });
  window.addEventListener('pointercancel', (e) => { apretado = false; if (barra?.id === e.pointerId) { barra = null; dibujar(); } });

  // ---------- botones ----------

  let quitando = false;
  const HACER = {
    irmapa: () => { if (!grab) verMapeo(); }, irleo: () => { if (vista !== 'leo') verLeo(); }, parte: (b) => decirMapa(`${PARTES[b.dataset.k].n}. ${PARTES[b.dataset.k].d}${b.dataset.k === 'p' ? ` ${PARTES.u.d}` : ''}`), menuno: () => cerrarMenuM(true),
    sello: (b) => { const { k, v } = b.dataset; cerrarMenuM(); if (!k && lapiz && b.dataset.con === 'touch') { lapiz = false; A.conLapiz(false); } tomar(!k || (sello?.k === k && sello.v === v) ? null : { k, v }); },
    parecida: (b) => { const q = otras.xs[+b.dataset.i], { antes } = otras, vs = A.poema().versos.filter((v) => !v.corte); cambiarMapa((m) => { for (const k in m) delete m[k]; Object.assign(m, JSON.parse(antes)); poner(m, q, vs); }); decirMapa(`${decirMarca(q)}.`); ofrecer(q, antes, vs); },
    amano: () => { cerrarMenuM(); const d = document.createElement('div'); d.className = 'menum amano'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', $t('Cómo se dibuja')); d.innerHTML = `<header><b>${$t('Cómo se dibuja')}</b><button data-l="menuno" class="cruz" aria-label="${$t('Cerrar')}">${ICONO.x}</button></header>${Object.entries(PARTES).map(([k, x]) => { const [, xs] = GLOSARIO.find(([z]) => z === k); return `<div class="como" data-k="${k}"><span>${xs.slice(0, 5).map(([v]) => chico(k, valorDe(k, v))).join('')}</span><p><strong>${k === 'p' ? $t('Pausa') : x.n}.</strong> ${x.d}</p></div>`; }).join('')}`; caja.append(d); menuM = 'amano'; },
    mirar: (b) => { fila = !!b.dataset.v; A.acostado(fila); verMapeo(); },
    letra: (b) => { const z = $('.poema'), c = (z.scrollLeft + z.clientWidth / 2) / z.scrollWidth; letraF = ajuste(Math.round(letraF * (b.dataset.d > 0 ? 1.25 : 0.8)), 11, 46); cerrarMenuM(); acomodar(); z.scrollLeft = c * z.scrollWidth - z.clientWidth / 2; }, valorm: (b) => valorM(b.dataset.k, b.dataset.v),
    signos: () => { const vs = A.poema().versos; cambiarMapa((m) => Object.assign(m, desdeSignos(vs.filter((v) => !v.corte).map((v) => ({ ...v, cierraEstrofa: !!vs[vs.indexOf(v) + 1]?.corte }))))); acomodar(); decirMapa($t('Salió de la puntuación: comas, puntos y preguntas. Es un punto de partida; cambiá lo que tu voz pida distinto.')); },
    borrarmapa: () => { if (!borrando) { borrando = true; return decirMapa(); } cambiarMapa((m) => Object.assign(m, vacio())); },
    salir, grabar, lente: (b) => { capa = b.dataset.k; for (const x of caja.querySelectorAll('[data-l=lente]')) x.setAttribute('aria-pressed', x === b); if (!grab) decirLeo(); recordar(); },
    listo: () => cerrarLectura(null), volver: () => { if (!grab) verDecido(); }, otra: () => { capa = L.capa; marcas = []; verLeo(); },
    quitar: async (b) => { if (!quitando) { quitando = true; b.textContent = $t('Tocá otra vez para quitar'); return; } const k = L.id; A.guardarLecturas(A.lecturas().filter((x) => x.id !== k)); L = null; await borrarAudio(k); if (A.lecturas().length) verDecido(); else verLeo(); },
    plegar, deshacer: () => { A.deshacer(); if (vista === 'mapa') { cerrarMenuM(); verMapa(); decirMapa(); } else dibujar(); }, avance: () => A.avance(),
    play: () => { if (audio.paused) sonarDesde(audio.currentTime >= (L.dur || audio.duration) - 0.05 ? 0 : audio.currentTime); else audio.pause(); }, suena: (b) => { const x = med?.[+b.closest('.lr').dataset.i]; if (x) sonarDesde(x.a - 0.08); },
    paso: (b) => { const v = verso(sel.i).id, k = b.dataset.k; A.poner(k, v, sel.w, A.siguiente(k, A.valor(k, v, sel.w), +b.dataset.d, 1)); if (med) analizar(); dibujar(); caja.querySelector(`[data-l=paso][data-k="${k}"][data-d="${b.dataset.d}"]`)?.focus({ preventScroll: true }); },
    aplicar: () => { const m = L.marcas.find((x) => x.w === sel.w), v = verso(sel.i).id, k = LENTES[L.capa].cs[0]; A.poner(k, v, sel.w, A.siguiente(k, A.valor(k, v, sel.w), m.d, m.g)); m.hecha = true; guardarL(); if (med) analizar(); dibujar(); },
    dejar: () => { L.marcas.find((x) => x.w === sel.w).hecha = true; guardarL(); dibujar(); }, mas: () => { todas = true; dibujar(); },
    marca: (b) => { const n = L.marcas.length, orden = L.marcas.map((m, k) => [indice(m.w) * 100 + verso(indice(m.w)).ws.findIndex((w) => w.id === m.w), k]).sort((x, y) => x[0] - y[0]).map((x) => x[1]), ya = orden.indexOf(L.marcas.findIndex((m) => m.w === sel?.w)); irMarca(orden[(ya < 0 ? (b.dataset.d > 0 ? 0 : n - 1) : ya + +b.dataset.d + n) % n]); },
    aca: () => { (L.anclas ||= {})[sel.i] = Math.round(audio.currentTime * 100) / 100; for (const k in L.anclas) if ((+k < sel.i && L.anclas[k] >= L.anclas[sel.i]) || (+k > sel.i && L.anclas[k] <= L.anclas[sel.i])) delete L.anclas[k]; guardarL(); analizar(); dibujar(); A.avisar($t`El verso ${sel.i + 1} empieza en ${reloj(L.anclas[sel.i])}. Los demás se acomodaron.`); },
  };
  caja.addEventListener('click', (e) => {
    const s = e.target.closest('[data-l=sello]'); if (s) s.dataset.con = e.pointerType || '';
    const b = e.target.closest('[data-l]'); if (b) { if (b.dataset.l !== 'quitar') quitando = false; return HACER[b.dataset.l](b); }
    // en el mapa, sin puntero, Enter abre la lista
    const p = e.target.closest('.lp'); if (vista === 'mapa' && p && !e.detail) return abrirMenuM(p.dataset.w); if (vista !== 'decido') return; if (!p) { if (sel && e.target.closest('.poema') && !e.target.closest('.lr.abierto')) plegar(); return; } const i = +p.closest('.lr').dataset.i; sel = sel?.i === i && sel.w === p.dataset.w ? null : { i, w: p.dataset.w }; dibujar(); $('.lr.abierto')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  });
  // si se sale del campo tocando un botón, ese toque llega primero y recién después se redibuja
  caja.addEventListener('change', (e) => { if (e.target.id === 'lCual') return verDecido(e.target.value); if (e.target.id === 'lTx' && e.target.value.trim()) { A.reescribir(verso(sel.i).id, e.target.value); const h = A.verso(verso(sel.i).id); if (!h.ws.some((w) => w.id === sel.w)) sel.w = h.ws[0].id; if (apretado) window.addEventListener('pointerup', () => setTimeout(dibujar), { once: true }); else setTimeout(dibujar); } });
  caja.addEventListener('input', (e) => { if (e.target.id === 'lDonde' && audio) { audio.currentTime = +e.target.value; pintarSonido(); } });
  caja.addEventListener('keydown', (e) => {
    if (e.target.classList?.contains('friso') && /^(Arrow(Left|Right)|Home|End)$/.test(e.key)) { e.preventDefault(); const z = $('.poema'); z.scrollLeft = e.key === 'Home' ? 0 : e.key === 'End' ? z.scrollWidth : z.scrollLeft + (e.key === 'ArrowRight' ? 1 : -1) * z.clientWidth * 0.3; return; }
    if (e.target.id === 'lTx' && e.key === 'Enter') { e.preventDefault(); return e.target.blur(); }
    const p = e.target.closest?.('.lp'); if (vista !== 'leo' || !p) return; const m = marcas.find((x) => x.w === p.dataset.w), t = grab?.t0 ? (performance.now() - grab.t0) / 1000 : null; // con teclado: flechas para pedir más o menos
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); return m ? marcar(p.dataset.w, null) : marcar(p.dataset.w, 0, 0, t); }
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); const n = Math.max(-3, Math.min(3, (m ? m.d * m.g : 0) + (e.key === 'ArrowUp' ? 1 : -1))); marcar(p.dataset.w, Math.sign(n), Math.abs(n), t); }
  });
  document.addEventListener('keydown', (e) => { if (e.key !== 'Escape' || !abierta() || e.defaultPrevented) return; if (gesto) soltar(false); else if (trazoM) soltarM(false); else if (menuM) cerrarMenuM(true); else if (sello && vista === 'mapa') tomar(null); else if (sel && vista === 'decido') { sel = null; dibujar(); } else salir(); });
  window.addEventListener('resize', () => { if (abierta() && (vista === 'leo' || vista === 'mapa')) { cerrarMenuM(); acomodar(); } }); document.fonts?.ready.then(() => { if (abierta() && (vista === 'leo' || vista === 'mapa')) acomodar(); });

  function salir() { if (grab && grab !== 'espera') { grab.sirve = false; grab.rec.stop(); } gesto = null; parar(); const era = vista === 'leo' ? marcas : []; caja.hidden = true; vista = ''; marcas = era; A.recordar(null); A.alSalir(); }
  return {
    abrir(x) { caja.hidden = false; if (x) { capa = LENTES[x.capa] ? x.capa : 'tension'; marcas = x.marcas || []; } if (x?.vista === 'decido') verDecido(x.L); else if (x?.vista === 'leo') verLeo(); else verMapeo(); },
    abierta,
  };
}
