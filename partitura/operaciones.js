// Operaciones: todo lo que se le puede hacer a un material. Módulo puro (sin DOM).
// El orden es el de la «Matriz de pensamiento compositivo»: nueve familias, agrupadas por la pregunta que responden. Aparte,
// Proceso es el trabajo con el borrador y no se marca en el poema (ver TALLER). Cinco pares no se pueden definir con los otros; todo lo demás se escribe con ellos.
// Función dice para qué está un verso en el poema; una operación, qué hizo quien escribió para producirlo. Sirve de los dos lados:
// para componer (elegir una y probarla) y para analizar (reconocerla y marcarla).
import { $t } from './idioma.js';

/** Qué clase de cosa es: una acción, la forma que queda, la capacidad de algo o un modo de andar que se sostiene. */
export const CLASES_OPE = { a: $t('Es una acción: cambia algo.'), f: $t('Es una forma: lo que queda hecho después de varias acciones.'), c: $t('Es una capacidad: dice cómo se comporta algo cuando lo tocan.'), m: $t('Es un modo de andar: se sostiene un rato y se reconoce al repetirse.') };

/** Los cinco pares de base: [clave, letra, nombre, familia]. Ninguno se define con los otros. */
export const BASE = [
  ['activar', 'A', $t('activar'), 'pre'], ['desactivar', 'a', $t('desactivar'), 'pre'], ['conservar', 'M', $t('mantener'), 'ide'], ['cambiar', 'C', $t('cambiar'), 'ide'],
  ['vincular', 'V', $t('vincular'), 'rel'], ['desvincular', 'v', $t('desvincular'), 'rel'], ['unir', 'U', $t('unir'), 'rel'], ['separar', 'S', $t('separar'), 'rel'],
  ['condicionar', 'K', $t('condicionar'), 'con'], ['liberar', 'L', $t('liberar'), 'con'],
].map(([k, s, n, fam]) => ({ k, s, n, fam }));
/** Condicionar lleva siempre un grado: de «con ella, ocurre» a «con ella, no ocurre». [clave, letra, nombre, qué pasa] */
export const GRADOS = [
  ['exigir', 'E', $t('exigir'), $t('ocurre')], ['favorecer', 'F', $t('favorecer'), $t('es más fácil')], ['entreabrir', 'H', $t('habilitar'), $t('puede ocurrir')], ['restringir', 'R', $t('restringir'), $t('es más difícil')], ['impedir', 'I', $t('impedir'), $t('no ocurre')],
].map(([k, s, n, d]) => ({ k, s, n, d, fam: 'con' }));
/**
 * Con qué se escribe cada operación: los pares de base, los grados y «pautar», que es mantener una condición. «>» es luego; «|», a la vez.
 * Así, demorar es F>M>A: favorecer, luego mantener, luego activar.
 */
const POR_LETRA = Object.fromEntries([...BASE, ...GRADOS, { k: 'pautar', s: 'P', n: $t('pautar'), fam: 'con' }].map((b) => [b.s, b]));
/** De qué está hecha: [{ une: '' | '>' | '|', k, n }] */
export const hechaDe = (de) => [...de.matchAll(/([>|]?)(\w)/g)].map(([, une, s]) => ({ une, ...POR_LETRA[s] }));

