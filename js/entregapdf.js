// El PDF de la devolución, producido en la aplicación (docs/ENTREGA.md).
//
// Dibuja las mismas cuatro páginas que entregaHTML (js/entrega.js), con texto
// vectorial y las fuentes incrustadas: Latin Modern en la lectura y la revisión,
// Outfit y amarillo en las páginas del Kit. Así el PDF se puede subir a Drive sin
// pasar por el diálogo de impresión.
//
// Módulo puro: recibe pdf-lib, fontkit y los bytes de las fuentes, y devuelve los
// bytes del PDF. En el navegador los carga cargarPDF(); en las pruebas, Node.

import { subtitulo, plan, bloqueInfo, rotuloBloque, concienciaDe, MOMENTOS, INTENCION, AYUDA, DIR, SIGNO } from './entrega.js';

const CM = 72 / 2.54;
const A4 = [595.28, 841.89];
/** Medidas de la plantilla «Revisión comparada» (1rem = 12 pt) y del Kit. */
const I = { t: 1.75 * CM, b: 1.75 * CM, l: 2.5 * CM, r: 2.5 * CM, fondo: null };
const K = { t: 1.4 * CM, b: 1.75 * CM, l: 1.8 * CM, r: 1.8 * CM, fondo: '#fbfaf7' };
/** El pie, igual en todas las páginas: «© año Laboratorio del Poeta», Latin Modern 9 pt, gris, centrado, a 1 cm del borde. */
const PIE = { s: 9, base: 1 * CM };
const COLOR = { texto: '#000000', num: '#666666', antes: '#999999', despues: '#f5d60d', tinta: '#1d1d1f', gris: '#6e6e73', linea: '#dfdbd3', amarillo: '#f6da4a', blanco: '#ffffff', pidio: '#333333', signo: '#444444' };

/** Archivos de las fuentes, en fonts/. */
export const FUENTES = { lm: 'lmroman17-regular.ttf', lmi: 'lmroman12-italic.ttf', o4: 'outfit-latin-400-normal.ttf', o5: 'outfit-latin-500-normal.ttf', sg: 'signos-dejavu.ttf', hq: 'horquillas-noto-music.ttf' };

// ---------- piezas de texto ----------
// Una pieza: { t, f: 'lm'|'lmi'|'o4'|'o5', s: tamaño, c: color, u: color del subrayado, sub, ls: espaciado }

/** Versalitas, como font-variant: small-caps: las mayúsculas quedan, las minúsculas pasan a mayúsculas más chicas. */
function versalitas(t, f, s, c) {
  const out = [];
  for (const ch of t) {
    const chica = ch !== ch.toUpperCase();
    const x = { t: chica ? ch.toUpperCase() : ch, f, s: chica ? s * 0.78 : s, c };
    const u = out.at(-1);
    if (u && u.s === x.s) u.t += x.t; else out.push(x);
  }
  return out;
}

/** «Bajo [[la tierra]]» → piezas con el tramo entre [[ ]] subrayado. */
function marcadas(v, f, s, c, u) {
  const out = [];
  v.split(/(\[\[.+?\]\])/).forEach((x) => {
    if (!x) return;
    const m = x.match(/^\[\[(.+)\]\]$/);
    out.push(m ? { t: m[1], f, s, c, u } : { t: x, f, s, c });
  });
  return out;
}

/** Notación formal mínima: «τ_{n+1}», «Adj_emo» → base en cursiva con subíndice. */
function formalPiezas(s, size) {
  const out = [];
  const re = /([A-Za-zÁ-úτ]+)_(?:\{([^}]+)\}|([A-Za-zÁ-ú0-9]+))/g;
  let i = 0, m;
  while ((m = re.exec(s))) {
    if (m.index > i) out.push({ t: s.slice(i, m.index), f: 'lm', s: size });
    out.push({ t: m[1], f: 'lmi', s: size }, { t: m[2] || m[3], f: 'lm', s: size, sub: true });
    i = re.lastIndex;
  }
  if (i < s.length) out.push({ t: s.slice(i), f: 'lm', s: size });
  return out;
}

// ---------- el lienzo ----------

class Lienzo {
  constructor(L, pdf, fuentes, caras, anio) {
    this.L = L; this.pdf = pdf; this.F = fuentes; this.caras = caras; this.anio = anio;
    this.paginas = [];
  }

