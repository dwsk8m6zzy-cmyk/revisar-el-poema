// Qué función cumple cada parte del poema. Veinte operaciones esenciales, en cinco preguntas de cuatro respuestas; las demás son matices:
// «responde» y «revela» son maneras de resolver. Cada una tiene además su par, para unir dos partes con una flecha. Módulo puro.
import { $t } from './idioma.js';

/** Cada función: [clave, nombre, qué hace, ejemplo]. La esencial lleva además su equivalente en una fuga y en la retórica, y sus matices. */
export const FAMILIAS = [
  { k: 'camino', n: $t('Camino'), d: $t('en qué punto está'), xs: [
    { x: ['abre', $t('Abre'), $t('plantea el mundo del poema'), $t('Llegué cuando ya habían guardado las sillas.')], m: $t('el tema entra solo; en retórica, el exordio'), mat: [
      ['encuadra', $t('Encuadra'), $t('da el marco para leer lo demás'), $t('Esto pasó el año de la sequía.')],
      ['irrumpe', $t('Irrumpe'), $t('entra de golpe'), $t('¡Nieve!')],
    ] },
    { x: ['puente', $t('Transita'), $t('lleva de una parte a otra'), $t('Y de la cocina, al patio.')], m: $t('el episodio, que lleva de una entrada a la otra; en retórica, la transición'), mat: [
      ['avanza', $t('Avanza'), $t('agrega algo que lleva más lejos'), $t('Después caminé hasta el muelle.')],
      ['gira', $t('Gira'), $t('cambia el rumbo'), $t('Pero la carta no era para mí.')],
      ['une', $t('Une'), $t('junta dos partes'), $t('Entre tu casa y la mía, el mismo perro.')],
      ['intercala', $t('Intercala'), $t('abre un paréntesis'), $t('(nadie me lo había pedido)')],
    ] },
    { x: ['culmina', $t('Culmina'), $t('llega al punto más alto'), $t('Y dije su nombre en voz alta.')], m: $t('todas las voces juntas; en retórica, el clímax'), mat: [
      ['eleva', $t('Eleva'), $t('lleva de la cosa a la idea'), $t('También lo no dicho quemaba.')],
      ['satura', $t('Satura'), $t('carga una parte hasta que no cabe más'), $t('Flores en la mesa, en la cama, en los zapatos.')],
    ] },
    { x: ['cierra', $t('Cierra'), $t('termina, resuelto o abierto a propósito'), $t('Desde entonces, la luz queda prendida.')], m: $t('la coda; en retórica, la peroración'), mat: [
      ['prolonga', $t('Prolonga'), $t('deja resonar lo que ya ocurrió'), $t('El nombre siguió un rato en la cocina.')],
      ['apaga', $t('Se apaga'), $t('se va yendo de a poco'), $t('Menos luz, menos calle, menos.')],
    ] },
  ] },
  { k: 'idea', n: $t('Idea'), d: $t('qué hace con lo que ya hay'), xs: [
    { x: ['presenta', $t('Establece'), $t('pone algo por primera vez y lo deja firme'), $t('Mi abuelo tenía un reloj.')], m: $t('el sujeto, que se oye por primera vez; en retórica, la proposición'), mat: [
      ['enfoca', $t('Enfoca'), $t('lleva la mirada a un punto'), $t('Un solo botón, rojo.')],
      ['ancla', $t('Ancla'), $t('da un cuerpo, un lugar, una cosa'), $t('La taza quemaba.')],
    ] },
    { x: ['conserva', $t('Conserva'), $t('mantiene la idea o la energía que ya había'), $t('Y la mesa siguió puesta.')], m: $t('la respuesta: el mismo tema en otra voz; en retórica, la anáfora'), mat: [
      ['repite', $t('Repite'), $t('vuelve igual'), $t('Los domingos. Los domingos.')],
      ['sostiene', $t('Sostiene'), $t('hace de fondo para que otra cosa se vea'), $t('La mesa, el mantel, lo de siempre.')],
      ['estabiliza', $t('Estabiliza'), $t('fija un estado'), $t('Me quedé.')],
      ['equilibra', $t('Equilibra'), $t('compensa lo que pesaba de un lado'), $t('Había, también, naranjas.')],
    ] },
    { x: ['transforma', $t('Transforma'), $t('es lo mismo, pero ya cambió'), $t('La mesa era ahora un barco.')], m: $t('la inversión del tema; en retórica, la paráfrasis'), mat: [
      ['desarrolla', $t('Desarrolla'), $t('lo sigue y lo despliega'), $t('Lo abría los domingos, lo limpiaba, lo cerraba.')],
      ['varia', $t('Varía'), $t('vuelve cambiado'), $t('Los domingos sin él.')],
      ['explica', $t('Explica'), $t('da la razón'), $t('Porque nadie más sabía darle cuerda.')],
      ['ejemplifica', $t('Ejemplifica'), $t('muestra un caso'), $t('Así, el martes: sopa, radio, silencio.')],
      ['generaliza', $t('Generaliza'), $t('sube a lo que vale para todos'), $t('Todo reloj es una espera.')],
      ['corrige', $t('Corrige'), $t('retira o ajusta lo dicho'), $t('No era oro: era la luz.')],
    ] },
    { x: ['contrasta', $t('Contrasta'), $t('pone enfrente lo opuesto'), $t('Afuera, la fiesta. Adentro, un vaso.')], m: $t('el contrasujeto; en retórica, la antítesis'), mat: [
      ['separa', $t('Separa'), $t('marca un límite'), $t('De ese lado, el ruido. De este, nosotros.')],
      ['interrumpe', $t('Interrumpe'), $t('corta lo que venía'), $t('Yo decía que el mar… Sonó el teléfono.')],
      ['oscila', $t('Oscila'), $t('va y viene entre dos estados'), $t('Me quedo, me voy, me quedo.')],
      ['desvia', $t('Desvía'), $t('entrega otra cosa que la esperada'), $t('Abrí la caja: había otra caja.')],
    ] },
  ] },
  { k: 'tension', n: $t('Tensión'), d: $t('qué hace con la espera'), xs: [
    { x: ['prepara', $t('Prepara'), $t('crea la espera de algo que vendrá'), $t('Dejó la puerta sin llave.')], m: $t('el acorde que pide volver a casa; en retórica, la prótasis'), mat: [
      ['pregunta', $t('Pregunta'), $t('abre una duda'), $t('¿Quién riega las plantas?')],
      ['oculta', $t('Oculta'), $t('guarda un dato, y se nota'), $t('De lo otro no digo nada.')],
    ] },
    { x: ['intensifica', $t('Intensifica'), $t('sube la fuerza'), $t('Más cerca, más hondo, más mío.')], m: $t('el estrecho: las voces entran cada vez más juntas; en retórica, la gradación'), mat: [
      ['acumula', $t('Acumula'), $t('suma sobre lo mismo'), $t('Platos, vasos, sillas, cartas.')],
      ['acelera', $t('Acelera'), $t('apura el paso'), $t('Bajé crucé corrí llegué.')],
      ['impulsa', $t('Impulsa'), $t('empuja hacia lo que sigue'), $t('Vamos, dijo, y')],
    ] },
    { x: ['suspende', $t('Suspende'), $t('mantiene la tensión quieta, sin soltarla'), $t('Abrió la boca. El tren pasaba.')], m: $t('el pedal: una nota quieta mientras el resto se mueve; en retórica, la reticencia'), mat: [
      ['demora', $t('Demora'), $t('se queda en un punto antes de seguir'), $t('Miré el agua. Miré otra vez el agua.')],
      ['posterga', $t('Posterga'), $t('aplaza lo que se espera'), $t('Antes, dejame contarte del perro.')],
      ['frena', $t('Frena'), $t('lo vuelve lento'), $t('Despacio. Una mano. Después, la otra.')],
    ] },
    { x: ['completa', $t('Completa'), $t('trae lo que faltaba, y la tensión descansa'), $t('Por esa puerta entró el invierno.')], m: $t('la cadencia; en retórica, la apódosis'), mat: [
      ['responde', $t('Responde'), $t('la contesta, a su manera'), $t('Las plantas beben de noche.')],
      ['cumple', $t('Cumple'), $t('hace que pase'), $t('Le hablé, y era de mañana.')],
      ['revela', $t('Revela'), $t('muestra lo que estaba guardado'), $t('Lo otro era una cuna.')],
      ['descarga', $t('Descarga'), $t('suelta lo que se juntó'), $t('Y lloré por una cuchara.')],
      ['atenua', $t('Atenúa'), $t('baja la fuerza'), $t('Después, apenas un rumor.')],
      ['respira', $t('Da aire'), $t('ofrece un descanso'), $t('Un rato, nada.')],
    ] },
  ] },
  { k: 'alcance', n: $t('Alcance'), d: $t('hasta dónde llega'), xs: [
    { x: ['concentra', $t('Concentra'), $t('reúne todo en un punto'), $t('Todo eso cabía en un dedal.')], m: $t('la disminución: el tema en la mitad del tiempo; en retórica, la sentencia'), mat: [
      ['resume', $t('Resume'), $t('lo dice en pocas palabras'), $t('En fin, una vida.')],
      ['absorbe', $t('Absorbe'), $t('atrae todo hacia sí'), $t('Nadie miraba otra cosa que esa puerta.')],
      ['despoja', $t('Despoja'), $t('quita hasta dejar lo justo'), $t('Una mesa.')],
    ] },
    { x: ['expande', $t('Expande'), $t('abre hacia más espacio'), $t('El patio, el barrio, el río, la noche entera.')], m: $t('la aumentación: el tema con notas más largas; en retórica, la amplificación'), mat: [
      ['detalla', $t('Detalla'), $t('baja a lo particular'), $t('La aguja chica tenía una muesca.')],
      ['irradia', $t('Irradia'), $t('tiñe lo que está alrededor'), $t('Y la cocina entera fue azul.')],
    ] },
    { x: ['retorna', $t('Retorna'), $t('trae de nuevo algo anterior, con lo que pasó en el medio'), $t('El vaso, otra vez, temblando.')], m: $t('la vuelta del tema al tono del comienzo; en retórica, la epanadiplosis'), mat: [
      ['vuelve', $t('Vuelve'), $t('regresa a algo del comienzo'), $t('Otra vez las sillas, guardadas.')],
      ['refleja', $t('Refleja'), $t('copia la forma de otra parte, como un espejo'), $t('El mar en la ventana, la ventana en el mar.')],
    ] },
    { x: ['anticipa', $t('Anticipa'), $t('deja ver algo de lo que todavía no llegó'), $t('Esa tarde el vaso tembló solo.')], m: $t('la nota que suena antes que su acorde; en retórica, la prolepsis'), mat: [
      ['anuncia', $t('Anuncia'), $t('dice que algo va a pasar'), $t('Mañana voy a hablarle.')],
    ] },
  ] },
  // las cuatro operaciones de la retórica clásica: agregar, quitar, poner una cosa por otra y cambiar el orden
  { k: 'cantidad', n: $t('Cantidad'), d: $t('qué pone y qué saca'), xs: [
    { x: ['suma', $t('Suma'), $t('agrega una cosa sin sacar ninguna'), $t('Y ahora, además, llueve.')], m: $t('entra otra voz; en retórica, la adición'), mat: [
      ['acopla', $t('Acopla'), $t('hace que dos cosas se muevan juntas'), $t('Cada vez que pasa el tren, tiemblan las tazas.')],
      ['superpone', $t('Superpone'), $t('pone una cosa sobre otra, y se oyen las dos'), $t('Ella rezaba; abajo, la radio daba el partido.')],
      ['duplica', $t('Duplica'), $t('pone dos veces lo que era uno'), $t('En el espejo, otra mesa servida.')],
    ] },
    { x: ['quita', $t('Resta'), $t('saca algo que estaba, y lo demás se oye más'), $t('La misma casa, sin la radio.')], m: $t('una voz calla y las otras siguen; en retórica, la detracción'), mat: [
      ['silencia', $t('Silencia'), $t('hace callar lo que venía sonando'), $t('Y de pronto dejó de oírse el río.')],
      ['aisla', $t('Aísla'), $t('deja una cosa sola'), $t('Queda un guante en el banco.')],
      ['omite', $t('Omite'), $t('deja un hueco donde tendría que haber algo'), $t('Éramos cinco. Puso cuatro platos.')],
    ] },
    { x: ['sustituye', $t('Sustituye'), $t('pone una cosa en el lugar de otra'), $t('Donde estaba la cama, un piano.')], m: $t('otro instrumento toma el tema; en retórica, la inmutación'), mat: [
      ['repone', $t('Repone'), $t('devuelve lo que faltaba'), $t('Volvió la luz, y con la luz, la mesa.')],
    ] },
    { x: ['permuta', $t('Reordena'), $t('cambia el orden de lo que hay'), $t('Se iba. Había venido a quedarse.')], m: $t('las voces entran en otro orden; en retórica, la transmutación'), mat: [
      ['desacopla', $t('Desacopla'), $t('separa lo que iba junto'), $t('El reloj siguió. Nosotros, no.')],
      ['fragmenta', $t('Fragmenta'), $t('muestra en pedazos lo que era entero'), $t('Una manga. Un zapato. El ala del sombrero.')],
      ['recompone', $t('Recompone'), $t('junta otra vez los pedazos'), $t('Cosió la foto por donde estaba partida.')],
    ] },
  ] },
];
/** Las dos de un par se piden una a la otra: lo que se prepara se completa, lo que se expande se concentra. */
export const PARES = [
  ['abre', 'cierra'], ['avanza', 'demora'], ['gira', 'vuelve'], ['culmina', 'prolonga'],
  ['prepara', 'completa'], ['anuncia', 'cumple'], ['pregunta', 'responde'], ['oculta', 'revela'],
  ['posterga', 'desvia'], ['presenta', 'desarrolla'], ['detalla', 'generaliza'], ['ejemplifica', 'resume'],
  ['repite', 'varia'], ['explica', 'corrige'], ['une', 'separa'], ['puente', 'interrumpe'],
  ['contrasta', 'refleja'], ['encuadra', 'intercala'], ['enfoca', 'sostiene'], ['ancla', 'eleva'],
  ['satura', 'despoja'], ['equilibra', 'respira'], ['expande', 'concentra'], ['acumula', 'descarga'],
  ['intensifica', 'atenua'], ['acelera', 'frena'], ['impulsa', 'suspende'], ['irrumpe', 'apaga'],
  ['irradia', 'absorbe'], ['oscila', 'estabiliza'], ['conserva', 'transforma'], ['anticipa', 'retorna'],
  ['suma', 'quita'], ['acopla', 'desacopla'], ['superpone', 'aisla'], ['duplica', 'omite'], ['silencia', 'repone'], ['fragmenta', 'recompone'], ['sustituye', 'permuta'],
];
const PAR = Object.fromEntries(PARES.flatMap(([a, b]) => [[a, b], [b, a]]));
const TODAS = FAMILIAS.flatMap((f) => f.xs.flatMap((e) => [e.x, ...e.mat].map((x, i) => ({ k: x[0], n: x[1], d: x[2], ej: x[3], fam: f.k, es: e.x[0], par: PAR[x[0]] || null, ...(i ? {} : { m: e.m, mat: e.mat.map((y) => y[0]) }) }))));
export const FUNCION = Object.fromEntries(TODAS.map((x) => [x.k, x]));
export const FUNCIONES = TODAS.map((x) => [x.k, x.n]);
/** Las que alcanzan para casi todo. */
export const ESENCIALES = TODAS.filter((x) => x.mat).map((x) => x.k);
/** Los pares que se ofrecen primero al unir dos partes con una flecha. */
export const PAR_PRINCIPALES = ['prepara', 'presenta', 'conserva', 'anticipa', 'expande', 'intensifica', 'suma', 'abre', 'culmina'];
/** Todas las funciones de un verso entero: la suya y las que responden las otras preguntas. */
export const funcionesVerso = (l, d) => [l.fun, ...(d.funs || []).filter((q) => q.u?.v?.length === 1 && q.u.v[0] === l.id).map((q) => q.f)].filter(Boolean);
