import { test } from 'node:test';
import assert from 'node:assert/strict';
import { vacio, poner, trasladar } from '../mapa.js';
import { aplanar, vertical, sistemas } from '../hojamapa.js';

const vs = Array.from({ length: 30 }, (_, i) => (i % 5 === 4 ? { corte: true } : { id: `v${i}`, ws: 'una palabra tras otra palabra'.split(' ').map((t, j) => ({ id: `${i}-${j}`, t })) })), viv = vs.filter((v) => !v.corte), medir = (t, f, q) => t.length * q * 0.45;
const m = [{ k: 'f', a: '0-0', b: '28-4', x: 1, y: 3 }, { k: 'h', a: '1-0', b: '1-4', x: 3, y: 1 }, { k: 'r', a: '2-0', b: '2-4', d: 'lenta' }, { k: 'p', w: '3-1', n: 2 }, { k: 't', w: '27-4', d: 'sube' }, { k: 'e', w: '6-1' }, { k: 'u', a: '7-1', b: '7-3' }].reduce((a, q) => poner(a, q, viv), vacio());
const d = { titulo: 'Prueba', autor: '', versos: vs, mapas: [{ n: 'Mío', m }], preguntas: [{ n: 1, t: 'Una pregunta larga '.repeat(12) }] };
const dentro = (hs) => { for (const h of hs) for (const o of h.ops) for (const [x, y] of o.ps || [[o.x, o.y]]) assert.ok(x >= 0 && x <= h.w && y >= 0 && y <= h.h && Number.isFinite(x + y), JSON.stringify(o).slice(0, 200)); };

test('un trazo escrito como en SVG se vuelve puntos', () => { assert.deepEqual(aplanar('M0 0h2v1l-1 .5Z'), [{ ps: [[0, 0], [2, 0], [2, 1], [1, 1.5]], cierra: true }]); assert.deepEqual(aplanar('M0 0C0 1 1 1 1 0')[0].ps.at(-1), [1, 0]); assert.equal(aplanar('M0 0H1M2 0H3').length, 2); });
test('las tres hojas: todo entra, con todas las palabras y en varias páginas', () => { for (const hs of [vertical(d, medir), sistemas(d, medir), vertical({ ...d, mapas: [...d.mapas, { n: 'Otro', m: vacio() }] }, medir)]) { assert.ok(hs.length > 1); dentro(hs); } assert.equal(vertical(d, medir).flatMap((h) => h.ops).filter((o) => o.t === 'otra').length, viv.length); });
test('la clave trae solo los signos que hay', () => { const t = vertical({ ...d, mapas: [{ n: 'x', m: poner(vacio(), { k: 'p', w: '0-1', n: 1 }, viv) }] }, medir).flatMap((h) => h.ops).map((o) => o.t).filter(Boolean); assert.ok(t.includes('Pausa: breve') && !t.includes('Pausa: larga') && !t.includes('Unir')); });
test('un mapa pasa a otra copia del mismo poema', () => { const ws = new Map(viv.flatMap((v) => v.ws).map((w) => [w.id, `z${w.id}`])), q = trasladar({ ...m, s: { v0: 1 } }, ws, new Map(viv.map((v) => [v.id, `z${v.id}`]))); assert.equal(q.p['z3-1'], 2); assert.deepEqual(q.s, { zv0: 1 }); assert.equal(q.f[0].a, 'z0-0'); assert.equal(q.u.length, 1); });
