// De la revisión a la devolución (docs/ENTREGA.md, «Datos»). Módulo puro.
//
// La aplicación ya sabe casi todo lo que la devolución dice: los versos antes y
// después, qué operador actuó en cada verso, qué marcó el mentor con el lápiz
// (juicios y relevancia), la nota de intención del alumno. Lo calcula y lo deja
// listo; el mentor corrige y completa en la vista previa, antes del PDF, y lo que
// escribe queda en doc.entrega:
//
//   doc.entrega = { lectura: {queda, imagine, detuve}, mentor, modalidad, cierre, cita,
//                   notas: {clave: {texto, utilidad, bloque, quitar}},
//                   marcas: {id: {nota, pregunta, bloque, quitar}},
//                   foco: {bloque, objetivo, logro}, lecturaModelo: {obra, pregunta},
//                   patron: {texto, formal}, recurso }
//
// Lo escrito por el mentor siempre gana sobre lo calculado.

import { filas, fundamentoDe, tramo } from './fundamentos.js';
import { text, verseNumbers, isVerse } from './model.js';
import { compare, OPERATORS } from './diff.js';
import { normEnd } from './heads.js';
import { citaMLA, fechaLarga } from './cita.js';
import { BLOQUE_DE_OPERADOR, DIRECCION, bloqueInfo, plan } from './entrega.js';

/** Operadores que se explican en las notas (elaboración y espera son estados, no cambios). */
const EXPLICADOS = ['supresion', 'adicion', 'sustitucion', 'permutacion', 'negacion', 'corte', 'union', 'traslado', 'expansion', 'condensacion', 'integracion'];
/** Juicios del lápiz que van a «Lo que se puso de relieve». */
const JUICIOS = Object.keys(DIRECCION);

/** Versos con las palabras indicadas entre [[ ]]; '' separa estrofas. */
export function versosMarcados(doc, lines, marcada) {
  const out = [];
  for (const l of lines) {
    if (l.slot) continue;
    if (l.gap) { if (out.length && out.at(-1) !== '') out.push(''); continue; }
    let s = '', abierta = false;
    l.ws.forEach((w, i) => {
      const m = marcada(w);
      if (m && !abierta) { s += (i ? ' ' : '') + '[['; abierta = true; }
      else if (!m && abierta) { s += ']] '; abierta = false; }
      else if (i) s += ' ';
      s += text(doc, w);
    });
    out.push(s + (abierta ? ']]' : ''));
  }
  while (out.at(-1) === '') out.pop();
  return out;
}

/** «v. 3», «vv. 3–5», «vv. 2, 6» (con raya corta, como la plantilla). */
export function lugarDe(nums) {
  const ns = [...new Set(nums)].filter((n) => n != null).sort((a, b) => a - b);
  if (!ns.length) return '';
  if (ns.length === 1) return `v. ${ns[0]}`;
  const tramos = [];
  for (const n of ns) { const t = tramos.at(-1); if (t && n === t[1] + 1) t[1] = n; else tramos.push([n, n]); }
  return 'vv. ' + tramos.map(([a, b]) => (a === b ? `${a}` : `${a}–${b}`)).join(', ');
}

const sin = (x) => x.trim().replace(/\.$/, '');

/**
 * El cambio en palabras, para el alumno, con lo justo (lo que se tomó y lo que quedó, no el verso
 * entero, que ya está en el poema): «está» pasa a «duerme». RAE: el punto va fuera de las comillas.
 */
function dichoCorto(antes, despues) {
  if (!despues) return `se suprime «${sin(antes)}».`;
  const t = tramo(sin(antes), sin(despues));
  if (!t.quita && !t.pone) return `«${sin(antes)}» pasa a «${sin(despues)}».`;
  if (!t.pone) return `se suprime «${t.quita}».`;
  if (!t.quita) return `se agrega «${t.pone}»${t.ctx ? (t.lado === 'antes' ? ` después de «${t.ctx}»` : ` antes de «${t.ctx}»`) : ''}.`;
  return `«${t.quita}» pasa a «${t.pone}».`;
}

