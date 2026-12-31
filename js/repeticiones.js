// Repeticiones a la vista: las palabras con contenido que vuelven en el poema. Módulo puro.
//
// No juzga: una repetición puede ser un recurso (anáfora, estribillo) o un descuido. Solo las
// muestra juntas para que quien escribe decida. Se agrupan por forma: sin mayúsculas, sin tildes,
// sin puntuación y sin el plural (-s, -es), así «río», «Río» y «ríos» cuentan como la misma.
// Se dejan fuera las palabras gramaticales (artículos, preposiciones, pronombres, auxiliares).

import { text, isVerse } from './model.js';

const VACIAS = new Set(('a al algo algun alguna algunas alguno algunos ante antes aquel aquella aquello asi aun aunque bajo cada como con contra cual cuales cuando cuanto de del desde donde dos e el ella ellas ello ellos en entre era eran eres es esa esas ese eso esos esta estaba estan estar estas este esto estos fue fueron ha habia han has hasta hay he la las le les lo los mas me mi mia mio mis mucho muy nada ni no nos nosotros nuestra nuestro o os otra otro para pero poco por porque que quien se sea ser si sido siempre sin sino so sobre son su sus tal tambien tan tanto te ti tiene toda todas todo todos tras tu tus un una uno unos y ya yo').split(' '));

/** La forma con la que se agrupa: «Ríos,» → «rio». Vacía si es una palabra gramatical o muy corta. */
export function forma(palabra) {
  const p = String(palabra).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zñ0-9]/g, '');
  if (p.length < 3 || VACIAS.has(p)) return '';
  if (p.length > 4 && p.endsWith('es') && !/[aeiou]es$/.test(p.slice(-3))) return p.slice(0, -2);
  if (p.length > 3 && p.endsWith('s') && !p.endsWith('ss')) return p.slice(0, -1);
  return p;
}

/**
 * Las repeticiones del poema (título y versos de la versión actual).
 * @returns {{ forma: string, palabra: string, ws: string[], n: number }[]} de la más repetida a la menos;
 *   a igual cantidad, en el orden en que aparecen
 */
export function repeticiones(doc) {
  const ws = [...(doc.tit?.ws || []), ...(doc.cur || []).filter(isVerse).flatMap((l) => l.ws)];
  const grupos = new Map();
  ws.forEach((w, i) => {
    const s = text(doc, w);
    const k = forma(s);
    if (!k) return;
    const g = grupos.get(k) || { forma: k, palabra: s.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '').toLowerCase(), ws: [], i };
    g.ws.push(w);
    grupos.set(k, g);
  });
  return [...grupos.values()].filter((g) => g.ws.length > 1).sort((a, b) => b.ws.length - a.ws.length || a.i - b.i).map(({ forma: f, palabra, ws: xs }) => ({ forma: f, palabra, ws: xs, n: xs.length }));
}
