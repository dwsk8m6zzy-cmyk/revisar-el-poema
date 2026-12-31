import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../../js/model.js';
import * as K from '../../js/marcas.js';
import * as C from '../../js/convivio.js';

const texto = 'uno dos\ntres\n\n    cuatro cinco\nseis';
const ida = (t, volver) => '#poema=' + encodeURIComponent(t) + (volver != null ? '&volver=' + encodeURIComponent(volver) : '');

test('volverSeguro: solo rutas del sitio que empiezan por /convivio', () => {
  for (const ok of ['/convivio', '/convivio/h/123', '/convivio/h/123#x=1', '/convivio/h/123?a=b'])
    assert.equal(C.volverSeguro(ok), ok, ok);
  for (const no of ['https://otro.com', '//otro.com', '/otra-ruta', '/convivio.otro.com', '/convivioX', '/convivio/../admin',
    '/convivio/%2e%2e/admin', '/convivio//otro.com', '/convivio\\x', '/convivio/h 1', 'javascript:alert(1)', '', null])
    assert.equal(C.volverSeguro(no), '', String(no));
});

test('entrada: lee poema y volver del fragmento; sin poema, nada', () => {
  const e = C.entradaConvivio(ida(texto, '/convivio/h/123'));
  assert.equal(e.texto, texto);
  assert.equal(e.volver, '/convivio/h/123');
  assert.equal(C.entradaConvivio('#revisar&poema=hola+mundo&volver=%2Fconvivio').texto, 'hola mundo');
  assert.equal(C.entradaConvivio(ida('hola', 'https://otro.com')).volver, '');
  assert.equal(C.entradaConvivio('#p=abc'), null);
  assert.equal(C.entradaConvivio('#poema='), null);
  assert.equal(C.entradaConvivio(''), null);
});

test('version: conserva estrofas y sangría', () => {
  const d = M.createDoc(texto);
  assert.equal(C.version(d), texto);
  assert.equal(C.version(M.createDoc('a\n\n\n\nb\n\n')), 'a\n\nb');
});

test('marcas: resaltar, subrayar, tachar y notas, con el número de verso', () => {
  const d = M.createDoc(texto);
  const w = (v, i) => d.cur.filter(M.isVerse)[v - 1].ws[i];
  K.marcar(d, { type: 'resaltado', color: 'amarillo', ws: [w(1, 1)] });
  K.marcar(d, { type: 'subrayado', color: 'azul', ws: [w(3, 0)] });
  d.strokes = [{ id: 's1', type: 'tachar', ws: [w(4, 0)] }];
  d.notes = [{ id: 'n1', kind: 'nota', ws: [w(1, 0)], texto: 'Más concreto.' }, { id: 'n2', kind: 'nota', ws: [w(2, 0)], texto: 'Sobra.' }];
  const m = C.marcas(d);
  assert.deepEqual(m, [
    { verso: 1, palabra: 'dos', tipo: 'resaltar amarillo', nota: 'Más concreto.' },
    { verso: 2, palabra: '', tipo: 'nota', nota: 'Sobra.' },
    { verso: 3, palabra: 'cuatro', tipo: 'subrayar', nota: '' },
    { verso: 4, palabra: 'seis', tipo: 'tachar', nota: '' },
  ]);
});

test('vuelta: ida y vuelta completa, con las estrofas intactas', () => {
  const e = C.entradaConvivio(ida(texto, '/convivio/h/123'));
  const d = M.createDoc(e.texto);
  const u = C.vuelta(e.volver, d);
  assert.ok(u.startsWith('/convivio/h/123#'));
  const q = new URLSearchParams(u.split('#')[1]);
  assert.equal(q.get('version'), texto);
  assert.deepEqual(JSON.parse(q.get('marcas')), []);
  assert.equal(C.vuelta('https://otro.com', d), '');
  assert.equal(C.vuelta('/convivio/h/9#hoja=2', d).split('#')[1].split('&')[0], 'hoja=2');
});

test('llevar: texto, título y autor después del #; sin marcas; vuelta solo si es segura; vacío, null', () => {
  const d = M.createDoc('la sal\ndel mar', { title: 'Mar', author: 'Ana' });
  d.marks.push({ id: 'm', at: 1, type: 'resaltado', color: 'amarillo', ws: [d.cur[0].ws[0]] });
  const u = C.llevar(d);
  assert.equal(u.partitura, '/partitura/#texto=' + encodeURIComponent('la sal\ndel mar') + '&titulo=Mar&autor=Ana');
  assert.equal(u.convivio, '/convivio/#nuevo=' + encodeURIComponent('la sal\ndel mar') + '&titulo=Mar&autor=Ana');
  assert.ok(!/marcas|resaltado/.test(u.partitura + u.convivio), 'las marcas no viajan');
  const v = C.llevar(d, '/convivio/?g=1#h=2');
  assert.match(v.partitura, /^\/partitura\/#poema=.+&volver=/);
  assert.ok(!/volver=/.test(C.llevar(d, 'https://otro.sitio/convivio').partitura), 'una vuelta de afuera no viaja');
  assert.equal(C.llevar(M.createDoc('', {})), null);
});
