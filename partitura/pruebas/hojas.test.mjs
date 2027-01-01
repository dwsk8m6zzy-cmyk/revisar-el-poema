import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MODOS } from '../capas.js';
import { HOJA, LARGO, componerHoja, decirLugar, enHojas, enTexto, escribirEn, escritas, hojaDeVuelta, lugares, parteDe, queVersos, subrayar, sumarHojas } from '../hojas.js';
import { huella, volverA, guardarAvance } from '../avances.js';
import { hacerCopia, leerCopia, sumarCopia } from '../copia.js';
import { vecina } from '../dedo.js';

const V = (t, n) => ({ id: `l${n}`, l: `l${n}`, ws: t.split(' ').map((x, i) => { const [, pre, p, post] = x.match(/^([«¿(]*)(.*?)([»?),.;:]*)$/); return { id: `w${n}_${i}`, t: p, pre, post }; }) });
const VS = ['La casa quedó sola,', 'la mesa puesta', '¿quién apaga la luz?', 'nadie.'].map(V), IDS = VS.flatMap((f) => f.ws.map((w) => w.id)), medir = (t, f, q) => t.length * q * 0.5;

test('hay una hoja para cada manera de leer lo ajeno, y ninguna para lo propio', () => {
  assert.deepEqual(Object.keys(HOJA), MODOS.filter((m) => m !== 'revisar'));
  for (const h of Object.values(HOJA)) { assert.equal(h.partes.length, 3); for (const p of h.partes) assert.ok(p.t && /\?$/.test(p.q) && p.pide && p.ley); }
});
test('se escribe y se marca; lo que queda vacío no deja rastro', () => {
  const d = {}; escribirEn(d, 'orientar', 'funciona', 'El silencio'); subrayar(d, 'orientar', 'funciona', ['w1_1', 'w0_3'], true, IDS); assert.deepEqual(parteDe(d, 'orientar', 'funciona'), { t: 'El silencio', ws: ['w0_3', 'w1_1'] });
  assert.equal(escritas(d, 'orientar'), 1); assert.equal(escritas(d, 'comentar'), 0); subrayar(d, 'orientar', 'funciona', ['w1_1', 'w0_3'], false, IDS); escribirEn(d, 'orientar', 'funciona', ''); assert.deepEqual(d, {});
  escribirEn(d, 'leer', 'efecto', 'x'.repeat(LARGO + 9)); assert.equal(parteDe(d, 'leer', 'efecto').t.length, LARGO);
});
test('un lugar se dice con sus palabras y su verso', () => {
  assert.equal(decirLugar(['w0_2', 'w0_3'], VS), '«quedó sola» (verso 1)'); assert.equal(decirLugar(['w0_1', 'w0_3', 'w3_0'], VS), '«casa», «sola» (verso 1); «nadie» (verso 4)');
  assert.equal(decirLugar([...VS[0].ws, ...VS[1].ws].map((w) => w.id), VS), 'Versos 1 a 2'); assert.equal(decirLugar(['ya-no-esta'], VS), ''); assert.equal(lugares(VS[2].ws.map((w) => w.id), VS)[0].t, '¿quién apaga la luz?');
});
test('a la hoja va solo lo escrito, con su número; como mensaje, también', () => {
  const d = {}; escribirEn(d, 'orientar', 'funciona', ' La mesa espera. '); subrayar(d, 'orientar', 'funciona', ['w1_1'], true, IDS); subrayar(d, 'orientar', 'pregunta', ['w3_0'], true, IDS); escribirEn(d, 'orientar', 'probar', 'Leelo sin «nadie».');
  const ps = enHojas(d, 'orientar', VS); assert.deepEqual(ps.map((p) => p.n), [1, 3]); assert.equal(ps[0].tx, 'La mesa espera.');
  assert.equal(enTexto({ tipo: 'Devolución', titulo: 'Luz', partes: ps, firma: 'L.' }), 'Devolución sobre «Luz»\n\nLo que funciona\n«mesa» (verso 2)\nLa mesa espera.\n\nPara probar\nLeelo sin «nadie».\n\n— L.');
  const n = hojaDeVuelta(ps, VS, ['l0', 'l1', 'l2', 'l3']); assert.deepEqual(n[0], { verso: 2, palabra: 'mesa', tipo: 'nota', nota: 'Lo que funciona: La mesa espera.' }); assert.deepEqual(n[1], { verso: 1, palabra: '', tipo: 'nota', nota: 'Para probar: Leelo sin «nadie».' });
});
test('la hoja entra en una página si el poema es breve, y lo escrito está entero', () => {
  const d = {}; for (const { k } of HOJA.comentar.partes) { escribirEn(d, 'comentar', k, `Algo sobre ${k} dicho en una línea`); subrayar(d, 'comentar', k, ['w0_1', 'w2_1'], true, IDS); }
  const arma = (versos, oido) => componerHoja({ tipo: 'Comentario', titulo: 'Luz', autor: 'Alguien', firma: 'L.', fecha: 'hoy', versos, partes: enHojas(d, 'comentar', versos), oido }, medir), hs = arma(VS, [20, null, 90, 40]);
  assert.equal(hs.length, 1); const t = hs[0].ops.filter((o) => o.k === 't').map((o) => o.t).join(' '); for (const q of ['Comentario', 'Luz', 'Alguien', 'L.', 'hoy', 'sola,', 'quedo dicho', 'detuvo dicho', 'pregunto dicho']) assert.ok(t.includes(q), q);
  assert.ok(hs[0].ops.some((o) => o.k === 'p')); assert.ok(!arma(VS, [])[0].ops.some((o) => o.k === 'p'));
  for (const h of arma(Array.from({ length: 31 }, (_, n) => ({ ...V('un verso bastante más largo que los otros para ver si se parte en dos', n), id: `l${n}` })), [])) for (const o of h.ops) if (o.k === 't') { assert.ok(o.y < h.h - 20 && o.y > 20, `y ${o.y}`); assert.ok(o.x >= 50 && (o.al === 'right' || o.x + medir(o.t, o.f, o.q) < h.w - 30), `${o.t} ${o.x}`); }
});
test('de un poema largo van los versos marcados con sus vecinos', () => {
  const L = Array.from({ length: 60 }, (_, n) => V('uno dos', n)); assert.deepEqual(queVersos(L, ['w10_0', 'w12_1']), [null, 9, 10, 11, 12, 13, null]); assert.deepEqual(queVersos(L, []), []); assert.equal(queVersos(VS, []).length, 4); assert.deepEqual(queVersos(L, ['w0_0']), [0, 1, null]);
});
test('las hojas no son parte del poema: no cambian su huella, y volver a un avance las conserva', () => {
  const d = { pid: 'p', titulo: 'Luz', lineas: VS.map((f) => ({ id: f.l, va: [f.ws], act: 0 })), notas: [] }, a = huella(d), libro = {}; const av = guardarAvance(libro, d, 1); escribirEn(d, 'comentar', 'quedo', 'Algo'); assert.equal(huella(d), a); assert.equal(av.doc.hojas, undefined); assert.equal(volverA(libro, d, av.id).hojas.comentar.quedo.t, 'Algo'); assert.equal(volverA(libro, d, 'o').hojas.comentar.quedo.t, 'Algo');
});
test('una copia trae lo escrito en las hojas, sin pisar lo que ya había', () => {
  const d = { pid: 'p', titulo: 'Luz', lineas: VS.map((f) => ({ id: f.l, va: [f.ws], act: 0 })), notas: [] }, otro = JSON.parse(JSON.stringify(d)); escribirEn(otro, 'orientar', 'funciona', 'Con "comillas" & <signos>'); escribirEn(otro, 'orientar', 'probar', 'Otra'); escribirEn(d, 'orientar', 'probar', 'Lo mío');
  const c = leerCopia(hacerCopia([otro], {}, 1)), cua = [{ id: 'c', doc: d }], r = sumarCopia(cua, {}, c, () => 'n', (t) => t); assert.equal(r.hojas, 1); assert.equal(parteDe(d, 'orientar', 'funciona').t, 'Con "comillas" & <signos>'); assert.equal(parteDe(d, 'orientar', 'probar').t, 'Lo mío');
  assert.equal(sumarHojas({}, { orientar: { funciona: 7, probar: { t: 3, ws: 'x' } }, otra: {} }), 0);
});
test('con las flechas del teclado se va de palabra en palabra y de verso en verso', () => {
  assert.equal(vecina(VS, 'w0_3', 'ArrowRight'), 'w1_0'); assert.equal(vecina(VS, 'w0_3', 'ArrowDown'), 'w1_2'); assert.equal(vecina(VS, 'w0_0', 'ArrowUp'), undefined); assert.equal(vecina(VS, 'w0_0', 'ArrowLeft'), undefined); assert.equal(vecina(VS, 'w0_0', 'Enter'), undefined);
});
