import test from 'node:test';
import assert from 'node:assert/strict';
import { ecos, frases, palabras, rimas, verso } from '../motor.js';
import { completar } from '../capas.js';
import { acoples, actividad, camino, cambios, cruces, estados, filtrar, islas, nudos, repeticiones, vinculos } from '../grafo.js';

function poema(estrofas) {
  const versos = estrofas.flatMap((e, i) => e.map((t) => { const ws = palabras(t); return { ws, v: verso(ws), estrofa: i }; }));
  const vs = versos.map((f) => f.v), c = { doc: completar({}), versos, ecos: ecos(vs), rimas: rimas(vs), frases: frases(vs) };
  c.id = (t) => versos.flatMap((f) => f.ws).find((w) => w.t === t).id;
  c.leer = (s) => versos.flatMap((f) => f.ws).filter((w) => s.has(w.id)).map((w) => w.t).join(' ');
  return c;
}

test('repetición, variación y anáfora', () => {
  const r = repeticiones([{ ws: palabras('No quiero la casa') }, { ws: palabras('no quiero las casas') }, { ws: palabras('sol y sol') }]);
  const de = (n) => r.find((x) => x.nombre === n)?.clase;
  assert.equal(de('casa'), 'variación'); assert.equal(de('sol'), 'repetición'); assert.equal(de('no'), 'repetición');
  assert.equal(repeticiones([{ ws: palabras('Y vino') }, { ws: palabras('y fue') }])[0].clase, 'anáfora');
  assert.deepEqual(repeticiones([{ ws: palabras('la casa') }, { ws: palabras('el caso') }]).length, 1); // límite conocido: raíz aproximada
  assert.deepEqual(repeticiones([{ ws: palabras('año') }, { ws: palabras('ano') }]), []);
});

test('filtros de lectura', () => {
  const c = poema([['uno dos tres,', 'cuatro cinco seis'], ['siete ocho nueve.', 'diez once doce']]);
  assert.equal(c.leer(filtrar(c, 'primera')), 'uno cuatro siete diez');
  assert.equal(c.leer(filtrar(c, 'extremos')), 'uno tres cuatro seis siete nueve diez doce');
  assert.equal(c.leer(filtrar(c, 'abre')), 'uno dos tres siete ocho nueve');
  assert.equal(c.leer(filtrar(c, 'cierra')), 'cuatro cinco seis diez once doce');
  assert.equal(c.leer(filtrar(c, 'pausa')), 'tres nueve');
  c.doc.nec[c.id('dos')] = 'p';
  assert.equal(c.leer(filtrar(c, 'todo', 'nec:p', true)).split(' ').length, 11);
  assert.equal(c.leer(filtrar(c, 'primera', 'nec:p')), '');
});

test('camino más corto, islas y puentes', () => {
  const v = (id, ...ws) => ({ id, tipo: 'relaciones', nombre: id, ws });
  const vs = [v('1', 'a', 'b'), v('2', 'b', 'c'), v('3', 'c', 'd'), v('4', 'a', 'e', 'd'), v('5', 'x', 'y')];
  assert.deepEqual(camino(vs, 'a', 'd').map((p) => p.w), ['a', 'd']);
  assert.deepEqual(camino(vs.slice(0, 3), 'a', 'd').map((p) => p.w), ['a', 'b', 'c', 'd']);
  assert.equal(camino(vs, 'a', 'y'), null);
  assert.deepEqual(islas(vs).map((i) => i.length), [5, 2]);
  const n = nudos(vs.slice(0, 3));
  assert.deepEqual(n.filter((x) => x.puente).map((x) => x.w).sort(), ['b', 'c']);
  assert.ok(!nudos([v('1', 'a', 'b'), v('2', 'b', 'c'), v('3', 'c', 'a')]).some((x) => x.puente));
});

