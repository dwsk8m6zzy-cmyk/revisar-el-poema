// El tono de la voz: qué tan grave o aguda va, momento a momento, y qué hizo en cada palabra. Módulo puro (sin DOM ni micrófono).
// Es una estimación: donde la voz es ronca, muy baja o hay ruido, dice que no se oye en lugar de inventar.
import { HZ, tramosDeVoz } from './voz.js';

const medio = (a) => { const b = [...a].sort((x, y) => x - y); return b.length ? (b[(b.length - 1) >> 1] + b[b.length >> 1]) / 2 : null; };
const cuantil = (a, p) => { const b = [...a].sort((x, y) => x - y); return b[Math.min(b.length - 1, Math.floor(p * b.length))]; };
/** De frecuencia a semitonos: la distancia que oye el oído. */
export const semitonos = (hz) => 12 * Math.log2(hz / 100);

/**
 * Muestras de audio → frecuencia de la voz cada 20 milésimas, 0 donde no se oye con claridad.
 * Compara la onda consigo misma corrida: el corrimiento con que mejor calza es lo que dura una vibración.
 */
export function entonacion(m, tasa) {
  const D = Math.max(1, Math.round(tasa / 7350)), n = Math.floor(m.length / D), x = new Float32Array(n), t = tasa / D; for (let i = 0; i < n; i++) { let s = 0; for (let k = 0; k < D; k++) s += m[i * D + k]; x[i] = s / D; }
  const corto = Math.floor(t / 520), largo = Math.ceil(t / 65), W = Math.round(t * 0.032), paso = t / HZ, N = Math.floor(m.length / tasa * HZ), out = new Array(N).fill(0), d = new Float64Array(largo + 2);
  let tope = 0; const fuerza = new Float64Array(N); for (let i = 0; i < N; i++) { const a = Math.floor(i * paso), b = Math.min(n, Math.floor((i + 1) * paso)); let s = 0; for (let k = a; k < b; k++) s += x[k] * x[k]; fuerza[i] = Math.sqrt(s / Math.max(1, b - a)); } tope = cuantil([...fuerza], 0.9) || 0;
  for (let i = 0; i < N; i++) {
    if (fuerza[i] < tope * 0.12 || tope < 0.003) continue; const a = Math.max(0, Math.round((i + 0.5) * paso - (W + largo) / 2)); if (a + W + largo + 1 >= n) continue;
    let suma = 0; d[0] = 1; for (let l = 1; l <= largo + 1; l++) { let s = 0; for (let k = 0; k < W; k++) { const q = x[a + k] - x[a + k + l]; s += q * q; } suma += s; d[l] = suma > 0 ? (s * l) / suma : 1; }
    let l = 0; for (let k = corto; k <= largo; k++) if (d[k] < 0.16) { while (k < largo && d[k + 1] < d[k]) k++; l = k; break; } if (!l) { let q = corto; for (let k = corto; k <= largo; k++) if (d[k] < d[q]) q = k; if (d[q] < 0.3) l = q; } if (!l || l >= largo) continue;
    const p = d[l - 1], q = d[l], r = d[l + 1], c = p - 2 * q + r; out[i] = t / (l + (c > 1e-9 ? Math.max(-0.5, Math.min(0.5, (0.5 * (p - r)) / c)) : 0));
  }
  return limar(out);
}
/** Saca los saltos de octava y los puntos sueltos: la voz no salta y vuelve en dos centésimas. */
function limar(hz) {
  const v = hz.map((h) => (h ? semitonos(h) : null)), vivos = v.filter((x) => x != null); if (vivos.length < 8) return hz.map(() => 0); const centro = medio(vivos);
  const w = v.map((x, i) => { if (x == null) return null; const cerca = v.slice(Math.max(0, i - 6), i + 7).filter((y) => y != null), c = cerca.length >= 5 ? medio(cerca) : centro; if (Math.abs(x - c) > 7) { const y = x > c ? x - 12 : x + 12; if (Math.abs(y - c) < 4) return y; return null; } return x; });
  return w.map((x, i) => { if (x == null) return 0; const q = w.slice(Math.max(0, i - 2), i + 3).filter((y) => y != null); return q.length < 3 ? 0 : Math.round(100 * 2 ** (medio(q) / 12) * 10) / 10; });
}

/**
 * Cuándo suena cada palabra de un verso. lugar: { a, b }; pal: sílabas de cada una; tr: tramos de voz de toda la grabación.
 * Los silencios de adentro se ajustan al final de palabra más cercano; entre ellos, el tiempo se reparte por sílabas.
 * Devuelve [{ a, b, suelta }]; suelta: después hay un silencio, así que se oye cómo termina.
 */
