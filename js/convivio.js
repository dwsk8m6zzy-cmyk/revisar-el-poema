// La ida y vuelta con El Convivio (docs/CONVIVIO.md; modelo conceptual del Convivio, §5.1). Módulo puro.
//
// Ida:    …/revisar/#poema=TEXTO&volver=%2Fconvivio%2Fh%2F123   (también acepta «#revisar&poema=…»)
// Vuelta: /convivio/h/123#version=TEXTO&marcas=[{verso, palabra, tipo, nota}]
//
// Todo viaja después del #: el navegador no lo manda a ningún servidor ni lo ve Analytics.
// La vuelta solo va a una ruta del propio sitio que empiece por /convivio; cualquier otra
// dirección se descarta y el botón no aparece (el poema puede ser inédito).

import { isVerse, text, verseNumbers, findWord } from './model.js';
import { capas } from './marcas.js';

const MAXTEXTO = 20000;

/** La dirección de vuelta, si es segura; si no, ''. Mismo cierre que la versión de Grok. */
export function volverSeguro(v) {
  const t = String(v || '').trim();
  if (!t.startsWith('/convivio') || t.includes('\\') || t.includes('://') || /[\s\u0000]/.test(t)) return '';
  const ruta = t.split('#')[0].split('?')[0];
  if (ruta !== '/convivio' && !ruta.startsWith('/convivio/')) return '';
  let r;
  try { r = decodeURIComponent(ruta); } catch { return ''; }
  if (r.includes('\\') || r.includes('//') || r.split('/').includes('..')) return '';
  if (r !== '/convivio' && !r.startsWith('/convivio/')) return '';
  return t;
}

/** Lee el fragmento (#). Devuelve { texto, volver, titulo, autor } si trae un poema; si no, null. */
export function entradaConvivio(hash) {
  const h = String(hash || '').replace(/^#/, '');
  if (!/(^|&)poema=/.test(h)) return null;
  let q;
  try { q = new URLSearchParams(h); } catch { return null; }
  const texto = String(q.get('poema') || '').slice(0, MAXTEXTO);
  if (!texto.trim()) return null;
  return {
    texto,
    volver: volverSeguro(q.get('volver')),
    titulo: String(q.get('titulo') || '').trim().slice(0, 160),
    autor: String(q.get('autor') || '').trim().slice(0, 120),
  };
}

/**
 * El texto revisado, con las estrofas intactas: un renglón en blanco entre estrofas y la
 * sangría como espacios al principio del verso (cuatro por nivel, como al pegar).
 */
export function version(doc) {
  const out = [];
  for (const l of doc.cur || []) {
    if (l.slot) continue;
    if (l.gap) { if (out.length && out[out.length - 1] !== '') out.push(''); continue; }
    const v = l.ws.map((w) => text(doc, w)).filter(Boolean).join(' ');
    if (v) out.push(' '.repeat((l.ind || 0) * 4) + v);
  }
  while (out.length && out[out.length - 1] === '') out.pop();
  return out.join('\n');
}

/**
 * Las marcas, en el formato que ya lee El Convivio: { verso, palabra, tipo, nota }.
 * verso cuenta solo los versos (no los blancos entre estrofas), desde 1.
 * tipo: «resaltar <color>», «subrayar», «tachar», «titulillo», «recuadro» o «nota».
 * nota: el texto de las notas que tocan ese verso (o el concepto del titulillo o recuadro).
 */
export function marcas(doc) {
  const nums = verseNumbers(doc.cur || []);
  const versoDe = (w) => { const f = findWord(doc.cur || [], w); return f && isVerse(f.line) ? nums[f.line.id] : null; };
  const notas = new Map(); // verso → textos
  for (const n of doc.notes || []) {
    if (n.kind !== 'nota' || !n.texto) continue;
    const vs = new Set(n.ws.map(versoDe).filter(Boolean));
    for (const v of vs) notas.set(v, [...(notas.get(v) || []), n.texto]);
  }
  const notaDe = (v) => (notas.get(v) || []).join('\n');
  const out = [];
  const conMarca = new Set();
  const poner = (w, tipo, nota) => {
    const v = versoDe(w);
    if (!v) return;
    conMarca.add(v);
    out.push({ verso: v, palabra: text(doc, w), tipo, nota: nota ?? notaDe(v) });
  };
  for (const [w, c] of capas(doc)) {
    for (const col of c.res) poner(w, 'resaltar ' + col);
    if (c.sub.length) poner(w, 'subrayar');
  }
  for (const s of doc.strokes || []) if (s.type === 'tachar' && !s.aplicado) for (const w of s.ws || []) poner(w, 'tachar');
  for (const n of doc.notes || []) {
    if ((n.kind === 'titulillo' || n.kind === 'recuadro') && n.concepto) {
      const w = n.ws.find((x) => versoDe(x));
      if (w) poner(w, n.kind, n.concepto);
    }
  }
  for (const [v, ts] of notas) if (!conMarca.has(v)) out.push({ verso: v, palabra: '', tipo: 'nota', nota: ts.join('\n') });
  out.sort((a, b) => a.verso - b.verso);
  return out;
}

/**
 * Las direcciones que llevan el poema a las otras dos aplicaciones, con su texto actual y sin marcas ni notas.
 * partitura: si vino de una Hoja, lleva también la vuelta. convivio: allá se elige el grupo y se publica, si se quiere.
 * null si el poema está vacío o pasa el tope.
 */
export function llevar(doc, volver = '') {
  const c = encodeURIComponent;
  const texto = version(doc);
  if (!texto || texto.length > MAXTEXTO) return null;
  const datos = `${doc.title ? '&titulo=' + c(doc.title) : ''}${doc.author ? '&autor=' + c(doc.author) : ''}`;
  const v = volverSeguro(volver);
  return {
    partitura: v ? `/partitura/#poema=${c(texto)}&volver=${c(v)}${datos}` : `/partitura/#texto=${c(texto)}${datos}`,
    convivio: `/convivio/#nuevo=${c(texto)}${datos}`,
  };
}

/** La dirección de vuelta con version y marcas después del #, o '' si volver no es segura. */
export function vuelta(volver, doc) {
  const r = volverSeguro(volver);
  if (!r) return '';
  const i = r.indexOf('#');
  const base = i >= 0 ? r.slice(0, i) : r;
  const q = new URLSearchParams(i >= 0 ? r.slice(i + 1) : '');
  q.set('version', version(doc));
  q.set('marcas', JSON.stringify(marcas(doc)));
  return `${base}#${q.toString()}`;
}
