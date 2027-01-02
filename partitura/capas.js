// Catálogo de capas y sus parámetros. Módulo puro.
// Los signos son los de la notación del Laboratorio: valor ⊕ ⊖, densidad ○ ⊙ ●.
import { $t, LENGUA } from './idioma.js';
import { detectar } from './ingles.js';
import { FUNCIONES } from './funciones.js';
import { CAMPO, GRAMATICA } from './gramatica.js';
import { busDe, mostrar } from './busca.js';
import { EMOCIONES } from './emociones.js';
import { paso } from './escala.js';

/** Tres zonas, de arriba hacia abajo, y una síntesis: [nombre, qué reúne, [[capa, carriles]]]. */
export const ZONAS = [
  [$t('Forma'), $t('cómo está compuesto'), [
    ['Composición', ['estructura', 'operaciones', 'fases', 'nucleo', 'relieve', 'posicion', 'cuanto', 'relaciones', 'transiciones']],
    ['Preparación y compleción', ['foricidad', 'siembra', 'presenta', 'respuesta', 'resolucion', 'problema', 'posible', 'vacio', 'revelacion', 'tension']],
    ['Construcción', ['repeticion', 'recursos', 'desvio']],
    ['Gramática', ['sintaxis', 'nexos', 'clase', 'funsin', 'oracional', 'diatesis', 'foco']],
  ]],
  [$t('Existencia'), $t('cómo suena y cómo se ve'), [
    ['Musicalidad', ['metrica', 'sonido', 'rima', 'cadencia', 'pausas']],
    ['Página', ['extension']],
  ]],
  [$t('Valor'), $t('qué significa y cuánto importa'), [
    ['Semántica', ['isos', 'hilo', 'densidad', 'dinamica', 'escala', 'ambito', 'sentidos']],
    ['Semántica profunda', ['subtexto', 'implicito', 'figuracion', 'indeterminacion']],
    ['Relato', ['historia', 'personajes', 'actantes', 'inercia']],
    ['Enunciación', ['enunciacion', 'actos', 'modalidad']],
    ['Afecto', ['energia', 'valencia', 'emocion']],
    ['Atención', ['relevancia', 'sorpresa', 'necesidad']],
    ['Efecto', ['intencion', 'lector']],
  ]],
  [$t('Síntesis'), $t('las tres, miradas juntas'), [['Conjunto', ['perfil', 'cruces', 'fluidez']]]],
];
/** Cómo se llama en pantalla una capa de nombre técnico. La clave no cambia: es la que está guardada. */
export const CAPA = { Semántica: 'Significado', 'Semántica profunda': 'Entre líneas', Enunciación: 'Quién habla', Afecto: 'Emoción', Efecto: 'Lo que produce' };
export const nombreCapa = (g) => $t(CAPA[g] || g);
export const GRUPOS = ZONAS.flatMap((z) => z[2]);
export const NOMBRES = {
  clase: $t('Clase de palabra'), funsin: $t('Función en la oración'), oracional: $t('Modalidad oracional'), diatesis: $t('Voz activa o pasiva'), foco: $t('Foco y tema'),
  metrica: $t('Métrica'), sonido: $t('Sonido'), sintaxis: $t('Sintaxis'), isos: $t('Campos de sentido'), relaciones: $t('Relaciones'), densidad: $t('Concreto o abstracto'),
  sentidos: $t('Sentidos'), historia: $t('Historia'), enunciacion: $t('Voz'), energia: $t('Intensidad'), valencia: $t('Ánimo'), emocion: $t('Emociones'), inercia: $t('Inercia y tendencia'), personajes: $t('Personajes'),
  repeticion: $t('Repetición'), sorpresa: $t('Sorpresa'), necesidad: $t('Necesidad'), cruces: $t('Cruces'), perfil: $t('Perfil'),
  foricidad: $t('Anticipo y retoma'), siembra: $t('Siembra y cosecha'), posible: $t('Posibilidad y resultado'), problema: $t('Problema y solución'), presenta: $t('Presentación y transformación'), respuesta: $t('Pregunta y respuesta'), resolucion: $t('Discrepancia y conciliación'), vacio: $t('Vacío y saturación'), revelacion: $t('Ocultamiento y revelación'), relevancia: $t('Relevancia'), relieve: $t('Figura y fondo'), estructura: $t('Función'), operaciones: $t('Operaciones'), fases: $t('Inicio, medio y final'), nucleo: $t('Núcleo y adjuntos'), cuanto: $t('Densidad'), posicion: $t('Lugares fuertes'), nexos: $t('Nexos'), recursos: $t('Recursos'), rima: $t('Rima'), cadencia: $t('Cadencia'), tension: $t('Tensión y relajación'), extension: $t('Extensión'), escala: $t('Tamaño'), ambito: $t('Afuera o adentro'), subtexto: $t('Subtexto'), implicito: $t('Implícito'), pausas: $t('Pausas'), dinamica: $t('Describe o narra'), actantes: $t('Actantes'), actos: $t('Qué hace al decir'), modalidad: $t('Certeza y deseo'), transiciones: $t('Transiciones'), intencion: $t('Intención'), lector: $t('Quien lee'), figuracion: $t('Literal o figurado'), hilo: $t('Línea de lectura'), desvio: $t('Desvío'), indeterminacion: $t('Preciso o vago'), fluidez: $t('Fluidez'),
};
export const DICE = {
  clase: $t('sustantivo, adjetivo, verbo, conjunción…'), funsin: $t('sujeto, complementos, circunstanciales…'), oracional: $t('enunciativa, interrogativa, desiderativa…'), diatesis: $t('quién hace y quién recibe'), foco: $t('qué se pone delante y qué se destaca'),
  metrica: $t('sílabas y acentos'), sonido: $t('ecos y vocales'), sintaxis: $t('frases, pausas y encabalgamientos'),
  isos: $t('familias de palabras que vuelven'), relaciones: $t('causa y efecto, oposición, semejanza…'), densidad: $t('lo que se puede tocar y lo que se piensa'), sentidos: $t('vista, oído, tacto…'), personajes: $t('quién o qué aparece, y dónde vuelve'), inercia: $t('si algo está quieto o se mueve, y cuánto tira a cambiar'),
  historia: $t('orden y velocidad de lo narrado'), enunciacion: $t('quién habla en cada verso'), energia: $t('cuánto sube o baja la emoción'), valencia: $t('qué atrae o alivia, y qué pesa o inquieta'), emocion: $t('qué se siente, simple o compuesto, y con cuánta fuerza'),
  repeticion: $t('lo que vuelve, igual o cambiado'), sorpresa: $t('¿se veía venir?'), necesidad: $t('¿qué se pierde si la saco?'), cruces: $t('dónde cambian varios carriles a la vez'), perfil: $t('varias capas en una sola figura'),
  foricidad: $t('lo mismo asoma y más adelante vuelve'), siembra: $t('algo se pone, y después resulta necesario'), posible: $t('algo puede pasar, y después se decide'), problema: $t('algo falta o estorba, y alguien busca cómo salir'), presenta: $t('algo aparece, y después vuelve transformado, poco o mucho'), respuesta: $t('una parte propone y otra, distinta, le contesta'), resolucion: $t('algo no encaja y después encuentra su lugar'), vacio: $t('lo que estaba vacío se llena, o al revés'), revelacion: $t('algo se guarda, y más adelante se muestra'), relevancia: $t('cuánto importa'), operaciones: $t('qué se le hizo al material'), relieve: $t('qué se destaca y qué lo sostiene'), fases: $t('dónde empieza cada tramo del recorrido'), nucleo: $t('qué sostiene, qué completa, qué acompaña y qué une'), cuanto: $t('cuántas cosas hay a la vez en cada verso'), estructura: $t('qué hace cada parte en el poema'), posicion: $t('qué palabras se destacan por el lugar que ocupan'), nexos: $t('con qué se une una cosa con otra'), recursos: $t('metáfora, comparación, antítesis…'), rima: $t('qué finales se responden'), cadencia: $t('dónde la voz sube o baja'), tension: $t('algo tira hacia adelante y después descansa'), extension: $t('el dibujo del margen, acostado'), escala: $t('lo inmenso y lo mínimo'), ambito: $t('dónde está cada cosa'), subtexto: $t('dicho, sugerido o callado'), pausas: $t('puntuación, cortes de verso y blancos'), dinamica: $t('dónde se detiene a mirar y dónde algo pasa'), actantes: $t('qué función cumple cada parte en el relato'), actos: $t('qué hace el verso al decir'), modalidad: $t('saber, creer, querer, poder, deber'), transiciones: $t('qué pasa a qué entre un verso y el siguiente'), intencion: $t('para qué está cada verso'), lector: $t('qué siente y qué piensa quien lee'), implicito: $t('presuposiciones, implicaturas y alusiones'), figuracion: $t('si dice lo que dice, u otra cosa'), hilo: $t('cómo se salta de un campo de sentido a otro, y qué une cada salto'), desvio: $t('cuánto se aparta de lo que se diría normalmente'), indeterminacion: $t('cuánto deja sin precisar'), fluidez: $t('qué continúa y qué se corta entre un verso y el siguiente'),
};
/**
 * Las capas que unen dos partes, una y otra: c es la clase de flecha en doc.lazos. En «Anticipo y retoma» las dos son lo mismo repartido;
 * en las otras son dos cosas distintas. como: de qué manera llega la segunda; v: cómo se dice en una oración, de la segunda a la primera.
 */
