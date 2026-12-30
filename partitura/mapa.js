// El mapa de lectura: cómo se quiere decir el poema. Módulo puro (sin DOM): reconoce el trazo y guarda la marca.
// El lugar del trazo dice qué se marca; la forma, cuánto:
//   arriba del verso     volumen: una línea, más alta o más baja
//   sobre las palabras   velocidad: derecha, de corrido; en ondas, lenta
//   debajo               énfasis (también, rodear la palabra)
//   cruzando             pausa: una barra, breve; otra encima, larga; una más, vuelve a breve
//   después del final    tono: sube, baja o queda en el aire
//   hasta el verso próximo  se lee sin cortar
// Datos: { p: { palabra: 1|2 }, t: { palabra: 'sube'|'baja'|'queda' }, e: { palabra: 1 }, s: { verso: 1 },
//          f: [{ v, a, b, x, y }] volumen de la palabra a a la b, de x a y (1 a 3), r: [{ v, a, b, k: 'lenta'|'rapida' }] }

export const vacio = () => ({ p: {}, t: {}, e: {}, s: {}, f: [], r: [] });
export const hayMapa = (m) => !!m && (m.f.length + m.r.length > 0 || ['p', 't', 'e', 's'].some((k) => Object.keys(m[k]).length > 0));

const medio = (a) => a.reduce((s, x) => s + x, 0) / a.length, ajustar = (x, a, b) => Math.max(a, Math.min(b, x));
/** Cuántas veces cambia de sentido en vertical, sin contar temblores. */
function vaivenes(ps, minimo) {
  let n = 0, d = 0, ref = ps[0].y;
  for (const { y } of ps) { if (d >= 0 && y > ref) { ref = y; if (!d) d = 1; } else if (d <= 0 && y < ref) { ref = y; if (!d) d = -1; } else if (Math.abs(y - ref) > minimo) { d = -d; ref = y; n++; } }
  return n;
}
/** Altura del trazo → volumen 1 (bajo), 2 (medio) o 3 (alto). */
export const nivelEn = (y, R) => ajustar(1 + Math.floor((R.b0 + 0.2 * R.em - y) / (0.4 * R.em)), 1, 3);

/** El trazo sin el temblor de la mano ni los puntos amontonados al apoyar y al levantar. */
function alisar(pts, em) {
  const out = [pts[0]]; for (const p of pts.slice(1)) if (Math.hypot(p.x - out.at(-1).x, p.y - out.at(-1).y) >= 0.07 * em) out.push(p);
  if (out.at(-1) !== pts.at(-1)) out.push(pts.at(-1));
  return out.map((p, i) => { if (!i || i === out.length - 1) return p; const q = out.slice(i - 1, i + 2); return { x: medio(q.map((z) => z.x)), y: medio(q.map((z) => z.y)) }; });
}

/**
 * Qué marca es un trazo. pts: [{ x, y }]. renglones: [{ v, em, y0, y1, b0, b1, fin, ws: [{ w, x0, x1 }] }], de arriba abajo;
 * b0 y b1 son el borde de arriba y el de abajo de las letras; fin: ahí termina el verso.
 * m: el mapa que ya hay; una barra sobre otra la vuelve doble, y sobre una doble, simple.
 * Devuelve una lista de marcas, vacía si fue un toque o no se entiende.
 */
