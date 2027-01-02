// PDF de los avances: una página (o más, si el poema es largo) por cada guardado, con el poema
// como se ve en la aplicación: resaltados, subrayados, lápiz y conceptos. Todo vectorial: el texto
// es texto (se puede buscar, copiar y anotar) y las marcas son trazos, nítidos a cualquier zoom.
// Al final, el último avance capa por capa, para mirar una cosa por vez.
//
// Recibe escenas ya medidas (js/escena.js las toma de la pantalla): este módulo no toca el DOM.
// Escena: { ancho, alto, cortes: [y], prims } en píxeles de pantalla, y por primitiva:
//   { k: 'rect', x, y, w, h, c, a, redondo }       un fondo (redondo: un círculo)
//   { k: 'path', d, m: [a,b,c,d,e,f], borde, grosor, relleno, a, ab, ar, guiones, punta }
//   { k: 'text', x, base, t, f: 'lm'|'lmi'|'o4'|'o5', s, c, a }

import { FUENTES } from './entregapdf.js';

const A4 = [595.28, 841.89];
const CM = 28.3465;
const MARGEN = { x: 2 * CM, arriba: 2.2 * CM, abajo: 2 * CM };
const PIE = { s: 9, base: 1 * CM };
const GRIS = '#6e6e73';

