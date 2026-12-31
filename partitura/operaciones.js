// Operaciones: todo lo que se le puede hacer a un material, en nueve familias. Módulo puro (sin DOM).
// Función dice para qué está un verso en el poema; una operación, qué hizo quien escribió para producirlo. Sirve de los dos lados:
// para componer (elegir una y probarla) y para analizar (reconocerla y marcarla). Las nueve familias son la base; cada operación dice con cuáles se hace.
import { $t } from './idioma.js';

/** Qué clase de cosa es: una acción, la forma que queda, la capacidad de algo o un modo de andar que se sostiene. */
export const CLASES_OPE = { a: $t('Es una acción: cambia algo.'), f: $t('Es una forma: lo que queda hecho después de varias acciones.'), c: $t('Es una capacidad: dice cómo se comporta algo cuando lo tocan.'), m: $t('Es un modo de andar: se sostiene un rato y se reconoce al repetirse.') };

/** [clave, letra, nombre, qué busca, en teoría, grupos: [nombre, operaciones]] · operación: [clave, nombre, qué se hace, antes, después, con qué se hace, clase, carril donde se ve, contraria, funciones que le corresponden, en teoría] */
const TABLA = [
  ['gen', 'G', $t('Hacer aparecer'), $t('que haya algo que antes no estaba'), $t('generar'), [
    [$t('Empezar'), [
      ['nombrar', $t('Nombrar'), $t('poner una cosa por primera vez'), $t('Había cosas en la mesa.'), $t('En la mesa, un tenedor.'), 'GU', 'a', 'estructura', 'omitir', ['presenta'], $t('presencia')],
      ['fundar', $t('Fundar un mundo'), $t('dar las reglas con las que va a andar el poema'), $t('La casa quedaba en el campo.'), $t('En esa casa, el agua subía.'), 'GCK', 'a', 'ambito', 'disolver', ['abre'], $t('generación de campo, aparición de una dimensión')],
      ['irrumpir', $t('Irrumpir'), $t('entrar de golpe'), $t('Al rato empezó a nevar.'), $t('¡Nieve!'), 'ZGU', 'a', 'energia', 'preparar', ['irrumpe'], ''],
    ]],
    [$t('Sacar de lo que ya hay'), [
      ['surgir', $t('Hacer surgir'), $t('que algo salga solo de lo que ya había'), $t('Se puso a cantar.'), $t('De tanto callar, le salió una canción.'), 'CG', 'a', 'relaciones', 'apagar', [], $t('emergencia, autoorganización')],
      ['multiplicar', $t('Multiplicar'), $t('hacer muchos de uno'), $t('Vi un gorrión.'), $t('Un gorrión, seis, el árbol entero.'), 'GC', 'a', 'cuanto', 'elegir', ['duplica'], $t('multiplicación')],
      ['ramificar', $t('Ramificar'), $t('que de una cosa salgan varias'), $t('Llegó una carta.'), $t('De la carta salió un viaje; del viaje, otra lengua.'), 'GRC', 'f', 'relaciones', 'converger', [], $t('ramificación, multifinalidad')],
    ]],
    [$t('Abrir posibilidades'), [
      ['preguntar', $t('Preguntar'), $t('abrir una duda'), $t('No sé quién riega las plantas.'), $t('¿Quién riega las plantas?'), 'GK', 'a', 'respuesta', 'responder', ['pregunta'], ''],
      ['bifurcar', $t('Abrir dos caminos'), $t('que de un punto salgan dos salidas'), $t('Volví a casa.'), $t('Volver a casa, o seguir hasta donde termina el colectivo.'), 'GK', 'f', 'posible', 'converger', [], $t('bifurcación, ramificación temporal')],
      ['proyectar', $t('Proyectar'), $t('ver ahora lo que todavía no es'), $t('Quería tener una familia grande.'), $t('Ya veía la mesa larga. Éramos dos.'), 'GT', 'a', 'modalidad', 'recordar', [], $t('proyección')],
    ]],
  ]],
  ['act', 'U', $t('Hacer que pase'), $t('que lo que podía ser, sea'), $t('actualizar'), [
    [$t('Completar lo que estaba abierto'), [
      ['cumplir', $t('Cumplir'), $t('que ocurra lo que podía ocurrir'), $t('Quería hablarle.'), $t('Le hablé, y era de mañana.'), 'U', 'a', 'posible', 'impedir', ['cumple'], $t('actualización')],
      ['completar', $t('Completar'), $t('traer lo que faltaba'), $t('La puerta quedó abierta.'), $t('La puerta quedó abierta. Por ahí entró el invierno.'), 'KU', 'a', 'tension', 'preparar', ['completa'], $t('compleción')],
      ['responder', $t('Responder'), $t('contestar, a su manera'), $t('¿Quién riega las plantas? Mi hermana.'), $t('¿Quién riega las plantas? Las plantas beben de noche.'), 'RU', 'a', 'respuesta', 'preguntar', ['responde'], ''],
      ['descargar', $t('Descargar'), $t('soltar lo que se había juntado'), $t('Estaba muy triste.'), $t('Y lloró por una cuchara.'), 'ZTU', 'a', 'tension', 'contener', ['descarga'], $t('liberación, descarga')],
      ['desviar', $t('Desviar'), $t('dar otra cosa que la esperada'), $t('Abrí la caja: había un anillo.'), $t('Abrí la caja: había otra caja.'), 'KVU', 'a', 'sorpresa', 'cumplir', ['desvia'], ''],
    ]],
    [$t('Sacar a la luz'), [
      ['revelar', $t('Revelar'), $t('mostrar lo que estaba guardado'), $t('Siempre quiso tener un hijo.'), $t('En el altillo, sin estrenar, una cuna.'), 'ZU', 'a', 'revelacion', 'ocultar', ['revela'], ''],
      ['reconocer', $t('Reconocer'), $t('darse cuenta de qué era, o de quién'), $t('Llegó mi padre.'), $t('Esa tos en la escalera.'), 'RU', 'a', 'implicito', 'extranar', [], $t('reconocimiento')],
      ['encarnar', $t('Dar cuerpo'), $t('pasar una idea a una cosa'), $t('Tenía mucha nostalgia.'), $t('Llevaba en la cartera el boleto de ida.'), 'VU', 'a', 'densidad', 'elevar', ['ancla'], $t('presencia')],
      ['culminar', $t('Culminar'), $t('llegar al punto más alto'), $t('Al final me animé.'), $t('Y dije su nombre en voz alta.'), 'VU', 'a', 'energia', 'apagar', ['culmina'], ''],
    ]],
    [$t('Traer de otro momento'), [
      ['volver', $t('Hacer volver'), $t('que algo de antes aparezca otra vez'), $t('Al final había silencio.'), $t('Al final, otra vez el vaso, temblando.'), 'PU', 'a', 'foricidad', 'anticipar', ['retorna', 'vuelve'], $t('reaparición, reentrada')],
      ['reavivar', $t('Reavivar'), $t('que ande de nuevo lo que estaba apagado'), $t('Se acordó de esa cara.'), $t('Sopló la ceniza, y ahí estaba la cara.'), 'UP', 'a', 'energia', 'apagar', [], $t('reactivación')],
      ['adelantar', $t('Adelantar'), $t('poner antes lo que va después'), $t('Cocinó, sirvió y esperó.'), $t('La sopa se enfriaba. La había servido para dos.'), 'TU', 'a', 'historia', 'postergar', [], $t('adelantamiento')],
    ]],
  ]],
  ['per', 'P', $t('Sostener'), $t('que algo siga'), $t('persistir'), [
    [$t('Dejar igual'), [
      ['conservar', $t('Conservar'), $t('mantener lo que ya había'), $t('Se fueron todos.'), $t('Se fueron todos. La mesa siguió puesta.'), 'P', 'a', 'estructura', 'transformar', ['conserva'], $t('persistencia, continuidad')],
      ['repetir', $t('Repetir'), $t('decir lo mismo otra vez'), $t('Los domingos eran largos.'), $t('Los domingos. Los domingos.'), 'PU', 'a', 'repeticion', 'variar', ['repite'], $t('repetición')],
      ['ritmar', $t('Volver cada tanto'), $t('que algo aparezca a intervalos'), $t('Comíamos pescado y sonaba la campana.'), $t('El jueves, el pescado. El jueves, la campana.'), 'PUR', 'm', 'repeticion', 'quebrar', [], $t('periodicidad, tiempo cíclico')],
      ['aquietar', $t('Aquietar'), $t('dejar algo quieto'), $t('Daba vueltas por la pieza.'), $t('Me quedé.'), 'ZP', 'a', 'inercia', 'desestabilizar', ['estabiliza'], $t('estabilización')],
      ['encadenar', $t('Encadenar'), $t('que cada cosa salga de la anterior, sin corte'), $t('Había agua, una hoja y un grillo.'), $t('El agua llevó la hoja, la hoja al grillo, el grillo a la noche.'), 'RP', 'f', 'fluidez', 'saltar', [], $t('continuidad, sucesión')],
    ]],
    [$t('Hacer esperar'), [
      ['suspender', $t('Suspender'), $t('dejar la tensión quieta, sin soltarla'), $t('Abrió la boca y dijo que no.'), $t('Abrió la boca. El tren pasaba.'), 'PK', 'a', 'tension', 'impulsar', ['suspende'], $t('suspensión')],
      ['demorar', $t('Demorar'), $t('quedarse en un punto antes de seguir'), $t('Miró el agua y se metió.'), $t('Miró el agua. Miró otra vez el agua.'), 'PV', 'a', 'tension', 'acelerar', ['demora'], $t('demora, retardo')],
      ['postergar', $t('Postergar'), $t('dejar para después lo que se espera'), $t('Te cuento qué dijo.'), $t('Antes de decirte qué dijo, dejame contarte del perro.'), 'PK', 'a', 'tension', 'adelantar', ['posterga'], $t('postergación')],
      ['contener', $t('Contener'), $t('guardar y no dejar salir'), $t('Quería decirle algo.'), $t('Se tragó la palabra con el café.'), 'PK', 'a', 'energia', 'desbordar', [], $t('retención, contención')],
    ]],
    [$t('Dejar por debajo'), [
      ['fondo', $t('Hacer de fondo'), $t('que algo quede atrás y sostenga lo demás'), $t('Sonó el teléfono.'), $t('La mesa, el mantel, lo de siempre. Sonó el teléfono.'), 'PR', 'f', 'relieve', 'enfocar', ['sostiene'], $t('sostén externo')],
      ['prolongar', $t('Dejar resonando'), $t('que lo que pasó siga sonando'), $t('Dijo su nombre.'), $t('Dijo su nombre. El nombre siguió un rato en la cocina.'), 'PV', 'a', 'energia', 'interrumpir', ['prolonga'], $t('prolongación')],
      ['latir', $t('Dejar latente'), $t('que algo esté, pero todavía no pase'), $t('En primavera creció el trigo.'), $t('Debajo de la nieve, el trigo.'), 'GP', 'c', 'subtexto', 'revelar', [], $t('latencia')],
      ['recordar', $t('Hacer memoria'), $t('que lo de antes siga actuando en lo de ahora'), $t('Me daba miedo despertarlo.'), $t('Todavía bajo la voz cuando paso por su puerta.'), 'PR', 'c', 'historia', 'proyectar', [], $t('memoria')],
      ['suponer', $t('Dar por hecho'), $t('tratar algo como si ya se supiera'), $t('Una vez me prestaste un paraguas.'), $t('Todavía tengo tu paraguas.'), 'PK', 'a', 'implicito', 'nombrar', [], $t('preexistencia, presuposición')],
    ]],
    [$t('Aguantar'), [
      ['resistir', $t('Resistir'), $t('no ceder a lo que empuja'), $t('Cambió todo el barrio.'), $t('Toda la cuadra cambió de dueño. El zapatero, no.'), 'PK', 'c', 'inercia', 'amoldar', [], $t('resistencia')],
      ['rehacer', $t('Rehacerse'), $t('doblarse y volver a la forma propia'), $t('El pasto estaba aplastado.'), $t('El pasto, después de la fiesta, otra vez de pie.'), 'VP', 'c', 'inercia', 'gastar', [], $t('resiliencia, recuperación, regeneración')],
    ]],
  ]],
  ['var', 'V', $t('Cambiar'), $t('que algo sea distinto'), $t('variar'), [
    [$t('La cosa'), [
      ['transformar', $t('Transformar'), $t('que lo mismo vuelva ya cambiado'), $t('El saco de mi padre me quedaba grande.'), $t('El saco de mi padre ya me queda justo.'), 'PV', 'a', 'presenta', 'conservar', ['transforma'], $t('transformación')],
      ['variar', $t('Variar'), $t('repetir con una diferencia'), $t('Los domingos, él. Los domingos, él.'), $t('Los domingos, él. Los domingos, sin él.'), 'PV', 'a', 'repeticion', 'repetir', ['varia'], $t('variación')],
      ['convertir', $t('Convertir'), $t('que deje de ser lo que era'), $t('La sábana se movía con el viento.'), $t('La sábana tomó viento y fue una vela.'), 'ZVG', 'a', 'recursos', 'conservar', [], $t('metamorfosis')],
      ['transfigurar', $t('Mostrar con otra luz'), $t('que la cosa sea la misma y se la vea distinta'), $t('La lámpara de la pieza estaba prendida.'), $t('Con la fiebre, la lámpara era una santa.'), 'PKV', 'a', 'figuracion', '', [], $t('transfiguración')],
      ['invertir', $t('Dar vuelta'), $t('cambiar quién le hace qué a quién'), $t('El viejo paseaba al perro.'), $t('El perro paseaba al viejo.'), 'VR', 'a', 'actantes', '', [], $t('inversión')],
      ['extranar', $t('Extrañar'), $t('mostrar lo de siempre como si fuera la primera vez'), $t('Se miró la mano.'), $t('La mano: cinco animales dormidos.'), 'VK', 'a', 'desvio', 'acostumbrar', [], $t('extrañamiento, deshabituación')],
      ['amoldar', $t('Amoldarse'), $t('cambiar para poder entrar'), $t('Dormía incómodo en el sillón.'), $t('Aprendí a dormir del ancho del sillón.'), 'KV', 'c', 'inercia', 'resistir', [], $t('acomodación, adaptación, plasticidad')],
    ]],
    [$t('La fuerza'), [
      ['intensificar', $t('Intensificar'), $t('subir la fuerza'), $t('Estaba cerca.'), $t('Más cerca, más hondo, más mío.'), 'V', 'a', 'energia', 'atenuar', ['intensifica'], $t('amplificación, potenciación')],
      ['atenuar', $t('Atenuar'), $t('bajar la fuerza'), $t('Gritaban en la pieza de al lado.'), $t('En la pieza de al lado, apenas un rumor.'), 'V', 'a', 'energia', 'intensificar', ['atenua'], $t('atenuación')],
      ['modular', $t('Cambiar de tono'), $t('pasar a otro tono sin cambiar de tema'), $t('Se fue, dije. Se fue, dije.'), $t('Se fue, dije. Se fue, canté.'), 'PV', 'a', 'valencia', 'conservar', [], $t('modulación')],
      ['polarizar', $t('Llevar a los extremos'), $t('sacar lo que había en el medio'), $t('Había un poco de sol.'), $t('O todo el sol, o la persiana baja.'), 'CV', 'f', 'valencia', 'equilibrar', [], $t('polarización')],
      ['desbordar', $t('Desbordar'), $t('pasar el límite que algo tenía'), $t('Se reía mucho.'), $t('La risa no entró en la foto.'), 'VKZ', 'a', 'energia', 'contener', [], $t('desbordamiento, expansión de fronteras')],
    ]],
    [$t('El tiempo'), [
      ['acelerar', $t('Acelerar'), $t('apurar el paso'), $t('Bajé, después crucé la calle y al final llegué.'), $t('Bajé crucé llegué.'), 'V', 'a', 'dinamica', 'frenar', ['acelera'], $t('aceleración')],
      ['frenar', $t('Frenar'), $t('hacerlo lento'), $t('Se puso los guantes.'), $t('Despacio. Una mano. Después, la otra.'), 'V', 'a', 'pausas', 'acelerar', ['frena'], $t('desaceleración')],
      ['dilatar', $t('Estirar el instante'), $t('que un momento dure'), $t('El vaso se cayó.'), $t('El vaso tardó un año en llegar al piso.'), 'PV', 'a', 'historia', 'comprimir', [], $t('dilatación, expansión temporal')],
      ['comprimir', $t('Comprimir el tiempo'), $t('meter muchos años en pocas palabras'), $t('Vivió mucho tiempo en el pueblo, donde fue maestra.'), $t('Llegó, enseñó, se hizo vieja, cantaba.'), 'VC', 'a', 'historia', 'dilatar', ['resume'], $t('compresión temporal')],
      ['desandar', $t('Desandar'), $t('que lo que pasó vaya hacia atrás'), $t('El vaso se rompió.'), $t('Los pedazos suben, se juntan, el vaso está en la mesa.'), 'VR', 'a', 'historia', 'encadenar', [], $t('reversión')],
    ]],
    [$t('El tamaño'), [
      ['expandir', $t('Expandir'), $t('abrir hacia más espacio'), $t('Se oía desde el patio.'), $t('El patio, el barrio, el río, la noche entera.'), 'VC', 'a', 'ambito', 'concentrar', ['expande'], $t('expansión, extensión')],
      ['concentrar', $t('Concentrar'), $t('reunir todo en un punto'), $t('Guardaba muchos recuerdos.'), $t('Todo eso cabía en un dedal.'), 'VC', 'a', 'escala', 'expandir', ['concentra'], $t('contracción, condensación')],
      ['desplegar', $t('Desplegar'), $t('mostrar por partes lo que estaba dicho de una vez'), $t('Cuidaba el reloj.'), $t('Lo abría los domingos, lo limpiaba, lo cerraba.'), 'CV', 'a', 'cuanto', 'replegar', ['desarrolla'], $t('despliegue')],
      ['replegar', $t('Replegar'), $t('que algo se vuelva hacia adentro'), $t('La flor estaba cerrada.'), $t('La flor se cerró con la lluvia adentro.'), 'CV', 'a', 'ambito', 'desplegar', [], $t('plegamiento')],
      ['agrandar', $t('Cambiar de tamaño'), $t('saltar de lo mínimo a lo inmenso, o al revés'), $t('El chico tenía tierra en las manos.'), $t('En la uña del chico, la cordillera.'), 'VR', 'a', 'escala', '', [], $t('cambio de escala')],
      ['detallar', $t('Bajar al detalle'), $t('ir de lo general a una cosa mínima'), $t('El reloj estaba gastado.'), $t('La aguja chica tenía una muesca.'), 'CV', 'a', 'escala', 'elevar', ['detalla', 'ejemplifica'], ''],
      ['elevar', $t('Pasar a lo de todos'), $t('ir de un caso a lo que vale para cualquiera'), $t('Espero al lado del reloj.'), $t('Todo reloj es una espera.'), 'VT', 'a', 'densidad', 'detallar', ['generaliza', 'eleva'], $t('generalización')],
      ['ahondar', $t('Ahondar'), $t('ir más adentro de lo mismo'), $t('Le tenía miedo a la noche.'), $t('No era miedo a la noche: era miedo a que la noche contestara.'), 'PV', 'a', 'subtexto', '', ['corrige'], $t('profundización')],
    ]],
    [$t('La estabilidad'), [
      ['desestabilizar', $t('Desestabilizar'), $t('sacarle a algo su apoyo'), $t('El vaso estaba en la mesa.'), $t('El vaso, en el borde de la mesa.'), 'KV', 'a', 'inercia', 'aquietar', [], $t('desestabilización')],
      ['oscilar', $t('Ir y venir'), $t('pasar de un estado a otro, y volver'), $t('No sabía si irme.'), $t('Me quedo, me voy, me quedo.'), 'VPU', 'm', 'dinamica', 'aquietar', ['oscila'], $t('oscilación, alternancia')],
      ['titilar', $t('Aparecer y desaparecer'), $t('que algo esté y no esté, por momentos'), $t('La luz del taller andaba mal.'), $t('La luz del taller: sí, no, sí.'), 'VUZ', 'm', 'vacio', 'conservar', [], $t('intermitencia')],
      ['quebrar', $t('Romper la costumbre'), $t('que lo regular falle una vez'), $t('Lunes sopa, martes sopa, miércoles sopa.'), $t('Lunes sopa, martes sopa, miércoles nadie.'), 'PZV', 'a', 'sorpresa', 'ritmar', [], $t('irregularidad')],
    ]],
  ]],
  ['rel', 'R', $t('Vincular'), $t('que una cosa tenga que ver con otra'), $t('relacionar'), [
    [$t('Acercar y oponer'), [
      ['acercar', $t('Acercar lo lejano'), $t('juntar dos cosas que estaban lejos'), $t('De noche se ven los barcos.'), $t('De noche, los barcos y las camas se parecen.'), 'TR', 'a', 'recursos', 'rechazar', ['une'], $t('atracción')],
      ['rechazar', $t('Rechazar'), $t('que algo no se deje acercar'), $t('El gato duerme en el comedor.'), $t('El gato no entra en esa pieza.'), 'KR', 'a', 'relaciones', 'acercar', [], $t('repulsión')],
      ['contrastar', $t('Contrastar'), $t('poner enfrente lo opuesto'), $t('Había una fiesta.'), $t('Afuera, la fiesta. Adentro, un vaso.'), 'RC', 'f', 'relaciones', 'acercar', ['contrasta'], $t('contraste')],
      ['distinguir', $t('Distinguir'), $t('encontrar la diferencia entre dos parecidos'), $t('Todo estaba en silencio.'), $t('No era silencio: era gente callada.'), 'RC', 'a', 'relaciones', 'fundir', [], $t('diferenciación')],
      ['converger', $t('Hacer converger'), $t('que varios caminos lleguen al mismo punto'), $t('Siempre pensaba en la cocina.'), $t('Por la puerta, por la ventana, por el sueño: siempre la cocina.'), 'TRC', 'f', 'hilo', 'divergir', [], $t('convergencia, equifinalidad')],
      ['divergir', $t('Separar los caminos'), $t('que lo que iba junto tome rumbos distintos'), $t('Nos distanciamos.'), $t('Llegamos juntos hasta el puente. Vos, al mar; yo, a la estación.'), 'RT', 'f', 'relaciones', 'converger', [], $t('divergencia')],
    ]],
    [$t('Repartir las fuerzas'), [
      ['equilibrar', $t('Equilibrar'), $t('compensar lo que pesa de un lado'), $t('Fue un invierno difícil.'), $t('Fue un invierno difícil. Había, también, naranjas.'), 'RC', 'f', 'valencia', 'cargar', ['equilibra'], $t('equilibrio')],
      ['cargar', $t('Cargar de un lado'), $t('que una parte pese más que la otra'), $t('Nos repartimos los libros.'), $t('De tu lado, los libros. Del mío, la pared.'), 'RC', 'f', 'relevancia', 'equilibrar', [], $t('asimetría, desequilibrio')],
      ['colaborar', $t('Hacer que se ayuden'), $t('que dos cosas empujen para el mismo lado'), $t('Cruzamos el río en la balsa.'), $t('El viento en la vela, la tía en el remo.'), 'RC', 'f', 'actantes', 'competir', [], $t('cooperación')],
      ['competir', $t('Hacer que compitan'), $t('que dos cosas quieran el mismo lugar'), $t('Se oían la radio y el río.'), $t('La radio y el río, toda la noche, por la misma pieza.'), 'RK', 'f', 'actantes', 'colaborar', [], $t('competencia')],
      ['mandar', $t('Hacer que una mande'), $t('que una cosa ordene a las demás'), $t('Comíamos a las ocho.'), $t('En esa casa decidía el reloj.'), 'RK', 'f', 'relaciones', 'depender', [], $t('dominancia')],
      ['depender', $t('Hacer que dependa'), $t('que una cosa viva de lo que haga otra'), $t('Comíamos pescado.'), $t('Comíamos cuando volvía el barco.'), 'RK', 'f', 'relaciones', 'mandar', [], $t('subordinación')],
      ['corresponder', $t('Hacer que sea de ida y vuelta'), $t('que lo que va, vuelva'), $t('Yo riego la planta.'), $t('Yo riego la planta, y la planta me hace abrir la ventana.'), 'RTR', 'f', 'relaciones', 'depender', [], $t('reciprocidad')],
      ['jerarquizar', $t('Ordenar por importancia'), $t('decir qué va primero y qué, después'), $t('Necesitábamos pan y saber la verdad.'), $t('Primero el pan. Después, si quedaba, la verdad.'), 'RC', 'f', 'relevancia', '', [], $t('jerarquización')],
    ]],
    [$t('Hacer que se toquen'), [
      ['causar', $t('Causar'), $t('que una cosa traiga otra'), $t('Se cortó la luz. Hablamos.'), $t('Se cortó la luz y empezamos a hablar.'), 'RK', 'a', 'relaciones', 'impedir', ['explica'], $t('inducción')],
      ['resonar', $t('Hacer eco'), $t('que una cosa haga sonar a otra que está lejos'), $t('Cerró el cajón.'), $t('Cerró el cajón, y en otro año golpeó una puerta.'), 'TR', 'f', 'isos', 'aislar', [], $t('resonancia, eco')],
      ['reflejar', $t('Reflejar'), $t('que una parte copie la forma de otra'), $t('El mar se veía por la ventana.'), $t('El mar en la ventana, la ventana en el mar.'), 'RC', 'f', 'repeticion', 'contrastar', ['refleja'], $t('reflexión')],
      ['interferir', $t('Interferir'), $t('que una cosa se meta en otra y la altere'), $t('Quise rezar y no pude.'), $t('Quise rezar y me salió la tabla del siete.'), 'RV', 'a', 'cruces', 'acoplar', [], $t('interferencia')],
      ['mirarse', $t('Hablar del propio poema'), $t('que el poema se mire a sí mismo'), $t('Me cuesta terminar.'), $t('Este verso llega tarde.'), 'R', 'f', 'actos', '', [], $t('autorreferencia')],
    ]],
    [$t('Ponerlas en hora'), [
      ['convivir', $t('Poner a la vez'), $t('que dos cosas distintas pasen al mismo tiempo'), $t('Él dormía; después subió la marea.'), $t('Él duerme. El mar trabaja.'), 'RP', 'f', 'historia', 'saltar', [], $t('simultaneidad, coexistencia')],
      ['acompasar', $t('Acompasar'), $t('poner dos cosas al mismo ritmo'), $t('Respirábamos en el tren.'), $t('Respirábamos con el tren.'), 'RV', 'm', 'metrica', 'desfasar', [], $t('sincronización')],
      ['desfasar', $t('Poner a destiempo'), $t('que una cosa llegue fuera de hora'), $t('Se rió del chiste.'), $t('Se rió cuando ya nadie contaba el chiste.'), 'RV', 'm', 'historia', 'acompasar', [], $t('desincronización, desfase')],
    ]],
  ]],
  ['com', 'C', $t('Unir y separar'), $t('que las partes hagan un todo, o al revés'), $t('componer y separar'), [
    [$t('Juntar'), [
      ['sumar', $t('Sumar'), $t('agregar una cosa sin sacar ninguna'), $t('Se cortó la luz.'), $t('Se cortó la luz y ahora, además, llueve.'), 'C', 'a', 'cuanto', 'quitar', ['suma'], $t('adición')],
      ['acumular', $t('Acumular'), $t('sumar varias veces sobre lo mismo'), $t('La casa estaba desordenada.'), $t('Platos, vasos, sillas, cartas.'), 'TPC', 'f', 'cuanto', 'despojar', ['acumula'], $t('acumulación')],
      ['saturar', $t('Saturar'), $t('cargar hasta que no entre más'), $t('Había flores en la casa.'), $t('Flores en la mesa, en la cama, en los zapatos.'), 'TPCK', 'm', 'vacio', 'vaciar', ['satura'], $t('saturación')],
      ['acoplar', $t('Acoplar'), $t('que dos cosas se muevan juntas'), $t('Pasa el tren y hay ruido.'), $t('Cada vez que pasa el tren, tiemblan las tazas.'), 'CR', 'a', 'relaciones', 'desacoplar', ['acopla'], $t('acoplamiento')],
      ['superponer', $t('Superponer'), $t('poner una cosa sobre otra, y que se oigan las dos'), $t('Ella rezaba. Después puso la radio.'), $t('Ella rezaba; abajo, la radio daba el partido.'), 'CP', 'f', 'cuanto', 'aislar', ['superpone'], $t('superposición, solapamiento')],
      ['componer', $t('Hacer una sola cosa'), $t('juntar partes hasta que sean algo nuevo'), $t('Había un espantapájaros.'), $t('Un palo, dos trapos, un sombrero: alguien en el maizal.'), 'CG', 'a', 'relaciones', 'fragmentar', [], $t('composición, integración')],
      ['fundir', $t('Fundir'), $t('que dos cosas pasen a ser una'), $t('Se oían el mar y el motor.'), $t('Ya no sé cuál era el mar y cuál el motor.'), 'CZ', 'a', 'indeterminacion', 'dividir', [], $t('fusión')],
    ]],
    [$t('Separar'), [
      ['desacoplar', $t('Desacoplar'), $t('separar lo que iba junto'), $t('El reloj se paró, y nosotros también.'), $t('El reloj siguió. Nosotros, no.'), 'ZC', 'a', 'relaciones', 'acoplar', ['desacopla'], $t('desacoplamiento')],
      ['fragmentar', $t('Fragmentar'), $t('mostrar en pedazos lo que era entero'), $t('Un hombre subía la escalera.'), $t('Una manga. Un zapato. El ala del sombrero.'), 'C', 'a', 'cuanto', 'recomponer', ['fragmenta'], $t('descomposición')],
      ['dividir', $t('Dividir'), $t('que una cosa pase a ser dos'), $t('Desde ese día cambié.'), $t('Desde ese día hubo dos con mi nombre.'), 'CG', 'a', 'personajes', 'fundir', [], $t('escisión')],
      ['delimitar', $t('Poner un límite'), $t('decir hasta dónde llega algo'), $t('Vivíamos al lado de la avenida.'), $t('De ese lado, el ruido. De este, nosotros.'), 'CK', 'a', 'ambito', 'disolver', ['separa'], $t('delimitación')],
    ]],
    [$t('Cambiar el orden'), [
      ['reordenar', $t('Reordenar'), $t('cambiar el lugar de lo que hay'), $t('Había venido a quedarse, y se iba.'), $t('Se iba. Había venido a quedarse.'), 'CV', 'a', 'historia', '', ['permuta'], $t('permutación')],
      ['sustituir', $t('Sustituir'), $t('poner una cosa en el lugar de otra'), $t('Sacaron la cama.'), $t('Donde estaba la cama, un piano.'), 'ZUC', 'a', 'estructura', 'reponer', ['sustituye'], $t('sustitución')],
      ['reponer', $t('Reponer'), $t('devolver lo que faltaba'), $t('Volvió la luz.'), $t('Volvió la luz, y con la luz, la mesa.'), 'UPC', 'a', 'estructura', 'sustituir', ['repone'], ''],
      ['recomponer', $t('Recomponer'), $t('juntar otra vez los pedazos, quizás de otro modo'), $t('La foto estaba rota.'), $t('Cosió la foto por donde estaba rota.'), 'CV', 'a', 'estructura', 'fragmentar', ['recompone'], $t('reorganización, reconfiguración')],
      ['intercalar', $t('Intercalar'), $t('abrir un paréntesis en lo que venía'), $t('Volví tarde, sin que nadie me lo pidiera.'), $t('Volví (nadie me lo había pedido) tarde.'), 'ZC', 'a', 'sintaxis', 'encadenar', ['intercala'], ''],
    ]],
    [$t('Poner adentro'), [
      ['anidar', $t('Anidar'), $t('poner una cosa dentro de otra'), $t('Tenía una foto de mi padre.'), $t('En la foto, mi padre mira una foto.'), 'CR', 'f', 'relaciones', 'desplegar', [], $t('anidamiento, incrustación')],
      ['envolver', $t('Envolver'), $t('rodear una cosa con otra'), $t('Había una vela en la casa.'), $t('La noche alrededor de la casa, la casa alrededor de la vela.'), 'CR', 'f', 'ambito', 'despojar', ['encuadra'], $t('envolvimiento')],
      ['estratificar', $t('Poner en capas'), $t('dejar ver varios niveles, uno debajo de otro'), $t('La pared estaba recién pintada.'), $t('Pintura blanca; debajo, verde; debajo, el nombre de un chico.'), 'CP', 'f', 'relieve', '', [], $t('estratificación')],
      ['espejar', $t('Repetir en chico'), $t('que una parte tenga la forma del todo'), $t('La hoja era hermosa.'), $t('La hoja: un árbol en la palma de la mano.'), 'PC', 'f', 'recursos', '', [], $t('recursividad, estructura fractal')],
    ]],
    [$t('Dirigir la mirada'), [
      ['enfocar', $t('Enfocar'), $t('llevar todo a un punto'), $t('Tenía un saco con botones.'), $t('Un solo botón, rojo.'), 'KC', 'a', 'relieve', 'fondo', ['enfoca'], $t('focalización')],
      ['correr', $t('Correr a un costado'), $t('mirar justo al lado de lo importante'), $t('El casamiento fue hermoso.'), $t('Del casamiento recuerdo el perro de la vereda.'), 'KC', 'a', 'relieve', 'enfocar', [], $t('periferización')],
      ['elegir', $t('Elegir una'), $t('de todo lo que hay, quedarse con una cosa'), $t('Guardamos todo en cajas.'), $t('De la mudanza, salvó una cuchara.'), 'KZC', 'a', 'relevancia', 'multiplicar', [], $t('selectividad')],
    ]],
  ]],
  ['tra', 'T', $t('Trasladar'), $t('que algo pase de una cosa a otra'), $t('transferir'), [
    [$t('Llevar'), [
      ['mover', $t('Cambiar de lugar'), $t('poner algo donde no se lo espera'), $t('La cama estaba en la pieza.'), $t('Puso la cama en el patio.'), 'T', 'a', 'ambito', '', [], $t('desplazamiento')],
      ['conducir', $t('Llevar por un cauce'), $t('ir de una parte a otra paso por paso'), $t('El agua llegaba al limonero.'), $t('Del caño a la acequia, de la acequia al limonero.'), 'TK', 'a', 'transiciones', 'saltar', ['puente', 'avanza'], $t('conducción, canalización')],
      ['impulsar', $t('Impulsar'), $t('empujar hacia lo que sigue'), $t('Vamos, dijo.'), $t('Vamos, dijo, y'), 'TK', 'a', 'sintaxis', 'suspender', ['impulsa'], ''],
      ['circular', $t('Hacer circular'), $t('que algo dé la vuelta y vuelva'), $t('Tomábamos mate y nos reíamos.'), $t('El mate, la risa, el mate.'), 'TP', 'm', 'repeticion', 'contener', [], $t('circulación, recirculación')],
      ['alimentar', $t('Hacer que crezca solo'), $t('que lo que algo hace vuelva y lo agrande'), $t('Callaba mucho.'), $t('Cuanto más callaba, más había para callar.'), 'TRV', 'm', 'energia', 'gastar', [], $t('retroalimentación')],
    ]],
    [$t('Prestar'), [
      ['prestar', $t('Prestar una cualidad'), $t('que una cosa tenga lo que era de otra'), $t('La abuela tenía la voz áspera.'), $t('La abuela tenía mimbre en la voz.'), 'T', 'a', 'recursos', '', [], $t('transferencia')],
      ['traducir', $t('Pasar a otro sentido'), $t('que algo de un sentido se perciba con otro'), $t('Hacía mucho frío.'), $t('El frío sonaba a lata.'), 'TV', 'a', 'sentidos', '', [], $t('transducción')],
      ['trasponer', $t('Decirlo con otra cosa'), $t('llevar lo mismo a otro mundo'), $t('Ella repasaba sus recuerdos.'), $t('Lo que el río hace con las piedras, ella con los días.'), 'TP', 'a', 'recursos', '', [], $t('transposición')],
      ['refractar', $t('Hacer pasar por otro'), $t('que algo se vea a través de alguien'), $t('El río era ancho.'), $t('Contado por mi tío, el río era más ancho.'), 'TV', 'a', 'enunciacion', '', [], $t('refracción')],
    ]],
    [$t('Extender'), [
      ['contagiar', $t('Contagiar'), $t('que lo de uno pase al de al lado, y al siguiente'), $t('Todos tenían sueño.'), $t('Bostezó el perro, bostezó la casa, se durmió la calle.'), 'TR', 'a', 'emocion', 'aislar', [], $t('contagio, propagación')],
      ['irradiar', $t('Irradiar'), $t('que una cosa tiña lo que la rodea'), $t('Había una hornalla prendida.'), $t('Una hornalla, y la cocina entera fue azul.'), 'TK', 'a', 'valencia', 'absorber', ['irradia'], $t('irradiación, emisión')],
      ['ocupar', $t('Ocupar'), $t('avanzar sobre el lugar de otra cosa'), $t('La hiedra creció.'), $t('La hiedra ya tiene la mitad del cuarto.'), 'TC', 'a', 'ambito', 'vaciar', [], $t('colonización de un campo')],
      ['dispersar', $t('Dispersar'), $t('repartir hasta que no haya centro'), $t('Se fue de casa.'), $t('Un zapato en el pasillo, la voz en el patio, él en ningún lado.'), 'TC', 'a', 'ambito', 'concentrar', [], $t('dispersión, descentralización')],
      ['repartir', $t('Repartir'), $t('que lo de uno sea de varios'), $t('Todos heredaron su risa.'), $t('Cada hermano se llevó un pedazo de la risa.'), 'CT', 'a', 'personajes', 'absorber', [], $t('redistribución')],
    ]],
    [$t('Recibir'), [
      ['absorber', $t('Atraer todo'), $t('que una cosa se lleve la atención de las demás'), $t('La puerta estaba cerrada.'), $t('Nadie miraba otra cosa que esa puerta.'), 'TC', 'a', 'relevancia', 'irradiar', ['absorbe'], $t('absorción, centralización')],
      ['apropiar', $t('Hacer propio'), $t('que lo ajeno pase a ser parte'), $t('Me acostumbré a la casa.'), $t('Al mes, la casa tenía mi olor.'), 'TCV', 'a', 'relaciones', 'rechazar', [], $t('asimilación')],
      ['filtrar', $t('Dejar pasar'), $t('que entre un poco de afuera'), $t('Era día de feria.'), $t('Por la persiana, la feria.'), 'KT', 'c', 'ambito', 'clausurar', [], $t('permeabilidad, porosidad')],
    ]],
  ]],
  ['con', 'K', $t('Preparar el terreno'), $t('que cambie lo que puede pasar después'), $t('condicionar'), [
    [$t('Crear espera'), [
      ['preparar', $t('Preparar'), $t('hacer esperar algo que va a venir'), $t('Entró el invierno.'), $t('Dejó la puerta sin llave.'), 'K', 'a', 'tension', 'completar', ['prepara'], $t('preparación, espera')],
      ['sembrar', $t('Sembrar'), $t('dejar ahora, sin subrayarlo, lo que después va a importar'), $t('Al final sacó una llave.'), $t('Primer verso: una llave en el bolsillo. Último: la puerta.'), 'GPK', 'a', 'siembra', 'volver', [], ''],
      ['anticipar', $t('Anticipar'), $t('dejar ver algo de lo que todavía no llegó'), $t('Después hubo un temblor.'), $t('Esa tarde el vaso tembló solo.'), 'TK', 'a', 'foricidad', 'volver', ['anticipa', 'anuncia'], $t('anticipación')],
      ['ocultar', $t('Ocultar'), $t('guardar un dato, y que se note'), $t('Una vez me peleé con un amigo.'), $t('De lo otro no digo nada.'), 'KP', 'a', 'revelacion', 'revelar', ['oculta'], ''],
    ]],
    [$t('Abrir o cerrar el paso'), [
      ['entreabrir', $t('Dejar una puerta abierta'), $t('hacer lugar para otra cosa'), $t('Cerró y se fue.'), $t('Se fue. Dejó la puerta arrimada.'), 'KG', 'a', 'posible', 'clausurar', [], $t('apertura, disponibilidad')],
      ['clausurar', $t('Cerrar el paso'), $t('que no se pueda entrar ni salir'), $t('Nunca entrábamos en esa pieza.'), $t('Esa pieza no figura en la casa.'), 'KZ', 'a', 'posible', 'entreabrir', [], $t('clausura, impermeabilidad')],
      ['facilitar', $t('Sacar lo que estorba'), $t('que algo se vuelva más fácil'), $t('Pudimos entrar.'), $t('Alguien había corrido la piedra del portón.'), 'ZK', 'a', 'actantes', 'impedir', [], $t('facilitación')],
      ['impedir', $t('Impedir'), $t('que algo a punto de pasar no pase'), $t('No canté.'), $t('Iba a cantar. Entró el padre.'), 'KZ', 'a', 'actantes', 'facilitar', [], $t('inhibición')],
      ['restringir', $t('Achicar las opciones'), $t('dejar menos salidas'), $t('No sabía por dónde salir.'), $t('Una sola puerta, y la llave del otro lado.'), 'KZ', 'a', 'posible', 'bifurcar', [], $t('restricción')],
      ['condicionar', $t('Poner una condición'), $t('que una cosa dependa de que pase otra'), $t('Te voy a escribir.'), $t('Si florece, te escribo.'), 'KR', 'a', 'modalidad', '', [], $t('condicionamiento')],
    ]],
    [$t('Preparar a quien lee'), [
      ['afinar', $t('Afinar el oído'), $t('que algo chico se note'), $t('El pan crecía.'), $t('Se callaron todos. Se oía crecer el pan.'), 'ZK', 'a', 'sentidos', 'acostumbrar', [], $t('sensibilización')],
      ['acostumbrar', $t('Acostumbrar'), $t('repetir algo hasta que ya no se note'), $t('Cerca de casa pasaba el tren.'), $t('Pasaba el tren, y nadie levantaba la vista.'), 'PK', 'm', 'repeticion', 'extranar', [], $t('habituación')],
      ['releer', $t('Hacer releer'), $t('que algo de ahora le cambie el sentido a lo de antes'), $t('Dejabas la radio prendida.'), $t('Ahora entiendo para quién dejabas la radio prendida.'), 'RK', 'a', 'foricidad', 'anticipar', [], $t('resignificación')],
      ['indecidir', $t('Dejar sin decidir'), $t('que pueda ser una cosa o la otra'), $t('El viento cerró la puerta.'), $t('Alguien, o el viento, cerró.'), 'GKP', 'f', 'indeterminacion', 'cumplir', [], $t('indeterminación')],
    ]],
    [$t('Llegar al límite'), [
      ['umbral', $t('Llevar al borde'), $t('que falte apenas un poco'), $t('El vaso estaba lleno.'), $t('El vaso, lleno. Una gota más.'), 'VK', 'f', 'tension', 'desbordar', [], $t('umbral')],
      ['reglar', $t('Cambiar las reglas'), $t('que desde acá todo ande de otro modo'), $t('Después de la mudanza todo fue distinto.'), $t('Desde la mudanza, los relojes andan para atrás.'), 'KV', 'a', 'transiciones', 'conservar', ['gira'], $t('cambio de régimen, cambio de marco')],
    ]],
  ]],
  ['ces', 'Z', $t('Sacar y terminar'), $t('que algo deje de estar o de pasar'), $t('cesar'), [
    [$t('Cortar'), [
      ['interrumpir', $t('Interrumpir'), $t('cortar lo que venía'), $t('Yo estaba hablando del mar.'), $t('Yo decía que el mar… Sonó el teléfono.'), 'Z', 'a', 'transiciones', 'prolongar', ['interrumpe'], $t('interrupción')],
      ['saltar', $t('Saltar'), $t('pasar a otra cosa sin puente'), $t('Llovía, y por eso pensé en mi hermana.'), $t('Llovía. Mi hermana tiene ocho años.'), 'ZU', 'a', 'fluidez', 'encadenar', [], $t('discontinuidad')],
      ['cerrar', $t('Cerrar'), $t('terminar, resuelto o abierto a propósito'), $t('Y así fue todo.'), $t('Desde entonces, la luz queda prendida.'), 'ZP', 'a', 'estructura', 'fundar', ['cierra'], $t('clausura')],
      ['airear', $t('Dar aire'), $t('ofrecer un descanso'), $t('Y siguieron llegando visitas.'), $t('Se fueron las visitas. Un rato, nada.'), 'ZP', 'a', 'pausas', 'saturar', ['respira'], $t('reposo')],
    ]],
    [$t('Sacar'), [
      ['quitar', $t('Restar'), $t('sacar algo, para que lo demás se oiga'), $t('La casa estaba igual.'), $t('La misma casa, sin la radio.'), 'Z', 'a', 'cuanto', 'sumar', ['quita'], $t('sustracción')],
      ['silenciar', $t('Silenciar'), $t('hacer callar lo que venía sonando'), $t('El río hacía ruido.'), $t('Y de pronto dejó de oírse el río.'), 'Z', 'a', 'sonido', 'resonar', ['silencia'], ''],
      ['omitir', $t('Omitir'), $t('dejar un hueco donde tendría que haber algo'), $t('Éramos cinco y faltaba uno.'), $t('Éramos cinco. Puso cuatro platos.'), 'ZK', 'a', 'implicito', 'nombrar', ['omite'], $t('ausencia')],
      ['aislar', $t('Aislar'), $t('dejar una cosa sola'), $t('Había guantes, bufandas y un banco.'), $t('Queda un guante en el banco.'), 'ZC', 'a', 'cuanto', 'superponer', ['aisla'], ''],
      ['despojar', $t('Despojar'), $t('quitar hasta dejar lo justo'), $t('Una mesa grande de madera, con un mantel bordado.'), $t('Una mesa.'), 'ZP', 'a', 'cuanto', 'acumular', ['despoja'], ''],
      ['vaciar', $t('Vaciar'), $t('sacar todo lo que había'), $t('Se mudaron.'), $t('Se llevaron los muebles y quedó la forma de los muebles.'), 'Z', 'a', 'vacio', 'saturar', [], $t('vaciamiento')],
    ]],
    [$t('Dejar que se vaya'), [
      ['apagar', $t('Apagar de a poco'), $t('que algo se vaya yendo'), $t('Se hizo de noche.'), $t('Menos luz, menos calle, menos.'), 'VZ', 'a', 'energia', 'intensificar', ['apaga'], $t('disipación, extinción')],
      ['disolver', $t('Disolver'), $t('borrar los bordes de algo'), $t('Había niebla en el puente.'), $t('Con la niebla, el puente fue una opinión.'), 'CZ', 'a', 'indeterminacion', 'delimitar', [], $t('disolución')],
      ['gastar', $t('Gastar'), $t('que de tanto usarse pierda fuerza'), $t('Repetí tu nombre.'), $t('Dije tu nombre hasta que fue un ruido.'), 'PVZ', 'm', 'repeticion', 'reavivar', [], $t('fatiga, agotamiento')],
    ]],
  ]],
];

