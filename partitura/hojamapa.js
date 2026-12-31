// La hoja del mapa de lectura: el poema con sus signos y la clave, para imprimir, mandar o mirar. Tres formas de lo mismo:
//  - vertical: verso sobre verso, en A4;
//  - horizontal: el poema corrido en sistemas, como una partitura, con las franjas de tono, volumen y velocidad;
//  - comparada: cada verso dos veces, con un mapa y con el otro.
// Los signos salen de signos.js, los mismos de la pantalla; pdf.js los escribe. Módulo puro (sin DOM).
import { $t } from './idioma.js';
import { altura } from './mapa.js';
import { trazos, glifo, presentes, aire, margen, valorDe, ALT, VOL, PARTES } from './signos.js';

const TIN = '#1d1d1f', TEN = '#66666b', REG = '#d9d4c9', VOLU = '#9a5b00', VEL = '#1f7480', VOZ = '#a03d63', ELLOS = '#1f7480';
const COLOR = { f: VOLU, vol: VOLU, r: VEL, vel: VEL, dice: VEL, h: VOZ, alt: VOZ, t: VOZ, ton: VOZ, p: VOZ, pau: VOZ, u: VOZ, uni: VOZ, e: TIN, enf: TIN }, GRUESO = { pau: 0.06, uni: 0.085, enf: 0.09 };
const A4 = { w: 595, h: 842 }, M = 40;

/** Un trazo escrito como en SVG → sus tramos, punto por punto: [{ ps, cierra }]. */
export function aplanar(d) {
  const t = d.match(/[a-z]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/gi) || [], out = []; let i = 0, x = 0, y = 0, k = ''; const n = () => +t[i++], pon = () => out.at(-1).ps.push([x, y]);
  while (i < t.length) {
    if (/^[a-z]$/i.test(t[i])) k = t[i++]; const rel = k === k.toLowerCase(), c = k.toUpperCase(), X = () => n() + (rel ? x : 0), Y = () => n() + (rel ? y : 0);
    if (c === 'Z') { out.at(-1).cierra = true; continue; }
    if (c === 'M') { const a = X(), b = Y(); x = a; y = b; out.push({ ps: [[x, y]], cierra: false }); k = rel ? 'l' : 'L'; } else if (c === 'L') { const a = X(), b = Y(); x = a; y = b; pon(); } else if (c === 'H') { x = X(); pon(); } else if (c === 'V') { y = Y(); pon(); } else if (c === 'Q' || c === 'C') {
      const p = [[x, y]]; for (let z = 0; z < (c === 'Q' ? 2 : 3); z++) p.push([X(), Y()]); const fin = p.at(-1);
      for (let z = 1; z <= 10; z++) { let q = p; const u = z / 10; while (q.length > 1) q = q.slice(1).map(([a, b], m) => [q[m][0] + (a - q[m][0]) * u, q[m][1] + (b - q[m][1]) * u]); [[x, y]] = q; pon(); } [x, y] = fin;
    } else return out;
  }
  return out;
}
/** Los trazos de un mapa, en los términos de la hoja. */
const aOps = (xs, extra = {}) => xs.flatMap((o) => {
  const clase = o.c.split(' ').at(-1), c = COLOR[clase] || TIN; if (o.t) return [{ k: 't', x: o.x, y: o.y - 0.6, t: o.t, f: 'fuerte', q: 8, c, ...extra }]; const e = o.e || 1, x = o.x || 0, y = o.y || 0;
  return aplanar(o.d).map(({ ps, cierra }) => { const z = ps.map(([a, b]) => [x + a * e, y + b * e]); return cierra ? { k: 'p', ps: z, c, ...extra } : { k: 'l', ps: z.length > 1 ? z : [z[0], [z[0][0] + 0.01, z[0][1]]], c, an: o.e ? (GRUESO[clase] || 0.075) * e : o.an, ...extra }; });
});
const junto = (w) => (w.pre || '') + w.t + (w.post || ''), ancho8 = (medir) => (t) => medir(t, 'fuerte', 8) + 8;

