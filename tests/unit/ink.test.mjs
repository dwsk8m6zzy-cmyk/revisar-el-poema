import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classify, nestKind, corners, resample, toLocal, fromLocal, simplify, nestPath, wordLink, linkLevels, figurePath, ovalo, wave, isScribble, bandsPath } from '../../js/ink.js';

// cuatro versos de 40 px; cada uno con tres palabras de 60 px desde x = 60
const ctx = { textLeft: 60, em: 20, lines: [], words: [] };
for (let i = 0; i < 4; i++) {
  const mid = 20 + 40 * i;
  ctx.lines.push({ id: 'l' + i, top: mid - 20, bottom: mid + 20, mid, right: 60 + 3 * 70 - 10 });
  for (let j = 0; j < 3; j++) ctx.words.push({ id: `w${i}${j}`, line: 'l' + i, x0: 60 + j * 70, x1: 120 + j * 70, y0: mid - 10, y1: mid + 10 });
}
const seg = (...ps) => { const out = []; for (let k = 1; k < ps.length; k++) { const [a, b] = [ps[k - 1], ps[k]]; for (let t = 0; t < 1; t += 0.1) out.push({ x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t }); } const z = ps[ps.length - 1]; out.push({ x: z[0], y: z[1] }); return out; };
const arc = (cx, cy, rx, ry, a0, a1, n = 40) => Array.from({ length: n + 1 }, (_, k) => { const a = a0 + (a1 - a0) * k / n; return { x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a) }; });

test('toque sobre una palabra, y nada en el blanco', () => {
  assert.deepEqual(classify([{ x: 90, y: 20 }, { x: 91, y: 21 }], ctx), { type: 'toque', w: 'w00' });
  assert.equal(classify([{ x: 400, y: 20 }], ctx), null);
});

test('garabato tacha las palabras que cruza', () => {
  const z = [];
  for (let k = 0; k < 8; k++) z.push({ x: 70 + (k % 2) * 40, y: 60 + k });
  assert.ok(isScribble(z));
  assert.deepEqual(classify(z, ctx), { type: 'tachar', ws: ['w10'] });
});

test('raya recta por el medio de las letras: tacha (tenga la punta que tenga); por debajo, no tacha', () => {
  // palabras de 20 px de alto (y0 = mid − 10): el cuerpo de la letra va de mid − 3 a mid + 5
  assert.deepEqual(classify(seg([66, 61], [114, 61]), ctx), { type: 'tachar', ws: ['w10'] });
  assert.deepEqual(classify(seg([66, 61], [250, 62]), ctx), { type: 'tachar', ws: ['w10', 'w11', 'w12'] });
  assert.notEqual(classify(seg([90, 72], [160, 73]), ctx).type, 'tachar');
});

test('margen izquierdo: corchete, paréntesis y llave, enganchados a versos', () => {
  const br = seg([50, 18], [30, 19], [30, 141], [50, 142]);
  assert.deepEqual(classify(br, ctx), { type: 'nido', kind: 'corchete', la: 'l0', lb: 'l3' });
  const pa = arc(50, 60, 22, 42, -Math.PI / 2, -Math.PI * 1.5).map((p) => ({ x: p.x, y: p.y }));
  assert.equal(nestKind(pa), 'parentesis');
  assert.equal(classify(pa, ctx).kind, 'parentesis');
  const ll = seg([52, 20], [40, 24], [40, 55], [28, 60], [40, 65], [40, 96], [52, 100]);
  assert.equal(nestKind(ll), 'llave');
});

test('conexión por la derecha entre dos palabras', () => {
  const c = seg([118, 20], [300, 24], [300, 96], [188, 100]);
  assert.deepEqual(classify(c, ctx), { type: 'conexion', w0: 'w00', w1: 'w21' });
});

test('línea entre palabras, y con una punta libre', () => {
  assert.deepEqual(classify(seg([90, 30], [150, 50], [230, 100]), ctx), { type: 'linea', w0: 'w00', w1: 'w22' });
  assert.deepEqual(classify(seg([90, 30], [150, 50], [400, 220]), ctx), { type: 'linea', w0: 'w00', w1: null });
});

test('figuras cerradas: óvalo y rectángulo alrededor de palabras (un triángulo queda óvalo)', () => {
  const ov = arc(90, 60, 40, 16, 0, Math.PI * 2);
  assert.deepEqual(classify(ov, ctx), { type: 'figura', shape: 'ovalo', ws: ['w10'] });
  const re = seg([50, 44], [200, 44], [200, 76], [50, 76], [50, 45]);
  assert.equal(classify(re, ctx).shape, 'rect');
  assert.deepEqual(classify(re, ctx).ws, ['w10', 'w11']);
  const tr = seg([95, 30], [150, 80], [40, 80], [94, 31]);
  assert.equal(classify(tr, ctx).shape, 'ovalo');
});

