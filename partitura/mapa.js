// El mapa de lectura: cómo se quiere decir el poema. Módulo puro (sin DOM): reconoce el trazo y guarda la marca.
// El lugar del trazo dice qué se marca; la forma, cuánto:
//   arriba del verso     volumen: una línea, más alta o más baja; si sube y baja varias veces, como una cordillera, se guarda entera
//   más arriba           tono: lo mismo, de grave a agudo
//   sobre las palabras   velocidad: derecha, más rápido; en ondas, más lento; ondas que se estiran, acelera; línea que se ondula, frena
//   debajo               énfasis (también, rodear la palabra)
//   cruzando             pausa: una barra, breve; otra encima, larga; una más, vuelve a breve
//   después del final    tono: sube, baja o queda en el aire
//   una curva por debajo, de una palabra a otra  se leen unidas, sin cortar; también del final de un verso al comienzo del próximo
// Datos: { p: { palabra: 1|2 }, t: { palabra: 'sube'|'baja'|'queda' }, e: { palabra: 1 }, s: { verso: 1 } sigue en el próximo,
//          u: [{ a, b }] de la palabra a a la b se lee de una vez,
//          f: [{ v, a, b, x, y, c? }] volumen de la palabra a a la b, de x a y (1 a 3), h: [lo mismo] tono, r: [{ v, a, b, k: 'lenta'|'rapida'|'acelera'|'frena' }] }
// c: los puntos donde la línea dobla, [lugar, valor]; el lugar se cuenta en palabras desde a: 1.5 es la mitad de la segunda.
// El volumen, el tono y la velocidad van de una palabra a otra del poema, también si están en versos distintos; v es el verso donde empiezan.

export const vacio = () => ({ p: {}, t: {}, e: {}, s: {}, u: [], f: [], h: [], r: [] });
export const hayMapa = (m) => !!m && (m.f.length + m.r.length + (m.h?.length || 0) + (m.u?.length || 0) > 0 || ['p', 't', 'e', 's'].some((k) => Object.keys(m[k]).length > 0));

const medio = (a) => a.reduce((s, x) => s + x, 0) / a.length, ajustar = (x, a, b) => Math.max(a, Math.min(b, x));
/** Cuántas veces cambia de sentido en vertical, sin contar temblores. */
function vaivenes(ps, minimo) {
  let n = 0, d = 0, ref = ps[0].y;
  for (const { y } of ps) { if (d >= 0 && y > ref) { ref = y; if (!d) d = 1; } else if (d <= 0 && y < ref) { ref = y; if (!d) d = -1; } else if (Math.abs(y - ref) > minimo) { d = -d; ref = y; n++; } }
  return n;
}
/** Dónde van las alturas del volumen (f) y del tono (h), en letras por encima del verso: la primera y la distancia entre una y otra. */
const FRANJA = { fila: { f: [0.35, 0.85], h: [3.1, 0.75] }, verso: { f: [0.12, 0.34], h: [1.2, 0.3] } }, franja = (R, k) => FRANJA[R.fila ? 'fila' : 'verso'][k];
export const altura = (R, k, n) => R.b0 - R.em * (franja(R, k)[0] + franja(R, k)[1] * (n - 1));
const alto = (y, R, k) => 1 + ((R.b0 - y) / R.em - franja(R, k)[0]) / franja(R, k)[1];
export const nivel = (y, R, k = 'f') => ajustar(alto(y, R, k), 1, 3);
/** Altura del trazo → volumen 1 (bajo), 2 (medio) o 3 (alto). */
export const nivelEn = (y, R) => Math.round(nivel(y, R));
/** En qué franja cae un punto: tono (h), volumen (f), las palabras ('') o, acostado, la velocidad (r), que tiene su lugar debajo. */
export const zona = (y, R) => (R.fila ? (y < R.b0 - 2.55 * R.em ? 'h' : y < R.b0 - 0.05 * R.em ? 'f' : y <= R.b1 + 0.1 * R.em ? '' : 'r') : R.h && y < R.b0 - 1 * R.em ? 'h' : y < R.b0 + 0.2 * R.em ? 'f' : '');