  rgb(hex) { const n = parseInt(hex.slice(1), 16); return this.L.rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255); }

  /** Una página nueva con el estilo dado (I o K); `cabecera` la dibuja arriba y devuelve la y donde sigue. */
  nueva(estilo, cabecera) {
    const page = this.pdf.addPage(A4);
    if (estilo.fondo) page.drawRectangle({ x: 0, y: 0, width: A4[0], height: A4[1], color: this.rgb(estilo.fondo) });
    const pie = [{ t: `© ${this.anio} Laboratorio del Poeta`, f: 'lm', s: PIE.s, c: COLOR.num }];
    this.dibujar(page, pie, (A4[0] - this.ancho(pie)) / 2, PIE.base);
    const p = { page, estilo, cabecera };
    this.paginas.push(p);
    p.y0 = cabecera ? cabecera(p) : A4[1] - estilo.t;
    return p;
  }

  /** Cursor: { p: página, y: altura desde abajo }. Si no entra `h`, pasa a una página nueva del mismo estilo. */
  lugar(cur, h) {
    if (cur.y - h >= cur.p.estilo.b) return cur;
    const i = this.paginas.indexOf(cur.p);
    const p = this.paginas[i + 1] || this.nueva(cur.p.estilo, cur.p.cabecera);
    return { p, y: p.y0 };
  }

  /** Separa una pieza en tramos según qué fuente tiene cada signo (los que faltan van con la de signos). */
  tramos(x) {
    const cara = this.caras[x.f];
    const out = [];
    for (const ch of x.t) {
      const cp = ch.codePointAt(0);
      const f = ch === '⌕' ? 'lupa' : cara.hasGlyphForCodePoint(cp) || cp === 32 ? x.f : this.caras.sg.hasGlyphForCodePoint(cp) ? 'sg' : this.caras.hq.hasGlyphForCodePoint(cp) ? 'hq' : x.f;
      const ult = out.at(-1);
      if (ult && ult.f === f) ult.t += ch; else out.push({ ...x, t: ch, f });
    }
    return out;
  }

  anchoPieza(x) {
    const s = x.sub ? x.s * 0.7 : x.s;
    if (x.chip) return this.F[x.f].widthOfTextAtSize(x.t, s) + 8;
    return this.tramos(x).reduce((a, r) => a + (r.f === 'lupa' ? 0.8 * s * [...r.t].length : this.F[r.f].widthOfTextAtSize(r.t, s) + (x.ls || 0) * [...r.t].length), 0);
  }

  ancho(piezas) { return piezas.reduce((a, x) => a + this.anchoPieza(x), 0); }

  /** Dibuja piezas en una línea; `base` es la línea de base. */
  dibujar(page, piezas, x, base, gap = 0) {
    for (const pz of piezas) {
      const s = pz.sub ? pz.s * 0.7 : pz.s;
      const b = pz.sub ? base - pz.s * 0.22 : base;
      const x0 = x;
      if (pz.chip) {
        // el número del bloque en una cápsula, como el .chip del Kit
        const w = this.F[pz.f].widthOfTextAtSize(pz.t, s);
        this.caja(page, x + 2, b + s * 1.05, w + 6, s * 1.5, { r: s * 0.75, fondo: COLOR.blanco, borde: COLOR.linea });
        page.drawText(pz.t, { x: x + 5, y: b, size: s, font: this.F[pz.f], color: this.rgb(pz.c || COLOR.gris) });
        x += w + 8;
        continue;
      }
      for (const r of this.tramos(pz)) {
        const color = this.rgb(r.c || COLOR.texto);
        if (r.f === 'lupa') {
          for (const _ of r.t) {
            page.drawCircle({ x: x + s * 0.33, y: b + s * 0.38, size: s * 0.24, borderColor: color, borderWidth: s * 0.07 });
            page.drawLine({ start: { x: x + s * 0.5, y: b + s * 0.2 }, end: { x: x + s * 0.7, y: b }, thickness: s * 0.08, color });
            x += 0.8 * s;
          }
        } else if (r.ls) {
          for (const ch of r.t) { page.drawText(ch, { x, y: b, size: s, font: this.F[r.f], color }); x += this.F[r.f].widthOfTextAtSize(ch, s) + r.ls; }
        } else {
          // los espacios de una línea justificada se ensanchan de a uno
          const partes = gap ? r.t.split(/( )/) : [r.t];
          for (const t of partes) {
            if (!t) continue;
            page.drawText(t, { x, y: b, size: s, font: this.F[r.f], color });
            x += this.F[r.f].widthOfTextAtSize(t, s) + (t === ' ' ? gap : 0);
          }
        }
      }
      if (pz.u) page.drawLine({ start: { x: x0, y: base - pz.s * 0.3 }, end: { x, y: base - pz.s * 0.3 }, thickness: 1, color: this.rgb(pz.u) });
    }
    return x;
  }

  /**
   * Corta piezas en líneas de ancho `w`. Devuelve [{ piezas, ancho, espacios }].
   * `primera`: sangría de la primera línea (negativa = francesa); `resto`: la de las demás.
   */
  lineas(piezas, w, { primera = 0, resto = 0 } = {}) {
    // palabras: cada una lista de piezas, con el espacio que la sigue
    const palabras = [];
    let actual = [];
    for (const pz of piezas) {
      pz.t.split(/(\s+)/).forEach((t) => {
        if (!t) return;
        if (/^\s+$/.test(t)) { if (actual.length) palabras.push(actual); actual = []; }
        else actual.push({ ...pz, t });
      });
    }
    if (actual.length) palabras.push(actual);
    const out = [];
    let linea = [], ancho = 0;
    const disp = () => w - (out.length ? resto : primera);
    for (const p of palabras) {
      const a = this.ancho(p);
      const esp = linea.length ? this.F[p[0].f === 'lupa' ? 'lm' : p[0].f].widthOfTextAtSize(' ', p[0].s) : 0;
      if (linea.length && ancho + esp + a > disp()) { out.push({ palabras: linea, ancho }); linea = []; ancho = 0; }
      ancho += (linea.length ? esp : 0) + a;
      linea.push(p);
    }
    if (linea.length) out.push({ palabras: linea, ancho });
    return out.map((l, i) => {
      const pz = [];
      l.palabras.forEach((p, k) => { if (k) pz.push({ ...p[0], t: ' ', u: p[0].u && l.palabras[k - 1].at(-1).u ? p[0].u : undefined }); pz.push(...p); });
      return { piezas: unir(pz), ancho: l.ancho, espacios: l.palabras.length - 1, sangria: i ? resto : primera };
    });
  }

  /**
   * Un párrafo desde el cursor. o: { x, w, lh (interlineado), align: 'left'|'center'|'right'|'justify',
   * primera, resto }. Devuelve el cursor después del párrafo.
   */
  parrafo(cur, piezas, o) {
    const ls = this.lineas(piezas, o.w, o);
    ls.forEach((l, i) => {
      cur = this.lugar(cur, o.lh);
      const libre = o.w - l.sangria - l.ancho;
      let x = o.x + l.sangria, gap = 0;
      if (o.align === 'center') x += libre / 2;
      else if (o.align === 'right') x += libre;
      else if (o.align === 'justify' && i < ls.length - 1 && l.espacios) gap = libre / l.espacios;
      const size = Math.max(...l.piezas.map((p) => p.s));
      this.dibujar(cur.p.page, l.piezas, x, cur.y - o.lh / 2 - size * 0.3, gap);
      cur = { ...cur, y: cur.y - o.lh };
    });
    return cur;
  }

  /** Alto de un párrafo, sin dibujarlo. */
  alto(piezas, o) { return this.lineas(piezas, o.w, o).length * o.lh; }

  /** Rectángulo de esquinas redondeadas; (x, y) es la esquina de arriba a la izquierda. */
  caja(page, x, y, w, h, { r = 0, fondo, borde, grosor = 0.6 } = {}) {
    const d = r ? `M ${r} 0 H ${w - r} Q ${w} 0 ${w} ${r} V ${h - r} Q ${w} ${h} ${w - r} ${h} H ${r} Q 0 ${h} 0 ${h - r} V ${r} Q 0 0 ${r} 0 Z` : `M 0 0 H ${w} V ${h} H 0 Z`;
    page.drawSvgPath(d, { x, y, color: fondo ? this.rgb(fondo) : undefined, borderColor: borde ? this.rgb(borde) : undefined, borderWidth: borde ? grosor : 0 });
  }

  raya(page, x0, x1, y, color = COLOR.linea, grosor = 0.6) { page.drawLine({ start: { x: x0, y }, end: { x: x1, y }, thickness: grosor, color: this.rgb(color) }); }
}