export function reconocer(crudos, renglones, mapa = null) {
  if (crudos.length < 2 || !renglones.length) return [];
  const pts = alisar(crudos, renglones[0].em);
  const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), w = x1 - x0, h = y1 - y0, s = pts[0], e = pts.at(-1);
  const cerca = (y) => renglones.reduce((m, r) => (Math.max(r.y0 - y, y - r.y1, 0) < Math.max(m.y0 - y, y - m.y1, 0) ? r : m)), em = renglones[0].em, largo = pts.slice(1).reduce((t, p, i) => t + Math.hypot(p.x - pts[i].x, p.y - pts[i].y), 0);
  if (Math.max(w, h) < 0.4 * em) return [];
  const R = cerca(w > 1.2 * h && cerca(s.y) === cerca(e.y) ? medio(ys) : s.y);
  const ult = R.ws.at(-1), fin = R.fin ? ult.x1 : Infinity, medioUlt = (ult.x0 + ult.x1) / 2, sig = renglones[renglones.indexOf(R) + 1];
  // al verso próximo
  if (R.fin && sig && cerca(e.y) === sig && s.x > medioUlt && e.x < s.x - 1.5 * em && e.y > sig.y0 + 0.2 * em) return [{ k: 's', v: R.v }];
  const toca = (r, a, b) => { const q = r.ws.filter((z) => Math.min(b, z.x1) - Math.max(a, z.x0) > 0.4 * Math.min(z.x1 - z.x0, Math.max(b - a, 1))); return q.length ? q : [r.ws.reduce((m, z) => (Math.abs((z.x0 + z.x1) / 2 - (a + b) / 2) < Math.abs((m.x0 + m.x1) / 2 - (a + b) / 2) ? z : m))]; };
  // rodear una palabra
  if (w > 0.8 * em && h > 0.7 * em && largo > 1.6 * Math.max(w, h) && Math.hypot(e.x - s.x, e.y - s.y) < 0.6 * Math.max(w, h)) { const r = cerca((y0 + y1) / 2); return toca(r, x0, x1).map((z) => ({ k: 'e', w: z.w })); }
  // una barra que cruza: derecha, o inclinada si atraviesa las letras
  const rb = cerca((y0 + y1) / 2), c = (x0 + x1) / 2, cruza = Math.min(y1, rb.b1) - Math.max(y0, rb.b0) > 0.5 * (rb.b1 - rb.b0), pasada = rb.fin && c > rb.ws.at(-1).x1 + 0.3 * em;
  if (h > 0.45 * em && h > (cruza && !pasada ? 0.9 : 1.5) * w) {
    const lejos = (q) => Math.abs(q.x1 + 0.14 * em - c), ya = rb.ws.filter((q) => mapa?.p[q.w] && lejos(q) < 0.9 * em), z = (ya.length ? ya : rb.ws).reduce((a, q) => (lejos(q) < lejos(a) ? q : a)); return [{ k: 'p', w: z.w, n: mapa?.p[z.w] === 1 ? 2 : 1 }];
  }
  const giro = (a, b) => (a.y - b.y > 0.2 * em ? 'sube' : b.y - a.y > 0.2 * em ? 'baja' : 'queda');
  // al final del verso
  if (R.fin && s.x > medioUlt) return [{ k: 't', w: ult.w, d: giro(s, e) }];
  const dentro = pts.filter((p) => p.x <= fin + 0.2 * em), ondas = vaivenes(dentro, 0.12 * em), ym = medio(dentro.map((p) => p.y)), arriba = R.b0 + 0.2 * em, q = toca(R, x0, Math.min(x1, fin)), a = q[0].w, b = q.at(-1).w;
  if (ondas >= 3 && ym > arriba - 0.15 * em) return [{ k: 'r', v: R.v, a, b, d: 'lenta' }];
  if (ym < arriba) {
    const n = Math.max(1, Math.round(dentro.length * 0.2)), va = e.x >= s.x, punta = (z) => nivelEn(medio(z.map((p) => p.y)), R), i = punta(dentro.slice(0, n)), j = punta(dentro.slice(-n)), out = [{ k: 'f', v: R.v, a, b, x: va ? i : j, y: va ? j : i }];
    const cola = pts.filter((p) => p.x > fin); if (cola.length > 1 && e.x > fin + 0.45 * em) out.push({ k: 't', w: ult.w, d: giro(cola[0], e) });
    return out;
  }
  if (ym > R.b1 - 0.38 * em) return q.map((z) => ({ k: 'e', w: z.w }));
  return [{ k: 'r', v: R.v, a, b, d: 'rapida' }];
}