/** El trazo sin el temblor de la mano ni los puntos amontonados al apoyar y al levantar. */
function alisar(pts, em) {
  const out = [pts[0]]; for (const p of pts.slice(1)) if (Math.hypot(p.x - out.at(-1).x, p.y - out.at(-1).y) >= 0.07 * em) out.push(p);
  if (out.at(-1) !== pts.at(-1)) out.push(pts.at(-1));
  return out.map((p, i) => { if (!i || i === out.length - 1) return p; const q = out.slice(i - 1, i + 2); return { x: medio(q.map((z) => z.x)), y: medio(q.map((z) => z.y)) }; });
}

/**
 * Qué marca es un trazo. pts: [{ x, y }]. renglones: [{ v, em, y0, y1, b0, b1, fin, ws: [{ w, x0, x1 }] }], de arriba abajo;
 * b0 y b1 son el borde de arriba y el de abajo de las letras; fin: ahí termina el verso.
 * Con el poema acostado hay un solo renglón, con todos los versos: entonces fila es true y cada palabra trae v, su verso, y fin si lo termina.
 * h: el renglón tiene lugar para el tono.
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
  // acostado: el hueco entre un verso y el que sigue
  const k = R.ws.findLastIndex((z) => z.fin && Math.min(s.x, e.x) > (z.x0 + z.x1) / 2), cola = k >= 0 && Math.min(s.x, e.x) < (R.ws[k + 1]?.x0 ?? Infinity) ? R.ws[k] : null, prox = cola && R.ws[k + 1];
  // rodear una palabra
  if (w > 0.8 * em && h > 0.7 * em && largo > 1.6 * Math.max(w, h) && Math.hypot(e.x - s.x, e.y - s.y) < 0.6 * Math.max(w, h)) { const r = cerca((y0 + y1) / 2); return toca(r, x0, x1).map((z) => ({ k: 'e', w: z.w })); }
  { // una curva por debajo, que sale de una palabra y vuelve a subir en otra: van unidas
    const fondo = pts.reduce((m, p) => (p.y > m.y ? p : m)), medioX = (fondo.x - x0) / (w || 1), de = (x) => R.ws.reduce((m, z) => (Math.max(z.x0 - x, x - z.x1, 0) < Math.max(m.x0 - x, x - m.x1, 0) ? z : m)), p = de(x0), u = de(x1);
    if (zona(s.y, R) === '' && cerca(e.y) === R && zona(e.y, R) === '' && w > 0.7 * em && h < 1.2 * w && fondo.y - Math.max(s.y, e.y) > 0.3 * em && medioX > 0.15 && medioX < 0.85 && vaivenes(pts, 0.12 * em) <= 1 && p !== u) return [{ k: 'u', a: p.w, b: u.w }];
  }
  { // una línea derecha que atraviesa una sola palabra: la cadencia. Inclinada, sube o baja; acostada, queda en el aire. Más parada que eso es una barra de pausa
    const r = cerca((y0 + y1) / 2), c = (x0 + x1) / 2, z = r.ws.reduce((m, q) => (Math.abs((q.x0 + q.x1) / 2 - c) < Math.abs((m.x0 + m.x1) / 2 - c) ? q : m)), lz = Math.max(z.x1 - z.x0, 0.8 * em), solo = Math.min(x1, z.x1) - Math.max(x0, z.x0) > 0.5 * (z.x1 - z.x0) && !r.ws.some((q) => q !== z && Math.min(x1, q.x1) - Math.max(x0, q.x0) > 0.5 * (q.x1 - q.x0));
    const [l, d] = s.x <= e.x ? [s, e] : [e, s], sube = l.y - d.y, alto = r.b1 - r.b0, letras = Math.min(y1, r.b1) - Math.max(y0, r.b0), recta = largo < 1.25 * Math.hypot(w, h);
    if (solo && recta && Math.abs(c - (z.x0 + z.x1) / 2) < 0.3 * lz) {
      if (h > 0.35 * em && Math.abs(sube) > 0.7 * h && w > 0.4 * h && letras > 0.45 * alto) return [{ k: 't', w: z.w, d: sube > 0 ? 'sube' : 'baja' }];
      if (h <= 0.35 * em && medio(ys) > r.b0 + 0.22 * em && medio(ys) <= r.b1 - 0.38 * em) return [{ k: 't', w: z.w, d: 'queda' }];
    }
  }
  // una barra que cruza: derecha, o inclinada si atraviesa las letras
  const rb = cerca((y0 + y1) / 2), c = (x0 + x1) / 2, cruza = Math.min(y1, rb.b1) - Math.max(y0, rb.b0) > 0.5 * (rb.b1 - rb.b0), pasada = cola ? c > cola.x1 + 0.3 * em && c < (prox?.x0 ?? Infinity) : rb.fin && c > rb.ws.at(-1).x1 + 0.3 * em;
  const franjaS = zona(s.y, R), entero = franjaS && !cruza; // el trazo que empieza en una franja y no baja a las letras es de esa franja
  if (!(R.fila && entero) && h > 0.45 * em && h > (cruza && !pasada ? 0.9 : 1.5) * w) {
    const lejos = (q) => Math.abs(q.x1 + 0.14 * em - c), ya = rb.ws.filter((q) => mapa?.p[q.w] && lejos(q) < 0.55 * em), z = (ya.length ? ya : rb.ws).reduce((a, q) => (lejos(q) < lejos(a) ? q : a)); return [{ k: 'p', w: z.w, n: mapa?.p[z.w] === 1 ? 2 : 1 }];
  }
  if (R.fila && (franjaS === 'f' || franjaS === 'h')) return relieve(pts, R, franjaS, s, e);
  const dondeV = pts.filter((p) => p.x <= fin + 0.2 * em);
  if (R.fila ? franjaS === 'r' : medio(ys) > R.b0) { const t = compases(dondeV, R, em); if (t) return t; }
  if (!R.fila && franjaS === 'h') return relieve(pts, R, 'h', s, e);
  const giro = (a, b) => (a.y - b.y > 0.2 * em ? 'sube' : b.y - a.y > 0.2 * em ? 'baja' : 'queda');
  if (cola && franjaS !== 'r' && x1 <= (prox ? prox.x0 + 0.2 * em : Infinity)) return [{ k: 't', w: cola.w, d: giro(s, e) }];
  if (prox && x1 <= prox.x1 && vaivenes(pts, 0.12 * em) < 3 && medio(ys) > R.b0 + 0.2 * em) return [{ k: 's', v: cola.v }];
  // al final del verso
  if (R.fin && s.x > medioUlt && x0 > ult.x0 - 0.3 * em) return [{ k: 't', w: ult.w, d: giro(s, e) }];
  const dentro = dondeV, ondas = vaivenes(dentro, 0.12 * em), ym = medio(dentro.map((p) => p.y)), arriba = R.b0 + 0.2 * em, q = toca(R, x0, Math.min(x1, fin)), a = q[0].w, b = q.at(-1).w, v = R.v ?? q[0].v;
  // media línea en ondas y media derecha: la velocidad cambia en el camino
  const lado = (f) => { const z = dentro.filter(f); return z.length > 1 ? vaivenes(z, 0.12 * em) : 0; }, m0 = Math.min(...dentro.map((p) => p.x)), an = Math.max(...dentro.map((p) => p.x)) - m0, n1 = lado((p) => p.x < m0 + 0.42 * an), n2 = lado((p) => p.x > m0 + 0.62 * an);
  if (ym > arriba - 0.15 * em && Math.max(n1, n2) >= 2 && Math.min(n1, n2) === 0) return [{ k: 'r', v, a, b, d: n1 ? 'acelera' : 'frena' }];
  if (ondas >= 3 && ym > arriba - 0.15 * em) return [{ k: 'r', v, a, b, d: 'lenta' }];
  if (ym < arriba && !R.fila) {
    const cabo = Math.min(0.2 * (x1 - x0), 2.5 * em), va = e.x >= s.x, punta = (z) => nivelEn(medio(z.map((p) => p.y)), R), i = punta(dentro.filter((p) => Math.abs(p.x - dentro[0].x) <= cabo)), j = punta(dentro.filter((p) => Math.abs(p.x - dentro.at(-1).x) <= cabo)), [d, h] = va ? [i, j] : [j, i], sierra = relieve(dentro, R, 'f', s, e), out = sierra[0].c ? sierra : [{ k: 'f', v, a, b, x: d, y: h }];
    const sobra = pts.filter((p) => p.x > fin); if (sobra.length > 1 && e.x > fin + 0.45 * em) out.push({ k: 't', w: ult.w, d: giro(sobra[0], e) });
    return out;
  }
  if (!R.fila && q.length > 1 && ym > R.b1 - 0.38 * em) return [{ k: 'r', v, a, b, d: 'rapida' }]; // debajo de una palabra es énfasis; de varias, velocidad
  if (R.fila ? ym > R.b1 - 0.38 * em && q.length === 1 && ym < R.b1 + 0.38 * em : ym > R.b1 - 0.38 * em) return q.map((z) => ({ k: 'e', w: z.w }));
  return [{ k: 'r', v, a, b, d: 'rapida' }];
}

/** Una línea dibujada de corrido en una franja: dónde empieza, dónde termina y cada lugar donde dobla. Una recta queda sin puntos en el medio. */
function relieve(trazo, R, k, s, e) {
  const em = R.em, ps = []; for (const p of e.x >= s.x ? trazo : [...trazo].reverse()) if (!ps.length || p.x > ps.at(-1).x) ps.push(p);
  const m0 = ps[0].x, m1 = ps.at(-1).x, ws = R.ws, tapa = ws.filter((z) => Math.min(m1, z.x1) - Math.max(m0, z.x0) > Math.min(0.35 * (z.x1 - z.x0), 0.6 * em));
  if (!tapa.length) tapa.push(ws.reduce((m, z) => (Math.abs((z.x0 + z.x1 - m0 - m1) / 2) < Math.abs((m.x0 + m.x1 - m0 - m1) / 2) ? z : m)));
  const cabo = Math.min(0.15 * (m1 - m0), 0.5 * em), libre = (q) => ajustar(alto(q, R, k), 0.4, 3.6), val = (z) => libre(medio(z.map((p) => p.y))), v0 = val(ps.filter((p) => p.x - m0 <= cabo)), v1 = val(ps.filter((p) => m1 - p.x <= cabo)), x = ajustar(v0, 1, 3), y = ajustar(v1, 1, 3), n = tapa.length;
  const donde = (q) => { let i = tapa.findIndex((z) => q <= z.x1); if (i < 0) i = n - 1; return i + ajustar((q - tapa[i].x0) / (tapa[i].x1 - tapa[i].x0), 0, 1); };
  const L = [{ x: m0, n: v0 }, ...ps.filter((p) => p.x - m0 > cabo && m1 - p.x > cabo).map((p) => ({ x: p.x, n: libre(p.y) })), { x: m1, n: v1 }], tol = R.fila ? 0.2 : 0.45, dobla = [];
  const partir = ((i, j) => { // los lugares que más se apartan de la recta entre las dos puntas
    let q = -1, d = tol; for (let t = i + 1; t < j; t++) { const r = L[i].n + ((L[j].n - L[i].n) * (L[t].x - L[i].x)) / (L[j].x - L[i].x || 1), z = Math.abs(L[t].n - r); if (z > d) { d = z; q = t; } }
    if (q > 0) { partir(i, q); dobla.push(L[q]); partir(q, j); }
  });
  { // primero las cumbres y los valles, cada uno en su punto justo; después, lo que falte entre ellos
    const anclas = [0]; let d = 0, ref = 0; L.forEach((p, i) => { if (d >= 0 && p.n > L[ref].n) { ref = i; if (!d) d = 1; } else if (d <= 0 && p.n < L[ref].n) { ref = i; if (!d) d = -1; } else if (Math.abs(p.n - L[ref].n) > 1.4 * tol) { if (ref > anclas.at(-1)) anclas.push(ref); d = -d; ref = i; } }); anclas.push(L.length - 1);
    anclas.slice(1).forEach((j, k) => { partir(anclas[k], j); if (j < L.length - 1) dobla.push(L[j]); });
  }
  // la mano tiembla: dos dobleces casi juntos son uno solo, el que más se aparta
  for (let i = 1; i < dobla.length;) { const p = dobla[i - 1], q = dobla[i], d = Math.abs(p.n - q.n), base = ((dobla[i - 2]?.n ?? v0) + (dobla[i + 1]?.n ?? v1)) / 2; if (q.x - p.x < (d < 0.7 ? 1 : 0.4) * em) dobla.splice(Math.abs(p.n - base) < Math.abs(q.n - base) ? i - 1 : i, 1); else i++; }
  while (dobla.length && dobla[0].x - m0 < 0.9 * em && Math.abs(dobla[0].n - v0) < 0.7) dobla.shift(); while (dobla.length && m1 - dobla.at(-1).x < 0.9 * em && Math.abs(dobla.at(-1).n - v1) < 0.7) dobla.pop();
  const de1 = (z, p) => Math.round(z / p) * p, c = []; for (const q of dobla) { const u = Math.round(donde(q.x) * 20) / 20; if (u > (c.at(-1)?.[0] ?? 0) + 0.04 && u < n - 0.04) c.push([u, ajustar(Math.round(q.n * 10) / 10, 1, 3)]); }
  const llano = !c.length && Math.abs(x - y) < 0.4, paso = R.fila && !llano ? 0.5 : c.length ? 0.5 : 1, [i, j] = llano ? [de1((x + y) / 2, 1), de1((x + y) / 2, 1)] : [de1(x, paso), de1(y, paso)];
  return [{ k, v: R.v ?? tapa[0].v, a: tapa[0].w, b: tapa.at(-1).w, x: i, y: j, ...(c.length ? { c } : {}) }];
}
/** Una línea que alterna ondas y rectas tres veces o más: cada parte con su velocidad. null si es más simple que eso. */
function compases(ps, R, em) {
  if (ps.length < 8) return null; const giros = []; let d = 0, ref = ps[0];
  for (const p of ps) { if (d >= 0 && p.y > ref.y) { ref = p; if (!d) d = 1; } else if (d <= 0 && p.y < ref.y) { ref = p; if (!d) d = -1; } else if (Math.abs(p.y - ref.y) > 0.12 * em) { giros.push(ref.x); d = -d; ref = p; } }
  giros.sort((a, b) => a - b); if (giros.length < 3) return null; const xs = ps.map((p) => p.x), m0 = Math.min(...xs), m1 = Math.max(...xs), saltos = giros.slice(1).map((x, i) => x - giros[i]), tipo = [...saltos].sort((a, b) => a - b)[saltos.length >> 1], corte = Math.max(1.5 * em, 2.4 * tipo);
  const grupos = [[giros[0], giros[0], 1]]; for (const x of giros.slice(1)) { const g = grupos.at(-1); if (x - g[1] > corte) grupos.push([x, x, 1]); else { g[1] = x; g[2]++; } }
  const ondas = grupos.filter((g) => g[2] >= 3), partes = []; let va = m0;
  for (const g of ondas) { if (g[0] - va > corte) partes.push(['rapida', va, g[0]]); else g[0] = va; partes.push(['lenta', g[0], g[1]]); va = g[1]; }
  if (m1 - va > corte) partes.push(['rapida', va, m1]); else if (partes.length) partes.at(-1)[2] = m1; if (partes.length < 3) return null;
  const usadas = new Set(), out = []; for (const [d, x0, x1] of partes) { const q = R.ws.filter((z) => { const c = (z.x0 + z.x1) / 2; return c >= x0 && c <= x1 && !usadas.has(z.w); }); if (!q.length) continue; q.forEach((z) => usadas.add(z.w)); out.push({ k: 'r', v: R.v ?? q[0].v, a: q[0].w, b: q.at(-1).w, d }); }
  return out.length > 1 ? out : null;
}
/** El valor de una línea en un lugar, contado en palabras. n: cuántas palabras abarca. */
export function valorEn(q, u, n) { const ps = [[0, q.x], ...(q.c || []), [n, q.y]], i = Math.max(1, ps.findIndex((p) => p[0] >= u)), [a, x] = ps[i - 1], [b, y] = ps[i]; return x + ((y - x) * (u - a)) / (b - a || 1); }

