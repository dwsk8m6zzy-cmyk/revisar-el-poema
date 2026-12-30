import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HZ, envolvente, tramosDeVoz, ubicar, medir, contrastes, signo, aWav } from '../voz.js';

// una lectura simulada: cada verso, sus sílabas a cierto ritmo y volumen, y el silencio que sigue
let semilla = 7; const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
function leer(vs, antes = 0.6) {
  const e = Array.from({ length: Math.round(antes * HZ) }, () => 0.002 + azar() * 0.002), donde = [];
  for (const { sil, r = 5, vol = 0.1, p = 0.4, en = null } of vs) {
    const a = e.length / HZ; for (let s = 0; s < sil; s++) { const n = Math.round(HZ / r * (0.8 + azar() * 0.4)); for (let k = 0; k < n; k++) e.push(vol * (0.35 + 0.65 * Math.sin(Math.PI * (k + 0.5) / n)) * (0.85 + azar() * 0.3)); if (en && s + 1 === en[0]) for (let k = 0; k < en[1] * HZ; k++) e.push(0.003); }
    donde.push({ a, b: e.length / HZ }); for (let k = 0; k < p * HZ; k++) e.push(0.002 + azar() * 0.002);
  }
  return { e, donde };
}
const T = [11, 12, 11, 12, 11, 13, 11, 12].map((sil, i) => ({ sil, cierre: [1, 2, 0, 2, 2, 2, 0, 2][i], corte: i === 3, pal: [sil - 6, 3, 3], signos: [0, 0, 0] }));
const cerca = (x, donde, tol = 0.25) => donde.forEach((d, i) => assert.ok(Math.abs(x[i].a - d.a) < tol && Math.abs(x[i].b - d.b) < tol, `verso ${i + 1}: ${JSON.stringify(x[i])} y era ${JSON.stringify(d)}`));

test('ubica los versos con pausas parejas, irregulares y con silencios adentro', () => {
  let s = leer(T); cerca(ubicar(s.e, T), s.donde);
  s = leer(T.map((v, i) => ({ ...v, r: [5, 4, 6, 5, 3.5, 5, 6, 4][i], p: [0.3, 0.9, 0.2, 1.6, 0.5, 0.7, 0.25, 0][i], en: i === 4 ? [5, 0.8] : i === 1 ? [4, 0.4] : null }))); cerca(ubicar(s.e, T), s.donde);
});
test('si dos versos se leyeron de corrido, el corte cae cerca; con «empieza acá», justo ahí', () => {
  const s = leer(T.map((v, i) => ({ ...v, p: i === 2 ? 0 : 0.5 }))), x = ubicar(s.e, T); assert.ok(Math.abs(x[3].a - s.donde[3].a) < 0.6, `${x[3].a} ${s.donde[3].a}`);
  const y = ubicar(s.e, T, [], { 3: s.donde[3].a }); assert.ok(Math.abs(y[3].a - s.donde[3].a) < 1e-6); cerca(y, s.donde, 0.4);
});
test('sin voz no inventa versos', () => { assert.equal(ubicar(Array.from({ length: 300 }, () => 0.002), T), null); assert.deepEqual(tramosDeVoz([]), []); });
test('mide pausas, fuerza y el lugar del silencio en el verso', () => {
  const s = leer(T.map((v, i) => ({ ...v, vol: i === 5 ? 0.3 : i === 2 ? 0.03 : 0.12, p: i === 1 ? 1 : 0.4, en: i === 4 ? [5, 0.8] : null }))), m = medir(s.e, ubicar(s.e, T), T);
  assert.equal(m[5].fuerza, 1); assert.equal(m[2].fuerza, 0); assert.ok(Math.abs(m[1].pausa - 1) < 0.15); assert.equal(m[7].pausa, null); assert.equal(m[4].dentro.length, 1); assert.equal(m[4].dentro[0].j, 0); assert.ok(Math.abs(m[4].dentro[0].d - 0.8) < 0.15);
});
test('pregunta donde voz, texto y búsqueda se separan', () => {
  const vs = T.map((v, i) => ({ ...v, pide: i === 2 ? 1 : 0, busca: i === 7 ? 9 : 3 })), s = leer(T.map((v, i) => ({ ...v, vol: i === 5 ? 0.3 : i === 2 ? 0.03 : i === 7 ? 0.05 : 0.12, p: i === 6 ? 1.3 : i === 5 ? 0.05 : 0.4, en: i === 4 ? [5, 0.8] : null })));
  const c = Object.fromEntries(contrastes(medir(s.e, s.donde, T), vs).map((x) => [x.i, x])); assert.equal(c[2].clase, 'pidemas'); assert.equal(c[4].clase, 'cortedentro'); assert.equal(c[4].j, 0); assert.equal(c[5].clase, 'delargo'); assert.equal(c[6].clase, 'sesuspende'); assert.equal(c[7].clase, 'cima'); assert.equal(c[7].otro, 5); assert.equal(c[0], undefined);
});
test('envolvente, signos y archivo de audio', () => {
  const m = Float32Array.from({ length: 22050 }, (_, i) => (i < 11025 ? 0 : 0.5 * Math.sin(i / 10))), e = envolvente(m, 22050); assert.equal(e.length, HZ); assert.equal(e[5], 0); assert.ok(Math.abs(e[40] - 0.354) < 0.02);
  assert.deepEqual(['.', ',', '', '?»'].map(signo), [2, 1, 0, 2]); assert.equal(aWav(m, 22050).byteLength, 44 + 44100);
});
