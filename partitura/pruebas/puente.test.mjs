import { test } from 'node:test';
import assert from 'node:assert/strict';
import { alGrupo, entrada, haciaRevisar, reconocer, comun, MAXIMO, volverSeguro, haciaConvivio, notasDeVuelta } from '../puente.js';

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

test('El Convivio: llega con su vuelta y vuelve a la misma Hoja', () => {
  const e = entrada(`#poema=${encodeURIComponent(A)}&volver=${encodeURIComponent('/convivio/h/a1')}&titulo=T&autor=Ana`); assert.equal(e.texto, A); assert.equal(e.volver, '/convivio/h/a1');
  const u = haciaConvivio(e.volver, A, [{ verso: 1, palabra: 'lluvia', tipo: 'nota', nota: 'a & b' }]); assert.ok(u.startsWith('/convivio/h/a1#')); const q = new URLSearchParams(u.split('#')[1]); assert.equal(q.get('version'), A); assert.equal(JSON.parse(q.get('marcas'))[0].nota, 'a & b');
  assert.ok(haciaRevisar(e).includes('#poema=') && haciaRevisar(e).includes('&volver=%2Fconvivio%2Fh%2Fa1'));
});
test('la vuelta solo va al Convivio del mismo sitio', () => { for (const v of ['', '/', '/otro', '//x.com/convivio', 'https://x.com/convivio', '/convivio/../otro', '/convivio/%2e%2e/otro', '/convivio//x.com', '/conviviox', '/convivio\\x', '/convivio/%5Cx', '/convivio/%', 'javascript:1']) { assert.equal(volverSeguro(v), '', v); assert.equal(haciaConvivio(v, 'x', []), ''); } });
test('vuelven las notas propias y sin resolver, en el verso como llegó', () => {
  const vs = [{ l: 'nuevo', ws: [{ id: 'n', t: 'Llueve' }] }, { l: 'a', ws: [{ id: 'w1', t: 'agua' }] }], base = { t: 'nota' };
  const r = notasDeVuelta([{ ...base, i: 1, w: 'w1' }, { ...base, i: 1, l: 'a', firma: 'Yo' }, { ...base, i: 1, firma: 'Otra' }, { ...base, i: 1, ok: true }, { ...base, i: null, ido: true }, { ...base, i: null }, { ...base, i: 0, w: 'n' }], vs, ['a'], 'Yo');
  assert.deepEqual(r.map((x) => [x.verso, x.palabra, x.nota]), [[1, 'agua', 'nota'], [1, '', 'nota'], [1, '', 'Sobre el poema entero: nota'], [1, '', 'Sobre «Llueve»: nota']]);
});

test('un poema propio sale para un grupo del Convivio', () => { const u = alGrupo({ texto: A, titulo: 'T', autor: 'Ana', leer: true }); assert.ok(u.startsWith('https://laboratoriodelpoeta.com/convivio/#nuevo=') && u.endsWith('&modo=leer')); assert.equal(entrada(new URL(u).hash).texto, A); assert.equal(alGrupo({ texto: 'a'.repeat(MAXIMO + 1) }), null); });
