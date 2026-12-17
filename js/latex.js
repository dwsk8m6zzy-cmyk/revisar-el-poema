// Registro en LaTeX (docs/DISENO.md, «Registro en LaTeX»). Módulo puro.
// Produce un documento completo para XeLaTeX: el poema numerado (el título es el verso 0)
// y, por secciones, todo lo anotado: lápiz, marcas, conceptos, fundamentos, esquemas y la
// Lista para el alumno. Cada renglón es el mismo que se ve en el Registro de la aplicación.
//
// Los signos: los que tienen nombre en la matemática (↦, ↔, ¬, ⋈, ⌒, ⊕…) van en modo
// matemático; las horquillas de expansión y condensación se dibujan con TikZ; los demás
// (✓ ✗ ◯ ⊣ ⫤…) van con dos fuentes de respaldo de TeX Live: STIX Two Math para los signos
// matemáticos y DejaVu Sans para el resto. Así compila en Overleaf sin instalar nada.

import { text } from './model.js';
import { strokeRegister } from './registro.js';
import { marcasRegister } from './marcas.js';
import { conceptosRegister } from './conceptos.js';
import { registroFundamentos } from './fundamentos.js';
import { esquemaTexto } from './esquema.js';
import { lugarTarea } from './lista.js';
import { citaMLA } from './cita.js';

// caracteres que Latin Modern tiene: letras, cifras, puntuación española y comillas
const SEGURO = /[\p{L}\p{N}\s.,;:!?¡¿()[\]'"«»“”‘’\-–—…/*+=|@·°ºª]/u;

const MATE = {
  '↦': '\\mapsto', '↔': '\\leftrightarrow', '→': '\\to', '↑': '\\uparrow', '↓': '\\downarrow', '←': '\\leftarrow', '⇒': '\\Rightarrow', '⇔': '\\Leftrightarrow',
  '¬': '\\neg', '⋈': '\\bowtie', '⌒': '\\frown', '−': '-', '⊕': '\\oplus', '⊗': '\\otimes', '∈': '\\in', '∉': '\\notin',
  '∧': '\\wedge', '∨': '\\vee', '≠': '\\neq', '≈': '\\approx', '≡': '\\equiv', '×': '\\times', '∘': '\\circ', '⊣': '\\dashv', '⊢': '\\vdash',
  '<': '<', '>': '>',
};
const PROPIOS = { '\u{1D192}': '\\expansion{}', '\u{1D193}': '\\condensacion{}' };
const ESCAPE = { '\\': '\\textbackslash{}', '{': '\\{', '}': '\\}', $: '\\$', '&': '\\&', '#': '\\#', '%': '\\%', _: '\\_', '^': '\\textasciicircum{}', '~': '\\textasciitilde{}' };

// bloques de signos matemáticos de Unicode: flechas, operadores, técnicos, suplementarios
const esMate = (cp) => (cp >= 0x2190 && cp <= 0x23ff) || (cp >= 0x27c0 && cp <= 0x27ff) || (cp >= 0x2900 && cp <= 0x2aff) || (cp >= 0x1d400 && cp <= 0x1d7ff);

/** Texto común a LaTeX: escapa lo reservado y pone cada signo con su fuente. */
export function tex(s) {
  let out = '';
  for (const ch of String(s ?? '')) {
    if (ESCAPE[ch]) out += ESCAPE[ch];
    else if (PROPIOS[ch]) out += PROPIOS[ch];
    else if (MATE[ch]) out += `\\ensuremath{${MATE[ch]}}`;
    else if (SEGURO.test(ch)) out += ch;
    else if (/\p{M}/u.test(ch)) out += ch; // marcas combinantes (tildes): van pegadas a su letra
    else out += esMate(ch.codePointAt(0)) ? `\\simbmat{${ch}}` : `\\simb{${ch}}`;
  }
  return out;
}

/** Un renglón del Registro: ^n es el nivel (exponente) y _{A} el tema (subíndice). */
export function renglon(s) {
  return String(s ?? '').split(/(\^\d+|_\{[^}]*\})/).map((p) => {
    if (/^\^\d+$/.test(p)) return `\\textsuperscript{${p.slice(1)}}`;
    if (/^_\{.*\}$/.test(p)) return `\\textsubscript{${tex(p.slice(2, -1))}}`;
    return tex(p);
  }).join('');
}

