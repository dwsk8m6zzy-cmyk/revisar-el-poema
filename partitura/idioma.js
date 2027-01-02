// Idioma de la interfaz. Los textos se escriben en español en su lugar; en.js tiene su versión en inglés.
// $t('texto') y $t`texto ${x}` devuelven la versión del idioma elegido. Lo que se interpola (palabras del poema,
// nombres que puso quien usa la aplicación) nunca se traduce: solo cambian los tramos escritos en el código.
// El idioma del poema es otra cosa: está en doc.lengua y decide cómo se cuentan sílabas, acentos y rimas.

const CLAVE = 'partitura-lengua', GUARDADO = 'pistas-del-poema-1';
function elegida() {
  if (globalThis.PARTITURA_LENGUA) return globalThis.PARTITURA_LENGUA; // para las pruebas
  try { const g = localStorage.getItem(CLAVE); if (g) return g === 'en' ? 'en' : 'es'; if (localStorage.getItem(GUARDADO)) return 'es'; } catch { /* sin almacenamiento */ }
  if (typeof document === 'undefined' || /^(es|ca|gl|eu)/i.test(navigator.language || 'es')) return 'es';
  try { localStorage.setItem(CLAVE, 'en'); } catch { /* sin almacenamiento */ } return 'en'; // se recuerda: la próxima vez ya hay un poema guardado, y eso significa español
}
export const LENGUA = elegida();
/** Guarda la elección; true si quedó guardada. */
export function elegirLengua(l) { try { localStorage.setItem(CLAVE, l); return localStorage.getItem(CLAVE) === l; } catch { return false; } }

const D = LENGUA === 'en' ? (await import('./en.js')).default : null;
export const faltan = new Set(); // textos sin versión en inglés, para la revisión

const marca = (i) => String.fromCharCode(0xE000 + i), MARCAS = /[\uE000-\uEFFF]/g;
/** Un tramo de texto: se busca con sus huecos numerados, y la versión puede cambiarlos de orden. */
function tramo(s) {
  const t = s.trim(); if (!t) return s;
  const hs = [], k = t.replace(MARCAS, (c) => `{${hs.push(c) - 1}}`), v = D[k];
  if (v != null) return s.replace(t, () => v.replace(/\{(\d)\}/g, (_, i) => hs[i] ?? ''));
  if (/[a-záéíóúñ]{2}/i.test(k.replace(/\{\d\}/g, ''))) faltan.add(k);
  return s.replace(/(^|[^\p{L}\d])v(?=[\uE000-\uEFFF])/gu, '$1L').replaceAll('«', '“').replaceAll('»', '”'); // «v3» es verso 3: L3
}
const porTramos = (k) => k.replace(/<[^>]*>|[^<]+/g, (s) => (s[0] === '<' ? s.replace(/(aria-label|title|placeholder)="([^"]*)"/g, (_, a, v) => `${a}="${tramo(v)}"`) : tramo(s)));

const vistas = new WeakMap();
export function $t(s, ...xs) {
  if (!Array.isArray(s)) return !D || typeof s !== 'string' ? s : s.includes('<') ? porTramos(s) : tramo(s);
  let p = vistas.get(s);
  if (!p) { p = s.map((q, i) => q + (i < xs.length ? marca(i) : '')).join(''); vistas.set(s, p = (D ? porTramos(p) : p).split(/([\uE000-\uEFFF])/)); }
  let o = ''; for (const q of p) { const i = q.length === 1 ? q.charCodeAt(0) - 0xE000 : -1; o += i >= 0 && i < xs.length ? xs[i] : q; }
  return o;
}
/** Traduce lo que ya está escrito en la página. */
export function traducirPagina(raiz = document.body) {
  document.documentElement.lang = LENGUA; if (!D) return;
  const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const n = w.currentNode; if (n.data.trim() && !n.parentElement.closest('script')) n.data = tramo(n.data); }
  for (const e of raiz.querySelectorAll('[aria-label], [title], [placeholder]')) for (const a of ['aria-label', 'title', 'placeholder']) if (e.hasAttribute(a)) e.setAttribute(a, tramo(e.getAttribute(a)));
}
