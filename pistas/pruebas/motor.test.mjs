import test from 'node:test';
import assert from 'node:assert/strict';
import { silabas, tonicaDe, acentosDe, verso, palabras, texto, reescribir, ecos, rimas } from '../motor.js';

const v = (t, aj) => verso(palabras(t), aj);

test('sílabas', () => {
  for (const x of ['llu-via', 'ca-jón', 'in-vier-no', 'rui-do', 'pa-ra-no-ia', 'ca-ca-hue-te', 'pro-hi-bir', 'dí-a', 'ha-bí-a-mos', 'cons-truir', 'trans-por-te',
    'pin-güi-no', 'gue-rra', 'que-rer', 'a-ho-ra', 'a-guar-dien-te', 'rey', 'ma-yo', 'ins-tan-te', 'a-brir', 'le-í-ais']) {
    const w = x.replaceAll('-', '');
    if (w === 'prohibir') { assert.deepEqual(silabas(w), ['prohi', 'bir']); continue; } // la h no impide el diptongo (RAE)
    assert.equal(silabas(w).join('-'), x);
  }
  assert.deepEqual(silabas('Lluvia'), ['Llu', 'via']);
});

test('acento de palabra', () => {
  const t = (w) => tonicaDe(silabas(w));
  assert.equal(t('casa'), 0); assert.equal(t('pared'), 1); assert.equal(t('cantan'), 0);
  assert.equal(t('estoy'), 1); assert.equal(t('pájaro'), 0); assert.equal(t('corazón'), 2);
  assert.deepEqual(acentosDe('lentamente'), [0, 2]);
  assert.deepEqual(acentosDe('la'), []);
});

test('el ejemplo de la conversación: cose / ata', () => {
  const a = v('La lluvia cose la casa a la noche'), b = v('La lluvia ata la casa a la noche');
  assert.equal(a.medida, 11); assert.deepEqual(a.acentos, [2, 4, 7, 10]);
  assert.equal(b.medida, 10); assert.deepEqual(b.acentos, [2, 3, 6, 9]);
  assert.deepEqual(ecos([a]).map((e) => e.f), ['k']);
  assert.deepEqual(ecos([b]), []);
});

test('endecasílabos conocidos', () => {
  for (const t of ['En tanto que de rosa y azucena', 'Cerrar podrá mis ojos la postrera', 'Polvo serán, mas polvo enamorado',
    'Érase un hombre a una nariz pegado', 'Un soneto me manda hacer Violante']) {
    assert.equal(v(t).medida, 11, t);
  }
});

test('octosílabos y final agudo o esdrújulo', () => {
  assert.equal(v('Verde que te quiero verde').medida, 8);
  assert.equal(v('Caminante, no hay camino').medida, 8);
  assert.equal(v('se hace camino al andar').medida, 8);
  assert.equal(v('dame un pájaro').ajuste, -1);
});

test('el poeta corrige: sinalefa y tónica', () => {
  const ws = palabras('La lluvia ata la casa');
  assert.equal(verso(ws, { union: { [ws[1].id]: false } }).medida, verso(ws).medida + 1);
  assert.deepEqual(verso(ws, { tonica: { [ws[1].id]: false } }).acentos, [3, 6]);
});

test('Garcilaso: el hiato de «mi alma» lo decide el lector', () => {
  const ws = palabras('Escrito está en mi alma vuestro gesto');
  assert.equal(verso(ws).medida, 10);
  assert.equal(verso(ws, { union: { [ws[3].id]: false } }).medida, 11);
});

test('rimas', () => {
  const r = rimas(['la mañana', 'el camino', 'la ventana', 'un vestido', 'el mar'].map((t) => v(t)));
  assert.deepEqual(r.map((x) => x.letra), ['a', 'b', 'a', 'b', '–']);
  assert.equal(r[0].clase, 'consonante'); assert.equal(r[1].clase, 'asonante');
});

test('reescribir conserva la identidad de lo que queda', () => {
  const a = palabras('La lluvia cose la casa, a la noche.'), b = reescribir(a, 'La lluvia ata la casa a la noche.');
  assert.equal(b.filter((w) => a.some((x) => x.id === w.id)).length, 7);
  assert.notEqual(b[2].id, a[2].id);
  assert.equal(texto(a), 'La lluvia cose la casa, a la noche.');
});

test('una palabra que vuelve desde otra variante recupera su identidad', () => {
  const a = palabras('La lluvia cose la casa'), b = reescribir(a, 'La lluvia ata la casa'), c = reescribir(b, 'La lluvia cose la casa', a);
  assert.deepEqual(c.map((w) => w.id), a.map((w) => w.id));
  assert.equal(new Set(reescribir(a, 'la la la la', a).map((w) => w.id)).size, 4);
});
