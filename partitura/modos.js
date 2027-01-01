// Para qué se abre un poema: revisar el propio, comentar el de un compañero, orientar a un alumno o analizar uno de referencia. Módulo puro.
// En el documento, «analizar» se guarda como 'leer': es el nombre que ya tenía.
import { $t } from './idioma.js';
import { MODOS } from './capas.js';
import { PREGUNTA } from './glosas.js';

/** n: cómo se llama; d: de quién es, si no se sabe el nombre; c: en la lista de poemas; avisa: qué cambia al elegirlo. */
export const MODO = {
  revisar: { n: $t('Reviso un texto mío'), d: '', c: '', avisa: $t('Podés cambiar el texto, y cada carril pregunta si es lo que buscabas.') },
  comentar: { n: $t('Comento el de un compañero'), d: $t('un compañero'), c: $t('lo comento'), avisa: $t('El texto queda fijo, y cada carril pregunta cómo te llegó.') },
  orientar: { n: $t('Oriento a un alumno'), d: $t('un alumno'), c: $t('lo oriento'), avisa: $t('El texto queda fijo, y cada carril pregunta cómo ayudarle a notarlo.') },
  leer: { n: $t('Analizo un texto de referencia'), d: $t('otro autor'), c: $t('lo analizo'), avisa: $t('El texto queda fijo, y cada carril pregunta cómo está hecho.') },
};
export const ORDEN_MODOS = MODOS.map((k) => ({ k, ...MODO[k] }));

