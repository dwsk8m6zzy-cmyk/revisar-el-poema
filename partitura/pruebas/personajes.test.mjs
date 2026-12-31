import { test } from 'node:test';
import assert from 'node:assert/strict';
import { completar, GRUPOS } from '../capas.js';
import { vaciar } from '../planos.js';

test('un documento viejo recibe personajes vacíos', () => { const d = { lineas: [] }; completar(d); assert.deepEqual([d.pers, d.per], [[], {}]); });
test('los personajes van arriba de los actantes', () => { const g = GRUPOS.find((x) => x[0] === 'Relato')[1]; assert.equal(g.indexOf('actantes'), g.indexOf('personajes') + 1); });
test('una frase que nombra a un personaje no se vacía', () => { const d = { planos: [{ id: 'p1', m: 'grupo', u: { w: ['a', 'b'] } }], per: { p1: ['x'] } }; vaciar(d, ['per']); assert.equal(d.planos.length, 1); });
