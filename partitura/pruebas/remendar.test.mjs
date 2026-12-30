import test from 'node:test';
import assert from 'node:assert/strict';
import { parear, renglonesDe } from '../remendar.js';

test('se conserva lo que dice lo mismo, y cada parte vieja sirve una sola vez', () => {
  assert.deepEqual(parear(['a', 'b', 'c'], ['a', 'x', 'c']), [0, -1, 2]);
  assert.deepEqual(parear(['a', 'b'], ['b', 'a', 'a']), [1, 0, -1]);
  assert.deepEqual(parear([null, 'b'], ['a', 'b']), [-1, 1]); // la que tocó un gesto se vuelve a hacer
});
test('partir en renglones no pierde nada', () => {
  const h = '<div class="barra"></div><div class="pista uno"><i></i></div><div class="pista dos">x</div>'; assert.deepEqual(renglonesDe(h).length, 3); assert.equal(renglonesDe(h).join(''), h); assert.deepEqual(renglonesDe(''), []);
});
