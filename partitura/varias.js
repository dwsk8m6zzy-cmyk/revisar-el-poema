// Varias capas en un mismo PDF, una debajo de la otra, todas alineadas con las palabras del poema: como las voces de una partitura de orquesta.
//  - vertical, en hojas A4: cada verso con sus capas debajo, y al comienzo el poema entero de un vistazo;
//  - horizontal, en una hoja muy ancha: el poema en una sola fila y debajo una franja por capa.
// Los datos de cada capa son los mismos del informe de una sola (ver informe.js). Módulo puro (sin DOM).
import { $t } from './idioma.js';
import { renglones } from './capas.js';
import { A4, ANCHA, TIN, TEN, REG, CAL, SEL, repartir, corto, tramo, punta, disco, preparar, sep, mayus, enHojas } from './informe.js';

const FINA = { alto: 14, letra: 8.5, paso: 8, raya: 1, flecha: 23, aire: 3 }, GRANDE = { alto: 19, letra: 10.5, paso: 11, raya: 1.4, flecha: 28, aire: 5 }, CHICA = { alto: 5, letra: 0, paso: 5, raya: 0.8, flecha: 7, aire: 2 };
const linea = (ps, c, an, o, raya) => ({ k: 'l', ps, c, an, ...(o ? { o } : {}), ...(raya ? { raya } : {}) });

/**
 * La franja de una capa en un tramo del poema. X: palabra → [x0, x1, texto]; versos: [{ i, x0, x1, abre }] (abre: ahí empieza el verso).
 * Una capa en blanco (d.blanco) deja su lugar para completar a mano: si va de menos a más, un renglón por valor.
 * Devuelve lo dibujado, contando desde arriba, su alto y los nombres que van al costado: { ops, h, cab: [{ y, t }], hay }.
 */