test('actividad, cruces y acoplamientos', () => {
  const cs = cambios({ voz: ['yo', 'yo', 'el', 'el'], historia: ['1', '1', '2', '3'], valencia: [null, '+', null, '-'], energia: [10, 22, 34, 35] });
  assert.deepEqual(cs.voz, [null, 0, 1, 0]); assert.deepEqual(cs.valencia, [null, null, null, 1]); assert.deepEqual(cs.energia, [null, 0, 1, 0]);
  assert.deepEqual(cruces(cs, 4)[2], ['voz', 'historia', 'energia']);
  assert.equal(actividad(cs)[0].p, 'valencia');
  const q = acoples(cs).find((x) => x.a === 'voz' && x.b === 'historia');
  assert.deepEqual([q.juntos, q.alguno, q.en], [1, 2, [2]]);
});

test('vínculos de un poema: relación, isotopía y rima; carril sin marcas no cuenta', () => {
  const c = poema([['la mañana', 'el hilo', 'la ventana']]);
  c.doc.isos = [{ id: 'i', nombre: 'casa' }]; c.doc.iso = { [c.id('hilo')]: ['i'], [c.id('ventana')]: ['i'] };
  c.doc.rel = [{ id: 'r', a: c.id('hilo'), b: 'ausente', tipo: 'causa' }];
  assert.deepEqual(vinculos(c).map((v) => v.tipo), ['isos', 'rima']);
  assert.deepEqual(Object.keys(estados(c, ['isos', 'valencia', 'metrica'])), ['isos', 'metrica']);
});

test('en los carriles de elementos solo cuenta lo que aparece; en los de palabra, lo que predomina', () => {
  assert.deepEqual(cambios({ isos: ['a', 'a,b', 'b', '', 'a'] }).isos, [null, 1, 0, 0, 1]);
  const c = poema([['sol luz pan', 'mar pez', 'red flor']]), p = (o) => { for (const t in o) c.doc.val[c.id(t)] = o[t]; };
  p({ sol: '+', luz: '+', pan: '-', mar: '+', red: '-' });
  assert.deepEqual(estados(c, ['valencia']).valencia, [1, 1, -1]);
});

test('foricidad y relevancia: vínculo, filtro y cambio', () => {
  const c = poema([['Cuando amanece', 'canta el gallo', 'nada pasa']]);
  c.doc.fori[c.id('Cuando')] = 'ad'; c.doc.lazos = [{ id: 1, c: 'fori', a: c.id('Cuando'), b: c.id('canta') }, { id: 2, c: 'fun', tipo: 'prepara', a: c.id('gallo'), b: c.id('pasa') }];
  c.doc.imp = { [c.id('canta')]: 9, [c.id('gallo')]: 6, [c.id('nada')]: 2, [c.id('amanece')]: 7 };
  assert.deepEqual(vinculos(c).find((v) => v.tipo === 'foricidad').nombre, 'anticipa'); assert.equal(vinculos(c).find((v) => v.tipo === 'funcion').nombre, 'prepara');
  assert.equal(c.leer(filtrar(c, 'todo', 'imp:alta')), 'amanece canta');
  assert.equal(c.leer(filtrar(c, 'primera', 'fori:ad')), 'Cuando');
  assert.deepEqual(cambios(estados(c, ['relevancia'])).relevancia, [null, 0, 1]);
});

test('implícito: filtro y cambio', () => {
  const c = poema([['sol', 'mar', 'red']]);
  c.doc.inf = [{ id: 'q', w: c.id('sol'), tipo: 'pre', t: 'x' }, { id: 'r', w: c.id('red'), tipo: 'imp', t: 'x' }];
  assert.equal(c.leer(filtrar(c, 'todo', 'inf:pre')), 'sol');
  assert.deepEqual(cambios(estados(c, ['implicito'])).implicito, [null, 0, 1]);
});

test('filtros por oración, estrofa y marcas de verso', () => {
  const c = poema([['Vino. Luego nada', 'volvió'], ['Sol']]);
  assert.equal(c.leer(filtrar(c, 'oraIni')), 'Vino Luego');
  assert.equal(c.leer(filtrar(c, 'oraFin')), 'Vino Sol');
  assert.equal(c.leer(filtrar(c, 'estIni')), 'Vino Sol'); assert.equal(c.leer(filtrar(c, 'estFin')), 'volvió Sol');
  c.versos[1].mot = 'narrar'; assert.equal(c.leer(filtrar(c, 'todo', 'mot:narrar')), 'volvió');
});
