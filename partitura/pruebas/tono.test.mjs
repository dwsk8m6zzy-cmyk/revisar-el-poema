import { test } from 'node:test';
import assert from 'node:assert/strict';
import { envolvente, aWav, contrastes, parecido } from '../voz.js';
import { entonacion, cadenciaEn, palabrasEn, medirTono, comoMapa, deWav, semitonos } from '../tono.js';

const T = 22050; let semilla = 11; const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
/** Una voz de mentira: varios armónicos, con la frecuencia que diga cada tramo. [[dur, hz desde, hz hasta, volumen]]; hz 0 es silencio. */
function cantar(ts, ruido = 0.002) { const o = []; let f = 0; for (const [d, a, b, v = 0.2] of ts) for (let i = 0; i < d * T; i++) { const hz = a * (b / (a || 1)) ** (i / (d * T)); f += (2 * Math.PI * (a ? hz : 0)) / T; let s = 0; if (a) for (let k = 1; k < 7; k++) s += Math.sin(f * k) / k ** 1.2; o.push(v * s * 0.5 * (a ? 0.75 + 0.25 * Math.sin((2 * Math.PI * i) / (T * 0.2)) : 0) + (azar() - 0.5) * ruido); } return Float32Array.from(o); }

test('sigue el tono de voces graves y agudas, y calla en el silencio', () => {
  for (const hz of [85, 120, 180, 240, 330]) { const h = entonacion(cantar([[0.3, 0, 0], [1, hz, hz], [0.3, 0, 0]]), T), en = h.slice(20, 60).filter(Boolean); assert.ok(en.length > 36, `${hz}: ${en.length}`); for (const x of en) assert.ok(Math.abs(semitonos(x) - semitonos(hz)) < 0.5, `${hz} → ${x}`); assert.ok(h.slice(0, 12).every((x) => !x)); }
});
test('con puro ruido no inventa', () => { const h = entonacion(Float32Array.from({ length: T * 2 }, () => (azar() - 0.5) * 0.3), T); assert.ok(h.filter(Boolean).length < 8, String(h.filter(Boolean).length)); });
test('oye si la voz sube, baja o queda', () => {
  const de = (a, b) => cadenciaEn(entonacion(cantar([[0.2, 0, 0], [0.8, 140, 140], [0.35, a, b], [0.3, 0, 0]]), T), 0.2, 1.35);
  assert.equal(de(140, 190), 'sube'); assert.equal(de(140, 100), 'baja'); assert.equal(de(140, 142), 'queda'); assert.equal(cadenciaEn(new Array(100).fill(0), 0, 1), null);
});
test('cada palabra en su momento: los silencios caen al final de una', () => {
  const p = palabrasEn({ a: 1, b: 3.5 }, [1, 2, 2, 3], [[1, 1.9], [2.5, 3.5]]); assert.equal(p.length, 4); assert.ok(Math.abs(p[1].b - 1.9) < 0.01 && Math.abs(p[2].a - 2.5) < 0.01, JSON.stringify(p)); assert.deepEqual(p.map((x) => x.suelta), [false, true, false, true]); assert.deepEqual(palabrasEn({ a: 9, b: 10 }, [1], [[1, 2]]), []);
});
test('la lectura se dice en los términos del mapa', () => {
  const m = cantar([[0.3, 0, 0], [0.5, 110, 110, 0.1], [0.5, 170, 170, 0.35], [0.5, 0, 0], [0.5, 170, 170, 0.35], [0.5, 110, 110, 0.1], [0.3, 0, 0]]), env = envolvente(m, T), hz = entonacion(m, T), lug = [{ a: 0.3, b: 1.3 }, { a: 1.8, b: 2.8 }], vs = [{ ws: ['a', 'b'], pal: [2, 2] }, { ws: ['c', 'd'], pal: [2, 2] }], q = comoMapa(hz, env, lug, vs);
  assert.ok(q.h[0].x < 1.5 && q.h[0].y > 2.5 && q.h[1].x > 2.5 && q.h[1].y < 1.5, JSON.stringify(q.h)); assert.ok(q.f[0].x < 1.8 && q.f[0].y > 2.4, JSON.stringify(q.f)); assert.deepEqual(q.p, { b: 0.5 });
  const t = medirTono(hz, env, lug, vs); assert.ok(t[0].tono[0] < 1.5 && t[0].tono[1] > 2.5 && t[0].claro > 0.7);
});
test('una línea al revés de la otra se nota; una plana no dice nada', () => { assert.ok(parecido([1, 2, 3], [1.2, 2, 2.8]) > 0.9); assert.ok(parecido([1, 2, 3], [2.8, 2, 1.2]) < -0.9); assert.equal(parecido([2, 2, 2], [1, 2, 3]), null); assert.equal(parecido([1, 3], [1, 3]), null); });
test('una grabación de antes se vuelve a leer', () => { const m = cantar([[0.2, 150, 150]]), q = deWav(aWav(m, T)); assert.equal(q.tasa, T); assert.ok(Math.abs(q.m[500] - m[500]) < 1e-3); assert.equal(deWav(new ArrayBuffer(100)), null); });
test('el mapa pide un final y la voz hace otro: se pregunta', () => {
  const x = (o) => ({ fuerza: 0.5, dentro: [], ritmo: 5, pausa: 0.3, ...o }), v = (m) => ({ cierre: 0, corte: false, signos: [0, 0, 0], pide: 0, busca: null, m: { p: [0, 0, 0], u: [], f: null, r: 0, s: false, ...m } });
  const c = (a, m) => contrastes([x(a)], [v(m)]).map((q) => [q.clase, q.j, q.pide, q.oye]);
  assert.deepEqual(c({ cad: [null, null, 'baja'] }, { t: [0, 0, 'sube'] }), [['cadencia', 2, 'sube', 'baja']]); assert.deepEqual(c({ cad: [null, null, 'sube'] }, { t: [0, 0, 'sube'] }), []); assert.deepEqual(c({ cad: [null, null, null] }, { t: [0, 0, 'sube'] }), []);
  assert.equal(c({ tono: [3, 2, 1] }, { h: [1, 2, 3] })[0][0], 'tonoreves'); assert.deepEqual(c({ tono: [1, 2, 3] }, { h: [1, 2, 3] }), []); assert.equal(c({ tono: [1.1, 1.2, 1.1] }, { h: [3, 3, 3] })[0][0], 'tonoalto'); assert.equal(c({ tono: [3, 2.9, 3] }, { h: [1, 1, 1] })[0][0], 'tonobajo');
});