export function franja(d, P, X, versos, medir, z = FINA) {
  const ops = [], cab = [], { L, marcas, flechas, F } = P, mini = !z.letra, der = Math.max(...versos.map((v) => v.x1)); let y = z.aire;
  const t = (x, yy, s, q = z.letra, c = TIN, al = 'left', f = 'texto') => ops.push({ k: 't', x, y: yy, t: s, f, q, c, al });
  if (d.blanco) {
    const fs = d.orden && !d.suelta ? d.opciones || d.filas : [], paso = z.paso * (fs.length > 5 ? 1.1 : 1.5); if (fs.length < 2) return { ops, cab, hay: true, h: z.alto * 2.6 };
    for (const n of d.sub ? Object.values(d.sub) : ['']) { const y0 = y + 5; fs.forEach((f, i) => { const yy = y0 + (fs.length - 1 - i) * paso; ops.push(linea([[versos[0].x0, yy], [der, yy]], REG, 0.6)); if (fs.length <= 5 || !i || i === fs.length - 1) cab.push({ y: yy, t: f.n }); }); if (n) cab.push({ y: y0 + ((fs.length - 1) * paso) / 2, t: n, f: true }); y = y0 + (fs.length - 1) * paso + 6 + z.aire; }
    return { ops, cab, hay: true, h: y };
  }
  // lo de cada verso entero, dicho con palabras
  if (d.porVerso && !mini) {
    let alto = 0; versos.forEach((v, k) => { const s = d.porVerso[v.i]; if (!s || !v.abre) return; const ls = repartir([[s, 'texto']], Math.max(60, (versos[k + 1]?.x0 ?? Math.max(der, v.x0 + 260)) - v.x0 - 8), z.letra, medir).slice(0, 3); ls.forEach((l, j) => { for (const r of l) t(v.x0 + 2 + r.x, y + z.letra + 1 + j * (z.letra + 2.5), r.t.trimEnd()); }); alto = Math.max(alto, ls.length * (z.letra + 2.5) + 4); }); y += alto;
  }
  if (d.serie && mini) { // cuánto mide cada verso, como una línea
    const ys = d.serie.ys, hi = Math.max(...ys), lo = Math.min(...ys), ps = versos.map((v) => [(v.x0 + v.x1) / 2, y + 17 - (hi > lo ? ((ys[v.i] - lo) / (hi - lo)) * 14 : 7)]), c = d.filas[0]?.c || TIN; ops.push(linea(ps, c, 1.1), ...ps.map(([x, yy]) => ({ k: 'c', x, y: yy, r: 1.5, c }))); y += 21;
  }
  // las marcas que caen en este tramo
  const cajas = marcas.filter((m) => !(mini && m.tr && d.serie)).flatMap((m) => {
    const ws = m.ws.filter((w) => X.has(w)); if (!ws.length) return []; const a = X.get(ws[0]), b = X.get(ws.at(-1)), tr = m.tr; let x0 = a[0], x1 = b[1];
    if (tr && !mini) { if (tr.w0 === ws[0]) x0 += medir(a[2].slice(0, tr.a), 'poema', X.q); if (tr.w1 === ws.at(-1)) x1 = b[0] + medir(b[2].slice(0, tr.b), 'poema', X.q); }
    return [{ m, x0: x0 - (tr || mini ? 0 : 2), x1: Math.max(x1 + (tr || mini ? 0 : 2), x0 + 1.6), sigue: ws[0] !== m.ws[0] }];
  });
  const pone = (e, yy) => {
    const { m, x0, x1 } = e, f = F.get(m.f), c = f?.c || TIN, w = x1 - x0, h = z.alto, n = f?.n || '', leve = m.leve && !m.tr;
    ops.push({ k: 'r', x: x0, y: yy, w, h, c: '#ffffff', rx: mini ? 1 : 3 }, { k: 'r', x: x0, y: yy, w, h, c, rx: mini ? 1 : 3, o: mini || m.tr ? 0.75 : leve ? 0.12 : 0.32 }); if (mini || m.tr || leve) return; ops.push({ k: 'r', x: x0, y: yy, w: 2, h, c, rx: 1 });
    const mt = d.sub ? (m.t || '').replace(d.sub[m.nivel], '').trim() : m.t, todo = `${n}${mt ? (n ? sep(mt) : '') + mt : ''}`, num = m.t?.match(/\d+(\/\d+)?$/)?.[0], cabe = w - 7, s = [todo, mt, num].find((q) => q && medir(q, 'texto', z.letra) <= cabe) || (d.orden && !mt ? '' : corto(todo, 'texto', z.letra, cabe, medir)); if (s && !/^.{0,3}…$/.test(s)) t(x0 + 5, yy + h / 2 + z.letra * 0.35, s);
  };
  if (d.orden) { // de menos a más: cada valor a su altura, y la línea que los une
    const fs = d.filas.filter((f) => f.k !== 'flechas'), sitio = new Map(fs.map((f, i) => [f.k, i])), paso = Math.min(z.paso, (z.paso * 5) / Math.max(1, fs.length - 1)), alto = (fs.length - 1) * paso + z.alto;
    for (const nv of [...new Set(marcas.map((m) => m.nivel))].sort((a, b) => a - b)) {
      const suyas = cajas.filter((e) => e.m.nivel === nv && sitio.has(e.m.f)); if (!suyas.length && !(d.sub && marcas.some((m) => m.nivel === nv))) continue; const en = renglones(suyas, -1);
      for (let r = 0; r <= Math.max(0, ...en); r++) {
        const es = suyas.filter((_, k) => en[k] === r), Y = (e) => y + (fs.length - 1 - sitio.get(e.m.f)) * paso;
        if (!mini) { for (let i = 0; i < fs.length; i++) ops.push(linea([[versos[0].x0, y + i * paso + z.alto / 2], [der, y + i * paso + z.alto / 2]], REG, 0.4)); if (!r) cab.push({ y: y + z.alto / 2, t: fs.at(-1).n }, { y: y + alto - z.alto / 2, t: fs[0].n }); if (d.sub && !r) cab.push({ y: y + alto / 2, t: d.sub[nv], f: true }); }
        if (!d.suelta && es.length > 1) ops.push(linea(es.map((e) => [(e.x0 + e.x1) / 2, Y(e) + z.alto / 2]), TEN, z.raya, 0.5)); es.forEach((e) => pone(e, Y(e))); y += alto + z.aire;
      }
    }
  } else if (cajas.length) {
    const en = renglones(cajas, mini ? 0.5 : 2), salto = z.alto + (mini ? 1 : 2), alto = y; if (d.une || d.sigue) for (const f of d.sigue ? [null] : d.filas) { const ps = cajas.map((e, k) => [e, k]).filter(([e]) => !f || e.m.f === f.k).map(([e, k]) => [(e.x0 + e.x1) / 2, alto + en[k] * salto + z.alto / 2]); if (ps.length > 1) ops.push(linea(ps, f?.c || TEN, z.raya, 0.55)); }
    cajas.forEach((e, k) => pone(e, alto + en[k] * salto)); y += (Math.max(...en) + 1) * salto + z.aire;
  }
  // las flechas: enteras si salen y llegan acá; si no, cada punta dice a qué verso va o de cuál viene
  const cosas = []; for (const r of flechas) {
    const c = F.get(r.f)?.c || TIN, lado = (ws) => { const v = ws.filter((w) => X.has(w)); return v.length ? [X.get(v[0])[0], X.get(v.at(-1))[1]] : null; }, A = X.has(r.A[0]) ? lado(r.A) : null, B = X.has(r.B[0]) ? lado(r.B) : null, R = mini ? 1.6 : z.letra * 0.6;
    if (A && B) { const s = A[0] <= B[0] ? 1 : -1, xa = r.A.length > 1 ? A[s > 0 ? 1 : 0] : (A[0] + A[1]) / 2, xb = r.B.length > 1 ? B[s > 0 ? 0 : 1] : (B[0] + B[1]) / 2, junta = (xb - xa) * s < 14 && !mini, x2 = junta ? xa + s * 14 : xb;
      const e = mini ? '' : corto(mayus(r.t), 'texto', z.letra, 260, medir), an = mini ? 0 : medir(e, 'texto', z.letra) / 2, izq = versos[0].x0, xt = Math.max(izq + an, Math.min((xa + x2) / 2, Math.max(der, izq + an * 2) - an));
      cosas.push({ x0: Math.min(A[0], B[0], xa, x2, xt - an) - 2, x1: Math.max(A[1], B[1], xa, x2, xt + an) + 2, va: (yy) => { if (!mini) for (const [Z, ws] of [[A, r.A], [B, r.B]]) if (ws.length > 1) ops.push(linea([[Z[0], yy], [Z[1], yy]], c, 3, 0.45)); ops.push(linea([[xa, yy], [x2, yy]], c, z.raya + 0.2)); if (mini) ops.push({ k: 'c', x: xa, y: yy, r: R, c }); else ops.push(...disco(xa, yy, r.i, c, R)); if (r.dir) ops.push(punta(x2, yy, -s, c, mini ? 3 : 4.5)); else ops.push({ k: 'c', x: x2, y: yy, r: mini ? 1.2 : 2.4, c }); if (e) t(xt, yy - R - 2, e, z.letra, TIN, 'center'); } }); }
    else if (!mini) for (const [Z, otra, sale] of [[A, r.B, true], [B, r.A, false]]) { if (!Z) continue; const x = (Z[0] + Z[1]) / 2, v = `v${L.get(otra[0]).i + 1}`, s = sale ? corto(mayus(r.t), 'texto', z.letra, 190, medir) : v, an = medir(s, 'texto', z.letra), giro = x + R + an + 40 > Math.max(der, versos[0].x0 + 300) ? -1 : 1, x0 = x + giro * (R + 4), fin = x0 + giro * (an + (sale ? 4 : 16)), largo = sale ? medir(v, 'texto', z.letra) + 16 : 0;
      cosas.push({ x0: Math.min(x - R, fin, fin + giro * largo), x1: Math.max(x + R, fin, fin + giro * largo), va: (yy) => { const b = yy + z.letra * 0.35; if (sale) { t(x0, b, s, z.letra, TIN, giro > 0 ? 'left' : 'right'); ops.push(linea([[fin + giro * 2, yy], [fin + giro * 12, yy]], c, z.raya + 0.2)); ops.push(r.dir ? punta(fin + giro * 12, yy, -giro, c, 3.5) : { k: 'c', x: fin + giro * 12, y: yy, r: 2, c }); t(fin + giro * 17, b, v, z.letra, c, giro > 0 ? 'left' : 'right'); } else { ops.push(linea([[x0 + giro * 12, yy], [x0, yy]], c, z.raya + 0.2)); if (r.dir) ops.push(punta(x0, yy, giro, c, 3.5)); t(x0 + giro * 15, b, v, z.letra, c, giro > 0 ? 'left' : 'right'); } ops.push(...disco(x, yy, r.i, c, R)); } }); }
  }
  if (cosas.length) { const en = renglones(cosas, mini ? 1 : 6); cosas.forEach((e, k) => e.va(y + z.flecha * (mini ? 0.5 : 0.68) + en[k] * z.flecha)); y += (Math.max(...en) + 1) * z.flecha + (mini ? 0 : 2); }
  const hay = ops.some((o) => o.k !== 'l' || o.c !== REG); return { ops, cab, hay, h: hay ? y : mini ? 10 : z.alto + 2 };
}
const baja = (ops, dy) => ops.map((o) => (o.k === 'l' ? { ...o, ps: o.ps.map(([x, y]) => [x, y + dy]) } : { ...o, y: o.y + dy }));
/** El poema entero en un ancho dado: cada palabra ocupa lo mismo. */
function apretado(d, x, w) {
  const X = new Map(), n = d.versos.reduce((a, v) => a + v.pal.length, 0) || 1; let g = 0; const versos = d.versos.map((v, i) => { const a = x + (w * g) / n; for (const p of v.pal) { X.set(p.w, [x + (w * g) / n, x + (w * (g + 1)) / n - Math.min(0.8, w / n / 5), p.t]); g++; } return { i, x0: a, x1: x + (w * g) / n, abre: true }; }); return { X, versos };
}
/** Una capa en chico, para la miniatura con la que se ordena la hoja. */
export function enChico(d, medir, w = 220) { const { X, versos } = apretado(d, 0, w); if (!versos.length) return { w, h: 10, ops: [] }; const f = franja(d, preparar(d), X, versos, medir, CHICA); return { w, h: f.h + 2, ops: f.ops }; }

