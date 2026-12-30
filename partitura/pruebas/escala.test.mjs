import test from 'node:test';
import assert from 'node:assert/strict';
import { celdas, decir, enRecta, ESCALONES, gradoDe, gradoPuesto, lugarDe, MODOS, paso, POLOS, ponerGrado, escalera, peldaño, subirA } from '../escala.js';
import { completar, POR_PALABRA } from '../capas.js';

test('los cuatro pasos cubren de 0 a 10 y conservan el orden', () => {
  assert.deepEqual(celdas('diez').map(paso), [0, 1, 1, 1, 2, 2, 2, 3, 3, 3, 3]);
  for (const [m] of MODOS) celdas(m).forEach((g, i) => assert.equal(lugarDe(g, m), i));
  assert.deepEqual([0, 3, 5, 10].map((g) => decir(g, 'palabras')), ['neutro', 'bajo', 'medio', 'alto']); assert.equal(decir(9, 'tres'), '3');
});
test('escalones: el grado y el nombre no se contradicen', () => {
  const d = completar({ sor: { a: 'i' } });
  assert.equal(gradoPuesto(d, 'sor', 'a'), 8); ponerGrado(d, 'sor', 'a', 10); assert.equal(gradoPuesto(d, 'sor', 'a'), 10);
  ponerGrado(d, 'sor', 'a', 2); assert.equal(d.sor.a, 'e');
  d.sor.a = 'a'; assert.equal(gradoPuesto(d, 'sor', 'a'), 5); // cambió el nombre: el grado viejo no vale
});
test('polos: se tocan en el cero, y sin marcar no es neutro', () => {
  const d = completar({ val: { a: '-', b: '+' } });
  assert.equal(gradoPuesto(d, 'val', 'a'), null); assert.equal(enRecta(d, 'val', 'a'), -5);
  ponerGrado(d, 'val', 'a', 9); assert.equal(enRecta(d, 'val', 'a'), -9);
  ponerGrado(d, 'val', 'b', 0); assert.equal(d.val.b, '0'); assert.equal(gradoDe(d, 'val', 'b'), 0); assert.equal(gradoDe(d, 'val', 'c'), null);
  assert.equal(ponerGrado(d, 'val', 'c', 7), false);
});
test('escalones y polos usan valores del catálogo; una fuerza vieja pasa a la escala', () => {
  const v = Object.fromEntries(Object.values(POR_PALABRA).map((q) => [q.campo, q.v.map((x) => x[0])]));
  for (const [c, ks] of Object.entries({ ...ESCALONES, ...POLOS })) assert.ok(ks.every((k) => v[c].includes(k)), c);
  for (const c in POLOS) assert.ok(v[c].includes('0'), c);
  assert.deepEqual(completar({ isos: [{ fuerza: 3 }] }).isos, [{ g: 8 }]);
});

test('la escalera: un valor sube, baja y vuelve a quedar sin marcar', () => {
  const d = completar({ val: { b: '-' }, rec: { m: 'met' }, fori: { x: 'ex' } }), en = (c, w, m) => escalera(c, m)[peldaño(d, c, w, m)];
  assert.deepEqual(escalera('imp', 'palabras'), [null, 0, 2, 5, 8]); assert.deepEqual(escalera('pla', 'palabras'), [null, 'f', 'm', 'p']); assert.equal(escalera('pla', 'diez').length, 12); assert.deepEqual(escalera('val', 'tres'), [-8, -5, -2, 0, 2, 5, 8]);
  assert.equal(en('imp', 'a', 'diez'), null); assert.equal(en('val', 'a', 'palabras'), 0); assert.equal(en('val', 'b', 'palabras'), -5); assert.equal(en('fori', 'x', 'palabras'), 0);
  for (const m of ['palabras', 'tres', 'diez']) for (const c of ['imp', 'busco', 'oigo', 'pla', 'sor', 'val', 'esc', 'den', 'fig', 'ind']) for (const r of escalera(c, m)) { subirA(d, c, 'z', r); assert.equal(en(c, 'z', m), r, `${c} ${m} ${r}`); }
  subirA(d, 'pla', 'z', null); assert.equal(d.pla.z, undefined);
  subirA(d, 'rec', 'm', 8); assert.equal(d.rec.m, 'met'); assert.equal(en('rec', 'm', 'palabras'), 8); subirA(d, 'rec', 'm', null); assert.equal(d.rec.m, 'met');
});