/** Junta piezas vecinas con el mismo estilo (menos llamadas a drawText). */
function unir(pz) {
  const out = [];
  for (const x of pz) {
    const u = out.at(-1);
    if (u && u.f === x.f && u.s === x.s && u.c === x.c && u.u === x.u && !u.sub && !x.sub && !u.ls && !x.ls && !u.chip && !x.chip) u.t += x.t;
    else out.push({ ...x });
  }
  return out;
}

// ---------- las cuatro páginas ----------

const sinPunto = (x) => String(x).trim().replace(/\.$/, '');
const lecturaTexto = (l) => (typeof l === 'string' ? l : [l?.queda, l?.imagine, l?.detuve].filter(Boolean).join(' '));

/** Parte I, página 1: intención, lectura devuelta, lo que se puso de relieve, obra citada. */
function paginaDevolucion(Z, E, P) {
  const p = Z.nueva(I);
  const W = A4[0] - I.l - I.r, X = I.l;
  let c = { p, y: p.y0 };
  c = Z.parrafo(c, [{ t: `Devolución de «${E.titulo}»`, f: 'lm', s: 17 }], { x: X, w: W, lh: 21, align: 'center' });
  c.y -= 10;
  c = Z.parrafo(c, [{ t: subtitulo(E), f: 'lm', s: 10 }], { x: X, w: W, lh: 13, align: 'center' });
  const h2 = (t) => { c.y -= 22; c = Z.lugar(c, 60); c = Z.parrafo(c, [{ t, f: 'lm', s: 14 }], { x: X, w: W, lh: 17, align: 'center' }); c.y -= 12; };

  let i = E.intencion;
  if (typeof i === 'string') i = { quiso: i };
  if (i && (i.quiso || i.efecto || i.ayuda || i.dudas || i.espera)) {
    h2('Tu intención');
    const w = Math.min(W, 30 * 11);
    for (const x of [i.quiso, i.efecto].filter(Boolean)) c = Z.parrafo(c, [{ t: `«${x}»`, f: 'lmi', s: 11 }], { x: X + (W - w) / 2, w, lh: 14.3, align: 'center' });
    const pidio = [i.ayuda && `Pediste ${AYUDA[i.ayuda]}.`, i.dudas && `Tus dudas: «${sinPunto(i.dudas)}».`, i.espera && `Esperabas: «${sinPunto(i.espera)}».`].filter(Boolean).join(' ');
    if (pidio) { c.y -= 6; c = Z.parrafo(c, [{ t: pidio, f: 'lm', s: 10, c: COLOR.pidio }], { x: X + (W - w) / 2, w, lh: 13, align: 'center' }); }
  }
  const lectura = lecturaTexto(E.lectura);
  if (lectura) {
    h2('Lectura devuelta');
    c = Z.parrafo(c, [{ t: lectura, f: 'lm', s: 11 }], { x: X, w: W, lh: 14.85, align: 'justify' });
    if (E.mentor) { c.y -= 4; c = Z.parrafo(c, [{ t: E.mentor, f: 'lm', s: 10 }], { x: X, w: W, lh: 13, align: 'right' }); }
  }
  const R = P.rel;
  if (R.conservar.length + R.explorar.length + R.reparar.length) {
    h2('Lo que se puso de relieve');
    const cols = [['Conservar', R.conservar], ['Explorar', R.explorar], ['Reparar', R.reparar]].filter(([, xs]) => xs.length);
    const g = 12, cw = (W - g * 2) / 3;
    const inicio = c;
    let fin = c;
    cols.forEach(([tit, xs], k) => {
      const x = X + k * (cw + g);
      let d = { ...inicio };
      Z.raya(d.p.page, x, x + cw, d.y, COLOR.texto, 1.2);
      d.y -= 4;
      d = Z.parrafo(d, versalitas(tit, 'lm', 11), { x, w: cw, lh: 14, align: 'left' });
      d.y -= 4;
      for (const m of xs) {
        const piezas = [{ t: `${SIGNO[m.tipo]} `, f: 'lm', s: 10, c: COLOR.signo }, { t: `«${m.cita}»`, f: 'lm', s: 10 }];
        if (m.v) piezas.push({ t: ` (v. ${m.v})`, f: 'lm', s: 9, c: COLOR.num });
        if (m.nota) piezas.push({ t: `: ${m.nota}`, f: 'lm', s: 10 });
        d = Z.parrafo(d, piezas, { x, w: cw, lh: 13, align: 'left', primera: 0, resto: 11 });
        d.y -= 4;
      }
      if (Z.paginas.indexOf(d.p) > Z.paginas.indexOf(fin.p) || (d.p === fin.p && d.y < fin.y)) fin = d;
    });
    c = fin;
  }
  if (E.cita) {
    c.y -= 22;
    c = Z.parrafo(c, versalitas('Obra citada', 'lm', 9), { x: X, w: W, lh: 11.7, align: 'left' });
    c = Z.parrafo(c, [{ t: E.cita, f: 'lm', s: 9 }], { x: X, w: W, lh: 11.7, align: 'left', primera: 0, resto: 18 });
  }
  return c;
}

