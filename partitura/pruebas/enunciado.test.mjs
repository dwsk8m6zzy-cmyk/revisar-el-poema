import test from 'node:test';
import assert from 'node:assert/strict';
import { palabras } from '../motor.js';
import { formas, indirecto, pausas } from '../enunciado.js';

test('forma de la oración, también cuando la pregunta ocupa varios versos', () => {
  assert.deepEqual(formas(['¿Quién habla', 'en mí?', 'Nadie.', '¡Que entre el mar!', 'y calla'].map(palabras)), ['interrogativa', 'interrogativa', 'enunciativa', 'exclamativa', 'enunciativa']);
  assert.ok(indirecto('interrogativa', 'asertivo')); assert.ok(!indirecto('interrogativa', 'directivo')); assert.ok(!indirecto('interrogativa', null));
});
test('pausas: fuerza, corte sin pausa y blanco', () => {
  const ps = pausas([['El sol, lejos', 0], ['cae.', 0], ['Luz', 1]].map(([t, estrofa]) => ({ ws: palabras(t), estrofa })));
  assert.deepEqual(ps.map((p) => [p.signo, p.f, p.fin, p.blanco]), [[',', 1, false, false], ['', 0, true, false], ['.', 3, true, true], ['', 0, true, false]]);
});
