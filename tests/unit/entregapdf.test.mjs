import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import { entregaPDF, nombrePDF, FUENTES } from '../../js/entregapdf.js';
import E from '../../docs/entrega/semilla.mjs';

const R = new URL('../../', import.meta.url);
// pdf-lib y fontkit son UMD, como se cargan en el navegador: quedan en globalThis
globalThis.self = globalThis;
for (const f of ['pdf-lib.min.js', 'fontkit.umd.min.js']) vm.runInThisContext(fs.readFileSync(new URL('js/vendor/' + f, R), 'utf8'), { filename: f });
const { PDFLib, fontkit } = globalThis;
const fuentes = Object.fromEntries(Object.entries(FUENTES).map(([k, f]) => [k, fs.readFileSync(new URL('fonts/' + f, R))]));

test('el PDF de la devolución: cuatro páginas A4, título y fuentes incrustadas', async () => {
  const bytes = await entregaPDF(E, { PDFLib, fontkit, fuentes });
  const pdf = await PDFLib.PDFDocument.load(bytes);
  assert.equal(pdf.getPageCount(), 4);
  assert.deepEqual(pdf.getPage(0).getSize(), { width: 595.28, height: 841.89 });
  assert.equal(pdf.getTitle(), 'Devolución de «Semilla»');
  const BF = PDFLib.PDFName.of('BaseFont');
  const base = pdf.context.enumerateIndirectObjects().map(([, o]) => o instanceof PDFLib.PDFDict && o.get(BF)?.toString()).filter(Boolean).join(' ');
  for (const f of ['LMRoman17-Regular', 'LMRoman12-Italic', 'Outfit', 'DejaVuSans']) assert.ok(base.includes(f), f);
});

test('un poema largo y sin lectura sigue en otra página, sin cortar nada', async () => {
  const largo = { ...E, lectura: '', marcas: [], antes: Array.from({ length: 70 }, (_, i) => `verso ${i + 1} del inicio`), despues: Array.from({ length: 70 }, (_, i) => `[[verso]] ${i + 1} del final`) };
  const pdf = await PDFLib.PDFDocument.load(await entregaPDF(largo, { PDFLib, fontkit, fuentes }));
  assert.ok(pdf.getPageCount() >= 5);
});

test('nombre del archivo: fecha y título, sin barras', () => {
  assert.equal(nombrePDF({ fecha: '2026-12-16T12:00:00', titulo: 'Sal / mar' }), '2026-12-16 · Devolución de «Sal - mar».pdf');
});

test('las horquillas de expansión y condensación se dibujan con su fuente', async () => {
  const n = { ...E.notas[0], recurso: 'Condensación', texto: 'operador \u{1D193} y \u{1D192}, integración ⋈.' };
  const pdf = await PDFLib.PDFDocument.load(await entregaPDF({ ...E, notas: [n, ...E.notas.slice(1)] }, { PDFLib, fontkit, fuentes }));
  const BF = PDFLib.PDFName.of('BaseFont');
  const base = pdf.context.enumerateIndirectObjects().map(([, o]) => o instanceof PDFLib.PDFDict && o.get(BF)?.toString()).filter(Boolean).join(' ');
  assert.ok(/NotoMusic/i.test(base), base);
});

test('una categoría propia como foco sale en el PDF', async () => {
  const F = { ...E, foco: { bloque: 'p-abc' }, bloques: { 'p-abc': { nombre: 'Humor', capacidad: 'reírse con el poema' } } };
  const pdf = await PDFLib.PDFDocument.load(await entregaPDF(F, { PDFLib, fontkit, fuentes }));
  assert.equal(pdf.getPageCount(), 4);
  const G = { ...E, foco: { bloque: 13 } };
  assert.ok((await entregaPDF(G, { PDFLib, fontkit, fuentes })).length > 1000);
});

test('páginas sin contenido no van al PDF', async () => {
  const { revisionTieneAlgo, escrituraTieneAlgo } = await import('../../js/entregapdf.js');
  const base = { antes: ['uno', 'dos'], despues: ['uno', 'dos'], notas: [], cierre: '' };
  assert.equal(revisionTieneAlgo(base), false, 'sin cambios ni notas: no va');
  assert.equal(revisionTieneAlgo({ ...base, despues: ['uno', 'tres'] }), true, 'el poema cambió');
  assert.equal(revisionTieneAlgo({ ...base, notas: [{ recurso: 'r', lugar: 'v. 1', texto: 't' }] }), true, 'hay notas');
  const P0 = { tarjetas: [] };
  assert.equal(escrituraTieneAlgo({}, P0), false);
  assert.equal(escrituraTieneAlgo({}, { ...P0, foco: 'b1' }), true);
  assert.equal(escrituraTieneAlgo({ lecturaModelo: { obra: 'x' } }, P0), true);
});
