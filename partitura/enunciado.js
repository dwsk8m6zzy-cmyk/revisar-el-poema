// Formas de la oración y pausas, leídas de la puntuación. Módulo puro (sin DOM).
import { $t } from './idioma.js';

/** Modalidad oracional de cada verso: 'enunciativa' | 'interrogativa' | 'exclamativa'. Una pregunta puede ocupar varios versos. */
export function formas(versos, lengua) {
  if (lengua === 'en') { // sin signo de apertura: la forma se sabe al llegar al final de la oración
    const de = new Map(); let oracion = [];
    for (const w of versos.flat()) { oracion.push(w); const c = /[?!.…]/.exec(w.post || ''); if (c) { for (const q of oracion) de.set(q, /\?/.test(w.post) ? 'interrogativa' : /!/.test(w.post) ? 'exclamativa' : 'enunciativa'); oracion = []; } }
    return versos.map((ws) => ['interrogativa', 'exclamativa'].find((k) => ws.some((w) => de.get(w) === k)) || 'enunciativa');
  }
  let abierta = null;
  return versos.map((ws) => {
    const vistas = new Set();
    for (const w of ws) {
      if (/¿/.test(w.pre || '')) abierta = 'interrogativa'; else if (/¡/.test(w.pre || '')) abierta = 'exclamativa';
      vistas.add(abierta || (/\?/.test(w.post || '') ? 'interrogativa' : /!/.test(w.post || '') ? 'exclamativa' : 'enunciativa'));
      if (/[?!]/.test(w.post || '')) abierta = null;
    }
    return vistas.has('interrogativa') ? 'interrogativa' : vistas.has('exclamativa') ? 'exclamativa' : 'enunciativa';
  });
}

/** Actos de habla, según la clasificación de Searle, dichos con verbos. */
export const ACTOS = [['asertivo', $t('Afirma')], ['directivo', $t('Pide o pregunta')], ['compromisivo', $t('Se compromete')], ['expresivo', $t('Expresa')], ['declarativo', $t('Instaura')]];

/** Un acto es indirecto cuando la forma promete una cosa y el acto hace otra: una pregunta que no pregunta. */
export const indirecto = (forma, acto) => !!acto && forma === 'interrogativa' && acto !== 'directivo';

/** Fuerza de una pausa: 1 coma, 2 punto y coma, dos puntos o raya, 3 punto, puntos suspensivos o cierre; 0 sin signo. */
export const fuerzaPausa = (post = '') => (/[.?!…]/.test(post) ? 3 : /[;:—–)]/.test(post) ? 2 : /,/.test(post) ? 1 : 0);

/** Pausas del poema: { w, signo, f, fin: ¿cierra el verso?, blanco: ¿sigue un blanco de estrofa? }. versos: [{ ws, estrofa }] */
export function pausas(versos) {
  return versos.flatMap((v, i) => v.ws.flatMap((w, j) => {
    const f = fuerzaPausa(w.post), fin = j === v.ws.length - 1;
    return f || fin ? [{ w: w.id, signo: f ? (w.post.match(/\.\.\.|[.,;:?!…—–)]/) || [''])[0] : '', f, fin, blanco: fin && !!versos[i + 1] && versos[i + 1].estrofa !== v.estrofa }] : [];
  }));
}