/** La clave: solo los signos que hay. Devuelve sus trazos y dónde termina. */
function clave(ms, y, W, medir) {
  const ya = new Set(), xs = ms.flatMap(presentes).filter(([k, v]) => !ya.has(`${k}/${v}`) && ya.add(`${k}/${v}`)), ops = [], e = 11; let x = M;
  for (const [k, v, n] of xs) { const an = 2.2 * e + 5 + medir(n, 'texto', 9) + 14; if (x > M && x + an > M + W) { x = M; y += 19; } for (const g of glifo(k, valorDe(k, v))) for (const { ps } of aplanar(g.d)) { const z = ps.map(([a, b]) => [x + (a + (g.x || 0)) * e, y + b * e]); ops.push(g.lleno ? { k: 'p', ps: z, c: COLOR[k] } : { k: 'l', ps: z.length > 1 && (z.length > 2 || z[0][0] !== z[1][0] || z[0][1] !== z[1][1]) ? z : [z[0], [z[0][0] + 0.01, z[0][1]]], c: COLOR[k], an: (g.an || 0.09) * e, ...(g.o ? { o: g.o } : {}) }); } ops.push({ k: 't', x: x + 2.1 * e, y: y + 3, t: n, f: 'texto', q: 9, c: TIN }); x += an; }
  return { ops, y: xs.length ? y + 16 : y };
}
function cabecera(d, rot, W, medir) {
  const ops = [{ k: 't', x: M, y: M + 9, t: rot, f: 'texto', q: 10, c: TEN }, { k: 't', x: M, y: M + 38, t: d.titulo, f: 'poema', q: medir(d.titulo, 'poema', 25) > W ? 15 : 25, c: TIN }]; let y = M + 38; if (d.autor) { y += 16; ops.push({ k: 't', x: M, y, t: d.autor, f: 'texto', q: 10.5, c: TEN }); }
  return { ops, y: y + 24 };
}
/** El texto que sigue al poema: lo que el mapa le pregunta a la escritura, o dónde se separan dos mapas. */
function renglonesDe(t, ancho, f, q, medir) { const out = ['']; for (const p of t.split(' ')) { const z = out.at(-1) ? `${out.at(-1)} ${p}` : p; if (medir(z, f, q) > ancho && out.at(-1)) out.push(p); else out[out.length - 1] = z; } return out; }

/** Reparte en hojas: pon(alto) da el lugar de lo que sigue y abre otra hoja si no entra. */
function hojas(tam, desde) { const hs = [[]]; let y = desde; return { hs, get y() { return y; }, pon(alto, junta = 0) { if (y + alto + junta > tam.h - 44 && y > M + 1) { hs.push([]); y = M; } const a = y; y += alto; return a; } }; }
const pie = (hs, tam, d, rot) => hs.map((ops, i) => ({ ...tam, ops: [...ops, { k: 't', x: M, y: tam.h - 22, t: `${d.titulo} · ${rot}`, f: 'texto', q: 8, c: TEN }, { k: 't', x: tam.w - M, y: tam.h - 22, t: hs.length > 1 ? `Partitura · ${i + 1} / ${hs.length}` : 'Partitura', f: 'texto', q: 8, c: TEN, al: 'right' }] }));
/** Los trazos se calculan de una vez, porque una línea puede pasar de un verso a otro; cada uno va a la hoja de su renglón. */
function repartir(H, tam, m, versos, Rs, medir, extra) {
  for (const o of aOps(trazos(m, versos, Rs, true, ancho8(medir)), extra)) { const y = o.ps ? o.ps[0][1] : o.y, i = Math.max(0, Math.min(H.hs.length - 1, Math.floor(y / tam.h))), baja = i * tam.h; H.hs[i].push(o.ps ? { ...o, ps: o.ps.map(([a, b]) => [a, b - baja]) } : { ...o, y: o.y - baja }); }
}
/** Ubica un verso en uno o más renglones, con lugar para sus signos. */
function colocar(v, m, x0, ancho, q, medir) {
  const esp = medir(' ', 'poema', q), rs = [[]]; let x = x0 + (v.sang || 0) * 0.33 * q; for (const w of v.ws) { const t = junto(w), an = medir(t, 'poema', q); if (rs.at(-1).length && x + an > x0 + ancho) { rs.push([]); x = x0 + q; } rs.at(-1).push({ w: w.id, t, x0: x, x1: x + an, fin: false }); x += an + esp + Math.max(0, margen(m, w.id, false)) * q; }
  rs.at(-1).at(-1).fin = true; return rs;
}
function preguntas(H, d, titulo, xs, W, medir) {
  if (!xs?.length) return; let y = H.pon(34, 30); H.hs.at(-1).push({ k: 't', x: M, y: y + 22, t: titulo, f: 'fuerte', q: 12, c: TIN });
  for (const { n, t } of xs) { const rs = renglonesDe(t, W - 34, 'texto', 10, medir); y = H.pon(rs.length * 13.5 + 5); H.hs.at(-1).push({ k: 't', x: M + 20, y: y + 10, t: String(n), f: 'fuerte', q: 9, c: TEN, al: 'right' }, ...rs.map((r, i) => ({ k: 't', x: M + 30, y: y + 10 + i * 13.5, t: r, f: 'texto', q: 10, c: TIN }))); }
}

