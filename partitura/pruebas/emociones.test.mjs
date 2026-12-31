import test from 'node:test';
import assert from 'node:assert/strict';
import { PRIMARIAS, EMOCIONES, nombreEmo, juntar, opuesta, distanciaEmo, conOtra, alternarEmo, partesEmo } from '../emociones.js';
import { completar, POR_PALABRA, NIVELES, GRUPOS, NOMBRES } from '../capas.js';
import { PREGUNTA, SIGNOS, TEORIA } from '../glosas.js';

test('ocho primarias, y un nombre propio para cada una de sus 28 parejas', () => {
  assert.equal(PRIMARIAS.length, 8); assert.equal(EMOCIONES.length, 36); assert.equal(new Set(EMOCIONES.map((x) => x[1])).size, 36);
  for (const a of PRIMARIAS) { assert.equal(opuesta(opuesta(a.k)), a.k); assert.ok(conOtra(a.k).every((q) => q.n)); assert.equal(conOtra(a.k).length, 7); }
  const cuantas = [1, 2, 3, 4].map((d) => EMOCIONES.filter(([k]) => distanciaEmo(k) === d).length); assert.deepEqual(cuantas, [8, 8, 8, 4]);
  assert.ok(EMOCIONES.slice(8).every(([k]) => juntar(...partesEmo(k)) === k && juntar(...partesEmo(k).reverse()) === k));
});
test('el grado cambia el nombre de la simple y no el de la compuesta', () => {
  assert.deepEqual([null, 2, 5, 8, 10].map((g) => nombreEmo('ale', g)), ['Alegría', 'Serenidad', 'Alegría', 'Éxtasis', 'Éxtasis']);
  assert.equal(nombreEmo('ale_con', 2), 'Amor'); assert.equal(nombreEmo('ale_con', 9), 'Amor');
});
test('sumar, sacar y reemplazar', () => {
  assert.equal(alternarEmo('', 'tri'), 'tri'); assert.equal(alternarEmo('tri', 'ale'), 'ale_tri'); assert.equal(alternarEmo('ale_tri', 'ale'), 'tri'); assert.equal(alternarEmo('tri', 'tri'), '');
  assert.equal(alternarEmo('ale_tri', 'con', 'tri'), 'ale_con'); assert.equal(alternarEmo('ale_tri', 'con', 'ale'), 'con_tri');
});
test('la capa está completa y un documento viejo la recibe vacía', () => {
  assert.ok(GRUPOS.find((g) => g[0] === 'Afecto')[1].includes('emocion') && NIVELES[1][2].includes('emocion') && !NIVELES[0][2].includes('emocion'));
  assert.ok(NOMBRES.emocion && PREGUNTA.emocion && SIGNOS.emocion && TEORIA.emocion && POR_PALABRA.emocion.campo === 'emo'); assert.deepEqual(completar({ lineas: [] }).emo, {});
});
