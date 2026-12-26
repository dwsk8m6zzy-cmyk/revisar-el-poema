// Catálogo de capas y sus parámetros. Módulo puro.
// Los signos son los de la notación del Laboratorio: valor ⊕ ⊖, densidad ○ ⊙ ●.

export const GRUPOS = [
  ['Forma', ['metrica', 'sonido', 'sintaxis']],
  ['Sentido', ['isos', 'relaciones', 'densidad', 'sentidos']],
  ['Relato', ['historia', 'enunciacion']],
  ['Afecto', ['energia', 'valencia']],
];
export const NOMBRES = {
  metrica: 'Métrica', sonido: 'Sonido', sintaxis: 'Sintaxis', isos: 'Isotopías', relaciones: 'Relaciones', densidad: 'Densidad',
  sentidos: 'Sentidos', historia: 'Historia', enunciacion: 'Voz', energia: 'Intensidad', valencia: 'Valencia',
};
export const DICE = {
  metrica: 'sílabas y acentos', sonido: 'ecos, vocales y rima', sintaxis: 'frases, pausas y encabalgamientos',
  isos: 'campos de sentido que vuelven', relaciones: 'causa y efecto, oposición, semejanza…', densidad: 'de lo concreto a lo abstracto', sentidos: 'vista, oído, tacto…',
  historia: 'orden y velocidad de lo narrado', enunciacion: 'quién habla en cada verso', energia: 'cuánto sube o baja la emoción', valencia: 'positiva, negativa o neutra',
};
export const TODAS = GRUPOS.flatMap((g) => g[1]);
/** Con qué pistas abre un poema; las demás se agregan. */
export const INICIO = ['metrica', 'sonido', 'sintaxis', 'isos', 'relaciones', 'historia', 'energia', 'valencia', 'densidad'];

/** Relaciones entre dos palabras. Con dirección: de a hacia b. */
export const TIPOS = {
  causa: { n: 'Causa y efecto', v: 'es causa de', a: 'la causa', b: 'el efecto', dir: true },
  condicion: { n: 'Condición', v: 'es condición de', a: 'la condición', b: 'la consecuencia', dir: true },
  finalidad: { n: 'Finalidad', v: 'es medio para', a: 'el medio', b: 'el fin', dir: true },
  transforma: { n: 'Transformación', v: 'se transforma en', a: 'lo que era', b: 'lo que pasa a ser', dir: true },
  parte: { n: 'Parte y todo', v: 'es parte de', a: 'la parte', b: 'el todo', dir: true },
  oposicion: { n: 'Oposición', dir: false },
  semejanza: { n: 'Semejanza', dir: false },
};

/** Parámetros de una palabra con valores fijos. El orden es el del toque repetido; sin marcar no es lo mismo que neutro. */
export const POR_PALABRA = {
  valencia: { campo: 'val', v: [['+', 'Positiva'], ['-', 'Negativa'], ['0', 'Neutra']] },
  densidad: { campo: 'den', v: [['c', 'Concreta'], ['s', 'Saturación'], ['a', 'Abstracta']] },
  sentidos: { campo: 'sen', v: [['vista', 'Vista'], ['oido', 'Oído'], ['tacto', 'Tacto'], ['olfato', 'Olfato'], ['gusto', 'Gusto'], ['mov', 'Movimiento']] },
};
/** Parámetros de un verso entero. */
export const RITMOS = [['detenido', 'Detenido'], ['lento', 'Lento'], ['par', 'A la par'], ['rapido', 'Acelerado']];
export const VOCES = [['yo', 'yo'], ['vos', 'vos, tú'], ['el', 'él, ella'], ['nos', 'nosotros'], ['ellos', 'ellos, ustedes'], ['imp', 'impersonal']];

/** Un documento guardado con una versión anterior recibe los campos que le faltan. */
export function completar(d) {
  for (const k of ['union', 'tonica', 'iso', 'busco', 'oigo', 'val', 'den', 'sen']) d[k] ||= {};
  d.isos ||= []; d.rel ||= [];
  return d;
}

/** Reparte tramos en renglones sin que se pisen. ts: [{ x0, x1 }] → renglón de cada uno. */
export function renglones(ts, aire = 14) {
  const fin = [], out = Array(ts.length);
  ts.map((t, i) => [t, i]).sort((a, b) => a[0].x0 - b[0].x0).forEach(([t, i]) => {
    let r = fin.findIndex((x) => x + aire <= t.x0); if (r < 0) r = fin.length;
    fin[r] = t.x1; out[i] = r;
  });
  return out;
}