test('lazo con cola que lleva a otra palabra', () => {
  const ring = arc(90, 60, 40, 16, 0, Math.PI * 2.05);
  const tail = seg([130, 62], [180, 100], [230, 140]);
  const r = classify([...ring, ...tail], ctx);
  assert.equal(r.type, 'lazo');
  assert.deepEqual(r.ws, ['w10']);
  assert.equal(r.w1, 'w32');
});

test('lo que no se parece a nada queda libre', () => {
  assert.deepEqual(classify(seg([400, 300], [460, 340], [420, 380]), ctx), { type: 'libre' });
});

test('puntos guardados en letra: siguen a la palabra si cambia el tamaño', () => {
  const pts = [{ x: 70, y: 30 }, { x: 110, y: 50 }];
  const loc = toLocal(pts, { x0: 60, y0: 10 }, 20);
  assert.deepEqual(loc, [[0.5, 1], [2.5, 2]]);
  assert.deepEqual(fromLocal(loc, { x0: 100, y0: 0 }, 10), [{ x: 105, y: 10 }, { x: 125, y: 20 }]);
});

test('geometría', () => {
  assert.equal(nestPath('corchete', 10, 30, 20, 100), 'M30 20 H10 V100 H30');
  assert.match(nestPath('parentesis', 10, 30, 20, 100), /^M30 20 C/);
  assert.match(nestPath('llave', 10, 30, 20, 100), /^M30 20 Q/);
  const l = wordLink({ x0: 0, x1: 40, y0: 0, y1: 20 }, { x0: 100, x1: 140, y0: 40, y1: 60 });
  assert.deepEqual([l.p0, l.p1], [{ x: 20, y: 25 }, { x: 120, y: 35 }]); // por el blanco entre versos, con 5 de aire
  const t = wordLink({ x0: 0, x1: 40, y0: 0, y1: 20, iy0: 4, iy1: 14 }, { x0: 100, x1: 140, y0: 40, y1: 60, iy0: 48, iy1: 56 });
  assert.deepEqual([t.p0.y, t.p1.y], [19, 43]); // sale y llega a las letras, no a la caja
  const f = wordLink({ x0: 0, x1: 40, y0: 0, y1: 20, iy0: 4, iy1: 14 }, { x0: 100, x1: 140, y0: 40, y1: 60, iy0: 48, iy1: 56 }, { f1: 6.6 });
  assert.ok(Math.abs(f.p1.y - 36.4) < 1e-9, 'la cabeza que avanza (dilema) se aleja eso más, y no toca las letras');
  assert.deepEqual(l.dir1, [0, 1], 'la cabeza, perpendicular a la palabra');
  // mismo verso: cada escalón baja lo justo para escribir una leyenda
  const m0 = wordLink({ x0: 0, x1: 40, y0: 0, y1: 20 }, { x0: 200, x1: 240, y0: 0, y1: 20 });
  const m1 = wordLink({ x0: 0, x1: 40, y0: 0, y1: 20 }, { x0: 200, x1: 240, y0: 0, y1: 20 }, { level: 1, gap: 16 });
  assert.equal(m1.bottom - m0.bottom, 16);
  assert.ok(m0.bottom - 22 <= 12, 'sin leyendas, lo mínimo');
  assert.deepEqual(m0.dir1, [0, -1], 'sube a la palabra en vertical');
  assert.equal(wordLink({ x0: 0, x1: 40, y0: 0, y1: 20 }, { x0: 200, x1: 240, y0: 0, y1: 20 }, { x1: 226 }).p1.x, 226);
  const lv = linkLevels([{ id: 'ancha', x0: 0, x1: 300 }, { id: 'a', x0: 0, x1: 100 }, { id: 'b', x0: 150, x1: 250 }, { id: 'cruza', x0: 80, x1: 180 }]);
  assert.deepEqual([lv.get('a'), lv.get('b'), lv.get('cruza'), lv.get('ancha')], [0, 0, 1, 2]);
  assert.match(figurePath('rect', { x0: 0, x1: 10, y0: 0, y1: 10 }), /^M0.5 -4 H9.5 Q14 -4 14 0.5 V9.5 Q14 14 9.5 14 H0.5 Q-4 14 -4 9.5 V0.5 Q-4 -4 0.5 -4Z$/); // esquinas apenas curvadas
  assert.ok(simplify(seg([0, 0], [100, 0])).length === 2);
  assert.ok(wave(seg([0, 0], [100, 0])).some((p) => Math.abs(p.y) > 1.5));
  assert.ok(resample(seg([0, 0], [40, 0]), 4).length >= 10);
  assert.equal(corners(seg([0, 0], [60, 0], [60, 60])).length, 1);
});

test('corte: una raya horizontal en el blanco entre versos', () => {
  assert.deepEqual(classify(seg([50, 80], [260, 81]), ctx), { type: 'corte', la: 'l1', lb: 'l2' });
  assert.deepEqual(classify(seg([50, 165], [260, 166]), ctx), { type: 'corte', la: 'l3', lb: null });
  // sobre las palabras no es un corte
  assert.notEqual(classify(seg([50, 60], [260, 61]), ctx)?.type, 'corte');
});

