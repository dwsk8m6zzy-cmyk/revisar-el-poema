import test from 'node:test';
import assert from 'node:assert/strict';
import { GRAMATICA, claseProbable, ofrece, sugiere, valorDe } from '../gramatica.js';
import { POR_PALABRA, completar } from '../capas.js';
import { analisis } from '../informe.js';

const ws = (t) => t.split(' ').map((q) => { const [, pre, w, post] = q.match(/^([¿¡(]*)(.*?)([.,;:?!…)]*)$/); return { t: w, pre, post }; });

test('ninguna clave se repite y cada valor dice qué es', () => {
  for (const [p, fs] of Object.entries(GRAMATICA)) { const xs = fs.flatMap((f) => f.xs), ks = xs.map((x) => x.k); assert.equal(new Set(ks).size, ks.length, p); for (const x of xs) assert.ok(x.n && x.a && x.d && x.a.length <= 16, `${p} ${x.k}`); }
});
test('las cinco capas entran en el catálogo y en el poema', () => {
  const d = completar({ lineas: [] }); for (const p of Object.keys(GRAMATICA)) { assert.equal(POR_PALABRA[p].v.length, GRAMATICA[p].flatMap((f) => f.xs).length); assert.deepEqual(d[POR_PALABRA[p].campo], {}); }
});
test('se ofrece lo que existe en la lengua del poema y en el tamaño de la parte', () => {
  const ks = (p, l, s) => ofrece(p, l, s).flatMap((f) => f.xs.map((x) => x.k));
  assert.ok(ks('diatesis', 'es').includes('p.ref') && !ks('diatesis', 'es').includes('p.get')); assert.ok(ks('diatesis', 'en').includes('p.get') && !ks('diatesis', 'en').includes('p.ref'));
  assert.ok(ks('clase', 'es', true).includes('c.adv') && !ks('clase', 'es', true).includes('g.n')); assert.ok(ks('clase', 'es', false).includes('o.rel') && !ks('clase', 'es', false).includes('c.adv'));
});
test('la clase se propone sin adivinar: lo dudoso trae dos', () => {
  assert.deepEqual(claseProbable('el'), ['d.def']); assert.deepEqual(claseProbable('La'), ['d.def', 'p.per']); assert.deepEqual(claseProbable('pero'), ['c.adv']); assert.deepEqual(claseProbable('lentamente'), ['r.mod']); assert.deepEqual(claseProbable('lluvia'), []);
  assert.deepEqual(claseProbable('the', 'en'), ['d.def']); assert.deepEqual(claseProbable('only', 'en'), ['r.foc']); assert.deepEqual(claseProbable('lonely', 'en'), []);
});
test('todo lo que se propone existe en el catálogo', () => {
  for (const l of ['es', 'en']) for (const f of ['¿Quién vino?', '¿Vino alguien?', '¡Qué noche!', 'Ojalá llueva.', 'Quizás llueva.', 'fue escrita ayer', 'there is a chair', 'se venden casas', 'de noche,', 'solo la lluvia', 'la casa'])
    for (const p of Object.keys(GRAMATICA)) for (const sig of [{}, { abre: true }, { cierra: true }]) for (const k of sugiere(p, ws(f), l, sig)) assert.ok(valorDe(p, k), `${p} ${k}`);
  for (const l of ['es', 'en']) for (const w of 'todo la que se qué cuándo cuánto como it her that there as to up have what where'.split(' ')) for (const k of claseProbable(w, l)) assert.ok(valorDe('clase', k), k);
});
test('modalidad, voz y foco, según signos y orden', () => {
  assert.equal(sugiere('oracional', ws('¿Quién vino?'))[0], 'i.par'); assert.equal(sugiere('oracional', ws('¿Vino alguien?'))[0], 'i.tot'); assert.equal(sugiere('oracional', ws('Ojalá llueva.'))[0], 'd'); assert.equal(sugiere('oracional', ws('Nadie pregunta.'))[0], 'e.neg');
  assert.equal(sugiere('diatesis', ws('la carta fue escrita'))[0], 'p.per'); assert.equal(sugiere('diatesis', ws('la lluvia cose la casa'))[0], 'a'); assert.equal(sugiere('foco', ws('De noche,'), 'es', { abre: true })[0], 't.mar');
});
test('el análisis: la clase arriba, las llaves de menor a mayor, nada fuera de la hoja', () => {
  const pal = 'la lluvia cose despacio la casa vieja que nadie mira desde el invierno en que nos fuimos todos'.split(' ').map((t, i) => ({ t, verso: i === 7, clase: i < 2 ? 's. cont.' : '' }));
  const d = { carril: 'Análisis', dice: 'algo', titulo: 'Poema', autor: '', oraciones: [{ dice: 'Enunciativa', pal, partes: [{ a: 0, b: 1, n: 'Sujeto', s: 'Suj.', c: '#111111' }, { a: 2, b: 16, n: 'Predicado', s: 'Pred.', c: '#222222' }, { a: 4, b: 16, n: 'Complemento directo', s: 'CD', c: '#333333' }] }, { dice: '', pal: [{ t: 'llueve' }], partes: [] }], siglas: [['CD', 'complemento directo']] };
  const hs = analisis(d, (t, f, q) => t.length * q * 0.5), ops = hs.flatMap((h) => h.ops), ts = ops.filter((o) => o.k === 't'), y = (s) => ts.find((o) => o.t === s).y;
  assert.ok(y('s. cont.') < y('lluvia') && y('lluvia') < y('Sujeto') && y('Complemento directo') < y('Predicado'));
  for (const o of ops) if (o.k === 'l') for (const [x] of o.ps) assert.ok(x >= 39 && x <= hs[0].w - 39, `${x}`);
});
