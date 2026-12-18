// Ejemplario abierto (docs/DISENO.md, «Ejemplario abierto»). Módulo puro.
// Un fragmento marcado del poema se guarda como ficha, ordenada por recurso: un operador,
// una categoría (o distinción) de la Obra, o un recurso propio. Las fichas son de la persona,
// no del poema: viven aparte de los documentos, con copia en Drive, y están pensadas para
// publicarse después (índice por recurso, novedades, una página por ficha).
//
// ficha = {
//   id, creada (ISO), recurso: 'op:corte' | 'cat:ritmo' | 'cat:pausas' | 'propio:nombre',
//   versos: [{ n, ind, ps: [{ t, res?: [color], sub?: [{ color, style }] }] }],  (n = 0: el título)
//   comentario, cita, idioma, autorFicha, poema: { id, titulo, autor }, publicar: false
// }

import { OPERATORS } from './diff.js';
import { OPS_FUNDAMENTO, verseNumbers, isVerse, text } from './model.js';
import { CATEGORIAS, alfabetico } from './fundamentos.js';
import { capas } from './marcas.js';
import { autorMLA } from './cita.js';

export const PREFIJOS = ['op', 'cat', 'propio'];
const ETIQ = new Set(CATEGORIAS.flatMap((c) => [c.nombre, ...c.subs]));

/** Separa una clave de recurso en su tipo y su nombre. */
export function partes(clave) {
  const i = String(clave || '').indexOf(':');
  return i < 0 ? { tipo: null, nombre: '' } : { tipo: clave.slice(0, i), nombre: clave.slice(i + 1) };
}

/** ¿Es una clave de recurso válida? */
export function valido(clave) {
  const { tipo, nombre } = partes(clave);
  if (tipo === 'op') return OPS_FUNDAMENTO.includes(nombre);
  if (tipo === 'cat') return ETIQ.has(nombre);
  if (tipo === 'propio') return !!nombre.trim();
  return false;
}

/** Nombre del recurso para mostrar: el operador con su signo; la categoría o el propio, tal cual. */
export function nombreRecurso(clave, lang = 'es') {
  const { tipo, nombre } = partes(clave);
  if (tipo === 'op') { const o = OPERATORS[nombre]; return o ? `${o.sym} ${o[lang] || o.es}` : nombre; }
  return nombre;
}

/** La categoría de la Obra de una clave 'cat:…' (para agrupar las distinciones bajo la suya). */
const categoriaDe = (nombre) => CATEGORIAS.find((c) => c.nombre === nombre || c.subs.includes(nombre));

/**
 * El menú de recursos para elegir al guardar una ficha: operadores, categorías de la Obra
 * (cada una entera y sus distinciones, en orden alfabético) y los propios.
 * Devuelve [{ grupo, items: [{ clave, nombre }] }].
 */
export function menuRecursos(propios = [], lang = 'es') {
  const ops = OPS_FUNDAMENTO.map((k) => ({ clave: 'op:' + k, nombre: nombreRecurso('op:' + k, lang) }));
  const cats = alfabetico(CATEGORIAS.map((c) => c.nombre)).map((n) => CATEGORIAS.find((c) => c.nombre === n))
    .map((c) => ({ grupo: c.nombre, items: [c.nombre, ...alfabetico(c.subs)].map((e) => ({ clave: 'cat:' + e, nombre: e })) }));
  const suyos = alfabetico([...new Set(propios.map((p) => String(p).trim()).filter(Boolean))]).map((p) => ({ clave: 'propio:' + p, nombre: p }));
  return [{ grupo: 'operadores', items: ops }, ...cats, ...(suyos.length ? [{ grupo: 'propios', items: suyos }] : [])];
}

/**
 * Las palabras de una línea, cada una con sus capas de resaltado y subrayado
 * (así la ficha muestra el fragmento marcado tal como se ve en el poema).
 */
function palabras(doc, ws, cs) {
  return ws.filter((w) => doc.words[w]).map((w) => {
    const p = { t: text(doc, w) };
    const c = cs.get(w);
    if (c?.res.length) p.res = [...c.res];
    if (c?.sub.length) p.sub = c.sub.map((s) => ({ ...s }));
    return p;
  });
}