export const PAREJAS = {
  fori: { p: 'foricidad', rot: $t('Cómo vuelve:'), como: [['igual', $t('Igual')], ['cambia', $t('Con un cambio')], ['crece', $t('Más amplio')], ['mengua', $t('Más breve')], ['reves', $t('Al revés')]] },
  /** Cuánto se transforma lo dice el grado de la flecha, como en todo lo demás; en 0, vuelve igual. No promete nada: una presentación puede quedar como está. */
  pre: { p: 'presenta', v: $t('es una transformación de'), va: $t('se transforma'), a: $t('lo que se presenta'), b: $t('lo mismo, transformado'), porGrado: true, como: [['0', $t('Vuelve igual')], ['1', $t('Transformación baja')], ['2', $t('Transformación media')], ['3', $t('Transformación alta')]] },
  /** La segunda parte necesita a la primera: si se saca la siembra, la cosecha no se sostiene. */
  sie: { p: 'siembra', v: $t('cosecha'), va: $t('se cosecha'), a: $t('lo que se siembra'), b: $t('lo que se cosecha'), rot: $t('La siembra queda:'), como: [['nota', $t('A la vista')], ['oculta', $t('Desapercibida')]] },
  /** «suspenso»: nunca se decide; la flecha llega hasta donde se la siguió esperando. */
  pos: { p: 'posible', v: $t('es el resultado de'), va: $t('se decide'), a: $t('lo que puede pasar'), b: $t('lo que resulta'), rot: $t('Qué pasa:'), como: [['cumple', $t('Se cumple')], ['letra', $t('Se cumple solo a la letra')], ['evita', $t('Se evita')], ['desvia', $t('Se desvía')], ['suspenso', $t('Queda en suspenso')]] },
  pro: { p: 'problema', v: $t('busca solucionar'), va: $t('se soluciona'), a: $t('el problema'), b: $t('la solución'), rot: $t('Qué logra:'), como: [['todo', $t('Lo soluciona')], ['parte', $t('Solo en parte')], ['otro', $t('Trae otro problema')], ['falla', $t('No alcanza')]] },
  res: { p: 'respuesta', v: $t('responde a'), va: $t('responde'), a: $t('la pregunta'), b: $t('la respuesta'), rot: $t('Cómo responde:'), como: [['cierra', $t('La cierra')], ['amplia', $t('La amplía')], ['contradice', $t('La contradice')], ['esquiva', $t('La esquiva')], ['abre', $t('Abre otra pregunta')]] },
  dis: { p: 'resolucion', v: $t('concilia'), va: $t('concilia'), a: $t('la discrepancia'), b: $t('la conciliación'), rot: $t('Cómo se concilia:'), como: [['todo', $t('Del todo')], ['parte', $t('En parte')], ['golpe', $t('De golpe')], ['poco', $t('Poco a poco')], ['otra', $t('Con otra discrepancia')], ['falsa', $t('Solo en apariencia')]] },
  vac: { p: 'vacio', v: $t('transforma'), va: $t('se transforma'), a: $t('cómo estaba'), b: $t('cómo quedó'), rot: $t('Qué cambió:'), como: [['llena', $t('Se llena')], ['colma', $t('Se satura')], ['vacia', $t('Se vacía')], ['invierte', $t('Se invierte')]] },
  rev: { p: 'revelacion', v: $t('revela lo que oculta'), va: $t('revela'), a: $t('lo que se oculta'), b: $t('lo que se muestra'), rot: $t('Cómo se revela:'), como: [['todo', $t('Del todo')], ['parte', $t('En parte')], ['golpe', $t('De golpe')], ['poco', $t('Poco a poco')], ['engano', $t('No era lo que parecía')]] },
};
/** Lo que se puede decir de toda espera, además de cómo termina: qué es lo que se espera, y quién lo sabe ya. */
export const LO_ESPERADO = {
  que: [$t('Se espera saber:'), [['que', $t('Qué pasa')], ['quien', $t('Quién')], ['cuando', $t('Cuándo')], ['como', $t('Cómo')], ['porque', $t('Por qué')]]],
  sabe: [$t('Ya lo sabe:'), [['nadie', $t('Nadie')], ['lee', $t('Solo quien lee')], ['poema', $t('Solo alguien del poema')], ['todos', $t('Todos')]]],
};
export const SABER = {
  nadie: $t('Quien lee y quien está en el poema lo van a descubrir juntos.'), lee: $t('Quien lee sabe más que quien está en el poema: cada gesto inocente queda cargado.'),
  poema: $t('En el poema alguien sabe algo que no dice: quien lee quiere averiguarlo.'), todos: $t('Si todos saben qué va a pasar, la atención pasa a cómo pasa.'),
};
/** Las parejas que hacen esperar. Un anuncio hacia adelante, en Anticipo y retoma, también. */
export const HACE_ESPERAR = new Set(['sie', 'pos', 'pro', 'res', 'rev']);
/** De qué manera llega: la que se eligió o, donde lo dice el grado, su paso. '' si falta decirlo. */
export const claseComo = (q) => (PAREJAS[q.c]?.porGrado ? (q.g == null ? '' : String(paso(q.g))) : q.como || '');
export const comoLlega = (q) => PAREJAS[q.c]?.como.find((x) => x[0] === claseComo(q))?.[1] || '';
export const TODAS = GRUPOS.flatMap((g) => g[1]);
/** Cada nivel suma carriles a los del anterior. Los que faltan se siguen viendo, en gris. */
const SUMA = [
  ['inicial', $t('Inicial'), ['estructura', 'relieve', 'metrica', 'sonido', 'extension', 'isos', 'energia', 'valencia']],
  ['intermedio', $t('Intermedio'), ['operaciones', 'fases', 'cuanto', 'posicion', 'relaciones', 'foricidad', 'siembra', 'presenta', 'respuesta', 'resolucion', 'problema', 'posible', 'vacio', 'revelacion', 'tension', 'sintaxis', 'repeticion', 'rima', 'pausas', 'densidad', 'sentidos', 'enunciacion', 'relevancia', 'emocion', 'personajes', 'perfil']],
  ['avanzado', $t('Avanzado'), ['nucleo', 'transiciones', 'nexos', 'recursos', 'cadencia', 'dinamica', 'escala', 'subtexto', 'implicito', 'historia', 'actantes', 'inercia', 'intencion', 'lector', 'cruces', 'hilo', 'fluidez']],
  ['experto', $t('Experto'), TODAS],
];
export const NIVELES = SUMA.map(([k, n], i) => { const hay = new Set(SUMA.slice(0, i + 1).flatMap((q) => q[2])); return [k, n, TODAS.filter((p) => hay.has(p))]; });
/** Qué nivel es exactamente este conjunto de carriles; '' si el usuario eligió otro. */
export const nivelDe = (orden) => NIVELES.find(([, , ps]) => ps.length === orden.length && ps.every((p) => orden.includes(p)))?.[0] || '';
export const INICIO = NIVELES[0][2];