/** Nombre del archivo: «AAAA-MM-DD · Avances de «Título».pdf». */
export const nombreAvances = (titulo, fecha = new Date()) => {
  const d = new Date(fecha);
  const iso = Number.isNaN(+d) ? '' : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} · `;
  return `${iso}Avances de «${String(titulo || 'Sin título').replace(/[/\\]/g, '-')}».pdf`;
};

/**
 * Qué guardados van: todos, menos los que no cambian nada respecto del anterior (ni el texto ni
 * ninguna anotación). Así el PDF no repite páginas iguales.
 */
export function avancesDistintos(saves, firma) {
  const out = [];
  let prev = null;
  for (const s of saves || []) {
    const f = firma(s.doc);
    if (f !== prev) out.push(s);
    prev = f;
  }
  return out;
}

/**
 * Los avances de un PDF: los guardados distintos y, al final, lo que está en pantalla si no coincide
 * con el último guardado (o si no hay ninguno). El de pantalla lleva { ahora: true }.
 */
export function avancesConAhora(saves, ahora, firma) {
  const out = avancesDistintos(saves, firma);
  if (ahora && (!out.length || firma(out.at(-1).doc) !== firma(ahora))) out.push({ doc: ahora, ahora: true });
  return out;
}

/** Huella de un guardado: lo que se ve en la página. */
export function huella(doc) {
  const ws = (l) => (l?.ws || []).map((w) => doc.words?.[w]?.t ?? '').join(' ');
  return JSON.stringify([doc.title, ws(doc.tit), (doc.cur || []).map((l) => [l.gap ? 1 : 0, l.ind || 0, ws(l)]),
    doc.marks || [], doc.strokes || [], doc.notes || [], doc.legend || null]);
}

/** Color «#rrggbb» o «rgb(a)» → { r, g, b, a } en 0..1. */
export function color(c) {
  if (!c || c === 'none' || c === 'transparent') return null;
  let m = /^#([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(c);
  if (m) return { r: parseInt(m[1].slice(0, 2), 16) / 255, g: parseInt(m[1].slice(2, 4), 16) / 255, b: parseInt(m[1].slice(4, 6), 16) / 255, a: m[2] ? parseInt(m[2], 16) / 255 : 1 };
  m = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i.exec(c);
  if (m) {
    const a = m[4] == null ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    return { r: +m[1] / 255, g: +m[2] / 255, b: +m[3] / 255, a };
  }
  return null;
}

/** Cortes de página: se parte entre versos, nunca dentro de uno. Devuelve [[desde, hasta]] en px. */
export function partir(alto, cortes, cabe) {
  const out = [];
  let desde = 0;
  const cs = [...new Set(cortes)].filter((y) => y > 0 && y < alto).sort((a, b) => a - b);
  while (alto - desde > cabe) {
    const hasta = cs.filter((y) => y > desde + 1 && y - desde <= cabe).at(-1) ?? desde + cabe;
    out.push([desde, hasta]);
    desde = hasta;
  }
  out.push([desde, alto]);
  return out;
}

// producto de matrices afines [a b c d e f] (como en SVG y PDF): primero n, después m
const por = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];

/**
 * Bytes del PDF.
 * @param {object} D  { titulo, nombre, autor, anio, fecha, paginas: [{ titulo, sub, escena, rotulo, notas }] }
 *   notas: renglones que van debajo de la vista (la devolución visual), bajo el rótulo.
 */
export async function avancesPDF(D, { PDFLib, fontkit, fuentes }) {
  const { rgb } = PDFLib;
  const pdf = await PDFLib.PDFDocument.create();
  pdf.registerFontkit(fontkit);
  const F = {}, caras = {};
  for (const k of Object.keys(FUENTES)) {
    const bytes = fuentes[k] instanceof Uint8Array ? fuentes[k] : new Uint8Array(fuentes[k]);
    F[k] = await pdf.embedFont(bytes, { subset: false });
    caras[k] = F[k].embedder?.font || fontkit.create(bytes);
  }
  pdf.setTitle(D.nombre || `Avances de «${D.titulo}»`);
  pdf.setAuthor(D.autor || 'Laboratorio del Poeta');
  pdf.setSubject('Laboratorio del Poeta · Revisar el poema');
  pdf.setLanguage('es');
  pdf.setCreator('Revisar el poema');
  pdf.setProducer('Revisar el poema (pdf-lib)');
  const anio = D.anio || new Date().getFullYear();
  const tinta = (c) => { const x = color(c) || { r: 0, g: 0, b: 0, a: 1 }; return { c: rgb(x.r, x.g, x.b), a: x.a }; };
  // tramos de texto según qué fuente tiene cada signo; lo que falta va con la de signos
  const tramos = (t, f) => {
    const out = [];
    for (const ch of t) {
      const cp = ch.codePointAt(0);
      const k = caras[f]?.hasGlyphForCodePoint?.(cp) ? f : caras.sg?.hasGlyphForCodePoint?.(cp) ? 'sg' : caras.hq?.hasGlyphForCodePoint?.(cp) ? 'hq' : f;
      if (out.length && out.at(-1).f === k) out.at(-1).t += ch; else out.push({ t: ch, f: k });
    }
    return out;
  };
  const escribir = (page, t, x, y, f, s, c) => {
    const { c: col, a } = tinta(c);
    for (const tr of tramos(t, f)) {
      page.drawText(tr.t, { x, y, size: s, font: F[tr.f], color: col, opacity: a });
      x += F[tr.f].widthOfTextAtSize(tr.t, s);
    }
  };
  const ancho = (t, f, s) => tramos(t, f).reduce((w, tr) => w + F[tr.f].widthOfTextAtSize(tr.t, s), 0);
  const pie = (page) => { const t = `© ${anio} Laboratorio del Poeta`; escribir(page, t, (A4[0] - ancho(t, 'lm', PIE.s)) / 2, PIE.base, 'lm', PIE.s, GRIS); };

  const util = A4[0] - 2 * MARGEN.x;
  for (const pag of D.paginas) {
    const E = pag.escena;
    const s = Math.min(1, util / Math.max(1, E.ancho)); // px → pt; nunca más grande que en pantalla
    const ox = MARGEN.x + (util - E.ancho * s) / 2;
    const cabeza = 52;
    const cabe = (A4[1] - MARGEN.arriba - MARGEN.abajo - cabeza) / s;
    const trozos = partir(E.alto, E.cortes || [], cabe);
    trozos.forEach(([desde, hasta], i) => {
      const page = pdf.addPage(A4);
      // encabezado: «Avance 3» y, al lado, la fecha (o la capa); debajo, una regla fina
      const y0 = A4[1] - MARGEN.arriba + 14;
      escribir(page, pag.titulo + (trozos.length > 1 ? ` (${i + 1}/${trozos.length})` : ''), MARGEN.x, y0, 'o5', 13, '#1d1d1f');
      if (pag.sub) escribir(page, pag.sub, A4[0] - MARGEN.x - ancho(pag.sub, 'o4', 10), y0 + 1, 'o4', 10, GRIS);
      page.drawLine({ start: { x: MARGEN.x, y: y0 - 9 }, end: { x: A4[0] - MARGEN.x, y: y0 - 9 }, thickness: 0.5, color: rgb(0.85, 0.83, 0.8) });
      const arriba = A4[1] - MARGEN.arriba - cabeza + 14;
      // px de la escena → pt de la página; el trozo se recorta para que nada asome de otro
      const P = [s, 0, 0, -s, ox, arriba + desde * s];
      const X = (x) => ox + x * s, Y = (y) => arriba - (y - desde) * s;
      page.pushOperators(PDFLib.pushGraphicsState(), PDFLib.rectangle(ox - 40, Y(hasta) - 2, E.ancho * s + 80, (hasta - desde) * s + 4), PDFLib.clip(), PDFLib.endPath());
      for (const p of E.prims) {
        if (p.k === 'rect') {
          if (p.y > hasta + 4 || p.y + p.h < desde - 4) continue;
          const { c, a } = tinta(p.c);
          const op = (p.a ?? 1) * a;
          if (p.redondo) page.drawEllipse({ x: X(p.x + p.w / 2), y: Y(p.y + p.h / 2), xScale: (p.w / 2) * s, yScale: (p.h / 2) * s, color: c, opacity: op });
          else page.drawRectangle({ x: X(p.x), y: Y(p.y + p.h), width: p.w * s, height: p.h * s, color: c, opacity: op });
        } else if (p.k === 'text') {
          if (p.base < desde - 2 || p.base - p.s > hasta + 2) continue;
          escribir(page, p.t, X(p.x), Y(p.base), p.f, p.s * s, p.c);
        } else if (p.k === 'path') {
          // drawSvgPath invierte el eje y por su cuenta: se compensa con la matriz
          const M = por(por(P, p.m || [1, 0, 0, 1, 0, 0]), [1, 0, 0, -1, 0, 0]);
          page.pushOperators(PDFLib.pushGraphicsState(), PDFLib.concatTransformationMatrix(...M));
          const o = {};
          const b = color(p.borde) && tinta(p.borde), r = color(p.relleno) && tinta(p.relleno); // «none» no pinta
          if (b && p.grosor > 0) { o.borderColor = b.c; o.borderWidth = p.grosor; o.borderOpacity = (p.ab ?? 1) * b.a * (p.a ?? 1); if (p.guiones?.length) o.borderDashArray = p.guiones; if (p.punta) o.borderLineCap = p.punta === 'round' ? PDFLib.LineCapStyle.Round : p.punta === 'square' ? PDFLib.LineCapStyle.Projecting : PDFLib.LineCapStyle.Butt; }
          if (r) { o.color = r.c; o.opacity = (p.ar ?? 1) * r.a * (p.a ?? 1); }
          if (o.borderColor || o.color) page.drawSvgPath(p.d, { x: 0, y: 0, scale: 1, ...o });
          page.pushOperators(PDFLib.popGraphicsState());
        }
      }
      page.pushOperators(PDFLib.popGraphicsState());
      pie(page);
      if (i === trozos.length - 1 && pag.notas?.length) lectura(page, pag, Y(hasta));
    });
  }
  return pdf.save();

  /**
   * Debajo de la vista, lo que muestra (js/lectura.js): un rótulo y los renglones, con sangría
   * francesa. Si no entra, sigue en otra página con el mismo encabezado.
   */
  function lectura(page, pag, yFin) {
    const S = 10.5, LH = 15, X0 = MARGEN.x, W = util, SANGRIA = 12;
    const renglones = (t) => {
      const out = [];
      let linea = '';
      for (const p of t.split(/\s+/)) {
        const prueba = linea ? linea + ' ' + p : p;
        if (ancho(prueba, 'o4', S) > W - SANGRIA && linea) { out.push(linea); linea = p; } else linea = prueba;
      }
      if (linea) out.push(linea);
      return out;
    };
    let y = yFin - 26;
    const nueva = () => {
      page = pdf.addPage(A4);
      const y0 = A4[1] - MARGEN.arriba + 14;
      escribir(page, pag.titulo, MARGEN.x, y0, 'o5', 13, '#1d1d1f');
      page.drawLine({ start: { x: MARGEN.x, y: y0 - 9 }, end: { x: A4[0] - MARGEN.x, y: y0 - 9 }, thickness: 0.5, color: rgb(0.85, 0.83, 0.8) });
      pie(page);
      y = y0 - 34;
    };
    if (y - 2 * LH < MARGEN.abajo) nueva();
    page.drawLine({ start: { x: X0, y: y + 14 }, end: { x: X0 + 40, y: y + 14 }, thickness: 1.2, color: rgb(0.965, 0.855, 0.29) });
    escribir(page, pag.rotulo || 'Lo que muestra esta vista', X0, y, 'o5', 11, '#1d1d1f');
    y -= LH + 4;
    for (const n of pag.notas) {
      const rs = renglones(n);
      rs.forEach((r, k) => {
        if (y < MARGEN.abajo) nueva();
        if (k === 0) escribir(page, '·', X0 + 2, y, 'o5', S, GRIS);
        escribir(page, r, X0 + SANGRIA, y, 'o4', S, '#1d1d1f');
        y -= LH;
      });
      y -= 3;
    }
  }
}

/** Agrega las páginas de `extra` al final de `base` (los dos, bytes de PDF). */
export async function unirPDF(base, extra, { PDFLib }) {
  const a = await PDFLib.PDFDocument.load(base);
  const b = await PDFLib.PDFDocument.load(extra);
  for (const p of await a.copyPages(b, b.getPageIndices())) a.addPage(p);
  return a.save();
}
