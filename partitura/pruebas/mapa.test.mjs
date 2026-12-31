import test from 'node:test';
import assert from 'node:assert/strict';
import { vacio, hayMapa, nivelEn, reconocer, poner, queCubre, desdeSignos, pideVerso, unidas, desunir, parecidas } from '../mapa.js';
import { contrastes } from '../voz.js';

// dos versos de cuatro palabras, letra de 20: palabras de 60 con 10 entre medio
const R = [0, 1].map((n) => ({ v: `v${n}`, em: 20, b0: 30 + n * 58, b1: 57 + n * 58, y0: 8 + n * 58, y1: 66 + n * 58, fin: true, ws: [0, 1, 2, 3].map((i) => ({ w: `${n}${i}`, x0: i * 70, x1: i * 70 + 60 })) }));
const vs = R.map((r) => ({ id: r.v, ws: r.ws.map((z) => ({ id: z.w })) })), azar = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647 - 0.5) * 2; })();
/** Un trazo con temblor de mano. */
const T = (...ps) => ps.slice(1).flatMap((q, k) => Array.from({ length: 16 }, (_, i) => { const a = ps[k], t = i / 15; return { x: a[0] + (q[0] - a[0]) * t + azar() * 0.9, y: a[1] + (q[1] - a[1]) * t + azar() * 0.9 }; }));
const que = (...ps) => reconocer(T(...ps), R);

test('arriba del verso, el volumen: la altura dice cuánto', () => {
  assert.deepEqual([32, 22, 10].map((y) => nivelEn(y, R[0])), [1, 2, 3]);
  assert.deepEqual(que([2, 22], [268, 21]), [{ k: 'f', v: 'v0', a: '00', b: '03', x: 2, y: 2 }]);
  assert.deepEqual(que([2, 10], [268, 32]), [{ k: 'f', v: 'v0', a: '00', b: '03', x: 3, y: 1 }]); // comienza fuerte
  assert.deepEqual(que([128, 10], [2, 32]), [{ k: 'f', v: 'v0', a: '00', b: '01', x: 1, y: 3 }]); // de derecha a izquierda vale igual
});
test('una línea que pasa el final dice también el tono', () => assert.deepEqual(que([2, 22], [268, 22], [300, 8]).map((q) => [q.k, q.d ?? q.y]), [['f', 2], ['t', 'sube']]));
test('una barra es una pausa, donde esté más cerca', () => {
  assert.deepEqual(que([66, 26], [64, 62]), [{ k: 'p', w: '00', n: 1 }]); assert.deepEqual(que([275, 84], [276, 118]), [{ k: 'p', w: '13', n: 1 }]);
  assert.deepEqual(que([134, 28], [135, 60], [141, 29]), [{ k: 'p', w: '01', n: 1 }]); // un solo trazo es una sola barra, aunque tiemble o vuelva
  assert.deepEqual(que([150, 28], [124, 60]), [{ k: 'p', w: '01', n: 1 }]); // inclinada
  const tiembla = Array.from({ length: 90 }, (_, i) => ({ x: 134 + azar() * 2, y: 28 + i * 0.36 + azar() * 2 })); assert.deepEqual(reconocer(tiembla, R), [{ k: 'p', w: '01', n: 1 }]);
  const m = vacio(), barra = (x) => { const q = reconocer(T([x, 28], [x, 60]), R, m); q.forEach((z) => poner(m, z, vs)); return m.p['01']; }; assert.deepEqual([barra(134), barra(143), barra(130)], [1, 2, 1]);
});
test('después de la última palabra, el tono', () => { assert.equal(que([262, 48], [290, 30])[0].d, 'sube'); assert.equal(que([262, 38], [290, 54])[0].d, 'baja'); assert.deepEqual(que([262, 44], [292, 45]), [{ k: 't', w: '03', d: 'queda' }]); });
test('sobre las palabras, la velocidad; debajo o alrededor, el énfasis', () => {
  assert.deepEqual(que([4, 45], [268, 46]), [{ k: 'r', v: 'v0', a: '00', b: '03', d: 'rapida' }]);
  assert.equal(que(...Array.from({ length: 9 }, (_, i) => [4 + i * 28, i % 2 ? 50 : 40]))[0].d, 'lenta');
  assert.deepEqual(que([72, 60], [128, 61]), [{ k: 'e', w: '01' }]); assert.deepEqual(que([72, 44], [100, 28], [132, 44], [100, 62], [73, 46]), [{ k: 'e', w: '01' }]);
});
test('del final de un verso al comienzo del otro: sin cortar', () => assert.deepEqual(que([266, 46], [285, 66], [180, 84], [10, 102]), [{ k: 's', v: 'v0' }]));
test('un toque no es una marca', () => assert.deepEqual(que([60, 40], [62, 41]), []));