/** Qué hace una parte en el poema (el catálogo está en funciones.js), y lo que un verso hace con la tensión. */
export const ESTRUCTURA = FUNCIONES;
/** Los tres tramos de un recorrido. Los tiene el poema, y también cada estrofa y cada oración. */
export const FASES = [['ini', $t('Inicio')], ['med', LENGUA === 'en' ? 'Middle' : 'Medio'], ['fin', $t('Final')]];
export const TENSION = [['sube', $t('↑ Tensa')], ['igual', $t('Sostiene')], ['baja', $t('↓ Relaja')]];

/** Relaciones entre dos partes del texto. Con dirección, de a hacia b: v es el verbo, a y b lo que es cada una. Sin dirección, d dice qué comparten. */
export const TIPOS = {
  vinculo: { n: $t('Sin nombrar'), v: $t('va hacia'), a: $t('el punto de partida'), b: $t('el punto de llegada'), dir: true },
  causa: { n: $t('Causa y efecto'), v: $t('es causa de'), a: $t('la causa'), b: $t('el efecto'), dir: true },
  condicion: { n: $t('Condición'), v: $t('es condición de'), a: $t('la condición'), b: $t('la consecuencia'), dir: true },
  finalidad: { n: $t('Finalidad'), v: $t('es medio para'), a: $t('el medio'), b: $t('el fin'), dir: true },
  permite: { n: $t('Hace posible'), v: $t('hace posible'), a: $t('lo que da lugar'), b: $t('lo que se vuelve posible'), dir: true },
  impide: { n: $t('Impide'), v: $t('impide'), a: $t('el obstáculo'), b: $t('lo que no llega a ocurrir'), dir: true },
  concesion: { n: $t('A pesar de'), v: $t('ocurre a pesar de'), a: $t('lo que ocurre igual'), b: $t('lo que parecía impedirlo'), dir: true },
  parte: { n: $t('Parte y todo'), v: $t('es parte de'), a: $t('la parte'), b: $t('el todo'), dir: true },
  contiene: { n: $t('Una dentro de otra'), v: $t('lleva adentro a'), a: $t('la que envuelve'), b: $t('la que está adentro'), dir: true },
  domina: { n: $t('Dominante y dominada'), v: $t('manda sobre'), a: $t('la que manda'), b: $t('la que depende de ella'), dir: true },
  caso: { n: $t('Caso y clase'), v: $t('es un caso de'), a: $t('el caso'), b: $t('la clase'), dir: true },
  rasgo: { n: $t('Rasgo y cosa'), v: $t('es un rasgo de'), a: $t('el rasgo'), b: $t('la cosa'), dir: true },
  materia: { n: $t('Materia y cosa'), v: $t('es la materia de'), a: $t('la materia'), b: $t('lo que está hecho con ella'), dir: true },
  pertenece: { n: $t('Pertenencia'), v: $t('pertenece a'), a: $t('lo que se tiene'), b: $t('quien lo tiene'), dir: true },
  antes: { n: $t('Antes y después'), v: $t('ocurre antes que'), a: $t('lo de antes'), b: $t('lo de después'), dir: true },
  simultaneo: { n: $t('Al mismo tiempo'), d: $t('ocurren a la vez'), dir: false },
  lugar: { n: $t('Lugar'), v: $t('está en'), a: $t('lo que está ahí'), b: $t('el lugar'), dir: true },
  cercania: { n: $t('Cercanía'), d: $t('están una junto a la otra'), dir: false },
  semejanza: { n: $t('Semejanza'), d: $t('se parecen en algo, aunque nombren cosas distintas'), dir: false },
  oposicion: { n: $t('Oposición'), d: $t('se enfrentan: cada una se entiende contra la otra'), dir: false },
  contraste: { n: $t('Contraste'), d: $t('difieren en algo, sin ser contrarias'), dir: false },
  complemento: { n: $t('Complemento'), d: $t('se completan: a cada una le falta la otra'), dir: false },
  equivale: { n: $t('Equivalencia'), d: $t('valen lo mismo dentro del poema'), dir: false },
  paralelo: { n: $t('Paralelismo'), d: $t('están construidas igual'), dir: false },
  grada: { n: $t('Gradación'), v: $t('crece en'), a: $t('el grado menor'), b: $t('el grado mayor'), dir: true },
  transforma: { n: $t('Transformación'), v: $t('se transforma en'), a: $t('lo que era'), b: $t('lo que pasa a ser'), dir: true },
  origen: { n: $t('Origen'), v: $t('nace de'), a: $t('lo que nace'), b: $t('de dónde sale'), dir: true },
  reemplaza: { n: $t('Reemplazo'), v: $t('ocupa el lugar de'), a: $t('lo que llega'), b: $t('lo que ya no está'), dir: true },
  imagen: { n: $t('Imagen de'), v: $t('es imagen de'), a: $t('lo que se ve'), b: $t('lo que se nombra con eso'), dir: true },
  simbolo: { n: $t('Símbolo'), v: $t('simboliza'), a: $t('la cosa'), b: $t('la idea'), dir: true },
  cercana: { n: $t('Una por otra'), v: $t('nombra, por cercanía,'), a: $t('lo dicho'), b: $t('lo que se quiere decir'), dir: true },
  evoca: { n: $t('Evocación'), v: $t('trae a la memoria'), a: $t('lo presente'), b: $t('lo recordado'), dir: true },
  aclara: { n: $t('Explicación'), v: $t('explica'), a: $t('la explicación'), b: $t('lo explicado'), dir: true },
  amplia: { n: $t('Ampliación'), v: $t('amplía'), a: $t('lo que agrega'), b: $t('lo que ya estaba'), dir: true },
  sintetiza: { n: $t('Resumen'), v: $t('resume'), a: $t('el resumen'), b: $t('lo resumido'), dir: true },
  ajusta: { n: $t('Corrección'), v: $t('corrige'), a: $t('la corrección'), b: $t('lo corregido'), dir: true },
  contesta: { n: $t('Respuesta y pregunta'), v: $t('responde a'), a: $t('la respuesta'), b: $t('la pregunta'), dir: true },
  prueba: { n: $t('Fundamento'), v: $t('es la prueba de'), a: $t('la prueba'), b: $t('lo que se afirma'), dir: true },
  actua: { n: $t('Quién y qué hace'), v: $t('hace'), a: $t('quien actúa'), b: $t('lo que hace'), dir: true },
  desea: { n: $t('Deseo'), v: $t('busca'), a: $t('quien busca'), b: $t('lo buscado'), dir: true },
  ayuda: { n: $t('Ayudante'), v: $t('ayuda a'), a: $t('el ayudante'), b: $t('lo que recibe la ayuda'), dir: true },
  opone: { n: $t('Oponente'), v: $t('se opone a'), a: $t('el oponente'), b: $t('lo que encuentra resistencia'), dir: true },
  da: { n: $t('Da y recibe'), v: $t('le da algo a'), a: $t('quien da'), b: $t('quien recibe'), dir: true },
  contradice: { n: $t('Contradicción'), v: $t('contradice'), a: $t('lo que desmiente'), b: $t('lo desmentido'), dir: true },
};
export const FAM_REL = [
  { k: 'causa', n: $t('Causa'), d: $t('por qué ocurre algo'), ks: ['causa', 'condicion', 'finalidad', 'permite', 'impide', 'concesion'] },
  { k: 'fuerzas', n: $t('Actantes'), d: $t('quién hace, busca, ayuda o se opone'), ks: ['actua', 'desea', 'ayuda', 'opone', 'da'] },
  { k: 'parte', n: $t('Parte y todo'), d: $t('de qué está hecho algo, y de qué depende'), ks: ['parte', 'contiene', 'domina', 'caso', 'rasgo', 'materia', 'pertenece'] },
  { k: 'tiempo', n: $t('Tiempo y lugar'), d: $t('cuándo y dónde'), ks: ['antes', 'simultaneo', 'lugar', 'cercania'] },
  { k: 'compara', n: $t('Comparación'), d: $t('en qué se parecen o difieren'), ks: ['semejanza', 'oposicion', 'contraste', 'complemento', 'equivale', 'paralelo', 'grada'] },
  { k: 'cambio', n: $t('Cambio'), d: $t('qué pasa a ser otra cosa'), ks: ['transforma', 'origen', 'reemplaza'] },
  { k: 'figura', n: $t('Imagen'), d: $t('una cosa dicha con otra'), ks: ['imagen', 'simbolo', 'cercana', 'evoca'] },
  { k: 'dialogo', n: $t('Lo que una dice de la otra'), d: $t('cómo se comentan entre sí'), ks: ['aclara', 'amplia', 'sintetiza', 'ajusta', 'contesta', 'prueba', 'contradice'] },
];
export const REL_PRINCIPALES = ['causa', 'condicion', 'antes', 'parte', 'semejanza', 'oposicion', 'transforma'];