/** Deja libre un tramo del verso: lo que había ahí se recorta. orden: los ids del verso. */
function despejar(xs, v, orden, a, b) {
  const i = orden.indexOf(a), j = orden.indexOf(b), out = [];
  for (const q of xs) {
    const m = orden.indexOf(q.a), n = orden.indexOf(q.b); if (q.v !== v || n < i || m > j) { out.push(q); continue; }
    if (m < i) out.push({ ...q, b: orden[i - 1] }); if (n > j) out.push({ ...q, a: orden[j + 1], ...(q.x != null ? { x: q.y } : {}) });
  }
  return out;
}
/** Pone una marca en el mapa m (lo cambia). versos: [{ id, ws: [{ id }] }]. */
export function poner(m, q, versos) {
  const de = (w) => versos.find((v) => v.ws.some((x) => x.id === w)), orden = (v) => versos.find((x) => x.id === v).ws.map((x) => x.id);
  if (q.k === 'p') { m.p[q.w] = q.n; const v = de(q.w); if (v && v.ws.at(-1).id === q.w) delete m.s[v.id]; }
  else if (q.k === 't') m.t[q.w] = q.d;
  else if (q.k === 'e') m.e[q.w] = 1;
  else if (q.k === 's') { m.s[q.v] = 1; const u = orden(q.v).at(-1); delete m.p[u]; delete m.t[u]; }
  else if (q.k === 'f') m.f = [...despejar(m.f, q.v, orden(q.v), q.a, q.b), { v: q.v, a: q.a, b: q.b, x: q.x, y: q.y }];
  else if (q.k === 'r') m.r = [...despejar(m.r, q.v, orden(q.v), q.a, q.b), { v: q.v, a: q.a, b: q.b, k: q.d }];
  return m;
}
/** La marca de volumen o de velocidad que pasa por una palabra. */
export const queCubre = (xs, v, orden, w) => xs.find((q) => { const i = orden.indexOf(w); return q.v === v && orden.indexOf(q.a) <= i && orden.indexOf(q.b) >= i; });

/** Un punto de partida sacado de los signos: coma, pausa breve; punto, pausa larga y la voz baja; pregunta, la voz sube. */
export function desdeSignos(versos) {
  const m = vacio(), cierra = versos.map((v) => v.ws.at(-1)?.post || ''); let abierta = false;
  versos.forEach((v, i) => v.ws.forEach((w, j) => {
    const s = w.post || '', u = j === v.ws.length - 1; if (/¿/.test(w.pre || '')) abierta = true;
    if (/\?/.test(s)) { m.t[w.id] = abierta && /^(qué|quién|quiénes|cómo|cuándo|dónde|cuál|cuáles|cuánto|cuánta|por|who|what|when|where|why|how|which)$/i.test(primeraDe(versos, i, j)) ? 'baja' : 'sube'; abierta = false; } else if (/…|\.\.\./.test(s)) m.t[w.id] = 'queda'; else if (/[.!;]/.test(s)) m.t[w.id] = 'baja';
    if (/[.;:?!…]/.test(s)) m.p[w.id] = 2; else if (/[,—–)]/.test(s)) m.p[w.id] = 1; else if (u && versos[i + 1] && !versos[i + 1].corte && !v.cierraEstrofa && !cierra[i]) m.s[v.id] = 1;
  }));
  return m;
}
/** La primera palabra de la pregunta que termina en (i, j): «quién» o «cómo» suelen terminar bajando. */
function primeraDe(versos, i, j) {
  for (; i >= 0; i--, j = Infinity) { const ws = versos[i].ws; for (let k = Math.min(j, ws.length - 1); k >= 0; k--) if (/¿/.test(ws[k].pre || '')) return ws[k].t; } return '';
}

/** Lo que pide el mapa en un verso, para compararlo con la voz: pausas por palabra, volumen medio, velocidad y si sigue. */
export function pideVerso(m, v) {
  const orden = v.ws.map((w) => w.id), f = [], r = [];
  for (const w of orden) { const q = queCubre(m.f, v.id, orden, w), z = queCubre(m.r, v.id, orden, w); if (q) f.push((q.x + q.y) / 2); r.push(z ? (z.k === 'lenta' ? -1 : 1) : 0); }
  return { p: orden.map((w) => m.p[w] || 0), f: f.length * 2 >= orden.length ? medio(f) : null, r: Math.abs(medio(r)) >= 0.5 ? Math.sign(medio(r)) : 0, s: !!m.s[v.id] };
}