test('un trazo nuevo recorta al anterior, y una pausa al final quita el «sin cortar»', () => {
  const m = vacio(); assert.equal(hayMapa(m), false); poner(m, { k: 'f', v: 'v0', a: '00', b: '03', x: 1, y: 3 }, vs); poner(m, { k: 'f', v: 'v0', a: '01', b: '02', x: 2, y: 2 }, vs);
  assert.deepEqual(m.f.map((q) => [q.a, q.b, q.x, q.y]), [['00', '00', 1, 3], ['03', '03', 3, 3], ['01', '02', 2, 2]]); assert.equal(queCubre(m.f, ['00', '01', '02', '03'], '02').x, 2);
  poner(m, { k: 'p', w: '03', n: 1 }, vs); poner(m, { k: 's', v: 'v0' }, vs); assert.equal(m.p['03'], undefined); poner(m, { k: 'p', w: '03', n: 1 }, vs); assert.equal(m.s.v0, undefined);
});
test('la puntuación da un punto de partida', () => {
  const m = desdeSignos([{ id: 'a', ws: [{ id: '1', t: 'Quién', pre: '¿' }, { id: '2', t: 'llama', post: '?' }] }, { id: 'b', ws: [{ id: '3', t: 'Vino', pre: '¿' }, { id: '4', t: 'ayer', post: '?' }] }, { id: 'c', ws: [{ id: '5', t: 'el', post: '' }] }, { id: 'd', ws: [{ id: '6', t: 'mar', post: ',' }, { id: '7', t: 'solo', post: '…' }] }]);
  assert.deepEqual(m.t, { 2: 'baja', 4: 'sube', 7: 'queda' }); assert.deepEqual(m.p, { 2: 2, 4: 2, 6: 1, 7: 2 }); assert.deepEqual(m.s, { c: 1 });
});
test('lo que pide el mapa se compara con la voz', () => {
  const m = vacio(); poner(m, { k: 'f', v: 'v0', a: '00', b: '03', x: 3, y: 3 }, vs); poner(m, { k: 'p', w: '01', n: 1 }, vs); poner(m, { k: 'r', v: 'v1', a: '10', b: '12', d: 'lenta' }, vs);
  assert.deepEqual(pideVerso(m, vs[0]), { p: [0, 1, 0, 0], f: 3, r: 0, s: false, u: [false, false, false] }); assert.equal(pideVerso(m, vs[1]).r, -1);
  const voz = (fuerza, dentro = [], ritmo = 5, pausa = 0.3) => ({ fuerza, dentro, ritmo, pausa }), signos = [0, 0, 0, 0], vacia = { p: signos, f: null, r: 0, s: false };
  const c = (a, z) => contrastes(a, z.map((x) => ({ cierre: 0, corte: false, signos, pide: 0, busca: null, m: { ...vacia, ...x } }))).map((q) => [q.i, q.clase]);
  assert.deepEqual(c([voz(0.1), voz(0.5), voz(1)], [{ f: 3 }, {}, { f: 1 }]), [[0, 'mapaalto'], [2, 'mapabajo']]);
  assert.deepEqual(c([voz(0.5), voz(0.6, [{ j: 1, d: 0.5 }]), voz(0.4)], [{ p: [0, 1, 0, 0] }, { p: [0, 1, 0, 0] }, {}]), [[0, 'faltapausa']]);
  assert.deepEqual(c([voz(0.5, [], 7), voz(0.6, [], 3), voz(0.4, [], 5, 0.9)], [{ r: -1 }, { r: 1 }, { s: true }]), [[0, 'mapalento'], [1, 'maparapido'], [2, 'nosigue']]);
});

