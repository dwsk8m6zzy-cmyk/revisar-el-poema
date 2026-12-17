import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDoc } from '../../js/model.js';
import { strokeRegister } from '../../js/registro.js';

test('el Registro dice en palabras lo que se dibujó', () => {
  const d = createDoc('uno dos\ntres cuatro\ncinco seis\nsiete ocho');
  const L = d.cur.map((l) => l.id);
  const w = (i, j) => d.cur[i].ws[j];
  d.strokes.push(
    { id: 'a', type: 'nido', kind: 'corchete', la: L[0], lb: L[3], look: { h0: 'sube', h1: 'baja' }, tema: 'A' },
    { id: 'b', type: 'nido', kind: 'parentesis', la: L[1], lb: L[2], look: {}, tema: 'A1', relevancia: 'alta' },
    { id: 'c', type: 'conexion', w0: w(0, 1), w1: w(2, 1), look: { h0: 'ninguno', h1: 'vertice' } },
    { id: 'd', type: 'figura', shape: 'ovalo', ws: [w(3, 0)], look: {} },
    { id: 'e', type: 'sello', w: w(1, 0), sign: 'positivo', look: {}, tema: 'la casa' },
    { id: 'f', type: 'linea', w0: w(0, 0), w1: null, free: true, look: { h1: { texto: 'tesis' } } },
  );
  const r = strokeRegister(d);
  assert.deepEqual(r.lines.map((x) => x.text), [
    '[_{A} ↑ v1 … v4 ↓]^0',
    'v1 «dos» ⌒ v3 «seis»  →',
    'v1 «uno» — «tesis» (punta libre)',
    '(_{A1} ▲ v2 … v3)^1',
    'v2 ⊕ la casa «tres»',
    'v4 ◯(«siete»)',
  ]);
  assert.equal(r.themes, 'A(A1)');
});

test('Registro: temas automáticos, transición e intensidad', () => {
  const d = createDoc('uno\ndos\ntres\ncuatro\ncinco');
  const L = d.cur.map((l) => l.id);
  d.strokes.push(
    { id: 'a', type: 'nido', kind: 'corchete', la: L[0], lb: L[4], look: { h0: [{ tema: 'auto' }], h1: [{ tema: 'B' }] } },
    { id: 'b', type: 'nido', kind: 'corchete', la: L[1], lb: L[2], look: { h0: [{ s: 'sube', n: 3 }, { tema: 'auto' }], h1: [] } },
  );
  const r = strokeRegister(d);
  assert.deepEqual(r.lines.map((x) => x.text), ['[_{A} v1 … v5 B]^0', '[_{A.1} ↑↑↑ v2 … v3]^1']);
  assert.equal(r.themes, 'A→B(A.1)');
});

test('Registro: corte entre estrofas, leyenda en el medio y marcas del editor', () => {
  const d = createDoc('uno dos\ntres cuatro\n\ncinco seis');
  const L = d.cur.filter((l) => !l.gap).map((l) => l.id);
  const w = (i, j) => d.cur.filter((l) => !l.gap)[i].ws[j];
  d.strokes.push(
    { id: 'a', type: 'corte', la: L[1], lb: L[2], look: { style: 'cortado', h0: [], h1: [] } },
    { id: 'b', type: 'nido', kind: 'corchete', la: L[0], lb: L[1], look: { h0: [], h1: [], hm: [{ texto: 'eje' }] } },
    { id: 'c', type: 'linea', w0: w(0, 0), w1: w(2, 1), look: { h0: [], hm: [{ texto: 'eco' }], h1: [{ s: 'vertice' }] } },
    { id: 'e', type: 'sello', w: w(1, 1), items: [{ s: 'no-funciona' }, { s: 'a-revisar' }] },
    { id: 'f', type: 'sello', line: L[2], items: [{ s: 'funciona' }] },
  );
  assert.deepEqual(strokeRegister(d).lines.map((x) => x.text), [
    '[v1 … «eje» … v2]^0',
    'v1 «uno» — «eco» → v3 «seis»',
    'corte entre v2 y v3 (podría no estar)',
    'v2 ✗ ? «cuatro»',
    'v3 ✓ (todo el verso)',
  ]);
});

