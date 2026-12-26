import test from 'node:test';
import assert from 'node:assert/strict';
import { ecos, frases, palabras, rimas, verso } from '../motor.js';
import { completar, TODAS } from '../capas.js';
import { comparar, firmas, matriz, parecido } from '../comparar.js';

const ctx = (ts, d = completar({})) => { const versos = ts.map((t) => { const ws = palabras(t); return { ws, v: verso(ws), estrofa: 0 }; }), vs = versos.map((f) => f.v); return { doc: d, versos, ecos: ecos(vs), rimas: rimas(vs), frases: frases(vs) }; };
test('un verso es idéntico a sí mismo y la matriz es simétrica', () => {
  const F = firmas(ctx(['La lluvia cose la casa a la noche,', 'puntada a puntada, sin hacer ruido.', 'Mi madre dobla la ropa del frío']), TODAS), m = matriz(F, F);
  m.forEach((r, i) => { assert.equal(r[i], 1); r.forEach((s, j) => assert.equal(s, m[j][i])); });
  assert.ok(m[0][1] < 1);
});
test('entre poemas distintos se comparan nombres, no identificadores; lo que falta no cuenta', () => {
  const a = ctx(['sol']), b = ctx(['mar']);
  a.doc.isos = [{ id: 'x', nombre: 'Luz' }]; a.doc.iso[a.versos[0].ws[0].id] = ['x'];
  b.doc.isos = [{ id: 'y', nombre: 'luz' }]; b.doc.iso[b.versos[0].ws[0].id] = ['y'];
  a.versos[0].voz = 'yo';
  const r = comparar(firmas(a, ['isos', 'enunciacion'])[0], firmas(b, ['isos', 'enunciacion'])[0]);
  assert.deepEqual(r.filas.map((q) => [q.p, q.s]), [['isos', 1], ['enunciacion', null]]); assert.equal(r.n, 1);
});
test('medida de cada clase de dato', () => {
  assert.equal(parecido('metrica', { n: 11, ac: [2, 6, 10] }, { n: 11, ac: [2, 6, 10] }), 1);
  assert.equal(parecido('metrica', { n: 11, ac: [2, 10] }, { n: 11, ac: [4, 10] }), (1 + 1 / 3) / 2);
  assert.equal(parecido('energia', 20, 70), 0.5); assert.equal(parecido('sintaxis', 'larga', 'breve'), 0); assert.equal(parecido('valencia', null, 1), null);
});
