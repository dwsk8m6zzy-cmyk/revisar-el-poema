// Catálogo de capas y sus parámetros. Módulo puro.
// Los signos son los de la notación del Laboratorio: valor ⊕ ⊖, densidad ○ ⊙ ●.

export const GRUPOS = [
  ['Conjunto', ['perfil', 'cruces']],
  ['Forma', ['metrica', 'sonido', 'sintaxis', 'pausas', 'repeticion']],
  ['Semántica', ['isos', 'relaciones', 'densidad', 'dinamica', 'sentidos']],
  ['Semántica profunda', ['subtexto', 'implicito', 'figuracion']],
  ['Relato', ['historia', 'actantes']],
  ['Enunciación', ['enunciacion', 'actos', 'modalidad']],
  ['Afecto', ['energia', 'valencia']],
  ['Atención', ['foricidad', 'relevancia', 'relieve', 'sorpresa', 'necesidad']],
  ['Efecto', ['transiciones', 'intencion', 'lector']],
];
export const NOMBRES = {
  metrica: 'Métrica', sonido: 'Sonido', sintaxis: 'Sintaxis', isos: 'Isotopías', relaciones: 'Relaciones', densidad: 'Densidad',
  sentidos: 'Sentidos', historia: 'Historia', enunciacion: 'Voz', energia: 'Intensidad', valencia: 'Valencia',
  repeticion: 'Repetición', sorpresa: 'Sorpresa', necesidad: 'Necesidad', cruces: 'Cruces', perfil: 'Perfil',
  foricidad: 'Foricidad', relevancia: 'Relevancia', relieve: 'Relieve', subtexto: 'Subtexto', implicito: 'Implícito', pausas: 'Pausas', dinamica: 'Dinámica', actantes: 'Actantes', actos: 'Acto de habla', modalidad: 'Modalidad', transiciones: 'Transiciones', intencion: 'Intención', lector: 'Lector', figuracion: 'Figuración',
};
export const DICE = {
  metrica: 'sílabas y acentos', sonido: 'ecos, vocales y rima', sintaxis: 'frases, pausas y encabalgamientos',
  isos: 'campos de sentido que vuelven', relaciones: 'causa y efecto, oposición, semejanza…', densidad: 'de lo concreto a lo abstracto', sentidos: 'vista, oído, tacto…',
  historia: 'orden y velocidad de lo narrado', enunciacion: 'quién habla en cada verso', energia: 'cuánto sube o baja la emoción', valencia: 'positiva, negativa o neutra',
  repeticion: 'lo que vuelve, igual o cambiado', sorpresa: '¿se veía venir?', necesidad: '¿qué se pierde si la saco?', cruces: 'dónde cambian varios carriles a la vez', perfil: 'varias capas en una sola figura',
  foricidad: 'qué empuja hacia adelante y qué hacia atrás', relevancia: 'cuánto importa, del 1 al 10', relieve: 'figura y fondo: qué se destaca', subtexto: 'dicho, sugerido o callado', pausas: 'puntuación, cortes de verso y blancos', dinamica: 'describe o narra', actantes: 'quién hace qué en cada microrrelato', actos: 'qué hace el verso al decir', modalidad: 'saber, creer, querer, poder, deber', transiciones: 'qué pasa a qué entre un verso y el siguiente', intencion: 'para qué está cada verso', lector: 'qué siente y qué piensa quien lee', implicito: 'presuposiciones, implicaturas y alusiones', figuracion: 'literal, figurada o doble',
};
export const TODAS = GRUPOS.flatMap((g) => g[1]);
/** Con qué carriles abre un poema; las demás se agregan. */
export const INICIO = ['perfil', 'cruces', 'metrica', 'sonido', 'sintaxis', 'repeticion', 'isos', 'relaciones', 'historia', 'energia', 'valencia', 'densidad', 'sorpresa', 'necesidad', 'foricidad', 'relevancia', 'relieve', 'subtexto', 'implicito', 'figuracion', 'transiciones', 'intencion', 'lector', 'modalidad', 'pausas', 'dinamica', 'actantes', 'actos'];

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
  sorpresa: { campo: 'sor', v: [['i', 'Inesperada'], ['a', 'Abierta'], ['e', 'Esperada']] },
  necesidad: { campo: 'nec', v: [['n', 'Necesaria'], ['f', 'Favorece'], ['p', 'Prescindible']] },
  foricidad: { campo: 'fori', v: [['ad', 'Anticipa'], ['at', 'Retoma']] },
  relieve: { campo: 'pla', v: [['p', 'Primer plano'], ['m', 'Plano medio'], ['f', 'Fondo']] },
  dinamica: { campo: 'din', v: [['est', 'Describe'], ['din', 'Narra']] },
  modalidad: { campo: 'mod', v: [['sabe', 'Saber'], ['cree', 'Creer'], ['quiere', 'Querer'], ['puede', 'Poder'], ['debe', 'Deber']] },
  subtexto: { campo: 'sub', v: [['d', 'Dicho'], ['s', 'Sugerido'], ['c', 'Callado']] },
  figuracion: { campo: 'fig', v: [['l', 'Literal'], ['f', 'Figurada'], ['d', 'Doble']] },
  sentidos: { campo: 'sen', v: [['vista', 'Vista'], ['oido', 'Oído'], ['tacto', 'Tacto'], ['olfato', 'Olfato'], ['gusto', 'Gusto'], ['mov', 'Movimiento']] },
};
/** Parámetros de un verso entero. */
export const RITMOS = [['detenido', 'Detenido'], ['lento', 'Lento'], ['par', 'A la par'], ['rapido', 'Acelerado']];
/** Para qué está el verso: las motivaciones del Sisnálisis, y dos frecuentes en la lírica (mostrar, narrar). */
export const INTENCIONES = [['mostrar', 'Mostrar una imagen'], ['narrar', 'Narrar'], ['credibilidad', 'Fundamentar credibilidad'], ['problema', 'Establecer problema'], ['situacion', 'Indicar situación'], ['solucion', 'Proponer solución'], ['afecto', 'Descargar afecto'], ['postulado', 'Enseñar postulado'], ['invocar', 'Invocar participante'], ['respuesta', 'Obtener respuesta']];
export const LECTOR = [['incertidumbre', 'Incertidumbre'], ['curiosidad', 'Curiosidad'], ['desconfianza', 'Desconfianza'], ['inquietud', 'Inquietud'], ['reconocimiento', 'Reconocimiento'], ['conmocion', 'Conmoción'], ['alivio', 'Alivio']];
/** Papeles de Greimas. Una palabra puede tener uno distinto en cada microrrelato. */
export const ROLES = [['sujeto', 'Sujeto'], ['objeto', 'Objeto'], ['ayudante', 'Ayudante'], ['oponente', 'Oponente'], ['destinador', 'Destinador'], ['destinatario', 'Destinatario']];
export const VOCES = [['yo', 'yo'], ['vos', 'vos, tú'], ['el', 'él, ella'], ['nos', 'nosotros'], ['ellos', 'ellos, ustedes'], ['imp', 'impersonal']];