test('recorte que sigue el texto: un contorno en escalera, o dos si no se tocan', () => {
  // verso 1 desde la mitad, verso 2 entero, verso 3 hasta la mitad
  const d = bandsPath([{ x0: 100, x1: 300, y0: 0, y1: 30 }, { x0: 50, x1: 300, y0: 30, y1: 60 }, { x0: 50, x1: 180, y0: 60, y1: 90 }]);
  assert.equal(d, 'M100 0 L300 0 L300 60 L180 60 L180 90 L50 90 L50 30 L100 30Z');
  // la mitad final de un verso y el comienzo del siguiente, sin superponerse a lo ancho: dos piezas
  assert.equal(bandsPath([{ x0: 200, x1: 300, y0: 0, y1: 30 }, { x0: 50, x1: 120, y0: 30, y1: 60 }]).split('M').length - 1, 2);
});

test('óvalo: centrado en la banda, mismo aire arriba y abajo, esquinas adentro', () => {
  const o = ovalo({ x0: 0, x1: 20, y0: 0, y1: 18 });
  assert.equal(o.cy, 9); assert.equal(o.ry, 15); assert.equal(o.rx, 18);
  const l = ovalo({ x0: 0, x1: 120, y0: 0, y1: 18 });
  assert.ok((60 / l.rx) ** 2 + (9 / l.ry) ** 2 <= 1 + 1e-9);
});

test('línea que salta un verso: lo cruza en vertical por el paso, sin tocar sus letras', () => {
  const a = { x0: 0, x1: 40, y0: 0, y1: 26, iy0: 7, iy1: 25 }, b = { x0: 200, x1: 240, y0: 80, y1: 106, iy0: 87, iy1: 105 };
  const k = wordLink(a, b, { pasos: [{ x: 100, t: 47, u: 65 }] });
  assert.match(k.d, / 100 44 L100 68 /); // entra 3 px antes de la tinta del verso y sale 3 px después
  assert.equal(k.p1.x, 220);
});

test('lápiz: un triángulo queda como óvalo (solo hay óvalos y rectángulos)', async () => {
  const { classify } = await import('../../js/ink.js');
  const w = { id: 'a', line: 'L', x0: 100, x1: 160, y0: 100, y1: 124, base: 118, xh: 9, iy0: 104, iy1: 118 };
  const ctx = { em: 20, words: [w], lines: [{ id: 'L', mid: 112, right: 160 }], textLeft: 90 };
  const tri = []; const P = [[130, 70], [200, 140], [60, 140], [130, 70]];
  for (let k = 0; k < 3; k++) for (let i = 0; i <= 20; i++) { const a = P[k], b = P[k + 1]; tri.push({ x: a[0] + (b[0] - a[0]) * i / 20, y: a[1] + (b[1] - a[1]) * i / 20 }); }
  assert.equal(classify(tri, ctx).shape, 'ovalo');
  const rect = []; const R = [[90, 95], [170, 95], [170, 130], [90, 130], [90, 95]];
  for (let k = 0; k < 4; k++) for (let i = 0; i <= 20; i++) { const a = R[k], b = R[k + 1]; rect.push({ x: a[0] + (b[0] - a[0]) * i / 20, y: a[1] + (b[1] - a[1]) * i / 20 }); }
  assert.equal(classify(rect, ctx).shape, 'rect');
});

test('lápiz: una raya recta justo debajo de las letras subraya', async () => {
  const { classify } = await import('../../js/ink.js');
  const w = { id: 'a', line: 'L', x0: 100, x1: 160, y0: 100, y1: 124, base: 118, xh: 9, iy0: 104, iy1: 118 };
  const ctx = { em: 20, words: [w], lines: [{ id: 'L', mid: 112, right: 160 }], textLeft: 90 };
  const pts = []; for (let i = 0; i <= 20; i++) pts.push({ x: 98 + i * 3.2, y: 121 });
  assert.deepEqual(classify(pts, ctx), { type: 'subrayar', ws: ['a'] });
});

test('una raya vertical en el margen une los versos que abarca', async () => {
  const { classify } = await import('../../js/ink.js');
  const w1 = { id: 'a', line: 'L1', x0: 100, x1: 160, y0: 100, y1: 124 }, w2 = { id: 'b', line: 'L2', x0: 100, x1: 160, y0: 150, y1: 174 };
  const ctx = { em: 20, words: [w1, w2], lines: [{ id: 'L1', mid: 112, right: 160 }, { id: 'L2', mid: 162, right: 160 }], textLeft: 96 };
  const pts = []; for (let i = 0; i <= 20; i++) pts.push({ x: 70 + (i % 2), y: 104 + i * 3.2 });
  const r = classify(pts, ctx);
  assert.equal(r.type, 'nido'); assert.equal(r.la, 'L1'); assert.equal(r.lb, 'L2');
});