const PREAMBULO = String.raw`% Registro de revisión · Laboratorio del Poeta
% Compilar con XeLaTeX (en Overleaf: Menú → Compilador → XeLaTeX).
\documentclass[11pt,a4paper]{article}
\usepackage{fontspec}
% español (cortes de palabra); si la instalación no lo trae, compila igual
\IfFileExists{spanish.ldf}{\usepackage[spanish,es-noshorthands]{babel}}{}
\usepackage{amsmath,amssymb}
\usepackage[margin=2.5cm]{geometry}
\usepackage{enumitem}
\usepackage{tikz}
% fuentes de respaldo para los signos: la primera que haya en la instalación
\IfFontExistsTF{DejaVuSans.ttf}{\newfontfamily\simbfont{DejaVuSans.ttf}[Scale=MatchLowercase]}{\let\simbfont\relax}
\IfFontExistsTF{STIXTwoMath-Regular.otf}{\newfontfamily\simbmatfont{STIXTwoMath-Regular.otf}[Scale=MatchLowercase]}{%
  \IfFontExistsTF{latinmodern-math.otf}{\newfontfamily\simbmatfont{latinmodern-math.otf}}{\let\simbmatfont\simbfont}}
\newcommand\simb[1]{{\simbfont #1}}
\newcommand\simbmat[1]{{\simbmatfont #1}}
% expansión y condensación: las horquillas de crescendo y decrescendo
\newcommand\expansion{\tikz[baseline=-.6ex]\draw[line width=.45pt,line cap=round](.62em,.24em)--(0,0)--(.62em,-.24em);}
\newcommand\condensacion{\tikz[baseline=-.6ex]\draw[line width=.45pt,line cap=round](0,.24em)--(.62em,0)--(0,-.24em);}
\setlength{\parindent}{0pt}
\setlist{itemsep=2pt,topsep=4pt}
\pagestyle{plain}
`;

const fecha = (iso) => { const d = new Date(iso); return [d.getDate(), d.getMonth() + 1, d.getFullYear()].map((n) => String(n).padStart(2, '0')).join('-'); };

/** El poema, numerado; los blancos entre estrofas quedan como aire. */
function poemaTex(doc) {
  const filas = [];
  if (doc.tit?.ws?.length || doc.title) filas.push(`\\item[\\footnotesize 0] \\textit{${tex(doc.title || '')}}`);
  let n = 0;
  for (const l of doc.cur) {
    if (l.slot) continue;
    if (l.gap) { filas.push('\\vspace{.6\\baselineskip}'); continue; }
    n++;
    const sangria = l.ind ? `\\hspace*{${(l.ind * 1.6).toFixed(1)}em}` : '';
    filas.push(`\\item[\\footnotesize ${n}] ${sangria}${tex(l.ws.map((w) => text(doc, w)).join(' '))}`);
  }
  return `\\begin{itemize}[leftmargin=3em,labelsep=1.2em,itemsep=0pt]\n${filas.join('\n')}\n\\end{itemize}`;
}

const lista = (items) => `\\begin{enumerate}[leftmargin=2em,label=\\arabic*.]\n${items.map((x) => `\\item{} ${x}`).join('\n')}\n\\end{enumerate}`;

