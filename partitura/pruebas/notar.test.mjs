import test from 'node:test';
import assert from 'node:assert/strict';
import { notar, RECORRIDOS, avanceDe, medidas } from '../notar.js';
import { alinear, palabrasDif, retrato, cambio } from '../antes.js';
import { ponerNota, ubicar, sumarNotas } from '../notas.js';
import { componer, partirTexto, entrar } from '../lamina.js';
import { completar, TODAS } from '../capas.js';
import { enPlanos, planoDe } from '../planos.js';
import { palabras, verso, ecos, rimas, frases } from '../motor.js';
import { hacerCopia, leerCopia, sumarCopia } from '../copia.js';
import { huella, tomarOriginal, guardarAvance, volverA } from '../avances.js';

let n = 0;
const poema = (ts) => ts.map((t, i) => { const ws = palabras(t).map((w) => ({ ...w, id: `n${n++}` })); return { l: `L${i}`, ws, v: verso(ws), estrofa: 0 }; });
const ctx = (d, versos) => { const vs = versos.map((f) => f.v), { abiertos, en, iso } = enPlanos(d, versos, versos.map((f) => f.l)); return { doc: { ...d, iso }, abiertos, en, versos, rel: [], laz: [], ecos: ecos(vs), rimas: rimas(vs), frases: frases(vs) }; };
const T = ['La lluvia cose la casa', 'mi madre dobla la ropa', 'nadie pregunta por la silla', 'la noche guarda el frío', 'llega el color'];
const nuevo = (ts = T) => ({ vs: poema(ts), d: completar({ lineas: [], lengua: 'es' }) });
const w = (vs, i, t) => vs[i].ws.find((x) => x.t === t).id;
const ids = (c, o) => notar(c, o).map((x) => x.id);

