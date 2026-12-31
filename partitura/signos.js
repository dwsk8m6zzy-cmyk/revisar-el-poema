// Los signos del mapa de lectura: cómo se llaman, dónde se dibujan y cómo se ven. Los comparten la pantalla (lectura.js), la hoja en PDF y el ejemplo (hojamapa.js).
// Módulo puro (sin DOM): recibe los renglones ya ubicados y devuelve trazos.
import { $t } from './idioma.js';
import { altura, enOrden } from './mapa.js';

export const VOL = ['', $t('bajo'), $t('medio'), $t('alto')], ALT = ['', $t('grave'), $t('medio'), $t('agudo')], TONOS = { sube: $t('la voz sube'), baja: $t('la voz baja'), queda: $t('la voz queda en el aire') };
export const PARTES = {
  f: { n: $t('Volumen'), d: $t('Arriba del verso. Una línea alta pide más volumen; una baja, menos. Puede subir y bajar las veces que quieras en un solo trazo, como una cordillera.') },
  h: { n: $t('Tono'), d: $t('Qué tan grave o aguda va la voz. En la vista horizontal tiene su franja, encima del volumen, y se dibuja igual: de corrido.') },
  r: { n: $t('Velocidad'), d: $t('Sobre las palabras; en la vista horizontal, debajo. En ondas, más lento; derecha, más rápido. Si en un mismo trazo pasa de ondas a recta, o al revés, la velocidad cambia de a poco.') },
  e: { n: $t('Énfasis'), d: $t('Subrayá la palabra que más pesa, o rodeala. Una o dos por verso: si todo pesa, nada pesa.') },
  p: { n: $t('Pausa y unión'), d: $t('Una barra vertical entre dos palabras o al final: pausa breve. Otra barra encima: pausa larga. Una más: vuelve a breve.') },
  t: { n: $t('Cadencia'), d: $t('Cómo termina la voz en una palabra. Cruzala con una línea inclinada: hacia arriba, sube, como en una pregunta; hacia abajo, baja y cierra. Con una línea recta, queda en el aire. El signo aparece al lado, sin tapar la palabra.') },
  u: { n: $t('Unir'), d: $t('Una curva por debajo, de una palabra a otra: se leen de una vez, sin separarlas. Puede ser dentro de un verso, o del final de uno al comienzo del próximo.') },
};
export const VEL = { lenta: $t('más lento'), rapida: $t('más rápido'), acelera: $t('de lento a rápido'), frena: $t('de rápido a lento') };
/** El glosario: todos los signos, por familia. Cada uno es también una herramienta: se toca y después se desliza por las palabras. */
export const GLOSARIO = [
  ['f', [['1,1', $t('Bajo')], ['2,2', $t('Medio')], ['3,3', $t('Alto')], ['1,3', $t('Crece')], ['3,1', $t('Decrece')]]],
  ['h', [['1,1', $t('Grave')], ['2,2', $t('Medio')], ['3,3', $t('Agudo')], ['1,3', $t('Sube')], ['3,1', $t('Baja')]]],
  ['r', [['lenta', $t('Más lento')], ['rapida', $t('Más rápido')]]],
  ['p', [['1', $t('Breve')], ['2', $t('Larga')]]], ['u', [['1', $t('Unir')]]],
  ['e', [['1', $t('Énfasis')]]],
  ['t', [['sube', $t('Sube')], ['baja', $t('Baja')], ['queda', $t('Queda en el aire')]]],
];
export const LINEA = (k) => k === 'f' || k === 'h', valorDe = (k, v) => (LINEA(k) ? v.split(',').map(Number) : k === 'p' ? +v : v);
/** Con qué signos del glosario se lee una marca de volumen o de tono. */
export const formas = (q) => { if (q.c) return ['1,3', '3,1']; const [x, y] = [Math.round(q.x), Math.round(q.y)]; return [q.x === q.y ? `${x},${x}` : q.x < q.y ? '1,3' : '3,1']; };
/** Una curva que pasa por todos los puntos sin inventar cumbres entre ellos (cúbica monótona). ps: [[lugar, valor]]. */
export function suave(ps) {
  const z = ps.filter((p, i) => !i || p[0] - ps[i - 1][0] > 1e-6), n = z.length; if (n < 2) return () => z[0]?.[1] ?? 1; const d = z.slice(1).map((p, i) => (p[1] - z[i][1]) / (p[0] - z[i][0]));
  const m = z.map((_, i) => (!i ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]))); if (n > 2) { m[0] *= 0.6; m[n - 1] *= 0.6; }
  return (x) => { let i = z.findIndex((p) => p[0] >= x); if (i < 0) i = n - 1; i = Math.max(1, i); const [a, y] = z[i - 1], [b, w] = z[i], h = b - a, t = Math.max(0, Math.min(1, (x - a) / h)), u = t * t, c = u * t; return (2 * c - 3 * u + 1) * y + (c - 2 * u + t) * h * m[i - 1] + (3 * u - 2 * c) * w + (c - u) * h * m[i]; };
}
/** Cada signo, en una unidad de letra (em) con origen a la izquierda, en la línea media de la palabra. */
/** La cadencia se dibuja atravesando la palabra, pero su signo va después, sin tocarla. */
export const curva = { sube: 'M0 .3C.45 .3 .8 .1 1 -.45M.72 -.3L1 -.45 1.1 -.14', baja: 'M0 -.3C.45 -.3 .8 -.1 1 .45M.72 .3L1 .45 1.1 .14', queda: 'M0 0H1.1' };
export const cuna = (x0, x1, y0, y1, a, b) => { const g = [0, 0.05, 0.11, 0.19]; const h = (z) => g[Math.floor(z)] + (g[Math.ceil(z)] - g[Math.floor(z)]) * (z % 1); return `M${x0} ${y0 - h(a) / 2}L${x1} ${y1 - h(b) / 2}V${y1 + h(b) / 2}L${x0} ${y0 + h(a) / 2}Z`; };
/** La velocidad es una sola línea: cuanto más ondea, más lento. De i a j: qué parte del recorrido entero es, si pasa por varios renglones. */
export const ONDEA = { lenta: () => 1, rapida: () => 0, acelera: (t) => Math.max(0, 1 - 1.5 * t), frena: (t) => Math.max(0, 1.5 * t - 0.5) };
export function rapidez(k, x0, x1, y, i = 0, j = 1, paso = 0.42) {
  const n = Math.max(2, Math.round((x1 - x0) / paso)), d = (x1 - x0) / n; let c = `M${x0} ${y}`, a = 0;
  for (let m = 0; m < n; m++) { a = ONDEA[k](i + ((j - i) * (m + 0.5)) / n); c += a > 0.06 ? `q${d / 2} ${(m % 2 ? 0.28 : -0.28) * a} ${d} 0` : `h${d}`; }
  return c + (a <= 0.06 && j === 1 ? `M${x1 - 0.42} ${y - 0.14}l.17 .14-.17 .14M${x1 - 0.2} ${y - 0.14}l.2 .14-.2 .14` : '');
}
/** El dibujo chico de un botón. */
export const glifo = (k, v) => (k === 'h' ? [{ d: `M0 ${0.8 - v[0] * 0.4}L1.8 ${0.8 - v[1] * 0.4}` }, { d: `M0 ${0.8 - v[0] * 0.4}h0M1.8 ${0.8 - v[1] * 0.4}h0`, c: 'pt', an: 0.24 }]
  : k === 'f' ? [{ d: cuna(0, 1.8, 0.7 - v[0] * 0.35, 0.7 - v[1] * 0.35, v[0], v[1]), c: 'll', lleno: true }] : k === 'r' ? [{ d: rapidez(v, 0, 1.8, 0, 0, 1, 0.36) }] : k === 'e' ? [{ d: 'M.1 .1H1.7', an: 0.16 }]
    : k === 'p' ? [{ d: v === 2 ? 'M.75 -.5V.5M1.05 -.5V.5' : 'M.9 -.5V.5' }] : k === 't' ? [{ d: curva[v], x: 0.35 }] : [{ d: 'M0 -.35H.65M1.15 -.35H1.8', o: 0.45 }, { d: 'M.3 -.08C.5 .5 1.3 .5 1.5 -.08' }]);
