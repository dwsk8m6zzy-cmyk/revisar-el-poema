import { test } from 'node:test'; import assert from 'node:assert/strict';
import { CREABLES, EFECTO, EFECTOS, ELEGIBLES, FUERZAS, MOVIMIENTOS, TEXTURAS, buscada, completos, deForma, decision, escribir, estirar, evaluar, juntos, movimiento, observar, pares, previa, series, situacion, texturas } from '../efectos.js';
import { NOMBRES, completar } from '../capas.js'; import { OPERACION } from '../operaciones.js'; import { ecos, frases, palabras, rimas, verso } from '../motor.js';

let n = 0;
/** Un poema de prueba. x: por verso, { ten, … }; laz: [clase, verso a, verso b, cómo]; usos: [operación, verso]. */
function P(ts, { x = [], laz = [], usos = [], doc = {} } = {}) {
  const versos = ts.map((t, i) => { const ws = palabras(t).map((w) => ({ ...w, id: `w${n++}` })); return { l: `l${i}`, ws, v: verso(ws), estrofa: 0, ten: null, ...x[i] }; }), vs = versos.map((f) => f.v), una = (i) => versos[i].ws.at(-1).id;
  return { doc: { ...completar({ lineas: [] }), ...(typeof doc === 'function' ? doc(una) : doc) }, versos, usos: usos.map(([k, i]) => ({ k, ws: versos[i].ws.map((w) => w.id) })), laz: laz.map(([c, a, b, como], i) => ({ id: `z${i}`, c, a: una(a), b: una(b), como })), rel: [], ecos: ecos(vs), rimas: rimas(vs), frases: frases(vs) };
}
const con = (v, um = 1) => ({ p: 'x', v, um });

