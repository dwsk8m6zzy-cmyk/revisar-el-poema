import test from 'node:test';
import assert from 'node:assert/strict';
import { completar, PAREJAS, GRUPOS, NIVELES, NOMBRES, DICE, comoLlega, abiertas } from '../capas.js';
import { PREGUNTA, SIGNOS, TEORIA } from '../glosas.js';

test('las parejas están juntas en Preparación y compleción y desde el nivel intermedio, con nombre, explicación y pregunta', () => {
  const comp = GRUPOS.find((g) => g[0] === 'Preparación y compleción')[1], medio = NIVELES.find((n) => n[0] === 'intermedio')[2];
  for (const { p, como } of Object.values(PAREJAS)) { assert.ok(comp.includes(p) && medio.includes(p) && NOMBRES[p] && DICE[p] && PREGUNTA[p].length === 2 && SIGNOS[p] && TEORIA[p], p); assert.equal(new Set(como.map((x) => x[0])).size, como.length); }
});
test('cómo llega la segunda parte: vale solo lo que la capa ofrece', () => {
  assert.ok(comoLlega({ c: 'res', como: 'cierra' })); assert.equal(comoLlega({ c: 'res', como: 'golpe' }), ''); assert.equal(comoLlega({ c: 'fun', como: 'cierra' }), ''); assert.equal(comoLlega({ c: 'dis' }), '');
  assert.equal(comoLlega({ c: 'pre' }), ''); assert.equal(comoLlega({ c: 'pre', g: 0 }), 'Vuelve igual'); assert.equal(comoLlega({ c: 'pre', g: 6 }), 'Transformación media');
  assert.deepEqual(completar({ lineas: [], lazos: [{ c: 'pre', como: 'transforma' }, { c: 'pre', como: 'varia', g: 7 }] }).lazos, [{ c: 'pre', g: 8 }, { c: 'pre', g: 7 }]);
});
test('lo abierto se cuenta desde que sale hasta antes de llegar, también si se cruzan o se anidan', () => {
  const des = [{ de: 0, a: 4 }, { de: 1, a: 2 }, { de: 3, a: 6 }], cuantas = [0, 1, 2, 3, 4, 5, 6].map((n) => abiertas(des, n).length);
  assert.deepEqual(cuantas, [1, 2, 1, 2, 1, 1, 0]); assert.deepEqual(abiertas([{ de: 2, a: 2 }], 2), []);
});
