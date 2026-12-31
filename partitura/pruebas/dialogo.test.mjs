import { test } from 'node:test';
import assert from 'node:assert/strict';
import { vacio, poner } from '../mapa.js';
import { preguntas, diferencias } from '../dialogo.js';

const vs = ['Nadie pregunta por la', 'silla sola. Todo calla', 'y el hilo sigue, sigue', 'hasta cansarse.'].map((t, i) => ({ id: `v${i}`, cierraEstrofa: i === 3, ws: t.split(' ').map((x, j) => ({ id: `${i}${j}`, t: x.replace(/[.,]/g, ''), post: x.match(/[.,]$/)?.[0] || '' })) }));
const leve = (t) => /^(la|por|el|y|hasta)$/.test(t), con = (...qs) => qs.reduce((m, q) => poner(m, q, vs), vacio()), dice = (m, o) => preguntas(m, vs, { leve, ...o }).map((q) => [q.i, q.clase, q.w, q.hacer].filter((x) => x != null));

test('un mapa vacío no pregunta nada', () => assert.deepEqual(dice(vacio()), []));
test('una pausa larga en medio del verso, sin signo, propone probar el corte ahí', () => { assert.deepEqual(dice(con({ k: 'p', w: '01', n: 2 })), [[0, 'pausadentro', '01', 'cortar']]); assert.deepEqual(dice(con({ k: 'p', w: '11', n: 2 })), []); });
test('dos versos unidos: el corte no se oye', () => { assert.deepEqual(dice(con({ k: 's', v: 'v0' })), [[0, 'corteunido', '03', 'juntar']]); assert.deepEqual(dice(con({ k: 'u', a: '11', b: '12' })), [[1, 'signounido', '11']]); });
test('la voz que sube en un punto, o que cierra donde la frase sigue', () => { assert.deepEqual(dice(con({ k: 't', w: '11', d: 'sube' })), [[1, 'subepunto', '11']]); assert.deepEqual(dice(con({ k: 't', w: '13', d: 'baja' })), [[1, 'bajasinsigno', '13']]); assert.deepEqual(dice(con({ k: 't', w: '30', d: 'baja' })), []); });
test('el énfasis: demasiado, sobre una palabra leve, o lejos de un final débil', () => {
  assert.equal(dice(con(...['00', '01', '02'].map((w) => ({ k: 'e', w }))))[0][1], 'muchoenfasis'); assert.deepEqual(dice(con({ k: 'e', w: '01' })), [[0, 'finaldebil', '01']]); assert.deepEqual(dice(con({ k: 'e', w: '21' })), [[2, 'enfasisleve', '21']]);
});
test('el verso más alto del mapa y el que se busca más intenso', () => { const m = con({ k: 'f', a: '00', b: '03', x: 3, y: 3 }, { k: 'f', a: '20', b: '24', x: 1, y: 1 }); assert.deepEqual(dice(m, { busca: (v) => ({ v0: 2, v2: 9 })[v] ?? null }), [[0, 'cumbre', '00']]); assert.deepEqual(dice(m, { busca: (v) => ({ v0: 9, v2: 2 })[v] ?? null }), []); });
test('una sola por verso, la que más dice', () => assert.equal(preguntas(con({ k: 'p', w: '01', n: 2 }, { k: 'e', w: '03' }, { k: 's', v: 'v0' }), vs, { leve }).length, 1));
test('dos mapas: dónde se separan', () => {
  const a = con({ k: 'p', w: '01', n: 2 }, { k: 'f', a: '10', b: '13', x: 3, y: 3 }), b = con({ k: 'u', a: '01', b: '02' }, { k: 'f', a: '10', b: '13', x: 1, y: 1 }, { k: 't', w: '24', d: 'queda' });
  assert.deepEqual(diferencias(a, b, vs).map((d) => [d.i, d.clase, d.a, d.b]), [[0, 'pausa', 2, 'u'], [1, 'volumen', 3, 1], [2, 'cadencia', 0, 'queda']]); assert.deepEqual(diferencias(a, a, vs), []);
});
