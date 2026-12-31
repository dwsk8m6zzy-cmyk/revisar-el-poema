import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ROLES, alternarRol, completar, rolesDe } from '../capas.js';
import { vaciar } from '../planos.js';

const doc = (x) => ({ lineas: [], ...x });
test('los actantes van en su orden', () => assert.deepEqual(ROLES.map((r) => r[0]), ['destinador', 'destinatario', 'sujeto', 'objeto', 'ayudante', 'oponente']));
test('una misma parte cumple varios en el mismo microrrelato', () => {
  const m = { roles: {}, gra: {} }; alternarRol(m, 'yo', 'sujeto'); alternarRol(m, 'yo', 'destinatario'); assert.deepEqual(rolesDe(m, 'yo'), ['destinatario', 'sujeto']);
  m.gra.yo = { sujeto: 8, destinatario: 2 }; alternarRol(m, 'yo', 'sujeto'); assert.deepEqual(m, { roles: { yo: ['destinatario'] }, gra: { yo: { destinatario: 2 } } });
  alternarRol(m, 'yo', 'destinatario'); assert.deepEqual(m, { roles: {}, gra: {} });
});
test('lo marcado antes, uno solo por palabra, se conserva con su grado', () => {
  const d = doc({ micro: [{ id: 'm', nombre: 'x', roles: { a: 'sujeto', b: 'objeto' }, gra: { a: 5 } }] }); completar(d); completar(d);
  assert.deepEqual(d.micro[0].roles, { a: ['sujeto'], b: ['objeto'] }); assert.deepEqual(d.micro[0].gra, { a: { sujeto: 5 } });
});
test('una frase con un actante no se vacía', () => {
  const d = doc({ planos: [{ id: 'p1', m: 'frase', u: { w: ['a', 'b'] } }, { id: 'p2', m: 'verso', u: { w: ['a'] } }], micro: [{ roles: { p1: ['sujeto'] } }] });
  vaciar(d, []); assert.deepEqual(d.planos.map((p) => p.id), ['p1']);
});