/** Parámetros de una palabra con valores fijos. De arriba hacia abajo van de alto a bajo, con lo neutro en el medio: abajo, siempre, lo más bajo; sin marcar no es lo mismo que neutro. */
export const POR_PALABRA = {
  valencia: { campo: 'val', v: [['+', $t('Positiva')], ['0', $t('Neutra')], ['-', $t('Negativa')]] },
  emocion: { campo: 'emo', v: EMOCIONES },
  /** Dos preguntas sueltas: cómo está, y con el grado, cuánto tira a dejar de estar así (0: inercia). */
  inercia: { campo: 'ine', v: [['m', $t('Movimiento')], ['r', $t('Reposo')]] },
  /** El papel de cada parte frente a las otras. Un adjunto prepara, si va antes, o queda resonando, si va después. */
  nucleo: { campo: 'nuc', v: [['n', $t('Núcleo')], ['c', $t('Complemento')], ['a', $t('Adjunto antes')], ['d', $t('Adjunto después')], ['p', $t('Puente')]] },
  densidad: { campo: 'den', v: [['a', $t('Abstracta')], ['s', $t('Cargada')], ['c', $t('Concreta')]] },
  sorpresa: { campo: 'sor', v: [['i', $t('Inesperada')], ['a', $t('Abierta')], ['e', $t('Esperada')]] },
  necesidad: { campo: 'nec', v: [['n', $t('Necesaria')], ['f', $t('Favorece')], ['p', $t('Prescindible')]] },
  foricidad: { campo: 'fori', v: [['ad', $t('Anticipa')], ['0', $t('Neutra')], ['at', $t('Retoma')], ['ex', $t('Fuera del texto')]] },
  relieve: { campo: 'pla', v: [['p', $t('Figura')], ['m', $t('Plano medio')], ['f', $t('Fondo')]] },
  dinamica: { campo: 'din', v: [['din', $t('Narra')], ['0', $t('Neutra')], ['est', $t('Describe')]] },
  modalidad: { campo: 'mod', v: [['sabe', $t('Saber')], ['cree', $t('Creer')], ['quiere', $t('Querer')], ['puede', $t('Poder')], ['debe', $t('Deber')]] },
  subtexto: { campo: 'sub', v: [['c', $t('Callado')], ['s', $t('Sugerido')], ['d', $t('Dicho')]] },
  figuracion: { campo: 'fig', v: [['f', $t('Figurada')], ['d', $t('Doble')], ['l', $t('Literal')]] },
  escala: { campo: 'esc', v: [['M', $t('Grande')], ['0', $t('Neutra')], ['m', $t('Mínima')]] },
  ambito: { campo: 'amb', v: [['ext', $t('Afuera')], ['0', $t('Neutra')], ['int', $t('Adentro')]] },
  recursos: { campo: 'rec', v: [['met', $t('Metáfora')], ['com', $t('Comparación')], ['mtn', $t('Metonimia')], ['per', $t('Personificación')], ['sin', $t('Sinestesia')], ['ant', $t('Antítesis')], ['hip', $t('Hipérbole')], ['eli', $t('Elipsis')]] },
  desvio: { campo: 'des', v: [['s', $t('Singular')], ['d', $t('Desvío')], ['n', $t('Norma')]] },
  indeterminacion: { campo: 'ind', v: [['e', $t('Enigma')], ['a', $t('Ambigua')], ['v', $t('Vaga')], ['p', $t('Precisa')]] },
  // la gramática trae cada valor con su familia: se eligen en menús que se despliegan (gramatica.js)
  ...Object.fromEntries(Object.entries(GRAMATICA).map(([p, fs]) => [p, { campo: CAMPO[p], fams: fs, v: fs.flatMap((f) => f.xs.map((x) => [x.k, x.n, f.n])) }])),
  sentidos: { campo: 'sen', v: [['vista', $t('Vista')], ['oido', $t('Oído')], ['tacto', $t('Tacto')], ['olfato', $t('Olfato')], ['gusto', $t('Gusto')], ['mov', $t('Movimiento')]] },
};
/** Parámetros de un verso entero. */
export const RITMOS = [['detenido', $t('Detenido')], ['lento', $t('Lento')], ['par', $t('A la par')], ['rapido', $t('Acelerado')]];
/** Para qué está el verso: las motivaciones del Sisnálisis, y dos frecuentes en la lírica (mostrar, narrar). */
export const INTENCIONES = [['mostrar', $t('Mostrar una imagen')], ['narrar', $t('Narrar')], ['credibilidad', $t('Fundamentar credibilidad')], ['problema', $t('Establecer problema')], ['situacion', $t('Indicar situación')], ['solucion', $t('Proponer solución')], ['afecto', $t('Descargar afecto')], ['postulado', $t('Enseñar postulado')], ['invocar', $t('Invocar participante')], ['respuesta', $t('Obtener respuesta')]];
export const LECTOR = [['incertidumbre', $t('Incertidumbre')], ['curiosidad', $t('Curiosidad')], ['desconfianza', $t('Desconfianza')], ['inquietud', $t('Inquietud')], ['reconocimiento', $t('Reconocimiento')], ['conmocion', $t('Conmoción')], ['alivio', $t('Alivio')]];
/** Papeles de Greimas. Una palabra puede tener uno distinto en cada microrrelato. */
export const ROLES = [['destinador', $t('Destinador')], ['destinatario', $t('Destinatario')], ['sujeto', $t('Sujeto')], ['objeto', $t('Objeto')], ['ayudante', $t('Ayudante')], ['oponente', $t('Oponente')]];
/** Qué es un personaje: cualquier cosa que se reconozca como la misma cada vez que aparece y sostenga acciones. */
export const CLASES_PER = [['persona', $t('Persona')], ['voz', $t('Voz')], ['animal', $t('Animal')], ['cosa', $t('Cosa')], ['naturaleza', $t('Naturaleza')], ['idea', $t('Idea')]];
/** En un microrrelato, una parte (una palabra o el plano de una más larga) cumple uno o varios actantes, en el orden de ROLES. Vacío, si ninguno. */
export const rolesDe = (m, k) => m?.roles[k] || [];
export function alternarRol(m, k, r) {
  const era = rolesDe(m, k), van = era.includes(r) ? era.filter((x) => x !== r) : ROLES.map((x) => x[0]).filter((x) => x === r || era.includes(x));
  if (van.length) m.roles[k] = van; else delete m.roles[k]; if (!van.includes(r) && m.gra?.[k]) delete m.gra[k][r]; if (!van.length && m.gra) delete m.gra[k];
}
export const VOCES = [['yo', $t('yo')], ['vos', $t('vos, tú')], ['el', $t('él, ella')], ['nos', $t('nosotros')], ['ellos', $t('ellos, ustedes')], ['imp', $t('impersonal')]];

