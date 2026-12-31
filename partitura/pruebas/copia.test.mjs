import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hacerCopia, leerCopia, sumarCopia } from '../copia.js';
import { palabras } from '../motor.js';
import { completar } from '../capas.js';
import { guardarAvance, huella } from '../avances.js';

let n = 0; const nuevo = () => `n${n++}`;
const poema = (pid, t) => completar({ pid, titulo: 'La "casa" & el <río>', lineas: [{ id: 'l1', va: [palabras(t)], act: 0 }, { id: 'c', corte: true }], lengua: 'es' });
test('ida y vuelta: el poema, sus marcas y sus avances', () => {
  const d = poema('p1', 'La lluvia cose'), w = d.lineas[0].va[0][1].id, libro = {}; d.pla[w] = 'p'; guardarAvance(libro, d, 1);
  const c = leerCopia(hacerCopia([d], libro, 5)), cu = [], L = {}, r = sumarCopia(cu, L, c, nuevo, (t) => t); assert.equal(r.sumados.length, 1); assert.equal(huella(cu[0].doc), huella(d)); assert.equal(L.p1.lista.length, 1); assert.equal(cu[0].doc.titulo, 'La "casa" & el <río>');
  const otra = sumarCopia(cu, L, c, nuevo, (t) => t); assert.deepEqual([otra.iguales, otra.sumados.length, cu.length], [1, 0, 1]);
});
test('un poema que cambió no reemplaza al que está', () => {
  const a = poema('p1', 'La lluvia cose'), b = poema('p1', 'La lluvia canta'), cu = [{ id: 'x', doc: a }], L = {}; const antes = huella(a);
  const r = sumarCopia(cu, L, leerCopia(hacerCopia([b], {}, 1)), nuevo, (t) => `${t} (copia)`); assert.equal(r.distintos, 1); assert.equal(huella(cu[0].doc), antes); assert.match(cu[1].doc.titulo, /\(copia\)$/); assert.notEqual(cu[1].doc.pid, 'p1');
});
test('lo que no es una copia se rechaza; lo ajeno se limpia', () => {
  for (const t of ['', '{}', '[]', 'null', '{"partitura":1}', '{"partitura":1,"poemas":[{"lineas":[]}]}', '{"partitura":1,"poemas":[{"lineas":[{"id":"a","va":[[]],"act":3}]}]}']) assert.equal(leerCopia(t), null);
  const d = poema('p1', 'La lluvia'); d.isos = [{ id: 'x" onclick="alert(1)', nombre: '<b>', color: 'red"><img src=x>', valor: 1 }]; d.pla['w"<'] = 'p'; const tx = hacerCopia([d], {}, 1).replace('"pla":{', '"pla":{"__proto__":{"a":1},');
  const q = leerCopia(tx).poemas[0]; assert.doesNotMatch(q.isos[0].id + q.isos[0].color, /["<>]/); assert.equal(q.isos[0].nombre, '<b>'); assert.deepEqual(Object.keys(q.pla), []); assert.equal({}.a, undefined);
});
const leida = (i, w, x = {}) => ({ id: i, fecha: 5, capa: 'tension', av: 'Original', marcas: [{ w, d: 1, g: 2 }], versos: [{ id: 'l1', sang: 0, sil: 5, pal: [1, 2], ws: [{ id: w, x: '«La', t: 'La', s: '' }] }], voz: true, dur: 3, ...x });
test('las lecturas y las grabaciones van en la copia y vuelven a su poema', () => {
  const d = poema('p1', 'La lluvia cose'), w = d.lineas[0].va[0][0].id, voces = { a1: { tipo: 'audio/wav', b: 'UklGRg==', env: [0, 0.5], hz: [null, 120] } }, tx = hacerCopia([d], {}, 1, { p1: [leida('a1', w)], otro: [leida('b', w)] }, voces), c = leerCopia(tx);
  assert.deepEqual(Object.keys(c.lecturas), ['p1']); assert.deepEqual(c.voces.a1, voces.a1); assert.equal(c.lecturas.p1[0].versos[0].ws[0].x, '«La');
  const cu = [], L = {}, r = sumarCopia(cu, {}, c, nuevo, (t) => t, L); assert.equal(r.lecturas, 1); assert.deepEqual(r.voces, [['a1', 'a1']]); assert.equal(L[cu[0].doc.pid][0].id, 'a1');
  const otra = sumarCopia(cu, {}, c, nuevo, (t) => t, L); assert.equal(otra.lecturas, 0); assert.equal(L.p1.length, 1); assert.deepEqual(otra.voces, [['a1', 'a1']]); // si acá faltaba la voz, vuelve
  const cambio = poema('p1', 'La lluvia canta'), cu2 = [{ id: 'x', doc: cambio }], L2 = { p1: [leida('a1', w)] }, q = sumarCopia(cu2, {}, c, nuevo, (t) => t, L2), pid = cu2[1].doc.pid; assert.equal(L2.p1.length, 1); assert.notEqual(L2[pid][0].id, 'a1'); assert.deepEqual(q.voces, [['a1', L2[pid][0].id]]);
});
test('una lectura o una grabación mal hecha queda afuera; el poema entra igual', () => {
  const d = poema('p1', 'La lluvia'), w = d.lineas[0].va[0][0].id, malas = [leida('a', w, { capa: 'x' }), leida('b', w, { dur: '3" onerror="' }), leida('c', w, { versos: [{ id: 'l', ws: [] }] }), leida('e', w, { marcas: [{ w, d: '<b>' }] }), null];
  const c = leerCopia(hacerCopia([d], {}, 1, { p1: malas }, { a: { tipo: 'text/html', b: 'x' }, b: { tipo: 'audio/wav', b: 3 }, c: { tipo: 'audio/mp4; codecs=mp4a.40.2', b: 'x', env: ['<'], hz: null } }));
  assert.equal(c.poemas.length, 1); assert.deepEqual(c.lecturas.p1, []); assert.deepEqual(Object.keys(c.voces), ['c']); assert.equal(c.voces.c.env, null);
});
