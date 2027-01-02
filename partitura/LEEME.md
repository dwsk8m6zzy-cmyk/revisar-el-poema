# Partitura (prototipo)

Revisar un borrador como se edita una canción por pistas: el tiempo va de izquierda a derecha, una columna por sílaba, y cada capa del poema tiene su carril (*carril* en la pantalla, donde se trabaja; *capa* en la teoría). Es un experimento separado de Revisar el poema; toma de allí la paleta, las tipografías y el vocabulario.

**Qué se quiere probar.** Si al cambiar una palabra el poeta mira los otros carriles y eso influye en su decisión.

En pantalla va el nombre corriente; el término de la teoría, entre paréntesis en esta tabla, aparece al abrir el carril («En teoría se llama…»). Los nombres están en `NOMBRES` (`capas.js`) y los términos en `TEORIA` (`glosas.js`). En el código y en lo guardado siguen las claves técnicas.

| Carril | De dónde sale |
|---|---|
| Palabras | el poema; cada verso guarda su original y sus variantes |
| Métrica | automática (sílabas, sinalefas, acentos); el poeta corrige |
| Sonido | automática: ecos de consonantes y vocales tónicas, en pronunciación rioplatense |
| Sintaxis | automática, según la puntuación: frases, pausas y versos donde la frase sigue |
| Clase de palabra, Función en la oración, Modalidad oracional, Voz activa o pasiva, Foco y tema | la gramática, por menús: ver «Gramática» |
| Repetición | automática: palabras que vuelven iguales o variadas, y anáforas |
| Campos de sentido (isotopías) | las marca el poeta, con nombre, valor (positivo o negativo) y fuerza, con grado |
| Relaciones | el poeta une dos palabras: causa y efecto, condición, finalidad, transformación, parte y todo, oposición, semejanza |
| Historia | por verso: momento de la historia (orden) y velocidad (detenido, lento, a la par, acelerado) |
| Voz | por verso: persona gramatical (se agrega) |
| Intensidad | emocional; dos curvas dibujadas a mano: lo que busco y lo que oigo |
| Ánimo (valencia) | por palabra: ⊕, ⊖ o 0. Neutra es una decisión; sin marcar (∅) es que falta escucharla |
| Concreto o abstracto (densidad semántica) | por palabra: ● concreta, ⊙ cargada (saturación), ○ abstracta |
| Sorpresa | por palabra: inesperada, abierta, esperada |
| Necesidad | por palabra: necesaria, favorece, prescindible |
| Cruces | automático: cuántos carriles a la vista cambian al entrar en cada verso |
| Pregunta y respuesta | flecha entre dos partes distintas: una propone y otra le contesta; cómo responde |
| Discrepancia y conciliación | flecha de lo que no encaja a lo que lo acomoda; cómo se concilia |
| Inercia y tendencia | por palabra o por parte: reposo o movimiento, y con el grado, cuánto tira a dejar de estar así (0 es inercia). Según la dinámica de fuerzas de Talmy |
| Emociones | por palabra o por parte: ocho simples con tres grados y sus 28 compuestas (rueda de Plutchik); el color dice cuál y la altura, cuánta |
| Siembra y cosecha | flecha de lo que se pone a lo que después lo necesita; si la siembra queda a la vista o desapercibida |
| Problema y solución | flecha del problema a lo que se hace con él: lo soluciona, solo en parte, trae otro problema, no alcanza |
| Posibilidad y resultado | flecha de lo que puede pasar a lo que resulta: se cumple, se evita, se desvía o queda en suspenso |
| Presentación y transformación | flechas de lo que aparece a cada vez que vuelve transformado; el grado de la flecha dice cuánto |
| Ocultamiento y revelación | flecha de lo que se guarda a lo que lo muestra; cómo se revela |
| Vacío y saturación | flecha del antes al después: algo se llena, se satura, se vacía o se invierte |
| Anticipo y retoma (foricidad) | por palabra: → anticipa (catáfora) o ← retoma (anáfora gramatical), con destino o abierta; o fuera del texto (exófora). La que anticipa se cumple, se desvía o queda abierta |
| Relevancia | por palabra, con grado. Es independiente de la intensidad |
| Figura y fondo | por palabra: figura, plano medio, fondo (figura y fondo) |
| Subtexto | por palabra: dicho, sugerido, callado |
| Implícito | fichas escritas por el analista y sostenidas por una palabra: ⟦ ⟧ presuposición (abajo), → implicatura y cf. alusión (arriba). Propone posibles inductores de presuposición. *Tres textos* lo muestra en columnas: ya estaba, dice, se desprende |
| Pausas | se lee sola: puntuación, cortes de verso sin pausa y blancos |
| Describe o narra (dinámica) | por palabra: describe o narra |
| Personajes | por palabra o por parte: quién o qué aparece (persona, voz, animal, cosa, naturaleza, idea) y dónde vuelve, aunque cambie de nombre. En teoría, el actor |
| Actantes | las funciones sintácticas del relato (Greimas), que no son los personajes: un personaje puede cumplir varias; una misma parte (palabra, frase, verso…) puede cumplir varias en el mismo microrrelato, cada una con su intensidad |
| Qué hace al decir (acto de habla) | por verso, en dos subcapas: la forma de la oración, que se lee sola, y el acto |
| Transiciones | entre dos versos, a ⇀ b. Propone pares según las marcas de otros carriles |
| Intención | por verso: mostrar, establecer problema, descargar afecto… |
| Quien lee (lector) | por verso: estado y pensamiento de un lector posible |
| Certeza y deseo (modalidad) | por palabra: saber, creer, querer, poder, deber |
| Literal o figurado (figuración) | por palabra: literal, figurada, doble |
| Función (función compositiva) | por verso, y también por palabra, grupo de palabras, grupo de versos o estrofa. Veinte funciones esenciales en cinco preguntas: camino (abre, transita, culmina, cierra), idea (establece, conserva, transforma, contrasta), tensión (prepara, intensifica, suspende, completa), alcance (concentra, expande, retorna, anticipa) y cantidad (suma, resta, sustituye, reordena). Una parte responde a lo sumo una vez cada pregunta, porque son independientes: un verso puede abrir y preparar, cada una con su grado. Cuando algún verso responde más de una, el carril muestra un renglón por pregunta, con los lugares libres a la vista. En los datos, la primera función de un verso está en `l.fun` y las demás en `doc.funs`. Al elegir una aparecen sus matices (58 en total: responde, cumple o revela son maneras de completar) y su equivalente en una fuga y en la retórica. Cada función tiene un par, para unir dos partes con una flecha: prepara y resuelve, establece y desarrolla, conserva y transforma… El catálogo, con una glosa y un ejemplo por función, está en `funciones.js` |
| Operaciones (operadores) | por verso, y también por palabra, grupo de palabras o estrofa; varias en la misma parte. Función dice para qué está el verso; Operaciones, qué se le hizo al material para llegar a él. Un renglón por familia presente. Ver «Operaciones», más abajo |
| Inicio, medio y final | por verso. Un inicio o un final que no están en el primer o el último verso se marcan igual |
| Núcleo y adjuntos | por palabra, grupo o verso: núcleo, complemento, lo que va antes, lo que va después, prescindible |
| Densidad (densidad informativa) | automática: cuántas cosas distintas nombra cada verso y, con campos y personajes marcados, qué entra, qué sigue y qué calla |
| Lugares fuertes (posiciones prominentes) | automática, de 0 a 5: acento, comienzo y final de verso y de estrofa, pausa. Convención propia. Se cruza con Relevancia |
| Nexos | automático, por lista de palabras: subordinante, coordinante, preposición, marcador |
| Recursos | por palabra: metáfora, comparación, metonimia, personificación, sinestesia, antítesis, hipérbole, elipsis |
| Rima | automática: finales que se responden, consonante o asonante |
| Cadencia | automática, según la puntuación: la voz sube, baja o queda en el aire; final agudo, llano o esdrújulo |
| Tensión y relajación | por verso: tensa, sostiene, relaja; la línea suma; el panel dice qué pares siguen abiertos |
| Extensión | automática: ancho del verso en la página. Es el margen derecho, girado |
| Tamaño (escala) | por palabra: grande (macro) o mínima (micro) |
| Afuera o adentro (ámbito) | por palabra: afuera o adentro |
| Perfil | reúne varias capas en una curva: lado del eje, valencia; distancia al cero, intensidad; sombreado o rayado, densidad; arcos, causa y efecto. Se eligen las capas. Arrastrar un punto escribe valencia e intensidad |
| Línea de lectura | se calcula con las isotopías y las relaciones: el hilo que salta de una isotopía a otra. Un salto con relación marcada entre los dos lados está integrado; los demás se muestran con un signo de pregunta y se tocan para unirlos |
| Desvío | por palabra: norma, desvío, singular |
| Preciso o vago (indeterminación) | por palabra: precisa, vaga, ambigua, enigma |
| Fluidez | automática, entre dos versos: qué continúa y qué se corta en la frase, el sentido, el sonido, la página y el relato |
| Sentidos | por palabra: vista, oído, tacto, olfato, gusto, movimiento (se agrega) |