export const chico = (k, v) => `<svg class="sg" viewBox="-.2 -.75 2.2 1.5">${glifo(k, v).map((g) => `<path ${g.c ? `class="${g.c}"` : ''} ${g.x ? `transform="translate(${g.x} 0)"` : ''} ${g.o || (g.an && !g.c) ? `style="${g.o ? `opacity:${g.o}` : `stroke-width:${g.an}`}"` : ''} d="${g.d}"/>`).join('')}</svg>`;
/** Qué signos tiene un mapa: [[familia, valor, nombre]], para dar su clave y nada más que esa. */
export function presentes(m) {
  const hay = (k, v) => (LINEA(k) ? (m[k] || []).some((q) => formas(q).includes(v)) : k === 'r' ? m.r.some((q) => q.k === v) : k === 'p' ? Object.values(m.p).includes(+v) : k === 't' ? Object.values(m.t).includes(v) : k === 'u' ? (m.u || []).length + Object.keys(m.s).length > 0 : Object.keys(m[k]).length > 0);
  return GLOSARIO.flatMap(([k, xs]) => { const vs = k === 'r' ? Object.entries(VEL).map(([v, n]) => [v, n[0].toUpperCase() + n.slice(1)]) : xs; return vs.filter(([v]) => hay(k, v)).map(([v, n]) => [k, v, vs.length > 1 && k !== 'r' ? `${k === 'p' ? $t('Pausa') : PARTES[k].n}: ${n.toLowerCase()}` : n]); });
}
/** Vertical: cuánto lugar pide cada renglón, en unidades de letra: arriba, el tono y el volumen; abajo, el énfasis, la unión y la velocidad. Todos los renglones miden lo mismo. */
export function aire(m, versos, conh) {
  const ids = enOrden(versos), vs = versos.filter((v) => v.ws?.length), hay = (q, v) => ids.indexOf(q.a) <= ids.indexOf(v.ws.at(-1).id) && ids.indexOf(q.b) >= ids.indexOf(v.ws[0].id);
  return { arriba: conh ? 2 : 1, abajo: vs.reduce((s, v, i) => { const u = (m.u || []).some((q) => hay(q, v)) || m.s[v.id] || (i && m.s[vs[i - 1].id]), e = v.ws.some((w) => m.e[w.id]), r = m.r.some((q) => hay(q, v)); return Math.max(s, (e ? 0.14 : 0) + (u ? 0.5 : 0) + (r ? 0.52 : 0)); }, 0.56) };
}
/** Cuánto se separa una palabra de la que sigue para que entren su pausa y su flecha. */
export const margen = (m, w, fila, sigue = true) => (fila ? (m.t[w] && sigue ? 1.36 : 0.14) : (m.p[w] ? (m.p[w] === 2 ? 0.5 : 0.3) : 0) + (m.t[w] ? 1.32 : 0) - 0.02);

