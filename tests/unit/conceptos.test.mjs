import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../../js/model.js';
import * as C from '../../js/conceptos.js';

const poema = () => { const d = M.createDoc('Bajo la tierra,\nbajo la sombra\nestá la semilla.'); M.setTitle(d, 'Semilla'); return d; };

test('titulillo y recuadro: necesitan palabras y un nombre', () => {
  const d = poema();
  assert.equal(C.agregarConcepto(d, { kind: 'titulillo', concepto: 'anafora', ws: [] }), null);
  assert.equal(C.agregarConcepto(d, { kind: 'titulillo', concepto: '  ', ws: [d.cur[0].ws[0]] }), null);
  assert.equal(C.agregarConcepto(d, { kind: 'rara', concepto: 'x', ws: [d.cur[0].ws[0]] }), null);
  const a = C.agregarConcepto(d, { kind: 'titulillo', concepto: 'anafora', ws: [d.cur[0].ws[0], d.cur[1].ws[0]] });
  const b = C.agregarConcepto(d, { kind: 'recuadro', concepto: ' ritmo  ternario ', ws: d.cur[2].ws });
  assert.ok(a && b);
  assert.equal(b.concepto, 'ritmo ternario');
  assert.equal(C.nombreConcepto('anafora'), 'anáfora');
  assert.equal(C.nombreConcepto('anafora', 'en'), 'anaphora');
  assert.equal(C.nombreConcepto('ritmo ternario'), 'ritmo ternario');
  const r = C.conceptosRegister(d);
  assert.deepEqual(r.map((x) => x.text), [
    'v1–v2 titulillo (anáfora): «Bajo» «bajo»',
    'v3 recuadro (ritmo ternario): «está» «la» «semilla.»',
  ]);
});

test('conexión: dos partes distintas, con sus versos', () => {
  const d = poema();
  assert.equal(C.agregarConcepto(d, { kind: 'conexion', concepto: 'contraste', ws: [d.cur[0].ws[2]] }), null);
  assert.equal(C.agregarConcepto(d, { kind: 'conexion', concepto: 'contraste', ws: [d.cur[0].ws[2]], ws2: [d.cur[0].ws[2]] }), null);
  C.agregarConcepto(d, { kind: 'conexion', concepto: 'contraste', ws: [d.tit.ws[0]], ws2: [d.cur[2].ws[2]] });
  const [x] = C.conceptosRegister(d);
  assert.equal(x.v, 0);
  assert.equal(x.text, 'v0 conexión (contraste) v3: «Semilla» — «semilla.»');
  assert.equal(x.ws.length, 2);
});

test('notas: texto obligatorio, numeradas en el orden del poema', () => {
  const d = poema();
  assert.equal(C.agregarConcepto(d, { kind: 'nota', texto: '  ', ws: [d.cur[1].ws[2]] }), null);
  const tarde = C.agregarConcepto(d, { kind: 'nota', texto: 'La sombra pide un adjetivo menos previsible.', ws: [d.cur[1].ws[2]] });
  const temprano = C.agregarConcepto(d, { kind: 'nota', concepto: 'imagen', texto: 'Muy bien elegida.', ws: [d.cur[0].ws[1], d.cur[0].ws[2]] });
  const nums = C.numerarNotas(d);
  assert.deepEqual(nums.map((x) => [x.n, x.id]), [[1, temprano.id], [2, tarde.id]]);
  assert.equal(nums[0].ultima, d.cur[0].ws[2]);
  const r = C.conceptosRegister(d).map((x) => x.text);
  assert.deepEqual(r, ['v1 nota 1 (imagen): «la» «tierra,». Muy bien elegida.', 'v2 nota 2: «sombra». La sombra pide un adjetivo menos previsible.']);
  assert.equal(C.renombrarConcepto(d, tarde.id, 'Otra idea.'), true);
  assert.equal(tarde.texto, 'Otra idea.');
  assert.equal(C.renombrarConcepto(d, tarde.id, '   '), false);
});