const rotulo = (ds) => (ds.length > 6 ? $t`${ds.length} capas` : ds.map((d) => d.carril).join(' · '));
/** El nombre de cada capa y qué quiere decir cada color. */
function claves(ds, Ps, x, w, y, medir, t, ops, q = 9, cortes = []) {
  const col = Math.min(118, w * 0.25); ds.forEach((d, k) => {
    if (k) cortes.push(y - q - 3); const { marcas, flechas } = Ps[k], fs = d.blanco ? (d.opciones || d.filas).filter((f) => f.n) : d.filas.filter((f) => f.n && (d.orden || marcas.some((m) => m.f === f.k) || flechas.some((r) => r.f === f.k))); let xx = x + col, y1 = y;
    repartir([[d.carril, 'fuerte']], col - 10, q, medir).forEach((l, j) => { for (const r of l) t(x + r.x, y + j * (q + 3), r.t, r.f, q); y1 = y + j * (q + 3); });
    if (!fs.length) t(xx, y, corto(mayus(d.dice), 'texto', q, w - col, medir), 'texto', q, TEN);
    for (const f of fs) { const s = corto(f.n, 'texto', q, w - col - 14, medir), an = medir(s, 'texto', q) + q + 14; if (xx > x + col && xx + an - 10 > x + w) { xx = x + col; y += q + 5; } ops.push({ k: 'r', x: xx, y: y - q * 0.82, w: q, h: q, c: f.c, rx: 2, o: 0.75 }); t(xx + q + 4, y, s, 'texto', q); xx += an; }
    if (d.blanco && d.pregunta) for (const l of repartir([[d.pregunta, 'poema']], w - col, q * 1.25, medir)) { y += q * 1.6; for (const r of l) t(x + col + r.x, y, r.t, r.f, q * 1.25); }
    y = Math.max(y, y1) + q + 8;
  }); return y;
}
/** Los nombres del costado de una franja: la capa y, si va de menos a más, sus dos puntas. */
function costado(d, f, x, w, y, medir, t, q) {
  const ps = f.cab.filter((c) => !c.f), an = ps.length ? Math.min(w * 0.42, Math.max(...ps.map((c) => medir(c.t, 'texto', q * 0.78)))) : 0; for (const c of ps) t(x + w, y + c.y + q * 0.28, corto(c.t, 'texto', q * 0.78, w * 0.42, medir), 'texto', q * 0.78, TEN, 'right');
  repartir([[d.carril, 'fuerte']], w - an - 6, q, medir).slice(0, Math.max(1, Math.floor((f.h - 2) / (q + 2)))).forEach((l, j) => { for (const r of l) t(x + r.x, y + 4 + q + j * (q + 2), corto(r.t.trimEnd(), r.f, q, w - an - 4, medir), r.f, q); });
  for (const c of f.cab) if (c.f) t(x, Math.max(y + c.y + q * 0.3, y + 2 * q + 6), c.t, 'texto', q * 0.9, TEN);
}

