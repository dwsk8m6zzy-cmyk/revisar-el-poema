// Las hojas para enviar: lo que queda después de leer un texto que no es propio. Un comentario, para un compañero; una devolución, para un alumno;
// un procedimiento, de un texto de referencia, para usar en lo propio. Tres partes cortas cada una. Módulo puro (sin DOM).
// Se guardan en doc.hojas[modo][parte] = { t: lo escrito, ws: las palabras marcadas }. No son parte del poema: los avances no las tocan.
import { $t } from './idioma.js';

/** n: cómo se llama; de: sobre qué; partes: k, t: el título en la hoja, q: la pregunta, pide: qué hacer, ley: lo que conviene saber, después de escribir. */
export const HOJA = {
  comentar: { n: $t('Comentario'), partes: [
    { k: 'quedo', t: $t('Lo que me quedó'), q: $t('¿Qué te quedó del poema?'), pide: $t('Marcá el verso o las palabras que te llevaste, y contá qué te pasó ahí.'), ley: $t('Contar lo que te pasó al leer ayuda más que decir si está bien.') },
    { k: 'detuvo', t: $t('Dónde me detuve'), q: $t('¿Dónde te detuviste?'), pide: $t('Marcá un lugar donde volviste atrás, dudaste o perdiste el hilo. Si no hubo, seguí.'), ley: $t('La duda de quien lee no es una falla: es un dato para quien escribe.') },
    { k: 'pregunto', t: $t('Me pregunto'), q: $t('¿Qué te gustaría preguntarle?'), pide: $t('Hacé una pregunta que no esconda un consejo. Si sale de un lugar del poema, marcalo.'), ley: $t('Una pregunta abierta deja el poema en manos de quien lo escribió.') }] },
  orientar: { n: $t('Devolución'), partes: [
    { k: 'funciona', t: $t('Lo que funciona'), q: $t('¿Qué funciona, y por qué?'), pide: $t('Marcá el lugar mejor logrado y decí qué produce.'), ley: $t('Lo que se nombra se puede volver a hacer a propósito.') },
    { k: 'pregunta', t: $t('Una pregunta'), q: $t('¿Qué le preguntarías para que lo descubra?'), pide: $t('Marcá el lugar y preguntá sin dar la respuesta.'), ley: $t('Lo que se descubre se recuerda más que lo que se corrige.') },
    { k: 'probar', t: $t('Para probar'), q: $t('¿Qué sola cosa le propondrías probar?'), pide: $t('Marcá dónde y proponé una prueba corta: sacar, mover, cambiar o leer en voz alta.'), ley: $t('Una sola cosa se prueba. Cinco, se olvidan.') }] },
  leer: { n: $t('Procedimiento'), partes: [
    { k: 'efecto', t: $t('Qué produce'), q: $t('¿Qué te produce, y en qué lugar?'), pide: $t('Marcá el lugar exacto y decí qué sentís ahí.'), ley: $t('Primero el efecto: sin él, un recurso es solo un nombre.') },
    { k: 'hecho', t: $t('Cómo está hecho'), q: $t('¿Cómo lo consigue?'), pide: $t('Marcá las palabras que lo producen y contalo por pasos, como una receta.'), ley: $t('Un procedimiento se entiende cuando se puede contar en pasos.') },
    { k: 'mio', t: $t('Para un texto mío'), q: $t('¿Cómo lo usarías en un texto tuyo?'), pide: $t('Escribí la consigna que te darías: qué hacer, dónde y para qué.'), ley: $t('No se copia el verso: se toma la manera de hacerlo.') }] },
};
/** En pantalla, el color de cada parte; en la hoja, siempre sobre blanco. */
export const COLOR_H = [['var(--sonido)', '#317a4d'], ['var(--energia)', '#c8443a'], ['var(--metrica)', '#356aac']], LARGO = 2000;