«Escuchar» toca la prosodia: golpe grave en los acentos, un tono por vocal, volumen según la intensidad, tercera mayor o menor según la valencia. No lee las palabras.

**El poema entero.** Arriba, una franja muestra todos los carriles a la vez, un renglón por carril y un trazo por marca; el recuadro es lo que se ve en la mesa, y arrastrarlo la mueve. La flecha de la derecha la agranda o la achica.

**Sumar.** Cada zona ofrece los carriles que no están a la vista; la cabecera de cada carril deja un solo botón, con el resto adentro.

**El color.** El fondo es neutro y cada color dice algo. El negro macizo queda para dos cosas: la palabra elegida y el botón que conviene tocar ahora; una opción puesta lleva fondo suave y borde (`--elegido`). La franja del poema entero va a media tinta, para que mande el verso. En la Red, los vínculos de la palabra elegida van adelante y los demás quedan de fondo.

**Dos vistas del mismo poema.** «Guiada» y «Completa», con un botón para ir y volver. La guiada es la puerta de entrada: la primera vez se abre sola; quien ya usaba Partitura sigue entrando por los carriles. Cada gesto se explica la primera vez que se entra a un carril que lo usa, y no vuelve (`ui.gestos`).

**El recorrido.** La primera vez que se entra a cada vista se ofrece un recorrido: una luz con borde amarillo muestra un lugar por vez, lo demás queda en una sombra suave y dos renglones dicen para qué sirve. Se avanza con «Siguiente», con un toque en la sombra, con Enter o con la flecha; se vuelve con la flecha; se sale con «Cerrar» o Escape. En la guiada son siete pasos. En la completa se elige entre «Lo principal» (diez pasos) y «Ver todos»; al terminar lo principal, «Ver el resto» sigue con los demás. No insiste: quien dice «Ahora no» ya no lo ve, y el botón «?» («Ayuda» dentro de «Más», en el teléfono) lo repite. Se recuerda en `partitura-recorrido`. Un botón nuevo se suma con un renglón en `PASOS`.

**Los carriles, de a uno.** El botón «?» abre un menú: lo principal, todos los botones o los carriles de un nivel. Cada nivel muestra los que suma al anterior (8, 26, 17 y 13). Cada carril aparece solo, sobre el poema de ejemplo: qué mira, cómo se lee, qué preguntarse y qué significa cada marca. Se puede saltar a otra familia, cerrar y seguir otro día donde quedó (`partitura-carriles`). Al subir de nivel por primera vez se ofrece conocer lo nuevo. Mientras dura, `prestado` guarda aparte el poema y la pantalla de quien escribe, y `guardar()` no escribe nada.

**Vista guiada.** El poema entero, una pregunta por vez y un dibujo que aparece al costado.

- La primera pregunta («¿Cuál es la palabra más fuerte?») aparece sola. Después viene el menú: doce preguntas en cuatro grupos (la fuerza, el camino, la imagen, lo que no se dice).
- Tocar marca una palabra; deslizar de costado marca varias, sin esperar; hacia arriba o abajo, recorre el poema; pasar de nuevo por encima borra. Con el teclado: flechas para moverse y Mayúsculas con flechas para subrayar.
- La ley que sostiene la pregunta se dice recién después de responder, en una oración; «¿De dónde sale esto?» cuenta el resto.
- El dibujo muestra dos capas como mucho; las anteriores quedan en chico, al pie. «Ver todo junto» las reúne y, si son más de tres, pone cada grupo en su columna.
- «Verlo en los carriles» deja a la vista solo los carriles de lo que se respondió.
- No hay dos copias: cada respuesta se escribe en su carril y se lee de ahí. Las marcas que ya trae el poema de muestra no cuentan como respuestas, y se van con la primera respuesta de ese carril (`ajena` y `vaciarla` en `guiada.js`). `doc.guia.hechas` guarda en qué orden se respondió.
- Mientras está abierta, los carriles no se dibujan (`guiando` en `app.js`): se ponen al día al salir.

**Tus costumbres.** En *Mis poemas*, con dos poemas propios o más: qué operaciones se usan casi siempre, cuáles no se probaron y cómo suelen terminar. Ofrece probar una que falta.

## Mover los carriles

Dos carriles juntos se comparan mejor que dos separados. Cualquier carril se mueve a cualquier lugar: se arrastra desde su cabecera (en el teléfono, desde los puntos de la izquierda), se usan las flechas, o en su panel se elige **Comparar con…** y el otro viene a quedar debajo.

- Al mover el primero, lo que está a la vista pasa a ser un orden propio, con nombre y sin las divisiones por capas. Puede haber varios. Se guardan y valen para todos los poemas.
- **Volver al orden de lectura** repone el orden de siempre: forma, existencia, valor. El propio queda en la lista de arriba.
- Entre un carril y el siguiente, una franja muestra en qué versos cambian los dos y en cuáles uno solo. Al tocarla se ven los dos verso por verso.
- La palabra elegida se marca de arriba abajo en todos los carriles.

**Subir y bajar un valor.** Con dedo o lápiz: mantener apretada una marca (un cuarto de segundo) y subir o bajar; al lado del dedo aparece una escalera con todos sus pasos. En la columna elegida vale también para lo que está sin marcar. Deslizar enseguida siempre recorre la mesa y no cambia nada; lo mismo rige para los puntos del Perfil. Con la capa fijada («Marcar») o con mouse no hace falta esperar.

**Deshacer con dos dedos.** Un toque breve con dos dedos, sin moverlos, deshace lo último. No vale si se acaba de usar el lápiz, por si es la palma. La hoja *Gestos* (en Explorar y al pie de la mesa) reúne todos.

- Lo que solo aumenta (relevancia, intensidad, figura y fondo, sorpresa) sube desde «sin marcar», y bajando del todo vuelve a quedar sin marcar.
- Lo que tiene dos lados (ánimo, tensión, foricidad, escala, adentro y afuera, narra y describe) parte del neutro y va hacia arriba o hacia abajo.
- Lo que no tiene orden (un recurso, un sentido, un papel) primero se elige con un toque; después deslizar cambia cuánto.
- En un carril abierto, la palabra marcada se lleva de un renglón a otro.
- Con dedo o lápiz, un carril se levanta desde su nombre o desde un lugar sin valores. Escape, o volver al punto de partida, deja todo como estaba.

**Zoom.** La letra, su casilla y el recuadro de la palabra elegida cambian juntos. De cerca se lee por sílabas; de lejos, por palabras enteras. Una palabra que no entra se angosta un poco en vez de salirse.

## Marcar, Busco y Oigo

**Marcar.** Cada capa que se marca a mano tiene un botón en su cabecera que deja el lápiz en ella. Mientras está encendido, todo lo que se hace en esa capa marca y el poema no se mueve; las demás capas, a media luz, solo se recorren. Una por vez. Se suelta con el mismo botón, con Escape o al abrir otra vista.