const onda = (x0, x1, y, n = 8) => Array.from({ length: n + 1 }, (_, i) => [x0 + ((x1 - x0) * i) / n, y + (i % 2 ? 5 : -5)]);
test('ondas que se estiran, acelera; una línea que se ondula, frena; en cualquiera de los dos sentidos de la mano', () => {
  assert.equal(que(...onda(4, 130, 45), [268, 46])[0].d, 'acelera'); assert.equal(que([4, 45], [138, 46], ...onda(140, 268, 45))[0].d, 'frena');
  assert.equal(que([268, 45], [134, 46], ...onda(132, 4, 45))[0].d, 'acelera'); assert.equal(que(...onda(4, 268, 45, 12))[0].d, 'lenta'); assert.equal(que([4, 45], [268, 46])[0].d, 'rapida');
});
test('un trazo que sube y baja se guarda entero, con el lugar donde dobla', () => {
  const [q, ...mas] = que([2, 32], [105, 8], [268, 32]); assert.equal(mas.length, 0); assert.deepEqual([q.a, q.b, q.x, q.y, q.c.length], ['00', '03', 1, 1, 1]); assert.ok(Math.abs(q.c[0][0] - 1.5) < 0.4 && q.c[0][1] > 2.7);
});
// el poema acostado: los dos versos en un solo renglón, con un hueco de 50 entre uno y otro
const F = [{ v: null, em: 20, b0: 80, b1: 107, y0: -18, y1: 130, fin: false, fila: true, ws: [0, 1].flatMap((n) => [0, 1, 2, 3].map((i) => ({ w: `${n}${i}`, v: `v${n}`, fin: i === 3, x0: n * 330 + i * 70, x1: n * 330 + i * 70 + 60 }))) }], fila = (...ps) => reconocer(T(...ps), F);
test('acostado, un regulador abarca varios versos', () => {
  assert.deepEqual(fila([2, 74], [590, 38]), [{ k: 'f', v: 'v0', a: '00', b: '13', x: 1, y: 3 }]);
  assert.deepEqual(fila([144, 95], [450, 96]), [{ k: 'r', v: 'v0', a: '02', b: '11', d: 'rapida' }]); assert.deepEqual(fila([144, 119], [450, 120]), [{ k: 'r', v: 'v0', a: '02', b: '11', d: 'rapida' }]);
});
test('acostado, la altura de la punta no depende de cuántos puntos tenga el trazo', () => {
  const ps = [...T([2, 74], [590, 38]), ...Array.from({ length: 80 }, (_, i) => ({ x: 590, y: 38 }))]; assert.deepEqual(reconocer(ps, F).map((q) => [q.x, q.y]), [[1, 3]]);
});
test('acostado, en el hueco entre dos versos van el tono, la pausa y el sin cortar', () => {
  assert.deepEqual(fila([275, 98], [312, 82]), [{ k: 't', w: '03', d: 'sube' }]); assert.deepEqual(fila([284, 78], [285, 112]), [{ k: 'p', w: '03', n: 1 }]); assert.deepEqual(fila([262, 104], [300, 112], [345, 104]), [{ k: 'u', a: '03', b: '10' }]);
});
test('una marca que cruza versos se recorta, se borra y se reparte entre ellos', () => {
  const m = vacio(); poner(m, { k: 'f', a: '00', b: '13', x: 1, y: 3 }, vs); assert.ok(pideVerso(m, vs[0], vs).f < pideVerso(m, vs[1], vs).f); assert.equal(m.f[0].v, 'v0');
  poner(m, { k: 'r', a: '02', b: '11', d: 'acelera' }, vs); poner(m, { k: 'e', w: '10' }, vs); poner(m, { k: 's', v: 'v0' }, vs); poner(m, { k: 'x', a: '03', b: '10' }, vs);
  assert.deepEqual(m.f.map((q) => [q.v, q.a, q.b]), [['v0', '00', '02'], ['v1', '11', '13']]); assert.deepEqual(m.r.map((q) => [q.a, q.b]), [['02', '02'], ['11', '11']]); assert.deepEqual([m.e, m.s], [{}, {}]);
});

