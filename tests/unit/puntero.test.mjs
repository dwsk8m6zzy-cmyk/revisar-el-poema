import test from 'node:test';
import assert from 'node:assert/strict';
import { intensidad, PLENO, DESVANECE } from '../../js/puntero.js';

test('puntero: a pleno unos segundos después del último toque; después se transparenta hasta desaparecer', () => {
  assert.equal(intensidad(0), 1);
  assert.equal(intensidad(PLENO), 1);
  assert.ok(Math.abs(intensidad(PLENO + DESVANECE / 2) - 0.5) < 1e-9);
  assert.equal(intensidad(PLENO + DESVANECE), 0);
  assert.equal(intensidad(PLENO + DESVANECE * 3), 0);
});