/** [clave, nombre, qué se pregunta, en teoría, grupos: [nombre, operaciones]] · operación: [clave, nombre, qué se hace, antes, después, con qué se escribe, clase, carril donde se ve, contraria, funciones que le corresponden, en teoría] */
const TABLA = [
  ['pre', $t('Presencia'), $t('¿está o no está?'), $t('presencia'), [
    [$t('Que esté'), [
      ['activar', $t('Activar'), $t('que algo empiece a estar'), $t('La pieza estaba a oscuras.'), $t('Encendió un fósforo.'), 'A', 'a', 'estructura', 'desactivar', [], $t('actualización')],
      ['nombrar', $t('Nombrar'), $t('poner una cosa por primera vez'), $t('Había cosas en la mesa.'), $t('En la mesa, un tenedor.'), 'A', 'a', 'estructura', 'omitir', ['presenta'], $t('inscripción, presencia')],
      ['irrumpir', $t('Irrumpir'), $t('entrar de golpe'), $t('Al rato empezó a nevar.'), $t('¡Nieve!'), 'A|v', 'a', 'energia', 'preparar', ['irrumpe'], ''],
      ['surgir', $t('Hacer surgir'), $t('que algo salga solo de lo que ya había'), $t('Se puso a cantar.'), $t('De tanto callar, le salió una canción.'), 'H>A', 'a', 'relaciones', 'apagar', [], $t('emergencia, autoorganización')],
      ['encarnar', $t('Dar cuerpo'), $t('pasar una idea a una cosa'), $t('Tenía mucha nostalgia.'), $t('Llevaba en la cartera el boleto de ida.'), 'C>A', 'a', 'densidad', 'elevar', ['ancla'], $t('presencia')],
      ['reavivar', $t('Reavivar'), $t('que ande de nuevo lo que estaba apagado'), $t('Se acordó de esa cara.'), $t('Sopló la ceniza, y ahí estaba la cara.'), 'a>A', 'a', 'energia', 'apagar', [], $t('reactivación')],
    ]],
    [$t('Que no esté'), [
      ['desactivar', $t('Desactivar'), $t('que algo deje de estar'), $t('La radio seguía prendida.'), $t('Apagó la radio. Se oyó la lluvia.'), 'a', 'a', 'cuanto', 'activar', [], $t('virtualización')],
      ['silenciar', $t('Silenciar'), $t('hacer callar lo que venía sonando'), $t('El río hacía ruido.'), $t('Y de pronto dejó de oírse el río.'), 'a', 'a', 'sonido', 'resonar', ['silencia'], ''],
      ['omitir', $t('Omitir'), $t('dejar un hueco donde tendría que haber algo'), $t('Éramos cinco y faltaba uno.'), $t('Éramos cinco. Puso cuatro platos.'), 'H>a', 'a', 'implicito', 'nombrar', ['omite'], $t('ausencia')],
      ['apagar', $t('Apagar de a poco'), $t('que algo se vaya yendo'), $t('Se hizo de noche.'), $t('Menos luz, menos calle, menos.'), 'C>a', 'a', 'energia', 'intensificar', ['apaga'], $t('disipación, extinción')],
      ['despojar', $t('Despojar'), $t('quitar hasta dejar lo justo'), $t('Una mesa grande de madera, con un mantel bordado.'), $t('Una mesa.'), 'a>M', 'a', 'cuanto', 'acumular', ['despoja'], ''],
      ['elegir', $t('Elegir una'), $t('de todo lo que hay, quedarse con una cosa'), $t('Guardamos todo en cajas.'), $t('De la mudanza, salvó una cuchara.'), 'a|M', 'a', 'relevancia', 'multiplicar', [], $t('selectividad')],
    ]],
    [$t('Que esté sin estar del todo'), [
      ['latir', $t('Dejar latente'), $t('que algo esté, pero todavía no pase'), $t('En primavera creció el trigo.'), $t('Debajo de la nieve, el trigo.'), 'H>a', 'c', 'subtexto', 'revelar', [], $t('potencialidad, latencia')],
      ['titilar', $t('Aparecer y desaparecer'), $t('que algo esté y no esté, por momentos'), $t('La luz del taller andaba mal.'), $t('La luz del taller: sí, no, sí.'), 'A>a>A', 'm', 'vacio', 'conservar', [], $t('intermitencia')],
      ['suponer', $t('Dar por hecho'), $t('tratar algo como si ya se supiera'), $t('Una vez me prestaste un paraguas.'), $t('Todavía tengo tu paraguas.'), 'a|M', 'a', 'implicito', 'nombrar', [], $t('preexistencia, presuposición')],
    ]],
  ]],
  ['ide', $t('Identidad'), $t('¿sigue igual o cambia?'), $t('identidad'), [
    [$t('Que siga igual'), [
      ['conservar', $t('Mantener'), $t('que algo siga como estaba'), $t('Se fueron todos.'), $t('Se fueron todos. La mesa siguió puesta.'), 'M', 'a', 'estructura', 'cambiar', ['conserva'], $t('conservación, persistencia')],
      ['repetir', $t('Repetir'), $t('decir lo mismo otra vez'), $t('Los domingos eran largos.'), $t('Los domingos. Los domingos.'), 'M|P', 'a', 'repeticion', 'variar', ['repite'], $t('repetición')],
      ['ritmar', $t('Volver cada tanto'), $t('que algo aparezca a intervalos'), $t('Comíamos pescado y sonaba la campana.'), $t('El jueves, el pescado. El jueves, la campana.'), 'M|P', 'm', 'repeticion', 'quebrar', [], $t('periodicidad, tiempo cíclico')],
      ['aquietar', $t('Aquietar'), $t('dejar algo quieto'), $t('Daba vueltas por la pieza.'), $t('Me quedé.'), 'M', 'a', 'inercia', 'desestabilizar', ['estabiliza'], $t('estabilización')],
      ['neutralizar', $t('Neutralizar'), $t('que algo siga, sin llamar la atención'), $t('Todos los días, ¡el tren de las seis!'), $t('El tren de las seis. La sopa. La cama.'), 'M', 'a', 'energia', 'intensificar', [], $t('neutración')],
      ['rehacer', $t('Rehacerse'), $t('doblarse y volver a la forma propia'), $t('El pasto estaba aplastado.'), $t('El pasto, después de la fiesta, otra vez de pie.'), 'C>M', 'c', 'inercia', 'gastar', [], $t('resiliencia, recuperación, regeneración')],
    ]],
    [$t('De menos a más cambio'), [
      ['cambiar', $t('Cambiar'), $t('que algo deje de ser igual'), $t('La puerta era verde.'), $t('La puerta era verde. La pintamos de azul.'), 'C', 'a', 'presenta', 'conservar', [], $t('diferenciación')],
      ['variar', $t('Variar'), $t('repetir con una diferencia'), $t('Los domingos, él. Los domingos, él.'), $t('Los domingos, él. Los domingos, sin él.'), 'M|C', 'a', 'repeticion', 'repetir', ['varia'], $t('variación')],
      ['transfigurar', $t('Mostrar con otra luz'), $t('que la cosa sea la misma y se la vea distinta'), $t('La lámpara de la pieza estaba prendida.'), $t('Con la fiebre, la lámpara era una santa.'), 'M|C', 'a', 'figuracion', '', [], $t('transfiguración')],
      ['transformar', $t('Transformar'), $t('que lo mismo vuelva ya cambiado'), $t('El saco de mi padre me quedaba grande.'), $t('El saco de mi padre ya me queda justo.'), 'C', 'a', 'presenta', 'conservar', ['transforma'], $t('transformación')],
      ['invertir', $t('Dar vuelta'), $t('cambiar quién le hace qué a quién'), $t('El viejo paseaba al perro.'), $t('El perro paseaba al viejo.'), 'C', 'a', 'actantes', '', [], $t('inversión')],
      ['extranar', $t('Extrañar'), $t('mostrar lo de siempre como si fuera la primera vez'), $t('Se miró la mano.'), $t('La mano: cinco animales dormidos.'), 'C|v', 'a', 'desvio', 'acostumbrar', [], $t('extrañamiento, deshabituación')],
      ['convertir', $t('Convertir'), $t('que deje de ser lo que era'), $t('La sábana se movía con el viento.'), $t('La sábana tomó viento y fue una vela.'), 'C', 'a', 'recursos', 'conservar', [], $t('metamorfosis')],
      ['renovar', $t('Renovar'), $t('traer algo que hasta acá no era posible'), $t('Otra vez el mismo patio.'), $t('El mismo patio y, en el medio, el mar.'), 'C|H>A', 'a', 'sorpresa', 'repetir', [], $t('innovación')],
    ]],
    [$t('Más o menos de lo mismo'), [
      ['intensificar', $t('Aumentar'), $t('subir la fuerza'), $t('Estaba cerca.'), $t('Más cerca, más hondo, más mío.'), 'C', 'a', 'energia', 'atenuar', ['intensifica'], $t('intensificación')],
      ['atenuar', $t('Disminuir'), $t('bajar la fuerza'), $t('Gritaban en la pieza de al lado.'), $t('En la pieza de al lado, apenas un rumor.'), 'C', 'a', 'energia', 'intensificar', ['atenua'], $t('atenuación')],
      ['sumar', $t('Sumar'), $t('agregar una cosa sin sacar ninguna'), $t('Se cortó la luz.'), $t('Se cortó la luz y ahora, además, llueve.'), 'C', 'a', 'cuanto', 'quitar', ['suma'], $t('adición')],
      ['quitar', $t('Restar'), $t('sacar algo, para que lo demás se oiga'), $t('La casa estaba igual.'), $t('La misma casa, sin la radio.'), 'C', 'a', 'cuanto', 'sumar', ['quita'], $t('sustracción, adición negativa')],
      ['multiplicar', $t('Multiplicar'), $t('hacer muchos de uno'), $t('Vi un gorrión.'), $t('Un gorrión, seis, el árbol entero.'), 'C', 'a', 'cuanto', 'elegir', ['duplica'], $t('multiplicación')],
      ['acumular', $t('Acumular'), $t('sumar varias veces sobre lo mismo'), $t('La casa estaba desordenada.'), $t('Platos, vasos, sillas, cartas.'), 'C>M', 'f', 'cuanto', 'despojar', ['acumula'], $t('acumulación')],
      ['densificar', $t('Densificar'), $t('que pasen más cosas a la vez'), $t('Mi tía cosía.'), $t('Mi tía cosía, la radio cantaba, hervía el agua.'), 'C', 'a', 'cuanto', 'aligerar', [], $t('densificación')],
      ['aligerar', $t('Aligerar'), $t('que pasen menos cosas a la vez'), $t('La radio, la olla, los chicos, el perro.'), $t('El perro. La siesta.'), 'C', 'a', 'cuanto', 'densificar', [], $t('rarefacción')],
    ]],
    [$t('La firmeza'), [
      ['desestabilizar', $t('Desestabilizar'), $t('sacarle a algo su apoyo'), $t('El vaso estaba en la mesa.'), $t('El vaso, en el borde de la mesa.'), 'C', 'a', 'inercia', 'aquietar', [], $t('desestabilización')],
      ['oscilar', $t('Ir y venir'), $t('pasar de un estado a otro, y volver'), $t('No sabía si irme.'), $t('Me quedo, me voy, me quedo.'), 'C>C', 'm', 'dinamica', 'aquietar', ['oscila'], $t('oscilación, alternancia')],
      ['quebrar', $t('Romper la costumbre'), $t('que lo regular falle una vez'), $t('Lunes sopa, martes sopa, miércoles sopa.'), $t('Lunes sopa, martes sopa, miércoles nadie.'), 'P>C', 'a', 'sorpresa', 'ritmar', [], $t('irregularidad')],
      ['desviar', $t('Desviar'), $t('dar otra cosa que la esperada'), $t('Abrí la caja: había un anillo.'), $t('Abrí la caja: había otra caja.'), 'C|P', 'a', 'sorpresa', 'cumplir', ['desvia'], ''],
      ['polarizar', $t('Llevar a los extremos'), $t('sacar lo que había en el medio'), $t('Había un poco de sol.'), $t('O todo el sol, o la persiana baja.'), 'C', 'f', 'valencia', 'equilibrar', [], $t('polarización')],
      ['modular', $t('Cambiar de tono'), $t('pasar a otro tono sin cambiar de tema'), $t('Se fue, dije. Se fue, dije.'), $t('Se fue, dije. Se fue, canté.'), 'M|C', 'a', 'valencia', 'conservar', [], $t('modulación')],
      ['sustituir', $t('Sustituir'), $t('poner una cosa en el lugar de otra'), $t('Sacaron la cama.'), $t('Donde estaba la cama, un piano.'), 'C', 'a', 'estructura', 'reponer', ['sustituye'], $t('sustitución')],
    ]],
    [$t('El tiempo'), [
      ['acelerar', $t('Acelerar'), $t('apurar el paso'), $t('Bajé, después crucé la calle y al final llegué.'), $t('Bajé crucé llegué.'), 'C', 'a', 'dinamica', 'frenar', ['acelera'], $t('aceleración')],
      ['frenar', $t('Frenar'), $t('hacerlo lento'), $t('Se puso los guantes.'), $t('Despacio. Una mano. Después, la otra.'), 'C', 'a', 'pausas', 'acelerar', ['frena'], $t('desaceleración')],
      ['dilatar', $t('Estirar el instante'), $t('que un momento dure'), $t('El vaso se cayó.'), $t('El vaso tardó un año en llegar al piso.'), 'M|C', 'a', 'historia', 'abreviar', [], $t('dilatación, expansión temporal')],
      ['comprimir', $t('Comprimir el tiempo'), $t('meter muchos años en pocas palabras'), $t('Vivió mucho tiempo en el pueblo, donde fue maestra.'), $t('Llegó, enseñó, se hizo vieja, cantaba.'), 'C|U', 'a', 'historia', 'dilatar', ['resume'], $t('compresión temporal')],
      ['abreviar', $t('Abreviar'), $t('que algo dure menos'), $t('Estuvimos toda la tarde en la vereda, hablando de nada.'), $t('Tarde. Vereda. Nada.'), 'C', 'a', 'metrica', 'dilatar', [], $t('abreviación: menos duración')],
    ]],
    [$t('El tamaño'), [
      ['expandir', $t('Expandir'), $t('abrir hacia más espacio'), $t('Se oía desde el patio.'), $t('El patio, el barrio, el río, la noche entera.'), 'C', 'a', 'ambito', 'concentrar', ['expande'], $t('expansión, extensión')],
      ['concentrar', $t('Concentrar'), $t('reunir todo en un punto'), $t('Guardaba muchos recuerdos.'), $t('Todo eso cabía en un dedal.'), 'C|U', 'a', 'escala', 'expandir', ['concentra'], $t('contracción, condensación')],
      ['agrandar', $t('Cambiar de tamaño'), $t('saltar de lo mínimo a lo inmenso, o al revés'), $t('El chico tenía tierra en las manos.'), $t('En la uña del chico, la cordillera.'), 'C', 'a', 'escala', '', [], $t('cambio de escala')],
      ['detallar', $t('Bajar al detalle'), $t('ir de lo general a una cosa mínima'), $t('El reloj estaba gastado.'), $t('La aguja chica tenía una muesca.'), 'C', 'a', 'escala', 'elevar', ['detalla', 'ejemplifica'], ''],
      ['elevar', $t('Pasar a lo de todos'), $t('ir de un caso a lo que vale para cualquiera'), $t('Espero al lado del reloj.'), $t('Todo reloj es una espera.'), 'C', 'a', 'densidad', 'detallar', ['generaliza', 'eleva'], $t('generalización')],
      ['ahondar', $t('Ahondar'), $t('ir más adentro de lo mismo'), $t('Le tenía miedo a la noche.'), $t('No era miedo a la noche: era miedo a que la noche contestara.'), 'M>C', 'a', 'subtexto', '', ['corrige'], $t('profundización')],
      ['desplegar', $t('Desplegar'), $t('mostrar por partes lo que estaba dicho de una vez'), $t('Cuidaba el reloj.'), $t('Lo abría los domingos, lo limpiaba, lo cerraba.'), 'C|S', 'a', 'cuanto', 'replegar', ['desarrolla'], $t('despliegue')],
    ]],
  ]],
  ['rel', $t('Relación'), $t('¿qué tiene que ver con qué?'), $t('relación'), [
    [$t('Que se relacionen'), [
      ['vincular', $t('Vincular'), $t('que dos cosas tengan que ver, y sigan siendo dos'), $t('Hay una silla. Hay un sombrero.'), $t('La silla espera al sombrero.'), 'V', 'a', 'relaciones', 'desvincular', [], $t('relación')],
      ['senalar', $t('Señalar'), $t('apuntar hacia adelante, hacia atrás o hacia afuera'), $t('La casa era de mi abuela.'), $t('Fue suya antes que nuestra: la casa.'), 'V', 'a', 'foricidad', null, [], $t('foricidad: anáfora, catáfora, exófora')],
      ['hilar', $t('Hilar'), $t('unir dos cosas que están lejos una de la otra'), $t('Al final, abrió la puerta.'), $t('Primer verso: una llave en el bolsillo. Último: la puerta.'), 'V', 'a', 'siembra', 'saltar', [], $t('hilación, vínculo a distancia')],
      ['causar', $t('Causar'), $t('que una cosa traiga otra'), $t('Se cortó la luz. Hablamos.'), $t('Se cortó la luz y empezamos a hablar.'), 'F>C', 'a', 'relaciones', 'impedir', ['explica'], $t('inducción')],
      ['resonar', $t('Hacer eco'), $t('que una cosa haga sonar a otra que está lejos'), $t('Cerró el cajón.'), $t('Cerró el cajón, y en otro año golpeó una puerta.'), 'V', 'f', 'isos', 'aislar', [], $t('resonancia, eco')],
      ['acercar', $t('Acercar lo lejano'), $t('juntar dos cosas que estaban lejos'), $t('De noche se ven los barcos.'), $t('De noche, los barcos y las camas se parecen.'), 'V', 'a', 'recursos', 'rechazar', ['une'], $t('atracción')],
      ['corresponder', $t('Hacer que sea de ida y vuelta'), $t('que lo que va, vuelva'), $t('Yo riego la planta.'), $t('Yo riego la planta, y la planta me hace abrir la ventana.'), 'K|K', 'f', 'relaciones', 'depender', [], $t('reciprocidad')],
      ['encadenar', $t('Encadenar'), $t('que cada cosa salga de la anterior, sin corte'), $t('Había agua, una hoja y un grillo.'), $t('El agua llevó la hoja, la hoja al grillo, el grillo a la noche.'), 'V>V', 'f', 'fluidez', 'saltar', [], $t('continuidad, sucesión')],
    ]],
    [$t('Que se suelten'), [
      ['desvincular', $t('Desvincular'), $t('que una cosa deje de tener que ver con otra'), $t('Ella cantaba y él la seguía.'), $t('Ella cantaba. Él miraba el río.'), 'v', 'a', 'relaciones', 'vincular', [], $t('independencia')],
      ['contrastar', $t('Contrastar'), $t('poner enfrente lo opuesto'), $t('Había una fiesta.'), $t('Afuera, la fiesta. Adentro, un vaso.'), 'V|C', 'f', 'relaciones', 'acercar', ['contrasta'], $t('contraste')],
      ['distinguir', $t('Distinguir'), $t('encontrar la diferencia entre dos parecidos'), $t('Todo estaba en silencio.'), $t('No era silencio: era gente callada.'), 'V|C', 'a', 'relaciones', 'fundir', [], $t('diferenciación')],
      ['aislar', $t('Aislar'), $t('dejar una cosa sola'), $t('Había guantes, bufandas y un banco.'), $t('Queda un guante en el banco.'), 'v', 'a', 'cuanto', 'superponer', ['aisla'], ''],
      ['interferir', $t('Interferir'), $t('que una cosa se meta en otra y la altere'), $t('Quise rezar y no pude.'), $t('Quise rezar y me salió la tabla del siete.'), 'V>C', 'a', 'cruces', 'acoplar', [], $t('interferencia')],
    ]],
    [$t('Que sean una sola cosa'), [
      ['unir', $t('Unir'), $t('hacer una sola cosa de varias'), $t('Era el patio y era el verano.'), $t('El patio, todo verano.'), 'U', 'a', 'figuracion', 'separar', [], $t('unificación')],
      ['componer', $t('Hacer una sola cosa'), $t('juntar partes hasta que sean algo nuevo'), $t('Había un espantapájaros.'), $t('Un palo, dos trapos, un sombrero: alguien en el maizal.'), 'U', 'a', 'relaciones', 'fragmentar', [], $t('composición, integración')],
      ['fundir', $t('Fundir'), $t('que dos cosas pasen a ser una'), $t('Se oían el mar y el motor.'), $t('Ya no sé cuál era el mar y cuál el motor.'), 'U', 'a', 'indeterminacion', 'dividir', [], $t('fusión')],
      ['converger', $t('Integrar'), $t('que lo que venía por separado llegue junto al mismo punto'), $t('Siempre pensaba en la cocina.'), $t('Por la puerta, por la ventana, por el sueño: siempre la cocina.'), 'A>U', 'f', 'hilo', 'divergir', [], $t('integración, convergencia')],
      ['recomponer', $t('Recomponer'), $t('juntar otra vez los pedazos, quizás de otro modo'), $t('La foto estaba rota.'), $t('Cosió la foto por donde estaba rota.'), 'S>U', 'a', 'estructura', 'fragmentar', ['recompone'], $t('reorganización, reconfiguración')],
      ['anidar', $t('Anidar'), $t('poner una cosa dentro de otra'), $t('Tenía una foto de mi padre.'), $t('En la foto, mi padre mira una foto.'), 'V|U', 'f', 'relaciones', 'desplegar', [], $t('anidamiento, incrustación')],
      ['envolver', $t('Envolver'), $t('rodear una cosa con otra'), $t('Había una vela en la casa.'), $t('La noche alrededor de la casa, la casa alrededor de la vela.'), 'V|U', 'f', 'ambito', 'despojar', ['encuadra'], $t('envolvimiento')],
    ]],
    [$t('Que se partan'), [
      ['separar', $t('Separar'), $t('partir lo que era uno'), $t('Mi casa.'), $t('Mi casa: la puerta, la escalera, el frío.'), 'S', 'a', 'cuanto', 'unir', [], $t('fragmentación')],
      ['fragmentar', $t('Fragmentar'), $t('mostrar en pedazos lo que era entero'), $t('Un hombre subía la escalera.'), $t('Una manga. Un zapato. El ala del sombrero.'), 'S', 'a', 'cuanto', 'recomponer', ['fragmenta'], $t('descomposición')],
      ['dividir', $t('Dividir'), $t('que una cosa pase a ser dos'), $t('Desde ese día cambié.'), $t('Desde ese día hubo dos con mi nombre.'), 'S', 'a', 'personajes', 'fundir', [], $t('escisión')],
      ['ramificar', $t('Ramificar'), $t('que de una cosa salgan varias'), $t('Llegó una carta.'), $t('De la carta salió un viaje; del viaje, otra lengua.'), 'S|V', 'f', 'relaciones', 'converger', [], $t('ramificación, multifinalidad')],
      ['divergir', $t('Separar los caminos'), $t('que lo que iba junto tome rumbos distintos'), $t('Nos distanciamos.'), $t('Llegamos juntos hasta el puente. Vos, al mar; yo, a la estación.'), 'U>S', 'f', 'relaciones', 'converger', [], $t('divergencia')],
      ['delimitar', $t('Poner un límite'), $t('decir hasta dónde llega algo'), $t('Vivíamos al lado de la avenida.'), $t('De ese lado, el ruido. De este, nosotros.'), 'S', 'a', 'ambito', 'disolver', ['separa'], $t('delimitación')],
      ['disolver', $t('Disolver'), $t('borrar los bordes de algo'), $t('Había niebla en el puente.'), $t('Con la niebla, el puente fue una opinión.'), 'U|v', 'a', 'indeterminacion', 'delimitar', [], $t('disolución')],
    ]],
    [$t('Quién depende de quién'), [
      ['jerarquizar', $t('Ordenar por importancia'), $t('decir qué va primero y qué, después'), $t('Necesitábamos pan y saber la verdad.'), $t('Primero el pan. Después, si quedaba, la verdad.'), 'M|K', 'f', 'relevancia', '', [], $t('jerarquización')],
      ['mandar', $t('Hacer que una mande'), $t('que una cosa ordene a las demás'), $t('Comíamos a las ocho.'), $t('En esa casa decidía el reloj.'), 'K', 'f', 'relaciones', 'depender', [], $t('dominancia')],
      ['depender', $t('Hacer que dependa'), $t('que una cosa viva de lo que haga otra'), $t('Comíamos pescado.'), $t('Comíamos cuando volvía el barco.'), 'V|K', 'f', 'relaciones', 'mandar', [], $t('subordinación')],
      ['arrastrar', $t('Arrastrar'), $t('que una cosa lleve a otra a su modo'), $t('El viento pasaba y ella hablaba bajo.'), $t('El viento pasaba, y ella hablaba como el viento.'), 'V>M', 'a', 'relaciones', 'desacoplar', [], $t('arrastre')],
      ['mirarse', $t('Hablar del propio poema'), $t('que el poema se mire a sí mismo'), $t('Me cuesta terminar.'), $t('Este verso llega tarde.'), 'V', 'f', 'actos', '', [], $t('autorreferencia')],
    ]],
  ]],
  ['con', $t('Condición'), $t('¿qué se vuelve posible, y cuánto?'), $t('condición'), [
    [$t('Ponerla o sacarla'), [
      ['condicionar', $t('Condicionar'), $t('que una cosa haga a otra más o menos posible'), $t('Te voy a escribir.'), $t('Si florece, te escribo.'), 'K', 'a', 'modalidad', 'liberar', [], $t('condición: posibilidad graduada')],
      ['liberar', $t('Liberar'), $t('sacar la condición que había'), $t('Ayer el río. Ayer tu abrigo. Ayer la sopa.'), $t('Ayer el río. Ayer tu abrigo. Hoy.'), 'L', 'a', 'repeticion', 'condicionar', [], $t('se retira la condición')],
    ]],
    [$t('De inevitable a imposible'), [
      ['exigir', $t('Exigir'), $t('que lo que sigue no pueda faltar'), $t('Contó los escalones.'), $t('Uno, dos, tres, cuatro,'), 'K', 'a', 'rima', 'impedir', [], $t('condición suficiente: con ella, ocurre')],
      ['favorecer', $t('Favorecer'), $t('que algo sea más probable, sin obligar'), $t('Título: Poema.'), $t('Título: Despedida.'), 'K', 'a', 'implicito', 'restringir', [], $t('condición favorecedora: inclina a favor')],
      ['entreabrir', $t('Habilitar'), $t('que algo se vuelva posible, sin inclinarlo'), $t('Cerró y se fue.'), $t('Se fue. Dejó la puerta arrimada.'), 'K', 'a', 'posible', 'impedir', [], $t('condición necesaria: sin ella no puede ocurrir; con ella, puede')],
      ['restringir', $t('Restringir'), $t('que algo se vuelva más difícil, sin impedirlo'), $t('No sabía por dónde salir.'), $t('Una sola puerta, y la llave del otro lado.'), 'K', 'a', 'posible', 'favorecer', [], $t('condición restrictiva: inclina en contra')],
      ['impedir', $t('Impedir'), $t('que algo no pueda pasar'), $t('No canté.'), $t('Iba a cantar. Entró el padre.'), 'K', 'a', 'actantes', 'exigir', [], $t('condición impeditiva: con ella, no ocurre')],
    ]],
    [$t('La regla'), [
      ['pautar', $t('Poner una regla'), $t('que lo que sigue tenga que cumplir algo'), $t('Hablaba de cualquier cosa.'), $t('Ayer el río. Ayer tu abrigo. Ayer la sopa.'), 'M|K', 'a', 'repeticion', 'liberar', [], $t('pauta, norma: una condición que se mantiene, y que quien lee reconoce como regla')],
      ['reglar', $t('Cambiar las reglas'), $t('que desde acá todo ande de otro modo'), $t('Después de la mudanza todo fue distinto.'), $t('Desde la mudanza, los relojes andan para atrás.'), 'L>P', 'a', 'transiciones', 'conservar', ['gira'], $t('cambio de régimen, cambio de marco')],
      ['fundar', $t('Fundar un mundo'), $t('dar las reglas con las que va a andar el poema'), $t('La casa quedaba en el campo.'), $t('En esa casa, el agua subía.'), 'H>P', 'a', 'ambito', 'disolver', ['abre'], $t('generación de campo, aparición de una dimensión')],
    ]],
    [$t('El paso'), [
      ['orientar', $t('Orientar'), $t('que de varias salidas, una pese más'), $t('Podía ir a cualquier parte.'), $t('Podía ir a cualquier parte. Tenía puestas las botas de agua.'), 'F|R', 'a', 'posible', 'indecidir', [], $t('orientación')],
      ['facilitar', $t('Sacar lo que estorba'), $t('que algo se vuelva más fácil'), $t('Pudimos entrar.'), $t('Alguien había corrido la piedra del portón.'), 'F', 'a', 'actantes', 'impedir', [], $t('facilitación')],
      ['umbral', $t('Llevar al borde'), $t('que falte apenas un poco'), $t('El vaso estaba lleno.'), $t('El vaso, lleno. Una gota más.'), 'F|M', 'f', 'tension', 'desbordar', [], $t('umbral')],
      ['filtrar', $t('Dejar pasar'), $t('que entre un poco de afuera'), $t('Era día de feria.'), $t('Por la persiana, la feria.'), 'F|R', 'c', 'ambito', 'clausurar', [], $t('permeabilidad, porosidad')],
      ['clausurar', $t('Cerrar el paso'), $t('que no se pueda entrar ni salir'), $t('Nunca entrábamos en esa pieza.'), $t('Esa pieza no figura en la casa.'), 'I', 'a', 'posible', 'entreabrir', [], $t('clausura, impermeabilidad')],
    ]],
    [$t('Lo que te permitís al escribir'), [
      ['reservar', $t('Reservar'), $t('guardar una palabra o un recurso para más adelante'), $t('Vi el mar. El mar era grande. El mar.'), $t('Vi algo grande, que respiraba. Último verso: el mar.'), 'I>H', 'a', 'relevancia', 'gastar', [], $t('condición que se pone quien escribe')],
      ['abstener', $t('No decir'), $t('decidir que algo no va a estar'), $t('Qué tristeza, qué tristeza.'), $t('Toda la página, sin la palabra «triste».'), 'I', 'a', 'subtexto', 'nombrar', [], $t('abstención')],
      ['autorizar', $t('Darte permiso'), $t('dejar entrar lo que habías dejado afuera'), $t('Solo decía cosas serias.'), $t('Solo decía cosas serias. Y una vez, un chiste.'), 'H', 'a', 'desvio', 'abstener', [], $t('autorización')],
    ]],
  ]],
  ['fue', $t('Fuerza'), $t('¿cuánto pide cada cosa, y para qué lado?'), $t('fuerza: la carga, que es cuánto pide algo ser atendido o continuado, y su dirección'), [
    [$t('Con lo propio'), [
      ['guardar', $t('Guardar'), $t('quedarse con lo propio, sin darlo'), $t('Dijo que me quería.'), $t('Me quería, y no lo dijo.'), 'M', 'a', 'subtexto', 'soltar', [], $t('lo propio, hacia el centro, sin darlo')],
      ['replegar', $t('Retraer'), $t('que lo propio se vuelva hacia adentro'), $t('La flor estaba cerrada.'), $t('La flor se cerró con la lluvia adentro.'), 'V', 'a', 'ambito', 'lanzar', [], $t('retracción: lo propio, hacia el centro')],
      ['soltar', $t('Soltar'), $t('dejar ir lo propio'), $t('Tenía el globo en la mano.'), $t('Abrió la mano. El globo; después, el cielo.'), 'L', 'a', 'energia', 'guardar', [], $t('liberación de lo propio')],
      ['lanzar', $t('Proyectar'), $t('empujar lo propio hacia afuera'), $t('Estaba enojada.'), $t('Su enojo llegó a la vereda antes que ella.'), 'L>A', 'a', 'ambito', 'replegar', [], $t('proyección de lo propio, hacia afuera')],
    ]],
    [$t('Con lo ajeno'), [
      ['apropiar', $t('Absorber'), $t('que lo de afuera pase a ser parte'), $t('Me acostumbré a la casa.'), $t('Al mes, la casa tenía mi olor.'), 'U', 'a', 'relaciones', 'expulsar', [], $t('absorción: lo ajeno se hace propio')],
      ['absorber', $t('Atraer'), $t('que una cosa se lleve la atención de las demás'), $t('La puerta estaba cerrada.'), $t('Nadie miraba otra cosa que esa puerta.'), 'V', 'a', 'relevancia', 'rechazar', ['absorbe'], $t('atracción: lo ajeno, hacia el centro')],
      ['expulsar', $t('Expulsar'), $t('sacar afuera lo que había entrado'), $t('La casa tenía humo.'), $t('La casa abrió las ventanas y echó el humo.'), 'S', 'a', 'ambito', 'apropiar', [], $t('lo ajeno, del centro hacia afuera')],
      ['rechazar', $t('Repeler'), $t('que algo no se deje acercar'), $t('El gato duerme en el comedor.'), $t('El gato no entra en esa pieza.'), 'I', 'a', 'relaciones', 'absorber', [], $t('repulsión: lo ajeno, hacia afuera')],
    ]],
    [$t('Lo que le pasa a lo que recibe la fuerza'), [
      ['resistir', $t('Resistir'), $t('no ceder a lo que empuja'), $t('Cambió todo el barrio.'), $t('Toda la cuadra cambió de dueño. El zapatero, no.'), 'M', 'c', 'inercia', 'amoldar', [], $t('resistencia')],
      ['amoldar', $t('Amoldarse'), $t('cambiar para poder entrar'), $t('Dormía incómodo en el sillón.'), $t('Aprendí a dormir del ancho del sillón.'), 'C', 'c', 'inercia', 'resistir', [], $t('acomodación, adaptación, plasticidad')],
      ['ceder', $t('Correrse'), $t('cambiar de lugar ante lo que empuja'), $t('Llegaron los parientes.'), $t('Llegaron los parientes, y yo, al sillón.'), 'C', 'c', 'ambito', 'resistir', [], $t('cambio de posición ante una carga')],
      ['partirse', $t('Partirse'), $t('no aguantar la fuerza, y dividirse'), $t('La frase decía que todo iba a estar bien.'), $t('La frase decía que todo. Que todo iba. Que.'), 'S', 'c', 'sintaxis', 'resistir', [], $t('separación por carga')],
    ]],
    [$t('Hacia dónde va'), [
      ['impulsar', $t('Impulsar'), $t('empujar hacia lo que sigue'), $t('Vamos, dijo.'), $t('Vamos, dijo, y'), 'F', 'a', 'sintaxis', 'suspender', ['impulsa'], ''],
      ['conducir', $t('Llevar por un cauce'), $t('ir de una parte a otra paso por paso'), $t('El agua llegaba al limonero.'), $t('Del caño a la acequia, de la acequia al limonero.'), 'V>M', 'a', 'transiciones', 'saltar', ['puente', 'avanza'], $t('conducción, canalización')],
      ['circular', $t('Hacer circular'), $t('que algo dé la vuelta y vuelva'), $t('Tomábamos mate y nos reíamos.'), $t('El mate, la risa, el mate.'), 'V>V', 'm', 'repeticion', 'contener', [], $t('circulación, recirculación')],
      ['alimentar', $t('Hacer que crezca solo'), $t('que lo que algo hace vuelva y lo agrande'), $t('Callaba mucho.'), $t('Cuanto más callaba, más había para callar.'), 'V>F', 'm', 'energia', 'gastar', [], $t('retroalimentación')],
      ['contagiar', $t('Contagiar'), $t('que lo de uno pase al de al lado, y al siguiente'), $t('Todos tenían sueño.'), $t('Bostezó el perro, bostezó la casa, se durmió la calle.'), 'V>C', 'a', 'emocion', 'aislar', [], $t('contagio, propagación')],
      ['irradiar', $t('Irradiar'), $t('que una cosa tiña lo que la rodea'), $t('Había una hornalla prendida.'), $t('Una hornalla, y la cocina entera fue azul.'), 'V>C', 'a', 'valencia', 'absorber', ['irradia'], $t('irradiación, emisión')],
      ['dispersar', $t('Dispersar'), $t('repartir hasta que no haya centro'), $t('Se fue de casa.'), $t('Un zapato en el pasillo, la voz en el patio, él en ningún lado.'), 'S', 'a', 'ambito', 'concentrar', [], $t('dispersión, descentralización')],
      ['ocupar', $t('Ocupar'), $t('avanzar sobre el lugar de otra cosa'), $t('La hiedra creció.'), $t('La hiedra ya tiene la mitad del cuarto.'), 'C', 'a', 'ambito', 'vaciar', [], $t('colonización de un campo')],
    ]],
    [$t('Equilibrio'), [
      ['equilibrar', $t('Equilibrar'), $t('compensar lo que pesa de un lado'), $t('Fue un invierno difícil.'), $t('Fue un invierno difícil. Había, también, naranjas.'), 'M|V', 'f', 'valencia', 'cargar', ['equilibra'], $t('equilibrio')],
      ['cargar', $t('Desequilibrar'), $t('que una parte pese más que la otra'), $t('Nos repartimos los libros.'), $t('De tu lado, los libros. Del mío, la pared.'), 'C|V', 'f', 'relevancia', 'equilibrar', [], $t('desequilibrio, asimetría')],
      ['colaborar', $t('Hacer que se ayuden'), $t('que dos cosas empujen para el mismo lado'), $t('Cruzamos el río en la balsa.'), $t('El viento en la vela, la tía en el remo.'), 'V|F', 'f', 'actantes', 'competir', [], $t('cooperación')],
      ['competir', $t('Hacer que compitan'), $t('que dos cosas quieran el mismo lugar'), $t('Se oían la radio y el río.'), $t('La radio y el río, toda la noche, por la misma pieza.'), 'V|R', 'f', 'actantes', 'colaborar', [], $t('competencia')],
      ['repartir', $t('Repartir'), $t('que lo de uno sea de varios'), $t('Todos heredaron su risa.'), $t('Cada hermano se llevó un pedazo de la risa.'), 'S|V', 'a', 'personajes', 'absorber', [], $t('redistribución')],
    ]],
  ]],
  ['lug', $t('Lugar'), $t('¿dónde va, y con qué papel?'), $t('lugar: fase y función'), [
    [$t('Alargar'), [
      ['demorar', $t('Demorar'), $t('quedarse en un punto antes de seguir'), $t('Miró el agua y se metió.'), $t('Miró el agua. Miró otra vez el agua.'), 'F>M>A', 'a', 'tension', 'acelerar', ['demora'], $t('demora, retardo')],
      ['prolongar', $t('Dejar resonando'), $t('que lo que pasó siga sonando'), $t('Dijo su nombre.'), $t('Dijo su nombre. El nombre siguió un rato en la cocina.'), 'A>M', 'a', 'energia', 'interrumpir', ['prolonga'], $t('coda: lo que ocupa la posresolución')],
      ['puente', $t('Tender un puente'), $t('unir un final con lo que empieza'), $t('Terminó la siesta. En el río había botes.'), $t('Terminó la siesta; por la ventana, el río, y en el río, los botes.'), 'V>F', 'a', 'transiciones', 'corte', [], $t('enlace, adjunción')],
      ['plazo', $t('Poner un plazo'), $t('que se sepa hasta cuándo hay tiempo'), $t('Íbamos a despedirnos.'), $t('El micro salía a las seis. Eran menos diez.'), 'M|P', 'a', 'tension', null, [], $t('plazo: demora con un límite conocido')],
    ]],
    [$t('Maneras de demorar'), [
      ['interrumpir', $t('Interrumpir'), $t('cortar lo que venía'), $t('Yo estaba hablando del mar.'), $t('Yo decía que el mar… Sonó el teléfono.'), 'S', 'a', 'transiciones', 'prolongar', ['interrumpe'], $t('interrupción')],
      ['anteponer', $t('Anteponer'), $t('poner otra cosa antes de lo que importa'), $t('Me caso, dijo.'), $t('Acomodó los vasos, cerró la canilla. Me caso, dijo.'), 'M>A', 'a', 'tension', 'adelantar', [], $t('anteposición')],
      ['postergar', $t('Postergar'), $t('dejar para después lo que se espera'), $t('Te cuento qué dijo.'), $t('Antes de decirte qué dijo, dejame contarte del perro.'), 'H>M', 'a', 'tension', 'adelantar', ['posterga'], $t('postergación')],
      ['distanciar', $t('Distanciar'), $t('separar dos cosas que se piden'), $t('Preguntó quién era, y le contesté.'), $t('Preguntó quién era. Barrimos, comimos, se hizo de noche. Le contesté.'), 'S|M', 'a', 'respuesta', 'acercar', [], $t('distanciamiento')],
      ['intercalar', $t('Intercalar'), $t('abrir un paréntesis en lo que venía'), $t('Volví tarde, sin que nadie me lo pidiera.'), $t('Volví (nadie me lo había pedido) tarde.'), 'S>A', 'a', 'sintaxis', 'encadenar', ['intercala'], ''],
    ]],
    [$t('Entre una parte y otra'), [
      ['corte', $t('Cortar'), $t('terminar una parte y empezar otra, sin puente'), $t('Después de eso, al otro día, fuimos al mar.'), $t('No dijo nada más. (Un blanco.) El mar.'), 'S|v', 'a', 'transiciones', 'puente', [], $t('corte')],
      ['saltar', $t('Saltar'), $t('pasar a otra cosa sin puente'), $t('Llovía, y por eso pensé en mi hermana.'), $t('Llovía. Mi hermana tiene ocho años.'), 'v', 'a', 'fluidez', 'encadenar', [], $t('discontinuidad')],
      ['bisagra', $t('Hacer de bisagra'), $t('que un mismo verso cierre una parte y abra la otra'), $t('Terminó el verano. Empezó la escuela.'), $t('La última noche de calor dejé los zapatos nuevos junto a la cama.'), 'A|F', 'a', 'transiciones', 'corte', [], $t('articulación')],
      ['cerrar', $t('Cerrar'), $t('terminar, resuelto o abierto a propósito'), $t('Y así fue todo.'), $t('Desde entonces, la luz queda prendida.'), 'A>a', 'a', 'estructura', 'fundar', ['cierra'], $t('clausura')],
    ]],
    [$t('Antes o después'), [
      ['adelantar', $t('Adelantar'), $t('poner antes lo que va después'), $t('Cocinó, sirvió y esperó.'), $t('La sopa se enfriaba. La había servido para dos.'), 'A>A', 'a', 'historia', 'postergar', [], $t('adelantamiento')],
      ['desandar', $t('Desandar'), $t('que lo que pasó vaya hacia atrás'), $t('El vaso se rompió.'), $t('Los pedazos suben, se juntan, el vaso está en la mesa.'), 'C', 'a', 'historia', 'encadenar', [], $t('reversión')],
      ['bucle', $t('Cerrar en círculo'), $t('que el final lleve otra vez al principio'), $t('Y así termina el viaje.'), $t('Primer verso: Salí temprano. Último: Y mañana salgo temprano.'), 'V', 'f', 'foricidad', null, [], $t('bucle, composición en anillo')],
      ['recorrer', $t('Recorrer todo'), $t('prometer un conjunto y completarlo'), $t('Pasé por varios cuartos.'), $t('La cocina. El baño. La pieza. Falta el altillo.'), 'P>A', 'f', 'cuanto', 'omitir', [], $t('arquitectura por recorrido')],
    ]],
    [$t('En qué sitio'), [
      ['mover', $t('Cambiar de lugar'), $t('poner algo donde no se lo espera'), $t('La cama estaba en la pieza.'), $t('Puso la cama en el patio.'), 'C', 'a', 'ambito', '', [], $t('desplazamiento')],
      ['reordenar', $t('Reordenar'), $t('cambiar el lugar de lo que hay'), $t('Había venido a quedarse, y se iba.'), $t('Se iba. Había venido a quedarse.'), 'C', 'a', 'historia', '', ['permuta'], $t('permutación')],
      ['correr', $t('Correr a un costado'), $t('mirar justo al lado de lo importante'), $t('El casamiento fue hermoso.'), $t('Del casamiento recuerdo el perro de la vereda.'), 'C', 'a', 'relieve', 'enfocar', [], $t('periferización')],
      ['reponer', $t('Reponer'), $t('devolver lo que faltaba'), $t('Volvió la luz.'), $t('Volvió la luz, y con la luz, la mesa.'), 'A', 'a', 'estructura', 'sustituir', ['repone'], ''],
    ]],
  ]],
  ['cap', $t('Carriles'), $t('¿cómo van los carriles entre sí?'), $t('capa: texturas'), [
    [$t('Todos lo mismo'), [
      ['unisono', $t('Unísono'), $t('que varios carriles hagan lo mismo a la vez'), $t('Llovía, y yo estaba lo más bien.'), $t('Llovía, goteaba la canilla, lloraba yo.'), 'A|A', 'f', 'cruces', 'contrapunto', [], $t('unísono, refuerzo')],
      ['canon', $t('Canon'), $t('que una cosa repita a otra, un poco después'), $t('Las tres decían que no.'), $t('No, dijo mi madre. No, dijo mi hermana. No, dije yo.'), 'A|C|P', 'f', 'repeticion', 'unisono', [], $t('canon')],
      ['reflejar', $t('Poner en espejo'), $t('que una parte copie la forma de otra'), $t('El mar se veía por la ventana.'), $t('El mar en la ventana, la ventana en el mar.'), 'A|C', 'f', 'repeticion', 'contrastar', ['refleja'], $t('espejo, simetría')],
      ['heterofonia', $t('Casi lo mismo, a la vez'), $t('que lo mismo se diga de varias maneras al mismo tiempo'), $t('Mi padre se fue en marzo.'), $t('Mi padre se fue en marzo, dice ella. En mayo, dice mi hermano.'), 'A|C', 'f', 'enunciacion', 'unisono', [], $t('heterofonía')],
    ]],
    [$t('Cada uno lo suyo'), [
      ['contrapunto', $t('Contrapunto'), $t('que dos cosas sigan su camino y se respondan'), $t('Él leía y ella lo escuchaba.'), $t('Él leía el diario. Ella, en voz baja, contaba los días.'), 'A|V', 'f', 'cruces', 'unisono', [], $t('contrapunto')],
      ['dialogo', $t('Diálogo'), $t('que una parte llame y otra conteste'), $t('Ella lo llamó y él fue.'), $t('¿Estás? / Estoy.'), 'A>A|V', 'f', 'respuesta', null, [], $t('llamada y respuesta')],
      ['pedal', $t('Dejar una cosa fija'), $t('que algo siga igual mientras lo demás cambia'), $t('Pasaron los años en esa casa.'), $t('El reloj de la cocina. Nació Ana. El reloj de la cocina. Se fue Ana.'), 'M|C', 'f', 'repeticion', 'oscilar', [], $t('pedal, ostinato')],
      ['fondo', $t('Hacer de fondo'), $t('que algo quede atrás y sostenga lo demás'), $t('Sonó el teléfono.'), $t('La mesa, el mantel, lo de siempre. Sonó el teléfono.'), 'C|C', 'f', 'relieve', 'enfocar', ['sostiene'], $t('sostén externo')],
      ['convivir', $t('Poner a la vez'), $t('que dos cosas distintas pasen al mismo tiempo'), $t('Él dormía; después subió la marea.'), $t('Él duerme. El mar trabaja.'), 'A|A', 'f', 'historia', 'saltar', [], $t('simultaneidad, coexistencia')],
      ['superponer', $t('Superponer'), $t('poner una cosa sobre otra, y que se oigan las dos'), $t('Ella rezaba. Después puso la radio.'), $t('Ella rezaba; abajo, la radio daba el partido.'), 'A|A', 'f', 'cuanto', 'aislar', ['superpone'], $t('superposición, solapamiento')],
    ]],
    [$t('Juntarlos y soltarlos'), [
      ['acoplar', $t('Acoplar'), $t('que dos cosas se muevan juntas'), $t('Pasa el tren y hay ruido.'), $t('Cada vez que pasa el tren, tiemblan las tazas.'), 'U', 'a', 'relaciones', 'desacoplar', ['acopla'], $t('acoplamiento, homofonía')],
      ['desacoplar', $t('Desacoplar'), $t('separar lo que iba junto'), $t('El reloj se paró, y nosotros también.'), $t('El reloj siguió. Nosotros, no.'), 'S', 'a', 'relaciones', 'acoplar', ['desacopla'], $t('desacoplamiento')],
      ['acompasar', $t('Acompasar'), $t('poner dos cosas al mismo ritmo'), $t('Respirábamos en el tren.'), $t('Respirábamos con el tren.'), 'V|P', 'm', 'metrica', 'desfasar', [], $t('sincronización')],
      ['desfasar', $t('Poner a destiempo'), $t('que una cosa llegue fuera de hora'), $t('Se rió del chiste.'), $t('Se rió cuando ya nadie contaba el chiste.'), 'V|C', 'm', 'historia', 'acompasar', [], $t('desincronización, desfase')],
      ['escalonar', $t('Entrar de a una'), $t('que las cosas se sumen una por una'), $t('Todos cantaban.'), $t('Cantó mi abuela. Cantaron mi abuela y mi tía. Cantó la mesa.'), 'A>A>A', 'f', 'cuanto', 'silenciar', [], $t('entrada escalonada')],
      ['estratificar', $t('Poner en capas'), $t('dejar ver varios niveles, uno debajo de otro'), $t('La pared estaba recién pintada.'), $t('Pintura blanca; debajo, verde; debajo, el nombre de un chico.'), 'A|A', 'f', 'relieve', '', [], $t('estratificación')],
    ]],
    [$t('De uno a otro'), [
      ['trasladar', $t('Llevar a otro carril'), $t('que lo que pasaba en un carril pase en otro'), $t('Tenía miedo, dijo.'), $t('Dijo que no. Que. Que no tenía.'), 'A>a>A', 'a', 'cruces', null, [], $t('transposición')],
      ['contraponer', $t('Contraponer'), $t('que un carril diga una cosa y otro, la contraria'), $t('Dijo que no y se fue.'), $t('Dijo que no, y se quedó.'), 'A|C', 'a', 'valencia', 'unisono', [], $t('contraposición')],
      ['traducir', $t('Pasar a otro sentido'), $t('que algo de un sentido se perciba con otro'), $t('Hacía mucho frío.'), $t('El frío sonaba a lata.'), 'V|C', 'a', 'sentidos', '', [], $t('transducción')],
      ['trasponer', $t('Decirlo con otra cosa'), $t('llevar lo mismo a otro mundo'), $t('Ella repasaba sus recuerdos.'), $t('Lo que el río hace con las piedras, ella con los días.'), 'A>a>A', 'a', 'recursos', '', [], $t('transposición')],
      ['prestar', $t('Prestar una cualidad'), $t('que una cosa tenga lo que era de otra'), $t('La abuela tenía la voz áspera.'), $t('La abuela tenía mimbre en la voz.'), 'V', 'a', 'recursos', '', [], $t('transferencia')],
      ['refractar', $t('Hacer pasar por otro'), $t('que algo se vea a través de alguien'), $t('El río era ancho.'), $t('Contado por mi tío, el río era más ancho.'), 'V|C', 'a', 'enunciacion', '', [], $t('refracción')],
      ['espejar', $t('Repetir en chico'), $t('que una parte tenga la forma del todo'), $t('La hoja era hermosa.'), $t('La hoja: un árbol en la palma de la mano.'), 'M|C', 'f', 'recursos', '', [], $t('recursividad, estructura fractal')],
    ]],
  ]],
  ['esp', $t('Expectativa'), $t('¿qué se abre y cómo se cierra?'), $t('expectativa: proyección y resolución'), [
    [$t('Abrir'), [
      ['preparar', $t('Preparar'), $t('hacer esperar algo que va a venir'), $t('Entró el invierno.'), $t('Dejó la puerta sin llave.'), 'F', 'a', 'tension', 'completar', ['prepara'], $t('proyección')],
      ['anunciar', $t('Anunciar'), $t('decir que algo viene, sin conflicto'), $t('Querido hermano: acá llueve.'), $t('Título: Carta. Primer verso: Querido hermano.'), 'A|F', 'a', 'posible', 'cumplir', ['anuncia'], $t('anuncio, prolepsis')],
      ['sembrar', $t('Sembrar'), $t('dejar ahora, sin subrayarlo, lo que después va a importar'), $t('Al final sacó una llave.'), $t('Primer verso: una llave en el bolsillo. Último: la puerta.'), 'A', 'a', 'siembra', 'cosechar', [], ''],
      ['preguntar', $t('Preguntar'), $t('abrir una duda'), $t('No sé quién riega las plantas.'), $t('¿Quién riega las plantas?'), 'A|F', 'a', 'respuesta', 'responder', ['pregunta'], ''],
      ['plantear', $t('Plantear un problema'), $t('poner algo que no deja seguir'), $t('Entré a la casa.'), $t('La puerta no abría.'), 'A|I', 'a', 'problema', 'solucionar', [], $t('planteo')],
      ['discrepar', $t('Hacer que algo no encaje'), $t('poner algo que se sale de lo esperado'), $t('Cenaba con la radio.'), $t('Puso dos platos.'), 'A|v', 'a', 'resolucion', 'conciliar', [], $t('discrepancia')],
      ['ocultar', $t('Ocultar'), $t('guardar un dato, y que se note'), $t('Una vez me peleé con un amigo.'), $t('De lo otro no digo nada.'), 'A|I', 'a', 'revelacion', 'revelar', ['oculta'], ''],
      ['partir', $t('Partir en dos'), $t('cortar algo que pide su otra mitad'), $t('Abrió la puerta y entró el viento.'), $t('Abrió la puerta y entró / el viento.'), 'S>A', 'a', 'sintaxis', 'completar', [], $t('partición; entre dos versos, encabalgamiento')],
    ]],
    [$t('Dejar ver un poco'), [
      ['anticipar', $t('Anticipar'), $t('dejar ver algo de lo que todavía no llegó'), $t('Después hubo un temblor.'), $t('Esa tarde el vaso tembló solo.'), 'A>a', 'a', 'foricidad', 'volver', ['anticipa'], $t('anticipación')],
      ['insinuar', $t('Insinuar'), $t('empezar a mostrar algo y retirarlo a tiempo'), $t('Estaba cansada de la casa.'), $t('Se sentó a mitad de la escalera. Después siguió.'), 'A>a', 'a', 'implicito', 'revelar', [], $t('insinuación')],
      ['bifurcar', $t('Abrir dos caminos'), $t('que de un punto salgan dos salidas'), $t('Volví a casa.'), $t('Volver a casa, o seguir hasta donde termina el colectivo.'), 'H', 'f', 'posible', 'converger', [], $t('bifurcación, ramificación temporal')],
      ['vaciar', $t('Vaciar'), $t('sacar todo lo que había'), $t('Se mudaron.'), $t('Se llevaron los muebles y quedó la forma de los muebles.'), 'a>F', 'a', 'vacio', 'saturar', [], $t('vaciamiento: se abre un lugar que pide llenarse')],
      ['proyectar', $t('Imaginar lo que viene'), $t('ver ahora lo que todavía no es'), $t('Quería tener una familia grande.'), $t('Ya veía la mesa larga. Éramos dos.'), 'H', 'a', 'modalidad', 'recordar', [], $t('anticipación imaginada')],
    ]],
    [$t('Cerrar'), [
      ['cumplir', $t('Cumplir'), $t('que ocurra lo que podía ocurrir'), $t('Quería hablarle.'), $t('Le hablé, y era de mañana.'), 'A', 'a', 'posible', 'impedir', ['cumple'], $t('realización, confirmación, logro: cierre a favor')],
      ['cosechar', $t('Cosechar'), $t('que lo que se dejó antes cobre sentido'), $t('Al final abrió el cajón.'), $t('Al final, la llave del primer verso.'), 'A|V', 'a', 'siembra', 'sembrar', [], $t('cosecha')],
      ['responder', $t('Responder'), $t('contestar, a su manera'), $t('¿Quién riega las plantas? Mi hermana.'), $t('¿Quién riega las plantas? Las plantas beben de noche.'), 'A|V', 'a', 'respuesta', 'preguntar', ['responde'], ''],
      ['solucionar', $t('Solucionar'), $t('destrabar lo que no dejaba seguir'), $t('La puerta no abría.'), $t('Adentro, alguien giró la llave.'), 'A|H', 'a', 'problema', 'plantear', [], $t('solución')],
      ['conciliar', $t('Hacer que encaje'), $t('darle su lugar a lo que no encajaba'), $t('Puso dos platos.'), $t('Puso dos platos. Hacía un año que cenaba con la radio.'), 'V', 'a', 'resolucion', 'discrepar', [], $t('conciliación, resolución de la discrepancia')],
      ['revelar', $t('Revelar'), $t('mostrar lo que estaba guardado'), $t('Siempre quiso tener un hijo.'), $t('En el altillo, sin estrenar, una cuna.'), 'H', 'a', 'revelacion', 'ocultar', ['revela'], ''],
      ['completar', $t('Completar'), $t('traer lo que faltaba'), $t('La puerta quedó abierta.'), $t('La puerta quedó abierta. Por ahí entró el invierno.'), 'A>U', 'a', 'tension', 'preparar', ['completa'], $t('compleción')],
      ['volver', $t('Retomar'), $t('que algo de antes aparezca otra vez'), $t('Al final había silencio.'), $t('Al final, otra vez el vaso, temblando.'), 'A|V', 'a', 'foricidad', 'anticipar', ['retorna', 'vuelve'], $t('reaparición, reentrada')],
    ]],
    [$t('Con qué fuerza se cierra'), [
      ['descargar', $t('Relajar'), $t('soltar la tensión que se había juntado'), $t('Estaba muy triste.'), $t('Y lloró por una cuchara.'), 'L>A', 'a', 'tension', 'tensar', ['descarga'], $t('distensión, descarga, liberación')],
      ['saturar', $t('Llenar'), $t('cargar hasta que no entre más'), $t('Había flores en la casa.'), $t('Flores en la mesa, en la cama, en los zapatos.'), 'F>A', 'm', 'vacio', 'vaciar', ['satura'], $t('saturación')],
      ['desbordar', $t('Desbordar'), $t('pasar el límite que algo tenía'), $t('Se reía mucho.'), $t('La risa no entró en la foto.'), 'F>A>A', 'a', 'energia', 'contener', [], $t('desbordamiento, expansión de fronteras')],
      ['culminar', $t('Culminar'), $t('llegar al punto más alto'), $t('Al final me animé.'), $t('Y dije su nombre en voz alta.'), 'C|U', 'a', 'energia', 'apagar', ['culmina'], ''],
      ['reconocer', $t('Reconocer'), $t('darse cuenta de qué era, o de quién'), $t('Llegó mi padre.'), $t('Esa tos en la escalera.'), 'V', 'a', 'implicito', 'extranar', [], $t('reconocimiento')],
    ]],
    [$t('No cerrar del todo'), [
      ['tensar', $t('Tensar'), $t('abrir una salida y, a la vez, no dejar que pase'), $t('El sobre decía que sí.'), $t('El sobre, cerrado, sobre la mesa. Nadie lo abre.'), 'F|I', 'a', 'tension', 'descargar', [], $t('tensión, protensión')],
      ['suspender', $t('Suspender'), $t('dejar la tensión quieta, sin soltarla'), $t('Abrió la boca y dijo que no.'), $t('Abrió la boca. El tren pasaba.'), 'F|M', 'a', 'tension', 'impulsar', ['suspende'], $t('suspensión')],
      ['contener', $t('Contener'), $t('guardar y no dejar salir'), $t('Quería decirle algo.'), $t('Se tragó la palabra con el café.'), 'M|I', 'a', 'energia', 'desbordar', [], $t('retención, contención')],
      ['dejarabierto', $t('Dejar abierto'), $t('preparar algo y no cerrarlo, a propósito'), $t('Arriba había una puerta, y la abrí.'), $t('Arriba, una puerta.'), 'F>M', 'a', 'posible', 'completar', [], $t('suspensión')],
      ['contrariar', $t('Cerrar en contra'), $t('que termine, y no como se esperaba'), $t('Llegó el tren y bajó ella.'), $t('Llegó el tren. No bajó nadie.'), 'A|C', 'a', 'posible', 'cumplir', [], $t('cierre en contra: se interrumpe, se falsa, falla')],
      ['equivoco', $t('Cumplir a medias'), $t('que se cumpla a la letra y no en el sentido'), $t('Prometió volver, y volvió.'), $t('Prometió volver. Volvió a buscar las llaves.'), 'A|C', 'a', 'posible', 'cumplir', [], $t('cierre equívoco: a favor en un plano, en contra en otro')],
    ]],
  ]],
  ['rec', $t('Quien lee'), $t('¿qué le pasa a quien lee?'), $t('receptor: atención, huella, expectativa, saber y umbral'), [
    [$t('Su atención'), [
      ['airear', $t('Dar aire'), $t('ofrecer un descanso'), $t('Y siguieron llegando visitas.'), $t('Se fueron las visitas. Un rato, nada.'), 'C>F', 'a', 'pausas', 'saturar', ['respira'], $t('reposo')],
      ['enfocar', $t('Enfocar'), $t('llevar todo a un punto'), $t('Tenía un saco con botones.'), $t('Un solo botón, rojo.'), 'V', 'a', 'relieve', 'fondo', ['enfoca'], $t('focalización')],
    ]],
    [$t('Su memoria'), [
      ['recordar', $t('Hacer memoria'), $t('que lo de antes siga actuando en lo de ahora'), $t('Me daba miedo despertarlo.'), $t('Todavía bajo la voz cuando paso por su puerta.'), 'M', 'c', 'historia', 'proyectar', [], $t('memoria')],
      ['releer', $t('Hacer releer'), $t('que algo de ahora le cambie el sentido a lo de antes'), $t('Dejabas la radio prendida.'), $t('Ahora entiendo para quién dejabas la radio prendida.'), 'H|V', 'a', 'foricidad', 'anticipar', [], $t('resignificación')],
      ['acostumbrar', $t('Acostumbrar'), $t('repetir algo hasta que ya no se note'), $t('Cerca de casa pasaba el tren.'), $t('Pasaba el tren, y nadie levantaba la vista.'), 'M|P', 'm', 'repeticion', 'extranar', [], $t('habituación')],
    ]],
    [$t('Lo que espera'), [
      ['correrpregunta', $t('Correr la pregunta'), $t('contar qué pasa, para que se espere cómo'), $t('¿Se irían de la casa?'), $t('Se fueron en marzo. Falta contar cómo cerraron la puerta.'), 'A>F', 'a', 'posible', null, [], $t('cambia el objeto de la expectativa')],
      ['indecidir', $t('Dejar sin decidir'), $t('que pueda ser una cosa o la otra'), $t('El viento cerró la puerta.'), $t('Alguien, o el viento, cerró.'), 'H|H', 'f', 'indeterminacion', 'cumplir', [], $t('indeterminación')],
    ]],
    [$t('Lo que sabe'), [
      ['confiar', $t('Contarle antes'), $t('que quien lee sepa algo que en el poema no saben'), $t('Mi hermano volvía a casa, contento.'), $t('La carta ya estaba sobre la mesa. Mi hermano volvía a casa, contento.'), 'A|I', 'a', 'lector', 'secreto', [], $t('reparto del saber: quien lee sabe más')],
      ['secreto', $t('Guardarle un secreto'), $t('que en el poema se sepa algo que quien lee no sabe'), $t('Mi madre le contó que estaba enferma.'), $t('Mi madre le dijo algo al oído, y él soltó la valija.'), 'A|I', 'a', 'implicito', 'confiar', [], $t('reparto del saber: en el poema saben más')],
    ]],
    [$t('Lo que le llega'), [
      ['afinar', $t('Afinar el oído'), $t('que algo chico se note'), $t('El pan crecía.'), $t('Se callaron todos. Se oía crecer el pan.'), 'F', 'a', 'sentidos', 'acostumbrar', [], $t('sensibilización')],
      ['gastar', $t('Gastar'), $t('que de tanto usarse pierda fuerza'), $t('Repetí tu nombre.'), $t('Dije tu nombre hasta que fue un ruido.'), 'R>I', 'm', 'repeticion', 'reavivar', [], $t('fatiga, agotamiento')],
    ]],
  ]],
];

