import test from 'node:test';
import assert from 'node:assert/strict';
import { densidades, estados, cambios, filtrar } from '../grafo.js';
import { notar, RECORRIDOS, avanceDe } from '../notar.js';
import { BUSCAR, PENSAR } from '../probar.js';
import { completar, FASES, NOMBRES, NIVELES, POR_PALABRA, TODAS, TIPOS, abiertas } from '../capas.js';
import { PREGUNTA, SIGNOS, TEORIA, VALOR } from '../glosas.js';
import { firmas } from '../comparar.js';
import { enPlanos, planoDe, vaciar } from '../planos.js';
import { palabras, verso, ecos, rimas, frases } from '../motor.js';

let n = 0;
const poema = (ts, l = 'es') => ts.map((t, i) => { const ws = palabras(t).map((w) => ({ ...w, id: `d${n++}` })); return { l: `L${i}`, ws, v: { ...verso(ws), ...(l === 'en' ? { lengua: 'en' } : {}) }, estrofa: 0 }; });
const ctx = (d, versos) => { const vs = versos.map((f) => f.v), { abiertos, en, iso } = enPlanos(d, versos, versos.map((f) => f.l)); return { doc: { ...d, iso }, abiertos, en, versos, rel: [], laz: [], ecos: ecos(vs), rimas: rimas(vs), frases: frases(vs) }; };
const cosas = (c) => densidades(c).map((q) => q.cosas.map((w) => w.t.toLowerCase()).join(' '));
const w = (vs, i, t) => vs[i].ws.find((x) => x.t === t).id, ids = (c) => notar(c).map((x) => x.id);

