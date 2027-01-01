import test from 'node:test'; import assert from 'node:assert/strict';
import { reparto, trazos, versoEn, ventana, cuantosPorVerso } from '../entero.js';
const V = [{ x0: 0, x1: 40 }, { x0: 60, x1: 100 }], A = { k: 'a', capa: 'Uno', marcas: [{ x0: 0, x1: 20, v: 0.5, c: '#111' }] }, B = { k: 'b', capa: 'Uno', marcas: [{ x0: 10, x1: 90, v: 1, c: '#222' }] }, C = { k: 'c', capa: 'Dos', marcas: [] };
test('si entran, un renglón por carril; si no, uno por capa', () => {
  assert.deepEqual(reparto([A, B, C], 30).filas.map((f) => f.k), ['a', 'b', 'c']); assert.equal(reparto([A, B, C], 30).alto, 7);
  assert.deepEqual(reparto([A, B, C], 6).filas.map((f) => [f.k, f.juntos.length]), [['Uno', 2], ['Dos', 1]]); assert.deepEqual(reparto([], 30), { filas: [], alto: 0 });
});
test('cada marca cae en su lugar, en proporción del ancho', () => {
  const [f] = reparto([A], 30).filas; assert.deepEqual(trazos(f, V, 100), [{ x0: 0, x1: 0.2, v: 0.5, c: '#111' }]);
  const [u] = reparto([A, B, C], 6).filas; assert.deepEqual(trazos(u, V, 100), [{ x0: 0, x1: 0.4, v: 1, c: null }, { x0: 0.6, x1: 1, v: 0.5, c: null }]);
});
test('un punto de la franja lleva al verso de ese lugar, o al más cercano', () => {
  assert.equal(versoEn(0.1, V, 100), 0); assert.equal(versoEn(0.45, V, 100), 0); assert.equal(versoEn(0.55, V, 100), 1); assert.equal(versoEn(1, V, 100), 1);
});
test('el recuadro dice qué parte se ve y no se sale', () => { assert.deepEqual(ventana(20, 50, 100), { a: 0.2, b: 0.7 }); assert.deepEqual(ventana(80, 50, 100), { a: 0.8, b: 1 }); });
test('cuántos carriles tienen algo en cada verso', () => assert.deepEqual(cuantosPorVerso([A, B, C], V), [2, 1]));