- Hacia arriba o abajo, el valor sube o baja, en cualquier palabra y sin elegirla antes. De costado, la marca de la primera parte se repite en las que se tocan; todo el recorrido se deshace de una vez.
- En Relaciones, Función, Anticipo y retoma y las demás parejas la flecha sale enseguida, sin sostener.
- Para recorrer: otra fila o dos dedos juntos. Si se marca con lápiz, el dedo recorre también en la capa fijada.
- Las capas que la aplicación calcula sola (métrica, rima, sonido) no tienen botón.

**Busco y Oigo.** En Intensidad, Ánimo, Tensión, Relevancia, Función y Subtexto hay dos botones en lugar de uno: lo que quise que hiciera y lo que hace cuando lo leo. Cada uno guarda sus propias marcas y también deja el lápiz en la capa. Mientras se marca uno, el otro no se ve, para oír el verso sin la intención delante. En reposo, lo que se busca se ve en línea cortada y lo que se oye, llena. Lo marcado antes de que existieran los dos queda como lo que se oye, y es lo que usan Perfil, Comparar, Red y Leer. En un texto ajeno solo se marca lo que se oye.

**Distancia.** Aparece cuando hay algo marcado de las dos maneras. Deja a la vista los lugares donde no coinciden: otra cualidad, o un grado que se separa dos puntos de diez o más. En cada uno se elige: cambiar el verso, buscar lo que se oye o dejar las dos. Lo que se dejó vuelve a contarse si una de las dos cambia.

## Explorar

**Preguntas.** Es lo primero que se ve en Explorar. Diez recorridos (dónde está el centro, qué sobra, cómo termina, qué cambia, cómo se hace la imagen, cómo suena, quién sostiene la acción, por dónde crece, qué verso sostiene a los demás, cómo está hecho) piden dos o tres marcas cada uno, muestran solo los carriles que hacen falta y dicen cuánto falta por marcar. «Volver a mis carriles» deja la mesa como estaba.

**Lo que aparece.** Junto a la pregunta, hasta unas pocas observaciones que salen de cruzar marcas (figura con tensión, ánimo que pesa donde la tensión sube, final sin cierre). Nombran el lugar y devuelven una pregunta: nunca dicen si está bien o mal. Tocar una lleva al verso.

**Operaciones.** El menú completo: 218 operaciones en nueve familias, agrupadas por la pregunta que responden. *¿Qué hago?* Presencia (¿está o no está?), Identidad (¿sigue igual o cambia?), Relación (¿qué tiene que ver con qué?) y Condición (¿qué se vuelve posible, y cuánto?). *¿Hacia dónde empuja?* Fuerza (¿cuánto pide cada cosa, y para qué lado?). *¿Dónde?* Lugar (¿dónde va, y con qué papel?) y Carriles (¿cómo van los carriles entre sí?). *¿Qué función cumple?* Expectativa (¿qué se abre y cómo se cierra?). *¿A quién le pasa?* Quien lee (¿qué le pasa a quien lee?). Aparte, Proceso (inventar, organizar, revisar, evaluar) no se marca en el poema: lleva a la herramienta que corresponde. Se busca por el nombre, por lo que hace o por el término de la teoría. Tiene dos modos:

- *Para componer*: se elige una y aparece un antes y un después, con qué se hace, su contraria y el carril donde se ve. «Probarla en el verso» abre una variante nueva y deja a la vista lo que se está probando; el original queda como estaba. «Proponeme una» elige entre las familias que el poema usa menos.
- *Para analizar*: se tocan las que se reconocen en la parte elegida. Al lado, con qué está hecho el poema: cuántas de cada familia, cuáles faltan y el recorrido verso por verso. Tocar una alumbra dónde está. Cuenta también lo marcado en Función y en las flechas (`DE_FUNCION` y `DE_FLECHA`).

Todo se hace con cinco pares de base (`BASE`): activar y desactivar, mantener y cambiar, vincular y desvincular, unir y separar, condicionar y liberar. Condicionar lleva siempre un grado (`GRADOS`): exigir, favorecer, habilitar, restringir, impedir; en las fórmulas, cada grado tiene su letra. Poner una regla es mantener una condición. En la ficha de cada operación, «Se hace con» lo dice en palabras; la fórmula queda en «En teoría», con dos signos: ⊳ (luego) y ∥ (a la vez). Demorar, por ejemplo, es favorecer ⊳ mantener ⊳ activar. El orden importa. Las fórmulas y parte de los nombres son una propuesta para discutir, no un resultado. Las claves `k` de las operaciones no cambian aunque cambie su nombre o su familia: los poemas guardados siguen abriendo. Lo marcado está en `doc.opes` (`{ id, u: parte, k: operación }`).

**Efectos.** Mira todos los carriles a la vez, en el poema o en una estrofa. Cuatro miradas:

- *Observar*: cómo se mueve cada carril (se sostiene, sube, baja, cima, valle, va y viene, salto) y cómo van juntos (juntos, al revés, uno sigue al otro, uno queda quieto, cada uno por su lado, entran de a uno, el final vuelve al principio). Cada configuración se puede marcar como operación en esos versos. Lo que apenas se mueve cuenta como quieto: el umbral de cada carril está en `series`.
- *Quien lee*: una columna por verso. Arriba, la atención que queda (barra) y lo que el verso pide (punto); debajo, qué hay que recordar, qué se espera, quién sabe más y si lo que pesa llega. Tocar un verso lo dice en palabras y propone tres operaciones; «Dónde mirar» reúne hasta cuatro lugares. Es una estimación (`quien.js`): la atención baja con los versos cargados y vuelve con los llanos y los blancos. Anda sin marcas; con Relevancia, Intensidad y las flechas, dice más.
- *Evaluar y decidir*: dieciséis efectos (expectativa, suspenso, sorpresa, asombro, alivio, calma, vértigo, extrañamiento, reconocimiento, todo cambia al final, epifanía, ternura, melancolía, plenitud, inquietud, resonancia). Cada uno dice sus condiciones, cuál ya está y en qué versos, cuál no aparece y cuál falta marcar para saberlo; y qué operaciones lo producen. La decisión se escribe entera (qué, dónde, cuánto y para qué), se prueba en una variante o se anota. «Lo busco» y «Lo siento» quedan en `doc.efe`. Las condiciones son un indicio: si se siente, lo dice quien lee.
- *Crear una forma*: se elige cómo se mueve cada carril, o se parte de la forma que suele tener un efecto; dice qué dibujan juntos y la deja como Busco, en línea cortada, sin tocar lo que se oye.

**La espera.** Las flechas que hacen esperar (siembra, posibilidad, problema, pregunta, ocultamiento y los anuncios hacia adelante) se despliegan en dos datos más: qué se espera saber (qué, quién, cuándo, cómo, por qué) y quién lo sabe ya (nadie, solo quien lee, solo alguien del poema, todos). Están en la flecha, como `que` y `sabe`.

**Qué produce.** Verso por verso, la cadena entera: qué se hizo (Operaciones), para qué está (Función) y qué pasa con la tensión. Donde no van para el mismo lado, pregunta.

**Probar.** Ejercicios breves, con un antes y un después, para buscar un efecto, y preguntas que llevan al carril donde se responden.

**Notas.** Comentarios de quien acompaña, sobre una palabra, un verso o el poema, con firma. Viajan en la copia del poema: quien la recibe la abre desde *Mis poemas* y, si es el mismo poema, las notas se suman sin tocar lo suyo. Cada nota se marca resuelta o se quita. Volver a un avance no las borra.

**Más herramientas** abre las demás pestañas de Explorar.


El poema como grafo: las palabras son vértices; relaciones, isotopías, repeticiones, rimas y ecos son vínculos.

