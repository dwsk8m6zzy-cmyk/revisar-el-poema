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
  const ns = [...new Set(vs.filter((v) => v !== 0))];
  // muchos versos sueltos: se dice cuántos y entre cuáles, no la lista entera
  const l = ns.length > 8 && lugarDe(ns).split(',').length > 6 ? `${ns.length} versos, entre el ${Math.min(...ns)} y el ${Math.max(...ns)}` : lugarDe(ns);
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
  // la misma cita repetida en varios versos se dice una vez; más de seis distintas, las primeras y cuántas más
  const unicas = [...new Map(tramos.map((t) => { const c = limpia(t.map((w) => text(doc, w)).join(' ')); return [c.toLowerCase(), c]; })).values()];
  const MAX = 6;
  const texto = unicas.slice(0, MAX).map((c) => '«' + c + '»').join(', ') + (unicas.length > MAX ? ` y ${unicas.length - MAX} más` : '');
  return { texto: unicas.length ? texto : '', vs: xs.map((w) => L.verso.get(w)) };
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
    out.push({ v: Math.min(...c.vs), s, k: claveSentido(legend, color) });
  }
  return out.sort((a, b) => a.v - b.v);
}

/** Pone cada consigna justo después de la última línea de su sentido, para leerlas juntas. */
function intercalar(items, consigna) {
  const out = items.map((x) => x.s);
  const ultimo = new Map(items.map((x, i) => [x.k, i]));
  for (const [k, i] of [...ultimo].sort((a, b) => b[1] - a[1])) {
    const c = consigna(k);
    if (c) out.splice(i + 1, 0, c);
  }
  return out;
}

const JUICIO = { conservar: 'Para conservar', explorar: 'Para explorar', reparar: 'Para revisar' };

