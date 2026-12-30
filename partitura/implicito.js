// Lo implícito: el texto que no está escrito. Módulo puro (sin DOM).
// Una reposición es { id, w: palabra que la sostiene, tipo, t: lo que el analista escribe }.
import { $t } from './idioma.js';

/** Signos del Sisnálisis: ⟦ ⟧ presupuesto, → implica. */
export const IMPLICITO = {
  pre: { n: $t('Se da por sabido'), pl: $t('cosas que se dan por sabidas'), s: '⟦ ⟧', col: $t('Ya estaba'), d: $t('lo que tiene que darse por cierto para que el verso tenga sentido'), prueba: $t('Negá la frase: si lo repuesto sigue en pie, ya se daba por sabido. «El hilo sigue» y «El hilo no sigue» dan por cierto que venía de antes.') },
  imp: { n: $t('Se deja entender'), pl: $t('cosas que se dejan entender'), s: '→', col: $t('Se desprende'), d: $t('lo que el lector infiere, aunque el verso no lo afirme'), prueba: $t('Agregá «pero no es que…»: si se puede desmentir sin contradicción, solo se dejaba entender. «Nadie pregunta por la silla, pero no es que falte alguien» se sostiene.') },
  alu: { n: $t('Alusión'), pl: $t('alusiones'), s: $t('cf.'), col: $t('Se desprende'), d: $t('otro texto, mito o costumbre que el lector trae'), prueba: $t('Preguntate qué tiene que conocer el lector para oírla. Sin esa memoria, el verso igual se entiende, pero suena menos.') },
};

/** Lo repuesto con su signo: ⟦presupuesto⟧, → implicatura, cf. alusión. */
export const conSigno = (q, t = q.t) => (q.tipo === 'pre' ? `⟦${t}⟧` : `${IMPLICITO[q.tipo].s} ${t}`);

const plano = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const VOLVER = /^(vuelv(o|es?|en|a|as|an)|volv(er|i|io|iste|imos|ieron|emos|ia|ias|ian|iamos|era|eran|iendo)|volvere?|volvera[ns]?)$/;
const DEJAR = /^dej(o|as?|an|amos|ar|e|aste|aron|aba|abas|aban|abamos|ara|aran|ando|en|es)$/;
const EMPEZAR = /^(empiez|empez|empec|comienz|comenz|comenc)[a-z]+$/;
const SEGUIR = /^(sig(o|ues?|uen|a|as|an|amos|uio|uieron|uiendo)|segu(ir|i|imos|iste|ia|ias|ian|iamos|ira|iran|ire))$/;
const SABER = /^(se|sabe[sn]?|sabemos|supe|supo|sabia[ns]?|olvid[a-z]+|recuerd[a-z]+|record[a-z]+|lament[a-z]+|descubr[a-z]+)$/;
const LOGRAR = /^(logr(as?|an|e|aron|amos|aba|aban|ar|aste)|consig(o|ues?|uen|uio|uieron)|consegu(ir|i|imos|ia|ian))$/;
const INFINITIVO = /^[a-zñ]+(ar|er|ir)(l[aeo]s?|me|te|se|nos)?$/;
const SUELTAS = {
  todavia: [$t('viene de antes, y se esperaba que ya no'), 'cambio'], aun: [$t('viene de antes, y se esperaba que ya no'), 'cambio'], tambien: [$t('hay otro caso igual'), 'aditiva'], tampoco: [$t('hay otro caso igual, también negado'), 'aditiva'],
  cuando: [$t('lo que sigue ocurre'), 'temporal'], mientras: [$t('lo que sigue está ocurriendo'), 'temporal'], aunque: [$t('lo que sigue podría impedirlo'), 'escalar'], porque: [$t('lo que sigue es cierto'), 'factiva'], incluso: [$t('era lo menos esperable'), 'escalar'],
};
/** Clases de presuposición, según el inductor que la trae. */
export const CLASES_PRE = {
  existencial: $t('da por cierto que algo existe'), factiva: $t('da por cierto un hecho'), cambio: $t('da por cierto cómo eran las cosas antes'), iterativa: $t('da por cierto que ya había ocurrido'),
  temporal: $t('da por cierto que algo ocurre a la vez o antes'), aditiva: $t('da por cierto que hay otro caso'), implicativa: $t('da por cierto que hubo un intento'), escalar: $t('da por cierto qué era lo esperable'),
};
export const NOMBRE_PRE = { ...Object.fromEntries(Object.keys(CLASES_PRE).map((k) => [k, $t(k)])), cambio: $t('cambio de estado') };
const POSESIVOS = { mi: $t('existe, y es de quien habla'), mis: $t('existen, y son de quien habla'), tu: $t('existe, y es de quien escucha'), tus: $t('existen, y son de quien escucha'), su: $t('existe, y es de alguien'), sus: $t('existen, y son de alguien'), nuestro: $t('existe, y es de un nosotros'), nuestra: $t('existe, y es de un nosotros'), nuestros: $t('existen, y son de un nosotros'), nuestras: $t('existen, y son de un nosotros') };

