// Formas de la oración y pausas, leídas de la puntuación. Módulo puro (sin DOM).

/** Modalidad oracional de cada verso: 'enunciativa' | 'interrogativa' | 'exclamativa'. Una pregunta puede ocupar varios versos. */
export function formas(versos) {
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
export const ACTOS = [['asertivo', 'Afirma'], ['directivo', 'Pide o pregunta'], ['compromisivo', 'Se compromete'], ['expresivo', 'Expresa'], ['declarativo', 'Instaura']];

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