- **Filtrar**: una posición (primeras palabras, extremos de verso, primer verso de estrofa…) y una condición (un campo, una valencia, un vínculo), o todo menos eso.
- **Caminos**: el más corto entre dos palabras, por búsqueda en anchura. Todos los pasos cuentan igual.
- **Nudos e islas**: palabras con más vínculos, puentes (vértices de corte), componentes y palabras sueltas.
- **Actividad, Cruces, Van juntos**: qué carril cambia más, dónde cambian varios y qué pares cambian juntos (índice de Jaccard sobre los versos con cambio) o se alternan.
- **Formas**: cada carril como una sucesión de letras (abab, abba, aba), por estrofa, y qué pasa entre un verso y el siguiente: repetición, inversión, neutralización, aparición, aumentación, disminución, diversión. Señala los carriles que dibujan la misma forma y los valores sin usar.
- **Refuerzo**: en cada verso con tensión marcada, si la extensión y las pausas interiores la refuerzan o le hacen contraste.

**Red** muestra las palabras en círculo, en el orden del texto. Qué cuenta como cambio en cada carril está en `QUE_CAMBIA` (`grafo.js`); los carriles sin marcas no entran en la cuenta.

**Perfil** tiene dos modos. *Recorrido*: el texto en el eje horizontal. *Plano*: un parámetro en cada eje, por ejemplo intensidad y relevancia. Los dos aceptan los filtros de Explorar.

**Orden.** Arriba, las palabras. Debajo, tres zonas que forman una unidad y, aparte, en gris, una síntesis que las reúne: *Forma* (cómo está compuesto), *Existencia* (cómo suena y cómo se ve), *Valor* (qué significa y cuánto importa). Cada zona reúne capas; la capa, carriles; el carril por palabra se abre en subcarriles, uno por valor. El orden está en `ZONAS` (`capas.js`).

**Escala única.** Una marca es una cualidad y un grado. El grado se guarda siempre de 0 a 10 y se dice de tres maneras, a elección: nada, bajo, medio, alto; 0 a 3; 0 a 10. Tramos: 0 nada (neutro, en los carriles con dos lados); 1 a 3 bajo; 4 a 6 medio; 7 a 10 alto. Cambiar la manera de decirlo no cambia lo guardado.

- *Escalones* (sorpresa, necesidad, figura y fondo, subtexto, desvío): sus tres nombres son bajo, medio y alto.
- *Polos* (valencia, foricidad, dinámica, escala, ámbito, tensión): dos direcciones que se tocan en el 0.
- *Clases* (recursos, sentidos, modalidad, densidad, actantes, relaciones, función…): cualquiera admite grado.
- En todos, la fila muestra la escala entera desde el 0. En los polos, elegir 0 es pasar a neutro.
- Sin marcar (∅) no es 0: falta escuchar. Una cualidad sin grado cuenta como medio.
- Lo que se cuenta (sílabas, versos, parecido en %) no usa esta escala.

**Medida de la columna.** Al lado de «Palabras» se elige con qué unidad se mira. Hay dos familias que conviven: la de la lengua y la de la página.

| Medida | Qué abarca |
|---|---|
| Palabra | una sola |
| Sintagma | palabras que van juntas: «la casa», «a la noche» |
| Cláusula | una parte de la oración, entre pausas o conectores; ahí entran la subordinada y la coordinada |
| Oración | hasta el punto, aunque ocupe varios versos |
| Verso | el renglón entero |
| Estrofa | de un blanco a otro |
| Poema | de principio a fin |

Al elegir la llegada de una flecha hay una más, *Varias*: palabras seguidas o salteadas que juntas son una sola parte. Los dos bordes de la columna también se estiran a mano, palabra por palabra, a través de los versos. Lo que se marca vale para la unidad entera. Una celda ancha tiene una sola marca; si la unidad está mezclada, se ven sus palabras. Está en `unidades.js`.

**Planos: cada escala por su lado.** Una marca pertenece a una parte en su escala, no a las palabras que la forman. «hilo» puede ser figura dentro de un verso que es fondo, y ese verso puede estar en una estrofa que es figura: son tres marcas y ninguna cancela a otra. Dentro del carril, cada nivel tiene su línea, como en un pentagrama: poema, estrofa, verso, oración, cláusula, sintagma, palabra, de la parte más larga a la más corta. En cada línea hay un bloque tan largo como la parte que abarca, con su valor escrito; más oscuro es más alto. Dos partes que se cruzan en un mismo nivel van en renglones distintos: ninguna tapa a otra. Aparecen los niveles que tienen marcas; el botón «Niveles» muestra todos, con los lugares vacíos para marcar directamente. Tocar un bloque o el nombre de un nivel lleva la columna a esa escala. En la ventanita, «Vale para» cambia de escala sin cerrar, y un punto señala dónde ya hay algo.
Alcanza a figura y fondo, relevancia, campos de sentido, ánimo, los demás carriles por palabra, y tensión, actos, intención, lector y voz. Quedan palabra por palabra las dos curvas de intensidad, lo que anticipa o retoma y los papeles de los microrrelatos; Historia queda por verso.
Lo marcado en una palabra se guarda con su nombre, y lo marcado en un verso entero de los carriles por verso, en el verso; lo demás, en `doc.planos` (`{ id, m: escala, u: palabras o versos }`), con el valor en el mapa de cada parámetro bajo el nombre del plano. Un resumen puede subir de las palabras al verso; una marca nunca baja. Las marcas hechas por verso antes de este cambio siguen escritas en cada palabra: la ventanita ofrece pasarlas a la parte entera.

**Elegir varias partes.** En la fila de las palabras, un toque elige una y empieza de nuevo. Mantener apretada otra la suma, aunque no esté al lado; si se sigue sin levantar, suma también las vecinas. Mantener apretada una ya elegida la saca. Con mouse es igual, y además mayúsculas o control suman con un clic. Con dos o más elegidas, apoyar en la fila de *Relaciones*, *Función* o *Anticipa y retoma* lleva a la vez una flecha desde cada una hasta la misma llegada: son ramas, comparten el nombre y se deshacen juntas.

**Flechas.** El mismo gesto en tres carriles: *Relaciones* (de sentido), *Función* (de composición: una parte prepara y otra completa) y *Anticipa y retoma* (una parte remite a otra; hacia adelante anticipa, hacia atrás retoma). Con dedo o lápiz son dos gestos: deslizar enseguida recorre la mesa, en las dos direcciones; apoyar, quedarse quieto un cuarto de segundo (aparece el punto de salida) y mover sin levantar dibuja la flecha. Un toque abre la glosa. Con mouse se dibuja sin esperar. Pintar un campo de sentido de corrido es igual. Se suelta donde llega. A lo largo se elige dónde cae; subiendo o bajando la mano, cuánto abarca ahí, de la palabra al poema. Arriba de todo está «Otra parte…»: al quedarse ahí, o contra un borde, se abre el poema completo sin soltar la flecha, y se suelta sobre la parte buscada; la mesa no se desplaza. Si se suelta en un lugar libre, la ventana queda abierta para elegir con toques. Empieza abarcando lo mismo que la salida, y una escala al lado de la mano lo va diciendo. También se elige en el poema completo: un toque suma una parte de la medida elegida, el número toma el verso, y deslizar toma exactamente las palabras por donde se pasa, de un verso a otro o de una estrofa a otra. Para recorrer el poema en esa ventana sin elegir, se desliza desde los números o el blanco. Se pueden elegir varias partes: de un mismo lugar sale una rama hacia cada una, unidas por un tronco en el carril, y el nombre que se elige vale para todas. «Sumar otra» agrega una llegada o una salida a una flecha ya hecha. Después se nombra; ahí mismo se cambia cuánto abarca cada punta, sin volver a trazarla, y la flecha recuerda la palabra justa donde cayó.

En *Función*, la flecha es un par: el nombre dice qué hace cada punta. Las partes que no tenían función la reciben; las que tenían otra la conservan. Quitar la flecha se lleva solo lo que había puesto. En *Relaciones* hay ocho familias de nombres. Todo está en `doc.rel` (sentido) y `doc.lazos` (`c: 'fun'` o `'fori'`); los documentos anteriores, con un destino por palabra en `foria`, se convierten al abrir.

