import test from 'node:test';
import assert from 'node:assert/strict';
import { FAMILIAS, FUNCION, FUNCIONES, ESENCIALES, PARES, PAR_PRINCIPALES, funcionesVerso } from '../funciones.js';
import { partir, entre, versosDe, guardarUnidad, abrirUnidad, conPeso, medidaDe, relVivas } from '../unidades.js';
import { TIPOS, FAM_REL, REL_PRINCIPALES, completar } from '../capas.js';
import { palabras } from '../motor.js';

let n = 0; const V = (t, estrofa) => ({ ws: palabras(t).map((w) => ({ ...w, id: `p${n++}` })), estrofa });
const vs = [V('La lluvia cose la casa a la noche,', 0), V('puntada a puntada, sin hacer ruido.', 0), V('Mi madre dobla la ropa.', 1)], ids = ['a', 'b', 'c'];
const dice = (us) => us.map((g) => g.map((i) => vs.flatMap((f) => f.ws).find((w) => w.id === i).t).join(' '));

test('las funciones van de a pares y ninguna se repite', () => {
  const ks = FUNCIONES.map(([k]) => k); assert.equal(new Set(ks).size, ks.length);
  for (const k of ks) { const f = FUNCION[k]; assert.ok(f.d && f.ej, k); assert.equal(FUNCION[f.par].par, k); assert.ok(ESENCIALES.includes(f.es), k); }
  for (const k of ['abre', 'avanza', 'acumula', 'contrasta', 'gira', 'culmina', 'cierra', 'presenta', 'completa', 'puente', 'vuelve', 'sostiene', ...PAR_PRINCIPALES]) assert.ok(FUNCION[k], k); // las que ya estaban guardadas siguen
  assert.equal(ks.length, 78); assert.equal(PARES.length, 39); assert.equal(ESENCIALES.length, 20); assert.ok(FAMILIAS.length === 5 && FAMILIAS.every((f) => f.xs.length === 4 && f.xs.every((e) => e.m)));
});
test('un verso junta su función y las que responden otras preguntas', () => {
  const d = { funs: [{ u: { v: ['a'] }, f: 'prepara' }, { u: { v: ['a', 'b'] }, f: 'culmina' }, { u: { w: ['p1'] }, f: 'anticipa' }] };
  assert.deepEqual(funcionesVerso({ id: 'a', fun: 'abre' }, d), ['abre', 'prepara']); assert.deepEqual(funcionesVerso({ id: 'b', fun: null }, d), []); assert.deepEqual(funcionesVerso({ id: 'b', fun: 'cierra' }, {}), ['cierra']);
});
test('cada relación está en una sola familia y sabe decirse', () => {
  const ks = FAM_REL.flatMap((f) => f.ks); assert.deepEqual([...ks].sort(), Object.keys(TIPOS).filter((k) => k !== 'vinculo').sort());
  for (const k in TIPOS) assert.ok(TIPOS[k].dir ? TIPOS[k].v && TIPOS[k].a && TIPOS[k].b : TIPOS[k].d, k); for (const k of REL_PRINCIPALES) assert.ok(TIPOS[k]);
});
test('el poema se parte en todas las medidas', () => {
  assert.equal(partir(vs, 'palabra', 'es').length, 19); assert.equal(partir(vs, 'verso', 'es').length, 3); assert.equal(partir(vs, 'estrofa', 'es').length, 2);
  assert.deepEqual(dice(partir(vs, 'frase', 'es')), ['La lluvia cose la casa a la noche puntada a puntada sin hacer ruido', 'Mi madre dobla la ropa']);
  assert.deepEqual(dice(partir([vs[0]], 'grupo', 'es')), ['La lluvia cose', 'la casa', 'a la noche']);
});
test('un tramo elegido a mano corta a las unidades vecinas', () => {
  const t = entre(vs, 'p3', 'p1'); assert.deepEqual(t, ['p1', 'p2', 'p3']);
  assert.deepEqual(dice(partir([vs[0]], 'verso', 'es', t)), ['La', 'lluvia cose la', 'casa a la noche']);
  assert.equal(partir(vs, 'palabra', 'es', t).length, 17);
});
test('una unidad de versos enteros se guarda por verso y sobrevive a que se reescriban', () => {
  const ws = vs[0].ws.map((w) => w.id), u = guardarUnidad(ws, vs, ids); assert.deepEqual(u, { v: ['a'] }); assert.deepEqual(versosDe(ws.slice(1), vs), null);
  const otro = [V('El viento abre la puerta', 0), vs[1], vs[2]]; assert.equal(abrirUnidad(u, otro, ids).length, 5);
  assert.deepEqual(guardarUnidad(['p1', 'p2'], vs, ids), { w: ['p1', 'p2'] }); assert.deepEqual(conPeso(vs[0].ws.map((w) => w.id), vs, 'es'), ['p1', 'p2', 'p4', 'p7']);
});
test('una relación entre versos sigue viva aunque cambie la palabra que la representa', () => {
  const d = completar({ lengua: 'es', lineas: [], rel: [{ id: 'r', a: 'p1', b: 'p9', ua: { v: ['a'] }, tipo: 'causa' }, { id: 's', a: 'p1', b: 'p2', tipo: 'causa' }] }); assert.deepEqual(d.funs, []);
  assert.equal(relVivas(d, vs, ids).length, 2); const otro = [V('El viento abre la puerta', 0), vs[1], vs[2]], r = relVivas(d, otro, ids);
  assert.equal(r.length, 1); assert.equal(r[0].As.length, 5); assert.ok(r[0].As.includes(r[0].a)); assert.deepEqual(r[0].Bs, ['p9']);
});
test('un documento anterior convierte sus destinos en flechas, una sola vez', () => {
  const d = completar({ lineas: [], fori: { a: 'ad', b: 'at', c: '0' }, foria: { a: 'x', b: 'y', c: 'z' }, esp: { a: 'c' } });
  assert.deepEqual(d.lazos, [{ id: 'fa', c: 'fori', a: 'a', b: 'x', esp: 'c' }, { id: 'fb', c: 'fori', a: 'b', b: 'y' }]); assert.deepEqual(d.foria, { c: 'z' });
  assert.equal(completar(d).lazos.length, 2); assert.equal(completar({ lineas: [] }).autor, '');
});
test('la medida de una unidad: si coinciden varias, la elegida', () => {
  const vs = [{ estrofa: 0, ws: ['El', 'mar', 'canta.'].map((t, i) => ({ id: `a${i}`, t: t.replace('.', ''), post: /\./.test(t) ? '.' : '' })) }, { estrofa: 0, ws: [{ id: 'b0', t: 'Llueve', post: '.' }] }], v = ['a0', 'a1', 'a2'];
  assert.equal(medidaDe(v, vs, 'es'), 'verso'); assert.equal(medidaDe(v, vs, 'es', 'frase'), 'frase'); assert.equal(medidaDe(['a1', 'a2'], vs, 'es', 'verso') === 'verso', false); assert.equal(medidaDe([...v, 'b0'], vs, 'es'), 'estrofa'); assert.equal(medidaDe(['a2', 'b0'], vs, 'es'), null);
});

test('la oración llega hasta el punto y la cláusula se corta en pausas y conectores', () => {
  const p = [V('El hilo sigue, la aguja se cansa', 0), V('porque nadie pregunta. Cae la noche.', 0)];
  assert.deepEqual(dice2(p, partir(p, 'frase', 'es')), ['El hilo sigue la aguja se cansa porque nadie pregunta', 'Cae la noche']);
  assert.deepEqual(dice2(p, partir(p, 'clausula', 'es')), ['El hilo sigue', 'la aguja se cansa', 'porque nadie pregunta', 'Cae la noche']);
  assert.equal(partir(p, 'poema', 'es').length, 1);
});
const dice2 = (vs2, us) => us.map((g) => g.map((i) => vs2.flatMap((f) => f.ws).find((w) => w.id === i).t).join(' '));
