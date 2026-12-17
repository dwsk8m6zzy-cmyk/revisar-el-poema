import test from 'node:test';
import assert from 'node:assert/strict';
import { CONCEPTOS, listaConceptos, moverConcepto, quitarConcepto, agregarAlMenu, conceptoPorNombre } from '../../js/conceptos.js';

const kit = Object.keys(CONCEPTOS);

test('sin orden: todo el Kit, lo más usado primero, y los propios', () => {
  const l = listaConceptos({ uso: { imagen: 3, contraste: 1 }, propios: ['ritmo'] });
  assert.deepEqual(l.slice(0, 2), ['imagen', 'contraste']);
  assert.equal(l.length, kit.length + 1);
  assert.ok(l.includes('ritmo'));
});

test('el orden de la persona manda; lo que no acomodó va después', () => {
  const l = listaConceptos({ orden: ['ritmo', 'foricidad'], propios: ['ritmo'], uso: { imagen: 9 } });
  assert.deepEqual(l.slice(0, 3), ['ritmo', 'foricidad', 'imagen']);
});

test('mover arriba y abajo', () => {
  const l = ['a', 'b', 'c', 'd'];
  assert.deepEqual(moverConcepto(l, 'd', 0), ['d', 'a', 'b', 'c']);
  assert.deepEqual(moverConcepto(l, 'a', 2), ['b', 'c', 'a', 'd']);
  assert.deepEqual(moverConcepto(l, 'x', 0), l);
});

test('quitar: el del Kit se oculta, el propio se borra', () => {
  let m = { orden: ['anafora', 'ritmo'], propios: ['ritmo'] };
  m = quitarConcepto(m, 'anafora');
  assert.ok(!listaConceptos(m).includes('anafora'));
  m = quitarConcepto(m, 'ritmo');
  assert.deepEqual(m.propios, []);
  assert.ok(!listaConceptos(m).includes('ritmo'));
});

test('escribir uno: nuevo propio arriba; uno del Kit quitado vuelve', () => {
  let { m, id } = agregarAlMenu({}, '  Tono  menor ');
  assert.equal(id, 'Tono menor');
  assert.equal(listaConceptos(m)[0], 'Tono menor');
  m = quitarConcepto(m, 'sinestesia');
  ({ m, id } = agregarAlMenu(m, 'Sinestésia'.replace('é', 'e')));
  assert.equal(id, 'sinestesia');
  assert.equal(listaConceptos(m)[0], 'sinestesia');
  assert.equal(conceptoPorNombre('ANÁFORA'), 'anafora');
  assert.equal(agregarAlMenu(m, '   ').id, null);
});