/**
 * Verso sobre verso. d: { titulo, autor, versos, mapas: [{ n, m }], preguntas: [{ n: verso, t }], suelta }. Con dos mapas, cada verso va dos veces.
 * suelta: sin cabecera ni pie, en una sola hoja a la medida: para mostrarla dentro de la pantalla.
 */
export function vertical(d, medir, { q = 16, ancho = A4.w } = {}) {
  const dos = d.mapas.length > 1, tam = d.suelta ? { w: ancho, h: 1e5 } : A4, W = tam.w - M * 2, ms = d.mapas.map((x) => x.m), rot = dos ? $t`Dos mapas: ${d.mapas[0].n} y ${d.mapas[1].n}` : d.mapas[0].n, conh = ms.some((m) => m.h?.length); if (dos) q = 14;
  const cab = d.suelta ? { ops: [], y: 6 } : cabecera(d, rot, W, medir), cl = d.suelta ? { ops: [], y: cab.y } : clave(ms, cab.y, W, medir), H = hojas(tam, cl.y + 4), Rs = ms.map(() => []), as = ms.map((m) => aire(m, d.versos, conh)); H.hs[0].push(...cab.ops, ...cl.ops);
  if (dos) { const y = H.pon(18); d.mapas.forEach((x, k) => { const a = M + k * (W / 2); H.hs[0].push({ k: 'r', x: a, y, w: 3, h: 10, c: k ? ELLOS : TIN, rx: 1.5 }, { k: 't', x: a + 9, y: y + 8.5, t: x.n, f: 'fuerte', q: 9.5, c: k ? ELLOS : TIN }); }); }
  let n = 0;
  for (const v of d.versos) {
    if (v.corte) { H.pon(q * 0.9); continue; } n++; const filas = ms.map((m) => colocar(v, m, M + 24, W - 24, q, medir)), altos = as.map((a) => (1.27 + a.arriba + a.abajo + 0.14) * q), todo = filas.reduce((s, f, k) => s + f.length * altos[k], 0);
    filas.forEach((f, k) => f.forEach((ws, i) => {
      const y = H.pon(altos[k], k || i ? 0 : todo - altos[0]), h = H.hs.length - 1, b0 = y + as[k].arriba * q, base = b0 + 0.95 * q; H.hs[h].push(...ws.map((w) => ({ k: 't', x: w.x0, y: base, t: w.t, f: 'poema', q, c: k ? ELLOS : TIN }))); if (!k && !i) H.hs[h].push({ k: 't', x: M + 12, y: base, t: String(n), f: 'texto', q: 8.5, c: TEN, al: 'right' });
      if (dos) H.hs[h].push({ k: 'r', x: M + 17, y: b0, w: 2, h: 1.2 * q, c: k ? ELLOS : TIN, rx: 1 });
      Rs[k].push({ em: q, b0: b0 + h * tam.h, b1: b0 + 1.27 * q + h * tam.h, h: conh, fila: false, ws });
    })); if (dos) H.pon(5);
  }
  ms.forEach((m, k) => repartir(H, tam, m, d.versos, Rs[k], medir)); preguntas(H, d, dos ? $t('Dónde se separan') : $t('Para pensar'), d.preguntas, W, medir);
  return d.suelta ? [{ w: tam.w, h: Math.ceil(H.y + 6), ops: H.hs[0] }] : pie(H.hs, tam, d, rot);
}