/** Para qué se abre un poema (modos.js). Primero, los que todavía pueden cambiar; al final, el que ya está terminado. */
export const MODOS = ['revisar', 'comentar', 'orientar', 'leer'];

/** Un documento guardado con una versión anterior recibe los campos que le faltan. */
export function completar(d) {
  d.lengua ||= detectar((d.lineas || []).filter((l) => !l.corte).map((l) => l.va[l.act].map((w) => (w.pre || '') + w.t).join(' ')).join('\n')) || LENGUA; // la del poema, no la de la pantalla
  for (const k of ['union', 'tonica', 'iso', 'busco', 'oigo', 'val', 'den', 'sen', 'sor', 'nec', 'fori', 'foria', 'imp', 'pla', 'sub', 'fig', 'mod', 'din', 'esc', 'amb', 'rec', 'des', 'ind', 'esp', 'emo', 'ine', 'nuc', 'per', ...Object.values(CAMPO)]) d[k] ||= {};
  if (!MODOS.includes(d.modo)) d.modo = 'revisar'; d.autor ||= '';
  const entero = (m) => ({ p: {}, t: {}, e: {}, s: {}, u: [], f: [], h: [], r: [], ...m }); d.lec = entero(d.lec); d.lecs = (d.lecs || []).map((x) => ({ ...x, m: entero(x.m) })); // el mapa de lectura que se dibuja, y los otros
  d.lazos ||= []; // flechas de composición (c: 'fun') y de lo que anticipa o retoma (c: 'fori'); antes, una sola por palabra, en foria
  for (const [a, b] of Object.entries(d.foria)) if (['ad', 'at'].includes(d.fori[a])) { d.lazos.push({ id: `f${a}`, c: 'fori', a, b, ...(d.esp[a] ? { esp: d.esp[a] } : {}) }); delete d.foria[a]; delete d.esp[a]; }
  for (const q of d.lazos) if (q.c === 'pre' && q.como) { q.g ??= { igual: 0, varia: 2, desarrolla: 5, transforma: 8 }[q.como]; delete q.como; } // antes, con nombres
  d.planos ||= []; // lo marcado en partes más largas que una palabra, cada escala por su lado
  d.isos ||= []; d.pers ||= []; d.gra ||= {}; for (const s of d.isos) { s.g ??= [0, 2, 5, 8][s.fuerza ?? 2]; delete s.fuerza; } d.rel ||= []; d.funs ||= []; d.opes ||= []; d.inf ||= []; d.micro ||= []; for (const m of d.micro) for (const [k, r] of Object.entries(m.roles ||= {})) if (typeof r === 'string') { m.roles[k] = [r]; if (typeof m.gra?.[k] === 'number') m.gra[k] = { [r]: m.gra[k] }; } // antes, uno solo por palabra
  d.figs ||= []; d.notas ||= []; d.cad ||= {}; d.efe ||= {};
  busDe(d); mostrar(d, null); // lo que se busca, aparte de lo que se oye
  return d;
}

