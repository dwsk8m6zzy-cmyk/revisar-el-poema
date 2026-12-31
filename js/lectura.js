// Lo que muestran las marcas, dicho en limpio para el alumno (la devolución visual). Módulo puro.
//
// No opina ni inventa: agrupa lo que el mentor marcó y lo dice con palabras, para que cada vista del
// poema en el PDF tenga debajo una lectura corta: qué palabras, en qué versos y con qué nombre.
//   resaltado y subrayado: por color (y estilo), con el nombre de la leyenda; las isotopías como red.
//   lápiz: los juicios (conservar, explorar, revisar), con la cita y el verso.
//   conceptos: el recurso nombrado, sus palabras y, si la hay, la nota.
//   cambios: lo que pasó de la primera versión a esta, verso por verso.

import { text, verseNumbers, isVerse } from './model.js';
import { COLORS } from './legend.js';
import { nombreConcepto } from './conceptos.js';
import { lugarDe, marcasCalculadas, notasCalculadas } from './devolucion.js';
import { DIRECCION } from './entrega.js';

/** Las palabras sin la puntuación que las rodea, para citarlas: «reflejos,» → «reflejos». */
const limpia = (s) => String(s).replace(/^[\s¡¿«"'“‘(—–-]+|[\s.,;:!?»"'”’)…—–-]+$/gu, '') || String(s).trim();

function lugares(doc) {
  const nums = verseNumbers(doc.cur);
  const verso = new Map();
  for (const w of doc.tit?.ws || []) verso.set(w, 0);
  for (const l of doc.cur || []) if (isVerse(l)) for (const w of l.ws) verso.set(w, nums[l.id]);
  const orden = new Map([...verso.keys()].map((w, i) => [w, i]));
  return { verso, orden };
}

/** «v. 3», «vv. 1, 3», con el título aparte. */
function donde(vs) {
  const t = vs.includes(0);
  const l = lugarDe(vs.filter((v) => v !== 0));
  return [t ? 'título' : '', l].filter(Boolean).join(' y ');
}

/** Las palabras de unas marcas, en el orden del poema y sin repetir, agrupadas en tramos seguidos. */
function citas(doc, ws, L) {
  const xs = [...new Set(ws)].filter((w) => L.verso.has(w)).sort((a, b) => L.orden.get(a) - L.orden.get(b));
  const tramos = [];
  for (const w of xs) {
    const t = tramos.at(-1);
    if (t && L.orden.get(w) === L.orden.get(t.at(-1)) + 1 && L.verso.get(w) === L.verso.get(t.at(-1))) t.push(w);
    else tramos.push([w]);
  }
  return {
    texto: tramos.map((t) => '«' + limpia(t.map((w) => text(doc, w)).join(' ')) + '»').join(', '),
    vs: xs.map((w) => L.verso.get(w)),
  };
}

const nombreColor = (c) => (COLORS.find((x) => x.id === c)?.name.es || c).toLowerCase();
const ESTILO = { continuo: '', punteado: 'punteado', cortado: 'cortado', gruesa: 'grueso', doble: 'doble', ondulante: 'ondulante' };

/** Resaltados o subrayados, por color y estilo, con el nombre que les da la leyenda. */
function marcas(doc, legend, tipo, L) {
  const grupos = new Map();
  for (const m of doc.marks || []) {
    if (m.type !== tipo) continue;
    const k = m.color + '|' + (tipo === 'subrayado' ? m.style || 'continuo' : '');
    grupos.set(k, [...(grupos.get(k) || []), ...(m.ws || [])]);
  }
  const out = [];
  for (const [k, ws] of grupos) {
    const [color, estilo] = k.split('|');
    const c = citas(doc, ws, L);
    if (!c.texto) continue;
    const lg = legend?.colors?.[color] || {};
    const como = `${tipo} ${nombreColor(color)}${ESTILO[estilo] ? ' ' + ESTILO[estilo] : ''}`;
    let s;
    if (lg.kind === 'isotopia') s = `Isotopía${lg.label ? ` «${lg.label}»` : ''} (${como}): ${c.texto} (${donde(c.vs)}). Juntas forman una red de sentido que atraviesa el poema.`;
    else if (lg.kind === 'hilo') s = `Línea narrativa${lg.label ? ` «${lg.label}»` : ''} (${como}): ${c.texto} (${donde(c.vs)}).`;
    else if (lg.label) s = `${lg.label[0].toUpperCase() + lg.label.slice(1)} (${como}): ${c.texto} (${donde(c.vs)}).`;
    else s = `${como[0].toUpperCase() + como.slice(1)}: ${c.texto} (${donde(c.vs)}).`;
    out.push({ v: Math.min(...c.vs), s });
  }
  return out.sort((a, b) => a.v - b.v).map((x) => x.s);
}

const JUICIO = { conservar: 'Para conservar', explorar: 'Para explorar', reparar: 'Para revisar' };

/** Los juicios del lápiz, de a uno, en el orden conservar, explorar, revisar. */
function lapiz(doc) {
  const out = [];
  const ms = marcasCalculadas(doc);
  for (const d of ['conservar', 'explorar', 'reparar']) {
    for (const m of ms.filter((x) => DIRECCION[x.tipo] === d)) {
      const v = m.v === 'título' ? 'título' : m.v.includes('-') ? `vv. ${m.v.replace('-', '–')}` : `v. ${m.v}`;
      out.push(`${JUICIO[d]}: «${limpia(m.cita)}» (${v})${m.alta ? ', de relevancia alta' : ''}.`);
    }
  }
  return out;
}

/** Los conceptos nombrados sobre el poema. */
function conceptos(doc, L) {
  const out = [];
  for (const n of doc.notes || []) {
    const a = citas(doc, n.ws || [], L);
    if (!a.texto) continue;
    const nombre = nombreConcepto(n.concepto);
    const N = nombre ? nombre[0].toUpperCase() + nombre.slice(1) : 'Nota';
    let s;
    if (n.kind === 'conexion') {
      const b = citas(doc, n.ws2 || [], L);
      if (!b.texto) continue;
      s = `${N}: ${a.texto} con ${b.texto} (${donde([...a.vs, ...b.vs])}).`;
    } else s = `${N}: ${a.texto} (${donde(a.vs)}).${n.kind === 'nota' && n.texto ? ' ' + n.texto.trim() : ''}`;
    out.push({ v: Math.min(...a.vs), s });
  }
  return out.sort((x, y) => x.v - y.v).map((x) => x.s);
}

/** Lo que cambió de la primera versión a esta. */
function cambios(doc) {
  return notasCalculadas(doc).map((n) => `${n.lugar[0].toUpperCase() + n.lugar.slice(1)} · ${n.recurso}: ${n.texto}`);
}

/**
 * La lectura de cada capa, lista para ir debajo de su vista en el PDF.
 * @returns {{ resaltado: string[], subrayado: string[], lapiz: string[], conceptos: string[], cambios: string[] }}
 */
export function lecturaVisual(doc, legend) {
  const L = lugares(doc);
  return {
    resaltado: marcas(doc, legend, 'resaltado', L),
    subrayado: marcas(doc, legend, 'subrayado', L),
    lapiz: lapiz(doc),
    conceptos: conceptos(doc, L),
    cambios: cambios(doc),
  };
}

/**
 * Si el mentor escribió algo propio en la devolución (lectura, notas, cierre, foco…). Sin nada
 * escrito, el PDF del alumno es solo visual: las vistas del poema con su lectura.
 */
export function escritoPorMentor(entrega) {
  const e = entrega || {};
  const lleno = (x) => typeof x === 'string' ? x.trim() !== '' : x && typeof x === 'object' ? Object.values(x).some(lleno) : false;
  if (['cierre', 'recurso', 'lectura', 'foco', 'lecturaModelo', 'patron'].some((k) => lleno(e[k]))) return true;
  const textos = (o, ks) => Object.values(o || {}).some((x) => ks.some((k) => lleno(x?.[k])));
  return textos(e.notas, ['texto', 'utilidad']) || textos(e.marcas, ['nota', 'pregunta']);
}

/**
 * La lectura visual como texto, para Copiar y Compartir: un título por capa (en mayúsculas, como el
 * resto de la devolución en texto) y sus renglones. titulos: { resaltado: 'Resaltados', … }.
 */
export function lecturaTexto(L, titulos) {
  const out = [];
  for (const k of ['resaltado', 'subrayado', 'lapiz', 'conceptos', 'cambios']) {
    if (!L?.[k]?.length || !titulos?.[k]) continue;
    out.push(titulos[k].toUpperCase(), ...L[k].map((x) => `· ${x}`), '');
  }
  return out.join('\n').trim();
}