const TITULOS = {
  es: { registro: 'Registro de revisión', poema: 'Poema', lapiz: 'Lápiz', tematica: 'Forma temática', marcas: 'Marcas', conceptos: 'Conceptos', fundamentos: 'Fundamentos', esquemas: 'Esquemas', lista: 'Lista para el alumno', hecha: 'hecha', pendiente: 'pendiente', acuerdo: 'de acuerdo', conversar: 'lo conversamos', nada: 'Todavía no hay anotaciones.' },
  en: { registro: 'Revision record', poema: 'Poem', lapiz: 'Pencil', tematica: 'Thematic form', marcas: 'Marks', conceptos: 'Concepts', fundamentos: 'Rationale', esquemas: 'Diagrams', lista: 'Checklist for the student', hecha: 'done', pendiente: 'pending', acuerdo: 'agreed', conversar: "let's talk", nada: 'No annotations yet.' },
};

/**
 * El documento completo.
 * @param {object} doc
 * @param {object} [o] legend (la leyenda de colores), lang, mentor, version, fecha (ISO)
 */
export function registroLatex(doc, { legend = doc.legend, lang = 'es', mentor = '', version = 0, fecha: cuando } = {}) {
  const T = TITULOS[lang] || TITULOS.es;
  const secciones = [];
  const sec = (titulo, cuerpo) => { if (cuerpo) secciones.push(`\\section*{${tex(titulo)}}\n${cuerpo}`); };

  const r = strokeRegister(doc);
  const lapiz = [];
  if (r.themes) lapiz.push(`\\textit{${tex(T.tematica)}:} ${renglon(r.themes)}`);
  lapiz.push(...r.lines.map((x) => renglon(x.text)));
  sec(T.lapiz, lapiz.length ? lista(lapiz) : '');

  const marcas = marcasRegister(doc, legend, lang).map((x) => renglon(x.text));
  sec(T.marcas, marcas.length ? lista(marcas) : '');

  const conc = conceptosRegister(doc, lang).map((x) => renglon(x.text));
  sec(T.conceptos, conc.length ? lista(conc) : '');

  const fu = registroFundamentos(doc, lang).map((x) => renglon(x.text));
  sec(T.fundamentos, fu.length ? lista(fu) : '');

  const esq = (doc.schemas || []).filter((e) => e.nodos.some((n) => n.t.trim())).map((e) => renglon(esquemaTexto(doc, e)));
  sec(T.esquemas, esq.length ? lista(esq) : '');

  const tareas = (doc.lista || []).map((t) => {
    const l = lugarTarea(doc, t);
    const val = t.valoracion === 'acuerdo' ? T.acuerdo : t.valoracion === 'conversar' ? T.conversar : '';
    return `[${tex(t.estado === 'hecha' ? T.hecha : T.pendiente)}] ${tex(t.texto)}${l ? ` (${tex(l)})` : ''}${val ? ` · ${tex(val)}` : ''}`;
  });
  sec(T.lista, tareas.length ? lista(tareas) : '');

  const cita = citaMLA(doc, { mentor, version, fecha: cuando });
  return `${PREAMBULO}
\\begin{document}
\\begin{center}
{\\Large ${tex(T.registro)}}\\\\[4pt]
{\\large «${tex(doc.title || '')}»}\\\\[2pt]
{\\small ${tex(fecha(cuando || doc.updated || new Date().toISOString()))}}
\\end{center}
\\vspace{4pt}
{\\small ${tex(cita)}}

\\section*{${tex(T.poema)}}
${poemaTex(doc)}

${secciones.length ? secciones.join('\n\n') : tex(T.nada)}

\\vfill
\\begin{center}\\footnotesize\\color{gray} © ${new Date(cuando || doc.updated || Date.now()).getFullYear()} Laboratorio del Poeta\\end{center}
\\end{document}
`;
}

/** Nombre del archivo: «AAAA-MM-DD · Registro de «Título».tex». */
export const nombreTex = (doc, cuando = new Date().toISOString()) => `${String(cuando).slice(0, 10)} · Registro de «${String(doc.title || 'Sin título').replace(/[/\\]/g, '-')}».tex`;