export function parteDe(d, modo, k) { const x = d.hojas?.[modo]?.[k]; return { t: typeof x?.t === 'string' ? x.t : '', ws: Array.isArray(x?.ws) ? x.ws.filter((w) => typeof w === 'string') : [] }; }
function poner(d, modo, k, { t, ws }) {
  const h = (d.hojas ||= {}), m = (h[modo] ||= {}); if (t || ws.length) m[k] = { ...(t ? { t } : {}), ...(ws.length ? { ws } : {}) }; else delete m[k];
  if (!Object.keys(m).length) delete h[modo]; if (!Object.keys(h).length) delete d.hojas;
}
export const escribirEn = (d, modo, k, t) => poner(d, modo, k, { ...parteDe(d, modo, k), t: t.slice(0, LARGO) });
/** Marca o borra palabras en una parte. ids: todas las del poema, en orden. Las que ya no están se van. */
export function subrayar(d, modo, k, ws, pon, ids) { const x = parteDe(d, modo, k), S = new Set(x.ws); for (const w of ws) if (pon) S.add(w); else S.delete(w); poner(d, modo, k, { t: x.t, ws: ids.filter((w) => S.has(w)) }); }
/** Cuántas partes tienen algo escrito. */
export const escritas = (d, modo) => (HOJA[modo]?.partes || []).filter((p) => parteDe(d, modo, p.k).t.trim()).length;
/** Una copia que llega con el mismo poema completa lo que acá falta; nunca reemplaza lo que ya está escrito. */
export function sumarHojas(d, otras) { let n = 0; for (const [m, { partes }] of Object.entries(HOJA)) for (const { k } of partes) { const x = parteDe({ hojas: otras }, m, k), y = parteDe(d, m, k); if ((x.t || x.ws.length) && !y.t && !y.ws.length) { poner(d, m, k, x); n++; } } return n; }

const dicha = (w) => `${w.pre || ''}${w.t}${w.post || ''}`, sinBorde = (t) => t.replace(/^[«»"“”(\s,;:.—–-]+|[«»"“”)\s,;:.—–-]+$/g, '');
/** Las partes seguidas de cada verso que están marcadas: [{ v: cuál, a, b: desde y hasta qué palabra, t }]. versos: [{ ws: [{ id, t, pre, post }] }]. */
export function lugares(ws, versos) {
  const S = new Set(ws), out = []; versos.forEach((f, v) => { let u = null; f.ws.forEach((w, i) => { if (!S.has(w.id)) { u = null; return; } if (!u) out.push((u = { v, a: i, b: i })); u.b = i; }); });
  return out.map((q) => ({ ...q, t: sinBorde(versos[q.v].ws.slice(q.a, q.b + 1).map(dicha).join(' ')) })).filter((q) => q.t);
}
/** «la silla sola» (verso 5). Si son versos seguidos y enteros, van juntos: versos 5 a 7. */
export function decirLugar(ws, versos) {
  const ls = lugares(ws, versos), entero = (q) => q.a === 0 && q.b === versos[q.v].ws.length - 1; if (!ls.length) return '';
  if (ls.length > 1 && ls.every(entero) && ls.at(-1).v - ls[0].v === ls.length - 1) return $t`Versos ${ls[0].v + 1} a ${ls.at(-1).v + 1}`;
  const g = []; for (const q of ls) { if (g.at(-1)?.v === q.v) g.at(-1).ts.push(q.t); else g.push({ v: q.v, ts: [q.t] }); } return g.map((q) => $t`${q.ts.map((t) => `«${t}»`).join(', ')} (verso ${q.v + 1})`).join('; ');
}

/** Lo que va en la hoja, en orden: solo las partes con algo escrito. → [{ n: 1…3, t, tx, lugar, ws, c }] */
export const enHojas = (d, modo, versos) => HOJA[modo].partes.map((p, i) => ({ p, i, x: parteDe(d, modo, p.k) })).filter(({ x }) => x.t.trim()).map(({ p, i, x }) => ({ k: p.k, n: i + 1, t: p.t, tx: x.t.trim(), ws: x.ws, lugar: decirLugar(x.ws, versos), c: COLOR_H[i][1] }));
/** La hoja como mensaje, para pegarla donde sea. */
export function enTexto({ tipo, titulo, partes, firma }) {
  return [titulo ? $t`${tipo} sobre «${titulo}»` : tipo, ...partes.map((p) => `${p.t}${p.lugar ? `\n${p.lugar}` : ''}\n${p.tx}`), ...(firma ? [`— ${firma}`] : [])].join('\n\n');
}
/** La hoja como notas, para la vuelta al Convivio: cada parte queda en la primera palabra que marcó. ls: los versos como llegaron, por su id; versos: [{ l, ws }]. */
export function hojaDeVuelta(partes, versos, ls) {
  return partes.map((p) => { const v = versos.findIndex((f) => f.ws.some((w) => p.ws.includes(w.id))), k = v < 0 ? -1 : ls.indexOf(versos[v].l), w = k < 0 ? null : versos[v].ws.find((x) => p.ws.includes(x.id)); return { verso: k < 0 ? 1 : k + 1, palabra: w?.t || '', tipo: 'nota', nota: `${p.t}: ${p.tx}` }; });
}

