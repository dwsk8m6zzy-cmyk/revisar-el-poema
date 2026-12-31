// Probar: qué querés que tenga más tu texto, tres operaciones para lograrlo y qué cuidar. Módulo puro (sin DOM).
// Son operaciones de cualquier arte que transcurre: valen para una frase, una estrofa o un relato entero. No corrigen nada; proponen una prueba.
import { $t } from './idioma.js';

/** [clave, nombre, en una línea, operaciones: [qué hacer, antes, después, carril donde se ve], qué cuidar] */
export const BUSCAR = [
  ['movimiento', $t('Movimiento'), $t('que pase algo'), [
    [$t('Cambiá el modo de decirlo por un verbo.'), $t('La mujer bajó por la escalera muy apurada.'), $t('Bajó. Cruzó. Llegó.'), 'dinamica'],
    [$t('Cortá el verso donde la frase todavía sigue.'), $t('Abrió la puerta y entró el viento.'), $t('Abrió la puerta y entró / el viento.'), 'sintaxis'],
    [$t('Dejá algo a punto de cambiar.'), $t('El vaso está en la mesa.'), $t('El vaso está en el borde de la mesa.'), 'inercia'],
  ], $t('Si todo se mueve, nada parece moverse. Dejá algo quieto para que se note.')],
  ['hondura', $t('Hondura'), $t('que haya algo debajo'), [
    [$t('Mostrá la cosa y callá el sentimiento.'), $t('Extraño a mi hijo.'), $t('Nadie bajó el asiento de la bicicleta.'), 'subtexto'],
    [$t('Poné algo detrás de lo que se ve.'), $t('Mi madre plancha.'), $t('Mi madre plancha. Atrás, la pieza cerrada.'), 'relieve'],
    [$t('Buscá una palabra que diga dos cosas a la vez.'), $t('Se apagó la lámpara.'), $t('Se nos fue la luz.'), 'figuracion'],
  ], $t('Hondo no quiere decir oscuro: quien lee necesita algo claro de donde agarrarse.')],
  ['espera', $t('Espera'), $t('que haya ganas de seguir'), [
    [$t('Demorá lo que se sabe que va a llegar.'), $t('Llegó la carta y decía que no.'), $t('La carta estuvo tres días sobre la mesa.'), 'tension'],
    [$t('Contestá una parte y guardá la otra.'), $t('Volvió con un perro.'), $t('Volvió, y no venía solo.'), 'respuesta'],
    [$t('Poné temprano lo que va a hacer falta después.'), $t('Entonces sacó una llave del bolsillo.'), $t('Primer verso: una llave en el bolsillo. Último: la puerta.'), 'siembra'],
  ], $t('Una espera que no llega a nada cansa. Decidí si se cumple, si se desvía o si la dejás abierta a propósito.')],
  ['contraste', $t('Contraste'), $t('que se note la diferencia'), [
    [$t('Repetí y sacá algo.'), $t('Mesa, pan, lámpara, padre.'), $t('Mesa, pan, lámpara, padre. / Mesa, pan, lámpara.'), 'cuanto'],
    [$t('Poné lo mínimo al lado de lo inmenso.'), $t('Se veía toda la cordillera.'), $t('Toda la cordillera, y en la manga, un botón.'), 'escala'],
    [$t('Después de un verso largo, uno muy breve.'), $t('Buscó en los cajones, en el altillo, y no encontró nada.'), $t('Buscó en los cajones, en el altillo, en los abrigos del invierno pasado. / Nada.'), 'extension'],
  ], $t('Si cada verso contrasta con el anterior, el contraste deja de oírse.')],
  ['complejidad', $t('Complejidad'), $t('que pasen varias cosas a la vez'), [
    [$t('Hacé sonar otra cosa al mismo tiempo.'), $t('Ella rezaba.'), $t('Ella rezaba; abajo, la radio daba el partido.'), 'cuanto'],
    [$t('Sumale a la emoción otra que la complique.'), $t('Estaba contenta con la casa nueva.'), $t('Le gustaba la casa nueva. Guardó igual la llave de la otra.'), 'emocion'],
    [$t('Hacé volver algo, pero cambiado.'), $t('Los domingos venía mi abuelo.'), $t('Los domingos, mi abuelo. / Los domingos, su silla.'), 'foricidad'],
  ], $t('Complejo no quiere decir complicado: cada cosa tiene que poder seguirse por separado.')],
  ['peso', $t('Peso'), $t('que una palabra importe'), [
    [$t('Llevala al final del verso.'), $t('Había una cuna blanca y vieja en el cuarto del fondo.'), $t('En el cuarto del fondo, una cuna.'), 'posicion'],
    [$t('Dejá la cosa y sacá la explicación.'), $t('Sentía una gran tristeza.'), $t('No abrió las persianas.'), 'densidad'],
    [$t('Dejala sola.'), $t('Había platos, un mantel y una taza.'), $t('Una taza.'), 'cuanto'],
  ], $t('No todo puede pesar. Elegí una palabra por estrofa y dejá que las demás la acompañen.')],
  ['cercania', $t('Cercanía'), $t('que se sienta al lado'), [
    [$t('Hablale a alguien.'), $t('Ella no volvió a escribir.'), $t('No volviste a escribir.'), 'enunciacion'],
    [$t('Cambiá la declaración por un gesto.'), $t('¡Cuánto te quiero!'), $t('Te guardé la parte de arriba del pan.'), 'actos'],
    [$t('Acercate hasta que entre un solo detalle.'), $t('Vi trabajar a mi padre.'), $t('Las uñas de mi padre, con cal.'), 'escala'],
  ], $t('Estar cerca no es contarlo todo: a veces un objeto acerca más que una confesión.')],
  ['amplitud', $t('Amplitud'), $t('que el texto se abra'), [
    [$t('Pasá de lo chico a lo grande, de a un paso.'), $t('El vaso en la mesa.'), $t('El vaso, la mesa, la casa, el río.'), 'escala'],
    [$t('Terminá con algo que sigue.'), $t('Y el viaje terminó.'), $t('Y el tren siguió, con la luz prendida.'), 'estructura'],
    [$t('Hacé lugar con un silencio.'), $t('La hoja cayó y no llegué a leerla.'), $t('La hoja cayó. / No llegué a leerla.'), 'pausas'],
  ], $t('Si todo se agranda, se pierde de vista quién mira. Dejá algo que se pueda tocar.')],
].map(([k, n, d, ops, ojo]) => ({ k, n, d, ops: ops.map(([t, antes, despues, p]) => ({ t, antes, despues, p })), ojo }));

/** Preguntas que sirven para cualquier texto: [la pregunta, el carril donde se busca la respuesta]. */
export const PENSAR = [
  [$t('¿Qué puedo sacar para que lo que queda importe más?'), 'necesidad'],
  [$t('¿Qué sostiene a cada estrofa, y qué la acompaña?'), 'nucleo'],
  [$t('¿Lo que vuelve, vuelve igual o cambiado?'), 'foricidad'],
  [$t('¿Qué estoy guardando, y para cuándo?'), 'revelacion'],
  [$t('De un verso a otro, ¿qué cambia y qué se mantiene?'), 'fluidez'],
  [$t('¿Crece por cantidad, por fuerza, por movimiento o por espera?'), 'cuanto'],
];