**Informe de varias capas.** Se abre con «PDF», en la barra de arriba, o desde el informe de una capa con «Varias capas». Pone en una sola hoja las que se elijan, una debajo de la otra y alineadas con las palabras. Una miniatura muestra cada capa en chico: se mantiene el dedo encima, se levanta con su sombra y se suelta donde va (también con la manija, el mouse o las flechas del teclado). *Vertical*: primero el poema entero de un vistazo y después cada verso con sus capas debajo y un renglón para anotar. *Horizontal*: el poema en una fila y una franja por capa. Lo que va de menos a más se dibuja a distintas alturas; una flecha que va a otro verso dice a cuál. Se eligen de a una o por juegos: las que marcó quien analiza, las que tienen información (también las calculadas, ver `CALCULADAS`), todas o ninguna. Una capa vacía deja su lugar para completar a mano, con sus opciones y su pregunta arriba; «Hoja de ejercicio» deja así todas las elegidas, sin tocar las marcas. Las capas elegidas y su orden se recuerdan (`ui.varias`). La composición está en `varias.js` y usa los mismos datos que el informe de una capa.

**Informe de una capa.** La hojita en la esquina de cada carril abre ese carril solo, para verlo o descargarlo en PDF. *Vertical*: hojas A4 con el poema a la izquierda, los comentarios al costado, las flechas numeradas en el margen y una columna libre para anotar; después, cuánto aparece cada valor y su recorrido en orden de lectura. *Horizontal*: una sola hoja ancha con el poema en un renglón y debajo una calle por valor, como los andariveles de una pileta; sirve sobre todo cuando hay muchas flechas. Cada carril propone una de las dos y recuerda la que se elija. Una capa sin marcas da la hoja limpia, para marcar a mano. El texto del PDF se busca y se copia. Un poema muy largo en horizontal se reparte en varias hojas. Los datos salen de `datosInforme` en `app.js`; la composición está en `informe.js`, el archivo se escribe en `pdf.js` y las letras incluidas están en `letras.js`.

**Dibujar solo lo que cambia.** `remendar.js` compara cada carril con lo que ya está en pantalla y rehace únicamente los que cambiaron o fueron tocados por un gesto. El resultado es el mismo que dibujar todo; en un poema de más de cien versos con todos los carriles abiertos, cada toque responde unas seis veces más rápido.

**Primero, lo que se ve.** Al tocar algo se dibujan en el momento los carriles que están en pantalla; los de afuera quedan como estaban y se ponen al día en la fracción de segundo siguiente, de a pocos y del más cercano al más lejano (`noSeVen`, `seguirDibujando`). Si alguien los trae a la vista antes, se dibujan ahí mismo (`alEntrar`). Lo que se está mirando no se corre, aunque cambie el alto de algo que quedó más arriba (`enSuLugar`). Con `content-visibility`, el navegador tampoco calcula lo que está fuera de la pantalla.

**Niveles.** Inicial, 8 carriles; Intermedio, 34; Avanzado, 51; Experto, 64. Lo que falta se ve en gris y se suma tocándolo.

**Para qué se abre un poema.** Cuatro maneras, cada una con su verbo. El orden no es una jerarquía: primero los tres textos que todavía pueden cambiar y al final el que ya está terminado.

| En pantalla | `doc.modo` | Para qué | En Tensión pregunta |
|---|---|---|---|
| Reviso un texto mío | `revisar` | decidir | ¿Se relaja demasiado pronto? |
| Comento el de un compañero | `comentar` | compartir cómo llegó | ¿Dónde se te aflojó al leerlo? |
| Oriento a un alumno | `orientar` | ayudar a aprender | ¿Qué verso le mostrarías para que note dónde se afloja? |
| Analizo un texto de referencia | `leer` | extraer cómo está hecho | ¿Dónde sube la tensión, y cómo hace para que no se afloje antes? |

En los tres que no son propios el verso queda fijo, se marca solo lo que se oye y el poema no cuenta en «Tus costumbres». Al comentar y al orientar, lo primero que se ofrece en cada verso es dejar una nota. Los nombres y las preguntas de comentar y orientar están en `modos.js`; las otras dos y las glosas, en `glosas.js`. Lo que antes era «Leo a otro autor» se abre como «Analizo». *Escribir uno con esta forma* da, verso por verso, medida, acentos, rima y función del modelo, y después compara los dos.

**La hoja para enviar.** De un texto ajeno se sale con una página breve: *Comentario* (lo que me quedó, dónde me detuve, me pregunto), *Devolución* (lo que funciona, una pregunta, una sola cosa para probar) o *Procedimiento* (qué produce, cómo está hecho, para un texto mío). Cada parte es una pregunta: se marca el lugar en el poema con el dedo, como en la guiada, y se escriben dos o tres líneas. Lo que queda en blanco no aparece. Al final se firma y se envía como PDF o se copia como mensaje; si el poema vino del Convivio, vuelve con lo escrito como notas.

- Se abre con el botón que lleva su nombre en la barra, desde el verso, o al final de la vista guiada.
- Las notas que ya se dejaron en el poema se pueden traer con un toque.
- Se guarda en `doc.hojas[modo][parte] = { t, ws }`. No es parte del poema: los avances no la tocan y una copia solo completa lo que falta.

**Página.** El poema de arriba hacia abajo, al lado de los carriles o solo. *Silueta* dibuja el contorno en línea, sin tapar el texto: por verso, por estrofa o todo junto. Guarda la sangría.

**Figuras del margen** (en Explorar y en Extensión). El margen derecho dibuja figuras según el largo de los versos. Se eligen los versos tocándolos, seguidos o a distancia, y aparecen uno pegado al otro con el nombre de lo que dibujan. Hay 3 figuras de dos versos, 9 de tres y 27 de cuatro: son todas las posibles; con más versos se combinan. El nombre calculado se puede cambiar por una lectura propia. El menú dice dónde aparece cada una en el poema, y las guardadas quedan en el carril Extensión.

**Gramática.** Cinco carriles que se marcan eligiendo, nunca escribiendo. Cada menú se abre por familias (sustantivo, adjetivo, conjunción subordinante…) y dentro están los tipos; se puede dejar la familia sin precisar. En español los nombres siguen la gramática y el glosario de la RAE; en inglés, los corrientes en las gramáticas de referencia. El idioma del poema decide qué valores existen (la pasiva refleja en español, la pasiva con *get* en inglés). Cada carril se marca de entrada en su medida: la clase por palabra, la función y el foco por sintagma, la voz por cláusula, la modalidad por oración. Lo que se propone sale de la puntuación y de una lista corta de palabras gramaticales: nada se marca solo, salvo con «Completar las palabras gramaticales», que toca únicamente las que tienen una sola clase posible. El informe suma una tercera forma, «Análisis sintáctico»: la clase arriba de cada palabra y, debajo, una llave por parte, de la más corta a la más larga; las oraciones sin marcar dejan renglones para hacerlo a mano.

**Ficha de cualquier parte.** La ficha que se abre al tocar una palabra existe también para el sintagma, la cláusula, la oración, el verso, la estrofa y el poema (arriba, «Ficha de»), y para las palabras seguidas que se elijan deslizando por la fila del poema. Muestra lo que se dice de esa parte como unidad y, al lado, lo que dicen sus palabras y lo que la abarca en la misma capa.

**Glosas.** Encendidas, tocar una palabra o un signo abre una ventanita que dice qué es, cómo se lee y qué se puede elegir. Apagadas, tocar una casilla la marca directamente.

**Mover un carril.** Con dedo o lápiz son dos gestos distintos: apoyar y quedarse quieto un tercio de segundo lo levanta; deslizar enseguida desplaza la mesa y no mueve ningún carril. Sobre una marca puesta, sostener toma la marca y no el carril. Con mouse se arrastra desde cualquier lugar libre.