/** Columna de un poema: estrofas separadas por '' y versos numerados, con sangría francesa. */
function columna(Z, c, versos, x, w, subr) {
  let n = 0;
  const lh = 15;
  versos.forEach((v, i) => {
    if (v === '') { if (i && versos[i - 1] !== '') c.y -= 7; return; }
    n++;
    const piezas = marcadas(v, 'lm', 12, COLOR.texto, subr);
    const em = 12;
    const ls = Z.lineas(piezas, w, { primera: 1.4 * em, resto: 2.4 * em });
    c = Z.lugar(c, lh);
    Z.dibujar(c.p.page, [{ t: String(n), f: 'lm', s: 8, c: COLOR.num }], x, c.y - lh / 2 - 8 * 0.3 + 1.2);
    ls.forEach((l) => {
      c = Z.lugar(c, lh);
      Z.dibujar(c.p.page, l.piezas, x + l.sangria, c.y - lh / 2 - em * 0.3);
      c = { ...c, y: c.y - lh };
    });
  });
  return c;
}

/** La página «Revisión comparada» va si el poema cambió o si hay notas que explicar. */
export const revisionTieneAlgo = (E) => !!(E.notas.length || E.cierre || (E.antes || []).join('\n') !== (E.despues || []).join('\n'));

/** Parte I, página 2: la plantilla «Revisión comparada» exacta. */
function paginaRevision(Z, E) {
  const p = Z.nueva(I);
  const W = A4[0] - I.l - I.r, X = I.l;
  let c = { p, y: p.y0 };
  c = Z.parrafo(c, [{ t: `Revisión de «${E.titulo}»`, f: 'lm', s: 17 }], { x: X, w: W, lh: 21, align: 'center' });
  c.y -= 10;
  c = Z.parrafo(c, [{ t: E.modalidad || 'Mentoría individual', f: 'lm', s: 10 }], { x: X, w: W, lh: 13, align: 'center' });
  c.y -= 20;
  const cw = W * 0.47;
  const cabeza = (d, t, x) => { d = Z.parrafo(d, [{ t, f: 'lm', s: 14 }], { x, w: cw, lh: 17, align: 'center' }); d.y -= 12; return d; };
  const a = columna(Z, cabeza({ ...c }, 'Antes', X), E.antes, X, cw, COLOR.antes);
  const b = columna(Z, cabeza({ ...c }, 'Después', X + W - cw), E.despues, X + W - cw, cw, COLOR.despues);
  const ia = Z.paginas.indexOf(a.p), ib = Z.paginas.indexOf(b.p);
  c = ia > ib || (ia === ib && a.y < b.y) ? a : b;

  if (!E.notas.length) {
    if (E.cierre) { c.y -= 22; c = Z.parrafo(c, [{ t: E.cierre, f: 'lm', s: 11 }], { x: X, w: W, lh: 14, align: 'justify' }); }
    return c;
  }
  c.y -= 22;
  c = Z.lugar(c, 80);
  c = Z.parrafo(c, [{ t: 'Notas explicativas', f: 'lm', s: 14 }], { x: X, w: W, lh: 17, align: 'center' });
  c.y -= 12;
  const o = { x: X, w: W, lh: 14, align: 'justify' };
  const intro = E.notasIntro
    ? [{ t: `${E.notasIntro} `, f: 'lm', s: 11 }, { t: 'Después', f: 'lmi', s: 11 }]
    : [{ t: 'Las modificaciones de la segunda versión responden a los recursos siguientes; los versos citados son los de la columna ', f: 'lm', s: 11 }, { t: 'Después', f: 'lmi', s: 11 }, { t: '.', f: 'lm', s: 11 }];
  c = Z.parrafo(c, intro, o);
  c.y -= 6;
  const sang = 1.6 * 11;
  E.notas.forEach((x, i) => {
    const piezas = [{ t: x.recurso, f: 'lmi', s: 11 }, { t: ` (${x.lugar}): ${x.texto}${x.utilidad ? ` Utilidad: ${x.utilidad}` : ''}`, f: 'lm', s: 11 }];
    c = Z.lugar(c, Math.min(Z.alto(piezas, { ...o, w: W - sang }), 3 * o.lh));
    Z.dibujar(c.p.page, [{ t: `${i + 1}.`, f: 'lm', s: 11 }], X, c.y - o.lh / 2 - 11 * 0.3);
    c = Z.parrafo(c, piezas, { ...o, x: X + sang, w: W - sang });
    c.y -= 2;
  });
  if (E.cierre) { c.y -= 4; c = Z.parrafo(c, [{ t: E.cierre, f: 'lm', s: 11 }], o); }
  return c;
}

// ---------- Parte II: el Kit ----------

const KW = A4[0] - K.l - K.r;

/** Cabecera de una página del Kit: el sello LP, el título y la sección. */
const cabeceraKit = (Z, E) => (p) => {
  const pg = p.page, y = A4[1] - K.t;
  const lp = [{ t: 'LP', f: 'o5', s: 6.5, c: COLOR.tinta }];
  const wlp = Z.ancho(lp);
  Z.caja(pg, K.l, y, wlp + 6, 11, { r: 2, fondo: COLOR.amarillo });
  Z.dibujar(pg, lp, K.l + 3, y - 8);
  Z.dibujar(pg, [{ t: `Revisar el poema · Devolución de «${E.titulo}»`, f: 'o4', s: 7.5, c: COLOR.gris }], K.l + wlp + 12, y - 8);
  // la sección no se repite acá: la dice la ceja, sobre el título
  return y - 11 - 14;
};

