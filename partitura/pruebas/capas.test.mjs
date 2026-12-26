import test from 'node:test';
import assert from 'node:assert/strict';
import { frases, historia, palabras, verso } from '../motor.js';
import { completar, renglones, TODAS, NOMBRES, DICE, INICIO } from '../capas.js';

test('frases: pausas y verso que sigue de largo', () => {
  const f = frases(['La lluvia cose, despacio', 'la casa.', 'Fin'].map((t) => verso(palabras(t))));
  assert.deepEqual(f.frases.map((x) => x.pausa), ['breve', 'larga', '']);
  assert.deepEqual(f.sigue, [0]);
  assert.equal(f.frases[0].a, 4); assert.equal(f.frases[1].de, 5);
});
test('historia: orden y pasos', () => {
  assert.equal(historia([1, 2, 2, 3]).orden, 'orden lineal');
  assert.equal(historia([3, 2, 1]).orden, 'orden invertido');
  assert.equal(historia([2, 1, 3]).orden, 'orden alterado');
  assert.equal(historia([1, 1]).orden, 'detenida en un momento');
  assert.equal(historia([null, 1]).orden, '');
  assert.deepEqual(historia([2, null, 2, 1, 4, 5]).pasos, ['abre', null, 'sigue', 'retrocede', 'salta', 'avanza']);
});
test('catálogo completo y documentos anteriores', () => {
  assert.equal(TODAS.length, Object.keys(NOMBRES).length);
  assert.ok(TODAS.every((p) => NOMBRES[p] && DICE[p])); assert.ok(INICIO.every((p) => TODAS.includes(p)));
  assert.deepEqual(completar({ busco: { a: 1 }, lineas: [] }).busco, { a: 1 });
  assert.deepEqual(completar({}).rel, []);
});
test('renglones sin superposición', () => {
  assert.deepEqual(renglones([{ x0: 0, x1: 100 }, { x0: 50, x1: 90 }, { x0: 120, x1: 200 }]), [0, 1, 0]);
});