/**
 * El fragmento: los versos enteros que contienen las palabras elegidas (o los versos
 * elegidos), en el orden del poema, con su número y sus marcas. El título cuenta como verso 0.
 */
export function fragmento(doc, { ws = [], lines = [] } = {}) {
  const pw = new Set(ws), pl = new Set(lines);
  const cs = capas(doc);
  const nums = verseNumbers(doc.cur);
  const out = [];
  if (doc.tit?.ws?.length && (pl.has(doc.tit.id) || doc.tit.ws.some((w) => pw.has(w)))) out.push({ n: 0, ind: 0, ps: palabras(doc, doc.tit.ws, cs) });
  for (const l of doc.cur) {
    if (!isVerse(l)) continue;
    if (pl.has(l.id) || l.ws.some((w) => pw.has(w))) out.push({ n: nums[l.id], ind: l.ind || 0, ps: palabras(doc, l.ws, cs) });
  }
  return out;
}

/** La fuente del fragmento, en MLA: «Apellido, Nombre. «Título».» (se puede completar a mano). */
export function fuente(doc) {
  const autor = autorMLA(doc.author);
  const titulo = String(doc.title || '').trim() || 'Sin título';
  const tit = /[.!?…]$/.test(titulo) ? `«${titulo}»` : `«${titulo}».`;
  return `${autor ? (/[.!?…]$/.test(autor) ? autor : autor + '.') + ' ' : ''}${tit}`;
}

let cuenta = 0;
const nuevoId = () => 'f' + Date.now().toString(36) + (cuenta++).toString(36) + Math.random().toString(36).slice(2, 6);

/** Una ficha nueva a partir de una selección del poema. Null si no hay fragmento o recurso válido. */
export function crearFicha(doc, sel, { recurso, comentario = '', cita, autorFicha = '', idioma = 'es', fecha } = {}) {
  if (!valido(recurso)) return null;
  const versos = fragmento(doc, sel);
  if (!versos.length) return null;
  return {
    id: nuevoId(),
    creada: fecha || new Date().toISOString(),
    recurso,
    versos,
    comentario: String(comentario).trim(),
    cita: String(cita ?? fuente(doc)).trim(),
    idioma,
    autorFicha: String(autorFicha).trim(),
    poema: { id: doc.id, titulo: doc.title || '', autor: doc.author || '' },
    publicar: false,
  };
}

/** Cambia el recurso, el comentario o la cita de una ficha (devuelve una ficha nueva). */
export function editar(f, { recurso, comentario, cita, publicar } = {}, fecha) {
  const g = { ...f, cambiada: fecha || new Date().toISOString() };
  if (recurso !== undefined && valido(recurso)) g.recurso = recurso;
  if (comentario !== undefined) g.comentario = String(comentario).trim();
  if (cita !== undefined) g.cita = String(cita).trim();
  if (publicar !== undefined) g.publicar = !!publicar;
  return g;
}

/** Texto del fragmento, verso por verso (con la sangría). */
export const textoVersos = (f) => f.versos.map((v) => ' '.repeat((v.ind || 0) * 4) + v.ps.map((p) => p.t).join(' ')).join('\n');