test('un poema sin marcas solo dice lo que se lee solo, y uno vacío no dice nada', () => {
  const { vs, d } = nuevo(), solos = new Set(['repeticion', 'metrica', 'rima', 'cadencia', 'cuanto']); assert.ok(notar(ctx(d, vs)).every((o) => o.carriles.every((p) => solos.has(p)))); assert.deepEqual(notar(ctx(d, [])), []);
});
test('figura, tensión y relevancia en un mismo verso son el centro; separadas, compiten', () => {
  const { vs, d } = nuevo(); d.pla[w(vs, 2, 'silla')] = 'p'; d.pla[w(vs, 0, 'casa')] = 'f'; d.imp[w(vs, 2, 'silla')] = 10; d.imp[w(vs, 0, 'casa')] = 2; ['igual', 'sube', 'sube', 'baja', 'baja'].forEach((x, i) => { vs[i].ten = x; });
  const o = notar(ctx(d, vs)).find((x) => x.id === 'centro'); assert.deepEqual(o.vs, [2]); assert.deepEqual(o.carriles, ['relieve', 'tension', 'relevancia']); assert.match(o.q, /\?$/);
  d.imp = { [w(vs, 0, 'casa')]: 10, [w(vs, 2, 'silla')]: 1 }; vs.forEach((f) => delete f.ten); assert.ok(ids(ctx(d, vs)).includes('sincentro')); assert.ok(!ids(ctx(d, vs), { carriles: ['valencia'] }).includes('sincentro'));
});
test('todo figura y nada de fondo; una figura dentro de un verso de fondo', () => {
  const { vs, d } = nuevo(); for (const x of vs[0].ws.filter((q) => q.t.length > 2)) d.pla[x.id] = 'p'; assert.ok(ids(ctx(d, vs)).includes('todofigura')); d.pla[vs[0].ws[0].id] = 'f'; assert.ok(!ids(ctx(d, vs)).includes('todofigura'));
  const p = planoDe(d, 'verso', vs[0].ws.map((q) => q.id), vs, vs.map((f) => f.l), true); d.pla[p.id] = 'f'; assert.ok(ids(ctx(d, vs)).includes('nido'));
});
test('el final: queda en alto, sobra cola, o cierra', () => {
  const { vs, d } = nuevo(), pon = (s) => s.forEach((x, i) => { vs[i].ten = x; });
  pon(['igual', 'igual', 'sube', 'sube', 'sube']); assert.ok(ids(ctx(d, vs)).includes('abierto')); pon(['sube', 'sube', 'baja', 'igual', 'igual']); const o = notar(ctx(d, vs)).find((x) => x.id === 'cola'); assert.deepEqual(o.vs, [3, 4]);
  pon(['igual', 'igual', 'igual', 'igual', 'igual']); assert.ok(ids(ctx(d, vs)).includes('llano')); pon(['sube', 'sube', 'igual', 'igual', 'baja']); const q = ids(ctx(d, vs)); assert.ok(!q.includes('abierto') && !q.includes('cola') && !q.includes('llano'));
});
test('lo prescindible se nombra, sea palabra o verso entero, y se nota si además importa', () => {
  const { vs, d } = nuevo(), x = w(vs, 0, 'cose'); d.nec[x] = 'p'; d.imp[x] = 9; const p = planoDe(d, 'verso', vs[3].ws.map((q) => q.id), vs, vs.map((f) => f.l), true); d.nec[p.id] = 'p';
  const o = notar(ctx(d, vs)), s = o.find((q) => q.id === 'sobra'); assert.deepEqual(s.vs, [0, 3]); assert.match(s.t, /cose/); assert.ok(o.some((q) => q.id === 'choca'));
});
test('la pregunta cambia si se lee a otro autor; las observaciones van de más a menos', () => {
  const { vs, d } = nuevo(); vs.forEach((f) => { f.ten = 'igual'; }); const a = notar(ctx(d, vs)), b = notar(ctx(d, vs), { leyendo: true }), f = (l) => l.find((x) => x.id === 'llano').q; assert.notEqual(f(a), f(b)); assert.deepEqual(a.map((x) => x.peso), a.map((x) => x.peso).sort((x, y) => y - x));
});
test('los recorridos usan carriles que existen, tres como mucho, y dicen cuánto falta', () => {
  for (const r of RECORRIDOS) { assert.ok(r.carriles.length <= 3 && r.carriles.every((p) => TODAS.includes(p)), r.k); assert.match(r.p, /\?$/); }
  const { vs, d } = nuevo(); d.pla[vs[1].ws[0].id] = 'p'; const c = ctx(d, vs); assert.deepEqual(avanceDe(c, 'relieve'), { n: 1, de: 5 }); assert.deepEqual(avanceDe(c, 'tension'), { n: 0, de: 5 }); assert.equal(avanceDe(c, 'metrica'), null); assert.equal(medidas(c).tension.every((x) => x == null), true);
});
test('antes y después: qué verso es cuál', () => {
  const L = (id, t) => ({ id, ws: palabras(t) }), a = [L('1', 'La lluvia cose la casa'), L('2', 'sin hacer ruido'), L('3', 'mi madre dobla la ropa'), L('4', 'y calla')], b = [L('1', 'La lluvia cose la noche'), L('3', 'mi madre dobla la ropa'), L('9', 'todo es azul'), L('2', 'sin hacer ruido')];
  assert.deepEqual(alinear(a, b).map((f) => f.k).sort(), ['cambia', 'igual', 'movido', 'movido', 'nuevo', 'quitado']);
  assert.deepEqual(palabrasDif(['La', 'lluvia', 'cose'], ['La', 'nieve', 'cose']), [{ t: 'La', k: '=' }, { t: 'lluvia', k: '-' }, { t: 'nieve', k: '+' }, { t: 'cose', k: '=' }]);
  assert.deepEqual(alinear([], b).map((f) => f.k), Array(4).fill('nuevo')); assert.equal(alinear([L('x', 'La lluvia cose la casa')], [L('y', 'La lluvia cose la casa')])[0].k, 'igual');
});
test('el retrato junta lo que se mide y lo que se marcó', () => {
  const { vs, d } = nuevo(); d.pla[w(vs, 0, 'casa')] = 'p'; ['igual', 'sube', 'sube', 'baja', 'baja'].forEach((x, i) => { vs[i].ten = x; }); const r = retrato(ctx(d, vs)); assert.deepEqual([r.versos, r.cima, r.figuras], [5, 2, ['casa']]); assert.deepEqual(cambio(['a', 'b'], ['b', 'c']), { van: ['a'], vienen: ['c'] });
});
test('una nota sigue a su palabra, dice si ya no está, y no cuenta como cambio del poema', () => {
  const { vs, d } = nuevo(), h = huella(d); ponerNota(d, { id: 'q1', w: w(vs, 2, 'silla'), cita: 'silla', t: ' ¿de quién? ', firma: 'Ana', fecha: 2 }); ponerNota(d, { id: 'q2', l: 'L0', cita: 'La lluvia', t: 'bien', fecha: 1 }); ponerNota(d, { id: 'q3', t: 'el poema', fecha: 3 }); assert.equal(ponerNota(d, { id: 'q4', t: '  ' }), null);
  assert.deepEqual(ubicar(d.notas, vs).map((x) => [x.id, x.i, x.ido]), [['q3', null, false], ['q2', 0, false], ['q1', 2, false]]); assert.equal(ubicar(d.notas, vs.slice(0, 2)).at(-1).ido, true); assert.equal(huella(d), h);
});
test('la copia devuelta suma sus notas al mismo poema en vez de repetirlo; un avance no se las lleva', () => {
  const lin = (t) => ({ id: 'l' + t, va: [palabras(t).map((x, i) => ({ ...x, id: t + i }))], act: 0 }), d = completar({ pid: 'P', cid: 'C', titulo: 'x', lineas: [lin('uno'), lin('dos')] }), libro = {}; tomarOriginal(libro, d); const av = guardarAvance(libro, d, 1);
  const suyo = JSON.parse(JSON.stringify(d)); ponerNota(suyo, { id: 'm1', w: 'uno0', cita: 'uno', t: 'Probá "otro" <verbo>', firma: "O'Hara", fecha: 5 });
  const c = leerCopia(hacerCopia([suyo], {}, 1)); assert.equal(c.poemas[0].notas[0].firma, "O'Hara"); const cu = [{ id: 'C', doc: d }], r = sumarCopia(cu, libro, c, () => 'N', (t) => t); assert.deepEqual([cu.length, r.iguales, r.notas], [1, 1, 1]); assert.match(d.notas[0].t, /"otro" <verbo>/);
  assert.equal(sumarNotas(d, suyo.notas), 0); assert.equal(volverA(libro, d, av.id).notas.length, 1); assert.equal(libro.P.lista[0].doc.notas, undefined);
});
test('la lámina entra en su ancho y crece hacia abajo', () => {
  const medir = (t, f) => t.length * parseFloat(f.match(/(\d+)px/)[1]) * 0.5, d = { titulo: 'La costurera', autor: 'x', pregunta: '¿Dónde está el centro?', notas: ['Una observación larga que ocupa más de un renglón '.repeat(4)], versos: Array.from({ length: 3 }, (_, i) => ({ n: i + 1, sil: Array.from({ length: 11 }, () => ({ t: 'pun' })), blanco: i === 1 })), carriles: [{ nombre: 'Tensión', color: '#000', modo: 'linea', de: [[{ a: 0, b: 11, g0: 0, g: 1, t: 'Tensa' }], [], []] }, { nombre: 'Figura y fondo', color: '#000', modo: 'placa', filas: 2, de: [[{ a: 0, b: 2, t: 'figura', g: 1 }], [], []] }] };
  const L = componer(d, 1600, medir), L1 = componer({ ...d, versos: d.versos.slice(0, 1) }, 1600, medir); assert.ok(L.h > L1.h); for (const o of L.ops) { const x = o.k === 'l' ? Math.max(...o.ps.map((p) => p[0])) : o.x + (o.w || 0); assert.ok(x <= 1600 && x >= 0, JSON.stringify(o)); if (o.k === 't' && o.al === 'left') assert.ok(o.x + medir(o.t, o.font) <= 1600); assert.ok((o.y ?? 0) <= L.h); }
  assert.ok(partirTexto('uno dos tres', 40, '10px x', medir).length > 1); assert.match(entrar('palabralarguísima', 30, medir).t, /…$/);
});

test('el relato: funciones que se juntan, relato sin oponente y personaje que no vuelve', () => {
  const { vs, d } = nuevo(), m = w(vs, 1, 'madre'), r = w(vs, 1, 'ropa'); d.micro = [{ id: 'a', nombre: 'x', roles: { [m]: ['destinatario', 'sujeto'], [r]: ['objeto'] } }]; d.pers = [{ id: 'p', nombre: 'La madre' }]; d.per = { [m]: ['p'] };
  const o = notar(ctx(d, vs)); assert.deepEqual(['doblea', 'librea', 'sevap'].map((k) => o.find((x) => x.id === k)?.vs), [[1], [1], [1]]);
  d.micro[0].roles[w(vs, 3, 'frío')] = ['oponente']; d.per[w(vs, 4, 'color')] = ['p']; const q = ids(ctx(d, vs)); assert.ok(!q.includes('librea') && !q.includes('sevap'));
});
