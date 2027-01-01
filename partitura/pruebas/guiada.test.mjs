import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ALTOS, BASE, GRUPOS_G, PREGUNTAS_G, ajena, carrilesDe, contestadas, crudo, dibujo, enHoja, flechasDe, leer, marcar, ordenadas, ordenar, reunir, tramos } from '../guiada.js';
import { NOMBRES, completar } from '../capas.js';
import { FUNCION } from '../funciones.js';
import { OPERACION } from '../operaciones.js';

const TEXTO = ['la lluvia cose la casa', 'puntada a puntada sin ruido', 'nadie pregunta por la silla sola', 'el hilo sigue'];
function poema() {
  const lineas = TEXTO.map((t, v) => ({ id: `l${v}`, act: 0, va: [t.split(' ').map((x, i) => ({ id: `w${v}${i}`, t: x }))] }));
  const doc = completar({ titulo: '', lengua: 'es', lineas }); return { doc, C: { versos: lineas.map((l) => ({ ws: l.va[0], estrofa: 0 })), ids: lineas.map((l) => l.id), lengua: 'es' } };
}
let n = 0; const nid = () => `n${++n}`, dicho = (doc, C, k) => crudo(doc, C, k).map((u) => `${u.s}:${u.ws.join(' ')}`);

test('doce preguntas en cuatro grupos de tres, cada una con su carril, su ley y de dónde sale', () => {
  assert.equal(PREGUNTAS_G.length, 12); for (const [g] of GRUPOS_G) assert.equal(PREGUNTAS_G.filter((q) => q.g === g).length, 3);
  for (const q of PREGUNTAS_G) { assert.ok(NOMBRES[q.p], q.k); for (const c of ['q', 'pide', 'ley', 'n', 'de']) assert.ok(q[c], `${q.k}.${c}`); if (q.en === 'ope') for (const o of Object.values(q.v)) assert.ok(OPERACION[o], o); if (q.en === 'fun') assert.ok(FUNCION[q.v]); }
  assert.deepEqual(carrilesDe(['mucho', 'falta', 'fuerte']), ['operaciones', 'energia']);
});

test('pasar el dedo une lo que se toca en el mismo verso, y repasar parte o borra', () => {
  const { C } = poema(); assert.deepEqual(tramos(C, ['w02', 'w00', 'w01', 'w10']), [['w00', 'w01', 'w02'], ['w10']]);
  assert.deepEqual(reunir(C, [['w00']], ['w01'], true), [{ ws: ['w00', 'w01'], de: [0] }]);
  assert.deepEqual(reunir(C, [['w00'], ['w02']], ['w01'], true), [{ ws: ['w00', 'w01', 'w02'], de: [0, 1] }]);
  assert.deepEqual(reunir(C, [['w04']], ['w10'], true).map((x) => x.ws), [['w04'], ['w10']]); // de un verso al otro, aparte
  assert.deepEqual(reunir(C, [], ['w04', 'w10'], true).map((x) => x.ws), [['w04', 'w10']]); // salvo que se haya deslizado de corrido
  assert.deepEqual(reunir(C, [['w00', 'w01', 'w02']], ['w01'], false), [{ ws: ['w00'], de: [0] }, { ws: ['w02'], de: [] }]);
});

test('intensidad: otra palabra del verso reemplaza a la anterior, y las tres más fuertes quedan en orden', () => {
  const { doc, C } = poema(); marcar(doc, C, 'fuerte', 'a', ['w01'], true, nid); marcar(doc, C, 'fuerte', 'a', ['w02'], true, nid); assert.deepEqual(doc.oigo, { w02: BASE });
  for (const w of ['w14', 'w24', 'w31']) marcar(doc, C, 'fuerte', 'a', [w], true, nid); for (const w of ['w24', 'w02', 'w31', 'w14']) ordenar(doc, C, w);
  assert.deepEqual(ordenadas(doc, C), ['w24', 'w02', 'w31']); assert.deepEqual([doc.oigo.w24, doc.oigo.w02, doc.oigo.w31, doc.oigo.w14], [...ALTOS, BASE]);
  ordenar(doc, C, 'w24'); assert.deepEqual(ordenadas(doc, C), ['w02', 'w31']); assert.equal(doc.oigo.w24, BASE);
  doc.oigo = { w00: 90, w02: 70 }; marcar(doc, C, 'fuerte', 'a', ['w02'], true, nid); assert.ok(doc.oigo.w00 < BASE && doc.oigo.w00 > 0); // lo que alguien había dibujado no se borra
  marcar(doc, C, 'fuerte', 'a', ['w02'], false, nid); assert.equal(doc.oigo.w02, undefined);
});