/** Los juicios del lápiz, de a uno, en el orden conservar, explorar, revisar. */
function lapiz(doc) {
  const out = [];
  const ms = marcasCalculadas(doc);
  for (const d of ['conservar', 'explorar', 'reparar']) {
    // el mismo juicio sobre la misma cita en varios versos se dice una vez, con sus versos
    const grupos = new Map();
    for (const m of ms.filter((x) => DIRECCION[x.tipo] === d)) {
      const k = limpia(m.cita).toLowerCase() + '|' + !!m.alta;
      const g = grupos.get(k) || { cita: limpia(m.cita), alta: m.alta, vs: [], v: m.v, n: 0 };
      g.n++;
      if (m.v === 'título') g.vs.push(0);
      else { const [x, y = x] = String(m.v).split('-').map(Number); for (let i = x; i <= y; i++) g.vs.push(i); }
      grupos.set(k, g);
    }
    for (const g of grupos.values()) {
      const una = g.v === 'título' ? 'título' : String(g.v).includes('-') ? `vv. ${String(g.v).replace('-', '–')}` : `v. ${g.v}`;
      const v = g.n === 1 ? una : donde(g.vs);
      out.push({ k: d, s: `${JUICIO[d]}: «${g.cita}» (${v})${g.alta ? ', de relevancia alta' : ''}.` });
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
    out.push({ v: Math.min(...a.vs), s, k: n.concepto });
  }
  // por verso, pero las de un mismo concepto juntas (en el orden en que aparece cada uno)
  out.sort((x, y) => x.v - y.v);
  const primero = new Map();
  out.forEach((x, i) => { if (!primero.has(x.k)) primero.set(x.k, i); });
  return out.sort((x, y) => primero.get(x.k) - primero.get(y.k) || x.v - y.v);
}

/** Lo que cambió de la primera versión a esta. */
function cambios(doc) {
  return notasCalculadas(doc).map((n) => `${n.lugar[0].toUpperCase() + n.lugar.slice(1)} · ${n.recurso}: ${n.texto}`);
}

/**
 * La lectura de cada capa, lista para ir debajo de su vista en el PDF.
 * @returns {{ resaltado: string[], subrayado: string[], lapiz: string[], conceptos: string[], cambios: string[] }}
 */
export function lecturaVisual(doc, legend, { consignas = false } = {}) {
  const L = lugares(doc);
  const capas = { resaltado: marcas(doc, legend, 'resaltado', L), subrayado: marcas(doc, legend, 'subrayado', L), lapiz: lapiz(doc), conceptos: conceptos(doc, L) };
  // con consignas, cada «Para trabajar» va pegado a lo que comenta (y cada concepto, a su definición)
  const consigna = (k) => (consignas && CONSIGNAS[k] ? `${PARA_TRABAJAR}: ${CONSIGNAS[k]}` : null);
  const guia = (c) => {
    if (!consignas || !GUIA_CONCEPTO[c]) return null;
    const g = GUIA_CONCEPTO[c], N = nombreConcepto(c);
    return `${N[0].toUpperCase() + N.slice(1)}: ${g.es} ${PARA_TRABAJAR}: ${g.ejercicio}`;
  };
  return {
    resaltado: intercalar(capas.resaltado, consigna),
    subrayado: intercalar(capas.subrayado, consigna),
    lapiz: intercalar(capas.lapiz, consigna),
    conceptos: intercalar(capas.conceptos, guia),
    cambios: cambios(doc),
  };
}

const PARA_TRABAJAR = 'Para trabajar';

/**
 * Las consignas fijas que acompañan cada sentido de marca: no opinan sobre el poema, proponen un
 * ejercicio para lo que el mentor ya marcó. Se corrigen acá. La clave es el nombre de la leyenda
 * (sin mayúsculas), «isotopia», o la dirección del lápiz.
 */
export const CONSIGNAS = {
  'problema de construcción': 'probá dos maneras distintas de decir cada parte marcada como problema de construcción y quedate con la que sostiene mejor el verso.',
  'observación': 'leé en voz alta lo marcado como observación y anotá qué te detiene al leerlo.',
  'acierto': 'lo marcado como acierto funciona: fijate qué lo hace funcionar, para poder llevarlo a otros versos.',
  'sugerencia': 'probá cada sugerencia en una copia del poema y compará las dos versiones.',
  'posibilidad compositiva': 'escribí una versión en la que la posibilidad compositiva marcada ocupe más lugar.',
  isotopia: 'buscá si otra palabra del poema podría sumarse a cada red, o si alguna la interrumpe.',
  conservar: 'revisá el resto del poema sin perder lo que está para conservar.',
  explorar: 'escribí tres versiones distintas de lo que está para explorar, sin corregir ninguna.',
  reparar: 'reescribí lo que está para revisar sin mirar la versión anterior y después compará.',
};

/**
 * Qué es cada concepto del menú (js/conceptos.js) y un ejercicio para trabajarlo en el poema.
 * Definiciones breves, de manual: el alumno las lee junto al ejemplo de su propio verso.
 */
export const GUIA_CONCEPTO = {
  anafora: { es: 'la repetición de una palabra o un grupo de palabras al comienzo de versos o frases sucesivos; marca el ritmo y acumula sentido.', ejercicio: 'escribí dos versos más que empiecen igual y fijate si la repetición suma algo nuevo cada vez o solo insiste.' },
  isotopia: { es: 'la reiteración de un mismo campo de sentido a lo largo del texto, que le da coherencia.', ejercicio: 'buscá todas las palabras del poema que pertenecen a ese campo y fijate en qué verso falta.' },
  encabalgamiento: { es: 'la frase no termina con el verso y sigue en el siguiente; la pausa del final de verso tensa la sintaxis.', ejercicio: 'leé el poema en voz alta respetando la pausa de cada final de verso y decidí si cada corte suma sentido.' },
  foricidad: { es: 'la relación entre palabras que remiten a otras dentro del texto (pronombres, demostrativos, repeticiones) y lo mantienen unido.', ejercicio: 'buscá a qué palabra remite cada pronombre y fijate que quien lee pueda reponerla sin dudar.' },
  condensacion: { es: 'decir mucho con pocas palabras: un término o una imagen reúne varios sentidos.', ejercicio: 'probá quitar una palabra por verso en lo marcado y fijate si el sentido se sostiene.' },
  imagen: { es: 'una representación sensible (algo que se ve, se oye o se toca) que hace presente lo que el poema dice.', ejercicio: 'escribí la misma escena apelando a otro sentido (el oído, el tacto, el olfato) y compará.' },
  sinestesia: { es: 'la unión de sensaciones de sentidos distintos, como un color que suena o un sonido áspero.', ejercicio: 'buscá otro verso del poema donde una sensación pueda cruzarse con otro sentido.' },
  contraste: { es: 'la oposición de dos elementos (luz y sombra, quietud y movimiento) que se iluminan mutuamente.', ejercicio: 'escribí un verso que haga más visible el polo más débil del contraste.' },
};

/**
 * La devolución como tareas para la Lista del Cuaderno (js/lista.js): una por consigna, enganchada a
 * las palabras marcadas con ese sentido, para que el alumno vaya al verso, lo trabaje y la tilde.
 * Respeta las vistas que el mentor sacó del PDF (doc.entrega.sinCapas). Devuelve [{ texto, ws }].
 */
export function tareasDevolucion(doc, legend) {
  const fuera = (c) => doc.entrega?.sinCapas?.[c] === true;
  const out = [];
  const add = (texto, ws) => { const xs = [...new Set(ws)].filter((w) => doc.words?.[w]); if (xs.length) out.push({ texto: texto[0].toUpperCase() + texto.slice(1), ws: xs }); };
  for (const tipo of ['resaltado', 'subrayado']) {
    if (fuera(tipo)) continue;
    for (const k of sentidos(doc, legend, tipo)) {
      const ws = (doc.marks || []).filter((m) => m.type === tipo && claveSentido(legend, m.color) === k).flatMap((m) => m.ws || []);
      add(CONSIGNAS[k], ws);
    }
  }
  if (!fuera('lapiz')) {
    const ms = marcasCalculadas(doc);
    for (const d of ['conservar', 'explorar', 'reparar']) add(CONSIGNAS[d], ms.filter((m) => DIRECCION[m.tipo] === d).flatMap((m) => m.ws || []));
  }
  if (!fuera('conceptos')) {
    for (const c of Object.keys(GUIA_CONCEPTO)) {
      const ns = (doc.notes || []).filter((n) => n.concepto === c);
      if (ns.length) add(`${nombreConcepto(c)}: ${GUIA_CONCEPTO[c].ejercicio}`, ns.flatMap((n) => [...(n.ws || []), ...(n.ws2 || [])]));
    }
  }
  return out.filter((x) => x.ws.length);
}

const claveSentido = (legend, color) => {
  const lg = legend?.colors?.[color] || {};
  return lg.kind === 'isotopia' ? 'isotopia' : String(lg.label || '').trim().toLowerCase();
};

/** Los sentidos con consigna presentes en una capa, en el orden de CONSIGNAS y sin repetir. */
function sentidos(doc, legend, tipo) {
  const hay = new Set();
  for (const m of doc.marks || []) {
    if (m.type !== tipo || !(m.ws || []).length) continue;
    const k = claveSentido(legend, m.color);
    if (CONSIGNAS[k]) hay.add(k);
  }
  return Object.keys(CONSIGNAS).filter((k) => hay.has(k));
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