test('se quita como cualquier anotación y normalize limpia lo que no se puede dibujar', () => {
  const d = poema();
  const a = C.agregarConcepto(d, { kind: 'recuadro', concepto: 'isotopia', ws: [d.cur[0].ws[2], d.cur[1].ws[2]] });
  assert.equal(M.findAnnotation(d, a.id).kind, 'notes');
  d.notes.push({ kind: 'conexion', concepto: 'x', ws: ['w1'] }, { kind: 'nota', ws: ['w1'] }, { kind: 'titulillo', concepto: 'y', ws: [d.cur[0].ws[0]] }, null);
  const n = M.normalize(JSON.parse(JSON.stringify(d)));
  assert.equal(n.notes.length, 2);
  assert.equal(C.conceptosUsados(n).isotopia, 1);
  M.removeAnnotation(n, a.id);
  assert.equal(n.notes.some((x) => x.id === a.id), false);
});

test('contornoEscalera: una diagonal es una sola figura en escalera, sin cruzar los renglones', () => {
  // tres renglones de 20 de alto con 20 de blanco entre ellos; cada palabra corrida a la derecha
  const filas = [{ l: 0, r: 30, t: 0, b: 20 }, { l: 40, r: 70, t: 40, b: 60 }, { l: 80, r: 110, t: 80, b: 100 }];
  const [f, otra] = C.contornoEscalera(filas, { salto: 30 });
  assert.equal(otra, undefined);
  assert.equal(f.puntos.length, 12);
  // el borde derecho sale apenas termina el renglón de arriba; el izquierdo, justo antes del de abajo
  assert.deepEqual(f.puntos.slice(0, 4), [[0, 0], [30, 0], [30, 20], [70, 20]]);
  assert.ok(f.puntos.some(([x, y]) => x === 0 && y === 40) && f.puntos.some(([x, y]) => x === 40 && y === 40));
  // nada de la figura entra en un renglón fuera de su palabra: el punto medio de cada lado horizontal cae en un blanco
  for (let i = 0; i < f.puntos.length; i++) {
    const [a, b] = [f.puntos[i], f.puntos[(i + 1) % f.puntos.length]];
    if (a[1] !== b[1]) continue;
    const y = a[1];
    const dentro = filas.find((r) => y > r.t && y < r.b);
    assert.equal(dentro, undefined);
  }
  assert.match(f.d, /^M.*Z$/);
});

test('contornoEscalera: renglones iguales quedan en un rectángulo; los lejanos, aparte', () => {
  const [f] = C.contornoEscalera([{ l: 0, r: 50, t: 0, b: 20 }, { l: 0, r: 50, t: 40, b: 60 }], { salto: 30 });
  assert.deepEqual(f.puntos, [[0, 0], [50, 0], [50, 60], [0, 60]]);
  assert.equal(C.contornoEscalera([{ l: 0, r: 50, t: 0, b: 20 }, { l: 0, r: 50, t: 140, b: 160 }], { salto: 30 }).length, 2);
});

test('recuadros que comparten palabras: niveles como paréntesis anidados', async () => {
  const { nivelesRecuadros, NIVELES } = await import('../../js/conceptos.js');
  const words = {}; const ws = 'la luz de la luna a través del tronco de los Pinos'.split(' ').map((t, i) => { words['w' + i] = { t }; return 'w' + i; });
  const r = (id, a, z, at) => ({ id, at, kind: 'recuadro', concepto: 'isotopia', ws: ws.slice(a, z + 1) });
  const doc = { words, cur: [{ id: 'l1', ws }], notes: [r('a', 0, 4, 1), r('b', 1, 3, 2), r('c', 4, 8, 3), r('d', 6, 7, 4), r('e', 8, 11, 5), r('f', 9, 11, 6), r('g', 0, 11, 7)] };
  const { nivel, izq, der } = nivelesRecuadros(doc);
  assert.equal(nivel.get('b'), 0, 'el de adentro');
  assert.equal(nivel.get('a'), 1, 'el que lo contiene');
  assert.equal(nivel.get('c'), 2, 'cruza a uno de nivel 1');
  assert.equal(nivel.get('g'), NIVELES - 1, 'nunca más que el tope');
  assert.deepEqual(izq.get('w0'), ['a', 'g'], 'en la misma palabra, de adentro hacia afuera');
  assert.deepEqual(der.get('w11'), ['f', 'e', 'g']);
  assert.equal(nivelesRecuadros({ words, cur: [{ id: 'l1', ws }], notes: [] }).nivel.size, 0);
});
