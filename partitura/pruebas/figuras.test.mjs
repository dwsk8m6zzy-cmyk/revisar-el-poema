import test from 'node:test';
import assert from 'node:assert/strict';
import { FIGURAS, contraria, contorno, deTantos, espejo, lugares, muestraDe, nombrar, partir, pasosDe, vuelta } from '../figuras.js';

test('la gramática está completa: 3, 9 y 27, sin nombres repetidos entre las de igual tamaño', () => {
  const todas = (n) => (n ? todas(n - 1).flatMap((k) => ['+', '-', '='].map((c) => k + c)) : ['']);
  for (const [n, c] of [[2, 3], [3, 9], [4, 27]]) {
    assert.equal(deTantos(n).length, c); for (const k of todas(n - 1)) assert.ok(FIGURAS[k], k);
    assert.equal(new Set(deTantos(n).map((k) => FIGURAS[k][0])).size, c);
  }
});
test('cualquier orden de largos tiene figura', () => {
  let n = 0; for (const a of [1, 2, 3]) for (const b of [1, 2, 3]) for (const c of [1, 2, 3]) { assert.ok(nombrar(pasosDe([a, b, c]))); n++; }
  assert.equal(n, 27);
});
test('los nombres pedidos', () => {
  const f = (...l) => nombrar(pasosDe(l)).n;
  assert.deepEqual([f(3, 1), f(1, 3), f(3, 2, 1), f(1, 2, 3), f(1, 3, 1), f(1, 2, 1), f(2, 3, 2), f(3, 1, 3), f(2, 1, 2), f(3, 2, 3), f(2, 2, 2)],
    ['Techo', 'Piso', 'Escalera que baja', 'Escalera que sube', 'Nariz', 'Nariz', 'Nariz', 'Boca', 'Boca', 'Boca', 'Bloque']);
});
test('parejos según la tolerancia', () => {
  assert.equal(pasosDe([100, 95], 0.1), '='); assert.equal(pasosDe([100, 95], 0.03), '-'); assert.equal(pasosDe([50, 55], 0.1, 100), '='); assert.equal(pasosDe([7]), '');
});
test('contraria y espejo', () => {
  assert.equal(contraria('+-'), '-+'); assert.equal(espejo('+-'), '+-'); assert.equal(FIGURAS[espejo('-=')][0], 'Bota'); assert.equal(FIGURAS[contraria('-=')][0], 'Escalón');
  for (const k in FIGURAS) { assert.equal(espejo(espejo(k)), k); assert.equal(contraria(contraria(k)), k); assert.equal(espejo(contraria(k)), contraria(espejo(k))); }
});
test('más de cuatro versos', () => {
  assert.equal(nombrar('++++').n, 'Escalera que sube'); assert.equal(nombrar('+=++').n, 'Escalera que sube, con descansos'); assert.equal(nombrar('++--').n, 'Colina'); assert.equal(nombrar('--++').n, 'Valle'); assert.equal(nombrar('+-+-').n, 'Serrucho'); assert.equal(nombrar('====').n, 'Bloque');
  assert.equal(nombrar('+--+=').partes.length, 2); assert.match(nombrar('+--+=').n, / \+ /);
  const p = partir('+--+=--'); assert.equal(p.map((q) => q.k).join(''), '+--+=--'); assert.equal(p.length, 3); assert.ok(p.every((q, i) => !i || q.de === p[i - 1].a));
  assert.equal(nombrar(''), null);
});
test('cómo vuelve, dónde aparece, cómo se dibuja', () => {
  assert.match(vuelta([1, 3, 1]), /mismo largo/); assert.match(vuelta([1, 3, 2]), /más largo/); assert.equal(vuelta([1, 2, 3]), '');
  assert.deepEqual(lugares([1, 3, 1, 3, 1], '+-'), [[0, 1, 2], [2, 3, 4]]); assert.deepEqual(lugares([1, 2], '+-'), []);
  for (const k in FIGURAS) assert.equal(pasosDe(muestraDe(k), 0.05, 1), k, k);
  assert.equal(contorno([[0, 10], [2, 5]], 4), 'M10.0 0V4L5.0 4V8L2.0 8V4L0.0 4V0Z');
});