test('acostado, una cordillera es una sola línea: cada cumbre y cada valle en su lugar', () => {
  const [q, ...mas] = fila([2, 74], [150, 40], [260, 70], [430, 38], [590, 72]); assert.equal(mas.length, 0); assert.deepEqual([q.k, q.a, q.b, q.c.length], ['f', '00', '13', 3]);
  assert.ok(q.c[0][1] > 2.6 && q.c[1][1] < 1.5 && q.c[2][1] > 2.6, JSON.stringify(q)); const alreves = fila([590, 72], [430, 38], [260, 70], [150, 40], [2, 74])[0]; assert.ok(Math.abs(alreves.c[1][0] - q.c[1][0]) < 0.3);
});
test('acostado, cada franja es lo suyo: arriba el tono, después el volumen, debajo la velocidad', () => {
  const [q] = fila([2, 18], [300, -12], [590, 18]); assert.deepEqual([q.k, q.x, q.y, q.c.length], ['h', 1, 1, 1]);
  assert.equal(fila(...onda(4, 260, 118, 12))[0].d, 'lenta'); assert.equal(fila(...onda(4, 260, 118, 10), [500, 118])[0].d, 'acelera');
  assert.deepEqual(fila([72, 112], [128, 112]), [{ k: 'e', w: '01' }]); assert.equal(fila([130, 74], [142, 40])[0].k, 'f'); assert.deepEqual(fila([134, 50], [135, 112]), [{ k: 'p', w: '01', n: 1 }]);
});
test('ondas, recta y ondas: tres velocidades seguidas', () => {
  assert.deepEqual(fila(...onda(4, 190, 118, 10), [400, 118], ...onda(410, 590, 118, 10)).map((q) => q.d), ['lenta', 'rapida', 'lenta']);
});
test('una pausa al lado de otra es otra pausa, no una doble', () => {
  const C = [{ ...R[0], ws: [{ w: '00', x0: 0, x1: 60 }, { w: '01', x0: 66, x1: 74 }, { w: '02', x0: 80, x1: 140 }, { w: '03', x0: 150, x1: 200 }] }], m = vacio(); m.p['00'] = 1; assert.deepEqual(reconocer(T([77, 28], [77, 60]), C, m), [{ k: 'p', w: '01', n: 1 }]);
});
test('una cordillera se corta, se borra por franja y se compara con la voz', () => {
  const m = vacio(); poner(m, { k: 'f', a: '00', b: '13', x: 1, y: 1, c: [[4, 3]] }, vs); poner(m, { k: 'h', a: '00', b: '13', x: 2, y: 3 }, vs); assert.ok(Math.abs(pideVerso(m, vs[0], vs).f - 2) < 0.01);
  poner(m, { k: 'x', a: '01', b: '01', solo: 'f' }, vs); assert.deepEqual(m.f, [{ v: 'v0', a: '00', b: '00', x: 1, y: 1.5 }, { v: 'v0', a: '02', b: '13', x: 2, y: 1, c: [[2, 3]] }]); assert.equal(m.h.length, 1); poner(m, { k: 'x', a: '00', b: '13' }, vs); assert.equal(hayMapa(m), false);
});