export const FAM_OPE = TABLA.map(([k, n, d, t, gs]) => ({ k, n, d, t, gs: gs.map(([gn, xs]) => ({ n: gn, ks: xs.map((x) => x[0]) })) }));
/** Las familias se agrupan por la pregunta que responden. */
export const PREGUNTAS = [[$t('¿Qué hago?'), ['pre', 'ide', 'rel', 'con']], [$t('¿Hacia dónde empuja?'), ['fue']], [$t('¿Dónde?'), ['lug', 'cap']], [$t('¿Qué función cumple?'), ['esp']], [$t('¿A quién le pasa?'), ['rec']]];
/** Con qué otros verbos se nombra lo mismo: también sirven para buscarla. */
const TAMBIEN = {
  activar: $t('actualizar, aparecer, generar, depositar'),
  desactivar: $t('cesar, desaparecer'),
  conservar: $t('sostener, persistir, retener, preservar'),
  cambiar: $t('variar, divergir, modificar'),
  intensificar: $t('intensificar, amplificar, potenciar, subir, dosificar'),
  atenuar: $t('atenuar, reducir, descender'),
  apagar: $t('disipar, extinguir'),
  densificar: $t('complejizar'),
  aligerar: $t('simplificar'),
  convertir: $t('metamorfosear, personificar'),
  transfigurar: $t('transustanciar, transrealizar'),
  resistir: $t('inmutarse, aguantar'),
  amoldar: $t('deformarse, adaptarse'),
  partirse: $t('romperse, quebrarse'),
  ceder: $t('moverse'),
  vincular: $t('relacionar, conectar, alinear, coordinar'),
  desvincular: $t('desanudar, independizar'),
  unir: $t('unificar, componer, fusionar'),
  separar: $t('descomponer, fragmentar'),
  converger: $t('converger, confluir'),
  senalar: $t('anaforizar, cataforizar, exoforizar'),
  conducir: $t('transmitir, transferir'),
  trasladar: $t('transponer, trasponer'),
  tensar: $t('cargar, contener'),
  descargar: $t('descargar, soltar'),
  preparar: $t('proyectar, ambientar, normalizar, demandar'),
  cumplir: $t('confirmar, realizar, lograr'),
  contrariar: $t('falsar, decepcionar, frustrar'),
  completar: $t('concluir, reposar'),
  revelar: $t('informar, desoscurecer'),
  plantear: $t('problematizar'),
  saturar: $t('saturar, colmar'),
  dejarabierto: $t('no retomar, suspender'),
  bisagra: $t('articular, engarzar'),
  puente: $t('enlazar'),
  entreabrir: $t('habilitar, dejar despejado'),
  exigir: $t('obligar, asegurar'),
  condicionar: $t('inclinar, gobernar'),
  dilatar: $t('dilatar'),
  frenar: $t('desacelerar'),
  airear: $t('recuperar'),
  guardar: $t('conservar lo propio'),
  liberar: $t('derogar, desnormar'),
  pautar: $t('establecer, normar'),
  reservar: $t('posponer, dejar para después'),
  abstener: $t('inhibir, abstenerse'),
  fondo: $t('acompañar'),
  extranar: $t('desautomatizar'),
  volver: $t('retornar, recuperar'),
  rehacer: $t('recuperarse'),
  sumar: $t('agregar, introducir'),
  quitar: $t('eliminar, sacar'),
  reordenar: $t('redistribuir, permutar, conmutar'),
  adelantar: $t('falsa entrada, prolepsis'),
};
/** La misma operación en otras artes, y en alguna obra conocida. */
const ARTES = {
  condicionar: $t('Música: el acorde que inclina lo que viene. Danza: el peso que ya va hacia un lado. Imagen: la diagonal que lleva la mirada. Relato: el detalle que hace esperable el final.'),
  activar: $t('Música: entra un instrumento. Danza: entrar a escena. Imagen: la figura sobre el fondo. Relato: un personaje que entra.'),
  desactivar: $t('Música: el corte a silencio. Danza: salir, o quedar inmóvil. Imagen: el vacío. Relato: la elipsis.'),
  conservar: $t('Música: la nota pedal. Danza: sostener una postura. Imagen: un color dominante. Relato: el plano largo.'),
  cambiar: $t('Música: la modulación. Danza: pasar de lo sostenido a lo súbito. Imagen: el contraste de color. Relato: el giro de la trama.'),
  vincular: $t('Música: un motivo que responde a otro. Danza: dos cuerpos que se miran y se responden. Imagen: un color que vuelve en otra zona. Relato: dos tramas que se aluden.'),
  desvincular: $t('Música: la voz que se independiza. Danza: cada uno en su mundo. Imagen: figuras sin relación. Relato: la trama que se suelta.'),
  unir: $t('Música: varios instrumentos en un solo ritmo. Danza: los cuerpos en un solo bloque. Imagen: formas que hacen una figura. Relato: tramas que confluyen.'),
  separar: $t('Música: el ritmo que se abre en capas. Danza: el bloque que se dispersa. Imagen: la figura en pedazos. Relato: la historia en fragmentos.'),
  entreabrir: $t('Música: la dominante, que deja venir la tónica. Danza: la flexión que permite el giro. Imagen: el vacío que da lugar a la mirada. Relato: el detalle que hace posible el final.'),
  impedir: $t('Música: la nota fija que no deja cambiar de tono. Danza: el espacio estrecho. Imagen: el marco que no deja salir. Relato: la puerta cerrada.'),
  pautar: $t('Música: el bombo que marca el compás. Danza: el pulso que ordena los pasos. Imagen: la cuadrícula. Relato: la regla del mundo que se cuenta.'),
  liberar: $t('Música: el corte que suspende el pulso. Danza: quien sale del pulso. Imagen: el elemento fuera de la cuadrícula. Relato: el hecho que suspende la regla.'),
  intensificar: $t('Música: el volumen que crece. Danza: ampliar el gesto y el peso. Imagen: saturar el color, agrandar la masa. Relato: el conflicto que escala.'),
  atenuar: $t('Música: el volumen que baja. Danza: reducir el gesto al mínimo. Imagen: quitarle color, aligerar. Relato: el conflicto que afloja.'),
  tensar: $t('Música: la dominante que se prolonga. Danza: retener el impulso. Imagen: una diagonal contra el borde. Relato: el suspenso.'),
  descargar: $t('Música: la resolución. Danza: el salto. Imagen: el espacio abierto. Relato: la revelación.'),
  repetir: $t('Música: el ostinato. Danza: la frase repetida. Imagen: el ritmo de elementos iguales. Relato: el motivo que vuelve.'),
  renovar: $t('Música: un tema nuevo. Danza: un movimiento inédito. Imagen: el elemento único. Relato: el hecho que cambia las reglas.'),
  anunciar: $t('Música: la anacrusa, antes del tiempo fuerte. Danza: la flexión, antes del giro.'),
  sembrar: $t('Música: un motivo escondido en el acompañamiento. Danza: un gesto mínimo al comienzo.'),
  cosechar: $t('Música: ese motivo vuelve como tema. Danza: el mismo gesto, ahora en el punto más alto.'),
  discrepar: $t('Música: la disonancia. Danza: un cuerpo fuera del unísono.'),
  conciliar: $t('Música: la disonancia se resuelve. Danza: ese cuerpo encuentra su lugar.'),
  plantear: $t('Música: un acorde que traba la progresión. Danza: un cuerpo que no puede avanzar.'),
  solucionar: $t('Música: la modulación que la destraba. Danza: el apoyo del otro, que lo deja pasar.'),
  preguntar: $t('Música: el antecedente. Danza: el gesto de uno.'),
  responder: $t('Música: el consecuente. Danza: la respuesta del otro.'),
  anticipar: $t('Música: el tema se adelanta en la introducción. Danza: la frase del comienzo.'),
  volver: $t('Música: la reexposición. Danza: la frase del comienzo, rehecha al final.'),
  partir: $t('Música: la semicadencia. Danza: medio giro.'),
  completar: $t('Música: la cadencia que cierra. Danza: el giro se termina.'),
  bifurcar: $t('Música: una progresión ambigua. Danza: una postura desde la que todo es posible.'),
  transformar: $t('Música: la variación del tema. Danza: la misma frase con otra calidad.'),
  vaciar: $t('Música: un solo instrumento. Danza: el escenario vacío.'),
  saturar: $t('Música: todos los instrumentos. Danza: el escenario lleno.'),
  ocultar: $t('Música: el tema cubierto por los demás. Danza: quien baila, de espaldas.'),
  revelar: $t('Música: el tema que emerge. Danza: quien baila se da vuelta.'),
  unisono: $t('Música: todos la misma melodía. Danza: los cuerpos en el mismo movimiento. Relato: un coro que dice el mismo verso.'),
  acoplar: $t('Música: bombo, palmas y platillo en un solo ritmo. Danza: un bloque de cuerpos.'),
  contrapunto: $t('Música: dos melodías independientes que se ajustan. Danza: dos frases propias que se responden.'),
  canon: $t('Música: la misma melodía, que entra después. Danza: la misma frase en ondas sucesivas.'),
  dialogo: $t('Música: solista y coro. Danza: dos que se alternan.'),
  pedal: $t('Música: una frase repetida bajo la melodía. Danza: uno repite mientras otro varía.'),
  reflejar: $t('Música: la melodía dada vuelta. Danza: dos cuerpos en simetría.'),
  escalonar: $t('Música: las capas que se suman. Danza: entran de a uno.'),
  fondo: $t('Música: una melodía sobre un acorde quieto. Danza: uno solo ante el grupo.'),
  heterofonia: $t('Música: la misma melodía, con variantes a la vez. Danza: un unísono imperfecto.'),
};
const OBRAS = {
  plazo: $t('«Volver al futuro»: el rayo cae a las 22:04, y todo el final corre contra esa hora.'),
  sembrar: $t('«Volver al futuro»: un volante de la torre del reloj da, sin subrayarlo, la hora exacta del rayo.'),
  bucle: $t('«Volver al futuro»: la banda oye una canción que, en la historia, todavía no existe.'),
  adelantar: $t('Beethoven, Sinfonía n.º 3: el corno entra con el tema antes de que llegue la armonía.'),
  recorrer: $t('Bach, «El clave bien temperado»: un preludio y una fuga por cada tonalidad, hasta completarlas.'),
  conservar: $t('Bach, «El arte de la fuga»: un mismo tema atraviesa toda la obra, en espejo, más lento, más rápido.'),
  equivoco: $t('«Macbeth»: las profecías se cumplen a la letra y fallan en el sentido.'),
  confiar: $t('«Otelo»: quien mira conoce el plan de Yago; Otelo, no.'),
  correrpregunta: $t('«Romeo y Julieta»: el prólogo cuenta el final, y lo que se espera pasa a ser el cómo.'),
  espejar: $t('«Hamlet»: la obra dentro de la obra repite el hecho que se sospecha.'),
  reflejar: $t('«El rey Lear»: la historia de Gloucester repite, en otra familia, la de Lear.'),
  bisagra: $t('Beethoven, Sinfonía n.º 5: un movimiento pasa al siguiente sin pausa, en voz baja y creciendo.'),
};
/** Aparte de las familias: lo que se hace con el borrador, fuera del poema. [nombre, qué se hace, adónde lleva] */
export const TALLER = [
  [$t('Inventar'), $t('producir material: generar, derivar, desarrollar, explorar'), 'probar'],
  [$t('Organizar'), $t('disponer lo que hay: ordenar, conectar, ajustar'), 'borrador'],
  [$t('Revisar'), $t('corregir: depurar, calibrar, pulir'), 'produce'],
  [$t('Evaluar'), $t('leer todo otra vez después de cada gesto, y decidir'), 'efectos'],
].map(([n, d, ir]) => ({ n, d, ir }));
export const OPERACIONES = TABLA.flatMap(([fam, , , , gs]) => gs.flatMap(([, xs]) => xs.map(([k, n, d, antes, luego, de, clase, p, contra, f, t]) => ({ k, n, d, antes, luego, de, clase, p, contra: contra || null, f, t, fam, base: BASE.some((b) => b.k === k), otros: TAMBIEN[k] || '', artes: ARTES[k] || '', obra: OBRAS[k] || '' }))));
export const OPERACION = Object.fromEntries(OPERACIONES.map((x) => [x.k, x]));
/** La operación que le corresponde a cada función ya marcada: así, lo marcado en Función también cuenta en el análisis. */
export const DE_FUNCION = Object.fromEntries(OPERACIONES.flatMap((x) => x.f.map((f) => [f, x.k])));
/** Las flechas y vínculos que ya dicen una operación. [clave del lazo o del tipo]: [en la parte de donde sale, en la parte adonde llega] */
export const DE_FLECHA = { sie: ['sembrar', 'cosechar'], pre: [null, 'transformar'], res: ['preguntar', 'responder'], pro: ['plantear', 'solucionar'], dis: ['discrepar', 'conciliar'], pos: ['preparar', 'cumplir'], rev: ['ocultar', 'revelar'], vac: ['vaciar', 'saturar'] };

