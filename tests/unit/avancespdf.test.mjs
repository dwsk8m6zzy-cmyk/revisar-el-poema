import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import { FUENTES } from '../../js/entregapdf.js';
import { avancesPDF, avancesDistintos, huella, color, partir, nombreAvances } from '../../js/avancespdf.js';
import * as M from '../../js/model.js';

const R = new URL('../../', import.meta.url);
globalThis.self = globalThis;
for (const f of ['pdf-lib.min.js', 'fontkit.umd.min.js']) vm.runInThisContext(fs.readFileSync(new URL('js/vendor/' + f, R), 'utf8'), { filename: f });
const { PDFLib, fontkit } = globalThis;
const fuentes = Object.fromEntries(Object.entries(FUENTES).map(([k, f]) => [k, fs.readFileSync(new URL('fonts/' + f, R))]));

test('los guardados que no cambian nada no se repiten', () => {
  const d = M.normalize(M.createDoc('Bajo la tierra', { title: 'S' }));
  const d2 = M.clone(d);
  d2.marks = [{ id: 'm', type: 'resaltado', color: 'azul', ws: [d.cur[0].ws[0]] }];
  const saves = [{ n: 1, doc: d }, { n: 2, doc: M.clone(d) }, { n: 3, doc: d2 }, { n: 4, doc: M.clone(d) }];
  assert.deepEqual(avancesDistintos(saves, huella).map((s) => s.n), [1, 3, 4]);
});

test('colores de pantalla', () => {
  assert.deepEqual(color('#ff000080'), { r: 1, g: 0, b: 0, a: 128 / 255 });
  assert.deepEqual(color('rgba(0, 0, 255, 0.5)'), { r: 0, g: 0, b: 1, a: 0.5 });
  assert.equal(color('none'), null);
});

test('se parte entre versos', () => {
  assert.deepEqual(partir(500, [100, 200, 300, 400], 250), [[0, 200], [200, 400], [400, 500]]);
  assert.deepEqual(partir(100, [50], 250), [[0, 100]]);
});

test('el nombre lleva la fecha y el título', () => {
  assert.equal(nombreAvances('Mar / sal', '2026-12-17T10:00:00'), '2026-12-17 · Avances de «Mar - sal».pdf');
});

test('PDF: una página por avance, con texto, fondos y trazos', async () => {
  const escena = {
    ancho: 600, alto: 200, cortes: [40, 80],
    prims: [
      { k: 'rect', x: 10, y: 10, w: 60, h: 20, c: '#4a7fc1', a: 0.38 },
      { k: 'rect', x: 100, y: 10, w: 10, h: 10, c: '#c9a21a', redondo: true },
      { k: 'path', d: 'M0 0L20 10', m: [1, 0, 0, 1, 50, 50], borde: 'rgb(44, 110, 114)', grosor: 1.2, relleno: 'none', guiones: [4, 3] },
      { k: 'text', x: 10, base: 28, t: 'Bajo ↦ la tierra', f: 'lm', s: 19, c: 'rgb(29, 29, 31)' },
    ],
  };
  const bytes = await avancesPDF({ titulo: 'Semilla', anio: 2026, paginas: [{ titulo: 'Avance 1', sub: '17 de diciembre de 2026', escena }, { titulo: 'Avance 2', escena }] }, { PDFLib, fontkit, fuentes });
  const pdf = await PDFLib.PDFDocument.load(bytes);
  assert.equal(pdf.getPageCount(), 2);
  assert.equal(pdf.getTitle(), 'Avances de «Semilla»');
});

test('PDF: un poema largo sigue en otra página', async () => {
  const prims = Array.from({ length: 60 }, (_, i) => ({ k: 'text', x: 0, base: i * 40 + 30, t: 'verso ' + i, f: 'lm', s: 19, c: '#000' }));
  const escena = { ancho: 600, alto: 2400, cortes: prims.map((p) => p.base - 28), prims };
  const pdf = await PDFLib.PDFDocument.load(await avancesPDF({ titulo: 'Largo', paginas: [{ titulo: 'Avance 1', escena }] }, { PDFLib, fontkit, fuentes }));
  assert.ok(pdf.getPageCount() >= 3);
});

test('unir: las páginas de la lámina van al final de la devolución', async () => {
  const escena = { ancho: 600, alto: 100, cortes: [], prims: [{ k: 'text', x: 0, base: 30, t: 'verso', f: 'lm', s: 19, c: '#000' }] };
  const uno = await avancesPDF({ titulo: 'A', paginas: [{ titulo: 'Uno', escena }] }, { PDFLib, fontkit, fuentes });
  const dos = await avancesPDF({ titulo: 'B', paginas: [{ titulo: 'Dos', escena }, { titulo: 'Tres', escena }] }, { PDFLib, fontkit, fuentes });
  const { unirPDF } = await import('../../js/avancespdf.js');
  const pdf = await PDFLib.PDFDocument.load(await unirPDF(uno, dos, { PDFLib }));
  assert.equal(pdf.getPageCount(), 3);
  assert.equal(pdf.getTitle(), 'Avances de «A»');
});

test('avancesConAhora: lo de pantalla se suma solo si cambió después del último guardado', async () => {
  const { avancesConAhora } = await import('../../js/avancespdf.js');
  const f = (d) => d.v;
  const saves = [{ n: 1, doc: { v: 'a' } }, { n: 2, doc: { v: 'a' } }, { n: 3, doc: { v: 'b' } }];
  assert.deepEqual(avancesConAhora(saves, { v: 'b' }, f).map((x) => x.n ?? 'ahora'), [1, 3]);
  assert.deepEqual(avancesConAhora(saves, { v: 'c' }, f).map((x) => x.n ?? 'ahora'), [1, 3, 'ahora']);
  assert.deepEqual(avancesConAhora([], { v: 'c' }, f).map((x) => x.n ?? 'ahora'), ['ahora']);
});