const rot = (t) => [{ t, f: 'o4', s: 7.5, c: COLOR.gris }];
const cuerpo = (t, s = 9.5, f = 'o4', c = COLOR.tinta) => [{ t, f, s, c }];

/** Una caja blanca con contenido: mide primero, dibuja el fondo y después el contenido. */
function cajaKit(Z, c, x, w, contenido, { pad = [7, 10], borde = COLOR.linea, grosor = 0.6, r = 6, barra = false } = {}) {
  const interior = { x: x + pad[1] + (barra ? 3 : 0), w: w - 2 * pad[1] - (barra ? 3 : 0) };
  const h = contenido(null, interior) + 2 * pad[0];
  c = Z.lugar(c, h);
  if (barra) { Z.caja(c.p.page, x, c.y, w, h, { fondo: COLOR.blanco }); Z.caja(c.p.page, x, c.y, 3, h, { fondo: COLOR.amarillo }); }
  else Z.caja(c.p.page, x, c.y, w, h, { r, fondo: COLOR.blanco, borde, grosor });
  contenido({ p: c.p, y: c.y - pad[0] }, interior);
  return { p: c.p, y: c.y - h };
}

/** Escribe (o mide, si d es null) una sucesión de bloques: [[piezas, opciones, margenArriba]]. */
function bloques(Z, d, xs, interior) {
  let h = 0;
  for (const [pz, o = {}, m = 0] of xs) {
    const op = { x: interior.x, w: interior.w, lh: o.lh || 13.3, align: o.align || 'left', primera: o.primera || 0, resto: o.resto || 0 };
    h += m;
    if (d) { d.y -= m; const r = Z.parrafo(d, pz, op); d.p = r.p; d.y = r.y; }
    h += Z.alto(pz, op);
  }
  return h;
}

/** Ceja, título e introducción de una página del Kit. */
function encabezadoKit(Z, c, ceja, titulo, intro) {
  c = Z.parrafo(c, [{ t: `— ${ceja.toUpperCase()}`, f: 'o4', s: 7, c: COLOR.gris, ls: 7 * 0.14 }], { x: K.l, w: KW, lh: 10, align: 'left' });
  c.y -= 4;
  c = Z.parrafo(c, [{ t: titulo, f: 'o5', s: 19, c: COLOR.tinta }], { x: K.l, w: KW, lh: 21.9, align: 'left' });
  c.y -= 6;
  c = Z.parrafo(c, cuerpo(intro), { x: K.l, w: Math.min(KW, 36 * 9.5), lh: 13.3, align: 'left' });
  c.y -= 10;
  return c;
}

/** Renglones para escribir: un rótulo y una raya, en una o dos columnas. */
function campos(Z, d, cs, interior) {
  let h = 0;
  for (const cc of cs) {
    const cols = cc.length === 2 ? 2 : 1;
    const g = 12, w = (interior.w - g * (cols - 1)) / cols;
    const conRot = cc.some(Boolean);
    const alto = (conRot ? 4 + 10 : 0) + 17;
    if (d) {
      cc.forEach((t, k) => {
        const x = interior.x + k * (w + g);
        if (t) Z.dibujar(d.p.page, rot(t), x, d.y - 4 - 8);
        Z.raya(d.p.page, x, x + w, d.y - alto);
      });
      d.y -= alto;
    }
    h += alto;
  }
  return h;
}

/** ¿La página «Tu escritura en este poema» tiene algo más que su presentación? */
export const escrituraTieneAlgo = (E, P) => !!(P.fuerte || P.foco || P.abrir || P.objetivo || P.tarjetas.length || P.logro || E.lecturaModelo);

