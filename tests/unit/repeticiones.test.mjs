import { test } from 'node:test';
import assert from 'node:assert/strict';
import { forma, repeticiones } from '../../js/repeticiones.js';
import { createDoc } from '../../js/model.js';

test('forma: sin tildes, mayúsculas, puntuación ni plural; vacía para las gramaticales', () => {
  assert.equal(forma('Ríos,'), 'rio');
  assert.equal(forma('río'), 'rio');
  assert.equal(forma('flores'), 'flor');
  assert.equal(forma('casas'), 'casa');
  assert.equal(forma('que'), '');
  assert.equal(forma('la'), '');
  assert.equal(forma('mar'), 'mar');
});

test('repeticiones: agrupa, cuenta y ordena de la más repetida a la menos', () => {
  const d = createDoc('El río baja.\nRíos de luz, la luz del río\ny la piedra', { title: 'Luz' });
  const r = repeticiones(d);
  assert.deepEqual(r.map((x) => [x.forma, x.n]), [['luz', 3], ['rio', 3]], 'a igual cantidad, la que aparece antes (el título cuenta)');
  assert.equal(r[0].palabra, 'luz');
  assert.ok(!r.some((x) => x.forma === 'piedra'), 'lo que aparece una sola vez no cuenta');
});