export const FAM_OPE = TABLA.map(([k, s, n, d, t, gs]) => ({ k, s, n, d, t, gs: gs.map(([gn, xs]) => ({ n: gn, ks: xs.map((x) => x[0]) })) }));
const POR_LETRA = Object.fromEntries(FAM_OPE.map((f) => [f.s, f.k]));
export const OPERACIONES = TABLA.flatMap(([fam, , , , , gs]) => gs.flatMap(([, xs]) => xs.map(([k, n, d, antes, luego, de, clase, p, contra, f, t]) => ({ k, n, d, antes, luego, de, con: [...de].map((s) => POR_LETRA[s]), clase, p, contra: contra || null, f, t, fam }))));
export const OPERACION = Object.fromEntries(OPERACIONES.map((x) => [x.k, x]));
/** La operación que le corresponde a cada función ya marcada: así, lo marcado en Función también cuenta en el análisis. */
export const DE_FUNCION = Object.fromEntries(OPERACIONES.flatMap((x) => x.f.map((f) => [f, x.k])));
/** Las flechas y vínculos que ya dicen una operación. [clave del lazo o del tipo]: [en la parte de donde sale, en la parte adonde llega] */
export const DE_FLECHA = { sie: ['sembrar', 'volver'], pre: [null, 'transformar'], res: ['preguntar', 'responder'], pos: ['preparar', 'cumplir'], rev: ['ocultar', 'revelar'], vac: ['vaciar', 'saturar'] };

/** Las operaciones marcadas en un verso entero o en algo que está adentro de él. */
export const operacionesVerso = (l, ws, d) => [...new Set((d.opes || []).filter((q) => OPERACION[q.k] && (q.u?.v ? q.u.v.length === 1 && q.u.v[0] === l.id : q.u?.w?.length && q.u.w.every((w) => ws.some((x) => x.id === w)))).map((q) => q.k))];

const plano = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
/** Las que dicen eso en su nombre, en lo que hacen o en la teoría; primero, las que lo llevan en el nombre. */
export function buscaOpe(t) {
  const q = plano(t.trim()); if (!q) return [];
  const van = OPERACIONES.map((x) => ({ x, r: plano(x.n).startsWith(q) ? 0 : plano(x.n).includes(q) ? 1 : plano(x.t).includes(q) ? 2 : plano(x.d).includes(q) ? 3 : 9 }));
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