test('Registro: transición y transformación; barra en el origen con vértice al final es ↦', () => {
  const doc = createDoc('la sal\ndel mar');
  const w = (l, i) => doc.cur[l].ws[i];
  const raya = (id, h0, h1) => ({ id, type: 'linea', w0: w(0, 1), w1: w(1, 1), look: { h0, h1 } });
  doc.strokes = [raya('a', [], [{ s: 'transicion' }]), raya('b', [], [{ s: 'transformacion' }]), raya('c', [{ s: 'barra' }], [{ s: 'vertice' }]), raya('d', [{ s: 'barra' }], [{ s: 'barra' }])];
  const r = strokeRegister(doc).lines.map((x) => x.text).join('\n');
  assert.match(r, /«sal» ≻ v2 «mar»/);
  assert.equal((r.match(/«sal» ↦ v2 «mar»/g) || []).length, 2, 'el atajo y la compuesta se escriben igual');
  assert.match(r, /«sal» ⊣ — ⊣ v2 «mar»/);
});

test('el título se anota como verso 0', () => {
  const d = createDoc('uno dos\ntres', { title: 'Mar de fondo' });
  const [mar, , fondo] = d.tit.ws;
  d.strokes.push(
    { id: 'f', type: 'figura', shape: 'ovalo', ws: [fondo], look: {} },
    { id: 'l', type: 'linea', w0: mar, w1: d.cur[0].ws[1], look: { h1: [{ s: 'vertice' }] } },
    { id: 'c', type: 'corte', la: d.tit.id, lb: d.cur[0].id, look: {} },
  );
  const txt = strokeRegister(d).lines.map((x) => x.text);
  assert.ok(txt.includes('v0 ◯(«fondo»)'), txt.join(' | '));
  assert.ok(txt.some((x) => x.startsWith('v0 «Mar»') && x.endsWith('v1 «dos»')), txt.join(' | '));
  assert.ok(txt.includes('corte entre v0 y v1 (seguro)'), txt.join(' | '));
});

test('aplicar una tachadura: la palabra sale del texto y el Registro la recuerda', async () => {
  const { aplicarTachado, liveWords } = await import('../../js/model.js');
  const d = createDoc('uno dos tres\ncuatro cinco');
  const w = d.cur[0].ws[1];
  d.strokes.push({ id: 't', type: 'tachar', ws: [w], look: {} });
  const antes = strokeRegister(d).lines[0];
  assert.equal(antes.text, 'v1 tachado: «dos»');
  assert.equal(antes.aplicable, true);
  assert.equal(aplicarTachado(d, 't'), true);
  assert.equal(d.cur[0].ws.length, 2);
  assert.ok(!liveWords(d).has(w)); // el inicio la muestra tachada
  assert.ok(d.orig[0].ws.includes(w));
  const despues = strokeRegister(d).lines[0];
  assert.equal(despues.text, 'v1 tachado: «dos» — aplicado');
  assert.ok(!despues.aplicable);
  assert.equal(aplicarTachado(d, 't'), false); // una sola vez
});

test('recorte por contacto: el Registro nombra solo las palabras tocadas, verso por verso', () => {
  const d = createDoc('uno dos\ntres cuatro\ncinco seis');
  const w = (i, j) => d.cur[i].ws[j];
  d.strokes.push({ id: 'r', type: 'recorte', ws: [w(0, 0), w(1, 1), w(2, 1)], w0: w(0, 0), w1: w(2, 1), look: {} });
  assert.deepEqual(strokeRegister(d).lines.map((x) => x.text), ['v1 ▭(«uno», v2 «cuatro», v3 «seis»)']);
});
