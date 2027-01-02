import test from 'node:test';
import assert from 'node:assert/strict';
import { SUMAN, pasosDe, marcasDe, DONDE } from '../carriles.js';
import { NIVELES } from '../capas.js';
const TODAS = NIVELES.at(-1)[2];

test('entre los cuatro niveles están todos los carriles, una sola vez', () => {
  const van = SUMAN.flatMap((q) => q[2]); assert.equal(van.length, 64); assert.equal(new Set(van).size, 64); assert.ok(TODAS.every((p) => van.includes(p))); assert.deepEqual(SUMAN[0][2], NIVELES[0][2]);
});
test('cada carril dice qué mira, cómo se lee y de qué familia es', () => {
  for (const [k, , ps] of SUMAN) { const xs = pasosDe(k, (p) => `¿${p}?`); assert.equal(xs.length, ps.length); for (const x of xs) { assert.ok(x.t && x.g && x.x && x.lee && x.q, x.p); assert.match(x.x, /^(¿)?[A-ZÁÉÍÓÚ]/); assert.match(x.x, /[.?…]$/); } }
});
test('las marcas tienen nombre; si una se explica, se explican todas', () => {
  for (const p of SUMAN.flatMap((q) => q[2])) { const ms = marcasDe(p), con = ms.filter((m) => m[1]).length; assert.ok(ms.every((m) => m[0])); assert.ok(con === 0 || con === ms.length, `${p}: ${ms.filter((m) => !m[1]).map((m) => m[0])}`); }
});
test('los lugares del ejemplo son de carriles que existen', () => { const van = SUMAN.flatMap((q) => q[2]); for (const [p, [v]] of Object.entries(DONDE)) assert.ok(van.includes(p) && v < 8, p); });
