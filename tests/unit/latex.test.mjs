import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../../js/model.js';
import { tex, renglon, registroLatex, nombreTex } from '../../js/latex.js';
import { marcar } from '../../js/marcas.js';
import { agregarConcepto } from '../../js/conceptos.js';
import { agregarTarea } from '../../js/lista.js';
import * as ESQ from '../../js/esquema.js';

export function ejemplo() {
  const d = M.createDoc('Bajo la tierra,\nabandonada y a oscuras\n\nestá la semilla.');
  M.setTitle(d, 'Semilla & sed_1');
  d.author = 'Ana Pérez';
  const L = d.cur.filter((l) => !l.gap).map((l) => l.id);
  const w = (i, j) => d.cur.filter((l) => !l.gap)[i].ws[j];
  d.strokes.push(
    { id: 'a', type: 'nido', kind: 'corchete', la: L[0], lb: L[2], look: { h0: 'sube', h1: 'baja' }, tema: 'A' },
    { id: 'c', type: 'conexion', w0: w(0, 1), w1: w(2, 1), look: { h0: 'ninguno', h1: 'vertice' } },
    { id: 'd', type: 'figura', shape: 'ovalo', ws: [w(1, 0)], look: {} },
    { id: 'e', type: 'sello', w: w(1, 3), sign: 'positivo', look: {}, tema: 'la casa' },
  );
  marcar(d, { type: 'subrayado', color: 'azul', style: 'ondulante', ws: [w(0, 2)] });
  agregarConcepto(d, { kind: 'conexion', concepto: 'contraste', ws: [w(0, 2)], ws2: [w(2, 2)] });
  agregarConcepto(d, { kind: 'nota', texto: 'Probá 50 % menos de adjetivos.', ws: [w(1, 0)] });
  M.editWord(d, w(2, 0), 'duerme');
  d.fundamentos = { [d.orig.filter((l) => !l.gap)[2].id]: { ops: ['sustitucion', 'expansion'], etiquetas: ['ritmo'], texto: 'El verbo actúa.' } };
  const e = ESQ.esquemaDe(d, ESQ.nuevoEsquema(d, 'La semilla'));
  ESQ.renombrarNodo(e, e.nodos[0].id, 'Encierro');
  agregarTarea(d, { texto: 'Revisar el cierre', ws: [w(2, 2)] });
  return d;
}

test('escapa lo reservado y pone cada signo con su fuente', () => {
  assert.equal(tex('50 % & $x_1^2 {a} #b ~ \\'), '50 \\% \\& \\$x\\_1\\textasciicircum{}2 \\{a\\} \\#b \\textasciitilde{} \\textbackslash{}');
  assert.equal(tex('«á» ¿sí? —dijo…'), '«á» ¿sí? —dijo…');
  assert.equal(tex('a ↦ b'), 'a \\ensuremath{\\mapsto} b');
  assert.equal(tex('⋈'), '\\ensuremath{\\bowtie}');
  assert.equal(tex('\u{1D192}\u{1D193}'), '\\expansion{}\\condensacion{}');
  assert.equal(tex('✓ ⫤'), '\\simb{✓} \\simbmat{⫤}');
  assert.equal(renglon('[_{A} ↑ v1 … v4 ↓]^0'), '[\\textsubscript{A} \\ensuremath{\\uparrow} v1 … v4 \\ensuremath{\\downarrow}]\\textsuperscript{0}');
});

test('el documento trae el poema numerado y cada sección del Registro', () => {
  const d = ejemplo();
  const s = registroLatex(d, { fecha: '2026-12-17T10:00:00Z', mentor: 'Laura Méndez' });
  assert.match(s, /^% Registro de revisión/);
  assert.match(s, /\\begin\{document\}[\s\S]*\\end\{document\}\s*$/);
  assert.match(s, /\\item\[\\footnotesize 0\] \\textit\{Semilla \\& sed\\_1\}/);
  assert.match(s, /\\item\[\\footnotesize 3\] duerme la semilla\./);
  assert.match(s, /\\vspace\{\.6\\baselineskip\}/); // el blanco entre estrofas
  for (const t of ['Lápiz', 'Marcas', 'Conceptos', 'Fundamentos', 'Esquemas', 'Lista para el alumno']) assert.match(s, new RegExp(`\\\\section\\*\\{${t}\\}`));
  assert.match(s, /conexión \(contraste\)/);
  assert.match(s, /50 \\% menos/);
  assert.match(s, /\\expansion\{\}/);
  assert.match(s, /\[pendiente\] Revisar el cierre \(v\. 3\)/);
  assert.match(s, /17-12-2026/);
  assert.doesNotMatch(s, /\\item \[/); // un renglón que empieza con corchete no se toma por etiqueta
  assert.equal(nombreTex(d, '2026-12-17T10:00:00Z'), '2026-12-17 · Registro de «Semilla & sed_1».tex');
});

test('sin anotaciones, lo dice', () => {
  const d = M.createDoc('uno\ndos');
  assert.match(registroLatex(d), /Todavía no hay anotaciones\./);
});