// ---------- del mapa a los trazos ----------

/** Una línea de volumen o de tono, renglón por renglón: [{ R, a, b, val, nudos }]; val(x) es el valor en ese lugar; nudos, donde dobla. */
export function serie(q, ids, de) {
  const i = ids.indexOf(q.a), j = ids.indexOf(q.b); if (i < 0 || j < i) return []; const zs = ids.slice(i, j + 1).map((w) => de.get(w)); if (zs.some((z) => !z)) return [];
  const rs = [...new Set(zs.map((z) => z.R))], ps = []; let ac = 0; for (const R of rs) { const h = zs.filter((z) => z.R === R).map((z) => z.z), a = Math.min(...h.map((z) => z.x0)), b = Math.max(...h.map((z) => z.x1)); ps.push({ R, a, b, ac }); ac += b - a; }
  const lugar = (u) => { const n = Math.min(zs.length - 1, Math.floor(u)), { R, z } = zs[n], p = ps.find((x) => x.R === R); return p.ac + z.x0 - p.a + (u - n) * (z.x1 - z.x0); }, puntos = [[0, q.x], ...(q.c || []).map(([u, v]) => [lugar(u), v]), [ac, q.y]], f = suave(puntos);
  return ps.map((p) => ({ ...p, val: (x) => f(p.ac + x - p.a), nudos: puntos.map(([s, v]) => [s - p.ac + p.a, v]).filter(([x]) => x >= p.a - 0.5 && x <= p.b + 0.5) }));
}
/** Los puntos de una línea, con sus alturas, para dibujarla. */
export const recorre = (t, paso) => { const n = Math.max(1, Math.ceil((t.b - t.a) / paso)); return Array.from({ length: n + 1 }, (_, i) => { const x = t.a + ((t.b - t.a) * i) / n; return [x, t.val(x)]; }); };
const GROSOR = [0, 0.05, 0.11, 0.19], grosor = (v) => { const z = Math.max(1, Math.min(3, v)), i = Math.min(2, Math.floor(z)); return GROSOR[i] + (GROSOR[i + 1] - GROSOR[i]) * (z - i); };
export function linea(q, k, ids, de) {
  return serie(q, ids, de).flatMap((t) => {
    const { R } = t, em = R.em, ps = recorre({ ...t, a: t.a + 0.06 * em, b: t.b - 0.06 * em }, q.c ? 0.2 * em : Infinity), xy = (x, y) => `${x.toFixed(1)} ${y.toFixed(1)}`;
    if (k === 'h') return [{ c: 'alt', an: 0.075 * em, d: `M${ps.map(([x, v]) => xy(x, altura(R, k, v))).join('L')}` }, { c: 'alt', an: 0.22 * em, d: t.nudos.filter(([x, v], i, a) => !i || i === a.length - 1 || ((v - a[i - 1][1]) * (a[i + 1][1] - v) <= 0 && x - a[i - 1][0] > 0.4 * em)).map(([x, v]) => `M${xy(Math.max(t.a + 0.1 * em, Math.min(t.b - 0.1 * em, x)), altura(R, k, v))}h0`).join('') }];
    return [{ c: 'll vol', an: 0.03 * em, d: `M${ps.map(([x, v]) => xy(x, altura(R, k, v) - (grosor(v) * em) / 2)).join('L')}L${ps.reverse().map(([x, v]) => xy(x, altura(R, k, v) + (grosor(v) * em) / 2)).join('L')}Z` }];
  });
}
/** El medio del espacio que sigue a una palabra, o a su flecha si la tiene; al final del verso, cerca de ella. */
const hueco = (R, z, ya = 0) => { const n = R.ws[R.ws.indexOf(z) + 1]; return z.fin || !n ? ya + 0.32 * R.em : (n.x0 - z.x1 + ya) / 2; };
/**
 * El mapa dibujado sobre el poema: qué se traza y dónde. m: el mapa; versos: los del poema; Rs: los renglones ya ubicados, [{ em, b0, b1, fila, h, ws: [{ w, x0, x1, fin }] }].
 * todo: también el énfasis (en pantalla lo lleva la palabra, para que se corra con ella). ancho: cuánto ocupa una palabra escrita.
 * Devuelve [{ d, c, an }] en el lugar final, [{ d, c, x, y, e }] en unidades de letra con origen en x, y, o [{ t, c, x, y }].
 */