**Borrador.** Un toque elige la palabra (o el verso, desde el número o desde la zona blanca del renglón); tocar lo elegido lo abre para escribir ahí mismo (Enter, o tocar afuera, lo deja listo y cierra el recuadro; *Partir el verso acá* o Mayúsculas+Enter lo corta donde está el cursor; Retroceso al comienzo lo une al anterior). Mantener apretada una palabra la levanta: queda su sombra y una barra muestra dónde va a caer. Desde el número, o desde la zona blanca, se levanta el verso entero. **El lugar decide cómo cae lo que se lleva**, sea una palabra, un verso o partes de varios: sobre las palabras de un verso, entra ahí, todo seguido y en su orden (barra vertical); en la juntura de dos versos, queda como verso o versos aparte (barra horizontal). Deslizar de costado elige un tramo, que después se levanta igual. Con el mouse, el número y el tramo elegido se arrastran directamente. Las palabras llevan sus marcas al cambiar de lugar, y el verso que cambia guarda su original como variante. *Texto corrido* muestra el poema como texto común, para pegar o corregir de una vez. La cruz cierra y conserva los cambios; *Descartar los cambios* sale sin tocarlos.

**Mis poemas.** Tocar el título abre la lista: poema nuevo, los guardados y la copia de resguardo. Es el mismo cuaderno de Comparar. La copia es un archivo `.json` con los poemas, sus marcas y sus avances. «Copiar todos» lleva también las lecturas y las grabaciones (hasta 40 MB de voz, las más nuevas primero); «Solo este poema» no las lleva, porque suele ser para mandárselo a alguien. Al abrirla se suma sin reemplazar nada: lo igual no se repite y lo que cambió entra aparte. Lo que llega de un archivo se revisa y se limpia en `copia.js`. En la página de Claude usa la capacidad `downloads`; donde no está, la copia va al portapapeles.

**Marcar de corrido.** La ventanita tiene anterior y siguiente (también las flechas del teclado): recorre el poema en el mismo carril y la misma escala sin cerrarse ni moverse; el que se corre es el poema.

**Dos dedos y borde del panel.** Dos dedos en la partitura acercan o alejan alrededor del punto que se toca; en un panel táctil, lo mismo. El borde de arriba del panel se arrastra para cambiar su altura, desde cerrado hasta justo debajo de la fila del poema. Mientras se arrastra dice cuántos carriles se ven, y al soltar se acomoda donde termina un carril: se ven dos o tres enteros, nunca uno por la mitad. Al recorrer la mesa, el de arriba vuelve a quedar pegado al poema; dos toques la devuelven y llevarlo abajo de todo lo cierra.

**Avances.** Fotos del poema a medida que se compone. El botón al lado del título (y el del borrador) dice en cuál se está y si ya cambió; abre la lista para guardar uno nuevo, ponerle nombre, volver a cualquiera o al original. Un avance trae todo: texto, título y marcas. El original trae solo el texto del comienzo y conserva las marcas de ahora. Volver se puede deshacer, y deshacer nunca borra un avance. Si se cambia de poema, el anterior queda en el cuaderno con los suyos.

**Antes y después.** En la lista de avances, «Ver al lado» pone un avance (o el original) junto al poema de ahora, verso por verso: lo que salió, lo que entró, y debajo qué cambió en cada carril. Lo que quedó igual va en un solo renglón.

**Lámina.** En *Mis poemas*: el poema con los carriles elegidos en una imagen, para guardar, imprimir o enviar. Se hace en el dispositivo, sin conexión.

**Escuchar el ritmo.** Está en el panel del carril Sonido, con el pulso.

**Recorrer la mesa.** De a un eje por vez, vertical u horizontal, según cómo empieza el movimiento. Nunca en diagonal.

**Orden de los valores.** De bajo a alto, siempre: de izquierda a derecha o de abajo hacia arriba, con lo neutro en el medio. Donde el nombre ya dice cuánto (fondo, plano medio, figura), el grado aparece solo en las escalas con números.

**Soltar la selección.** Un toque entre dos versos, en la fila del poema, deja la mesa sin nada elegido (también Escape). Al tocar una palabra vuelve.

**Comparar: dos o tres poemas, uno encima del otro.** Se abre con «Comparar». Un menú pregunta qué se compara (dos avances, original y traducción, dos traducciones, dos lecturas, un modelo, dos respuestas a una consigna, dos autores) y de eso salen los carriles, la alineación y la pregunta para empezar; todo se puede cambiar. Cada carril va de a pares: el de A y, pegado, el de B. En el iPad entran tres con dos poemas y dos con tres; en el teléfono, uno. Lo que da igual en los dos versos queda tenue. Solo se mira: no cambia ningún poema.

- *Alinear versos*: cada par empieza en la misma columna. Una sílaba mide siempre lo mismo; lo que le falta al más corto queda en blanco. Entre avances, cada verso va con el que le dio origen.
- *Por una palabra*: se toca una en cada poema y quedan en la misma columna, con una línea que las une y la diferencia dicha en sílabas, siempre contra el de arriba.
- *La barra que los cubre*: deslizarla mueve todo. «Fijos» mueve todo desde cualquier fila; «Sueltos», cada poema por su lado. Al alinear quedan fijos.

Los dibujos son los de siempre: `dibujarOtro` presta la pantalla a otro poema y la devuelve aunque algo falle. Las cuentas están en `enpar.js`; la pantalla, en `par.js`.

**Parecido entre versos**, en el mismo menú, mide el parecido entre todos los versos, de este poema o de otro guardado en el cuaderno, y superpone los dos que se elijan. El cuaderno vive en el navegador (`partitura-cuaderno-1`).

**Dos idiomas.** El de la pantalla se elige arriba a la derecha (ES, EN) y queda guardado. El del poema es otra cosa: se reconoce solo, o se fija en el Borrador, y decide cómo se cuentan sílabas, acentos y rimas. En español hay sinalefa y ajuste por el final; en inglés se cuentan las sílabas tal como suenan (pronunciación norteamericana), se nombra el pie que predomina y la rima se busca por el sonido y no por la letra. Un poema en inglés se puede analizar con la pantalla en español, y al revés.

**Entrar.** Dos toques seguidos sobre una palabra de la fila del poema (dedo, lápiz o mouse) abren el borrador con esa palabra ya elegida; un toque más y se escribe.

**Elegir en el borrador.** De costado se eligen partes de uno o varios versos; de arriba hacia abajo, versos enteros. Cada barrido suma a lo ya elegido y un toque empieza de nuevo. Lo elegido se quita, se levanta y se mueve junto. En un poema más largo que la ventana, deslizar desde el número o la zona blanca lo recorre.

**Cerrar.** Todas las ventanas tienen la cruz arriba a la derecha. En el panel, cierra primero lo que se abrió encima del verso y después el panel.

## Ida y vuelta con «Revisar el poema» y El Convivio

El puente es la dirección (`puente.js`): lo que va después de `#` no sale del navegador. *Llevar a Revisar* (junto al título, o en Mis poemas) abre `https://laboratoriodelpoeta.com/revisar/#nuevo=…&titulo=…&autor=…`. Viaja el poema, no las marcas; hasta 20.000 caracteres.

Partitura recibe `#texto=<poema>&titulo=<título>&autor=<nombre>`, todo con `encodeURIComponent`; `modo=leer` es para un texto de referencia; también entiende `modo=comentar` y `modo=orientar`. Al recibirlo la dirección queda limpia. Tres casos:

- **El mismo poema:** se abre el que ya estaba, con sus marcas.
- **Otra versión** (mismo título y al menos el 40 % de las palabras en común, o el 75 % sin mirar el título; nunca si el autor es otro): entra en el mismo poema. Lo que no cambió conserva sus marcas, los versos cambiados suman una variante y la versión de antes queda en Avances. Deshacer la trae.
- **Otro poema:** entra como nuevo y el que estaba queda en Mis poemas.

**El Convivio** usa el mismo puente, con el acuerdo que ya tiene con Revisar. Una Hoja abre `/partitura/#poema=…&volver=/convivio/h/<id>&titulo=…&autor=…`, con `modo=leer` si quien abre no es el autor: acá entra como «Comento el de un compañero». Aparece *Volver al Convivio*, que regresa a la misma Hoja con `#version=<texto>&marcas=[{ verso, palabra, tipo: 'nota', nota }]`. Vuelven el texto y las notas propias sin resolver; no los carriles, las grabaciones ni las notas firmadas por otra persona. El verso se cuenta en la versión que llegó, donde El Convivio ancla el comentario. Allá nada se publica solo: la persona elige si publica la versión y si agrega las notas. La vuelta solo va a `/convivio` del mismo sitio y se recuerda mientras dure la ventana. Desde ahí también se puede pasar a Revisar, que recibe la misma vuelta.

