import test from 'node:test';
import assert from 'node:assert/strict';
import { variasVertical, variasHorizontal, enChico } from '../varias.js';
import { leerLetra, medidor, escribirPdf, enSvg } from '../pdf.js';
import * as l from '../letras.js';

const L = Object.fromEntries(['poema', 'texto', 'fuerte'].map((k) => [k, leerLetra(l[k])])), medir = medidor(L);
const versos = (n, m = 4) => Array.from({ length: n }, (_, i) => ({ n: i + 1, blanco: i > 0 && i % 4 === 0, sang: 0, pal: Array.from({ length: m }, (_, j) => ({ w: `w${i}_${j}`, t: ['La', 'lluvia', 'cose', '<b>'][j % 4] })) }));
const capa = (carril, vs, x = {}) => ({ carril, dice: 'algo', titulo: 'Prueba', autor: '', versos: vs, orden: true, filas: [{ k: 'a', n: 'Bajo', c: '#356aac' }, { k: 'b', n: 'Alto', c: '#c8443a' }], marcas: vs.map((v, i) => ({ ws: [v.pal[1].w], f: i % 2 ? 'a' : 'b', t: '7', d: '', nivel: 0 })), flechas: [], ...x });
const flechas = (vs) => ({ orden: false, marcas: [], filas: [{ k: 'r', n: 'Causa', c: '#a03d63' }], flechas: [{ A: ['w0_1'], B: [`w${vs.length - 1}_2`], f: 'r', t: 'una causa otra', dir: true }, { A: ['w0_0'], B: ['w0_3'], f: 'r', t: 'aquí mismo', dir: true }] });
const dentro = (hs) => { for (const h of hs) for (const o of h.ops) if (o.k === 't') { const w = medir(o.t, o.f, o.q), x = o.al === 'center' ? o.x - w / 2 : o.al === 'right' ? o.x - w : o.x; assert.ok(x >= -1 && x + w <= h.w + 1 && o.y <= h.h, `${o.t} ${x} ${x + w} de ${h.w}`); } };

test('varias capas entran en sus hojas: poema corto, largo, versos larguísimos, muchas capas y ninguna marca', () => {
  for (const [n, m, k] of [[1, 1, 1], [8, 4, 3], [60, 5, 2], [3, 60, 3], [4, 4, 30]]) { const vs = versos(n, Math.max(4, m)), ds = Array.from({ length: k }, (_, i) => capa(`Capa ${i}`, vs, i % 3 === 1 ? flechas(vs) : i % 3 === 2 ? { marcas: [], porVerso: vs.map(() => 'once sílabas, con acento en la sexta') } : {})); for (const f of [variasVertical, variasHorizontal]) { const hs = f(ds, medir); assert.ok(hs.length); dentro(hs); } }
  dentro(variasHorizontal([capa('x', [])], medir)); dentro(variasVertical([capa('x', [])], medir));
});
test('el orden de las capas en la hoja es el elegido, y es el mismo debajo de cada verso', () => {
  const vs = versos(3), ds = ['Uno', 'Dos', 'Tres'].map((c) => capa(c, vs)), orden = (xs) => variasVertical(xs, medir).flatMap((h) => h.ops.filter((o) => o.k === 't' && o.f === 'fuerte' && ['Uno', 'Dos', 'Tres'].includes(o.t)).map((o) => o.t)).slice(3);
  assert.deepEqual(orden(ds), ['Uno', 'Dos', 'Tres', 'Uno', 'Dos', 'Tres', 'Uno', 'Dos', 'Tres']); assert.deepEqual(orden([ds[2], ds[0], ds[1]]).slice(0, 3), ['Tres', 'Uno', 'Dos']);
});
test('una marca de varios versos se ve en cada uno; una flecha lejana dice a qué verso va y de cuál viene', () => {
  const vs = versos(3), m = capa('M', vs, { marcas: [{ ws: vs.flatMap((v) => v.pal.map((p) => p.w)), f: 'b', t: '9', d: '', nivel: 3 }] }), t = (d) => variasVertical([d], medir).flatMap((h) => h.ops.filter((o) => o.k === 't').map((o) => o.t));
  assert.equal(t(m).filter((s) => s === 'Alto 9').length, 3); const f = t(capa('F', vs, flechas(vs))); assert.ok(f.includes('Una causa otra')); assert.ok(f.filter((s) => s === 'v3').length > 1 && f.filter((s) => s === 'v1').length > 1);
});
test('lo ajeno nunca es marcado en la miniatura ni en la vista, y sale un PDF', async () => {
  const vs = versos(4), d = capa('<i>x</i>', vs), hs = variasVertical([d], medir); assert.ok(!enSvg(hs[0], medir).includes('<b>') && !enSvg(hs[0], medir).includes('<i>')); assert.ok(enChico(d, medir).h > 5); const f = await escribirPdf(hs, L); assert.equal(new TextDecoder().decode(f.slice(0, 5)), '%PDF-');
});
test('una capa en blanco deja su lugar con los renglones y las opciones, sin mostrar ninguna marca', () => {
  const vs = versos(3), ops = [{ k: 'a', n: 'Bajo', c: '#356aac' }, { k: 'b', n: 'Alto', c: '#c8443a' }], b = { blanco: true, marcas: [], flechas: [], porVerso: null, serie: null, opciones: ops, pregunta: '¿Dónde sube?' };
  for (const d of [capa('Una', vs, b), capa('Dos', vs, { ...b, orden: false }), capa('Tres', vs, { ...b, sub: { 0: 'busco', 1: 'oigo' } }), capa('Nada', vs, { ...b, opciones: [] })]) for (const f of [variasVertical, variasHorizontal]) { const hs = f([d], medir), t = hs.flatMap((h) => h.ops.filter((o) => o.k === 't').map((o) => o.t)); dentro(hs); assert.ok(t.includes('¿Dónde sube?') || t.join(' ').includes('Dónde')); assert.ok(!t.some((s) => s.includes('7'))); assert.ok(!t.includes('El poema entero')); }
  const t = variasVertical([capa('Una', vs), capa('Dos', vs, b)], medir).flatMap((h) => h.ops.filter((o) => o.k === 't').map((o) => o.t)); assert.equal(t.filter((s) => s === 'El poema entero').length, 1);
});