/** Capas que puede reunir el perfil, y qué parte del dibujo ocupa cada una. */
export const PERFIL = [
  ['signo', $t('Ánimo'), $t('lado del eje')], ['distancia', $t('Intensidad'), $t('distancia al cero')], ['trama', $t('Concreto o abstracto'), $t('sombreado o rayado')], ['tam', $t('Relevancia'), $t('tamaño del punto')],
  ['causa', $t('Causa y efecto'), $t('arcos por arriba')], ['fori', $t('Anticipo y retoma'), $t('flechas por abajo')], ['plano', $t('Figura y fondo'), $t('nitidez del punto')], ['punto', $t('Sorpresa'), $t('corona del punto')],
  ['sub', $t('Subtexto'), $t('borde del punto')], ['inf', $t('Implícito'), $t('raíces y brotes en el eje')], ['color', $t('Campos de sentido'), $t('color del punto')], ['otras', $t('Otras relaciones'), $t('arcos cortados')], ['busco', $t('Lo que busco'), $t('línea cortada')],
];
/** Parámetros que pueden ser eje del plano: [clave, nombre, extremo bajo, extremo alto]. */
export const EJES = [
  ['intensidad', $t('Intensidad'), $t('tenue'), $t('intenso')], ['relevancia', $t('Relevancia'), $t('poco relevante'), $t('muy relevante')], ['valencia', $t('Ánimo'), $t('negativo'), $t('positivo')], ['densidad', $t('Concreto o abstracto'), $t('concreto'), $t('abstracto')],
  ['sorpresa', $t('Sorpresa'), $t('esperado'), $t('inesperado')], ['necesidad', $t('Necesidad'), $t('prescindible'), $t('necesario')], ['desvio', $t('Desvío'), $t('norma'), $t('singular')], ['relieve', $t('Figura y fondo'), $t('fondo'), $t('figura')], ['subtexto', $t('Subtexto'), $t('dicho'), $t('callado')], ['lugar', $t('Lugar en el poema'), $t('comienzo'), $t('final')],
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

/**
 * Lo que sigue abierto en el verso n: cada flecha que ya salió y todavía no llegó. des: [{ de, a }], el último verso de la partida y el primero de la llegada.
 * Es lo que se puede contar; con cuánta fuerza tira cada una (intensificar, atenuar) lo dice quien lee.
 */
export const abiertas = (des, n) => des.filter((q) => q.de <= n && n < q.a);
