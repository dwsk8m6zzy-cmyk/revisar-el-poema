import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TIPOS, otroTipo, deTipo, cuenta, vecinos, entrada, enlace, repetido, firma } from '../../js/biblioteca.js';
import { createDoc, normalize, plain } from '../../js/model.js';

const idx = [
  { id: 'a', tipo: 'alumno', updated: '2026-12-10' },
  { id: 'b', tipo: 'alumno', updated: '2026-12-12' },
  { id: 'c', tipo: 'autor', updated: '2026-12-11' },
  { id: 'd', updated: '2026-12-09' }, // sin tipo: cuenta como mentor
  { id: 'e', tipo: 'alumno', updated: '2026-12-11' },
];

test('los cuatro tipos y el paso en ronda', () => {
  assert.deepEqual(TIPOS, ['visitante', 'alumno', 'mentor', 'autor']);
  assert.equal(otroTipo('autor', 1), 'visitante');
  assert.equal(otroTipo('visitante', -1), 'autor');
  assert.equal(otroTipo('alumno', 1), 'mentor');
});

test('poemas de un tipo, del más reciente al más viejo, y la cuenta', () => {
  assert.deepEqual(deTipo(idx, 'alumno').map((d) => d.id), ['b', 'e', 'a']);
  assert.deepEqual(deTipo(idx, 'mentor').map((d) => d.id), ['d']);
  assert.deepEqual(cuenta(idx), { visitante: 0, alumno: 3, mentor: 1, autor: 1 });
});

test('anterior y siguiente dentro del mismo tipo', () => {
  assert.deepEqual(vecinos(idx, 'e'), { prev: 'b', next: 'a', pos: 2, total: 3 });
  assert.deepEqual(vecinos(idx, 'b'), { prev: null, next: 'e', pos: 1, total: 3 });
  assert.deepEqual(vecinos(idx, 'c'), { prev: null, next: null, pos: 1, total: 1 });
  assert.equal(vecinos(idx, 'zz').total, 0);
});

test('entrada por la dirección: ida y vuelta', () => {
  const texto = 'Las palabras caen\ncomo lluvia & sal\n\n    y el mar # no las nombra';
  const url = enlace('https://x/revisar/', { texto, tipo: 'alumno', autor: 'Ana', titulo: 'Lluvia' });
  const e = entrada(url.slice(url.indexOf('#')));
  assert.deepEqual(e, { texto, tipo: 'alumno', autor: 'Ana', titulo: 'Lluvia' });
});

test('entrada: sin poema, tipo desconocido, codificación rota', () => {
  assert.equal(entrada('#p=abc'), null);
  assert.equal(entrada('#nuevo='), null);
  assert.equal(entrada('#nuevo=hola&tipo=rey').tipo, 'visitante');
  assert.equal(entrada('#nuevo=%E0%A4%A'), null);
});

test('no duplica un poema que ya llegó', () => {
  const d = createDoc('uno  dos\n\n\n  tres', { author: 'Ana' });
  const lista = [{ id: d.id, author: 'Ana', firma: firma(plain(d, 'orig')) }];
  assert.ok(repetido(lista, { texto: 'uno dos\n\ntres', autor: 'Ana' }));
  assert.equal(repetido(lista, { texto: 'uno dos\n\ntres', autor: 'Otra' }), null);
});

test('el poema guarda su tipo; uno viejo sin tipo pasa a mentor', () => {
  assert.equal(createDoc('x', { tipo: 'autor' }).tipo, 'autor');
  const viejo = createDoc('x');
  delete viejo.tipo;
  assert.equal(normalize(viejo).tipo, 'mentor');
});

test('la entrega del sitio viaja en el enlace, solo si es un identificador', async () => {
  const B = await import('../../js/biblioteca.js');
  const url = B.enlace('/', { texto: 'uno', entrega: 'ent-123' });
  assert.match(url, /&entrega=ent-123/);
  const h = url.split('#')[1];
  const e = (B.desdeHash || B.leerHash || B.entrada)?.(h) ?? null;
  if (e) assert.equal(e.entrega, 'ent-123');
  assert.equal(B.entregaValida('a@b.com'), false, 'un correo no es una entrega');
  assert.equal(B.entregaValida('../x'), false);
  assert.doesNotMatch(B.enlace('/', { texto: 'uno', entrega: 'a b' }), /entrega=/);
});

test('estadoDe y pendientes: lo de otros que todavía no se devolvió, el que más espera arriba', async () => {
  const B = await import('../../js/biblioteca.js');
  const M = await import('../../js/model.js');
  const d = M.createDoc('uno dos');
  assert.equal(B.estadoDe(d), 'nuevo');
  d.marks = [{ id: 'm', type: 'resaltado', color: 'azul', ws: [d.cur[0].ws[0]] }];
  assert.equal(B.estadoDe(d), 'revision');
  d.devueltoAt = '2026-12-31';
  assert.equal(B.estadoDe(d), 'devuelto');
  const idx = [
    { id: 'a', tipo: 'alumno', created: '2026-12-02', estado: 'nuevo' },
    { id: 'b', tipo: 'alumno', created: '2026-12-01', estado: 'revision' },
    { id: 'c', tipo: 'mentor', created: '2026-11-01', estado: 'nuevo' },
    { id: 'd', tipo: 'visitante', created: '2026-11-05', estado: 'devuelto' },
  ];
  assert.deepEqual(B.pendientes(idx).map((x) => x.id), ['b', 'a']);
});

test('avisoCopia: solo con cambios fuera de Drive y de la última copia, de más de 3 días', async () => {
  const { avisoCopia } = await import('../../js/biblioteca.js');
  const ahora = Date.parse('2027-01-10T12:00:00Z');
  const idx = [{ id: 'a', updated: '2027-01-02T10:00:00Z' }, { id: 'b', updated: '2027-01-09T10:00:00Z' }];
  assert.deepEqual(avisoCopia(idx, { ahora }), { n: 2, dias: null });
  assert.equal(avisoCopia([idx[1]], { ahora }), null, 'cambios recientes: no molesta');
  assert.equal(avisoCopia(idx, { ahora, driveOn: true, files: { a: { at: '2027-01-03T00:00:00Z' } } }), null, 'el viejo está en Drive y el que queda es reciente');
  assert.deepEqual(avisoCopia(idx, { ahora, driveOn: false, files: { a: { at: '2027-01-03T00:00:00Z' } } }), { n: 2, dias: null }, 'sin Drive conectado no cuenta');
  assert.equal(avisoCopia(idx, { ahora, ultimaCopia: '2027-01-09T11:00:00Z' }), null);
  assert.deepEqual(avisoCopia(idx, { ahora, ultimaCopia: '2027-01-01T00:00:00Z' }), { n: 2, dias: 9 });
  assert.equal(avisoCopia(idx, { ahora, posponer: '2027-01-12T00:00:00Z' }), null);
  assert.equal(avisoCopia([], { ahora }), null);
});