/** Parte II, página 3: «Tu escritura en este poema». */
function paginaEscritura(Z, E, P) {
  if (!escrituraTieneAlgo(E, P)) return null;
  const p = Z.nueva(K, cabeceraKit(Z, E));
  let c = { p, y: p.y0 };
  c = encabezadoKit(Z, c, 'Para seguir', 'Tu escritura en este poema', 'Un poema muestra el texto y también a quien lo escribe. Esto es lo que este dejó ver de tu escritura, y por dónde seguir.');

  const capas = [
    P.fuerte && ['Ya sabés', bloqueInfo(P.fuerte, E).capacidad, false],
    P.foco && ['Tu foco', bloqueInfo(P.foco, E).capacidad, true],
    P.abrir && ['Por abrir', P.abrir.bloque && P.abrir.bloque !== P.fuerte ? bloqueInfo(P.abrir.bloque, E).capacidad : `«${P.abrir.cita}»`, false],
  ].filter(Boolean);
  if (capas.length) {
    const g = 8, w = (KW - 2 * g) / 3;
    const contenido = (t, x) => (d, i) => bloques(Z, d, [[rot(t)], [cuerpo(x), { lh: 13.3 }, 2]], i);
    const h = Math.max(...capas.map(([t, x]) => contenido(t, x)(null, { x: 0, w: w - 16 }))) + 12;
    c = Z.lugar(c, h);
    capas.forEach(([t, x, foco], k) => {
      const xx = K.l + k * (w + g);
      Z.caja(c.p.page, xx, c.y, w, h, { r: 5, fondo: COLOR.blanco, borde: foco ? COLOR.amarillo : COLOR.linea, grosor: foco ? 1.2 : 0.6 });
      contenido(t, x)({ p: c.p, y: c.y - 6 }, { x: xx + 8, w: w - 16 });
    });
    c.y -= h + 10;
  }
  if (P.objetivo) {
    c = cajaKit(Z, c, K.l, KW, (d, i) => bloques(Z, d, [[rot('Objetivo del próximo avance')], [cuerpo(P.objetivo, 10.5), { lh: 14.7 }, 2]], i), { pad: [6, 9], barra: true });
    c.y -= 10;
  }
  P.tarjetas.forEach((t, k) => {
    const porque = t.dir === 'reparar' ? `${t.notas.length ? `Por ${t.notas.length > 1 ? 'las notas' : 'la nota'} ${t.notas.join(', ')}` : ''}${t.kit ? `${t.notas.length ? ' · ' : ''}${t.kit} del Kit` : ''}` : t.dir === 'explorar' ? `«${t.cita}»${t.v ? ` (v. ${t.v})` : ''}` : 'Lo que este poema mostró que ya sabés hacer';
    c = cajaKit(Z, c, K.l, KW, (d, i) => {
      // cabecera de la tarjeta: número, dirección, título y bloque
      const hc = 16;
      if (d) {
        const pg = d.p.page, cy = d.y - hc / 2;
        pg.drawCircle({ x: i.x + 7, y: cy, size: 7, color: Z.rgb(COLOR.amarillo) });
        const n = [{ t: String(k + 1), f: 'o5', s: 7.5, c: COLOR.tinta }];
        Z.dibujar(pg, n, i.x + 7 - Z.ancho(n) / 2, cy - 2.6);
        const dir = [{ t: DIR[t.dir].toUpperCase(), f: 'o4', s: 7, c: COLOR.gris, ls: 7 * 0.12 }];
        const xd = Z.dibujar(pg, dir, i.x + 20, cy - 2.5);
        Z.dibujar(pg, [{ t: t.titulo, f: 'o5', s: 10.5, c: COLOR.tinta }], xd + 6, cy - 3.6);
        if (t.b) {
          const ch = [{ t: rotuloBloque(t.b, E), f: 'o4', s: 7.5, c: COLOR.gris }];
          const wc = Z.ancho(ch) + 10;
          Z.caja(pg, i.x + i.w - wc, cy + 6, wc, 12, { r: 6, fondo: COLOR.blanco, borde: COLOR.linea });
          Z.dibujar(pg, ch, i.x + i.w - wc + 5, cy - 2.6);
        }
        d.y -= hc + 3;
      }
      const resto = bloques(Z, d, [[cuerpo(t.consigna)], [rot(porque), { lh: 10.5 }, 1]], i);
      return hc + 3 + resto + campos(Z, d, t.campos, i);
    });
    c.y -= 8;
  });
  // fila: cómo saber que lo lograste, y la lectura modelo
  const cuadros = [
    P.logro && [['Cómo vas a saber que lo lograste'], P.logro, ''],
    E.lecturaModelo && [['Lectura modelo'], E.lecturaModelo.obra, E.lecturaModelo.pregunta || ''],
  ].filter(Boolean);
  if (cuadros.length) {
    const g = 8, w = (KW - g) / 2;
    const cont = ([tit], x, y) => (d, i) => bloques(Z, d, [[[{ t: tit, f: 'o5', s: 10.5, c: COLOR.tinta }], { lh: 13 }], [cuerpo(x), {}, 2], ...(y ? [[rot(y), { lh: 10.5 }, 1]] : [])], i);
    const h = Math.max(...cuadros.map(([a, x, y]) => cont(a, x, y)(null, { x: 0, w: w - 20 }))) + 14;
    c = Z.lugar(c, h);
    cuadros.forEach(([a, x, y], k) => {
      const xx = K.l + k * (w + g);
      Z.caja(c.p.page, xx, c.y, w, h, { r: 6, fondo: COLOR.blanco, borde: COLOR.linea });
      cont(a, x, y)({ p: c.p, y: c.y - 7 }, { x: xx + 10, w: w - 20 });
    });
    c.y -= h;
  }
  return c;
}

