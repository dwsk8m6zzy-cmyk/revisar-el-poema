import test from 'node:test';
import assert from 'node:assert/strict';
import { planoDe, vaciar, enPlanos, conPartes, resumen } from '../planos.js';
import { completar } from '../capas.js';
import { estados, filtrar } from '../grafo.js';
import { puntos } from '../perfil.js';
import { palabras, verso, ecos, rimas, frases } from '../motor.js';

let n = 0;
const poema = (ts, estrofas) => ts.map((t, i) => { const ws = palabras(t).map((w) => ({ ...w, id: `w${n++}` })); return { ws, v: verso(ws), estrofa: estrofas[i] }; });
const ctx = (d, versos, ids) => { const vs = versos.map((f) => f.v), { abiertos, en, iso } = enPlanos(d, versos, ids); return { doc: { ...d, iso }, abiertos, en, versos, rel: [], laz: [], ecos: ecos(vs), rimas: rimas(vs), frases: frases(vs) }; };
const armar = () => { const vs = poema(['La lluvia cose la casa', 'el hilo sigue', 'nadie pregunta'], [0, 0, 1]), ids = ['A', 'B', 'C'], d = completar({ lineas: [], lengua: 'es' }); return { vs, ids, d, de: (i) => vs[i].ws.map((w) => w.id) }; };

test('una palabra es figura dentro de un verso que es fondo, dentro de una estrofa que es figura', () => {
  const { vs, ids, d, de } = armar(), hilo = de(1)[1];
  d.pla[hilo] = 'p'; const v = planoDe(d, 'verso', de(1), vs, ids, true), e = planoDe(d, 'estrofa', [...de(0), ...de(1)], vs, ids, true); d.pla[v.id] = 'f'; d.pla[e.id] = 'p';
  assert.deepEqual([d.pla[hilo], d.pla[v.id], d.pla[e.id]], ['p', 'f', 'p']); assert.equal(planoDe(d, 'verso', de(1), vs, ids).id, v.id); assert.equal(planoDe(d, 'frase', de(1), vs, ids), null);
  const c = ctx(d, vs, ids); assert.equal(estados(c, ['relieve']).relieve[1], -1); // el verso se resume por su propia marca
  delete d.pla[v.id]; assert.equal(estados(ctx(d, vs, ids), ['relieve']).relieve[1], 1); // sin ella, por sus palabras
  assert.equal(estados(ctx(d, vs, ids), ['relieve']).relieve[0], null); // lo de la estrofa no baja a sus versos
});
test('un verso reescrito y una estrofa que gana un verso siguen siendo los mismos; una estrofa partida, no', () => {
  const { vs, ids, d, de } = armar(), v = planoDe(d, 'verso', de(0), vs, ids, true), e = planoDe(d, 'estrofa', [...de(0), ...de(1)], vs, ids, true);
  const otros = poema(['Todo cambia', 'el hilo sigue', 'otro verso'], [0, 0, 0]), ws = otros.flatMap((f) => f.ws.map((w) => w.id));
  assert.equal(planoDe(d, 'verso', otros[0].ws.map((w) => w.id), otros, ids).id, v.id); assert.equal(planoDe(d, 'estrofa', ws, otros, ids).id, e.id);
  assert.equal(planoDe(d, 'estrofa', otros[0].ws.slice(0, 1).map((w) => w.id), otros, ids), null);
});
test('un plano sin marcas se va; con una, queda', () => {
  const { vs, ids, d, de } = armar(); planoDe(d, 'verso', de(0), vs, ids, true); const q = planoDe(d, 'estrofa', de(2), vs, ids, true); q.ten = 'sube';
  vaciar(d, ['pla']); assert.deepEqual(d.planos, [q]); delete q.ten; q.lec = { e: null, t: '' }; vaciar(d, ['pla']); assert.equal(d.planos.length, 0);
});
test('filtrar alumbra las palabras de una parte marcada; un campo de una parte cuenta en sus palabras con peso', () => {
  const { vs, ids, d, de } = armar(), v = planoDe(d, 'verso', de(1), vs, ids, true); d.pla[v.id] = 'f'; d.pla[de(1)[1]] = 'p'; d.isos = [{ id: 's', nombre: 'costura', valor: 1, g: 5 }]; d.iso[v.id] = ['s'];
  const c = ctx(d, vs, ids); assert.deepEqual([...filtrar(c, 'todo', 'pla:f')], de(1)); assert.deepEqual([...filtrar(c, 'todo', 'pla:p')], [de(1)[1]]);
  assert.deepEqual(c.doc.iso[de(1)[1]], ['s']); assert.equal(d.iso[de(1)[1]], undefined);
});
test('la curva usa la escala que se mira y completa con las otras donde falta', () => {
  const { vs, ids, d, de } = armar(), v0 = planoDe(d, 'verso', de(0), vs, ids, true), v2 = planoDe(d, 'verso', de(2), vs, ids, true); d.val[v0.id] = '+'; d.val[v2.id] = '-'; d.val[de(0)[1]] = '-';
  const c = ctx(d, vs, ids); let x = 0; const pals = vs.flatMap((f, i) => f.ws.map((w) => ({ w: w.id, x: x++, n: i + 1 }))), ver = (m) => puntos(d, conPartes(c, 'val', pals, m), { signo: true, distancia: true }).map((p) => p.w);
  assert.deepEqual(ver('verso'), [v0.id, v2.id]); assert.deepEqual(ver('palabra'), [de(0)[1], v2.id]);
  assert.deepEqual(resumen(c.versos[0], d.val), [{ id: v0.id }]);
});