export function variasVertical(ds, medir) {
  const M = 36, W = A4.w - M * 2, CAB = 96, xp = M + CAB, wp = W - CAB, z = FINA, Ps = ds.map(preparar), d0 = ds[0], ops = [], cortes = [0], t = (x, y, s, f, q, c = TIN, al = 'left') => ops.push({ k: 't', x, y, t: s, f, q, c, al }), suma = (o, y) => ops.push(...baja(o, y)); let y = 0;
  t(M, y + 9, `${d0.titulo}${d0.autor ? `, ${d0.autor}` : ''}`, 'texto', 10, TEN); y += 32; for (const l of repartir([[rotulo(ds), 'poema']], W, 20, medir)) { for (const r of l) t(M + r.x, y, r.t, r.f, 20); y += 24; }
  y += 2; y = claves(ds, Ps, M, W, y, medir, t, ops, 9, cortes); y += 2; ops.push(linea([[M, y], [M + W, y]], REG, 0.8)); y += 20;
  // el poema entero, de un vistazo
  const llenas = ds.map((d, k) => [d, k]).filter(([d]) => !d.blanco); if (d0.versos.length > 1 && llenas.length) {
    const abre = { y: y - 14, alto: 0 }; cortes.push(abre); t(M, y, $t('El poema entero'), 'fuerte', 10); const { X, versos } = apretado(d0, xp, wp), y0 = y + 3; let u = -99; versos.forEach((v, i) => { if (v.x0 - u > 17) { t(v.x0, y, `v${d0.versos[i].n}`, 'texto', 7, TEN); u = v.x0; } }); y += 6;
    llenas.forEach(([d, k]) => { const f = franja(d, Ps[k], X, versos, medir, CHICA); cortes.push(y - 1); ops.push({ k: 'r', x: xp, y, w: wp, h: f.h, c: CAL }); suma(f.ops, y); t(M, y + f.h / 2 + 3, corto(d.carril, 'texto', 8.5, CAB - 10, medir), 'texto', 8.5); y += f.h + 3; });
    abre.alto = Math.min(y - abre.y, A4.h - 100); const rayas = versos.flatMap((v, i) => (i && d0.versos[i].blanco ? [linea([[v.x0 - 0.4, y0], [v.x0 - 0.4, y - 3]], TEN, 0.6, 0.6)] : [])); ops.push(...rayas); y += 16;
  }
  // cada verso con sus capas debajo; el que no entra a lo ancho sigue en otro renglón
  const esp = (q) => q * 0.55, largo = (v, q) => v.sang * q * 0.5 + v.pal.reduce((a, p) => a + medir(p.t, 'poema', q) + esp(q), 0); let q = 17; while (q > 13 && Math.max(0, ...d0.versos.map((v) => largo(v, q))) > wp - 8) q -= 0.5;
  d0.versos.forEach((v, i) => {
    const trozos = [[]]; let x = 6 + v.sang * q * 0.5; for (const p of v.pal) { const w = medir(p.t, 'poema', q); if (trozos.at(-1).length && x + w > wp - 4) { trozos.push([]); x = 6; } trozos.at(-1).push([p.w, xp + x, xp + x + w, p.t]); x += w + esp(q); }
    if (v.blanco && i) y += 10; trozos.forEach((tr, j) => {
      const X = new Map(tr.map(([w, a, b, s]) => [w, [a, b, s]])), xs = [{ i, x0: xp, x1: xp + wp, abre: !j }]; X.q = q; const fs = ds.map((d, k) => franja(d, Ps[k], X, xs, medir, z)), alto = q * 1.6 + fs.reduce((a, f) => a + f.h + 3, 0) + 24, grande = alto > A4.h - M - 50; cortes.push(y - 4);
      ops.push({ k: 'r', x: xp, y, w: wp, h: q * 1.5, c: SEL, rx: 4 }); t(xp - 8, y + q * 1.02, j ? '…' : `v${v.n}`, 'texto', 9, TEN, 'right'); for (const [, a, , s] of tr) t(a, y + q * 1.04, s, 'poema', q); y += q * 1.5 + 3;
      ds.forEach((d, k) => { const f = fs[k]; if (grande) cortes.push(y - 1); ops.push({ k: 'r', x: xp, y, w: wp, h: f.h, c: CAL }); suma(f.ops, y); costado(d, f, M, CAB - 8, y, medir, t, 8.5); y += f.h + 3; });
      ops.push(linea([[xp, y + 13], [xp + wp, y + 13]], REG, 0.7, 0, [1, 3])); t(M, y + 13, $t('Para anotar'), 'texto', 7.5, TEN); y += 30;
    });
  });
  return enHojas(ops, cortes, y, { ...d0, carril: corto(rotulo(ds), 'texto', 8, 330, medir) }, medir);
}

