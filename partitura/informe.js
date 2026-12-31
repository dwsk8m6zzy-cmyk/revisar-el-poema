// El informe de un carril solo: qué hay en esa capa, verso por verso. Dos formas de la misma información:
//  - vertical, en hojas A4: el poema a la izquierda, lo marcado al costado como notas y las flechas como arcos en el margen;
//  - horizontal, en una hoja muy ancha: el poema en una sola fila y debajo una calle por valor, como una pileta.
// Acá se decide dónde va cada cosa; pdf.js la escribe. Módulo puro (sin DOM).
import { $t } from './idioma.js';
import { renglones } from './capas.js';

export const A4 = { w: 595, h: 842 }, ANCHA = 14000; // un PDF no admite hojas de más de 14400 puntos
export const TIN = '#1d1d1f', TEN = '#66666b', REG = '#d9d4c9', CAL = '#f6f4ee', SEL = '#fbeca6';

/**
 * d: { carril, dice, pregunta, titulo, autor, versos: [{ n, blanco, sang, pal: [{ w, t }] }], orden: si las filas van de menos a más,
 *      filas: [{ k, n, c }], marcas: [{ ws, f, t, d, nivel, tr, leve }], flechas: [{ A, B, f, t, dir }], porVerso: [texto], serie: { n, ys } }
 * En una marca: f es la fila; t, lo que se agrega al valor; d, la parte dicha; nivel, de 0 (palabra) a 4; tr, si son sílabas: { w0, a, w1, b }.
 */