/** El poema corrido, en sistemas: cada uno con su franja de tono, de volumen y de velocidad. */
export function sistemas(d, medir, { q = 14 } = {}) {
  const tam = { w: A4.h, h: A4.w }, W = tam.w - M * 2, { m, n: rot } = d.mapas[0], cab = cabecera(d, rot, W, medir), cl = clave([m], cab.y, W, medir), H = hojas(tam, cl.y), Rs = [], izq = 58, esp = medir(' ', 'poema', q), alto = 8.2 * q; H.hs[0].push(...cab.ops, ...cl.ops);
  // cada verso entero en su sistema, salvo que no entre en ninguno
  const lineas = [[]]; let x = 0, n = 0; const mide = (w, u) => medir(junto(w), 'poema', q) + esp + margen(m, w.id, true, !u) * q;
  for (const v of d.versos) { if (v.corte) continue; n++; const an = v.ws.reduce((s, w, i) => s + mide(w, i === v.ws.length - 1), 0) + 1.4 * q; if (x && x + an > W - izq) { lineas.push([]); x = 0; } v.ws.forEach((w, i) => { const u = i === v.ws.length - 1, a = mide(w, u); if (x + a > W - izq && x) { lineas.push([]); x = 0; } lineas.at(-1).push({ w: w.id, t: junto(w), x0: M + izq + x, x1: M + izq + x + medir(junto(w), 'poema', q), fin: u, n: i ? 0 : n }); x += a + (u ? 1.4 * q : 0); }); }
  for (const ws of lineas.filter((l) => l.length)) {
    const y = H.pon(alto), h = H.hs.length - 1, op = H.hs[h], b0 = y + 5.1 * q, b1 = b0 + 1.27 * q, R = { em: q, b0, b1, fila: true, ws }, a = ws[0].x0 - 0.3 * q, b = Math.min(M + W, ws.at(-1).x1 + 1.5 * q); for (const [c, p, z] of [[VOZ, b0 - 4.92 * q, b0 - 2.7 * q], [VOLU, b0 - 2.4 * q, b0 - 0.08 * q], [VEL, b1 + 0.14 * q, b1 + 1.1 * q]]) op.push({ k: 'r', x: a, y: p, w: b - a, h: z - p, c, rx: 3, o: 0.06 });
    for (const [k, N, c] of [['h', ALT, VOZ], ['f', VOL, VOLU]]) for (const v of [1, 2, 3]) op.push({ k: 'l', ps: [[a, altura(R, k, v)], [b, altura(R, k, v)]], c, an: 0.5, o: 0.45, raya: [1, 4] }, { k: 't', x: a - 5, y: altura(R, k, v) + 2.6, t: v === 2 ? PARTES[k].n : N[v], f: v === 2 ? 'fuerte' : 'texto', q: 7.5, c, al: 'right' }); op.push({ k: 't', x: a - 5, y: b1 + 0.62 * q + 2.6, t: PARTES.r.n, f: 'fuerte', q: 7.5, c: VEL, al: 'right' });
    for (const w of ws) { op.push({ k: 't', x: w.x0, y: b0 + 0.95 * q, t: w.t, f: 'poema', q, c: TIN }); if (w.n) op.push({ k: 'l', ps: [[w.x0 - 0.55 * q, b0 - 4.92 * q], [w.x0 - 0.55 * q, b1 + 1.1 * q]], c: REG, an: 0.8 }, { k: 't', x: w.x0 - 0.1 * q, y: b0 - 5.06 * q, t: String(w.n), f: 'texto', q: 7.5, c: TEN }); }
    Rs.push({ ...R, b0: b0 + h * tam.h, b1: b1 + h * tam.h });
  }
  repartir(H, tam, m, d.versos, Rs, medir); preguntas(H, d, $t('Para pensar'), d.preguntas, W, medir); return pie(H.hs, tam, d, rot);
}
