import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hacerCopia, leerCopia, sumarCopia } from '../copia.js';
import { palabras } from '../motor.js';
import { completar } from '../capas.js';
import { guardarAvance, huella } from '../avances.js';

let n = 0; const nuevo = () => `n${n++}`;
const poema = (pid, t) => completar({ pid, titulo: 'La "casa" & el <río>', lineas: [{ id: 'l1', va: [palabras(t)], act: 0 }, { id: 'c', corte: true }], lengua: 'es' });
test('ida y vuelta: el poema, sus marcas y sus avances', () => {
  const d = poema('p1', 'La lluvia cose'), w = d.lineas[0].va[0][1].id, libro = {}; d.pla[w] = 'p'; guardarAvance(libro, d, 1);
  const c = leerCopia(hacerCopia([d], libro, 5)), cu = [], L = {}, r = sumarCopia(cu, L, c, nuevo, (t) => t); assert.equal(r.sumados.length, 1); assert.equal(huella(cu[0].doc), huella(d)); assert.equal(L.p1.lista.length, 1); assert.equal(cu[0].doc.titulo, 'La "casa" & el <río>');
  const otra = sumarCopia(cu, L, c, nuevo, (t) => t); assert.deepEqual([otra.iguales, otra.sumados.length, cu.length], [1, 0, 1]);
});
test('un poema que cambió no reemplaza al que está', () => {
  const a = poema('p1', 'La lluvia cose'), b = poema('p1', 'La lluvia canta'), cu = [{ id: 'x', doc: a }], L = {}; const antes = huella(a);
  const r = sumarCopia(cu, L, leerCopia(hacerCopia([b], {}, 1)), nuevo, (t) => `${t} (copia)`); assert.equal(r.distintos, 1); assert.equal(huella(cu[0].doc), antes); assert.match(cu[1].doc.titulo, /\(copia\)$/); assert.notEqual(cu[1].doc.pid, 'p1');
});
test('lo que no es una copia se rechaza; lo ajeno se limpia', () => {
  for (const t of ['', '{}', '[]', 'null', '{"partitura":1}', '{"partitura":1,"poemas":[{"lineas":[]}]}', '{"partitura":1,"poemas":[{"lineas":[{"id":"a","va":[[]],"act":3}]}]}']) assert.equal(leerCopia(t), null);
  const d = poema('p1', 'La lluvia'); d.isos = [{ id: 'x" onclick="alert(1)', nombre: '<b>', color: 'red"><img src=x>', valor: 1 }]; d.pla['w"<'] = 'p'; const tx = hacerCopia([d], {}, 1).replace('"pla":{', '"pla":{"__proto__":{"a":1},');
  const q = leerCopia(tx).poemas[0]; assert.doesNotMatch(q.isos[0].id + q.isos[0].color, /["<>]/); assert.equal(q.isos[0].nombre, '<b>'); assert.deepEqual(Object.keys(q.pla), []); assert.equal({}.a, undefined);
});