/** Las operaciones marcadas en un verso entero o en algo que está adentro de él. */
export const operacionesVerso = (l, ws, d) => [...new Set((d.opes || []).filter((q) => OPERACION[q.k] && (q.u?.v ? q.u.v.length === 1 && q.u.v[0] === l.id : q.u?.w?.length && q.u.w.every((w) => ws.some((x) => x.id === w)))).map((q) => q.k))];

const plano = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
/** Las que dicen eso en su nombre, en lo que hacen o en la teoría; primero, las que lo llevan en el nombre. */
export function buscaOpe(t) {
  const q = plano(t.trim()); if (!q) return [];
  const van = OPERACIONES.map((x) => ({ x, r: plano(x.n).startsWith(q) ? 0 : plano(x.n).includes(q) ? 1 : plano(x.t).includes(q) ? 2 : plano(x.otros).includes(q) ? 2.5 : plano(x.d).includes(q) ? 3 : 9 }));
  return van.filter((z) => z.r < 9).sort((a, b) => a.r - b.r).map((z) => z.x);
}
/** Cuántas veces aparece cada operación y dónde, con lo que falta. usos: [{ k, vs, p }] → { por: Map(k → usos), fams: [{ f, n, ks }], faltan, orden } */
export function recuento(usos) {
  const por = new Map(); for (const u of usos) if (OPERACION[u.k]) por.set(u.k, [...(por.get(u.k) || []), u]);
  const fams = FAM_OPE.map((f) => { const ks = f.gs.flatMap((g) => g.ks).filter((k) => por.has(k)); return { f, ks, n: ks.reduce((s, k) => s + por.get(k).length, 0) }; });
  return { por, fams, faltan: fams.filter((q) => !q.n).map((q) => q.f), total: fams.reduce((s, q) => s + q.n, 0) };
}
/** Una que el poema todavía no usa, de una familia que falte si la hay. azar: 0 a 1 */
export function proponer(usos, azar, no = null) {
  const { por, faltan } = recuento(usos), F = new Set(faltan.map((f) => f.k)), libres = OPERACIONES.filter((x) => !por.has(x.k) && x.k !== no), van = libres.filter((x) => F.has(x.fam)), de = van.length ? van : libres.length ? libres : OPERACIONES;
  return de[Math.min(de.length - 1, Math.floor(azar * de.length))].k;
}