/**
 * Palabras y giros que suelen introducir una presuposición. Son indicios para el analista: no agregan nada solos.
 * versos: [[palabra]]. → [{ w, frase, da, clase, articulo }]
 */
export function inductores(versos, lengua) {
  if (lengua === 'en') return inductoresEn(versos);
  const ws = versos.flat(), p = ws.map((w) => plano(w.t)), out = [];
  const une = (i, n) => ws.slice(i, i + n).map((w) => w.t).join(' '), corta = (i) => /[.,;:?!…—]/.test(ws[i]?.post || '');
  ws.forEach((w, i) => {
    const a = p[i], b = corta(i) ? '' : p[i + 1] || '', c = b && !corta(i + 1) ? p[i + 2] || '' : '';
    const da = (n, t, clase, articulo = false) => out.push({ w: w.id, frase: une(i, n), da: t, clase, articulo });
    if (VOLVER.test(a)) return b === 'a' && INFINITIVO.test(c) ? da(3, $t('ya había ocurrido antes'), 'iterativa') : da(1, $t('ya había estado, y se fue'), 'iterativa');
    if (DEJAR.test(a) && b === 'de' && INFINITIVO.test(c)) return da(3, $t('antes ocurría'), 'cambio');
    if (EMPEZAR.test(a) && b === 'a' && INFINITIVO.test(c)) return da(3, $t('antes no ocurría'), 'cambio');
    if (SEGUIR.test(a)) return da(1, $t('venía de antes'), 'cambio');
    if (a === 'ya' && b === 'no') return da(2, $t('antes sí'), 'cambio');
    if ((a === 'otra' && b === 'vez') || (a === 'de' && b === 'nuevo')) return da(2, $t('ya había ocurrido antes'), 'iterativa');
    if (/^otr[oa]s?$/.test(a)) return da(1, $t('hay al menos uno más'), 'aditiva');
    if (SABER.test(a) && b === 'que') return da(2, $t('lo que sigue es cierto'), 'factiva');
    if (LOGRAR.test(a)) return da(1, $t('lo intentó, y costaba'), 'implicativa');
    if (a === 'ni' && b === 'siquiera') return da(2, $t('era lo menos esperable'), 'escalar');
    if (SUELTAS[a]) return da(1, ...SUELTAS[a]);
    if (POSESIVOS[a] && b && w.t.toLowerCase() !== 'tú' && w.t.toLowerCase() !== 'mí') return da(2, POSESIVOS[a], 'existencial');
    if (/^(el|la|los|las)$/.test(a) && b && w.t.toLowerCase() !== 'él') return da(2, /s$/.test(a) ? $t(a === 'los' ? 'existen, y el lector ya los ubica' : 'existen, y el lector ya las ubica') : $t(a === 'la' ? 'existe, y el lector ya la ubica' : 'existe, y el lector ya lo ubica'), 'existencial', true);
  });
  return out;
}