/** Parte II, página 4: «Tu próximo proceso». */
function paginaProceso(Z, E, P) {
  const p = Z.nueva(K, cabeceraKit(Z, E));
  let c = { p, y: p.y0 };
  c = encabezadoKit(Z, c, 'Toma de conciencia', 'Tu próximo proceso', 'No es una lista para el poema, sino para vos mientras escribís. Marcá lo que notaste; lo que no marques, miralo la próxima vez.');
  const conciencia = [[INTENCION, null], ...[P.foco, P.abrir?.bloque].filter((b, i, a) => b && a.indexOf(b) === i).map((b) => [concienciaDe(b, E), b])];

  // los momentos con preguntas (uno vacío no se muestra), con casillas
  const ks = [0, 1, 2].filter((k) => conciencia.some(([qs]) => qs[k]));
  const g = 8, w = (KW - (ks.length - 1) * g) / Math.max(1, ks.length);
  const momento = (k) => (d, i) => {
    let h = 13;
    if (d) { Z.parrafo(d, [{ t: MOMENTOS[k], f: 'o5', s: 10.5, c: COLOR.tinta }], { x: i.x, w: i.w, lh: 13, align: 'left' }); d.y -= 13; }
    for (const [qs, b] of conciencia.filter(([qs]) => qs[k])) {
      const pz = [...cuerpo(qs[k]), ...(b ? [{ t: String(b), f: 'o4', s: 6.5, c: COLOR.gris, chip: true }] : [])];
      const o = { x: i.x + 13, w: i.w - 13, lh: 13.3, align: 'left' };
      const a = Z.alto(pz, o) + 8;
      if (d) {
        Z.caja(d.p.page, i.x, d.y - 4 - 2.5, 8, 8, { r: 1.5, borde: COLOR.tinta, grosor: 0.7 });
        d.y -= 4; d = Z.parrafo(d, pz, o); d.y -= 4;
      }
      h += a;
    }
    return h;
  };
  const h = Math.max(0, ...ks.map((k) => momento(k)(null, { x: 0, w: w - 18 }))) + 14;
  if (ks.length) c = Z.lugar(c, h);
  ks.forEach((k, j) => {
    const xx = K.l + j * (w + g);
    Z.caja(c.p.page, xx, c.y, w, h, { r: 6, fondo: COLOR.blanco, borde: COLOR.linea });
    momento(k)({ p: c.p, y: c.y - 7 }, { x: xx + 9, w: w - 18 });
  });
  if (ks.length) c.y -= h;

  const h2 = (t) => { c.y -= 14; c = Z.lugar(c, 50); c = Z.parrafo(c, [{ t, f: 'o5', s: 12, c: COLOR.tinta }], { x: K.l, w: KW, lh: 14, align: 'left' }); c.y -= 6; };
  const t85 = (t, f = 'o4', col = COLOR.tinta) => [{ t, f, s: 8.5, c: col }];
  if (E.notas.length) {
  h2('Qué hiciste con cada sugerencia');
  c = Z.parrafo(c, cuerpo('Traela con tu próximo avance. Adoptar, adaptar o rechazar valen lo mismo si sabés por qué.'), { x: K.l, w: Math.min(KW, 36 * 9.5), lh: 13.3, align: 'left' });
  c.y -= 10;
  // tabla de decisiones
  const cols = [0.42 * KW, 0.29 * KW, 0.29 * KW];
  const xs = [K.l, K.l + cols[0], K.l + cols[0] + cols[1]];
  const fila = (celdas, { cab = false, alto = 15 } = {}) => {
    const hs = celdas.map((pz, k) => (pz ? Z.alto(pz, { w: cols[k] - 10, lh: 11 }) : 0));
    const hh = Math.max(alto, ...hs.map((x) => x + 6));
    c = Z.lugar(c, hh);
    Z.caja(c.p.page, K.l, c.y - 0.5, KW, hh - 0.5, { fondo: COLOR.blanco }); // sin tapar la raya de la fila anterior
    celdas.forEach((pz, k) => { if (pz) Z.parrafo({ p: c.p, y: c.y - 3 }, pz, { x: xs[k] + 5, w: (k === 0 && celdas.length === 1 ? KW : cols[k]) - 10, lh: 11, align: 'left' }); });
    Z.raya(c.p.page, K.l, K.l + KW, c.y - hh, cab ? COLOR.tinta : COLOR.linea, cab ? 1 : 0.6);
    c.y -= hh;
  };
  fila([t85('Sugerencia', 'o5'), t85('Decisión', 'o5'), t85('Razón', 'o5')], { cab: true });
  E.notas.forEach((x, i) => fila([t85(`${i + 1}. ${x.recurso}`), t85('adoptada · adaptada · rechazada', 'o4', COLOR.gris), null]));
  fila([rot('Lo que aprendí, en una oración')], { alto: 21 });
  }

  const tray = E.trayectoria || [];
  const R = P.rel;
  const ficha = [
    E.patron && ['Patrón que vuelve', [...cuerpo(E.patron.texto)], E.patron.formal ? formalPiezas(E.patron.formal, 10.5) : null],
    E.recurso && ['Recurso incorporado', cuerpo(E.recurso)],
    P.fuerte && ['Lo que no hay que perder', cuerpo(`${bloqueInfo(P.fuerte, E).capacidad}${R.conservar[0] ? `, como en «${R.conservar[0].cita}»` : ''}.`)],
    P.despues.length && ['Para más adelante', cuerpo(P.despues.map((b) => rotuloBloque(b, E)).join('; '))],
  ].filter(Boolean);
  if (tray.length > 1 || ficha.length) h2('Tu proceso hasta acá');
  if (tray.length > 1) {
    // cajas T₀ → T₁ …, en filas si no entran
    const caja = (t, i) => {
      const pz1 = [{ t: 'T', f: 'lmi', s: 10.5, c: COLOR.tinta }, { t: String(i), f: 'lm', s: 10.5, c: COLOR.tinta, sub: true }, { t: ` ${t.nombre}`, f: 'o4', s: 8.5, c: COLOR.tinta }];
      const pz2 = [{ t: t.resumen || '', f: 'o4', s: 8.5, c: COLOR.tinta }];
      const w = Math.min(15 * 8.5, Math.max(Z.ancho(pz1), Z.ancho(pz2)) + 14);
      return { w, pz1, pz2, h: 8 + 13 + Z.alto(pz2, { w: w - 14, lh: 11 }) };
    };
    const flecha = (t) => {
      const pz = [{ t: '→', f: 'o4', s: 7.5, c: COLOR.gris }];
      const ops = t.ops ? [{ t: t.ops, f: 'o4', s: 7.5, c: COLOR.gris }] : null;
      const w = Math.min(9 * 7.5, Math.max(12, ops ? Z.ancho(ops) : 0));
      return { w, pz, ops };
    };
    const items = [];
    tray.forEach((t, i) => { if (i) items.push({ f: flecha(t) }); items.push({ c: caja(t, i) }); });
    const H = Math.max(...items.filter((x) => x.c).map((x) => x.c.h), ...items.filter((x) => x.f?.ops).map((x) => 10 + Z.alto(x.f.ops, { w: x.f.w, lh: 9.5 })));
    c = Z.lugar(c, H);
    let x = K.l;
    for (const it of items) {
      const w = it.c ? it.c.w : it.f.w;
      if (x + w > K.l + KW) { c.y -= H + 6; c = Z.lugar(c, H); x = K.l; }
      const pg = c.p.page;
      if (it.c) {
        const top = c.y - (H - it.c.h) / 2;
        Z.caja(pg, x, top, it.c.w, it.c.h, { r: 5, fondo: COLOR.blanco, borde: COLOR.linea });
        Z.parrafo({ p: c.p, y: top - 4 }, it.c.pz1, { x: x + 7, w: it.c.w - 14, lh: 13, align: 'left' });
        Z.parrafo({ p: c.p, y: top - 17 }, it.c.pz2, { x: x + 7, w: it.c.w - 14, lh: 11, align: 'left' });
      } else {
        const hh = 10 + (it.f.ops ? Z.alto(it.f.ops, { w: it.f.w, lh: 9.5 }) : 0);
        const top = c.y - (H - hh) / 2;
        Z.parrafo({ p: c.p, y: top }, it.f.pz, { x, w: it.f.w, lh: 10, align: 'center' });
        if (it.f.ops) Z.parrafo({ p: c.p, y: top - 10 }, it.f.ops, { x, w: it.f.w, lh: 9.5, align: 'center' });
      }
      x += w + 6;
    }
    c.y -= H + 4;
  }
  // ficha: dos columnas
  const fw = (KW - 14) / 2;
  for (let k = 0; k < ficha.length; k += 2) {
    const par = ficha.slice(k, k + 2);
    const medir = ([t, pz, f]) => 5 + 10 + Z.alto(pz, { w: fw, lh: 13.3 }) + (f ? 14 : 0);
    const hh = Math.max(...par.map(medir));
    c = Z.lugar(c, hh);
    par.forEach(([t, pz, f], j) => {
      const x = K.l + j * (fw + 14);
      let d = { p: c.p, y: c.y - 5 };
      d = Z.parrafo(d, rot(t), { x, w: fw, lh: 10, align: 'left' });
      d = Z.parrafo(d, pz, { x, w: fw, lh: 13.3, align: 'left' });
      if (f) Z.parrafo(d, f, { x, w: fw, lh: 14, align: 'left' });
    });
    c.y -= hh;
  }
  return c;
}

