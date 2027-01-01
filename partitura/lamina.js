// La lámina: el poema con algunos de sus carriles en una sola imagen, como una hoja de música. Cada verso es un renglón
// y debajo van sus carriles. Acá se decide dónde va cada cosa; pintarlo es tarea de quien tenga un lienzo. Módulo puro (sin DOM).

export const TINTA = { fondo: '#ffffff', tinta: '#1d1d1f', tenue: '#66666b', regla: '#ddd8ce', carril: '#f6f4ee', sello: '#f5dd6b' };
const SER = '"Latin Modern Roman", Georgia, serif', SAN = 'Outfit, system-ui, sans-serif';

/** Reparte un texto en renglones que entren en un ancho. */
export function partirTexto(t, px, font, medir) {
  const out = []; let r = ''; for (const p of t.split(/\s+/).filter(Boolean)) { const s = r ? `${r} ${p}` : p; if (r && medir(s, font) > px) { out.push(r); r = p; } else r = s; } if (r) out.push(r); return out;
}
/** Achica un texto hasta que entre; si ni así, lo corta. */
export function entrar(t, px, medir, familia = SAN, de = 22, min = 15) {
  for (let q = de; q >= min; q--) if (medir(t, `${q}px ${familia}`) <= px) return { t, font: `${q}px ${familia}` };
  let s = t; while (s.length > 1 && medir(`${s}…`, `${min}px ${familia}`) > px) s = s.slice(0, -1); return { t: s === t ? t : `${s.trimEnd()}…`, font: `${min}px ${familia}` };
}

/**
 * d: { titulo, autor, pregunta, notas: [texto], pie, versos: [{ n, sil: [{ t, fuerte }], blanco: si abre estrofa }],
 *      carriles: [{ nombre, color, modo: 'barra' | 'placa' | 'texto' | 'linea', filas: cuántas alturas, de: [por verso: [{ a, b, t, g, c }]] }] }
 * a y b son lugares contados en sílabas; g, la altura de 0 a 1 (en 'placa', la fila, desde abajo).
 * → { w, h, ops: [{ k: 'r' rectángulo | 't' texto | 'l' línea | 'c' círculo, … }] }
 */