/** Una nota por verso del inicio que cambió, con los operadores que actuaron. */
export function notasCalculadas(doc) {
  // lo que el mentor eligió y fundamentó en el Registro de fundamentos manda sobre lo propuesto
  const fund = new Map(filas(doc).map((f) => [f.clave, f]));
  const nums = verseNumbers(doc.cur);
  const donde = new Map();
  for (const l of doc.cur) if (isVerse(l)) for (const w of l.ws) donde.set(w, nums[l.id]);
  const out = [];
  for (const r of compare(doc)) {
    const f = fund.get(r.lineId);
    const ops = (f ? f.ops : r.ops).filter((o) => EXPLICADOS.includes(o));
    const porque = f ? fundamentoDe(f) : '';
    if (!ops.length) continue;
    const vs = r.final.flat().map((x) => donde.get(x.w));
    const lugar = vs.length ? lugarDe(vs) : `v. ${r.n} del inicio`;
    const antes = r.orig.map((x) => x.t).join(' ');
    const despues = r.final.map((f) => f.map((x) => x.t).join(' ')).join(' / ');
    out.push({
      clave: `v${r.n}`,
      recurso: ops.map((o) => OPERATORS[o].es).join(' y '),
      operador: ops[0],
      lugar,
      bloque: BLOQUE_DE_OPERADOR[ops[0]] || null,
      // RAE: el punto de cierre va fuera de las comillas, sin duplicarse
      texto: dichoCorto(antes, despues) + (porque ? ` Fundamento: ${porque}` : ''),
    });
  }
  return out;
}

/** Palabras de un trazo, en el orden del poema. */
function palabrasDe(doc, s, lines) {
  if (s.line) return lines.find((l) => l.id === s.line)?.ws || [];
  if (s.w) return [s.w];
  if (s.ws) return s.ws;
  if (s.type === 'recorte' && s.w0 && s.w1) {
    const l = lines.find((x) => !x.gap && x.ws.includes(s.w0));
    if (l && l.ws.includes(s.w1)) { const a = l.ws.indexOf(s.w0), b = l.ws.indexOf(s.w1); return l.ws.slice(Math.min(a, b), Math.max(a, b) + 1); }
  }
  return [s.w0, s.w1].filter(Boolean);
}

/**
 * Marcas del lápiz que juzgan (funciona, no funciona, a revisar, y los sellos de la mentora):
 * una por trazo, con la cita de sus palabras y el verso. ▲ en el trazo = relevancia alta.
 */