const TINTA = '#1d1d1f', TENUE = '#66666b', REGLA = '#ddd8ce', ENTERO = 32;
function partir(t, an, f, q, medir) {
  const out = []; for (const par of t.split('\n')) { let r = ''; for (let p of par.split(/\s+/).filter(Boolean)) { while (medir(p, f, q) > an) { let n = p.length - 1; while (n > 1 && medir(p.slice(0, n), f, q) > an) n--; if (r) { out.push(r); r = ''; } out.push(p.slice(0, n)); p = p.slice(n); } const s = r ? `${r} ${p}` : p; if (r && medir(s, f, q) > an) { out.push(r); r = p; } else r = s; } out.push(r); } while (out.length && !out.at(-1)) out.pop(); return out;
}
/** Qué versos entran en la hoja: todos o, si el poema es largo, los marcados con sus vecinos. null donde se saltea algo. */
export function queVersos(versos, ws) {
  if (versos.length <= ENTERO) return versos.map((_, i) => i); const S = new Set(ws), si = new Set(); versos.forEach((f, i) => { if (f.ws.some((w) => S.has(w.id))) for (const j of [i - 1, i, i + 1]) if (versos[j]) si.add(j); }); if (!si.size) return [];
  const out = []; let u = -1; for (const i of [...si].sort((a, b) => a - b)) { if (i > u + 1) out.push(null); out.push(i); u = i; } if (u < versos.length - 1) out.push(null); return out;
}
/**
 * La hoja, en páginas: el poema con lo marcado, la curva de lo que se oyó, si la hay, y las partes escritas.
 * d: { tipo, titulo, autor, firma, fecha, versos: [{ blanco, sang, ws }], partes: de enHojas, oido: [por verso, 0 a 100 o null] }; medir(t, letra, cuerpo) → ancho.
 * → [{ w, h, ops }], como las entiende pdf.js.
 */