export function palabrasEn({ a, b }, pal, tr) {
  const den = tr.filter(([x, y]) => y > a && x < b).map(([x, y]) => [Math.max(a, x), Math.min(b, y)]); if (!den.length || !pal.length) return [];
  const voz = den.reduce((s, [x, y]) => s + y - x, 0), ps = pal.map((n) => Math.max(1, n)), S = ps.reduce((s, n) => s + n, 0), ac = [0]; for (const n of ps) ac.push(ac.at(-1) + n);
  const grupos = [[den[0]]]; for (const t of den.slice(1)) if (t[0] - grupos.at(-1).at(-1)[1] < 0.16) grupos.at(-1).push(t); else grupos.push([t]);
  const hasta = []; let dicho = 0, ant = 0; grupos.forEach((g, k) => { dicho += g.reduce((s, [x, y]) => s + y - x, 0); if (k === grupos.length - 1) return hasta.push(ps.length); const s = (dicho / voz) * S; let j = ant + 1; for (let i = ant + 1; i <= ps.length - (grupos.length - 1 - k); i++) if (Math.abs(ac[i] - s) < Math.abs(ac[j] - s)) j = i; hasta.push(j); ant = j; });
  const out = []; let de = 0; grupos.forEach((g, k) => { const z = Math.min(ps.length, hasta[k]), dur = g.reduce((s, [x, y]) => s + y - x, 0), sil = ac[z] - ac[de]; const en = (f) => { let q = f * dur; for (const [x, y] of g) { if (q <= y - x + 1e-9) return x + q; q -= y - x; } return g.at(-1)[1]; }; for (let i = de; i < z; i++) out.push({ a: en((ac[i] - ac[de]) / sil), b: en((ac[i + 1] - ac[de]) / sil), suelta: i === z - 1 }); de = z; });
  return out.length === ps.length ? out : [];
}

/** Cómo termina la voz entre a y b: sube, baja, queda o, si no se oye con claridad, null. Compara el último tercio con lo anterior. */
export function cadenciaEn(hz, a, b) {
  const xs = hz.slice(Math.max(0, Math.floor(Math.max(a, b - 0.6) * HZ)), Math.ceil(b * HZ)).filter(Boolean).map(semitonos); if (xs.length < 7) return null;
  const n = Math.max(3, Math.round(xs.length * 0.3)), d = medio(xs.slice(-n)) - medio(xs.slice(0, Math.max(3, Math.round(xs.length * 0.45)))); return d > 1.4 ? 'sube' : d < -1.4 ? 'baja' : 'queda';
}

/**
 * Lo que hizo el tono en cada verso, para comparar con el mapa: [{ cad: [por palabra], tono: [por palabra, 1 grave a 3 agudo | null], claro }].
 * claro: qué parte de la voz se pudo seguir, de 0 a 1.
 */
export function medirTono(hz, env, lugares, versos) {
  const tr = tramosDeVoz(env), s = hz.map((h) => (h ? semitonos(h) : null)), val = escala(s.filter((x) => x != null), 4);
  return lugares.map((l, i) => {
    const ps = palabrasEn(l, versos[i].pal, tr), en = (a, b) => s.slice(Math.floor(a * HZ), Math.ceil(b * HZ)), todo = en(l.a, l.b);
    return { ps, cad: ps.map((p) => (p.suelta ? cadenciaEn(hz, p.a, p.b) : null)), tono: ps.map((p) => { const q = en(p.a, p.b).filter((x) => x != null); return q.length >= 3 ? val(medio(q)) : null; }), claro: todo.length ? todo.filter((x) => x != null).length / todo.length : 0 };
  });
}
/** De lo medido a las tres alturas del mapa: lo habitual en 2; lo más bajo y lo más alto de esta lectura, en 1 y 3. Si casi no varía, se ve casi plano. */
function escala(xs, minimo) { if (!xs.length) return () => 2; const a = cuantil(xs, 0.08), b = cuantil(xs, 0.92), c = (a + b) / 2, m = Math.max(minimo, b - a) / 2; return (x) => Math.max(1, Math.min(3, 2 + (x - c) / m)); }