/** La ficha como texto, para copiar o mandar. */
export function textoFicha(f, lang = 'es') {
  const nums = f.versos.map((v) => v.n).filter((n) => n > 0);
  const donde = nums.length ? (nums.length > 1 ? `vv. ${nums[0]}–${nums.at(-1)}` : `v. ${nums[0]}`) : (lang === 'en' ? 'title' : 'título');
  return [nombreRecurso(f.recurso, lang), '', textoVersos(f), '', f.comentario, f.comentario ? '' : null, `${f.cita} ${donde}.`]
    .filter((x) => x !== null).join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

/** Las fichas más nuevas primero. */
export const novedades = (fichas) => [...fichas].sort((a, b) => (a.creada < b.creada ? 1 : a.creada > b.creada ? -1 : 0));

/**
 * El índice por recurso, solo con lo que tiene fichas: operadores en su orden, después las
 * categorías de la Obra (las distinciones bajo la suya), después los propios.
 * Devuelve [{ grupo, items: [{ clave, nombre, n }] }].
 */
export function indice(fichas, lang = 'es') {
  const n = new Map();
  for (const f of fichas) n.set(f.recurso, (n.get(f.recurso) || 0) + 1);
  const con = (clave) => ({ clave, nombre: nombreRecurso(clave, lang), n: n.get(clave) || 0 });
  const out = [];
  const ops = OPS_FUNDAMENTO.map((k) => con('op:' + k)).filter((x) => x.n);
  if (ops.length) out.push({ grupo: 'operadores', items: ops });
  for (const c of alfabetico(CATEGORIAS.map((x) => x.nombre)).map((x) => categoriaDe(x))) {
    const items = [c.nombre, ...alfabetico(c.subs)].map((e) => con('cat:' + e)).filter((x) => x.n);
    if (items.length) out.push({ grupo: c.nombre, items });
  }
  const propios = alfabetico([...n.keys()].filter((k) => partes(k).tipo === 'propio').map((k) => partes(k).nombre)).map((p) => con('propio:' + p));
  if (propios.length) out.push({ grupo: 'propios', items: propios });
  return out;
}

/** Las fichas de un recurso (la categoría entera incluye sus distinciones), las nuevas primero. */
export function delRecurso(fichas, clave) {
  const { tipo, nombre } = partes(clave);
  const c = tipo === 'cat' ? CATEGORIAS.find((x) => x.nombre === nombre) : null;
  const claves = c ? new Set([c.nombre, ...c.subs].map((e) => 'cat:' + e)) : new Set([clave]);
  return novedades(fichas.filter((f) => claves.has(f.recurso)));
}

const corto = (s, max) => (typeof s === 'string' ? s.slice(0, max) : '');

/** Limpia las fichas al leerlas (del almacenamiento, de Drive o de una copia). */
export function limpiar(lista) {
  if (!Array.isArray(lista)) return [];
  const vistos = new Set();
  const out = [];
  for (const f of lista) {
    if (!f || typeof f !== 'object' || typeof f.id !== 'string' || vistos.has(f.id) || !valido(f.recurso)) continue;
    const versos = (Array.isArray(f.versos) ? f.versos : []).filter((v) => v && Array.isArray(v.ps)).map((v) => ({
      n: Number.isInteger(v.n) && v.n >= 0 ? v.n : 0,
      ind: Number.isInteger(v.ind) ? Math.max(0, Math.min(8, v.ind)) : 0,
      ps: v.ps.filter((p) => p && typeof p.t === 'string').map((p) => {
        const q = { t: corto(p.t, 200) };
        if (Array.isArray(p.res) && p.res.length) q.res = p.res.filter((c) => typeof c === 'string');
        if (Array.isArray(p.sub) && p.sub.length) q.sub = p.sub.filter((s) => s && typeof s.color === 'string').map((s) => ({ color: s.color, style: typeof s.style === 'string' ? s.style : 'continuo' }));
        return q;
      }),
    })).filter((v) => v.ps.length);
    if (!versos.length) continue;
    vistos.add(f.id);
    out.push({
      id: f.id,
      creada: typeof f.creada === 'string' ? f.creada : new Date(0).toISOString(),
      recurso: f.recurso,
      versos,
      comentario: corto(f.comentario, 4000),
      cita: corto(f.cita, 600),
      idioma: typeof f.idioma === 'string' ? f.idioma.slice(0, 8) : 'es',
      autorFicha: corto(f.autorFicha, 120),
      poema: { id: corto(f.poema?.id, 80), titulo: corto(f.poema?.titulo, 300), autor: corto(f.poema?.autor, 200) },
      publicar: f.publicar === true,
      ...(typeof f.cambiada === 'string' ? { cambiada: f.cambiada } : {}),
    });
  }
  return out;
}

/**
 * Junta dos listas (la de este dispositivo y la de Drive o una copia): por id, gana la
 * modificada más tarde; las que faltan se suman. Las borradas se recuerdan en `borradas`.
 */
export function juntar(mias, otras, borradas = []) {
  const fuera = new Set(borradas);
  const m = new Map();
  for (const f of [...limpiar(otras), ...limpiar(mias)]) {
    if (fuera.has(f.id)) continue;
    const ya = m.get(f.id);
    if (!ya || (f.cambiada || f.creada) >= (ya.cambiada || ya.creada)) m.set(f.id, f);
  }
  return novedades([...m.values()]);
}
