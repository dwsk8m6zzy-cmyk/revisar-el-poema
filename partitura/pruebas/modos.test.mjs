import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MODOS, TODAS, completar } from '../capas.js';
import { DE_OTRO, MODO, ORDEN_MODOS, preguntaDe } from '../modos.js';
import { entrada } from '../puente.js';

const pagina = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('cuatro maneras de abrir un poema, con los mismos nombres y el mismo orden en la barra y en el borrador', () => {
  assert.deepEqual(ORDEN_MODOS.map((m) => m.k), ['revisar', 'comentar', 'orientar', 'leer']);
  assert.deepEqual([...pagina.matchAll(/<option value="(\w+)">([^<]+)<\/option>/g)].map((m) => [m[1], m[2]]).filter(([k]) => MODOS.includes(k)), ORDEN_MODOS.map((m) => [m.k, m.n]));
  assert.deepEqual([...pagina.matchAll(/name="dModo" value="(\w+)"> ([^<]+)</g)].map((m) => [m[1], m[2]]), ORDEN_MODOS.map((m) => [m.k, m.n]));
  assert.equal(new Set(ORDEN_MODOS.map((m) => m.n.split(' ')[0])).size, 4); for (const m of ORDEN_MODOS) assert.ok(m.avisa); // cada una con su verbo
});

test('cada carril hace una pregunta distinta según para qué se abrió el poema', () => {
  const todas = new Set(); for (const p of TODAS) { const qs = MODOS.map((m) => preguntaDe(p, m)); for (const q of qs) { assert.match(q, /\?/, p); todas.add(q); } assert.equal(new Set(qs).size, 4, p); }
  assert.equal(todas.size, TODAS.length * 4); assert.deepEqual(Object.keys(DE_OTRO).filter((p) => !TODAS.includes(p) && !['perfil', 'hilo', 'cruces', 'fluidez'].includes(p)), []); assert.equal(preguntaDe('nada', 'comentar'), '');
});

test('lo guardado antes se abre igual, y un modo que no existe vuelve al propio', () => {
  const de = (modo) => completar({ lineas: [], modo }).modo; for (const m of MODOS) assert.equal(de(m), m); assert.equal(de(undefined), 'revisar'); assert.equal(de('"]x'), 'revisar'); assert.equal(MODO.leer.n, 'Analizo un texto de referencia');
});

test('el puente acepta los modos nuevos', () => {
  assert.equal(entrada('#texto=hola&modo=orientar').modo, 'orientar'); assert.equal(entrada('#texto=hola&modo=comentar').modo, 'comentar'); assert.equal('modo' in entrada('#texto=hola&modo=leer'), false); assert.equal('modo' in entrada('#texto=hola&modo=x'), false);
});