/** La lectura dicha como un mapa: líneas de volumen (f) y de tono (h) por verso, y los silencios (p: palabra → segundos). versos: [{ ws: [ids], pal }]. */
export function comoMapa(hz, env, lugares, versos) {
  const tr = tramosDeVoz(env), db = env.map((x) => 20 * Math.log10(Math.max(1e-4, x))), suena = (t) => tr.some(([a, b]) => t >= a && t < b), vivo = db.filter((_, i) => suena(i / HZ)), vol = escala(vivo, 9), s = hz ? hz.map((h) => (h ? semitonos(h) : null)) : null, ton = s && escala(s.filter((x) => x != null), 4), out = { f: [], h: [], p: {} };
  lugares.forEach((l, i) => {
    const { ws, pal } = versos[i], ps = palabrasEn(l, pal, tr); if (!ps.length) return;
    ps.forEach((p, k) => { const sig = ps[k + 1]?.a ?? lugares[i + 1]?.a; if (sig != null && sig - p.b >= 0.28) out.p[ws[k]] = Math.round((sig - p.b) * 10) / 10; });
    const linea = (fn) => { const c = []; ps.forEach((p, k) => { for (const [q, z] of [[0, 0.5], [0.5, 1]]) { const v = fn(p.a + (p.b - p.a) * q, p.a + (p.b - p.a) * z); if (v != null) c.push([k + (q + z) / 2, Math.round(v * 100) / 100]); } }); return c.length < 2 ? null : { v: null, a: ws[0], b: ws.at(-1), x: c[0][1], y: c.at(-1)[1], c }; };
    const f = linea((a, b) => { const q = vivoEn(db, a, b, suena); return q.length ? vol(cuantil(q, 0.7)) : null; }), h = s && linea((a, b) => { const q = s.slice(Math.floor(a * HZ), Math.max(Math.floor(a * HZ) + 1, Math.ceil(b * HZ))).filter((x) => x != null); return q.length >= 2 ? ton(medio(q)) : null; });
    if (f) out.f.push(f); if (h) out.h.push(h);
  });
  return out;
}
const vivoEn = (db, a, b, suena) => { const o = []; for (let i = Math.floor(a * HZ); i < Math.ceil(b * HZ); i++) if (suena(i / HZ) && db[i] != null) o.push(db[i]); return o; };

/** Una línea con menos dobleces: queda lo que cambia la forma. ps: [[lugar, valor]]. */
export function simplificar(ps, tol = 0.28) {
  if (ps.length < 3) return ps; const [a, y] = ps[0], [b, z] = ps.at(-1); let k = 0, d = 0; ps.forEach(([x, v], i) => { const e = Math.abs(v - y - ((z - y) * (x - a)) / (b - a || 1)); if (e > d) { d = e; k = i; } });
  return d <= tol ? [ps[0], ps.at(-1)] : [...simplificar(ps.slice(0, k + 1), tol), ...simplificar(ps.slice(k), tol).slice(1)];
}
/** La lectura grabada, escrita con los signos del mapa: para verla al lado de la que se dibujó. versos: [{ ws: [ids], pal }]. */
export function mapaDeVoz(hz, env, lugares, versos) {
  const q = comoMapa(hz, env, lugares, versos), li = (xs) => xs.map(({ a, b, x, y, c }) => { const s = simplificar(c); return { a, b, x: s[0][1], y: s.at(-1)[1], ...(s.length > 2 ? { c: s.slice(1, -1) } : {}) }; }), t = {};
  if (hz) medirTono(hz, env, lugares, versos).forEach((x, i) => x.cad.forEach((c, k) => { if (c && c !== 'queda') t[versos[i].ws[k]] = c; }));
  return { p: Object.fromEntries(Object.entries(q.p).map(([w, s]) => [w, s >= 0.8 ? 2 : 1])), t, e: {}, s: {}, u: [], f: li(q.f), h: li(q.h), r: [] };
}
/** El tono de toda la lectura en las alturas del mapa, momento a momento; null donde no se oye. */
export function alturas(hz) { const s = hz.map((h) => (h ? semitonos(h) : null)), val = escala(s.filter((x) => x != null), 4); return s.map((x) => (x == null ? null : val(x))); }
/** Las muestras de un archivo WAV de 16 bits y un canal, como los que guarda voz.js: para las grabaciones de antes. */
export function deWav(buf) { const d = new DataView(buf); if (d.byteLength < 46 || d.getUint32(0) !== 0x52494646 || d.getUint16(34, true) !== 16 || d.getUint16(22, true) !== 1) return null; const n = (d.byteLength - 44) >> 1, m = new Float32Array(n); for (let i = 0; i < n; i++) m[i] = d.getInt16(44 + i * 2, true) / 32768; return { m, tasa: d.getUint32(24, true) }; }