/** Parte en renglones un texto de varias letras. partes: [[texto, letra]] → [[{ x, t, f }]] */
export function repartir(partes, ancho, q, medir) {
  const out = [[]]; let x = 0;
  for (const [t, f] of partes) for (const p of t.split(/(?<= )/)) {
    const w = medir(p, f, q); if (x && x + medir(p.trimEnd(), f, q) > ancho) { out.push([]); x = 0; }
    const u = out.at(-1).at(-1); if (u?.f === f) u.t += p; else out.at(-1).push({ x, t: p, f }); x += w;
  }
  return out;
}
export const corto = (t, f, q, ancho, medir) => { if (medir(t, f, q) <= ancho) return t; let s = t; while (s.length > 1 && medir(`${s}…`, f, q) > ancho) s = s.slice(0, -1); return s.length > 1 ? `${s.trimEnd()}…` : ''; };
/** Un tramo del dibujo: lo que cae entre a y b, corrido al comienzo de la hoja. eje: 'x' | 'y'. */
export function tramo(ops, eje, a, b, al, otro, medir) {
  const caja = (o) => { if (o.k === 'l') { const v = o.ps.map((p) => p[eje === 'x' ? 0 : 1]); return [Math.min(...v), Math.max(...v)]; } if (o.k === 'c') return [o[eje] - o.r, o[eje] + o.r]; if (o.k === 't') { if (eje === 'y') return [o.y - o.q, o.y + 3]; const w = medir(o.t, o.f, o.q), x = o.al === 'center' ? o.x - w / 2 : o.al === 'right' ? o.x - w : o.x; return [x, x + w]; } return [o[eje], o[eje] + o[eje === 'x' ? 'w' : 'h']]; };
  const d = al - a, mueve = (o) => (o.k === 'l' ? { ...o, ps: o.ps.map(([x, y]) => (eje === 'x' ? [x + d, y] : [x, y + d])) } : { ...o, [eje]: o[eje] + d });
  return [{ k: 'q', ...(eje === 'x' ? { x: al, w: b - a, y: 0, h: otro } : { x: 0, w: otro, y: al, h: b - a }) }, ...ops.filter((o) => { const [p, q] = caja(o); return q > a && p < b; }).map(mueve), { k: 'Q' }];
}
export const punta = (x, y, s, c, q = 5) => ({ k: 'l', ps: [[x + s * q, y - q * 0.75], [x, y], [x + s * q, y + q * 0.75]], c, an: 1.3 });
export const disco = (x, y, n, c, r = 5.6) => [{ k: 'c', x, y, r, c }, { k: 't', x, y: y + r * 0.42, t: String(n), f: 'fuerte', q: n > 99 ? r * 0.95 : r * 1.25, c: '#ffffff', al: 'center' }];
const lugares = (d) => { const m = new Map(); d.versos.forEach((v, i) => v.pal.forEach((p, j) => m.set(p.w, { i, j, t: p.t }))); return m; };
/** Lo común a las dos formas: marcas y flechas vivas, en orden de lectura, y las flechas numeradas. */
export function preparar(d) {
  const L = lugares(d); let g = 0; const G = new Map(); d.versos.forEach((v) => v.pal.forEach((p) => G.set(p.w, g++)));
  const viva = (ws) => ws.length && ws.every((w) => L.has(w)), ini = (ws) => G.get(ws[0]);
  const marcas = d.marcas.filter((m) => viva(m.ws)).map((m) => ({ ...m, vs: [L.get(m.ws[0]).i, L.get(m.ws.at(-1)).i] })).sort((a, b) => ini(a.ws) - ini(b.ws) || b.ws.length - a.ws.length);
  const flechas = (d.flechas || []).filter((r) => viva(r.A) && viva(r.B)).sort((a, b) => ini(a.A) - ini(b.A) || ini(a.B) - ini(b.B)).map((r, i) => ({ ...r, i: i + 1 }));
  return { L, G, n: g, marcas, flechas, F: new Map(d.filas.map((f) => [f.k, f])) };
}
export const sep = (t) => (/^[\d(«]/.test(t) ? ' ' : ', '); // «Alto 7», pero «Fuerza 2, abre el verso»
export const mayus = (t) => (t[0] || '').toUpperCase() + t.slice(1);
const versosDichos = (is) => { const s = [...new Set(is)].sort((a, b) => a - b), o = []; for (const i of s) { if (o.at(-1)?.[1] === i - 1) o.at(-1)[1] = i; else o.push([i, i]); } return o.map(([a, b]) => (a === b ? `v${a + 1}` : `v${a + 1}${b === a + 1 ? ', ' : '–'}v${b + 1}`)).join(', '); };

// ---------- vertical ----------

export function vertical(d, medir) {
  const M = 40, W = A4.w - M * 2, P = preparar(d), { L, marcas, flechas, F } = P, ops = [], cortes = [0], t = (x, y, s, f, q, c = TIN, al = 'left') => ops.push({ k: 't', x, y, t: s, f, q, c, al });
  let y = 0;
  // cabecera
  t(M, y + 9, `${d.titulo}${d.autor ? `, ${d.autor}` : ''}`, 'texto', 10, TEN); y += 34; t(M, y, d.carril, 'poema', 26); y += 17;
  for (const l of repartir([[mayus(d.dice), 'texto']], W, 10.5, medir)) { for (const r of l) t(M + r.x, y, r.t, r.f, 10.5, TEN); y += 14; }
  { let x = M; y += 5; for (const f of d.filas.filter((q) => q.n)) { const an = medir(f.n, 'texto', 9) + 24; if (x > M && x + an > M + W) { x = M; y += 15; } ops.push({ k: 'r', x, y: y - 7, w: 9, h: 9, c: f.c, rx: 2, o: 0.75 }); t(x + 13, y + 1, f.n, 'texto', 9); x += an; } if (d.filas.some((q) => q.n)) y += 14; }
  y += 8; ops.push({ k: 'l', ps: [[M, y], [M + W, y]], c: REG, an: 0.8 }); y += 20;
  // medidas de las columnas
  const barras = marcas.filter((m) => !m.leve && (m.vs[0] !== m.vs[1] || m.nivel >= 3)), enB = renglones(barras.map((m) => ({ x0: m.vs[0], x1: m.vs[1] + 0.5 })), 0), nB = Math.max(0, ...enB.map((k) => k + 1)), X = M + 22 + nB * 5;
  const largo = (v, q) => v.sang * q * 0.55 + medir(v.pal.map((p) => p.t).join(' '), 'poema', q); let q = 14; while (q > 10.5 && Math.max(0, ...d.versos.map((v) => largo(v, q))) > 232) q -= 0.5;
  const an = Math.max(130, Math.min(232, Math.ceil(Math.max(0, ...d.versos.map((v) => largo(v, q)))) + 2)), arcos = flechas.map((r) => ({ r, a: L.get(r.A[0]).i, b: L.get(r.B[0]).i })).map((e) => ({ ...e, lo: Math.min(e.a, e.b), hi: Math.max(e.a, e.b) })).sort((e, f) => e.hi - e.lo - (f.hi - f.lo)), carr = [];
  for (const e of arcos) { let k = carr.findIndex((c) => c.every((o) => o.hi < e.lo || o.lo > e.hi)); if (k < 0) { k = carr.length; carr.push([]); } carr[k].push(e); e.k = k; }
  const paso = Math.min(9, 96 / Math.max(1, carr.length)), canal = flechas.length ? carr.length * paso + 26 : 22, Xn = X + an + canal, libre = Math.max(64, W + M - Xn - 210), An = W + M - Xn - libre - 14, xl = M + W - libre;
  const pos = new Map(), filaV = []; t(xl + 8, y - 6, $t('Para anotar'), 'texto', 8, TEN); const y0 = y;
  d.versos.forEach((v, i) => {
    if (v.blanco && i) y += 12; if (i) cortes.push(y - 2);
    // el verso, en uno o más renglones
    let x = X + v.sang * q * 0.55, k = 0; const esp = medir(' ', 'poema', q), alto = q * 1.5, base = y + q; for (const p of v.pal) { const w = medir(p.t, 'poema', q); if (x > X && x + w > X + an) { k++; x = X + 14; } pos.set(p.w, { x0: x, x1: x + w, y: base + k * alto, t: p.t, i }); x += w + esp; }
    const fin = Math.max(X, ...v.pal.slice(-1).map((p) => pos.get(p.w).x1)), yFin = base + k * alto; t(M + 12, base, String(v.n), 'texto', 8.5, TEN, 'right');
    // lo marcado que empieza acá, como notas
    const notas = [], suyas = marcas.filter((m) => m.vs[0] === i && !m.leve && !m.calla), grupos = new Map(); if (d.porVerso?.[i]) notas.push({ p: [[d.porVerso[i], 'texto']] });
    for (const m of suyas) { const f = F.get(m.f), ancha = m.vs[0] !== m.vs[1] || m.nivel >= 3, key = `${m.f}/${m.t || ''}/${ancha ? m.ws.join() : ''}`, g = grupos.get(key); if (g) { if (m.d && !g.ds.includes(m.d)) g.ds.push(m.d); continue; } const n = { c: f?.c, v: f?.n || '', x: m.t || '', ds: m.d && (m.vs[0] !== m.vs[1] || !ancha) ? [m.d] : [], ancha }; grupos.set(key, n); notas.push(n); }
    for (const n of notas) if (!n.p) n.p = [[n.v, 'fuerte'], [`${n.x ? `${n.v ? sep(n.x) : ''}${n.x}` : ''}${n.ds.length ? `: ${n.ds.join(', ')}` : ''}`, 'texto']].filter(([s]) => s);
    for (const r of flechas) if (L.get(r.A[0]).i === i) notas.push({ i: r.i, c: F.get(r.f)?.c || TIN, p: [[mayus(r.t), 'texto']] });
    let yn = y + 9.5; for (const n of notas) { const rs = repartir(n.p, An - 14, 9.3, medir); if (n.i) ops.push(...disco(Xn + 4, yn - 3, n.i, n.c)); else if (n.c) ops.push({ k: 'r', x: Xn, y: yn - 7.4, w: 8, h: 8, c: n.c, rx: 2, o: 0.75 }); for (const l of rs) { for (const r of l) t(Xn + 14 + r.x, yn, r.t, r.f, 9.3); yn += 12; } yn += 2.5; }
    if (notas.length && !flechas.length) ops.push({ k: 'l', ps: [[fin + 6, yFin - q * 0.28], [Math.max(fin + 8, Xn - 14), yFin - q * 0.28], [Xn - 6, y + 6.5]], c: REG, an: 0.7 });
    const h = Math.max((k + 1) * alto, yn - y - 6) + 9; filaV[i] = { y, h: h - 9, fin, yFin, puntas: 0, de: 0 }; y += h;
  });
  ops.push({ k: 'l', ps: [[xl, y0 - 12], [xl, y - 6]], c: REG, an: 0.7, raya: [1, 3] });
  // lo marcado, sobre el poema: lo más corto se pinta; lo que lo abarca se subraya
  const trazos = [], pinta = [], pintadas = new Map(), segs = (m) => { const o = []; for (const w of m.ws) { const p = pos.get(w), x0 = m.tr && w === m.tr.w0 ? p.x0 + medir(p.t.slice(0, m.tr.a), 'poema', q) : p.x0, x1 = m.tr && w === m.tr.w1 ? p.x0 + medir(p.t.slice(0, m.tr.b), 'poema', q) : p.x1, u = o.at(-1); if (u && u.y === p.y) u.x1 = x1; else o.push({ x0, x1, y: p.y }); } return o; };
  for (const m of [...marcas].filter((o) => !o.leve && o.vs[0] === o.vs[1] && o.nivel < 3).sort((a, b) => a.ws.length - b.ws.length)) {
    const c = F.get(m.f)?.c || TIN, n = Math.max(0, ...m.ws.map((w) => (m.tr ? 0 : pintadas.get(w) || 0))); m.ws.forEach((w) => pintadas.set(w, n + 1));
    for (const s of segs(m)) if (!n) pinta.push({ k: 'r', x: s.x0 - 1.5, y: s.y - q * 0.82, w: s.x1 - s.x0 + 3, h: q * 1.12, c, rx: 2.5, o: 0.3 }); else trazos.push({ k: 'l', ps: [[s.x0, s.y + 2.5 + n * 2.2], [s.x1, s.y + 2.5 + n * 2.2]], c, an: 1.4 });
  }
  ops.push(...pinta, ...trazos); for (const p of pos.values()) t(p.x0, p.y, p.t, 'poema', q);
  barras.forEach((m, k) => { const a = filaV[m.vs[0]], b = filaV[m.vs[1]]; ops.push({ k: 'r', x: X - 7 - enB[k] * 5, y: a.y + 1, w: 2.6, h: b.y + Math.max(q * 1.3, b.yFin - b.y + 4) - a.y, c: F.get(m.f)?.c || TIN, rx: 1.3 }); });
  // las flechas: salen del final del verso, corren por el margen y entran donde llegan
  for (const e of arcos) { filaV[e.a].puntas++; filaV[e.b].puntas++; }
  const boca = (i) => { const f = filaV[i], s = Math.min(4.5, (f.h - 4) / Math.max(1, f.puntas)); return f.yFin - q * 0.28 + (f.de++ - (f.puntas - 1) / 2) * s; }, encima = new Map();
  for (const e of [...arcos].sort((a, b) => a.r.i - b.r.i)) {
    const { r } = e, c = F.get(r.f)?.c || TIN, xk = X + an + 14 + e.k * paso, ya = boca(e.a), yb = boca(e.b), xa = filaV[e.a].fin + 5, xb = filaV[e.b].fin + 5;
    ops.push({ k: 'l', ps: [[xa, ya], [xk, ya], [xk, yb], [xb, yb]], c, an: 1.1, o: 0.85 }); if (r.dir) ops.push(punta(xb, yb, 1, c, 4)); else ops.push({ k: 'c', x: xb, y: yb, r: 1.8, c }); ops.push({ k: 'c', x: xa, y: ya, r: 1.8, c });
    ops.push(...disco(xk, (ya + yb) / 2 + (e.k % 2 ? 6 : -6) * (Math.abs(ya - yb) > 40), r.i, c, 4.6));
    for (const ws of [r.A, r.B]) { const en = d.versos[L.get(ws[0]).i].pal, i = L.get(ws[0]).i; if (L.get(ws.at(-1)).i !== i || ws.length === en.length) continue; const s = segs({ ws }), z = s.at(-1), n = encima.get(ws.at(-1)) || 0; encima.set(ws.at(-1), n + 1); for (const u of s) ops.push({ k: 'l', ps: [[u.x0, u.y + 3 + n * 1.8], [u.x1, u.y + 3 + n * 1.8]], c, an: 1.2 }); t(z.x1 - n * 7, z.y - q * 0.72, String(r.i), 'fuerte', 6.2, c, 'right'); }
  }
  // resumen
  const cuenta = d.filas.filter((f) => f.n).map((f) => { const ms = marcas.filter((m) => m.f === f.k && !m.calla), fs = flechas.filter((r) => r.f === f.k); return { f, n: ms.length + fs.length, vs: [...ms.map((m) => m.vs[0]), ...fs.map((r) => L.get(r.A[0]).i)] }; }).filter((x) => x.n), tope = Math.max(1, ...cuenta.map((x) => x.n));
  const titulo = (s, alto) => { cortes.push({ y, alto }); y += 14; t(M, y + 6, s, 'fuerte', 12); y += 20; };
  if (cuenta.length) {
    titulo($t('Cuánto aparece'), 20 + cuenta.length * 16);
    for (const { f, n, vs } of cuenta) { cortes.push(y - 2); t(M, y + 8, corto(f.n, 'texto', 9.5, 118, medir), 'texto', 9.5); ops.push({ k: 'r', x: M + 124, y: y + 1, w: Math.max(3, (110 * n) / tope), h: 8, c: f.c, rx: 2, o: 0.75 }); t(M + 124 + (110 * n) / tope + 6, y + 8, String(n), 'fuerte', 9.5); repartir([[versosDichos(vs), 'texto']], W - 272, 9, medir).forEach((l, k) => { if (k) y += 11; for (const r of l) t(M + 272 + r.x, y + 8, r.t, r.f, 9, TEN); }); y += 16; }
  }
  const G = P.G, xg = (g) => M + 96 + ((W - 104) * (g + 0.5)) / P.n, abajo = (yy) => { let u = -99; d.versos.forEach((v, i) => { const x = xg(G.get(v.pal[0]?.w) ?? 0); if (v.pal.length && x - u > 17) { t(x, yy + 11, `v${v.n}`, 'texto', 7.5, TEN, 'center'); u = x; } if (v.blanco && i && v.pal.length) ops.push({ k: 'l', ps: [[x - 5, yy - 4], [x - 5, yy + 3]], c: TEN, an: 0.7 }); }); };
  if (d.orden && !d.suelta && marcas.filter((m) => !m.leve).length > 1) {
    const fs = d.filas, alto = fs.length * 17, Y = (k) => y + (fs.length - 1 - fs.findIndex((f) => f.k === k)) * 17 + 8; titulo($t('En orden de lectura'), alto + 44);
    fs.forEach((f) => { ops.push({ k: 'l', ps: [[M + 96, Y(f.k)], [M + W, Y(f.k)]], c: REG, an: 0.6 }); t(M, Y(f.k) + 3, corto(f.n, 'texto', 9, 90, medir), 'texto', 9); });
    for (const nv of new Set(marcas.map((m) => m.nivel))) { const ms = marcas.filter((m) => m.nivel === nv && !m.leve); if (ms.length > 1) ops.push({ k: 'l', ps: ms.map((m) => [xg((G.get(m.ws[0]) + G.get(m.ws.at(-1))) / 2), Y(m.f)]), c: TEN, an: 0.8, o: 0.55 }); }
    for (const m of marcas) if (!m.leve) { const a = xg(G.get(m.ws[0])), b = xg(G.get(m.ws.at(-1))), c = F.get(m.f)?.c || TIN; if (b - a > 6) ops.push({ k: 'r', x: a - 2, y: Y(m.f) - 2.5, w: b - a + 4, h: 5, c, rx: 2.5 }); else ops.push({ k: 'c', x: (a + b) / 2, y: Y(m.f), r: 3, c }); }
    y += alto; abajo(y); y += 24;
  }
  if (d.serie) {
    const ys = d.serie.ys, hi = Math.max(...ys), lo = Math.min(...ys), Y = (v) => y + 58 - (hi > lo ? ((v - lo) / (hi - lo)) * 46 : 23), c = d.filas[0]?.c || TIN, xv = (i) => M + 26 + ((W - 40) * (i + 0.5)) / ys.length; titulo(d.serie.n, 100);
    ops.push({ k: 'l', ps: ys.map((v, i) => [xv(i), Y(v)]), c, an: 1.4 }); let u = -99; ys.forEach((v, i) => { ops.push({ k: 'c', x: xv(i), y: Y(v), r: 2.4, c }); if (xv(i) - u > 15) { t(xv(i), Y(v) - 6, String(v), 'texto', 8, TIN, 'center'); t(xv(i), y + 76, `v${i + 1}`, 'texto', 7.5, TEN, 'center'); u = xv(i); } }); y += 86;
  }
  if (!marcas.length && !flechas.length && !d.porVerso) { y += 8; for (const l of repartir([[$t('Todavía no hay nada marcado en esta capa. La hoja sirve igual para marcar a mano.'), 'texto']], W, 10, medir)) { for (const r of l) t(M + r.x, y + 8, r.t, r.f, 10, TEN); y += 14; } }
  if (d.pregunta) { cortes.push(y); y += 14; for (const l of repartir([[d.pregunta, 'poema']], W, 13, medir)) { for (const r of l) t(M + r.x, y + 8, r.t, r.f, 13); y += 17; } }
  return enHojas(ops, cortes, y, d, medir);
}
/** En hojas: se corta entre versos, nunca en medio de uno. */
export function enHojas(ops, cortes, y, d, medir) {
  const M = 40, tope1 = A4.h - M - 46, hojas = []; cortes.push(y + 6); let a = 0; const cs = cortes.map((c) => (typeof c === 'number' ? { y: c, alto: 0 } : c));
  while (a < y) { let b = a; for (const c of cs) if (c.y > b && c.y - a <= tope1) b = c.y; if (b <= a) b = a + tope1; const pide = cs.find((c) => c.alto && c.y > a && c.y < b && c.y + c.alto - a > tope1); if (pide) b = pide.y; hojas.push([a, b]); a = b >= y ? Infinity : b; }
  return hojas.map(([p, z], k) => ({ ...A4, ops: [...tramo(ops, 'y', p, z, M, A4.w, medir), { k: 't', x: M, y: A4.h - 24, t: `${d.titulo} · ${d.carril}`, f: 'texto', q: 8, c: TEN }, { k: 't', x: A4.w - M, y: A4.h - 24, t: hojas.length > 1 ? `Partitura · ${k + 1} / ${hojas.length}` : 'Partitura', f: 'texto', q: 8, c: TEN, al: 'right' }] }));
}

// ---------- análisis ----------

/**
 * El análisis de cada oración, como se hace en el pizarrón: arriba de cada palabra, su clase; debajo, una llave por parte, de la más corta a la más larga.
 * d: { carril, dice, titulo, autor, oraciones: [{ dice, pal: [{ t, clase, verso }], partes: [{ a, b, n, s, c }] }], siglas: [[s, n]] }. a y b: primera y última palabra; n, el nombre; s, la sigla.
 */
export function analisis(d, medir) {
  const M = 40, W = A4.w - M * 2, q = 15, F = 21, ops = [], cortes = [0], t = (x, y, s, f, z, c = TIN, al = 'left') => ops.push({ k: 't', x, y, t: s, f, q: z, c, al }); let y = 0;
  t(M, y + 9, `${d.titulo}${d.autor ? `, ${d.autor}` : ''}`, 'texto', 10, TEN); y += 34; t(M, y, d.carril, 'poema', 26); y += 17;
  for (const l of repartir([[mayus(d.dice), 'texto']], W, 10.5, medir)) { for (const r of l) t(M + r.x, y, r.t, r.f, 10.5, TEN); y += 14; }
  y += 2; ops.push({ k: 'l', ps: [[M, y], [M + W, y]], c: REG, an: 0.8 }); y += 12;
  d.oraciones.forEach((o, n) => {
    // cada parte baja hasta quedar debajo de todas las que abarca
    const ps = [...o.partes].sort((p, r) => p.b - p.a - (r.b - r.a) || p.a - r.a); ps.forEach((p, i) => { p.r = 1 + Math.max(-1, ...ps.slice(0, i).filter((r) => r.a <= p.b && r.b >= p.a).map((r) => r.r)); });
    const filas = [[]]; let x = 18; for (const [i, p] of o.pal.entries()) { const barra = p.verso && i ? 12 : 0, an = Math.max(medir(p.t, 'poema', q), p.clase ? medir(p.clase, 'texto', 8) : 0) + 9; if (x + barra + an > W && filas.at(-1).length) { filas.push([]); x = 18; } filas.at(-1).push({ i, p, x: M + x + barra, an: an - 9, barra }); x += barra + an; }
    const lugar = filas.map((f) => [f[0]?.i, f.at(-1)?.i]), mayor = new Map(ps.map((p) => { let m = 0, k0 = 0; filas.forEach((f, k) => { const c = f.filter((z) => z.i >= p.a && z.i <= p.b), an = c.length ? c.at(-1).x + c.at(-1).an - c[0].x : 0; if (an > m) { m = an; k0 = k; } }); return [p, k0]; }));
    cortes.push(y); y += 14; t(M, y + 4, `${n + 1}`, 'fuerte', 10, TEN); if (o.dice) { for (const [k, l] of repartir([[o.dice, 'fuerte']], W - 18, 10, medir).entries()) { if (k) y += 13; for (const r of l) t(M + 18 + r.x, y + 4, r.t, r.f, 10); } } y += 12;
    filas.forEach((f, k) => {
      if (k) cortes.push(y); y += 12; for (const z of f) { if (z.barra) t(z.x - 9, y + 16, '/', 'poema', q, TEN); if (z.p.clase) t(z.x + z.an / 2, y, z.p.clase, 'texto', 8, z.p.c || TEN, 'center'); t(z.x + z.an / 2, y + 16, z.p.t, 'poema', q, TIN, 'center'); } y += 22;
      const aca = ps.filter((p) => p.a <= lugar[k][1] && p.b >= lugar[k][0]), rs = [...new Set(aca.map((p) => p.r))].sort((a, b) => a - b);
      for (const p of aca) {
        const c = f.filter((z) => z.i >= p.a && z.i <= p.b), x0 = c[0].x - 1, x1 = c.at(-1).x + c.at(-1).an + 1, y1 = y + rs.indexOf(p.r) * F + 5; ops.push({ k: 'l', ps: [...(c[0].i === p.a ? [[x0, y1 - 4]] : []), [x0, y1], [x1, y1], ...(c.at(-1).i === p.b ? [[x1, y1 - 4]] : [])], c: p.c, an: 1.3 });
        const cabe = x1 - x0 + 6, s = [p.n, p.s].find((z) => medir(z, 'texto', 9) <= cabe) || corto(p.s, 'texto', 8, cabe + 4, medir); if (mayor.get(p) === k || c.length > 2) t((x0 + x1) / 2, y1 + 11, s, 'texto', medir(s, 'texto', 9) <= cabe ? 9 : 8, p.c, 'center');
      }
      y += rs.length ? rs.length * F + 6 : 4; if (!ps.length) { for (const j of [0, 1]) ops.push({ k: 'l', ps: [[M + 18, y + 10 + j * 18], [M + W, y + 10 + j * 18]], c: REG, an: 0.7, raya: [1, 3] }); y += 34; } // sin marcar: lugar para hacerlo a mano
    });
    y += 8;
  });
  if (d.siglas.length) { cortes.push(y); y += 16; for (const l of repartir(d.siglas.flatMap(([s, n], i) => [[`${s} `, 'fuerte'], [`${n}${i < d.siglas.length - 1 ? '   ' : ''}`, 'texto']]), W, 8.5, medir)) { for (const r of l) t(M + r.x, y, r.t, r.f, 8.5, TEN); y += 12; } }
  return enHojas(ops, cortes, y, d, medir);
}

// ---------- horizontal ----------

export function horizontal(d, medir, tope = ANCHA) {
  const { L, marcas, flechas, F } = preparar(d), CAB = 168, q = 19, ops = [], cortes = [], X = new Map(), t = (x, y, s, f, z, c = TIN, al = 'left') => ops.push({ k: 't', x, y, t: s, f, q: z, c, al });
  const cajas = []; let x = 24; d.versos.forEach((v, i) => { if (i) { cortes.push(x + (v.blanco ? 36 : 18)); x += v.blanco ? 72 : 36; } const a = x; x += 8; for (const p of v.pal) { const w = medir(p.t, 'poema', q); X.set(p.w, [x, x + w, p.t]); x += w + 11; } x = Math.max(a + 30, x - 3); cajas.push([a, x]); }); const fin = x + 24;
  const caja = (m) => (m.tr ? [X.get(m.tr.w0)[0] + medir(X.get(m.tr.w0)[2].slice(0, m.tr.a), 'poema', q), X.get(m.tr.w1)[0] + medir(X.get(m.tr.w1)[2].slice(0, m.tr.b), 'poema', q)] : m.nivel >= 3 || m.vs?.[0] !== m.vs?.[1] ? [cajas[L.get(m.ws[0]).i][0], cajas[L.get(m.ws.at(-1)).i][1]] : [X.get(m.ws[0])[0] - 3, X.get(m.ws.at(-1))[1] + 3]);
  const yP = 92, hP = 36; let y = yP + hP + 14; const calles = [], cab = [];
  d.versos.forEach((v, i) => { const [a, b] = cajas[i]; t(a, yP - 7, `v${v.n}`, 'texto', 10, TEN); ops.push({ k: 'r', x: a, y: yP, w: b - a, h: hP, c: SEL, rx: 7 }); for (const p of v.pal) t(X.get(p.w)[0], yP + 24.5, p.t, 'poema', q); });
  const calle = (nombre, c, h) => { calles.push({ y, h }); if (nombre) cab.push({ nombre, c, y, h }); const y1 = y; y += h + 4; return y1; };
  if (d.porVerso) { const yy = calle(d.nota || '', TEN, 28); d.versos.forEach((v, i) => { if (d.porVerso[i]) t(cajas[i][0] + 2, yy + 18, corto(d.porVerso[i], 'texto', 11, (cajas[i + 1]?.[0] ?? fin + 160) - cajas[i][0] - 8, medir), 'texto', 11); }); }
  // una calle por valor; de menos a más, la más alta arriba
  const con = (k) => marcas.some((m) => m.f === k), fs = (d.orden ? [...d.filas].reverse() : d.filas).filter((f) => (d.orden ? !flechas.some((r) => r.f === f.k) : con(f.k))), centro = new Map(), rects = [];
  for (const f of fs) {
    const ms = marcas.filter((m) => m.f === f.k).map((m) => ({ m, c: caja(m) })), en = renglones(ms.map(({ c }) => ({ x0: c[0], x1: c[1] })), 1), n = Math.max(1, ...en.map((k) => k + 1)), yy = calle(f.n, f.c, n * 25 + 7);
    ms.forEach(({ m, c: [a, b] }, k) => {
      const y1 = yy + 5 + en[k] * 25; centro.set(m, [(a + b) / 2, y1 + 11]); rects.push({ k: 'r', x: a, y: y1, w: Math.max(4, b - a), h: 22, c: '#ffffff', rx: 5 }, { k: 'r', x: a, y: y1, w: Math.max(4, b - a), h: 22, c: f.c, rx: 5, o: m.tr ? 0.7 : 0.32 }); if (m.tr) return; rects.push({ k: 'r', x: a, y: y1, w: 3, h: 22, c: f.c, rx: 1.5 });
      const s = [f.sola && m.t ? `${m.t[0].toUpperCase()}${m.t.slice(1)}` : `${f.n}${m.t ? sep(m.t) + m.t : ''}`, m.vs[0] !== m.vs[1] ? m.d : ''].filter(Boolean).join(' · '), cabe = b - a - 10, e = medir(s, 'texto', 10.5) <= cabe ? s : corto(m.t || s, 'texto', 10.5, cabe, medir); if (e) rects.push({ k: 't', x: a + 7, y: y1 + 15, t: e, f: 'texto', q: 10.5, c: TIN });
    });
  }
  if ((d.orden && !d.suelta) || d.sigue) for (const nv of new Set(marcas.map((m) => m.nivel))) { const ps = marcas.filter((m) => m.nivel === nv && centro.has(m)).map((m) => centro.get(m)); if (ps.length > 1) ops.push({ k: 'l', ps, c: TEN, an: 1.4, o: 0.5 }); }
  if (d.une) for (const f of fs) { const ps = marcas.filter((m) => m.f === f.k).map((m) => centro.get(m)); if (ps.length > 1) ops.push({ k: 'l', ps, c: f.c, an: 1.6, o: 0.6 }); }
  ops.push(...rects);
  // las flechas, cada una en la calle de su nombre
  const guias = [], sub = new Map();
  for (const f of d.filas.filter((g) => flechas.some((r) => r.f === g.k))) {
    const rs = flechas.filter((r) => r.f === f.k).map((r) => { const Ca = caja({ ws: r.A, vs: [L.get(r.A[0]).i, L.get(r.A.at(-1)).i] }), Cb = caja({ ws: r.B, vs: [L.get(r.B[0]).i, L.get(r.B.at(-1)).i] }), a = (Ca[0] + Ca[1]) / 2, b = (Cb[0] + Cb[1]) / 2; return { r, Ca, Cb, a, b, x0: Math.min(Ca[0], Cb[0]), x1: Math.max(Ca[1], Cb[1]) }; }), en = renglones(rs, 14), yy = calle(f.n, f.c, (Math.max(...en) + 1) * 32 + 8);
    rs.forEach((e, k) => {
      const y1 = yy + 24 + en[k] * 32, s = Math.sign(e.b - e.a) || 1, largoA = e.r.A.length > 1, largoB = e.r.B.length > 1, xa = largoA ? (s > 0 ? e.Ca[1] : e.Ca[0]) : e.a, xb = largoB ? (s > 0 ? e.Cb[0] : e.Cb[1]) : e.b;
      for (const [z, ws] of [[largoA ? e.Ca : [e.a], e.r.A], [largoB ? e.Cb : [e.b], e.r.B]]) { for (const v of z) guias.push({ k: 'l', ps: [[v, yP + hP + 2], [v, y1]], c: f.c, an: 0.7, o: 0.45, raya: [2, 3] }); if (z.length > 1) ops.push({ k: 'l', ps: [[z[0], y1], [z[1], y1]], c: f.c, an: 4, o: 0.75 }); const n = sub.get(ws.join()) || 0; sub.set(ws.join(), n + 1); if (n < 3) ops.push({ k: 'l', ps: [[X.get(ws[0])[0], yP + 28 + n * 2.4], [X.get(ws.at(-1))[1], yP + 28 + n * 2.4]], c: f.c, an: 1.5 }); }
      ops.push({ k: 'l', ps: [[xa, y1], [xb, y1]], c: f.c, an: 1.8 }, ...disco(xa, y1, e.r.i, f.c, 7)); if (e.r.dir) ops.push(punta(xb, y1, -s, f.c, 7)); else ops.push({ k: 'c', x: xb, y: y1, r: 3.4, c: f.c });
      const tx = corto(mayus(e.r.t), 'texto', 10.5, Math.abs(xb - xa) - 30, medir); if (tx.length > 6) t((xa + xb) / 2, y1 - 6, tx, 'texto', 10.5, TIN, 'center');
    });
  }
  calle($t('Para anotar'), null, 84); const alto = y + 34, fondo = calles.map((c) => ({ k: 'r', x: 0, y: c.y, w: fin, h: c.h, c: CAL })), rayas = cortes.map((c) => ({ k: 'l', ps: [[c, yP + hP + 14], [c, y - 4]], c: REG, an: 0.7 })), todo = [...fondo, ...rayas, ...guias, ...ops];
  const hojas = []; let a = 0; while (a < fin) { let b = fin; if (fin - a > tope - CAB) b = Math.max(a + 200, ...cortes.filter((c) => c - a <= tope - CAB)); hojas.push([a, b]); a = b; }
  return hojas.map(([p, z], k) => {
    const w = Math.max(CAB + z - p, 620), o = [...tramo(todo, 'x', p, z, CAB, alto, medir)], u = (xx, yy, s, f, zz, c = TIN, al) => o.push({ k: 't', x: xx, y: yy, t: s, f, q: zz, c, al });
    u(24, 34, d.carril, 'poema', 24); const x2 = 24 + medir(d.carril, 'poema', 24) + 18; u(x2, 33, corto(mayus(d.dice), 'texto', 11, w - x2 - 24, medir), 'texto', 11, TEN); u(24, 54, `${d.titulo}${d.autor ? `, ${d.autor}` : ''}${hojas.length > 1 ? ` · ${k + 1} / ${hojas.length}` : ''}`, 'texto', 11, TEN);
    for (const c of cab) { const s = repartir([[c.nombre, 'texto']], CAB - 48, 11.5, medir).slice(0, 2); if (c.c) o.push({ k: 'r', x: 24, y: c.y + c.h / 2 - 5, w: 10, h: 10, c: c.c, rx: 2.5, o: 0.8 }); s.forEach((l, j) => { for (const r of l) u(41 + r.x, c.y + c.h / 2 + 4 + (j - (s.length - 1) / 2) * 13, r.t, r.f, 11.5); }); }
    u(24, alto - 12, `Partitura`, 'texto', 9, TEN); return { w, h: alto, ops: o };
  });
}