export function componerHoja(d, medir, { w: W = 595, h: H = 842 } = {}) {
  const M = 56, PIE = 46, paginas = []; let ops, y; const pag = () => { paginas.push({ w: W, h: H, ops: (ops = []) }); y = M; }, t = (x, yy, s, f, q, c = TINTA, al = 'left') => ops.push({ k: 't', x, y: yy, t: s, f, q, c, al }), cabe = (h) => { if (y + h > H - M - PIE / 2) pag(); };
  pag(); t(M, y, d.tipo, 'fuerte', 11.5, TENUE); if (d.fecha) t(W - M, y, d.fecha, 'texto', 11.5, TENUE, 'right'); y += 34;
  for (const s of partir(d.titulo || '', W - M * 2, 'poema', 27, medir)) { t(M, y, s, 'poema', 27); y += 31; } if (d.autor) { t(M, y - 8, d.autor, 'texto', 12.5, TENUE); y += 14; } y += 12;
  // el poema
  const oido = (d.oido || []).filter((v) => v != null).length > 1 && d.versos.length <= ENTERO ? d.oido : null, CU = oido ? 84 : 0, NUM = 24, an = W - M * 2 - NUM - (CU ? CU + 24 : 0), va = queVersos(d.versos, d.partes.flatMap((p) => p.ws)), tx = (f) => f.ws.map(dicha).join(' '), sang = (f, q) => (f.sang || 0) * q * 0.3;
  let q = 16; while (q > 11 && va.some((i) => i != null && sang(d.versos[i], q) + medir(tx(d.versos[i]), 'poema', q) > an)) q -= 0.5; const R = q * 1.62, aire = medir(' ', 'poema', q), ys = new Map(), p0 = paginas.length;
  va.forEach((i, j) => {
    if (i == null) { cabe(R); t(M + NUM, y + q * 0.9, '…', 'poema', q, TENUE); y += R; return; } const f = d.versos[i], x0 = M + NUM + sang(f, q); if (f.blanco && j) y += R * 0.6; cabe(R); t(M, y + q * 0.9, String(i + 1), 'texto', 8.5, TENUE); let x = x0; const donde = new Map(); ys.set(i, { p: paginas.length, y: y + q * 0.55 });
    for (const w of f.ws) { const s = dicha(w), a = medir(s, 'poema', q); if (x > x0 && x + a > M + NUM + an) { y += R * 0.86; cabe(R); x = x0 + 14; } donde.set(w.id, { x, a, y, s, ops }); x += a + aire; }
    for (const p of d.partes) { // una banda por tramo seguido; si dos partes marcan lo mismo, la segunda baja un poco
      let u = null; const cerrar = () => { if (!u) return; const k = d.partes.indexOf(p), baja = d.partes.slice(0, k).some((o) => o.ws.some((w) => p.ws.includes(w))) ? 3.2 * k : 0; u.ops.push({ k: 'r', x: u.x - 1.5, y: u.y, w: u.b - u.x + 3, h: q * 1.3, c: p.c, o: 0.13 }, { k: 'r', x: u.x - 1.5, y: u.y + q * 1.3 + baja, w: u.b - u.x + 3, h: 2, c: p.c }); if (!p.puesto) { p.puesto = true; u.ops.push({ k: 'c', x: u.b + 2.5, y: u.y - 3, r: 5.6, c: p.c }, { k: 't', x: u.b + 2.5, y: u.y - 0.2, t: String(p.n), f: 'fuerte', q: 7.6, c: '#ffffff', al: 'center' }); } u = null; };
      for (const w of f.ws) { const z = donde.get(w.id); if (!p.ws.includes(w.id)) { cerrar(); continue; } if (u && u.y !== z.y) cerrar(); if (!u) u = { x: z.x, y: z.y, ops: z.ops }; u.b = z.x + z.a; } cerrar();
    }
    for (const z of donde.values()) z.ops.push({ k: 't', x: z.x, y: z.y + q * 0.95, t: z.s, f: 'poema', q, c: TINTA, al: 'left' }); y += R;
  });
  for (const p of d.partes) delete p.puesto;
  // la curva, si el poema entró en una sola página
  if (oido && paginas.length === p0) {
    const X = W - M - CU, ps = [...ys].map(([i, z]) => [z.y, oido[i] ?? 0]), y0 = ps[0][0] - R * 0.5, y1 = ps.at(-1)[0] + R * 0.5, pts = [[y0, 0], ...ps, [y1, 0]], g = (v) => X + 3 + (v / 100) * (CU - 8), c = COLOR_H[1][1], linea = [];
    for (let i = 1; i < pts.length; i++) for (let s = 0; s <= 10; s++) { const e = s / 10, f = e * e * (3 - 2 * e); linea.push([g(pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f), pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * e]); }
    ops.push({ k: 'l', ps: [[X + 3, y0], [X + 3, y1]], c: REGLA, an: 1 }, { k: 'p', ps: [[X + 3, y0], ...linea, [X + 3, y1]], c, o: 0.14 }, { k: 'l', ps: linea, c, an: 1.8 }); let z = y1 + 13; for (const s of partir($t('Con qué fuerza me llegó cada verso'), CU + 16, 'texto', 8.5, medir)) { t(X, z, s, 'texto', 8.5, TENUE); z += 11; } y = Math.max(y, z);
  }
  // lo escrito
  y += 12; if (va.length && d.partes.length) { ops.push({ k: 'l', ps: [[M, y], [W - M, y]], c: REGLA, an: 1 }); y += 26; }
  for (const p of d.partes) {
    const lug = p.lugar ? partir(p.lugar, W - M * 2 - 24, 'poema', 13, medir) : [], ren = partir(p.tx, W - M * 2 - 24, 'texto', 12.5, medir); cabe(22 + lug.length * 17 + Math.min(3, ren.length) * 18.5);
    ops.push({ k: 'c', x: M + 7, y: y - 4.6, r: 7.5, c: p.c }); t(M + 7, y - 1.2, String(p.n), 'fuerte', 9.5, '#ffffff', 'center'); t(M + 24, y, p.t, 'fuerte', 14); y += 20;
    for (const s of lug) { t(M + 24, y, s, 'poema', 13, TENUE); y += 17; } if (lug.length) y += 3; for (const s of ren) { cabe(18.5); t(M + 24, y, s, 'texto', 12.5); y += 18.5; } y += 17;
  }
  if (d.firma) { cabe(24); t(W - M, y + 4, d.firma, 'poema', 15, TINTA, 'right'); }
  paginas.forEach((p, i) => { p.ops.push({ k: 't', x: M, y: H - 34, t: $t('Hecho con Partitura'), f: 'texto', q: 8.5, c: TENUE, al: 'left' }); if (paginas.length > 1) p.ops.push({ k: 't', x: W - M, y: H - 34, t: `${i + 1} / ${paginas.length}`, f: 'texto', q: 8.5, c: TENUE, al: 'right' }); }); return paginas;
}