export function variasHorizontal(ds, medir, tope = ANCHA) {
  const CAB = 190, q = 19, z = GRANDE, Ps = ds.map(preparar), d0 = ds[0], ops = [], cortes = [], X = new Map(), versos = [], t = (x, y, s, f, zz, c = TIN, al = 'left') => ops.push({ k: 't', x, y, t: s, f, q: zz, c, al }); X.q = q;
  const antes = [], ta = (x, y, s, f, zz, c = TIN, al = 'left') => antes.push({ k: 't', x, y, t: s, f, q: zz, c, al }), ANT = 640; ta(24, 34, corto(rotulo(ds), 'poema', 24, 1200, medir), 'poema', 24); ta(24, 54, `${d0.titulo}${d0.autor ? `, ${d0.autor}` : ''}`, 'texto', 11, TEN); const yC = claves(ds, Ps, 24, ANT - 48, 80, medir, ta, antes, 10.5), yP = yC + 18, hP = 36;
  let x = 24; d0.versos.forEach((v, i) => { if (i) { cortes.push(x + (v.blanco ? 36 : 18)); x += v.blanco ? 72 : 36; } const a = x; x += 8; for (const p of v.pal) { const w = medir(p.t, 'poema', q); X.set(p.w, [x, x + w, p.t]); x += w + 11; } x = Math.max(a + 30, x - 3); versos.push({ i, x0: a, x1: x, abre: true }); }); const fin = x + 24;
  d0.versos.forEach((v, i) => { const { x0, x1 } = versos[i]; t(x0, yP - 7, `v${v.n}`, 'texto', 10, TEN); ops.push({ k: 'r', x: x0, y: yP, w: x1 - x0, h: hP, c: SEL, rx: 7 }); for (const p of v.pal) t(X.get(p.w)[0], yP + 24.5, p.t, 'poema', q); });
  let y = yP + hP + 12; const cab = [], fondo = []; ds.forEach((d, k) => { const f = versos.length ? franja(d, Ps[k], X, versos, medir, z) : { ops: [], cab: [], h: 24 }; fondo.push({ k: 'r', x: 0, y, w: fin, h: f.h, c: CAL }); ops.push(...baja(f.ops, y)); cab.push({ d, f, y }); y += f.h + 6; });
  fondo.push({ k: 'r', x: 0, y, w: fin, h: 70, c: CAL }); const yA = y, alto = y + 70 + 34, todo = [...fondo, ...cortes.map((c) => linea([[c, yP + hP + 12], [c, yA + 66]], REG, 0.7)), ...ops], hojas = []; let a = 0;
  while (a < fin) { let b = fin; if (fin - a > tope - CAB) b = Math.max(a + 200, ...cortes.filter((c) => c - a <= tope - CAB)); hojas.push([a, b]); a = b; }
  return hojas.map(([p, e], k) => { const w = Math.max(CAB + e - p, ANT, k ? 0 : 48 + medir(corto(rotulo(ds), 'poema', 24, 1200, medir), 'poema', 24)), o = [...tramo(todo, 'x', p, e, CAB, alto, medir), ...antes], u = (xx, yy, s, f, zz, c = TIN, al = 'left') => o.push({ k: 't', x: xx, y: yy, t: s, f, q: zz, c, al }); for (const c of cab) costado(c.d, c.f, 24, CAB - 34, c.y, medir, u, 11); u(24, yA + 40, $t('Para anotar'), 'texto', 11, TEN); u(24, alto - 12, `Partitura${hojas.length > 1 ? ` · ${k + 1} / ${hojas.length}` : ''}`, 'texto', 9, TEN); return { w, h: alto, ops: o }; });
}
