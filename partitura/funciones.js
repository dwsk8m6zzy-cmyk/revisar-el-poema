// Qué función cumple cada parte del poema: seis familias y, dentro de cada una, funciones de a pares.
// Las dos de un par se piden una a la otra: lo que se prepara se completa, lo que se expande se concentra. Módulo puro.
import { $t } from './idioma.js';

/** [clave, nombre, qué hace, ejemplo] */
export const FAMILIAS = [
  { k: 'recorrido', n: $t('Recorrido'), d: $t('en qué punto del camino está'), pares: [
    [['abre', $t('Abre'), $t('plantea el mundo del poema'), $t('Llegué cuando ya habían guardado las sillas.')], ['cierra', $t('Cierra'), $t('resuelve, o deja abierto a propósito'), $t('Desde entonces, la luz queda prendida.')]],
    [['avanza', $t('Avanza'), $t('agrega algo que lleva más lejos'), $t('Después caminé hasta el muelle.')], ['demora', $t('Demora'), $t('se queda en un punto antes de seguir'), $t('Miré el agua. Miré otra vez el agua.')]],
    [['gira', $t('Gira'), $t('cambia el rumbo'), $t('Pero la carta no era para mí.')], ['vuelve', $t('Vuelve'), $t('regresa a algo del comienzo'), $t('Otra vez las sillas, guardadas.')]],
    [['culmina', $t('Culmina'), $t('llega al punto más alto'), $t('Y dije su nombre en voz alta.')], ['prolonga', $t('Prolonga'), $t('deja resonar lo que ya ocurrió'), $t('El nombre siguió un rato en la cocina.')]],
  ] },
  { k: 'espera', n: $t('Espera y respuesta'), d: $t('qué pide y qué entrega'), pares: [
    [['prepara', $t('Prepara'), $t('pone lo que hará falta más adelante'), $t('Dejó la puerta sin llave.')], ['completa', $t('Completa'), $t('trae lo que faltaba'), $t('Por esa puerta entró el invierno.')]],
    [['anuncia', $t('Anuncia'), $t('dice que algo va a pasar'), $t('Mañana voy a hablarle.')], ['cumple', $t('Cumple'), $t('hace que pase'), $t('Le hablé, y era de mañana.')]],
    [['pregunta', $t('Pregunta'), $t('abre una duda'), $t('¿Quién riega las plantas?')], ['responde', $t('Responde'), $t('la contesta, a su manera'), $t('Las plantas beben de noche.')]],
    [['oculta', $t('Oculta'), $t('guarda un dato, y se nota'), $t('De lo otro no digo nada.')], ['revela', $t('Revela'), $t('muestra lo que estaba guardado'), $t('Lo otro era una cuna.')]],
    [['posterga', $t('Posterga'), $t('aplaza lo que se espera'), $t('Antes, dejame contarte del perro.')], ['desvia', $t('Desvía'), $t('entrega otra cosa que la esperada'), $t('Abrí la caja: había otra caja.')]],
  ] },
  { k: 'desarrollo', n: $t('Desarrollo'), d: $t('qué hace con la idea'), pares: [
    [['presenta', $t('Presenta'), $t('pone algo por primera vez'), $t('Mi abuelo tenía un reloj.')], ['desarrolla', $t('Desarrolla'), $t('lo sigue y lo despliega'), $t('Lo abría los domingos, lo limpiaba, lo cerraba.')]],
    [['detalla', $t('Detalla'), $t('baja a lo particular'), $t('La aguja chica tenía una muesca.')], ['generaliza', $t('Generaliza'), $t('sube a lo que vale para todos'), $t('Todo reloj es una espera.')]],
    [['ejemplifica', $t('Ejemplifica'), $t('muestra un caso'), $t('Así, el martes: sopa, radio, silencio.')], ['resume', $t('Resume'), $t('lo dice en pocas palabras'), $t('En fin, una vida.')]],
    [['repite', $t('Repite'), $t('vuelve igual'), $t('Los domingos. Los domingos.')], ['varia', $t('Varía'), $t('vuelve cambiado'), $t('Los domingos sin él.')]],
    [['explica', $t('Explica'), $t('da la razón'), $t('Porque nadie más sabía darle cuerda.')], ['corrige', $t('Corrige'), $t('retira o ajusta lo dicho'), $t('No era oro: era la luz.')]],
  ] },
  { k: 'enlace', n: $t('Enlace'), d: $t('cómo se pone al lado de lo demás'), pares: [
    [['une', $t('Une'), $t('junta dos partes'), $t('Entre tu casa y la mía, el mismo perro.')], ['separa', $t('Separa'), $t('marca un límite'), $t('De ese lado, el ruido. De este, nosotros.')]],
    [['puente', $t('Hace de puente'), $t('lleva de una parte a otra'), $t('Y de la cocina, al patio.')], ['interrumpe', $t('Interrumpe'), $t('corta lo que venía'), $t('Yo decía que el mar… Sonó el teléfono.')]],
    [['contrasta', $t('Contrasta'), $t('pone enfrente lo opuesto'), $t('Afuera, la fiesta. Adentro, un vaso.')], ['refleja', $t('Refleja'), $t('copia la forma de otra parte, como un espejo'), $t('El mar en la ventana, la ventana en el mar.')]],
    [['encuadra', $t('Encuadra'), $t('da el marco para leer lo demás'), $t('Esto pasó el año de la sequía.')], ['intercala', $t('Intercala'), $t('abre un paréntesis'), $t('(nadie me lo había pedido)')]],
  ] },
  { k: 'peso', n: $t('Peso'), d: $t('qué lugar ocupa en la mirada'), pares: [
    [['enfoca', $t('Enfoca'), $t('lleva la mirada a un punto'), $t('Un solo botón, rojo.')], ['sostiene', $t('Sostiene'), $t('hace de fondo para que otra cosa se vea'), $t('La mesa, el mantel, lo de siempre.')]],
    [['ancla', $t('Ancla'), $t('da un cuerpo, un lugar, una cosa'), $t('La taza quemaba.')], ['eleva', $t('Eleva'), $t('lleva de la cosa a la idea'), $t('También lo no dicho quemaba.')]],
    [['satura', $t('Satura'), $t('carga una parte hasta que no cabe más'), $t('Flores en la mesa, en la cama, en los zapatos.')], ['despoja', $t('Despoja'), $t('quita hasta dejar lo justo'), $t('Una mesa.')]],
    [['equilibra', $t('Equilibra'), $t('compensa lo que pesaba de un lado'), $t('Había, también, naranjas.')], ['respira', $t('Da aire'), $t('ofrece un descanso'), $t('Un rato, nada.')]],
  ] },
  { k: 'energia', n: $t('Energía'), d: $t('cómo mueve la fuerza del poema'), pares: [
    [['expande', $t('Expande'), $t('abre hacia más espacio'), $t('El patio, el barrio, el río, la noche entera.')], ['concentra', $t('Concentra'), $t('reúne todo en un punto'), $t('Todo eso cabía en un dedal.')]],
    [['acumula', $t('Acumula'), $t('suma sobre lo mismo'), $t('Platos, vasos, sillas, cartas.')], ['descarga', $t('Descarga'), $t('suelta lo que se juntó'), $t('Y lloré por una cuchara.')]],
    [['intensifica', $t('Intensifica'), $t('sube la fuerza'), $t('Más cerca, más hondo, más mío.')], ['atenua', $t('Atenúa'), $t('baja la fuerza'), $t('Después, apenas un rumor.')]],
    [['acelera', $t('Acelera'), $t('apura el paso'), $t('Bajé crucé corrí llegué.')], ['frena', $t('Frena'), $t('lo vuelve lento'), $t('Despacio. Una mano. Después, la otra.')]],
    [['impulsa', $t('Impulsa'), $t('empuja hacia lo que sigue'), $t('Vamos, dijo, y')], ['suspende', $t('Suspende'), $t('deja la fuerza en el aire'), $t('Abrió la boca. El tren pasaba.')]],
    [['irrumpe', $t('Irrumpe'), $t('entra de golpe'), $t('¡Nieve!')], ['apaga', $t('Se apaga'), $t('se va yendo de a poco'), $t('Menos luz, menos calle, menos.')]],
    [['irradia', $t('Irradia'), $t('tiñe lo que está alrededor'), $t('Y la cocina entera fue azul.')], ['absorbe', $t('Absorbe'), $t('atrae todo hacia sí'), $t('Nadie miraba otra cosa que esa puerta.')]],
    [['oscila', $t('Oscila'), $t('va y viene entre dos estados'), $t('Me quedo, me voy, me quedo.')], ['estabiliza', $t('Estabiliza'), $t('fija un estado'), $t('Me quedé.')]],
  ] },
];
const TODAS = FAMILIAS.flatMap((f) => f.pares.flatMap((par) => par.map((x, i) => ({ k: x[0], n: x[1], d: x[2], ej: x[3], fam: f.k, par: par[1 - i]?.[0] || null }))));
export const FUNCION = Object.fromEntries(TODAS.map((x) => [x.k, x]));
export const FUNCIONES = TODAS.map((x) => [x.k, x.n]);
/** Los pares que se pueden unir con una flecha: lo que hace la parte de donde sale y lo que hace la parte adonde llega. */
export const PAR_PRINCIPALES = ['prepara', 'anuncia', 'pregunta', 'presenta', 'acumula', 'expande', 'gira', 'repite'];
/** Las que alcanzan para empezar. */
export const PRINCIPALES = ['abre', 'prepara', 'avanza', 'acumula', 'contrasta', 'gira', 'culmina', 'completa', 'cierra'];