const DE_QUIEN = { my: 'de quien habla', your: 'de quien escucha', our: 'de un nosotros', his: 'de alguien', her: 'de alguien', its: 'de alguien', their: 'de alguien' };
const GIROS = [ // [primera palabra, la que sigue, cuántas palabras toma, qué da por cierto, clase]
  [/^(again|anew)$/, null, 1, $t('ya había ocurrido antes'), 'iterativa'], [/^once$/, /^(more|again)$/, 2, $t('ya había ocurrido antes'), 'iterativa'],
  [/^(return(s|ed|ing)?)$/, null, 1, $t('ya había estado, y se fue'), 'iterativa'], [/^(come|comes|came|coming|go|goes|went)$/, /^back$/, 2, $t('ya había estado, y se fue'), 'iterativa'],
  [/^(stop|stops|stopped|quit|quits|cease|ceases|ceased)$/, /ing$/, 2, $t('antes ocurría'), 'cambio'], [/^(begin|begins|began|start|starts|started)$/, /^to$/, 2, $t('antes no ocurría'), 'cambio'], [/^(begin|begins|began|start|starts|started)$/, /ing$/, 2, $t('antes no ocurría'), 'cambio'],
  [/^(keep|keeps|kept|go|goes|went)$/, /ing$|^on$/, 2, $t('venía de antes'), 'cambio'], [/^(continue|continues|continued|remain|remains|remained)$/, null, 1, $t('venía de antes'), 'cambio'], [/^still$/, null, 1, $t('viene de antes, y se esperaba que ya no'), 'cambio'],
  [/^no$/, /^longer$/, 2, $t('antes sí'), 'cambio'], [/^any$/, /^more$/, 2, $t('antes sí'), 'cambio'], [/^anymore$/, null, 1, $t('antes sí'), 'cambio'], [/^used$/, /^to$/, 2, $t('antes sí'), 'cambio'],
  [/^(another|others?)$/, null, 1, $t('hay al menos uno más'), 'aditiva'], [/^(too|also)$/, null, 1, $t('hay otro caso igual'), 'aditiva'], [/^(neither|either)$/, null, 1, $t('hay otro caso igual, también negado'), 'aditiva'],
  [/^(know|knows|knew|known|remember|remembers|remembered|forget|forgets|forgot|forgotten|regret|regrets|regretted|realize|realizes|realized)$/, /^(that|how|why)$/, 2, $t('lo que sigue es cierto'), 'factiva'], [/^because$/, null, 1, $t('lo que sigue es cierto'), 'factiva'],
  [/^(manage|manages|managed)$/, /^to$/, 2, $t('lo intentó, y costaba'), 'implicativa'], [/^even$/, /^(though|if)$/, 2, $t('lo que sigue podría impedirlo'), 'escalar'], [/^(although|though)$/, null, 1, $t('lo que sigue podría impedirlo'), 'escalar'], [/^even$/, null, 1, $t('era lo menos esperable'), 'escalar'],
  [/^(when|before|after|since)$/, null, 1, $t('lo que sigue ocurre'), 'temporal'], [/^while$/, null, 1, $t('lo que sigue está ocurriendo'), 'temporal'],
];
/** Lo mismo para un poema en inglés. */
function inductoresEn(versos) {
  const ws = versos.flat(), p = ws.map((w) => w.t.toLowerCase().replace(/[^a-z]/g, '')), out = [], corta = (i) => /[.,;:?!…—]/.test(ws[i]?.post || '');
  ws.forEach((w, i) => {
    const a = p[i], b = corta(i) ? '' : p[i + 1] || '', da = (n, t, clase, articulo = false) => out.push({ w: w.id, frase: ws.slice(i, i + n).map((x) => x.t).join(' '), da: t, clase, articulo });
    const g = GIROS.find(([x, y]) => x.test(a) && (!y || y.test(b))); if (g) return da(g[2], g[3], g[4]);
    const varios = /[^s]s$/.test(b);
    if (DE_QUIEN[a] && b && !/^(and|or|but|to|in|on|at|with|for|from|the|a|as|when|while)$/.test(b)) return da(2, $t(`${varios ? 'existen, y son' : 'existe, y es'} ${DE_QUIEN[a]}`), 'existencial');
    if (a === 'the' && b) return da(2, $t(varios ? 'existen, y el lector ya las ubica' : 'existe, y el lector ya lo ubica'), 'existencial', true);
  });
  return out;
}

/** Los tres textos, verso por verso: lo que ya estaba, lo que dice, lo que se desprende. versos: [[palabra]] */
export function tresTextos(versos, inf) {
  return versos.map((ws) => {
    const de = (...tipos) => ws.flatMap((w) => inf.filter((q) => q.w === w.id && tipos.includes(q.tipo)));
    return { antes: de('pre'), ws, despues: de('imp', 'alu') };
  });
}
