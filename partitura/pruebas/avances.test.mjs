import { test } from 'node:test';
import assert from 'node:assert/strict';
import { palabras, texto } from '../motor.js';
import { tomarOriginal, guardarAvance, volverA, estado, igualA, diferencia, quitarAvance, podar, versosDe } from '../avances.js';

const poema = (...ts) => ({ pid: 'p', titulo: 'T', lineas: ts.map((t, i) => ({ id: 'l' + i, va: [palabras(t)], act: 0 })), val: {} });
const cambia = (d, i, t) => { const l = d.lineas[i]; l.va.push(palabras(t)); l.act = l.va.length - 1; };

test('guardar, seguir y volver', () => {
  const L = {}, d = poema('uno dos', 'tres'); tomarOriginal(L, d); assert.equal(estado(L, d).cambio, false);
  cambia(d, 0, 'uno y dos'); d.val[d.lineas[1].va[0][0].id] = '+'; assert.deepEqual([estado(L, d).id, estado(L, d).cambio], ['o', true]);
  const a = guardarAvance(L, d, 1); d.av = a.id; assert.equal(a.n, 1); assert.equal(estado(L, d).cambio, false); assert.equal(igualA(L, d).id, a.id);
  d.val = {}; cambia(d, 1, 'cuatro'); assert.equal(estado(L, d).cambio, true); assert.equal(igualA(L, d), undefined);
  const v = volverA(L, { ...d, cid: 'c' }, a.id); assert.deepEqual(versosDe(v), ['uno y dos', 'tres']); assert.equal(Object.keys(v.val).length, 1); assert.deepEqual([v.pid, v.cid, v.av], ['p', 'c', 'a1']);
  v.val = {}; assert.equal(Object.keys(L.p.lista[0].doc.val).length, 1); // lo guardado no se toca
});
test('el original trae el texto del comienzo y conserva marcas y variantes', () => {
  const L = {}, d = poema('uno dos', 'tres'); d.val[d.lineas[0].va[0][0].id] = '-'; tomarOriginal(L, d); cambia(d, 0, 'uno y dos'); d.lineas.reverse();
  const o = volverA(L, d, 'o'); assert.deepEqual(versosDe(o), ['uno dos', 'tres']); assert.equal(Object.keys(o.val).length, 1); assert.equal(texto(o.lineas[0].va[1]), 'uno y dos'); assert.equal(estado(L, o).cambio, false);
});
test('la numeración no se repite y el original no se pisa', () => {
  const L = {}, d = poema('a'); guardarAvance(L, d, 1); guardarAvance(L, d, 2); quitarAvance(L, 'p', 'a2'); assert.equal(guardarAvance(L, d, 3).n, 3); cambia(d, 0, 'b'); assert.equal(tomarOriginal(L, d), false);
  L.q = { lista: [] }; podar(L, new Set()); assert.deepEqual(Object.keys(L), ['p']);
});
test('dice qué versos cambiaron', () => {
  assert.deepEqual(diferencia(poema('a', 'b', 'c'), poema('a', 'x')), { nuevos: ['x'], menos: 1, igual: false }); assert.equal(diferencia(poema('a'), poema('a')).igual, true);
  assert.equal(diferencia(poema('a', 'b'), poema('b', 'a')).igual, false);
});
