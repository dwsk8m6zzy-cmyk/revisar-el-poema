import { test } from 'node:test';
import assert from 'node:assert/strict';
import { entrada, haciaRevisar, reconocer, comun, MAXIMO } from '../puente.js';

const A = 'La lluvia cose la casa,\n  puntada & puntada = 100%\n\n¿Quién + quién? «nadie»';
test('lo que sale para Revisar vuelve entero', () => { const u = haciaRevisar({ texto: A, titulo: 'Agua & hilo', autor: 'Ana #1', leer: true }); assert.ok(u.startsWith('https://laboratoriodelpoeta.com/revisar/#nuevo=')); assert.deepEqual(entrada(new URL(u).hash), { texto: A, titulo: 'Agua & hilo', autor: 'Ana #1', leer: true }); });
test('sin poema, o mal escrito, no entra nada', () => { for (const h of ['', '#', '#mapa', '#titulo=x', '#texto=', '#texto=%20%0A', '#texto=%E0%A4%A']) assert.equal(entrada(h), null, h); });
test('un texto muy largo se corta al entrar y no sale', () => { assert.equal(entrada(`#texto=${'a '.repeat(MAXIMO)}`).texto.length, MAXIMO); assert.equal(haciaRevisar({ texto: 'a'.repeat(MAXIMO + 1) }), null); });
test('reconoce el mismo poema, otra versión y uno distinto', () => {
  const hay = [{ texto: 'Un perro ladra', titulo: '', autor: '' }, { texto: 'La lluvia cose la casa\n\nde noche y sin ruido', titulo: 'Costura', autor: 'Ana' }];
  assert.deepEqual(reconocer({ texto: 'La  lluvia cose la casa \n\n\nde noche y sin ruido\n', titulo: 'x', autor: '' }, hay), { i: 1, igual: true });
  assert.deepEqual(reconocer({ texto: 'La lluvia cose la casa\nsin ruido, a oscuras', titulo: 'costura', autor: 'Ana' }, hay), { i: 1, igual: false });
  assert.deepEqual(reconocer({ texto: 'La lluvia cose la casa de noche\ny sin ruido', titulo: '', autor: '' }, hay), { i: 1, igual: false });
  assert.equal(reconocer({ texto: 'La lluvia cae sobre el mar', titulo: 'Otro', autor: 'Ana' }, hay), null); assert.equal(reconocer({ texto: 'La lluvia cose la casa\nde noche', titulo: 'Costura', autor: 'Luis' }, hay), null);
  assert.equal(comun('', ''), 0);
});