/** Por carril: la pregunta para comentar (qué me pasó al leerlo, sin decir qué hacer) y la pregunta para orientar (qué mostrar o qué pedir para que lo descubra quien escribió). */
export const DE_OTRO = {
  clase: [$t('¿Qué palabras te quedaron al terminar: las que nombran, las que hacen o las que califican?'), $t('Si le pidieras sacar un adjetivo, ¿cuál sería? ¿Qué se vería mejor sin él?')],
  funsin: [$t('¿En algún verso tuviste que volver atrás para saber quién hace qué?'), $t('¿Qué parte de la oración le pedirías cambiar de lugar, para que oiga la diferencia?')],
  oracional: [$t('¿En qué verso sentiste que te hablaba a vos?'), $t('¿Qué afirmación le propondrías probar como pregunta?')],
  diatesis: [$t('¿Te quedó claro quién hace la acción? ¿Te hizo falta?'), $t('¿Nota que dejó afuera a quien hace la acción? ¿Qué verso se lo muestra?')],
  foco: [$t('¿Con qué palabra de la frase te quedaste?'), $t('¿Qué palabra le pedirías probar al principio, o al final?')],
  operaciones: [$t('¿En qué verso sentiste que pasaba algo nuevo con lo que ya estaba?'), $t('¿Qué le salió bien una vez y podría volver a hacer a propósito?')],
  estructura: [$t('¿En qué verso entraste al poema, y en cuál te saliste?'), $t('¿Qué verso le pedirías leer aparte, para que descubra qué trabajo hace?')],
  fases: [$t('¿En qué verso sentiste que el poema empezaba de verdad?'), $t('¿Hay un comienzo antes del comienzo? ¿Cómo se lo preguntarías sin señalarlo?')],
  nucleo: [$t('Si pudieras llevarte un solo verso, ¿cuál sería?'), $t('¿Sabe cuál es su mejor verso? ¿Qué le preguntarías para que lo encuentre?')],
  cuanto: [$t('¿En qué verso te pareció que había demasiado, y en cuál respiraste?'), $t('¿Qué verso le propondrías dejar con una sola cosa adentro?')],
  relieve: [$t('¿Qué viste primero, y qué quedó atrás?'), $t('Lo que viste primero, ¿es lo que quería mostrar? ¿Cómo se lo preguntarías?')],
  posicion: [$t('¿Qué final de verso te quedó sonando?'), $t('¿Qué verso le pedirías cortar en otro lugar, para que oiga qué cambia?')],
  respuesta: [$t('¿Qué verso te dejó esperando una respuesta?'), $t('¿Qué dejó sin contestar? ¿Lo sabe?')],
  siembra: [$t('¿Qué detalle del comienzo recordaste al llegar al final?'), $t('¿Qué detalle de su comienzo ya tiene fuerza para volver al final?')],
  problema: [$t('¿Qué sentiste que estaba en juego?'), $t('¿Qué le preguntarías para que lo difícil no se resuelva tan pronto?')],
  posible: [$t('¿Qué imaginaste que iba a pasar?'), $t('¿Qué otra cosa podía pasar en ese verso? ¿Le pedirías escribir las dos?')],
  presenta: [$t('¿Qué reconociste cuando volvió, aunque estuviera cambiado?'), $t('¿Qué imagen suya le propondrías hacer volver, con un solo cambio?')],
  revelacion: [$t('¿En qué momento entendiste algo que antes solo sospechabas?'), $t('¿Qué cuenta demasiado pronto? ¿Qué verso podría guardarlo?')],
  vacio: [$t('¿Qué lugar vacío te quedó dando vueltas?'), $t('¿Qué objeto del poema le pedirías dejar solo, para que diga más?')],
  resolucion: [$t('¿Hubo algo que no te encajaba y después sí? ¿Y algo que todavía no?'), $t('Lo que no encaja, ¿es un hallazgo o un descuido? ¿Qué verso mirarían juntos?')],
  relaciones: [$t('¿Qué dos cosas uniste al leer, sin que el poema lo dijera?'), $t('¿Qué dos partes ya se hablan, y quizás no lo notó?')],
  transiciones: [$t('¿Qué salto te gustó dar, y en cuál te perdiste?'), $t('¿Qué salto le mostrarías como ejemplo de lo que ya le sale bien?')],
  sintaxis: [$t('¿Dónde te faltó el aire, y dónde te sobró?'), $t('¿Qué frase le pedirías leer en voz alta, para que oiga dónde se corta?')],
  nexos: [$t('¿Algún «porque» o algún «como» te explicó de más?'), $t('¿Qué nexo le pedirías tapar con el dedo, para que vea qué pasa sin él?')],
  repeticion: [$t('¿Qué te alegró que volviera, y qué te sonó repetido?'), $t('¿Sabe que esa palabra se repite? ¿Qué le preguntarías antes de decírselo?')],
  recursos: [$t('¿Qué imagen viste de golpe, y cuál tuviste que pensar?'), $t('¿Qué imagen suya funciona mejor? ¿Puede decir por qué?')],
  metrica: [$t('¿En qué verso te cambió el paso al leer?'), $t('¿Qué dos versos le pedirías contar con los dedos, para que los compare?')],
  sonido: [$t('¿Qué sonido te quedó en el oído?'), $t('¿Qué verso le pedirías leer lento, para que escuche lo que ya está sonando?')],
  rima: [$t('¿Alguna rima te la viste venir?'), $t('¿Eligió la palabra, o la eligió la rima? ¿Cómo se lo preguntarías?')],
  cadencia: [$t('¿En qué final te quedaste esperando, y en cuál descansaste?'), $t('¿Qué final le pedirías leer subiendo la voz, y después bajándola?')],
  tension: [$t('¿Dónde se te aflojó al leerlo?'), $t('¿Qué verso le mostrarías para que note dónde se afloja?')],
  pausas: [$t('¿Dónde te quedaste en silencio sin proponértelo?'), $t('¿En qué verso le pedirías esperar un segundo más al leerlo?')],
  extension: [$t('¿Algún verso te pareció más largo de lo que es, o más corto?'), $t('¿Qué verso le propondrías partir en dos, para ver qué gana?')],
  isos: [$t('¿En qué mundo de palabras te sentiste adentro? ¿Cuál te sacó de ahí?'), $t('¿Qué palabra parece venir de otro poema? ¿Le preguntarías de dónde llegó?')],
  densidad: [$t('¿Qué pudiste tocar, y qué quedó en el aire?'), $t('¿Qué idea suya le pedirías decir con un objeto?')],
  dinamica: [$t('¿Dónde sentiste que algo se movía?'), $t('¿Qué verso quieto le pedirías poner en movimiento?')],
  escala: [$t('¿Qué te pareció inmenso, y qué mínimo?'), $t('¿Qué detalle mínimo ya dice lo que explica en grande?')],
  ambito: [$t('¿Cuándo sentiste que entrabas, y cuándo que te quedabas afuera?'), $t('¿Qué cosa de afuera le pedirías mirar, para contar lo que pasa adentro?')],
  inercia: [$t('¿Qué sentiste que estaba a punto de pasar?'), $t('¿Qué verso contiene algo que todavía no aprovecha?')],
  sentidos: [$t('¿Qué llegaste a ver, a oír o a oler?'), $t('¿Qué sentido no usó nunca? ¿En qué verso le propondrías probarlo?')],
  subtexto: [$t('¿Qué sentiste que no estaba escrito?'), $t('¿Qué explica que ya se entendía solo? ¿Cómo le mostrarías que puede confiar en quien lee?')],
  implicito: [$t('¿Qué tuviste que completar vos? ¿Te gustó hacerlo?'), $t('¿Qué da por sabido sin darse cuenta? ¿Se lo preguntarías como si no lo supieras?')],
  figuracion: [$t('¿Qué palabra leíste en dos sentidos a la vez?'), $t('¿Qué imagen le pedirías decir una vez en forma literal, para comparar?')],
  historia: [$t('¿Te contó algo? ¿En qué orden te quedó en la memoria?'), $t('¿Qué pasaría si empezara por el último hecho? ¿Se lo propondrías?')],
  personajes: [$t('¿A quién seguiste con la mirada?'), $t('¿Qué cosa del poema ya actúa como un personaje, aunque no lo haya notado?')],
  actantes: [$t('¿De qué lado te pusiste?'), $t('¿Le queda claro qué transforma su sujeto, y qué se le opone?')],
  enunciacion: [$t('¿Qué voz oíste? ¿De quién te pareció que era?'), $t('¿Qué verso le pedirías escribir con otra voz, solo para probar?')],
  actos: [$t('¿Qué verso te pidió algo?'), $t('¿Qué afirmación le propondrías convertir en un pedido, o en una promesa?')],
  modalidad: [$t('¿Le creíste a quien habla? ¿En qué verso dudaste?'), $t('¿Qué certeza le pedirías cambiar por un «quizás», para que oiga la diferencia?')],
  energia: [$t('¿Qué palabra te llegó más fuerte?'), $t('Su punto más fuerte, ¿está donde cree? Pedile que lo marque y compárenlo con lo que oíste.')],
  emocion: [$t('¿Qué sentiste, y en qué verso cambió?'), $t('¿Nombra la emoción, o la hace sentir? ¿Qué verso le mostrarías?')],
  valencia: [$t('¿Qué verso te alivió, y cuál te pesó?'), $t('¿Todo va para el mismo lado? ¿Dónde le propondrías un contraste?')],
  relevancia: [$t('¿Qué palabra no querrías que cambiara?'), $t('¿Qué palabra le dirías que cuide?')],
  foricidad: [$t('¿Qué te hizo seguir leyendo?'), $t('¿Qué anuncia y después olvida? ¿En qué verso se lo mostrarías?')],
  sorpresa: [$t('¿Qué palabra no esperabas?'), $t('¿Dónde tomó el primer camino que apareció? ¿Le pedirías otros dos?')],
  necesidad: [$t('¿Qué verso leíste más rápido que los demás?'), $t('¿Qué palabra le pedirías tapar, para ver si el verso sigue en pie?')],
  intencion: [$t('¿Para qué te pareció que estaba este verso?'), $t('¿Sabría decir para qué lo puso? Preguntáselo antes de opinar.')],
  lector: [$t('¿Qué pensaste al llegar acá?'), $t('¿Qué le contarías de tu lectura, sin decirle qué hacer?')],
  perfil: [$t('Si dibujaras tu lectura, ¿dónde estaría el punto alto?'), $t('Mostrale el dibujo de su poema: ¿qué descubre antes de que hables?')],
  hilo: [$t('¿Qué salto entre dos imágenes te gustó, y cuál no pudiste seguir?'), $t('¿Qué une esas dos imágenes para quien las escribió? Si no lo sabe, ¿vale la pena buscarlo?')],
  desvio: [$t('¿Qué palabra rara te convenció, y cuál te frenó?'), $t('¿Qué desvío ya es suyo, y cuál te suena prestado?')],
  indeterminacion: [$t('¿Qué quedó impreciso y te gustó que quedara así?'), $t('¿Qué palabra vaga le pedirías precisar, solo para ver qué aparece?')],
  fluidez: [$t('¿Qué verso te empujó al siguiente?'), $t('¿Qué corte le pedirías correr una palabra, para que oiga qué sigue sonando?')],
  cruces: [$t('¿En qué verso sentiste que cambiaba todo?'), $t('¿Su giro cambia una cosa o varias? ¿En qué verso lo mirarían juntos?')],
};
/** La pregunta de un carril según para qué se abrió el poema. */
export const preguntaDe = (p, modo) => (modo === 'comentar' ? DE_OTRO[p]?.[0] : modo === 'orientar' ? DE_OTRO[p]?.[1] : PREGUNTA[p]?.[modo === 'leer' ? 0 : 1]) || '';
