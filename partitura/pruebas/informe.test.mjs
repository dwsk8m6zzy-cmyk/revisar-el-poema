import test from 'node:test';
import assert from 'node:assert/strict';
import { vertical, horizontal } from '../informe.js';
import { leerLetra, medidor, escribirPdf, enSvg } from '../pdf.js';
import * as l from '../letras.js';

const L = Object.fromEntries(['poema', 'texto', 'fuerte'].map((k) => [k, leerLetra(l[k])])), medir = medidor(L);
const datos = (n, con = true) => { const versos = Array.from({ length: n }, (_, i) => ({ n: i + 1, blanco: i > 0 && i % 4 === 0, sang: 0, pal: ['La', 'lluvia', 'cose', '<b>'].map((t, j) => ({ w: `w${i}_${j}`, t })) }));
  return { carril: 'Relaciones', dice: '', pregunta: '¿Qué une?', titulo: 'Prueba', autor: '', versos, orden: true, filas: [{ k: 'a', n: 'Bajo', c: '#356aac' }, { k: 'b', n: 'Alto', c: '#c8443a' }], marcas: con ? versos.map((v, i) => ({ ws: [v.pal[1].w], f: i % 2 ? 'a' : 'b', t: '', d: '«lluvia»', nivel: 0 })) : [], flechas: con ? [{ A: ['w0_1'], B: [`w${n - 1}_2`], f: 'a', t: 'una a otra', dir: true }] : [] }; };

test('el informe entra en sus hojas, con marcas, sin marcas y en un poema largo', () => {
  for (const [n, con] of [[8, true], [8, false], [120, true]]) for (const f of [vertical, horizontal]) {
    const hs = f(datos(n, con), medir); assert.ok(hs.length >= 1); for (const h of hs) for (const o of h.ops) if (o.k === 't') assert.ok(o.x >= -1 && o.x <= h.w && o.y <= h.h, `${f.name} ${o.t} ${o.x} ${o.y}`);
  }
  assert.ok(vertical(datos(120), medir).length > 1);
});
test('el texto ajeno nunca es marcado en la vista, y el archivo es un PDF', async () => {
  const hs = vertical(datos(4), medir); assert.ok(!enSvg(hs[0], medir, 'x').includes('<b>')); const f = await escribirPdf(hs, L, { titulo: 'Prueba', lengua: 'es' }); assert.equal(new TextDecoder().decode(f.slice(0, 5)), '%PDF-');
});
