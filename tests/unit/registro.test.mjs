import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDoc } from '../../js/model.js';
import { strokeRegister } from '../../js/registro.js';

test('el Registro dice en palabras lo que se dibujó', () => {
  const d = createDoc('uno dos\ntres cuatro\ncinco seis\nsiete ocho');
  const L = d.cur.map((l) => l.id);
  const w = (i, j) => d.cur[i].ws[j];
  d.strokes.push(
    { id: 'a', type: 'nido', kind: 'corchete', la: L[0], lb: L[3], look: { h0: 'sube', h1: 'baja' }, tema: 'A' },
    { id: 'b', type: 'nido', kind: 'parentesis', la: L[1], lb: L[2], look: {}, tema: 'A1', relevancia: 'alta' },
    { id: 'c', type: 'conexion', w0: w(0, 1), w1: w(2, 1), look: { h0: 'ninguno', h1: 'vertice' } },
    { id: 'd', type: 'figura', shape: 'ovalo', ws: [w(3, 0)], look: {} },
    { id: 'e', type: 'sello', w: w(1, 0), sign: 'positivo', look: {}, tema: 'la casa' },
    { id: 'f', type: 'linea', w0: w(0, 0), w1: null, free: true, look: { h1: { texto: 'tesis' } } },
  );
  const r = strokeRegister(d);
  assert.deepEqual(r.lines.map((x) => x.text), [
    'A[↑ v1 … v4 ↓]^0',
    'v1 «dos» ⌒ v3 «seis»  — >',
    'v1 «uno» — «tesis» (punta libre)',
    'A1▲(v2 … v3)^1',
    'v2 ⊕ «tres» [la casa]',
    'v4 ◯(«siete»)',
  ]);
  assert.equal(r.themes, 'A(A1)');
});