export function componer(d, W, medir) {
  const ops = [], M = 64, CAB = 176, an = W - M * 2 - CAB, X = M + CAB, t = (x, y, s, font, c = TINTA.tinta, al = 'left') => ops.push({ k: 't', x, y, t: s, font, c, al }), r = (x, y, w, h, c, o = {}) => ops.push({ k: 'r', x, y, w, h, c, ...o });
  let y = M + 40;
  for (const s of partirTexto(d.titulo || '', W - M * 2, `46px ${SER}`, medir)) { t(M, y, s, `46px ${SER}`); y += 54; }
  if (d.autor) { t(M, y - 8, d.autor, `24px ${SAN}`, TINTA.tenue); y += 34; }
  if (d.pregunta) { y += 10; for (const s of partirTexto(d.pregunta, W - M * 2, `500 30px ${SAN}`, medir)) { t(M, y, s, `500 30px ${SAN}`); y += 40; } }
  y += 6;
  const mas = Math.max(1, ...d.versos.map((v) => v.sil.length)), U = Math.min(108, an / mas), alto = (c) => (c.modo === 'placa' ? Math.max(1, c.filas || 1) * 34 + 10 : c.modo === 'texto' ? 40 : c.modo === 'linea' ? 72 : 58);
  d.versos.forEach((v, i) => {
    if (v.blanco && i) y += 30; const w = Math.max(1, v.sil.length) * U;
    t(M, y + 37, String(v.n), `22px ${SAN}`, TINTA.tenue); r(X, y, w, 54, TINTA.sello, { rx: 8 });
    v.sil.forEach((s, k) => { const q = entrar(s.t.trim(), U + 6, medir, SER, 30, 18); t(X + k * U + U / 2, y + 36, q.t, q.font, '#1d1d1f', 'center'); if (s.fuerte) r(X + k * U + U * 0.24, y + 45, U * 0.52, 3, '#1d1d1f'); });
    y += 60;
    for (const c of d.carriles) {
      const h = alto(c), cs = c.de[i] || [], q = entrar(c.nombre, CAB - 40, medir, SAN, 19, 14); r(X, y, an, h, TINTA.carril, { rx: 5 }); t(X - 14, y + h / 2 + 6, q.t, q.font, TINTA.tenue, 'right');
      if (c.modo === 'linea') {
        const Y = (g) => y + h - 14 - g * (h - 28), ps = cs.flatMap((e) => (e.g0 == null ? [[X + ((e.a + e.b) / 2) * U, Y(e.g)]] : [[X + e.a * U + 6, Y(e.g0)], [X + e.b * U - 6, Y(e.g)]]));
        if (ps.length > 1) ops.push({ k: 'l', ps, c: c.color, an: 4 }); for (const [x, yy] of ps) ops.push({ k: 'c', x, y: yy, r: 6, c: c.color });
        cs.filter((e) => e.t).forEach((e) => { const s = entrar(e.t, (e.b - e.a) * U, medir, SAN, 19, 14), cx = X + ((e.a + e.b) / 2) * U, my = Y(e.g0 == null ? e.g : (e.g + e.g0) / 2); t(cx, my - 12 < y + 18 ? my + 26 : my - 12, s.t, s.font, TINTA.tinta, 'center'); });
      } else for (const e of cs) {
        const x = X + e.a * U + 2, ew = (e.b - e.a) * U - 4, col = e.c || c.color;
        if (c.modo === 'barra') { const bh = Math.max(3, e.g * (h - (e.t ? 24 : 8))); r(x + ew * 0.12, y + h - bh - 3, ew * 0.76, bh, col, { rx: 4, o: e.g > 0.5 ? 0.85 : 0.45 }); if (e.t) { const s = entrar(e.t, ew + 6, medir, SAN, 17, 13); t(x + ew / 2, y + h - bh - 8, s.t, s.font, TINTA.tinta, 'center'); } } else if (c.modo === 'placa') {
          const yy = y + h - 5 - ((e.g || 0) + 1) * 34 + 2; r(x, yy, ew, 30, col, { rx: 6, o: 0.2 }); r(x, yy, 5, 30, col, { rx: 2 }); const s = entrar(e.t, ew - 14, medir, SAN, 19, 13); t(x + ew / 2 + 2, yy + 21, s.t, s.font, TINTA.tinta, 'center');
        } else { const s = entrar(e.t, Math.max(ew, an - e.a * U - 10) - 10, medir, SAN, 20, 14); t(x + 8, y + 27, s.t, s.font); }
      }
      y += h + 4;
    }
    y += 22;
  });
  if (d.notas?.length) { y += 8; ops.push({ k: 'l', ps: [[M, y], [W - M, y]], c: TINTA.regla, an: 2 }); y += 42; for (const n of d.notas) { for (const s of partirTexto(n, W - M * 2, `25px ${SAN}`, medir)) { t(M, y, s, `25px ${SAN}`); y += 35; } y += 12; } }
  if (d.pie) { y += 14; t(W - M, y, d.pie, `18px ${SAN}`, TINTA.tenue, 'right'); y += 10; }
  return { w: W, h: Math.ceil(y + M - 20), ops };
}
/** Pinta la lámina en un contexto de lienzo. */
export function pintar(g, { w, h, ops }) {
  g.fillStyle = TINTA.fondo; g.fillRect(0, 0, w, h); g.textBaseline = 'alphabetic';
  for (const o of ops) {
    g.globalAlpha = o.o ?? 1; g.fillStyle = g.strokeStyle = o.c;
    if (o.k === 'r') { const q = Math.min(o.rx || 0, o.w / 2, o.h / 2); g.beginPath(); g.moveTo(o.x + q, o.y); for (const [a, b, c, d] of [[o.x + o.w, o.y, o.x + o.w, o.y + o.h], [o.x + o.w, o.y + o.h, o.x, o.y + o.h], [o.x, o.y + o.h, o.x, o.y], [o.x, o.y, o.x + o.w, o.y]]) g.arcTo(a, b, c, d, q); g.closePath(); g.fill(); } else if (o.k === 'c') { g.beginPath(); g.arc(o.x, o.y, o.r, 0, 7); g.fill(); } else if (o.k === 'l') { g.lineWidth = o.an; g.lineJoin = g.lineCap = 'round'; g.beginPath(); o.ps.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); } else { g.font = o.font; g.textAlign = o.al; g.fillText(o.t, o.x, o.y); }
  }
  g.globalAlpha = 1;
}