test('una curva por debajo une dos palabras, también dentro de un verso', () => {
  assert.deepEqual(que([30, 44], [65, 58], [100, 44]), [{ k: 'u', a: '00', b: '01' }]); assert.deepEqual(que([240, 44], [170, 60], [100, 44]), [{ k: 'u', a: '01', b: '03' }]);
  assert.deepEqual(fila([30, 98], [100, 114], [170, 98]), [{ k: 'u', a: '00', b: '02' }]); assert.equal(que([4, 45], [268, 46])[0].k, 'r');
});
test('lo unido y las pausas no conviven; las uniones que se tocan son una', () => {
  const m = vacio(); poner(m, { k: 'p', w: '00', n: 1 }, vs); poner(m, { k: 'u', a: '02', b: '00' }, vs); assert.deepEqual([m.p, m.u], [{}, [{ a: '00', b: '02' }]]); assert.ok(hayMapa(m));
  poner(m, { k: 'u', a: '02', b: '10' }, vs); assert.deepEqual(m.u, [{ a: '00', b: '10' }]); assert.deepEqual([pideVerso(m, vs[0], vs).u, pideVerso(m, vs[0], vs).s, pideVerso(m, vs[1], vs).u], [[true, true, true], true, [false, false, false]]);
  poner(m, { k: 'p', w: '01', n: 1 }, vs); assert.deepEqual(m.u, [{ a: '00', b: '01' }, { a: '02', b: '10' }]); assert.equal(unidas(m, vs, '00', '02'), false); desunir(m, vs, '00', '01'); poner(m, { k: 'x', a: '03', b: '03' }, vs); assert.deepEqual(m.u, []);
  poner(m, { k: 'u', a: '03', b: '10' }, vs); assert.deepEqual([m.u, m.s], [[], { v0: 1 }]); poner(m, { k: 't', w: '03', d: 'baja' }, vs); assert.deepEqual(m.s, {});
});
test('si la voz separa lo que iba unido, se pregunta', () => {
  const x = (dentro) => ({ fuerza: 0.5, dentro, ritmo: 5, pausa: 0.3 }), v = { cierre: 0, corte: false, signos: [0, 0, 0, 0], pide: 0, busca: null, m: { p: [0, 0, 0, 0], u: [false, true, false], f: null, r: 0, s: false } };
  assert.deepEqual(contrastes([x([{ j: 1, d: 0.3 }])], [v]).map((q) => [q.clase, q.j]), [['separa', 1]]); assert.deepEqual(contrastes([x([{ j: 0, d: 0.3 }])], [v]), []);
});

test('una línea que atraviesa una palabra es su cadencia; sobre el verso sigue siendo volumen, y debajo, énfasis', () => {
  for (const q of [que, fila]) { const y = q === que ? 0 : 54, t = (d) => [{ k: 't', w: '01', d }];
    assert.deepEqual(q([75, 56 + y], [125, 32 + y]), t('sube')); assert.deepEqual(q([125, 32 + y], [75, 56 + y]), t('sube')); assert.deepEqual(q([75, 32 + y], [125, 56 + y]), t('baja')); assert.deepEqual(q([72, 45 + y], [128, 45 + y]), t('queda')); assert.deepEqual(q([72, 58 + y], [128, 59 + y]), [{ k: 'e', w: '01' }]); }
  assert.equal(que([75, 26], [125, 27])[0].k, 'f'); assert.equal(que([130, 30], [142, 60])[0].k, 'p'); assert.equal(que([72, 45], [200, 45])[0].d, 'rapida');
});
test('lo parecido a un trazo se ofrece sin repetirlo', () => {
  assert.deepEqual(parecidas({ k: 't', w: '01', d: 'sube' }, vs).map((x) => x.d || x.k), ['baja', 'queda', 'p']); assert.deepEqual(parecidas({ k: 'r', a: '00', b: '02', d: 'rapida' }, vs).map((x) => x.d || x.k), ['lenta', 'u']); assert.deepEqual(parecidas({ k: 'f', a: '00', b: '02', x: 1, y: 3 }, vs), []);
});
test('un poema con estrofas: los blancos no traban lo que el mapa pide a cada verso', () => {
  const vs = [{ id: 'a', ws: [{ id: 'a0' }, { id: 'a1' }] }, { corte: true }, { id: 'b', ws: [{ id: 'b0' }, { id: 'b1' }] }], m = poner(vacio(), { k: 'u', a: 'a0', b: 'a1' }, vs.filter((v) => !v.corte));
  assert.deepEqual(pideVerso(m, vs[0], vs).u, [true]); assert.equal(pideVerso(m, vs[0], vs).s, false); assert.deepEqual(pideVerso(m, vs[2], vs).u, [false]);
});
