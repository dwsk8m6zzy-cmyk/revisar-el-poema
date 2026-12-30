import { test } from 'node:test';
import assert from 'node:assert/strict';
import { palabras, texto } from '../motor.js';
import { renglon, moverTramos, meterTramos, quitarTramos, escribir, partir, unir, deTexto, comoTexto, aLineas, deLineas, limpiar } from '../renglones.js';

const poema = (t) => t.split('\n').map((x) => (x ? renglon(palabras(x)) : { id: 'c', corte: true })), T = comoTexto;
const P = 'uno dos tres\ncuatro cinco\n\nseis siete';

test('una palabra o un tramo cambian de lugar con su identidad', () => {
  const r = poema(P), id = r[0].ws[1].id;
  const a = meterTramos(r, { 0: [1, 1] }, { k: 1, j: 1 }); assert.equal(T(a), 'uno tres\ncuatro dos cinco\n\nseis siete'); assert.equal(a[1].ws[1].id, id);
  assert.equal(T(meterTramos(r, { 0: [0, 1] }, { k: 0, j: 3 })), 'tres uno dos\ncuatro cinco\n\nseis siete');
  assert.equal(T(meterTramos(r, { 0: [2, 2] }, { k: 0, j: 0 })), 'tres uno dos\ncuatro cinco\n\nseis siete');
  assert.equal(T(meterTramos(r, { 1: [0, 1] }, { k: 3, j: 2 })), 'uno dos tres\n\nseis siete cuatro cinco');
  assert.equal(T(moverTramos(r, { 0: [0, 0] }, 4)), 'dos tres\ncuatro cinco\n\nseis siete\nuno');
  assert.equal(meterTramos(r, { 0: [1, 1] }, { k: 0, j: 2 }), r);
});
test('un verso cambia de orden', () => {
  const r = poema(P); assert.equal(T(moverTramos(r, { 0: [0, 9] }, 2)), 'cuatro cinco\nuno dos tres\n\nseis siete'); assert.equal(T(moverTramos(r, { 3: [0, 9] }, 0)), 'seis siete\nuno dos tres\ncuatro cinco\n'); assert.equal(moverTramos(r, { 1: [0, 9] }, 2), r);
});
test('una selección de varios versos se mueve y se quita junta', () => {
  const r = poema(P), id = r[0].id; assert.equal(T(quitarTramos(r, { 0: [1, 2], 1: [0, 1], 2: [0, -1] })), 'uno\nseis siete'); assert.deepEqual(quitarTramos(r, { 0: [0, 2], 1: [0, 1], 2: [0, -1], 3: [0, 1] }), []);
  const m = moverTramos(r, { 0: [0, 2], 1: [0, 1] }, 4); assert.equal(T(m), '\nseis siete\nuno dos tres\ncuatro cinco'); assert.equal(m[2].id, id);
  assert.equal(T(moverTramos(r, { 0: [2, 2], 3: [0, 0] }, 1)), 'uno dos\ntres\nseis\ncuatro cinco\n\nsiete'); assert.equal(moverTramos(r, { 0: [0, 2], 1: [0, 1] }, 0), r); assert.equal(moverTramos(r, { 0: [0, 2], 1: [0, 1] }, 2), r);
});
test('escribir, partir y unir', () => {
  const r = poema('puntada a puntada, sin ruido'), ids = r[0].ws.map((w) => w.id);
  const p = partir(r, 0, 'puntada a puntada, sin ruido', 10); assert.equal(T(p), 'puntada a\npuntada, sin ruido'); assert.deepEqual(p.flatMap((x) => x.ws.map((w) => w.id)), ids);
  assert.equal(T(unir(p, 1)), 'puntada a puntada, sin ruido'); assert.equal(T(unir(poema(P), 3)), 'uno dos tres\ncuatro cinco\nseis siete');
  const e = escribir(r, 0, '  puntada tras puntada, sin ruido'); assert.equal(e[0].sang, 2); assert.equal(e[0].ws[2].id, ids[2]);
  assert.equal(T(partir(r, 0, 'puntada', 0)), '\npuntada');
});
test('del texto corrido se reconoce el verso que cambió poco', () => {
  const r = poema(P), n = deTexto('cuatro cinco\nuno dos otra\n\n\nnuevo del todo', r);
  assert.equal(n[0].id, r[1].id); assert.equal(n[1].id, r[0].id); assert.equal(n[1].ws[0].id, r[0].ws[0].id); assert.equal(n.length, 4); assert.ok(!r.some((x) => x.id === n[3].id));
});
test('al volver al documento el original se guarda y lo que solo se movió queda igual', () => {
  const ls = ['uno dos', 'tres'].map((t, i) => ({ id: 'l' + i, va: [palabras(t)], act: 0, fun: 'abre' })), nueva = (ws) => ({ id: 'n', va: [ws], act: 0 });
  const q = aLineas(moverTramos(moverTramos(deLineas(ls), { 1: [0, 9] }, 0), { 1: [0, 0] }, 2), ls, nueva);
  assert.deepEqual(q.map((l) => texto(l.va[l.act])), ['tres', 'dos', 'uno']); assert.equal(q[0].act, 0); assert.equal(texto(q[1].va[0]), 'uno dos'); assert.equal(q[1].fun, 'abre');
  assert.deepEqual(limpiar([renglon(), renglon(palabras('a')), renglon(), renglon()]).length, 1);
});

test('partes de varios versos entran entre dos palabras, en su orden', () => {
  const r = poema(P), id = r[3].id, m = meterTramos(r, { 0: [2, 2], 1: [0, 0] }, { k: 3, j: 1 });
  assert.equal(T(m), 'uno dos\ncinco\n\nseis tres cuatro siete'); assert.equal(m[3].id, id); assert.equal(m[3].ws[1], r[0].ws[2]);
  assert.equal(T(meterTramos(r, { 0: [1, 2], 1: [0, 0] }, { k: 0, j: 2 })), 'uno dos tres cuatro\ncinco\n\nseis siete'); // sobre lo mismo elegido: se juntan ahí
  assert.equal(T(meterTramos(r, { 0: [0, 2], 1: [0, 1] }, { k: 3, j: 2 })), '\nseis siete uno dos tres cuatro cinco'); // versos enteros
  assert.equal(T(meterTramos(r, { 0: [0, 2], 1: [0, 1] }, { k: 1, j: 0 })), 'uno dos tres cuatro cinco\n\nseis siete');
  assert.equal(meterTramos(r, { 0: [0, 1] }, { k: 0, j: 1 }), r); assert.equal(meterTramos(r, { 2: [0, -1] }, { k: 0, j: 1 }), r);
});
