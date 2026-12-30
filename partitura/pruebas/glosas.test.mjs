import test from 'node:test';
import assert from 'node:assert/strict';
import { PREGUNTA, SIGNOS, VALOR } from '../glosas.js';
import { ESCALONES, POLOS, ORDEN } from '../escala.js';
import { DICE, POR_PALABRA, TODAS } from '../capas.js';

test('ningún carril se queda sin explicación', () => {
  for (const p of TODAS) { assert.ok(SIGNOS[p], p); assert.ok(DICE[p], p); assert.equal(PREGUNTA[p].length, 2, p); }
  for (const [p, { v }] of Object.entries(POR_PALABRA)) for (const [k] of v) assert.ok(VALOR[p][k], `${p} ${k}`);
});

test('los valores van en el orden del dibujo, de arriba hacia abajo, con lo neutro en el medio', () => {
  const v = (p) => POR_PALABRA[p].v.map((q) => q[0]);
  for (const p of ['valencia', 'escala', 'ambito', 'dinamica']) assert.equal(v(p)[1], '0', p);
  for (const [c, [baja, alta]] of Object.entries(POLOS)) { const q = Object.values(POR_PALABRA).find((x) => x.campo === c).v.map((x) => x[0]); assert.ok(q.indexOf(alta) < q.indexOf('0') && q.indexOf('0') < q.indexOf(baja), c); }
  assert.deepEqual(v('densidad'), ['a', 's', 'c']);
  for (const [p, c] of [['densidad', 'den'], ['figuracion', 'fig'], ['indeterminacion', 'ind']]) assert.deepEqual(v(p), [...ORDEN[c]].reverse(), p);
  for (const p of ['relieve', 'sorpresa', 'necesidad', 'desvio', 'subtexto']) assert.deepEqual(v(p), [...ESCALONES[POR_PALABRA[p].campo]].reverse(), p);
});
