import test from 'node:test';
import assert from 'node:assert/strict';
import { completar } from '../capas.js';
import { deAltura, interpolar, lectura, plano, puntos, tramos } from '../perfil.js';

const pals = ['a', 'b', 'c', 'd'].map((w, i) => ({ w, x: i * 10, n: i < 2 ? 1 : 2 }));
const doc = completar({ val: { a: '+', b: '-', d: '0' }, oigo: { a: 40, c: 80 }, den: { a: 'c', b: 'c', c: 'a' } });

test('signo, distancia y trama', () => {
  const ps = puntos(doc, pals, { signo: true, distancia: true });
  assert.deepEqual(ps.map((p) => Math.abs(p.y) && p.y), [40, -60, 0]);
  assert.deepEqual(ps.map((p) => p.trama), ['c', 'c', 'a']); // d toma la trama de su verso
  assert.deepEqual(tramos(ps).map((t) => [t.a, t.b, t.trama]), [[0, 20, 'c'], [20, 30, 'a']]);
  assert.equal(lectura(ps).cruza, 1); assert.equal(lectura(ps).alto.w, 'a'); assert.equal(lectura(ps).bajo.w, 'b');
});
test('sin signo, la curva es la intensidad; sin intensidad, la distancia es fija', () => {
  assert.deepEqual(puntos(doc, pals, { signo: false, distancia: true }).map((p) => p.y), [40, 80]);
  assert.deepEqual(puntos(doc, pals, { signo: true, distancia: false }).map((p) => p.y + 0), [60, -60, 0]);
  assert.equal(interpolar([], 3), null); assert.equal(lectura([]), null);
});
test('arrastrar: de altura a valencia e intensidad', () => {
  assert.deepEqual(deAltura(70.4), { val: '+', fuerza: 70 }); assert.deepEqual(deAltura(-140), { val: '-', fuerza: 100 }); assert.equal(deAltura(3).val, '0');
});

test('plano: solo palabras con dato en los dos ejes, normalizadas', () => {
  const d = completar({ oigo: { a: 0, d: 100 }, imp: { a: 1, d: 10 }, pla: { b: 'p' } });
  assert.deepEqual(plano(d, pals, 'intensidad', 'relevancia').map((p) => [p.w, p.u, p.v]), [['a', 0, 0.1], ['d', 1, 1]]);
  assert.deepEqual(plano(d, pals, 'lugar', 'relieve').map((p) => [p.w, p.v]), [['b', 0.8]]);
  assert.deepEqual(plano(completar({}), pals, 'valencia', 'intensidad'), []);
});
