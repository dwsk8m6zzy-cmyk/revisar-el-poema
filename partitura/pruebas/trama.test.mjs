import test from 'node:test';
import assert from 'node:assert/strict';
import { ecos, frases, palabras, rimas, verso } from '../motor.js';
import { completar } from '../capas.js';
import { extensiones } from '../forma.js';
import { esperas, fluidez, formas, gemelas, hilo, letras, nombreForma, orquestacion, recorrido, refuerzo, relacion, sinCruce } from '../trama.js';

function poema(ts, d = {}, por = []) {
  let estrofa = 0; const versos = [];
  ts.forEach((t) => { if (!t) { estrofa++; return; } const ws = palabras(t); versos.push({ ws, v: verso(ws), estrofa, ...por[versos.length] }); });
  extensiones(ts.filter(Boolean).map((t) => t.length)).forEach((e, i) => { versos[i].ext = e; });
  const vs = versos.map((f) => f.v), doc = completar(d), w = (t) => versos.flatMap((f) => f.ws).find((x) => x.t === t).id;
  return { c: { doc, versos, ecos: ecos(vs), rimas: rimas(vs), frases: frases(vs) }, w };
}
const isos = (c, w, o) => { c.doc.isos = Object.keys(o).map((k) => ({ id: k, nombre: k })); for (const k in o) for (const t of o[k].split(' ')) (c.doc.iso[w(t)] ||= []).push(k); };

