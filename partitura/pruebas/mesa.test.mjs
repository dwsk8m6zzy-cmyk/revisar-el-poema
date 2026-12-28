import test from 'node:test';
import assert from 'node:assert/strict';
import { colocar, correr, encuentro, traerJunto } from '../mesa.js';

test('mover un carril a cualquier lugar', () => {
  const l = ['a', 'b', 'c', 'd'];
  assert.deepEqual(colocar(l, 'd', 'a'), ['d', 'a', 'b', 'c']); assert.deepEqual(colocar(l, 'a'), ['b', 'c', 'd', 'a']);
  assert.deepEqual(colocar(l, 'a', 'c'), ['b', 'a', 'c', 'd']); assert.deepEqual(colocar(l, 'b', 'b'), l); assert.deepEqual(colocar(l, 'x', 'b'), ['a', 'x', 'b', 'c', 'd']);
  assert.deepEqual(correr(l, 'b', -1), ['b', 'a', 'c', 'd']); assert.deepEqual(correr(l, 'a', -1), l); assert.deepEqual(correr(l, 'd', 1), l);
  assert.deepEqual(traerJunto(l, 'a', 'd'), ['a', 'd', 'b', 'c']); assert.deepEqual(traerJunto(l, 'd', 'a'), ['b', 'c', 'd', 'a']); assert.deepEqual(traerJunto(l, 'b', 'x'), ['a', 'b', 'x', 'c', 'd']);
  assert.deepEqual(l, ['a', 'b', 'c', 'd']);
});
test('qué se ve entre dos carriles juntos', () => {
  const e = encuentro([null, 1, 1, 0, 0], [null, 1, 0, 1, 0]);
  assert.deepEqual(e.v, [null, 'dos', 'arriba', 'abajo', '']); assert.deepEqual([e.juntos, e.alguno, e.lectura], [1, 3, 'a veces coinciden']);
  assert.equal(encuentro([null, 1, 0, 1], [null, 0, 1, 0]).lectura, 'se turnan'); assert.equal(encuentro([null, 1, 0], [null, 0, 0]).lectura, 'no coinciden');
  assert.equal(encuentro([null, 1, 1], [null, 1, 1]).lectura, 'van juntos'); assert.equal(encuentro([null, 0], [null, 0]).lectura, 'los dos quietos');
  assert.equal(encuentro([null, null], [null, 1]), null); assert.equal(encuentro(undefined, [1]), null);
});
