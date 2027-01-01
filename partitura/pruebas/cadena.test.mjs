import test from 'node:test'; import assert from 'node:assert/strict';
import { ESPERA, cadenas, cuentaCadenas, decirCorte, paraQue, preguntaCorte } from '../cadena.js'; import { OPERACION } from '../operaciones.js'; import { FUNCION } from '../funciones.js';
const V = (l, x = {}) => ({ l, ws: [{ id: `${l}a` }, { id: `${l}b` }], funs: [], ten: null, ...x }), U = (k, ...ws) => ({ k, ws }), C = (versos, usos = [], cad = {}) => ({ versos, usos, doc: { cad } });
test('solo esperan algo operaciones que existen', () => { for (const k of Object.keys(ESPERA)) assert.ok(OPERACION[k], k); });
test('una operación propone para qué: primero la función esencial, después la justa', () => { assert.deepEqual(paraQue(['acumular']), ['intensifica', 'acumula']); for (const k of paraQue(Object.keys(OPERACION))) assert.ok(FUNCION[k]); });
test('acumular sin que suba la tensión: la cadena se corta y se pregunta', () => {
  const [q] = cadenas(C([V('x', { funs: ['intensifica'], ten: 'igual' })], [U('acumular', 'xa', 'xb')])); assert.equal(q.estado, 'corte'); assert.equal(q.corte.k, 'acumular'); assert.match(decirCorte(q), /«Acumular» suele hacer subir la tensión/); assert.match(preguntaCorte(false), /buscabas/);
  assert.equal(cadenas(C([V('x', { funs: ['intensifica'], ten: 'sube' })], [U('acumular', 'xa')]))[0].estado, 'entera');
});
test('si otra cosa del mismo verso va para ese lado, se compensan', () => assert.equal(cadenas(C([V('x', { ten: 'baja', funs: ['cierra'] })], [U('acumular', 'xa')]))[0].corte, null));
test('en varios versos alcanza con que pase en uno; si no, se pregunta en el último', () => {
  const us = [U('acumular', 'xa', 'ya')]; assert.ok(cadenas(C([V('x', { ten: 'igual' }), V('y', { ten: 'sube' })], us)).every((q) => !q.corte));
  const r = cadenas(C([V('x', { ten: 'igual' }), V('y', { ten: 'baja' })], us)); assert.equal(r[0].corte, null); assert.equal(r[1].corte.k, 'acumular');
});
test('sin nada en Operaciones, la función dice también qué se hizo; si hay algo, manda lo marcado', () => {
  const [q] = cadenas(C([V('x', { funs: ['acumula'], ten: 'baja' })])); assert.deepEqual(q.ops, [{ k: 'acumular', propia: false }]); assert.equal(q.corte.fun, 'acumula'); assert.match(decirCorte(q), /«Acumula»/);
  assert.deepEqual(cadenas(C([V('x', { funs: ['acumula'] })], [U('repetir', 'xa')]))[0].ops, [{ k: 'repetir', propia: true }]);
});
test('lo que falta y lo que se dejó a propósito, mientras no cambie', () => {
  const a = C([V('x'), V('y', { ten: 'sube' }), V('z', { funs: ['acumula'], ten: 'baja' })]), xs = cadenas(a); assert.deepEqual(xs.map((q) => q.estado), ['vacia', 'falta', 'corte']); assert.deepEqual(xs[1].falta, ['hace', 'para']); assert.deepEqual(cuentaCadenas(xs), { enteras: 0, cortes: 1, faltan: 1, vacias: 1 });
  a.doc.cad.z = xs[2].firma; assert.ok(cadenas(a)[2].dejada); assert.equal(cuentaCadenas(cadenas(a)).enteras, 1); a.versos[2].ten = 'igual'; assert.ok(!cadenas(a)[2].dejada);
});