export function marcasCalculadas(doc) {
  const lines = [doc.tit, ...doc.cur].filter((l) => l && !l.gap && !l.slot);
  const nums = verseNumbers(doc.cur);
  const verso = new Map();
  for (const l of doc.cur) if (isVerse(l)) for (const w of l.ws) verso.set(w, nums[l.id]);
  for (const w of doc.tit?.ws || []) verso.set(w, 'título');
  const out = [];
  for (const s of doc.strokes || []) {
    const signos = s.type === 'sello' ? normEnd(s.items) : [...normEnd(s.look?.h0), ...normEnd(s.look?.h1), ...normEnd(s.look?.hm)];
    const tipo = signos.map((x) => x.s).find((x) => JUICIOS.includes(x)) || (JUICIOS.includes(s.sello) ? s.sello : null);
    if (!tipo) continue;
    const ws = palabrasDe(doc, s, lines).filter((w) => verso.has(w));
    if (!ws.length) continue;
    const vs = [...new Set(ws.map((w) => verso.get(w)))];
    out.push({
      id: s.id, tipo, ws,
      // la cita sin la puntuación del borde del poema (RAE: el punto va fuera de las comillas)
      cita: ws.map((w) => text(doc, w)).join(' ').replace(/^[\s¡¿«"'“‘(—–-]+|[\s.,;:!?»"'”’)…—–-]+$/gu, '') || ws.map((w) => text(doc, w)).join(' '),
      v: vs.length > 1 ? `${vs[0]}-${vs.at(-1)}` : String(vs[0]),
      alta: signos.some((x) => x.s === 'rel-alta'),
      bloque: null,
    });
  }
  return out;
}

/** Trayectoria corta del poema: el inicio y esta versión, con los operadores que actuaron. */
function trayectoriaDe(doc, notas, avance) {
  const estrofas = (lines) => lines.reduce((n, l, i) => n + (isVerse(l) && (i === 0 || lines[i - 1].gap) ? 1 : 0), 0);
  const versos = (lines) => lines.filter(isVerse).length;
  const res = (lines) => `${versos(lines)} versos, ${estrofas(lines)} ${estrofas(lines) === 1 ? 'estrofa' : 'estrofas'}.`;
  const t = [{ nombre: 'inicio', resumen: res(doc.orig) }];
  if (notas.length) {
    const ops = [...new Set(notas.flatMap((n) => n.recurso.split(' y ')))].map((x) => x.toLowerCase()).join(', ');
    t.push({ nombre: avance || 'esta versión', ops, resumen: res(doc.cur) });
  }
  return t;
}

const sobre = (base, ed) => {
  const out = { ...base };
  for (const [k, v] of Object.entries(ed || {})) if (v != null && v !== '') out[k] = v;
  return out;
};

/**
 * Datos de la entrega (los que recibe entregaHTML) a partir del documento.
 * @param {object} doc
 * @param {object} [o]
 * @param {string} [o.mentor]
 * @param {string} [o.fecha]     ISO; por omisión, hoy
 * @param {number[]} [o.previos] bloques que fueron foco en devoluciones anteriores del mismo alumno
 * @param {number} [o.version]   número de guardado (para la cita)
 */
export function datosEntrega(doc, { mentor = '', fecha, previos = [], version = 0 } = {}) {
  const ed = doc.entrega || {};
  const hoy = fecha || new Date().toISOString();
  const avance = version ? `avance ${version}` : '';
  const notasAuto = notasCalculadas(doc);
  const notas = notasAuto
    .map((n) => sobre(n, ed.notas?.[n.clave]))
    .filter((n) => !n.quitar);
  const marcas = marcasCalculadas(doc)
    .map((m) => sobre(m, ed.marcas?.[m.id]))
    .filter((m) => !m.quitar);
  const cambio = notasAuto.length > 0;
  return {
    titulo: doc.title || 'Sin título',
    alumno: (doc.author || '').trim(),
    modalidad: ed.modalidad || 'Mentoría individual',
    fecha: hoy,
    fechaTexto: fechaLarga(hoy),
    mentor: ed.mentor || mentor,
    avance,
    antes: versosMarcados(doc, doc.orig, (w) => cambio && !doc.cur.some((l) => isVerse(l) && l.ws.includes(w))),
    despues: versosMarcados(doc, doc.cur, (w) => !doc.orig.some((l) => isVerse(l) && l.ws.includes(w))),
    notas,
    cierre: ed.cierre || '',
    intencion: doc.materiales?.intencion || null,
    lectura: { queda: '', imagine: '', detuve: '', ...(ed.lectura || {}) },
    marcas,
    trayectoria: trayectoriaDe(doc, notasAuto, avance),
    foco: ed.foco || null,
    bloques: ed.bloques || {}, // categorías propias usadas en este poema
    previos,
    lecturaModelo: ed.lecturaModelo?.obra ? ed.lecturaModelo : null,
    patron: ed.patron?.texto ? ed.patron : null,
    recurso: ed.recurso || '',
    cita: ed.cita || citaMLA(doc, { mentor: ed.mentor || mentor, version, fecha: hoy }),
  };
}

/** Pone un valor en doc.entrega por su camino («notas.v3.texto»); '' lo borra. */
export function anotar(doc, camino, valor) {
  const ks = camino.split('.');
  doc.entrega = doc.entrega && typeof doc.entrega === 'object' ? doc.entrega : {};
  let o = doc.entrega;
  for (const k of ks.slice(0, -1)) { if (!o[k] || typeof o[k] !== 'object') o[k] = {}; o = o[k]; }
  const ult = ks.at(-1);
  if (valor === '' || valor == null) delete o[ult]; else o[ult] = valor;
  return doc;
}

/** El valor que hay en doc.entrega en ese camino, o undefined. */
export const leer = (doc, camino) => camino.split('.').reduce((o, k) => (o == null ? undefined : o[k]), doc.entrega);

export { limpiarEntrega } from './model.js';

/** La devolución como texto, para Copiar y Compartir. */
export function devolucionTexto(E) {
  const P = plan(E);
  const L = typeof E.lectura === 'string' ? E.lectura : [E.lectura?.queda, E.lectura?.imagine, E.lectura?.detuve].filter(Boolean).join(' ');
  const out = [`Devolución de «${E.titulo}»`, `${E.modalidad}${E.fechaTexto ? ' · ' + E.fechaTexto : ''}`, ''];
  if (L) out.push('LECTURA DEVUELTA', '', L, E.mentor ? `— ${E.mentor}` : '', '');
  for (const [d, tit] of [['conservar', 'CONSERVAR'], ['explorar', 'EXPLORAR'], ['reparar', 'REPARAR']]) {
    const xs = P.rel[d];
    if (xs.length) out.push(tit, ...xs.map((x) => `· «${x.cita}» (v. ${x.v})${x.nota ? ': ' + x.nota : ''}`), '');
  }
  if (E.notas.length) {
    out.push('NOTAS EXPLICATIVAS', '');
    E.notas.forEach((n, i) => out.push(`${i + 1}. ${n.recurso} (${n.lugar}): ${n.texto}${n.utilidad ? ' Utilidad: ' + n.utilidad : ''}`));
    if (E.cierre) out.push('', E.cierre);
    out.push('');
  }
  if (P.foco) out.push('TU FOCO', '', bloqueInfo(P.foco, E).capacidad, P.objetivo, `Cómo vas a saber que lo lograste: ${P.logro}`, '');
  P.tarjetas.forEach((t, i) => out.push(`${i + 1}. ${t.titulo}. ${t.consigna}`));
  if (P.tarjetas.length) out.push('');
  if (E.lecturaModelo) out.push(`Lectura modelo: ${E.lecturaModelo.obra}${E.lecturaModelo.pregunta ? ' ' + E.lecturaModelo.pregunta : ''}`, '');
  if (E.cita) out.push('OBRA CITADA', '', E.cita);
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
}