test('cada respuesta vive en su carril y se lee de ahí; repasar la borra', () => {
  for (const q of PREGUNTAS_G.filter((x) => x.k !== 'fuerte')) {
    const { doc, C } = poema(), s = marcar(doc, C, q.k, q.k === 'juntas' ? 'nuevo' : 'a', ['w24', 'w25'], true, nid); assert.equal(crudo(doc, C, q.k).length, 1, q.k); assert.deepEqual(contestadas(doc, C, null), [q.k]);
    if (q.lados) { marcar(doc, C, q.k, 'b', ['w30', 'w31'], true, nid); assert.deepEqual(crudo(doc, C, q.k).map((u) => u.s), ['a', 'b'], q.k); marcar(doc, C, q.k, 'b', ['w24'], true, nid); assert.ok(crudo(doc, C, q.k).every((u) => !(u.s === 'a' && u.ws.includes('w24'))), q.k); marcar(doc, C, q.k, 'b', C.versos.flatMap((f) => f.ws.map((w) => w.id)), false, nid); }
    marcar(doc, C, q.k, s, C.versos.flatMap((f) => f.ws.map((w) => w.id)), false, nid); assert.deepEqual(crudo(doc, C, q.k), [], q.k); assert.deepEqual([doc.lazos, doc.funs, doc.opes, doc.isos], [[], [], [], []], q.k); assert.deepEqual(doc.fori, {}, q.k);
  }
});

test('una marca crece, se achica y conserva lo que ya tenía puesto en los carriles', () => {
  const { doc, C } = poema(); doc.opes.push({ id: 'o', u: { w: ['w24'] }, k: 'omitir', g: 8 }); marcar(doc, C, 'falta', 'a', ['w25'], true, nid);
  assert.deepEqual(doc.opes, [{ id: 'o', u: { w: ['w24', 'w25'] }, k: 'omitir', g: 8 }]); marcar(doc, C, 'falta', 'a', ['w24'], false, nid); assert.deepEqual(doc.opes, [{ id: 'o', u: { w: ['w25'] }, k: 'omitir', g: 8 }]);
  const e = poema(); e.doc.lineas[2].fun = 'abre'; marcar(e.doc, e.C, 'giro', 'a', C.versos[2].ws.map((w) => w.id), true, nid); assert.deepEqual(dicho(e.doc, e.C, 'giro').length, 1); marcar(e.doc, e.C, 'giro', 'a', ['w20'], false, nid); assert.deepEqual(dicho(e.doc, e.C, 'giro'), ['a:w21 w22 w23 w24 w25']);
});

test('lo que prepara queda unido a lo que resuelve, y la flecha sigue a sus puntas', () => {
  const { doc, C } = poema(); marcar(doc, C, 'prepara', 'a', ['w24'], true, nid); assert.equal(doc.lazos.length, 0); assert.equal(doc.funs[0].f, 'prepara');
  marcar(doc, C, 'prepara', 'b', ['w31'], true, nid); assert.deepEqual(flechasDe(doc, C, 'prepara'), [[['w24'], ['w31']]]); const [r] = doc.lazos; assert.equal(r.tipo, 'prepara');
  marcar(doc, C, 'prepara', 'a', ['w25'], true, nid); assert.equal(doc.lazos[0], r); assert.deepEqual(flechasDe(doc, C, 'prepara'), [[['w24', 'w25'], ['w31']]]); assert.equal(doc.funs.filter((q) => q.f === 'prepara').length, 1);
  marcar(doc, C, 'prepara', 'a', ['w01'], true, nid); assert.equal(doc.lazos.length, 2); // otra cosa que prepara espera lo mismo
  marcar(doc, C, 'prepara', 'b', ['w31'], false, nid); assert.equal(doc.lazos.length, 0); assert.deepEqual(dicho(doc, C, 'prepara'), ['a:w01', 'a:w24 w25']);
});