test('hilo: el sol oscurecido por tu mirada', () => {
  const { c, w } = poema(['El sol oscurecido por tu mirada']);
  isos(c, w, { luz: 'sol', sombra: 'oscurecido', cuerpo: 'mirada' });
  c.doc.rel = [{ id: 1, a: w('mirada'), b: w('oscurecido'), tipo: 'causa' }];
  const h = hilo(c);
  assert.deepEqual([h.graf, h.sem], [2, 1]); assert.deepEqual(h.saltos.map((s) => s.rel.length), [0, 1]);
  assert.deepEqual(sinCruce(c), ['luz']);
});
test('hilo: compartir isotopía no es saltar', () => {
  const { c, w } = poema(['mar puerto casa']); isos(c, w, { agua: 'mar puerto', hogar: 'puerto casa' });
  assert.equal(hilo(c).graf, 1); assert.equal(orquestacion(c)[0].tipo, 'superposicion');
  assert.equal(hilo(poema(['mar']).c).graf, 0);
});
test('orquestación: alternancia, recurrencia, contrapunto y transformación recíproca', () => {
  const { c, w } = poema(['pared rostro', 'grieta arruga', 'nada', 'muro']);
  isos(c, w, { casa: 'pared grieta muro', cuerpo: 'rostro arruga' });
  const tipos = () => orquestacion(c).map((q) => q.tipo);
  assert.deepEqual(tipos(), ['alternancia', 'recurrencia']);
  assert.equal(orquestacion(c)[1].cambia, null);
  c.doc.val = { [w('pared')]: '+', [w('muro')]: '-' }; assert.equal(orquestacion(c)[1].cambia, true);
  c.doc.rel = [{ a: w('pared'), b: w('rostro'), tipo: 'oposicion' }, { a: w('grieta'), b: w('arruga'), tipo: 'transforma' }];
  assert.deepEqual(tipos(), ['alternancia', 'recurrencia', 'contrapunto']);
  c.doc.rel.push({ a: w('arruga'), b: w('muro'), tipo: 'transforma' }); assert.ok(tipos().includes('reciproca')); assert.deepEqual(sinCruce(c), []);
});
test('formas: letras y nombres', () => {
  assert.equal(letras('valencia', [1, 0, -1, 1, null]).join(''), 'a0ba·');
  assert.equal(letras('relevancia', [8, 9.2, 2]).join(''), 'aab');
  assert.equal(letras('tension', ['igual', 'sube', 'baja']).join(''), '0ab');
  const n = (s) => nombreForma([...s]);
  assert.deepEqual(['aaaa', 'abab', 'abba', 'aabb', 'aba', 'aaab', 'abca', 'abcd', 'abbb', 'a0a0', 'abac', 'a·b', 'cdcd'].map(n), ['igual siempre', 'alternada', 'envolvente', 'pareada', 'regreso', 'quiebre al final', 'vuelve al comienzo', 'siempre distinta', 'un solo cambio', 'alternada', '', '', 'alternada']);
});
test('formas: relación entre dos valores', () => {
  const r = (p, a, b) => relacion(p, a, b);
  assert.deepEqual([r('valencia', 1, -1), r('valencia', 1, 0), r('valencia', 0, 1), r('metrica', 7, 11), r('isos', 'a', 'a,b'), r('isos', 'a,b', 'b'), r('isos', 'a', 'b'), r('actos', 'x', 'x'), r('actos', null, 'x')],
    ['inversión', 'neutralización', 'aparición', 'aumentación', 'aumentación', 'disminución', 'diversión', 'repetición', null]);
});
test('formas por estrofa y carriles gemelos', () => {
  const { c } = poema(['uno', 'dos', '', 'tres', 'cuatro']), fs = formas(c, { tension: ['sube', 'baja', 'sube', 'baja'], enunciacion: ['yo', 'vos', 'yo', 'vos'], actos: ['x', 'x', 'x', 'x'] });
  assert.deepEqual(fs[0].estrofas.map((e) => e.ls.join('')), ['ab', 'ab']); assert.deepEqual(gemelas(fs), [{ forma: 'abab', ps: ['tension', 'enunciacion'] }]);
});
test('esperas: se cumplen, se desvían, quedan abiertas y se contienen', () => {
  const { c, w } = poema(['uno dos tres cuatro', 'cinco seis siete']), d = c.doc;
  d.fori = { [w('uno')]: 'ad', [w('dos')]: 'ad', [w('cinco')]: 'ad', [w('siete')]: 'at' };
  d.lazos = [{ id: 1, c: 'fori', a: w('uno'), b: w('cuatro'), esp: 'c' }, { id: 2, c: 'fori', a: w('dos'), b: w('tres'), esp: 'd' }];
  const e = esperas(c);
  assert.deepEqual(e.lista.map((q) => q.estado), ['cumplida', 'desviada', 'abierta']);
  assert.deepEqual([e.anidadas, e.paralelas, e.consecutivas], [1, 0, 2]); assert.deepEqual(e.viudas, [w('siete')]);
});
test('fluidez: cada hebra por su lado', () => {
  const { c, w } = poema(['la casa que', 'canta.', '', 'Llueve'], {}, [{ hist: { m: 1 } }, { hist: { m: 2 } }, { hist: { m: 5 } }]);
  isos(c, w, { hogar: 'casa' }); const [a, b] = fluidez(c);
  assert.equal(a.frase, true); assert.equal(a.relato, true); assert.equal(a.sentido, null); assert.equal(a.sonido, true);
  assert.deepEqual([b.frase, b.pagina, b.relato], [false, false, false]);
});
test('refuerzo y contraste', () => {
  const { c } = poema(['Cae.', 'y todo el largo invierno de la casa vacía', 'canta la lluvia otra vez'], {}, [{ ten: 'sube' }, { ten: 'sube' }, { ten: 'igual' }]), r = refuerzo(c);
  assert.deepEqual([r[0].refuerzan, r[0].contrastan], [['breve'], ['continuo']]); assert.deepEqual(r[1].contrastan, ['largo', 'continuo']); assert.equal(r[2].ten, null);
});
test('recorrido emocional', () => {
  assert.deepEqual(recorrido([{ n: 1, y: 30 }, { n: 2, y: 80 }, { n: 3, y: 75 }, { n: 4, y: -40 }, { n: 5, y: -10 }]).map((q) => q.tipo), ['ascendente', 'fluyente', 'contrastivo', 'descendente']);
});