test('el movimiento de un carril tiene nombre, y se sabe dónde cambia', () => {
  const m = (v, um) => movimiento(v, um)?.k; assert.equal(m([1, 1, 1.5]), 'quieta'); assert.equal(m([1, 3, 5]), 'sube'); assert.equal(m([5, 3]), 'baja'); assert.equal(m([1, 5, 2]), 'cima'); assert.equal(m([5, 1, 5]), 'valle'); assert.equal(m([1, 5, 1, 5]), 'vaiven');
  assert.equal(m([2, 2, 2, 8]), 'saltafin'); assert.equal(m([8, 8, 8, 1]), 'caefin'); assert.equal(m([2, 2, 8, 8]), 'salta'); assert.equal(m([8, 2, 2, 2]), 'cae'); assert.equal(m([null, 4, null]), undefined);
  assert.deepEqual(movimiento([1, 1, 4, 4, 2]).en, [2, 4]); assert.equal(m([1, 1.6, 2.2, 2.8]), 'sube', 'una subida lenta también cuenta');
});
test('cada movimiento, estirado a cualquier largo, se reconoce como lo que es', () => { for (const k of ELEGIBLES) for (const n of [4, 5, 7, 12]) assert.equal(movimiento(estirar(k, n), 0.3).k, k, `${k} en ${n}`); for (const k of Object.keys(MOVIMIENTOS)) assert.equal(estirar(k, 1).length, 1); });
test('cómo van dos carriles: juntos, al revés, uno tras otro, uno quieto o cada uno por su lado', () => {
  const a = con([1, 3, 2, 5, 4]); assert.equal(juntos(a, con([2, 4, 3, 6, 5])).k, 'juntas'); assert.equal(juntos(a, con([5, 3, 4, 1, 2])).k, 'contra'); assert.equal(juntos(a, con([4, 4, 4, 4, 4])).k, 'fija');
  const e = juntos(con([1, 3, 3, 1, 1, 3, 3]), con([2, 2, 4, 4, 2, 2, 4])); assert.equal(e.k, 'eco'); assert.equal(e.primero, 'a'); assert.equal(juntos(con([1, 3, 3, 3, 5, 5]), con([5, 5, 2, 4, 4, 4])).k, 'propia'); assert.equal(juntos(con([1, null, 3]), a), null);
});
test('las configuraciones reúnen todos los carriles que van juntos, y dicen cuál queda quieto', () => {
  const ob = [{ p: 'a', v: [1, 3, 5, 2], um: 1 }, { p: 'b', v: [2, 4, 6, 1], um: 1 }, { p: 'c', v: [0, 2, 4, 1], um: 1 }, { p: 'd', v: [3, 3, 3, 3], um: 1 }].map((o) => ({ ...o, k: movimiento(o.v).k })), T = texturas(ob, [4, 5, 6, 7]);
  assert.deepEqual(T[0].ps, ['a', 'b', 'c']); assert.equal(T[0].k, 'juntas'); assert.deepEqual(T[0].en, [5, 6, 7]); const f = T.find((t) => t.k === 'fija'); assert.deepEqual([f.ps, f.con], [['d'], ['a', 'b', 'c']]); assert.ok(T.every((t) => TEXTURAS[t.k] && OPERACION[TEXTURAS[t.k][2]]));
});
test('el final que vuelve al principio y las cosas que entran de a una', () => {
  const c = P(['salí temprano', 'llovía', 'mañana salgo temprano']); assert.ok(texturas(observar(series(c), [0, 1, 2]), [0, 1, 2], c).some((t) => t.k === 'anillo'));
  const d = P(['uno', 'dos', 'tres']); d.doc.isos = ['a', 'b', 'c'].map((id) => ({ id, nombre: id })); d.doc.iso = {}; d.versos.forEach((f, i) => { d.doc.iso[f.ws[0].id] = ['a', 'b', 'c'].slice(0, i + 1); }); assert.ok(texturas([], [0, 1, 2], d).some((t) => t.k === 'escalonada'));
});
test('sin marcar nada ya se ve algo: el largo del verso y cuántas cosas nombra', () => { const ps = series(P(['el mar', 'la mesa larga del patio', 'el sol'])).map((s) => s.p); assert.deepEqual(ps, ['metrica', 'cuanto']); });
test('cuántas esperas quedan abiertas en cada verso', () => {
  const c = P(['a casa', 'dos', 'tres', 'cuatro'], { laz: [['res', 0, 2], ['pos', 1, 3, 'suspenso']] }); assert.deepEqual(series(c).find((s) => s.p === 'abierto').v, [1, 2, 1, 1]); assert.equal(pares(c)[1].b, Infinity); assert.equal(situacion(c).esp.length, 2);
});
test('los dieciséis efectos tienen todo lo suyo', () => {
  assert.equal(EFECTOS.length, 16); assert.equal(new Set(EFECTOS.map((e) => e.k)).size, 16);
  for (const e of EFECTOS) { assert.ok(e.n && e.d && e.ej && e.antes && e.artes, e.k); assert.ok(e.cs.length >= 2 && e.cs.length <= 3, e.k); assert.ok(Object.entries(e.forma).every(([p, k]) => CREABLES.includes(p) && ELEGIBLES.includes(k)) && Object.keys(e.forma).length >= 2, e.k); for (const q of e.cs) { assert.ok(q.ks.length >= 2 && q.ks.every((k) => OPERACION[k]), e.k); assert.ok(NOMBRES[q.p], `${e.k}: ${q.p}`); assert.ok(['ini', 'medio', 'previo', 'fin'].includes(q.donde)); } assert.ok(!/usted|\bviol|dispar|explot|muert/i.test(JSON.stringify([e.d, e.ej, e.cs.map((q) => q.t)])), e.k); }
});
test('con lo que nombra marcado, cada efecto reúne sus condiciones', () => {
  const casos = {
    expectativa: P(['ayer el río', 'ayer tu abrigo', 'ayer'], { usos: [['anunciar', 0]] }), suspenso: P(['alguien subía', 'conté los escalones', 'se detuvo', 'nada'], { laz: [['res', 0, 3]], x: [{ ten: 'sube' }, { ten: 'sube' }, { ten: 'igual' }, { ten: 'baja' }] }), sorpresa: P(['lunes sopa', 'martes sopa', 'miércoles el mar'], { usos: [['renovar', 2]] }),
    asombro: P(['la nena no hablaba nunca', 'le mostraron el agua enorme', 'dijo mar'], { laz: [['sie', 0, 2, 'oculta']] }), alivio: P(['uno', 'dos', 'tres'], { x: [{ ten: 'sube' }, { ten: 'sube' }, { ten: 'baja' }] }), calma: P(['la tarde quieta', 'la silla quieta', 'la sombra clara'], { x: [{ ten: 'igual' }, { ten: 'igual' }, {}] }),
    vertigo: P(['la calle', 'las luces el perro', 'la llave la puerta la voz el agua'], { x: [{}, {}, { ten: 'sube' }], usos: [['acelerar', 1]] }), extranamiento: P(['el pan', 'dos bolsas de cuero'], { usos: [['extranar', 1]], doc: (w) => ({ den: { [w(0)]: 'c' } }) }), reconocimiento: P(['una llave', 'barrimos', 'la llave']),
    resignificacion: P(['le guardó el plato', 'le planchó', 'dormía sola'], { laz: [['rev', 0, 2]] }), epifania: P(['harina', 'nieve', 'blanco'], { usos: [['separar', 0], ['unir', 2]] }), ternura: P(['la mesa', 'la taza'], { doc: (w) => ({ esc: { [w(1)]: 'm' }, imp: { [w(1)]: 9 } }) }), melancolia: P(['se fue', 'la silla'], { usos: [['desactivar', 0], ['recordar', 1]] }),
    plenitud: P(['faltaba pan', 'y había', 'todos'], { laz: [['pos', 0, 1, 'cumple']], usos: [['unir', 2]] }), inquietud: P(['cerramos', 'arriba una luz'], { laz: [['pos', 0, 1, 'suspenso']], x: [{}, { ten: 'sube' }] }), resonancia: P(['y después de eso nadie vino', 'el patio'], { doc: (w) => ({ imp: { [w(1)]: 9 } }) }),
  };
  for (const k of Object.keys(EFECTO)) { const r = evaluar(situacion(casos[k]), k); assert.equal(r.si, r.cs.length, `${k}: ${r.cs.map((q) => q.r)}`); assert.ok(r.cs.every((q) => q.en.length), k); const q = completos(situacion(casos[k])).find((x) => x.k === k); assert.ok(q && q.en[0] <= q.en[1], k); }
});
test('lo que falta marcar no es lo mismo que lo que no está', () => {
  const s = P(['uno dos', 'tres cuatro']); assert.deepEqual(evaluar(situacion(s), 'alivio').cs.map((q) => q.r), [null, null]); s.versos[0].ten = s.versos[1].ten = 'baja'; assert.equal(evaluar(situacion(s), 'alivio').cs[0].r, false);
  assert.equal(evaluar(situacion(P(['a', 'b'], { x: [{ ten: 'sube' }, { ten: 'baja' }] })), 'alivio').si, 2); assert.ok(!completos(situacion(s)).some((q) => q.k === 'alivio'));
});
test('un efecto pasa en un lugar: el tramo más corto con todas sus condiciones', () => { const c = P(['a', 'b', 'c', 'd', 'e'], { x: ['sube', 'igual', 'igual', 'sube', 'baja'].map((ten) => ({ ten })) }); assert.deepEqual(completos(situacion(c)).find((q) => q.k === 'alivio').en, [3, 4]); });
test('en una estrofa solo cuenta lo suyo: una espera que se cierra más abajo queda abierta ahí', () => {
  const c = P(['uno', 'dos', 'tres', 'cuatro'], { laz: [['res', 0, 3]], x: [{ ten: 'sube' }, { ten: 'sube' }, { ten: 'baja' }, { ten: 'baja' }] }); assert.ok(evaluar(situacion(c, [0, 1]), 'inquietud').si === 2); assert.ok(evaluar(situacion(c), 'inquietud').si === 0);
});
test('una decisión se dice entera: qué, dónde, cuánto y para qué', () => assert.equal(decision({ ope: 'demorar', i: 2, fuerza: '2', k: 'suspenso' }), `${OPERACION.demorar.n} en el verso 3, a medias, para buscar suspenso.`));
test('hay una fuerza para cada paso de la escala', () => assert.deepEqual(FUERZAS.map((q) => q[0]), ['1', '2', '3']));
test('crear: la forma elegida dice cómo van juntos los carriles y de qué efecto es', () => {
  const T = previa({ tension: 'sube', energia: 'sube', subtexto: 'quieta' }, 5); assert.deepEqual(T.find((t) => t.k === 'juntas').ps, ['tension', 'energia']); assert.deepEqual(T.find((t) => t.k === 'fija').ps, ['subtexto']); assert.equal(previa({ tension: 'sube', energia: 'baja' }, 5)[0].k, 'contra');
  assert.deepEqual(deForma(EFECTO.alivio.forma), ['alivio']); assert.deepEqual(deForma({ tension: 'sube' }), []); for (const e of EFECTOS) assert.ok(deForma(e.forma).includes(e.k));
});
test('lo que se escribe al crear vuelve a leerse como el mismo movimiento', () => {
  for (const k of ELEGIBLES) for (const n of [4, 6, 9]) {
    for (const p of ['energia', 'relevancia', 'valencia']) { const v = escribir(p, k, n); assert.equal(v.length, n); assert.equal(movimiento(v, 1).k, k, `${p} ${k} ${n}`); assert.ok(v.every((y) => y >= (p === 'valencia' ? -10 : 0) && y <= 10)); }
    const c = P(Array.from({ length: n }, (_, i) => `verso ${i}`)), t = escribir('tension', k, n); c.doc.bus = { ten: Object.fromEntries(t.map((q, i) => [`l${i}`, q])) }; const s = series(buscada(c)).find((q) => q.p === 'tension'); assert.equal(movimiento(s.v, s.um).k, k, `tensión ${k} ${n}`);
  }
});
