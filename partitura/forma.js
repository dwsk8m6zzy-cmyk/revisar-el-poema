// Forma y existencia del verso: posiciones, nexos, entonación y silueta. Módulo puro (sin DOM).
// versos: [{ ws, v, estrofa }]. Todo se calcula con el texto; son indicios, no juicios.
import { $t } from './idioma.js';
import { nexoEn, preguntaEn } from './ingles.js';

const signo = (w) => /[.,;:?!…—–)]/.test(w?.post || '');

/**
 * Posiciones fuertes: cuánto se destaca una palabra solo por el lugar que ocupa, de 0 a 5.
 * Convención propia: acento 1, abre verso 1, cierra verso 2, junto a una pausa interior 1, extremo de estrofa 1.
 */
export function posiciones(versos) {
  const out = new Map();
  versos.forEach((f, i) => {
    const u = f.ws.length - 1, abre = !i || versos[i - 1].estrofa !== f.estrofa, cierra = i === versos.length - 1 || versos[i + 1].estrofa !== f.estrofa;
    const con = new Set(f.v.sil.flatMap((s) => s.datos.filter((d) => d.fuerte).map((d) => d.w)));
    f.ws.forEach((w, j) => {
      const por = [];
      if (con.has(w.id)) por.push([$t('lleva acento'), 1]);
      if (j === u) por.push([$t('cierra el verso'), 2]); else if (!j) por.push([$t('abre el verso'), 1]);
      if ((j < u && signo(w)) || (j && signo(f.ws[j - 1]))) por.push([$t('está junto a una pausa'), 1]);
      if (cierra && j === u) por.push([$t('cierra la estrofa'), 1]); else if (abre && !j) por.push([$t('abre la estrofa'), 1]);
      out.set(w.id, { n: por.reduce((s, q) => s + q[1], 0), por: por.map((q) => q[0]) });
    });
  });
  return out;
}

const L = (s) => new Set(s.split(' '));
const NEXO = [
  ['sub', L('que cuando donde porque aunque si como mientras quien quienes cuyo cuya cuyos cuyas')],
  ['coo', L('y e o u ni pero sino mas')],
  ['mar', L('entonces luego después además también tampoco todavía primero ahora así')],
  ['pre', L('a al ante bajo con contra de del desde durante en entre hacia hasta para por según sin sobre tras')],
];
/** Clase de nexo de una palabra, o null. Con tilde (qué, cómo) pregunta y no une. */
export const nexo = (t, lengua) => { if (lengua === 'en') return nexoEn(t); const p = t.toLowerCase(); return NEXO.find(([, s]) => s.has(p))?.[0] || null; };

/**
 * Entonación probable de cada frase: 'baja' (cadencia), 'sube' (anticadencia) o 'sigue' (la frase pasa al verso siguiente).
 * frases: las de motor.js; versos con sus sílabas. Las preguntas con qué, quién, dónde… bajan; las otras suben.
 */
export function tonemas(frases, versos) {
  const sil = versos.flatMap((f) => f.v.sil), t = (g) => sil[g].partes.map((p) => p.t).join('');
  let parcial = false, oracion = 0; const ingles = versos.some((f) => f.v.lengua === 'en');
  /** Texto entre dos sílabas, con sus espacios. */
  const tramo = (a, b) => { let s = '', ant = null; for (let g = a; g <= b; g++) for (const p of sil[g].partes) { s += (ant && ant !== p.w ? ' ' : '') + p.t; ant = p.w; } return s; };
  return frases.map((f) => {
    if (ingles) { parcial = preguntaEn(tramo(oracion, f.a)); if (f.pausa === 'larga') oracion = f.a + 1; }
    for (let g = f.de; g <= f.a; g++) if (t(g).includes('¿')) { let s = ''; for (let k = g; k <= f.a; k++) s += t(k); parcial = /¿(?:[a-z]{1,4})?(?:qué|quién|cuál|dónde|cómo|cuándo|cuánt)/i.test(s); }
    const fin = t(f.a), tono = !f.pausa ? 'baja' : /\?/.test(fin) ? (parcial ? 'baja' : 'sube') : f.pausa === 'breve' ? 'sube' : /[;:…]/.test(fin) ? 'sube' : 'baja';
    return { ...f, tono };
  });
}

/** Cómo termina el verso según su último acento. */
export const final = (v) => { const cola = v.acentos.length ? v.sil.length - v.acentos.at(-1) : -1; return ['', 'agudo', 'llano', 'esdrújulo'][Math.min(3, cola + 1)]; };

/** Breve, mediano o largo respecto del ancho medio del poema. anchos: números. */
export function extensiones(anchos) {
  const m = anchos.reduce((s, x) => s + x, 0) / (anchos.length || 1);
  return anchos.map((x) => (x < m * 0.8 ? 'breve' : x > m * 1.2 ? 'largo' : 'mediano'));
}

/** Suma de tensa (+), sostiene (0) y distiende (−), cada una por su grado (sin grado, medio): la altura de la línea; null si falta la marca. */
export function curvaTension(ts, gs = []) { let y = 0; return ts.map((t, i) => (t == null ? null : (y += ({ sube: 1, igual: 0, baja: -1 }[t] * (gs[i] ?? 5)) / 5))); }
