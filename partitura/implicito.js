// Lo implícito: el texto que no está escrito. Módulo puro (sin DOM).
// Una reposición es { id, w: palabra que la sostiene, tipo, t: lo que el analista escribe }.

/** Signos del Sisnálisis: ⟦ ⟧ presupuesto, → implica. */
export const IMPLICITO = {
  pre: { n: 'Se da por sabido', pl: 'cosas que se dan por sabidas', s: '⟦ ⟧', col: 'Ya estaba', d: 'lo que tiene que darse por cierto para que el verso tenga sentido', prueba: 'Negá la frase: si lo repuesto sigue en pie, ya se daba por sabido. «El hilo sigue» y «El hilo no sigue» dan por cierto que venía de antes.' },
  imp: { n: 'Se deja entender', pl: 'cosas que se dejan entender', s: '→', col: 'Se desprende', d: 'lo que el lector infiere, aunque el verso no lo afirme', prueba: 'Agregá «pero no es que…»: si se puede desmentir sin contradicción, solo se dejaba entender. «Nadie pregunta por la silla, pero no es que falte alguien» se sostiene.' },
  alu: { n: 'Alusión', pl: 'alusiones', s: 'cf.', col: 'Se desprende', d: 'otro texto, mito o costumbre que el lector trae', prueba: 'Preguntate qué tiene que conocer el lector para oírla. Sin esa memoria, el verso igual se entiende, pero suena menos.' },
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
  todavia: ['viene de antes, y se esperaba que ya no', 'cambio'], aun: ['viene de antes, y se esperaba que ya no', 'cambio'], tambien: ['hay otro caso igual', 'aditiva'], tampoco: ['hay otro caso igual, también negado', 'aditiva'],
  cuando: ['lo que sigue ocurre', 'temporal'], mientras: ['lo que sigue está ocurriendo', 'temporal'], aunque: ['lo que sigue podría impedirlo', 'escalar'], porque: ['lo que sigue es cierto', 'factiva'], incluso: ['era lo menos esperable', 'escalar'],
};
/** Clases de presuposición, según el inductor que la trae. */
export const CLASES_PRE = {
  existencial: 'da por cierto que algo existe', factiva: 'da por cierto un hecho', cambio: 'da por cierto cómo eran las cosas antes', iterativa: 'da por cierto que ya había ocurrido',
  temporal: 'da por cierto que algo ocurre a la vez o antes', aditiva: 'da por cierto que hay otro caso', implicativa: 'da por cierto que hubo un intento', escalar: 'da por cierto qué era lo esperable',
};
export const NOMBRE_PRE = { ...Object.fromEntries(Object.keys(CLASES_PRE).map((k) => [k, k])), cambio: 'cambio de estado' };
const POSESIVOS = { mi: 'existe, y es de quien habla', mis: 'existen, y son de quien habla', tu: 'existe, y es de quien escucha', tus: 'existen, y son de quien escucha', su: 'existe, y es de alguien', sus: 'existen, y son de alguien', nuestro: 'existe, y es de un nosotros', nuestra: 'existe, y es de un nosotros', nuestros: 'existen, y son de un nosotros', nuestras: 'existen, y son de un nosotros' };

/**
 * Palabras y giros que suelen introducir una presuposición. Son indicios para el analista: no agregan nada solos.
 * versos: [[palabra]]. → [{ w, frase, da, clase, articulo }]
 */
export function inductores(versos) {
  const ws = versos.flat(), p = ws.map((w) => plano(w.t)), out = [];
  const une = (i, n) => ws.slice(i, i + n).map((w) => w.t).join(' '), corta = (i) => /[.,;:?!…—]/.test(ws[i]?.post || '');
  ws.forEach((w, i) => {
    const a = p[i], b = corta(i) ? '' : p[i + 1] || '', c = b && !corta(i + 1) ? p[i + 2] || '' : '';
    const da = (n, t, clase, articulo = false) => out.push({ w: w.id, frase: une(i, n), da: t, clase, articulo });
    if (VOLVER.test(a)) return b === 'a' && INFINITIVO.test(c) ? da(3, 'ya había ocurrido antes', 'iterativa') : da(1, 'ya había estado, y se fue', 'iterativa');
    if (DEJAR.test(a) && b === 'de' && INFINITIVO.test(c)) return da(3, 'antes ocurría', 'cambio');
    if (EMPEZAR.test(a) && b === 'a' && INFINITIVO.test(c)) return da(3, 'antes no ocurría', 'cambio');
    if (SEGUIR.test(a)) return da(1, 'venía de antes', 'cambio');
    if (a === 'ya' && b === 'no') return da(2, 'antes sí', 'cambio');
    if ((a === 'otra' && b === 'vez') || (a === 'de' && b === 'nuevo')) return da(2, 'ya había ocurrido antes', 'iterativa');
    if (/^otr[oa]s?$/.test(a)) return da(1, 'hay al menos uno más', 'aditiva');
    if (SABER.test(a) && b === 'que') return da(2, 'lo que sigue es cierto', 'factiva');
    if (LOGRAR.test(a)) return da(1, 'lo intentó, y costaba', 'implicativa');
    if (a === 'ni' && b === 'siquiera') return da(2, 'era lo menos esperable', 'escalar');
    if (SUELTAS[a]) return da(1, ...SUELTAS[a]);
    if (POSESIVOS[a] && b && w.t.toLowerCase() !== 'tú' && w.t.toLowerCase() !== 'mí') return da(2, POSESIVOS[a], 'existencial');
    if (/^(el|la|los|las)$/.test(a) && b && w.t.toLowerCase() !== 'él') return da(2, /s$/.test(a) ? 'existen, y el lector ya las ubica'.replace('las', a) : `existe, y el lector ya ${a === 'la' ? 'la' : 'lo'} ubica`, 'existencial', true);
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