export function trazos(m, versos, Rs, todo = true, ancho = (t) => t.length * 6.6 + 10) {
  const de = new Map(Rs.flatMap((R) => R.ws.map((z) => [z.w, { R, z }]))), out = [], T = (R, x, y, d, c = '') => out.push({ d, c, x, y, e: R.em });
  const conU = new Set(); const ids = enOrden(versos), tramo = (q, f) => { const i = ids.indexOf(q.a), j = ids.indexOf(q.b); if (i < 0 || j < i) return; const zs = ids.slice(i, j + 1).map((w) => de.get(w)).filter(Boolean), rs = [...new Set(zs.map((z) => z.R))], anchos = rs.map((R) => { const h = zs.filter((z) => z.R === R).map((z) => z.z); return [Math.min(...h.map((z) => z.x0)), Math.max(...h.map((z) => z.x1))]; }), tot = anchos.reduce((s, [a, b]) => s + b - a, 0); let ac = 0; rs.forEach((R, n) => { const [a, b] = anchos[n]; f(R, a, b, ac / tot, (ac += b - a) / tot); }); };
  for (const R of Rs) R.enf = R.ws.some((z) => m.e[z.w]);
  const pegados = Object.keys(m.s).map((v) => { const vs = versos.filter((x) => x.ws?.length), k = vs.findIndex((x) => x.id === v), w = vs[k]?.ws.at(-1)?.id; return { a: w, b: ids[ids.indexOf(w) + 1] }; }).filter((q) => q.a && q.b);
  for (const q of [...(m.u || []), ...pegados]) tramo(q, (R, a, b, i, j) => { // la curva sale del medio de la primera y llega al medio de la última; si cambia de renglón, queda abierta
    conU.add(R); const em = R.em, mz = (w) => { const z = de.get(w).z; return (z.x0 + z.x1) / 2; }, x0 = i < 1e-6 ? mz(q.a) : a - 0.45 * em, x1 = j > 1 - 1e-6 ? mz(q.b) : b + 0.6 * em, an = (x1 - x0) / em, h = Math.min(0.5, 0.28 + 0.03 * an), c = Math.min(0.3 * an, 1.2), y = -0.1;
    T(R, x0, R.b1 + R.em * (R.fila ? 0 : R.enf ? 0.32 : 0.2), `M0 ${i < 1e-6 ? y : y + 0.75 * h}C${i < 1e-6 ? c * 0.6 : c} ${y + h} ${an - (j > 1 - 1e-6 ? c * 0.6 : c)} ${y + h} ${an} ${j > 1 - 1e-6 ? y : y + 0.75 * h}`, 'uni');
  });
  for (const k of ['h', 'f']) for (const q of m[k] || []) out.push(...linea(q, k, ids, de));
  for (const q of m.r) { let dicho = false; tramo(q, (R, a, b, i, j) => { // la palabra va escrita al lado del signo, donde entre
    const t = VEL[q.k], an = ancho(t), va = !dicho && b - a > an + R.em * 1.3, x = va ? a + an : a, y = R.b1 + R.em * (R.fila ? 0.62 : (R.enf ? 0.42 : 0.3) + (conU.has(R) ? 0.5 : 0)); // debajo del subrayado y de la unión, si los hay
    if (va) { dicho = true; out.push({ t, c: 'dice', x: a + 2, y: y + 4 }); }
    T(R, x, y, rapidez(q.k, 0.1, (b - x) / R.em - 0.1, 0, i, Math.abs(j - 1) < 1e-6 ? 1 : j), 'vel');
  }); }
  if (todo) for (const w in m.e) { const q = de.get(w); if (q) T(q.R, q.z.x0, q.R.b1 - q.R.em * 0.02, `M.1 0H${(q.z.x1 - q.z.x0) / q.R.em - 0.1}`, 'enf'); }
  for (const w in m.t) { const q = de.get(w); if (q) T(q.R, q.z.x1 + q.R.em * 0.2, (q.R.b0 + q.R.b1) / 2, curva[m.t[w]], 'ton'); }
  for (const w in m.p) { const q = de.get(w); if (q) T(q.R, q.z.x1 + hueco(q.R, q.z, m.t[w] ? 1.3 * q.R.em : 0) - (m.p[w] === 2 ? 0.11 * q.R.em : 0), (q.R.b0 + q.R.b1) / 2, m.p[w] === 2 ? 'M0 -.62V.62M.22 -.62V.62' : 'M0 -.62V.62', 'pau'); }
  return out;
}
/** Lo mismo, para la pantalla. */
export const enTrazos = (xs) => xs.map((o) => (o.t ? `<text class="${o.c}" x="${o.x}" y="${o.y}">${o.t}</text>` : `<path class="${o.c}" ${o.e ? `transform="translate(${o.x} ${o.y}) scale(${o.e})"` : `style="stroke-width:${o.an}"`} d="${o.d}"/>`)).join('');