test('cuenta lo que se nombra, no lo que une; lo repetido en el verso, una vez', () => {
  const vs = poema(['Mesa, pan, lámpara, padre.', 'Una mesa y un pan.', 'Mesa.', 'La casa, la casa, la casa.', 'No es más que eso.']);
  assert.deepEqual(cosas(ctx(completar({ lineas: [], lengua: 'es' }), vs)), ['mesa pan lámpara padre', 'mesa pan', 'mesa', 'casa', '']);
});
test('en inglés también', () => {
  const vs = poema(['The rain is sewing the house', 'a cup'], 'en'); assert.deepEqual(cosas(ctx(completar({ lineas: [], lengua: 'en' }), vs)), ['rain sewing house', 'cup']);
});
test('qué entra, qué sigue y qué calla, por campos y personajes', () => {
  const vs = poema(['El hilo y la lluvia', 'el hilo', 'la madre']), d = completar({ lineas: [], lengua: 'es', isos: [{ id: 'c', nombre: 'costura' }, { id: 'a', nombre: 'agua' }], pers: [{ id: 'm', nombre: 'La madre' }] });
  d.iso = { [w(vs, 0, 'hilo')]: ['c'], [w(vs, 0, 'lluvia')]: ['a'], [w(vs, 1, 'hilo')]: ['c'] }; d.per = { [w(vs, 2, 'madre')]: ['m'] };
  assert.deepEqual(densidades(ctx(d, vs)).map(({ entran, siguen, callan }) => [entran, siguen, callan]), [[['costura', 'agua'], [], []], [[], ['costura'], ['agua']], [['La madre'], [], ['costura']]]);
});
test('la densidad se compara en números y cambia de a dos', () => {
  const vs = poema(['Mesa, pan, lámpara, padre.', 'Mesa, pan, lámpara.', 'Mesa.']), c = ctx(completar({ lineas: [], lengua: 'es' }), vs), e = estados(c, ['cuanto']);
  assert.deepEqual(e.cuanto, [4, 3, 1]); assert.deepEqual(cambios(e).cuanto, [null, 0, 1]); assert.equal(firmas(c, ['cuanto'])[0].cuanto, 4); assert.equal(avanceDe(c, 'cuanto'), null);
});
test('los tramos: se leen por verso, se filtran y viven en cualquier escala', () => {
  const vs = poema(['uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis']), d = completar({ lineas: [], lengua: 'es' }); ['ini', 'ini', 'ini', 'ini', 'fin', 'fin'].forEach((k, i) => { vs[i].fas = k; });
  const c = ctx(d, vs); assert.deepEqual(estados(c, ['fases']).fases, ['ini', 'ini', 'ini', 'ini', 'fin', 'fin']); assert.ok(ids(c).includes('sinmedio')); assert.ok(ids(c).includes('entrada'));
  vs[1].fas = vs[2].fas = vs[3].fas = vs[4].fas = 'med'; const q = ids(ctx(d, vs)); assert.ok(!q.includes('sinmedio') && !q.includes('entrada')); assert.ok(q.includes('finalbreve'));
  const luz = filtrar(ctx(d, vs), 'todo', 'fas:med', false, []); assert.equal([...luz].length, 4);
  const p = planoDe(d, 'grupo', [vs[0].ws[0].id], vs, vs.map((f) => f.l), true); p.fas = 'ini'; vaciar(d, ['val']); assert.equal(d.planos.length, 1); delete p.fas; vaciar(d, ['val']); assert.equal(d.planos.length, 0);
});
test('núcleo y adjuntos: sin núcleo, o un núcleo que se puede sacar', () => {
  const vs = poema(['Al alba abrió la carta temblando']), d = completar({ lineas: [], lengua: 'es' }); d.nuc = { [w(vs, 0, 'alba')]: 'a', [w(vs, 0, 'temblando')]: 'd' }; assert.ok(ids(ctx(d, vs)).includes('sinnucleo'));
  d.nuc[w(vs, 0, 'abrió')] = 'n'; assert.ok(!ids(ctx(d, vs)).includes('sinnucleo')); d.nec[w(vs, 0, 'abrió')] = 'p'; assert.ok(ids(ctx(d, vs)).includes('nucleosuelto'));
});
test('el verso más intenso, con pocas cosas o con muchas; una cosa que queda sola; varios que suman', () => {
  const vs = poema(['Mesa, pan, lámpara, padre.', 'Mesa.', 'Mesa, pan.', 'Mesa, pan, silla.']), d = completar({ lineas: [], lengua: 'es' }); assert.deepEqual(ids(ctx(d, vs)).filter((k) => ['sola', 'suma'].includes(k)), ['sola', 'suma']);
  d.oigo = { [vs[1].ws[0].id]: 90, [vs[0].ws[0].id]: 40 }; assert.ok(ids(ctx(d, vs)).includes('fuerzapoca')); d.oigo = { [vs[1].ws[0].id]: 30, [vs[0].ws[0].id]: 80 }; assert.ok(ids(ctx(d, vs)).includes('fuerzamucha'));
});
test('los tres carriles tienen nombre, nivel, preguntas, signos y teoría', () => {
  for (const p of ['fases', 'nucleo', 'cuanto']) { assert.ok(NOMBRES[p] && PREGUNTA[p]?.length === 2 && SIGNOS[p] && TEORIA[p]?.length === 2, p); assert.ok(TODAS.includes(p)); }
  for (const [k] of FASES) assert.ok(VALOR.fases[k]); for (const [k] of POR_PALABRA.nucleo.v) assert.ok(VALOR.nucleo[k]);
  assert.ok(NIVELES.find((q) => q[0] === 'intermedio')[2].includes('cuanto')); assert.ok(!NIVELES.find((q) => q[0] === 'intermedio')[2].includes('nucleo')); assert.ok(TIPOS.domina.dir && TIPOS.contiene.dir);
  assert.deepEqual(completar({ lineas: [] }).nuc, {});
});
test('Probar: ocho búsquedas de tres operaciones, cada una con su antes, su después y un carril que existe', () => {
  assert.equal(BUSCAR.length, 8); assert.equal(new Set(BUSCAR.map((q) => q.k)).size, 8);
  for (const q of BUSCAR) { assert.ok(q.n && q.d && q.ojo); assert.equal(q.ops.length, 3); for (const o of q.ops) { assert.ok(o.t && o.antes && o.despues && o.antes !== o.despues); assert.ok(NOMBRES[o.p], o.p); } }
  for (const [t, p] of PENSAR) assert.ok(/\?$/.test(t) && NOMBRES[p]); for (const r of RECORRIDOS) for (const p of r.carriles) assert.ok(NOMBRES[p]);
});
test('una discrepancia resuelta solo en apariencia sigue abierta hasta el final', () => {
  assert.deepEqual(abiertas([{ r: 1, de: 0, a: Infinity }, { r: 2, de: 0, a: 1 }], 3).map((q) => q.r?.r ?? q.r ?? q), [1]);
});
