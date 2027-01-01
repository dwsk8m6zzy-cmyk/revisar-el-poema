// El puente con «Revisar el poema» y con El Convivio: un poema llega o se va por la dirección, después de #. Módulo puro (sin DOM).
// Lo que va después de # no sale del navegador: no se manda a ningún servidor. Lo que llega es ajeno: se lee solo como texto.
export const REVISAR = 'https://laboratoriodelpoeta.com/revisar/', CONVIVIO = 'https://laboratoriodelpoeta.com/convivio/', MAXIMO = 20000; // el tope es el de Revisar
const parejo = (t) => String(t || '').normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
/** Dos textos son el mismo si dicen lo mismo con los mismos cortes; la cantidad de blancos no cuenta. */
export const llano = (t) => String(t || '').normalize('NFC').replace(/\r\n?/g, '\n').split('\n').map((r) => r.replace(/\s+/g, ' ').trim()).join('\n').replace(/\n{2,}/g, '\n\n').trim();

/** Adónde volver, si es una Hoja del Convivio en el mismo sitio; si no, ''. Es el mismo cierre que tiene Revisar: el poema puede ser inédito. */
export function volverSeguro(v) {
  const t = String(v || '').trim(), ruta = t.split(/[#?]/)[0], bien = (r) => (r === '/convivio' || r.startsWith('/convivio/')) && !r.includes('\\') && !r.includes('//') && !r.split('/').includes('..');
  if (/[\s\\\u0000-\u001f]/.test(t) || t.includes('://') || !bien(ruta)) return ''; try { return bien(decodeURIComponent(ruta)) ? t : ''; } catch { return ''; }
}
/** #texto=…&titulo=…&autor=…&modo=leer → { texto, titulo, autor, leer }, o null si no trae un poema. modo también puede ser comentar u orientar. También entiende #nuevo=…, el de Revisar, y #poema=…&volver=…, el del Convivio. */
export function entrada(hash) {
  const q = {}; for (const par of String(hash || '').replace(/^#/, '').split('&')) { const i = par.indexOf('='); if (i > 0) try { q[par.slice(0, i)] = decodeURIComponent(par.slice(i + 1).replace(/\+/g, ' ')); } catch { return null; } }
  const tx = String(q.texto || q.nuevo || q.poema || '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '').replace(/[\u00a0\u2028\u2029]/g, ' ').slice(0, MAXIMO); if (!/[\p{L}\p{N}]/u.test(tx)) return null;
  const corto = (x, n) => String(x || '').replace(/\s+/g, ' ').trim().slice(0, n); return { texto: tx, titulo: corto(q.titulo, 160), autor: corto(q.autor, 120), leer: q.modo === 'leer' || q.tipo === 'autor', ...(['comentar', 'orientar'].includes(q.modo) ? { modo: q.modo } : {}), ...(volverSeguro(q.volver) ? { volver: volverSeguro(q.volver) } : {}) };
}
/** La dirección que abre Revisar con el poema, o null si es más largo de lo que recibe. Uno que vino del Convivio sigue sabiendo adónde volver. */
export function haciaRevisar({ texto, titulo, autor, leer, volver }) {
  if (texto.length > MAXIMO) return null; const c = encodeURIComponent; volver = volverSeguro(volver); return `${REVISAR}#${volver ? 'poema' : 'nuevo'}=${c(texto)}${titulo ? `&titulo=${c(titulo)}` : ''}${autor ? `&autor=${c(autor)}` : ''}${volver ? `&volver=${c(volver)}` : leer ? '&tipo=autor' : ''}`;
}
/** La dirección que abre El Convivio con un poema que no salió de una Hoja: allá se elige el grupo y se publica, si se quiere. */
export function alGrupo({ texto, titulo, autor, leer }) {
  if (texto.length > MAXIMO) return null; const c = encodeURIComponent; return `${CONVIVIO}#nuevo=${c(texto)}${titulo ? `&titulo=${c(titulo)}` : ''}${autor ? `&autor=${c(autor)}` : ''}${leer ? '&modo=leer' : ''}`;
}
/** La vuelta a la Hoja: el texto y las notas, con lo que El Convivio ya lee: { verso, palabra, tipo, nota }. '' si no hay adónde volver. */
export function haciaConvivio(volver, texto, marcas) {
  const r = volverSeguro(volver); if (!r) return ''; const i = r.indexOf('#'), q = new URLSearchParams(i < 0 ? '' : r.slice(i + 1)); q.set('version', texto); q.set('marcas', JSON.stringify(marcas)); return `${i < 0 ? r : r.slice(0, i)}#${q}`;
}
/** Las notas propias y sin resolver. ls: los versos como llegaron, porque El Convivio las ancla en esa versión. notas: ya ubicadas ({ i, ido, w, l, t, firma, ok }); versos: [{ l, ws }]. */
export function notasDeVuelta(notas, versos, ls, firma = '') {
  return notas.filter((n) => !n.ok && !n.ido && (!n.firma || n.firma === firma)).map((n) => {
    if (n.i == null) return { verso: 1, palabra: '', tipo: 'nota', nota: `Sobre el poema entero: ${n.t}` };
    const f = versos[n.i], k = ls.indexOf(f.l), w = n.w && f.ws.find((x) => x.id === n.w); return { verso: k < 0 ? Math.min(n.i + 1, ls.length || 1) : k + 1, palabra: (k >= 0 && w?.t) || '', tipo: 'nota', nota: k < 0 ? `Sobre «${f.ws.map((x) => x.t).join(' ')}»: ${n.t}` : n.t };
  });
}
/** Qué parte de las palabras tienen en común, de 0 a 1. */
export function comun(a, b) {
  const x = parejo(a).split(' ').filter(Boolean), y = parejo(b).split(' ').filter(Boolean), n = new Map(); for (const w of x) n.set(w, (n.get(w) || 0) + 1);
  let k = 0; for (const w of y) if (n.get(w)) { n.set(w, n.get(w) - 1); k++; } return k / (Math.max(x.length, y.length) || 1);
}
/** Entre los poemas que ya están ({ texto, titulo, autor }), cuál es el que llega: { i, igual }, o null si es otro. */
export function reconocer(e, hay) {
  const i = hay.findIndex((d) => llano(d.texto) === llano(e.texto) && (!e.autor || !d.autor || parejo(e.autor) === parejo(d.autor))); if (i >= 0) return { i, igual: true };
  const ps = hay.map((d, n) => { const t = e.titulo && parejo(d.titulo) === parejo(e.titulo), c = comun(d.texto, e.texto); return { i: n, c: (e.autor && d.autor && parejo(e.autor) !== parejo(d.autor)) || c < (t ? 0.4 : 0.75) ? 0 : c }; }).filter((p) => p.c).sort((a, b) => b.c - a.c);
  return ps[0] ? { i: ps[0].i, igual: false } : null;
}
