import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CASOS, aire, columnas, cuantos, decirDiferencia, frenar, lugares, tocar } from '../enpar.js';
import { TODAS } from '../capas.js';

const V = (id, t) => ({ id, ws: t.split(' ').map((w, i) => ({ id: `${id}${i}`, t: w, pre: i ? ' ' : '', post: '' })) });
test('cada caso trae pregunta y carriles que existen, y el menú los ofrece en dos grupos', () => {
  assert.equal(CASOS.length, 7); assert.equal(new Set(CASOS.map((c) => c.k)).size, 7); for (const c of CASOS) { assert.match(c.q, /^¿.*\?$/); assert.equal(c.ps.length, 3); for (const p of c.ps) assert.ok(TODAS.includes(p), p); assert.ok([1, 2].includes(c.g)); }
  assert.deepEqual([cuantos(2, false), cuantos(3, false), cuantos(2, true), cuantos(3, true)], [3, 2, 1, 1]);
});
test('sin origen, el primero va con el primero y al más corto le queda un hueco', () => { assert.deepEqual(columnas([[1, 2, 3], [1]]), [[0, 0], [1, null], [2, null]]); assert.deepEqual(columnas([[1], [1, 2], [1]]), [[0, 0, 0], [null, 1, null]]); });
test('entre avances, cada verso va con el que le dio origen; lo nuevo y lo quitado dejan un hueco', () => {
  const a = [V('a', 'la lluvia cose la noche'), V('b', 'nadie pregunta'), V('c', 'el hilo sigue solo')], b = [V('a', 'la lluvia cose la casa a la noche'), V('n', 'una madre dobla ropa'), V('c', 'el hilo sigue solo')], cs = columnas([a, b, a], true);
  const con = (k, i) => cs.find((c) => c[k] === i); assert.equal(con(0, 0)[1], 0); assert.equal(con(0, 2)[1], 2); assert.equal(con(1, 1)[0], null); assert.equal(con(0, 1)[1], null);
  for (const k of [0, 1, 2]) assert.deepEqual(cs.map((c) => c[k]).filter((x) => x != null), [0, 1, 2], 'cada poema sigue en su orden, sin repetir ni perder versos'); for (const i of [0, 1, 2]) assert.equal(con(0, i)[2], i);
});
test('los pares empiezan en la misma columna y una sílaba mide lo mismo en todos', () => {
  const U = 30, L = lugares([[0, 0], [1, null], [2, 1]], [[11, 8, 9], [8, 10]], [[false, false, true], [false, false]], U);
  assert.equal(L.xs[0][0], L.xs[1][0]); assert.equal(L.xs[0][2], L.xs[1][1]); assert.equal(L.xs[0][1] - L.xs[0][0], 11 * U + aire(U)); assert.ok(Math.abs(L.xs[0][2] - L.xs[0][1] - (8 * U + aire(U) + U * 1.2)) < 1e-9); assert.ok(Math.abs(L.ancho - (L.xs[0][2] + 10 * U + aire(U))) < 1e-9);
});
test('para alinear se toca una palabra de cada uno', () => {
  let r = tocar([], 0, 'x'); assert.deepEqual(r, [{ k: 0, w: 'x' }]); assert.deepEqual(tocar(r, 0, 'x'), []); assert.deepEqual(tocar(r, 0, 'y'), [{ k: 0, w: 'y' }]); r = tocar(r, 1, 'z'); assert.equal(r.length, 2); assert.equal(tocar(r, 2, 'q').length, 3); assert.deepEqual(tocar(r, 1, 'n'), [{ k: 1, w: 'n' }]);
});
test('la diferencia se dice contra el de arriba', () => { const p = (letra, s) => ({ letra, s }); assert.equal(decirDiferencia([p('A', 7), p('B', 10), p('C', 6)]), 'En B llega 3 sílabas después que en A. En C llega 1 sílaba antes que en A.'); assert.equal(decirDiferencia([p('A', 7), p('B', 7)]), 'En B llega en la misma sílaba que en A.'); assert.equal(decirDiferencia([p('A', 7)]), ''); });
test('por más que se deslice, algo queda a la vista', () => { assert.equal(frenar(99999, [0, 0], [500, 900], 400), 830); assert.equal(frenar(-99999, [0, 100], [500, 900], 400), -420); assert.equal(frenar(20, [0], [900], 400), 20); });
test('el dibujo de otro poema devuelve siempre lo de quien escribe', () => { const s = readFileSync(new URL('../app.js', import.meta.url), 'utf8'), f = s.slice(s.indexOf('function dibujarOtro'), s.indexOf('function muestraAntes')); assert.match(f, /finally \{[^}]*doc = q\.doc; M = q\.M;/); });