/**
 * Bytes del PDF de la devolución.
 * @param {object} E  datos de la entrega (js/devolucion.js, datosEntrega)
 * @param {object} o
 * @param {object} o.PDFLib   pdf-lib
 * @param {object} o.fontkit  @pdf-lib/fontkit
 * @param {Record<string, Uint8Array|ArrayBuffer>} o.fuentes  bytes de cada fuente de FUENTES
 */
/**
 * @param {object} [o.partes] qué páginas van (por omisión, todas): devolucion, revision, escritura, proceso.
 *   Sin nada escrito por el mentor, la devolución es visual y de acá va solo la revisión comparada.
 */
export async function entregaPDF(E, { PDFLib, fontkit, fuentes, partes }) {
  const pdf = await PDFLib.PDFDocument.create();
  pdf.registerFontkit(fontkit);
  const F = {}, caras = {};
  for (const k of Object.keys(FUENTES)) {
    const bytes = fuentes[k] instanceof Uint8Array ? fuentes[k] : new Uint8Array(fuentes[k]);
    F[k] = await pdf.embedFont(bytes, { subset: false });
    caras[k] = F[k].embedder?.font || fontkit.create(bytes);
  }
  const titulo = `Devolución de «${E.titulo}»`;
  pdf.setTitle(titulo);
  pdf.setAuthor(E.mentor || 'Laboratorio del Poeta');
  pdf.setSubject('Laboratorio del Poeta · Revisar el poema');
  pdf.setLanguage('es');
  pdf.setCreator('Revisar el poema');
  pdf.setProducer('Revisar el poema (pdf-lib)');
  const fecha = new Date(E.fecha);
  if (!Number.isNaN(+fecha)) { pdf.setCreationDate(fecha); pdf.setModificationDate(fecha); }
  const Z = new Lienzo(PDFLib, pdf, F, caras, Number.isNaN(+fecha) ? new Date().getFullYear() : fecha.getFullYear());
  const P = plan(E);
  const va = (k) => !partes || partes.includes(k);
  if (va('devolucion')) paginaDevolucion(Z, E, P);
  if (va('revision') && revisionTieneAlgo(E)) paginaRevision(Z, E);
  if (va('escritura')) paginaEscritura(Z, E, P);
  if (va('proceso')) paginaProceso(Z, E, P);
  return pdf.save();
}

/** Nombre del archivo: «AAAA-MM-DD · Devolución de «Título».pdf» (sin barras). */
export const nombrePDF = (E) => `${String(E.fecha).slice(0, 10)} · Devolución de «${String(E.titulo).replace(/[/\\]/g, '-')}».pdf`;

// ---------- en el navegador ----------

const cargado = {};
function script(src) {
  return cargado[src] || (cargado[src] = new Promise((ok, mal) => {
    const s = document.createElement('script');
    s.src = src; s.onload = ok; s.onerror = () => { delete cargado[src]; mal(new Error('No se pudo cargar ' + src)); };
    document.head.append(s);
  }));
}
let fuentesCache = null;

/** Carga pdf-lib, fontkit y las fuentes (una sola vez). Solo en el navegador. */
export async function cargarLibreria({ base = '' } = {}) {
  await Promise.all([script(base + 'js/vendor/pdf-lib.min.js'), script(base + 'js/vendor/fontkit.umd.min.js')]);
  if (!fuentesCache) {
    fuentesCache = Promise.all(Object.entries(FUENTES).map(async ([k, f]) => {
      const r = await fetch(base + 'fonts/' + f);
      if (!r.ok) throw new Error('No se pudo cargar la fuente ' + f);
      return [k, new Uint8Array(await r.arrayBuffer())];
    })).then(Object.fromEntries).catch((e) => { fuentesCache = null; throw e; });
  }
  return { PDFLib: globalThis.PDFLib, fontkit: globalThis.fontkit, fuentes: await fuentesCache };
}

/** Carga lo que hace falta y produce el PDF de la devolución. Solo en el navegador. */
export async function cargarPDF(E, o = {}) {
  return entregaPDF(E, { ...(await cargarLibreria(o)), partes: o.partes });
}