Un poema que no salió de una Hoja se lleva con *Llevar al Convivio* (`/convivio/#nuevo=…`): allá se elige el grupo y se publica, si se quiere. Los cambios que necesitan las otras dos aplicaciones están en `puentes/`.

Con el borrador o la lectura abiertos, espera a que se cierren. Si el sitio sirve la página sin la barra final (`/partitura`), `index.html` corrige de dónde se cargan los archivos.

## Leer

El poema vertical, para la voz, en tres momentos: *Mi mapa*, *Leer y grabar*, *Decidir*.

**Mi mapa.** Cómo se quiere decir el poema. Arriba están las **herramientas**, que gobiernan todo: dibujar, mover, borrar, deshacer, borrar todo, empezar desde la puntuación y la ayuda. Al costado o abajo, los **parámetros**, cada familia en su bloque: volumen, tono (grave a agudo), velocidad, pausa, énfasis y cadencia.

Hay tres maneras de marcar. *A mano*, con lápiz, dedo o mouse: el trazo se reemplaza por un signo prolijo que pasa por donde pasó la mano. *Con un signo*: se toca y se desliza por las palabras; pasar dos veces por el mismo lugar quita la marca. *Con la lista* que se abre al tocar una palabra. Con un signo en la mano también se puede dibujar en las franjas. Después de un trazo a mano, *¿Era otra cosa?* ofrece lo más parecido para corregirlo con un toque.

El poema se ve de dos maneras. *Vertical*, verso sobre verso. *Horizontal*, todos los versos en una sola línea, con una franja para cada cosa que se dibuja de corrido:

| Dónde (horizontal) | Dónde (vertical) | Qué | Valores |
|---|---|---|---|
| franja de arriba | con su signo; si ya hay tono, arriba del volumen | tono | de grave a agudo; sube y baja las veces que se quiera en un solo trazo |
| franja del medio | arriba del verso | volumen | de bajo a alto; igual, como una cordillera |
| franja de abajo | sobre las palabras | velocidad | en ondas, más lento; línea derecha, más rápido; si el trazo pasa de ondas a recta, o al revés, la velocidad cambia de a poco; varias alternadas, cada una en su lugar |
| cruzando el verso | igual | pausa | una barra, breve; otra encima, larga; una más, vuelve a breve |
| alrededor, o un subrayado corto | igual | énfasis | la palabra que más pesa |
| una línea que atraviesa una palabra, o después de la última | igual | cadencia: cómo termina la voz ahí | inclinada hacia arriba, sube; hacia abajo, baja; recta, queda en el aire. Es solo el gesto: el signo, una flecha, queda después de la palabra, sin tocarla |
| una curva por debajo, de una palabra a otra | igual | unión | se leen de una vez, sin separarlas: dentro de un verso o de uno al próximo (encabalgamiento) |

La franja la decide el lugar donde empieza el trazo. La goma, en una franja, borra solo esa línea; sobre las palabras, todo. En la vista horizontal las palabras no se corren al marcar, salvo para hacerle lugar a la flecha de la cadencia. Para recorrerla: *Mover*, dos dedos, la rueda del mouse, el dedo fuera de las franjas o la tira de abajo, que muestra el poema entero en chico con sus líneas. Cuando se usa lápiz, el dedo solo recorre; tocar *Dibujar* con el dedo le devuelve el dibujo. Al llegar al borde con el trazo, el poema corre solo.

*Desde la puntuación* propone pausas, finales y versos que siguen. Unir y pausar no conviven en el mismo hueco: gana lo último que se marca, y una pausa en medio de una unión la parte en dos. Para unir con el botón se toca una palabra y después otra, o se desliza de una a la otra; repetirlo las separa. El mapa se guarda con el poema (`doc.lec`), entra en los avances y se ve al leer, con la clave de los signos que tiene. Después de grabar, las preguntas también comparan el mapa con lo que hizo la voz: pausas, uniones, volumen, velocidad, tono y cadencia. El énfasis, acelerar y frenar no se miden.

En vertical cada signo tiene su lugar y ninguno pisa las letras ni a otro signo: el espacio entre versos sale de lo que hay marcado (`aire`, en `signos.js`) y es el mismo en todo el poema.

**El tono de la voz** (`tono.js`). Es una estimación: compara la onda consigo misma corrida (YIN) cada 20 milésimas. Bajo la fuerza de cada verso se dibuja lo que hizo la voz y, punteado, lo que se había trazado. La cadencia se mide solo donde después hay un silencio. Donde la voz es ronca, muy baja o hay ruido, la línea se corta; si pasa en toda la grabación, se avisa y no se pregunta nada. *Comparar tu voz con tu mapa* escribe la lectura con los mismos signos y la suma a los mapas del poema.

**Tu voz le pregunta al verso** (`dialogo.js`). Con algo marcado aparece *Preguntas*, con su cantidad: a lo sumo una por verso, donde lo marcado y lo escrito no van juntos (una pausa larga sin signo ni corte, dos versos unidos, una voz que sube en un punto, el énfasis lejos de un final débil, la cumbre del mapa en otro verso que la intensidad que se busca). Dos se pueden probar en el poema: cortar el verso ahí o leerlo junto con el próximo. Deshacer trae lo anterior.

**Mapas y PDF.** Un poema puede tener varios mapas: el que se dibuja está en `doc.lec` y los otros en `doc.lecs`. Se copian, se renombran, se ven debajo del propio (solo tono y volumen) o se comparan verso por verso, con la lista de dónde se separan. El de otra persona llega con la copia del cuaderno: si el texto es el mismo, *Mapas* ofrece traerlo. La hoja en PDF (`hojamapa.js`) sale vertical o en sistemas, como una partitura, con la clave de los signos que hay. Pantalla, PDF y ejemplo comparten el dibujo (`signos.js`).

**Para empezar** se ven tres familias: volumen, pausa y cadencia. *Ver todos los signos* muestra las demás, que también aparecen solas si el mapa ya las usa. *Ver un ejemplo* muestra cuatro versos marcados.

**Leer y grabar.** Se elige una sola cosa para escuchar (tensión, intensidad, relevancia o ánimo). Tocar una palabra deja una marca; deslizarla hacia arriba pide más y hacia abajo pide menos. Las marcas no cambian nada hasta que se decide.

Se puede grabar. Después, verso por verso, se ven la fuerza de la voz y las pausas, y aparece como mucho una pregunta por verso cuando lo que se buscaba, lo escrito y lo leído no coinciden. Al lado de cada marca están las capas para ajustar el valor, y el campo para reescribir el verso.

La tarjeta de una palabra se cierra con su cruz, tocando afuera o tocando otra vez la palabra. Cada valor se lleva arrastrando su barra o tocando un punto de ella; hacia la izquierda, más allá del borde, queda sin marcar.

- Mide pausas, duración y fuerza; no mide emoción.
- El lugar donde empieza cada verso es una estimación; se corrige con «El verso empieza donde está sonando ahora».
- La grabación queda en el dispositivo (IndexedDB), no se envía. Las marcas de cada lectura, en `localStorage`.
- Si el navegador no abre el micrófono, se lee y se marca igual.

## Archivos