const limpia = (q) => { const z = { ...q, x: Math.round(q.x * 10) / 10, y: Math.round(q.y * 10) / 10 }; if (!z.c.length) delete z.c; return z; };
/** Deja libre un tramo: lo que había ahí se recorta. orden: los ids de todas las palabras. */
function despejar(xs, orden, a, b) {
  const i = orden.indexOf(a), j = orden.indexOf(b), out = [];
  for (const q of xs) {
    const m = orden.indexOf(q.a), n = orden.indexOf(q.b); if (m < 0 || n < 0 || n < i || m > j) { out.push(q); continue; }
    if (q.c) { // una línea con dobleces se corta en su lugar
      const N = n - m + 1, L = i - m, D = j + 1 - m; if (m < i) out.push(limpia({ ...q, b: orden[i - 1], y: valorEn(q, L, N), c: q.c.filter((p) => p[0] < L) })); if (n > j) out.push(limpia({ ...q, a: orden[j + 1], x: valorEn(q, D, N), c: q.c.filter((p) => p[0] > D).map((p) => [Math.round((p[0] - D) * 100) / 100, p[1]]) })); continue;
    }
    if (m < i) out.push({ ...q, b: orden[i - 1] }); if (n > j) out.push({ ...q, a: orden[j + 1], ...(q.x != null ? { x: q.y } : {}) });
  }
  return out;
}
/** ¿Se lee sin cortar entre la palabra w y la que sigue? */
export function unida(m, versos, w) {
  const v = versos.find((x) => x.ws?.at(-1)?.id === w); if (v && m.s[v.id]) return true;
  const o = enOrden(versos), i = o.indexOf(w); return (m.u || []).some((q) => o.indexOf(q.a) <= i && o.indexOf(q.b) > i);
}
const entreMedio = (versos, a, b) => { const o = enOrden(versos), [i, j] = [o.indexOf(a), o.indexOf(b)].sort((x, y) => x - y); return o.slice(i, j); };
/** ¿Está unido todo lo que hay de una palabra a otra? */
export const unidas = (m, versos, a, b) => a !== b && entreMedio(versos, a, b).every((w) => unida(m, versos, w));
/** Separa la palabra w de la que sigue; lo unido a cada lado queda. */
function separar(m, versos, w) {
  const v = versos.find((x) => x.ws?.at(-1)?.id === w); if (v) delete m.s[v.id]; const o = enOrden(versos), i = o.indexOf(w);
  m.u = (m.u || []).flatMap((q) => (o.indexOf(q.a) <= i && o.indexOf(q.b) > i ? [{ a: q.a, b: w }, { a: o[i + 1], b: q.b }].filter((z) => z.a !== z.b) : [q]));
}
export function desunir(m, versos, a, b) { for (const w of entreMedio(versos, a, b)) separar(m, versos, w); return m; }
function unir(m, versos, a, b) { // lo que se toca con otra unión pasa a ser una sola; donde se une no queda pausa ni final
  const o = enOrden(versos); let [i, j] = [o.indexOf(a), o.indexOf(b)].sort((x, y) => x - y); if (i < 0 || i === j) return;
  m.u = (m.u || []).filter((q) => { const x = o.indexOf(q.a), y = o.indexOf(q.b); if (y < i || x > j) return true; i = Math.min(i, x); j = Math.max(j, y); return false; });
  for (const w of o.slice(i, j)) { delete m.p[w]; delete m.t[w]; const v = versos.find((x) => x.ws?.at(-1)?.id === w); if (v) { delete m.s[v.id]; if (j === i + 1) { m.s[v.id] = 1; return; } } }
  m.u.push({ a: o[i], b: o[j] });
}
/** Qué otra cosa pudo querer decir un trazo, de lo más parecido a lo menos: para corregirlo con un toque. */
export function parecidas(q, versos) {
  const o = enOrden(versos), a = q.a ?? q.w, b = q.b ?? q.w, sig = o[o.indexOf(b) + 1], t = (d) => ({ k: 't', w: b, d }), r = (d) => ({ k: 'r', a, b, d }), p = { k: 'p', w: b, n: 1 }, e = { k: 'e', w: b }, u = a !== b ? { k: 'u', a, b } : sig ? { k: 'u', a, b: sig } : null;
  const xs = { t: [t('sube'), t('baja'), t('queda'), p, e], p: [t('sube'), t('baja')], e: [t('queda'), r('rapida'), u], u: [r('rapida'), r('lenta')], r: a === b ? [r('lenta'), r('rapida'), t('queda'), e] : [r('lenta'), r('rapida'), u] }[q.k] || (q.k === 'f' && a === b ? [t('queda')] : []);
  return xs.filter((x) => x && !(x.k === q.k && (x.d === q.d || (x.k === 'r' && x.d === q.d)))).slice(0, 3);
}
/** Pone una marca en el mapa m (lo cambia). versos: [{ id, ws: [{ id }] }]. */
export function poner(m, q, versos) {
  const de = (w) => versos.find((v) => v.ws.some((x) => x.id === w)), todas = enOrden(versos); m.h ||= []; m.u ||= []; if (q.k === 'f' || q.k === 'h' || q.k === 'r') q = { ...q, v: de(q.a)?.id };
  if (q.k === 'p') { m.p[q.w] = q.n; separar(m, versos, q.w); }
  else if (q.k === 't') { m.t[q.w] = q.d; separar(m, versos, q.w); }
  else if (q.k === 'u') unir(m, versos, q.a, q.b);
  else if (q.k === 'e') m.e[q.w] = 1;
  else if (q.k === 's') { m.s[q.v] = 1; const u = versos.find((x) => x.id === q.v).ws.at(-1).id; delete m.p[u]; delete m.t[u]; }
  else if (q.k === 'f' || q.k === 'h') m[q.k] = [...despejar(m[q.k], todas, q.a, q.b), { v: q.v, a: q.a, b: q.b, x: q.x, y: q.y, ...(q.c?.length ? { c: q.c.map((p) => [...p]) } : {}) }];
  else if (q.k === 'r') m.r = [...despejar(m.r, todas, q.a, q.b), { v: q.v, a: q.a, b: q.b, k: q.d }];
  else if (q.k === 'x') { // borrar lo que hay de a a b: todo, o solo una franja
    if (!q.solo) for (const w of todas.slice(todas.indexOf(q.a), todas.indexOf(q.b) + 1)) { delete m.p[w]; delete m.t[w]; delete m.e[w]; const v = de(w); if (v.ws.at(-1).id === w) delete m.s[v.id]; }
    if (!q.solo) m.u = despejar(m.u, todas, q.a, q.b).filter((z) => z.a !== z.b);
    for (const c of q.solo ? [q.solo] : ['f', 'h', 'r']) m[c] = despejar(m[c], todas, q.a, q.b);
  }
  for (const c of ['f', 'h', 'r']) for (const z of m[c]) z.v = de(z.a)?.id || z.v;
  return m;
}
/** La marca de volumen o de velocidad que pasa por una palabra. */
export const queCubre = (xs, orden, w) => { const i = orden.indexOf(w); return xs.find((q) => { const a = orden.indexOf(q.a); return a >= 0 && a <= i && orden.indexOf(q.b) >= i; }); };
/** Los ids de todas las palabras, en el orden en que se leen. */
export const enOrden = (versos) => versos.flatMap((v) => (v.ws || []).map((w) => w.id));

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
export function pideVerso(m, v, versos = [v]) {
  const orden = v.ws.map((w) => w.id), todas = enOrden(versos), f = [], r = [];
  for (const w of orden) { // en un regulador de varios versos, a cada palabra le toca el volumen de su lugar
    const q = queCubre(m.f, todas, w), z = queCubre(m.r, todas, w), i = q && todas.indexOf(q.a), n = q && todas.indexOf(q.b) - i;
    if (q) f.push(q.c ? valorEn(q, todas.indexOf(w) - i + 0.5, n + 1) : n ? q.x + ((q.y - q.x) * (todas.indexOf(w) - i)) / n : (q.x + q.y) / 2); r.push(z?.k === 'lenta' ? -1 : z?.k === 'rapida' ? 1 : 0);
  }
  const t = orden.map((w) => m.t[w] || 0), h = orden.map((w) => { const q = queCubre(m.h || [], todas, w), i = q && todas.indexOf(q.a); return q ? valorEn(q, todas.indexOf(w) - i + 0.5, todas.indexOf(q.b) - i + 1) : null; });
  return { ...(t.some(Boolean) ? { t } : {}), ...(h.some((x) => x != null) ? { h } : {}), p: orden.map((w) => m.p[w] || 0), f: f.length * 2 >= orden.length ? medio(f) : null, r: Math.abs(medio(r)) >= 0.5 ? Math.sign(medio(r)) : 0, s: unida(m, versos, orden.at(-1)), u: orden.slice(0, -1).map((w) => unida(m, versos, w)) };
}

/** El mismo mapa sobre otra copia del poema: cada palabra y cada verso, en su lugar. ws y vs: identidad de allá → la de acá. */
export function trasladar(m, ws, vs) {
  const por = (o, q) => Object.fromEntries(Object.entries(o || {}).filter(([k]) => q.get(k)).map(([k, x]) => [q.get(k), x])), li = (xs) => (xs || []).filter((x) => ws.get(x.a) && ws.get(x.b)).map(({ v, ...x }) => ({ ...x, a: ws.get(x.a), b: ws.get(x.b) }));
  return { p: por(m.p, ws), t: por(m.t, ws), e: por(m.e, ws), s: por(m.s, vs), u: li(m.u), f: li(m.f), h: li(m.h), r: li(m.r) };
}