test('lo que vuelve se une con la vez anterior, también si entra una en el medio o se saca', () => {
  const { doc, C } = poema(), va = () => flechasDe(doc, C, 'vuelve').map(([a, b]) => `${a}>${b}`).sort(); marcar(doc, C, 'vuelve', 'a', ['w10'], true, nid); assert.equal(doc.fori.w10, 'ad'); assert.deepEqual(dicho(doc, C, 'vuelve'), ['a:w10']);
  marcar(doc, C, 'vuelve', 'a', ['w31'], true, nid); assert.deepEqual(va(), ['w31>w10']); assert.deepEqual(doc.fori, { w31: 'at' });
  marcar(doc, C, 'vuelve', 'a', ['w12'], true, nid); assert.deepEqual(va(), ['w12>w10', 'w31>w10']);
  marcar(doc, C, 'vuelve', 'a', ['w10'], false, nid); assert.deepEqual(va(), ['w31>w12']); assert.deepEqual(doc.fori, { w31: 'at' });
});

test('un grupo nuevo lleva el nombre de su primera palabra con peso, y conserva el que alguien le ponga', () => {
  const { doc, C } = poema(), g = marcar(doc, C, 'juntas', 'nuevo', ['w31'], true, nid); assert.equal(doc.isos[0].nombre, 'hilo'); marcar(doc, C, 'juntas', g, ['w10'], true, nid); assert.equal(doc.isos[0].nombre, 'puntada');
  doc.isos[0].nombre = 'costura'; marcar(doc, C, 'juntas', g, ['w02'], true, nid); assert.equal(doc.isos[0].nombre, 'costura'); const h = marcar(doc, C, 'juntas', 'nuevo', ['w24'], true, nid); assert.notEqual(doc.isos[1].color, doc.isos[0].color);
  assert.equal(marcar(doc, C, 'juntas', h, ['w24'], false, nid), 'nuevo'); assert.equal(doc.isos.length, 1);
});

test('las marcas de la muestra no son respuestas: se van con la primera, salvo que alguien las haya cambiado', () => {
  const de = () => { const p = poema(); p.doc.opes = [{ id: 'x', u: { v: ['l0'] }, k: 'repetir' }, { id: 'y', u: { v: ['l2'] }, k: 'omitir' }]; p.doc.oigo = { w02: 60 }; return p; }, X = de();
  const a = de(); assert.ok(ajena(a.doc, a.C, 'falta', X)); assert.deepEqual(leer(a.doc, a.C, 'falta', X), []); assert.deepEqual(contestadas(a.doc, a.C, X), []); marcar(a.doc, a.C, 'falta', 'a', ['w24'], true, nid, X); assert.deepEqual(a.doc.opes.map((o) => o.k), ['omitir']); assert.deepEqual(contestadas(a.doc, a.C, X), ['falta']);
  const b = de(); b.doc.opes.push({ id: 'z', u: { v: ['l1'] }, k: 'saturar' }); marcar(b.doc, b.C, 'falta', 'a', ['w24'], true, nid, X); assert.deepEqual(b.doc.opes.map((o) => o.k), ['repetir', 'saturar', 'omitir']); // lo que alguien marcó se queda
  const c = de(); c.doc.opes[1].u = { v: ['l3'] }; assert.deepEqual(leer(c.doc, c.C, 'falta', X).length, 1);
  const d = de(); marcar(d.doc, d.C, 'falta', 'a', d.C.versos[2].ws.map((w) => w.id), true, nid, X); assert.deepEqual(contestadas(d.doc, d.C, X), ['falta']); // responder lo mismo que la muestra también es responder
});

test('cada pregunta tiene su dibujo, sin números rotos, y crece con cada respuesta', () => {
  const vistos = new Set(); for (const q of PREGUNTAS_G) {
    const { doc, C } = poema(), G = enHoja(C, 190, 200), e = { valor: (w) => doc.oigo[w], color: () => '#abc' }, va = () => dibujo(C, q.k, crudo(doc, C, q.k), G, flechasDe(doc, C, q.k), e); assert.equal(va(), '');
    const s = marcar(doc, C, q.k, q.k === 'juntas' ? 'nuevo' : 'a', ['w02'], true, nid), uno = va(); marcar(doc, C, q.k, q.lados ? 'b' : s, ['w24'], true, nid); const dos = va();
    assert.ok(uno && dos && uno !== dos, q.k); assert.doesNotMatch(uno + dos, /NaN|undefined|Infinity/, q.k); vistos.add(dos); for (const a of [34, 100, 300]) assert.doesNotMatch(dibujo(C, q.k, crudo(doc, C, q.k), enHoja(C, a, 60), flechasDe(doc, C, q.k), e), /NaN|undefined|"-\d+(\.\d+)?" height|height="-/, q.k);
  } assert.equal(vistos.size, 12);
});