/** Un documento guardado con una versión anterior recibe los campos que le faltan. */
export function completar(d) {
  for (const k of ['union', 'tonica', 'iso', 'busco', 'oigo', 'val', 'den', 'sen', 'sor', 'nec', 'fori', 'foria', 'imp', 'pla', 'sub', 'fig', 'mod', 'din']) d[k] ||= {};
  d.isos ||= []; d.rel ||= []; d.inf ||= []; d.micro ||= [];
  return d;
}

/** Capas que puede reunir el perfil, y qué parte del dibujo ocupa cada una. */
export const PERFIL = [
  ['signo', 'Valencia', 'lado del eje'], ['distancia', 'Intensidad', 'distancia al cero'], ['trama', 'Densidad', 'sombreado o rayado'], ['tam', 'Relevancia', 'tamaño del punto'],
  ['causa', 'Causa y efecto', 'arcos por arriba'], ['fori', 'Foricidad', 'flechas por abajo'], ['plano', 'Relieve', 'nitidez del punto'], ['punto', 'Sorpresa', 'corona del punto'],
  ['sub', 'Subtexto', 'borde del punto'], ['inf', 'Implícito', 'raíces y brotes en el eje'], ['color', 'Isotopías', 'color del punto'], ['otras', 'Otras relaciones', 'arcos cortados'], ['busco', 'Lo que busco', 'línea cortada'],
];
/** Parámetros que pueden ser eje del plano: [clave, nombre, extremo bajo, extremo alto]. */
export const EJES = [
  ['intensidad', 'Intensidad', 'tenue', 'intenso'], ['relevancia', 'Relevancia', 'poco relevante', 'muy relevante'], ['valencia', 'Valencia', 'negativa', 'positiva'], ['densidad', 'Densidad', 'concreto', 'abstracto'],
  ['sorpresa', 'Sorpresa', 'esperado', 'inesperado'], ['necesidad', 'Necesidad', 'prescindible', 'necesario'], ['relieve', 'Relieve', 'fondo', 'primer plano'], ['subtexto', 'Subtexto', 'dicho', 'callado'], ['lugar', 'Lugar en el poema', 'comienzo', 'final'],
];

/** Reparte tramos en renglones sin que se pisen. ts: [{ x0, x1 }] → renglón de cada uno. */
export function renglones(ts, aire = 14) {
  const fin = [], out = Array(ts.length);
  ts.map((t, i) => [t, i]).sort((a, b) => a[0].x0 - b[0].x0).forEach(([t, i]) => {
    let r = fin.findIndex((x) => x + aire <= t.x0); if (r < 0) r = fin.length;
    fin[r] = t.x1; out[i] = r;
  });
  return out;
}