- `idioma.js`: idioma de la pantalla. Los textos se escriben en español en su lugar, dentro de `$t`; `en.js` tiene su versión en inglés. Un texto nuevo sin versión se ve en español.
- `renglones.js`: módulo puro con las operaciones del borrador (mover, partir, unir, reconocer un verso que cambió); `borrador.js`, sus gestos en pantalla.
- `lectura.js`: la pantalla Leer, de principio a fin; `mapa.js`, módulo puro que reconoce los trazos del mapa de lectura y guarda sus marcas; `voz.js`, módulo puro que ubica los versos en la grabación, mide pausas y fuerza y propone las preguntas
- `notar.js`: módulo puro con las preguntas de Explorar y las observaciones; `notas.js`, las notas de quien acompaña; `antes.js`, qué cambió entre dos estados del poema; `lamina.js`, la imagen del poema con sus carriles.
- `avances.js`: módulo puro con los avances guardados. Se guardan en el navegador, aparte del poema (`partitura-avances-1`).
- `ingles.js`: módulo puro con la prosodia del inglés; `voces-en.js`, sus datos de pronunciación (derivados del CMU Pronouncing Dictionary), que se cargan solo si hay un poema en inglés.

- `motor.js`: módulo puro (sin DOM) con el análisis del verso. Pruebas: `npm test` dentro de esta carpeta.
- `grafo.js`: módulo puro con vínculos, filtros, caminos y medidas.
- `mesa.js`: módulo puro con el orden de los carriles y la comparación entre dos que quedan juntos.
- `trama.js`: módulo puro con la línea de lectura, las cinco operaciones de orquestación, formas, esperas, fluidez, refuerzo y recorrido emocional.
- `enunciado.js`: módulo puro con formas de la oración, actos y pausas.
- `figuras.js`: módulo puro con la gramática de las figuras del margen: nombres, contraria, espejo, combinaciones y búsqueda.
- `forma.js`: módulo puro con posiciones, nexos, entonación, extensión y tensión.
- `operaciones.js`: el catálogo de operaciones por familia, con la búsqueda, el recuento y la propuesta. Su prueba comprueba que cada comportamiento del inventario del que salió tenga su lugar.
- `quien.js`: módulo puro con la estimación de lo que le pasa a quien lee, verso por verso, y lo que conviene mirar.
- `efectos.js`: módulo puro con los movimientos de un carril, las configuraciones entre carriles, los dieciséis efectos con sus condiciones y las formas para crear.
- `cadena.js`: módulo puro con la cadena de «Qué produce»; `costumbres.js`, con lo que se repite de un poema a otro.
- `entero.js`: módulo puro con la franja del poema entero; `guiada.js`, las doce preguntas: dónde se guarda cada respuesta y cómo se dibuja; `subraya.js`, esa vista en pantalla.
- `probar.js`: los ejercicios de «Probar». Leer, los informes, la lámina y la vista guiada se piden recién cuando hacen falta (`import()` en `app.js`).
- `planos.js`: módulo puro con las marcas de cada escala.
- `busca.js`: módulo puro con las dos lecturas de una capa, lo que se busca y lo que se oye, y la distancia entre las dos.
- `gramatica.js`: el catálogo de la gramática en español y en inglés, y lo que se propone para cada parte
- `copia.js`: módulo puro que hace, revisa y suma las copias de resguardo.
- `escala.js`: módulo puro con la escala única de grados.
- `carriles.js`: módulo puro con los pasos de cada nivel. Los textos salen de `capas.js` y `glosas.js`: un carril nuevo queda explicado solo.
- `recorrido.js`: los pasos del recorrido, dónde va el globo para no tapar lo que explica, y la pantalla. Se pide recién cuando hace falta.
- `modos.js`: para qué se abre un poema, y las preguntas de cada carril para comentar y para orientar.
- `hojas.js`: módulo puro con las preguntas del comentario, la devolución y el procedimiento, y la página que sale de ellas; `hojear.js`, esa vista en pantalla; `dedo.js`, el subrayado con el dedo, el mismo para la guiada y las hojas.
- `glosas.js`: las preguntas de cada carril para revisar y para analizar, cómo se leen sus signos y la glosa de cada valor.
- `comparar.js`: módulo puro con la firma de cada verso y el parecido entre firmas.
- `implicito.js`: módulo puro con los tipos de lo implícito, los inductores y los tres textos.
- `perfil.js`: módulo puro con los puntos, tramos y lectura del perfil.
- `capas.js`: catálogo de capas y parámetros. Para sumar una capa se empieza acá.
- `app.js`, `estilo.css`, `index.html`: la mesa de carriles. Sin paso de compilación; hay que servirla (`python3 -m http.server`).
- El borrador queda solo en el navegador (`localStorage`), sin enviarse a ningún lado.

## Que no se pierda nada

- **Todo se escribe con `escribir`** (`app.js`). Si el navegador no deja (sin lugar, o sin permiso para guardar), aparece un aviso al pie con el botón para sacar una copia, y se va solo cuando vuelve a poder guardar.
- **Dos pestañas.** `partitura-turno-1` cambia cada vez que una guarda algo; la otra se entera, vuelve a leer y muestra lo nuevo. Antes de tocar los poemas guardados, los avances o las lecturas, se releen. Si las dos cambiaron el poema a la vez, lo de la otra queda aparte en Mis poemas.
- **Deshacer hasta otro poema** deja en Mis poemas el que estaba en pantalla.
- **Recordatorio.** A las dos semanas de la última copia, o enseguida si hay dos poemas guardados y ninguna copia. «Ahora no» lo calla otras dos semanas.
- Se le pide al navegador que no borre lo guardado por su cuenta (`navigator.storage.persist`); puede decir que no.
- Al volver a abrir, la mesa aparece donde se la dejó (`partitura-lugar-1`).
- **Deshacer sobrevive a la recarga.** Al salir de la vista se guardan los últimos pasos de esa pestaña (`partitura-deshacer-1`, en `sessionStorage`); vuelven solo si el poema es el mismo.

## Sin conexión

Solo en el sitio. `sinred.js` es un *service worker*: con internet, todo llega siempre de la red, así que una actualización se ve enseguida. Unos segundos después de abrir guarda una copia entera de la página en el aparato; si al volver la red no responde en seis segundos, la página sale de esa copia. La copia se guarda y se usa entera, para no mezclar archivos de dos versiones. Los poemas no pasan por ahí: ya viven en el aparato.

La dirección tiene que terminar con barra (`/partitura/`); si llega sin ella, se la agrega. Un archivo nuevo se suma a `ARCHIVOS` y, si hace falta para abrir, a los `modulepreload` de `index.html`: una prueba avisa si falta alguno. En un iPad o iPhone, Safari puede borrar la copia si pasan semanas sin abrir la página; agregada a la pantalla de inicio, se conserva mejor.

## Panel y ventanita

Con Glosas encendido, tocar una palabra abre solo la ventanita; el panel se abre con su botón, al entrar en un carril, con Explorar o con «Cambiar el verso». Un poema nuevo empieza por las preguntas de Explorar. En el teléfono quedan a la vista Explorar, Borrador y Leer, y lo demás está en «Más»; acostado, el panel va al costado.

## Límites conocidos

- En inglés, una palabra que no está en el diccionario se lee con reglas aproximadas; se corrige tocándola. La rima imperfecta reconoce la misma vocal con una consonante parecida (*night, side*), no la que solo comparte la consonante final (*soul, all*).
- Cadencia y nexos son indicios: la entonación sale de los signos y no distingue el «como» que compara del verbo.
- El cómputo propone la lectura más común. Los hiatos expresivos y los acentos secundarios los decide quien lee: se toca la palabra y se corrige.
- La sinalefa se une por defecto salvo tras pausa fuerte; no contempla dialefas de escuela ni sinéresis.
- La franja entre dos carriles compara verso con verso. Lo que pasa dentro de un verso se mira en los carriles, palabra por palabra.
- La línea de lectura cuenta como vínculo solo una relación marcada. Las operaciones de orquestación son aproximaciones: que una isotopía cambie de verdad el sentido de otra lo decide quien lee.
- Los nombres de las formas valen para sucesiones breves; en un poema largo conviene mirarlos por estrofa.
- El largo de un verso se mide con la letra de la página. Con otra tipografía, una figura muy ajustada puede cambiar.
- La historia se marca por verso, no por palabra.
- Los sintagmas y las cláusulas se proponen por palabras de enlace, conectores y puntuación; no son un análisis sintáctico. Se corrigen estirando la columna.
