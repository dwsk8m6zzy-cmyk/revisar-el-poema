# Revisar el poema: diseño de la versión unificada

Une la aplicación «Revisar el poema» de laboratoriodelpoeta.com (hecha con Grok) con la versión de Claude. Ninguna función de la versión de Grok se pierde. La versión de Grok queda de respaldo hasta que esta esté probada.

Boceto aprobado: https://claude.ai/artifact/4NVRevbanZ9ggbSbcVhY3J

## Principios

- **Criterio de diseño del Laboratorio del Poeta** (documento «Criterio de diseño», vigente desde el 15-12-2026): rige para la aplicación y para todo lo que se descarga. Lo que toca a esta herramienta:
  - Colores: fondo blanco cálido #fbfaf7, tinta #1d1d1f, gris #6e6e73 con moderación, amarillo #f6da4a poco y fino (y en el botón principal).
  - Letras: Outfit (regular o media, nunca más pesada) para todo lo administrativo; Latin Modern Roman regular para el poema en revisión, 17 a 20 px; Libre Baskerville («Poem Serif») solo para el poema cerrado (por ejemplo, la versión final limpia del PDF). Sin negrita en una serif.
  - Itálica: solo en la mesa de revisión, en gris, para una alternativa que todavía no es el verso.
  - Ortotipografía: comillas angulares « »; omisión «[…]»; versos seguidos en una línea con « / ».
  - Listas con sangría francesa; paratextos cerca de lo que acompañan; nada de texto gris chico.
  - Un poema de un alumno, si se muestra fuera de la revisión, va sin su nombre.

- **Menos botones, más gestos.** La forma del gesto decide la acción.
- **Dos voces.**
  - El poema va en Latin Modern Roman 17, con interlineado 2.
  - La voz del mentor va en Outfit:
    - concepto sobre la palabra: 13 medium;
    - nota: 15 regular, dos líneas como máximo;
    - número de verso: 11, gris.
  - El doble espacio entre versos es donde se escribe la palabra de arriba.
- **Todo lo que se dibuja queda dicho en palabras**, en el Registro del Cuaderno.
- **Todo tiene nombre editable y un Restaurar:** colores, sellos, relaciones, operadores.
- **Nada se sustituye: se suma.** Las combinaciones libres del lápiz conviven con el diccionario de relaciones.
- **Libertad ante el sistema** (decidido el 15-12-2026). El sistema da atajos, propuestas y orden, pero nunca impide poner algo que no tiene previsto:
  - **Todo lo sistemático tiene su versión libre.** Al lado de cada menú hay «Otro…»: se escribe un texto cualquiera o se dibuja un signo propio a mano. Lo que se crea así se puede nombrar y queda en la paleta personal, en el navegador de cada uno, como cualquier relación.
  - **Las opciones se combinan, no se excluyen.** Elegir una no apaga otra: una punta puede llevar flecha y letra, un tramo puede ser tema A, de relevancia alta, con sube arriba y baja abajo.
  - **Las propuestas no se imponen.** Lo que el sistema propone (la letra, por ejemplo) se cambia o se deshace: Deshacer, la Goma, otro rótulo. Los corchetes ya no se ajustan: se respeta lo dibujado (ver «Corchetes cruzados»).
  - **Lo libre también se registra.** El Registro lo escribe tal como se puso, entre comillas si es texto ($[\,\text{«tesis»}\; v_1 \ldots v_2\,]^{0}$) o como ✎ si es un signo dibujado; nada se descarta por no estar en el catálogo.
- **Vocabulario:**
  - «no satisface», nunca «viola»;
  - «elaborar» o «producir», nunca «armar»;
  - «inductor», nunca «disparador»;
  - «aprovechar», nunca «explotar»;
  - sin imágenes de violencia; nunca una cruz como símbolo.

## Dispositivos

- **iPad con lápiz** (principal):
  - barra solo a la izquierda, que se oculta con ‹ y vuelve deslizando desde el borde izquierdo;
  - el dedo mueve la hoja;
  - el borde que muestra la barra no debe tragarse los trazos del lápiz.
- **Teléfono, solo dedo:**
  - una sola barra que se desliza de costado, pegada encima del teclado;
  - las paletas se abren en hojas desde abajo.
- **Computadora:** la misma barra lateral, más atajos de teclado.
  - Herramientas: R resaltar, S subrayar, T tachar, N nota, E esquema.
  - Ctrl+Z deshace.
  - Las flechas avanzan en Verso a verso.

Grupos de la barra: **Marcar, Dibujar, Concepto, Cuaderno**, más el color y deshacer/rehacer. Sin Mano (no tener herramienta ya es la mano), sin Cursor, sin Editar.

## Gramática de gestos

Umbral: medio segundo quieto (antes 0,35 s; cambiado el 16-12-2026, cuando el toque rápido pasó a seleccionar). El lápiz y el dedo funcionan igual; para mover la hoja con el dedo se desliza por el blanco o el margen, no sobre una palabra.

Selección como en cualquier texto (16-12-2026, pedido de la persona: «el clic rápido no está ocupado por una función»):

| Dónde | Gesto | Acción |
|---|---|---|
| Palabra | Un toque | Seleccionarla. Otro toque sobre la única seleccionada la suelta |
| Palabra | Doble toque | Seleccionar todo el verso |
| Palabra | Tocar y deslizar enseguida | Seleccionar de esa palabra hasta donde está el dedo o el lápiz: palabra a palabra en el verso; al bajar a otro verso, sin levantar, entra todo lo de entre medio (el resto del verso de arriba y el comienzo del de abajo hasta el dedo). Si al final quedan versos enteros, se seleccionan como versos. Cerca del borde de la pantalla, la hoja se desplaza sola |
| Selección | Tocar sobre ella y deslizar | Extenderla: queda fijo el extremo más lejano y se mueve el más cercano |
| Palabra | Quieto medio segundo y después mover | Levantar la palabra (o la selección, si está en ella) y llevarla a cualquier parte: a otro lugar, a En espera o a Elaborar |
| Palabra | Quieto medio segundo y soltar sin mover | Reescribirla |
| Número del verso | Un toque | Seleccionar ese verso (otro toque lo quita) |
| Número del verso | Apoyar y deslizar por la columna de números | Seleccionar varios versos |
| Selección | Quieto y después mover | Llevarse toda la selección: a otro lugar, a En espera o a Elaborar |
| Blanco del verso | Quieto y mover arriba o abajo | Mover el verso; la numeración queda fija |
| Blanco del verso | Quieto y mover al costado | Sangrar el verso |
| Entre dos palabras | Doble toque | Cortar el verso |
| A la derecha del verso | Doble toque | Verso nuevo vacío debajo |
| Número del verso | Doble toque | Unir con el verso de arriba |
| Palabra, verso o selección | Soltar en En espera | Sacarlo del poema sin perderlo |
| Palabra, verso o selección | Soltar en Elaborar | Abrir una unidad de trabajo con ese segmento (desde el 16-12-2026 también una palabra sola) |

Un tramo que cruza versos, en En espera o en Elaborar, conserva sus cortes de verso; los versos de los que se tomó solo una parte quedan en el poema con lo que no se tomó.
| Dos dedos | Pellizcar · tocar | Zoom · deshacer |
| Tres dedos | Tocar | Rehacer |

### Lápiz: la forma decide

| Trazo | Resultado |
|---|---|
| Cerrado (fin cerca del inicio, en proporción al largo) | Figura sin cabeza: círculo, elipse, rectángulo o triángulo, según las esquinas |
| Abierto | Línea con los signos elegidos en cada punta |
| Lazo al principio y cola | Círculo sobre la palabra; la cola lleva los signos elegidos |
| En el margen izquierdo, un trazo que abarca versos con las dos puntas hacia el texto | Signo de anidación: «[» si tiene esquinas, «(» si es curvo, «{» si tiene un pico al medio. Se endereza y se engancha a los versos |
| Muy corto (menos de unos 8 mm) | Toque: si hay un signo elegido, queda como sello sobre la palabra |
| Garabato de ida y vuelta sobre una palabra | Tachado |
| Esquina marcada | Ángulo, no curva |

- Los extremos se enganchan a la palabra más cercana. Un círculo se engancha a las palabras que encierra.
- **Todo trazo se guarda enganchado a palabras y versos**, nunca como posición en la pantalla: si cambia el ancho, el tamaño de letra o el dispositivo, cada trazo sigue a sus palabras.
- Una línea entre dos palabras sale de debajo de una y llega a la otra, sin cruzar las letras. Si tiene que atravesar un verso, pasa por detrás: el dibujo va debajo del texto y cada letra lleva un halo del color del papel, así que el verso siempre se lee.
- **Conexiones por la derecha:** un trazo que sale de una palabra hacia la derecha y vuelve a otra palabra se suaviza en una curva ondulada que pasa por fuera del verso más largo del tramo, enganchada a las dos palabras. No se endereza ni se vuelve corchete: la curva se lee mejor. Si varias conexiones se envuelven, cada una pasa un poco más afuera para no tocarse. Llevan los signos de la paleta en sus puntas, como cualquier línea.
- Las líneas llevan **etiqueta**.

### Lápiz: una paleta, dos puntas (decidido el 15-12-2026; puntas acumulativas desde el 16-12-2026)

Convenciones de notación aprobadas el 16-12-2026 (documento «Normas y convenciones de notación» del Laboratorio):
- En el Registro, la barra y la doble barra de las puntas se escriben $\dashv$ y ⫤: | y ‖ ya son pausa en el AFI y cesura en la métrica, y / y // son verso y estrofa.
- ○ ● quedan para la densidad; cuando entre la métrica, el esquema acentual va con ó / o y ˈ.
- ✗ es juicio estético; * es solo lo que no satisface la norma.
- Anidación: superíndice para el nivel y subíndice para el tema, como en un corchete rotulado: $[_{A}\ v_1 \ldots v_4\,]^{2}$. El tema sale del inicio, o si no tiene, del final o del medio; con tema al inicio y al final, el del final queda escrito en su punta (transición $A \to B$).
- Citas y referencias: MLA, con la ortotipografía de la RAE.

Toda línea es una terna $\ell = (e, h_0, h_1)$: un estilo y, para cada punta, una **lista** de signos (no uno solo).

- **Estilos** $E$ (6): continuo, punteado, cortado, gruesa, doble, ondulante. El subrayado usa estos mismos 6; no hay fila aparte.
- **Signos**, una sola paleta, en el orden fenomenológico de Peirce (forma, existencia, valor), que es también el orden en que se dibujan y se escriben, se toquen como se toquen:
  1. **sin cabeza**: vacía la punta elegida (es la manera de limpiar);
  2. **forma de la cabeza**, una sola por punta, en orden de progresión, de lo más simple a lo más complejo (16-12-2026): barra, doble barra, media, dos copetes (condiciones: restrictiva y límite; habilitante y favorecedora); transición (≻, la uve ondulada, entre ≻ y ⊱; la misma entidad pasa a otro estado temporal, hacia el pasado o el futuro: primero está el tiempo); dilema (<, la uve al revés: bifurcación) y seleccionar (un semicírculo perfecto, como el dilema al revés, la C invertida; en texto ⫝; elige, accede), de la alternativa abierta a la resuelta; transformación (↦, atajo, el mapeo: la entidad pasa a ser otra; barra en el origen con vértice al final es la misma figura y se lee igual); cambiar (vértice: la incidencia sobre algo que ya está, donde se entra en la materialidad; no se llama «causa» porque puede ser motivo, razón o fuerza) y crear (doble vértice: produce un estado nuevo).
  3. **tensión**: sube (rojo), baja (azul);
  4. **densidad** (existencia): abstracto (vacía), saturación (con punto), concreto (llena);
  5. **valor**: positivo (dorado), negativo;
  6. **relevancia**: alta ▲ (naranja), baja ▼ (gris). No hay marca para «sin relevancia»: sin relevancia es no poner nada;
  7. **diagnóstico lingüístico** (16-12-2026), con los signos de la lingüística: no satisface la norma * (agramatical, según la RAE), anomalía de sentido # (sin juicio: en un poema puede ser un acierto), variación regional o de registro %. Van donde van las marcas del editor y se prenden y apagan igual. No es un juicio estético: una cosa es la agramaticalidad o la anomalía, otra el juicio del mentor o del autor sobre si funciona, y otra la marca sobre el texto, que es el resultado de una acción basada en ese juicio (diagnóstico → juicio → operación);
  8. **marcas del editor sobre la eficacia estética** (16-12-2026): funciona ✓ (verde suave), no funciona ✗ (rojo suave), a revisar ? (gris). Se prenden y se apagan; no se repiten. Son juicios del editor sobre si el pasaje logra su efecto, no sobre el relato. **Dónde van** (como las marcas de aceptabilidad del análisis lingüístico, que preceden a la oración, después del número del ejemplo): sobre una palabra, arriba a la izquierda, al inicio de su primera letra, en tamaño de exponente; sobre todo el verso, inmediatamente a la izquierda de su primera letra, entre el número y el texto. Para marcar todo el verso, se toca en ese blanco, a la izquierda de la primera letra (con Sello o con el Lápiz). Los demás signos de un sello de verso van al final del verso;
  9. **tema** (menú): Proponer letras, Proponer números, A–Z, Otro…, Fuera de tema ···, Sin tema;
  9. lo libre: signos propios escritos o dibujados.
- **Todo se combina con todo.** Una punta puede llevar, por ejemplo, vértice, flecha que sube, positivo, relevancia alta y la letra A: $h_0 = \langle >,\ \uparrow,\ \oplus,\ \blacktriangle,\ A \rangle$. Tocar un signo lo suma a la punta elegida; la forma de la cabeza reemplaza a la anterior.
- **Intensidad por repetición.** Tocar otra vez el mismo signo lo repite: 1, 2 o 3 veces ($\uparrow, \uparrow\uparrow, \uparrow\uparrow\uparrow$); el botón lleva arriba a la derecha un número chico con la cuenta; el cuarto toque lo quita. Vale para tensión, densidad, valor y relevancia; no para el tema ni para la forma de la cabeza.
- **Convivencia del dibujo con el texto** (16-12-2026). Jerarquía: el texto se lee primero; después los signos; después las líneas. De ahí tres clases de reglas.
  - *Intolerable* (el sistema lo evita siempre): un signo, una cabeza, una letrita o una figura sobre letras de una palabra que no le corresponde; dos trazos que corren pegados y forman una figura que nadie dibujó; una cabeza que cae sobre la palabra vecina.
  - *Microespacios* (se abren solo cuando hacen falta, lo justo, y se van al borrar): la palabra se ensancha para las cabezas que recibe y para la figura que la rodea; el blanco entre versos crece para la arista y los carriles de las líneas; el margen izquierdo, para los bloques de signos de los corchetes; el margen derecho, para las glosas.
  - *Tolerable* (es el precio de dibujar relaciones, y se dibuja de la forma más limpia posible): dos líneas que se cruzan sí o sí se cruzan en un punto, como una equis; una línea que une versos no vecinos atraviesa el verso del medio por detrás de las letras (con su halo); varias líneas con la misma cabeza convergen en ella; los signos que no entran junto a la punta van a una glosa.
  - Cuando lo que se acumula ya no entra con microespacios, cambia la representación (bloque, glosa) en lugar de apretar.
- **Líneas entre palabras: una cabeza por palabra, llegada vertical, el menor espacio** (16-12-2026). Las cabezas van perpendiculares a la palabra a la que afectan (vertical, arriba o abajo), y la línea llega en vertical: si viene muy horizontal, baja lo justo para engancharla, así la cabeza se lee y no se confunde con la línea. Sobre una misma palabra y de un mismo lado hay una sola cabeza: todas las líneas que llegan ahí convergen en ella (si son de formas distintas, van una al lado de la otra, a 16 px, ordenadas según de qué lado viene cada línea para que no se crucen; y si no entran en el ancho de la palabra, la palabra recibe el espacio justo a cada lado, así ninguna cabeza cae sobre la palabra vecina. Ese espacio aparece solo cuando hace falta y se va al borrar las líneas). En un mismo renglón, las líneas se escalonan (las cortas cerca del texto; la que envuelve o cruza a otra, más abajo) con el menor espacio posible sin solaparse: 6 px sin leyendas; con leyendas, lo justo para escribirlas (16 px o 0,85 em). La leyenda va centrada en el punto más bajo de su arco, por dentro; si no entra, por debajo; si pisa otra, baja un renglón. Si las líneas llegan al renglón o al verso siguiente, ese verso recibe el aire justo (6 px de margen). Si la palabra está dentro de un globo (óvalo, caja, triángulo o lazo), la línea sale justo del contorno del globo, y la cabeza que llega lo toca sin entrar (su vértice queda a un grosor de trazo, 1,5 px, del contorno: las dos tintas apenas se juntan): el globo es la palabra a efectos de la línea. El globo se centra en la banda de la letra, de la altura de las ascendentes y las mayúsculas a la de las descendentes, igual para todas las palabras del renglón, y no en la caja de la línea, que deja más blanco arriba que abajo: así tiene el mismo aire arriba y abajo (6 px), todos los globos de un renglón tienen la misma altura y el mismo centro, y los costados tienen al menos 8 px; si la palabra es larga, el óvalo se ensancha lo justo para que las esquinas (una mayúscula inicial, una ele final) queden adentro. Dos globos vecinos no se tocan: entre ellos queda lo que sobresalen los dos más 3 px. Ninguna cabeza toca las letras: la punta de la línea queda a 5 px de la tinta, más lo que avance la cabeza (el dilema, 6,6 px; las dobles, 5 px), así queda unos 4 px de aire entre la cabeza y lo que sobresale de la palabra (la d, la l, las mayúsculas, las tildes, la p, la g), probado con todas esas letras. Entre versos, la línea sale y llega a la tinta de la palabra (no al borde no de la caja, que deja el blanco de las ascendentes y descendentes que la palabra no tiene), y entre dos versos unidos por una línea queda siempre un blanco mínimo de 38 px entre letras (más lo que avancen las cabezas), para que se vea un tramo de línea antes de la cabeza y se lea la arista. La línea hace el viaje de costado en el medio y llega a la cabeza con un tramo recto vertical (hasta 12 px), así los brazos de la cabeza no chocan con ella aunque venga de lejos a un costado. Las líneas no se tocan entre sí ni con las cabezas de otras (16-12-2026): donde se juntan forman una figura que no se quiso dibujar. Cada línea que pasa por el blanco entre dos versos hace su tramo de costado a su propia altura (un carril, a 6 px del siguiente; el blanco crece lo justo para los carriles que haga falta). El orden de los carriles evita los cruces evitables: si dos líneas van en el mismo sentido, la que llega más lejos va más arriba; si se cruzan sí o sí (una envuelve a la otra o van en sentidos contrarios), se cruzan en un punto, como una equis, y nunca corren pegadas. Las cabezas vecinas sobre una misma palabra se separan según el ancho de cada forma, con 5 px de aire entre ellas. Una línea que salta versos no pasa por encima de sus letras (16-12-2026): cruza cada verso intermedio en vertical por el blanco entre dos palabras más cercano a donde pasaría derecha (o después del final del verso, o antes de su comienzo si está sangrado), nunca entre una palabra con globo y su vecina; si ese blanco es angosto, se abre un microespacio, lo justo para el trazo y 4 px de aire a cada lado (9,5 px). En cada blanco entre versos cambia de columna con una curva suave, y el último tramo, hasta la palabra, tiene la arista de 38 px como entre versos vecinos. Varias líneas por el mismo paso van una al lado de la otra, a 6 px, ordenadas para no cruzarse. Al borrar las líneas, el aire se va.
- **Signos dobles.** En la doble barra, el doble vértice y los dos copetes, la línea llega al primero; el segundo queda más allá, con un poco de aire. Así se lee como signo doble y no como una línea que atraviesa dos.
- **Punta** (4): Al inicio, Al final, En los dos, En el medio (con palabras: le dan apoyo al ojo entre tantos botones de signos). Dice a qué lugar van los toques; la paleta muestra lo que tiene ese lugar.
- **En el medio: la leyenda** (16-12-2026). Cualquier trazo puede llevar, además de sus dos puntas, signos y una leyenda chica en el medio: «eco», «eje», un concepto, una letra. En una línea, junto a su punto medio; en una conexión, por fuera de la curva; en el corchete, la llave o el paréntesis, del lado de afuera del lomo, a media altura; en un corte, sobre el medio de la raya; en una caja o un recorte, abajo a la derecha. Letra: Outfit media (500), 12 px, con halo del color del papel, la misma de los demás rótulos del lápiz (el criterio del Laboratorio reserva Outfit para lo administrativo y Latin Modern para el poema; una tercera letra sería ruido). En el Registro: $[\,v_i \ldots \text{«eje»} \ldots v_j\,]^n$ y $v_i\ \text{«a»}\ \text{— «eco» →}\ v_j\ \text{«b»}$.
- **Dónde se dibujan.** La forma de la cabeza, en la punta misma; los demás signos, en fila al costado de la punta: en una línea horizontal, arriba y hacia el cuerpo de la línea; en una vertical, a la derecha y un poco antes de la punta; en el margen, a la izquierda del vértice, sobre el eje del brazo (16-12-2026: así la punta que baja de un signo y la que sube del siguiente no se encuentran, y no parecen del signo de adentro); cada columna del margen se abre lo que pidan sus signos. Si ahí la pisa otra fila o el brazo de otro signo, se corre un renglón hacia afuera del tramo. Si dos filas se tocarían, una se corre. **Los signos de análisis no tapan el texto** (16-12-2026). En el margen, muchos signos en una punta van en bloque, de a renglones cortos (64 px) que crecen hacia afuera del tramo. En el texto, junto a la punta caben uno o dos signos si no tocan letras ni líneas; con tres o más, o si tocarían algo, en la punta queda una letrita (a, b, c…) y los signos van al margen derecho, a la altura del renglón de esa punta: una glosa, como las notas de un aparato crítico. Si las glosas no entran, el poema se abre a la derecha lo justo. El Registro siempre los anota completos.
- **Sello o cabeza según el gesto:** tocar una palabra pone ahí los signos de la punta elegida, en fila sobre la palabra; trazar una línea los pone en las puntas. Sin signos elegidos, un toque no deja nada. Para trabajar solo con sellos, la herramienta **Sello** (junto a Lápiz y Goma): cualquier toque o trazo cerca de una palabra pone los signos elegidos, nunca una línea. Así cualquier cabeza, signo o marca del editor se usa como sello, con o sin arista.
- **Por omisión**, mientras no se elija nada: el corchete del margen sube arriba y baja abajo; la línea entre palabras y el lazo terminan en vértice. En cuanto se toca un signo, se dibuja exactamente lo elegido.
- **Signos propios.** «Otro…» (escrito) y «Dibujar un signo» (a mano) los guardan en la paleta personal, en el navegador. Junto a cada uno, un botón chico «−» lo quita de la paleta, con confirmación; lo ya dibujado no cambia. Los signos de la paleta del sistema no se pueden quitar.
- Los sellos de la mentora (acierto, espiral, aligerar, lupa, duda, hallazgo) están en el grupo Sellos, aparte.
- **Anidación, siempre a la izquierda de los versos** (como las suposiciones anidadas de una deducción del cálculo proposicional): ahí quedan los vértices.
  - **El corchete va por omisión**, como en la deducción. Llave y paréntesis se eligen en la fila «Margen» de la paleta: la forma ya no la decide la mano (un trazo apurado parecía llave sin quererlo). Lo dibujado antes conserva su forma.
  - Un tramo de un solo verso, o de versos muy juntos, se abre un poco para que se lea como signo y no como una raya; la llave ya no hace un dibujo raro hacia la izquierda.
  - **Las puntas se enganchan al centro del verso** y terminan antes del número: el signo nunca tapa la numeración.
  - **El nivel acomoda solo la separación:** un signo dentro de otro va más cerca del texto, a distancia fija; el de afuera se corre. El margen se ensancha lo que haga falta.
  - **Los signos del margen son relaciones entre versos, no bloques** (16-12-2026; para bloques está la caja). Pueden ir solos, uno dentro de otro, cruzados, empezar dentro de uno y terminar fuera de todos (o al revés), unir versos que quedaron dentro de dos signos distintos (del 1 al 5, del 6 al 10 y del 3 al 8). Si dos signos terminan en el mismo verso, sus puntas se escalonan.
  - Respeta el color elegido, también en la línea.
  - En el Registro: $[\,h_0\ v_i \ldots v_j\ h_1\,]^{n}$, con $($ y $\{$ para paréntesis y llave: versos $i$ a $j$, nivel $n$, con todos los signos de cada punta, p. ej. $[\,\uparrow\uparrow\ \oplus\ \blacktriangle\ A\ v_1 \ldots v_8\ \downarrow\,]^{0}$.
  - **Tema en cualquier punta.** Una letra al inicio, al final o en las dos. Inicio y cierre distintos dicen una transición: A al inicio y B al final es un tramo que pasa de A a B ($A\!\to\!B$ en la forma temática).
  - **Subtemas automáticos.** Con «Proponer letras» (o «Proponer números»), el tema no se guarda escrito: se calcula por la posición, cada vez que se dibuja. Afuera de todo tema, la primera letra libre (A, B…) o el primer número (1, 2…); adentro de un tema, el tema de afuera más un número: dentro de A, A.1 y A.2; dentro de A.1, A.1.1. Si se cambia la letra del de afuera (A por C), los de adentro pasan solos a C.1, C.2. Un corchete sin tema en el medio no corta la jerarquía. Un tema escrito a mano («la casa», una minúscula) se respeta tal cual y no ocupa letra. Fuera del margen (una línea, un sello), «Proponer» elige al dibujar la primera letra libre.
  - **Forma temática** en el Registro: los temas en orden, con los subtemas entre paréntesis: $A\,(A.1\,(A.1.1)\;A.2)\;B$; un tema que vuelve se repite ($A\;B\;A$); con un tema libre, $\text{la casa}\;A$.
  - **Leyenda del lado de afuera**, a media altura del lomo, con «En el medio» (ver arriba).
  - Lo guardado con el formato anterior (un signo por punta, tema y relevancia aparte; «fuera de tema» como relevancia) se lee y se pasa solo al de ahora.
  - **Corchetes cruzados.** Se dibujan tal como se trazaron, sin ajuste: cada corchete va en su columna, todos se ven enteros, y donde el brazo de uno atraviesa el lomo de otro pasa por encima con un puente (el lomo se interrumpe un poco a cada lado del brazo), así se ve cuál sigue y cuál cruza. El Registro anota el cruce.
- **Corte entre versos o estrofas** (16-12-2026). Una raya recta y horizontal en el blanco entre dos versos (o entre estrofas) se reconoce como corte: va de punta a punta del poema y se engancha a los dos versos, no a la pantalla. Sirve para decir «lo que vale está de este lado». El estilo dice la seguridad (propuesta, se puede usar cualquier otro): continuo, *seguro*; cortado, *podría no estar*; punteado, *a evaluar*. Lleva signos en las puntas y leyenda en el medio. En el Registro: «corte entre v4 y v5 (podría no estar)».
- **Cajas** (16-12-2026). Un rectángulo dibujado alrededor de palabras se vuelve una caja prolija:
  - si encierra versos enteros (uno, varios, una estrofa, varias, el poema), va de punta a punta de esos versos; si encierra parte de un verso, solo esas palabras, hasta una sola;
  - una caja dentro de otra queda con más aire, para que las líneas no se toquen; las cajas van entre el número del verso y el texto, sin entrar en el margen de los corchetes;
  - estilo de línea y color, los de la paleta;
  - **etiquetas por fuera**: todo va abajo a la derecha, en orden de lectura: «Al inicio», «En el medio», «Al final». Primero se lee el poema y después el análisis (16-12-2026; antes «Al inicio» iba arriba a la derecha y «En el medio» abajo a la izquierda). Cada esquina admite todo: forma, tensión, densidad, valor, relevancia, marcas del editor, tema y texto libre, en el orden de Peirce (los signos antes del concepto);
  - en el Registro: ▭(v1 … v4) para versos enteros, ▭(«mar») para palabras, con sus etiquetas.
- **Recorte que sigue el texto** (16-12-2026). Herramienta **Recorte**, junto a Sello: funciona como un resaltador. Se apoya el lápiz en una palabra y se suelta en otra; queda encerrado, en orden de lectura, todo lo que va de una a otra. Si es dentro de un verso, es un cuadro de esas palabras. Si pasa a otro verso, el contorno sigue el texto, como una selección: el primer verso desde la palabra elegida hasta el final del bloque, los del medio enteros, el último desde el comienzo hasta su palabra. Por eso no es un rectángulo sino una figura en escalera, con vértices rectos, que se mete entre los versos para no encerrar lo que no se quiere. Si el primer pedazo y el último no se tocan a lo ancho, quedan dos piezas.
  - Los bordes caen en el blanco entre palabras y entre versos: no tocan las letras. Dos recortes vecinos (uno termina en «yo» y el otro empieza en «te») dejan entre sí un poco de aire, unos 3 px, y nunca se pegan.
  - Estilo, color y etiquetas como en las cajas: todo abajo a la derecha, en orden de lectura.
  - Se engancha a la primera y a la última palabra: si se agregan palabras en el medio, quedan adentro.
  - En el Registro: ▭(«Uno» … v2 «yo»), con sus etiquetas.
- **Verso a verso y el dibujo** (16-12-2026). Verso a verso es para mirar un verso solo: el dibujo del lápiz se oculta. Si se abre el lápiz, el dibujo vuelve, para poder editarlo en ese modo.
- **Trayectoria de la revisión** (hecha el 16-12-2026): además del Registro del estado final, un registro genético de las observaciones (crítica genética aplicada a la propia lectura).
  - Cada sesión de trabajo deja una instantánea del Registro: renglón por renglón, por trazo, más la forma temática. Una sesión termina tras una hora sin cambios, como en Elaborar.
  - Dentro de una sesión la instantánea se reemplaza: lo que se prueba y se deshace en el momento no deja rastro. Si una sesión termina igual que la anterior, tampoco.
  - Deshacer no borra la trayectoria: si se deshace una marca de una sesión anterior, queda anotado que se quitó.
  - Debajo del Registro, plegada, «Trayectoria de la revisión»: cuántas sesiones hubo y, para cada marca con historia, cuándo nace, cambia, se quita o vuelve. Las marcas que siguen como nacieron en la primera sesión solo se cuentan. Aparece desde la segunda sesión.
  - Se guarda dentro del poema (`trayectoria`), así viaja en las copias de seguridad. Tope de 120 sesiones: se funden las intermedias, nunca la primera.
  - Falta: la página «Trayectoria de la revisión» en el PDF.
  - En términos formales: si $R_k$ es el Registro al cerrar la sesión $k$, la trayectoria de una marca $m$ es la sucesión $\bigl(R_1(m), R_2(m), \dots, R_n(m)\bigr)$, donde $R_k(m) = \varnothing$ si la marca no está; se muestran solo los pasos donde $R_k(m) \neq R_{k-1}(m)$.
- **Encerrar** (antes «Corchetes» en Más): llaves, corchetes y paréntesis alrededor de palabras. Es otra cosa que el corchete de anidación.
- **Relaciones:**
  - Diccionario de base: eco, se transforma en, se opone a, causa, resuena, límite, recíproca.
  - Cada relación es un nombre más un aspecto $(e, h_0, h_1)$.
  - Cualquier combinación se guarda como relación propia, en el navegador de cada uno.
- **Estado (15-12-2026, primera versión en pantalla; ampliado el 16-12-2026 con Sello, Recorte, En el medio, ✓ ✗ ?, corte y cajas):** botón Lápiz en el riel; paleta con estilos, margen (corchete, llave, paréntesis), punta, los signos en el orden de Peirce con contador de intensidad, Tema (Proponer letras o números, A–Z, Otro…, Fuera de tema, Sin tema), signos propios (con «−» para quitarlos), colores; Goma (se pasa por encima del trazo); Borrar todo (pide confirmación y se puede deshacer); en el teléfono la paleta se pliega y el dedo dibuja; con el lápiz del iPad, el dedo sigue desplazando y haciendo gestos. Reconoce: toque (sello, solo si hay un signo o un rótulo elegido; nunca un punto suelto), garabato (tachar), raya recta por el medio de las letras (tachar también, tenga la punta que tenga: se redibuja a la mitad de la altura de la x; las líneas entre palabras van por debajo o por encima de las letras, nunca por el medio; 16-12-2026) La tachadura del lápiz es una propuesta: la palabra sigue a la vista bajo la raya. En el Registro, cada tachadura tiene «Aplicar»: sus palabras salen del texto (no van a la espera: es una supresión decidida), «Inicio» y «Los dos» las siguen mostrando tachadas, y el Registro dice «v1 tachado: «pileta» — aplicado», con el verso que tenían. Se puede deshacer. En notación: si $\tau_n$ es el texto, aplicar $T(w)$ da $\tau_{n+1} = \tau_n \setminus \{w\}$, y la memoria es $w \in \tau_n \setminus \tau_{n+1}$ (16-12-2026)., anidación a la izquierda (corchete por omisión, o la forma elegida en la paleta), conexión por la derecha, óvalo, rectángulo y triángulo alrededor de palabras, lazo con cola, línea entre palabras o con una punta libre, y lo libre. El Registro, debajo del poema, dice cada trazo en palabras (anidación en notación formal, conexiones, líneas, figuras, sellos, lo libre) y la forma temática. «Dibujar un signo»: el próximo trazo se guarda como signo propio, con nombre opcional, en la paleta personal (en el navegador), y el Registro lo nombra. Falta: seleccionar y mover un trazo.
- Equivalencias para importar lo hecho con la versión de Grok: cabeza más posición → $(h_0, h_1)$; «Sube y baja» → $(\uparrow, \downarrow)$; «Positivo y negativo» → $(\oplus, \ominus)$; extremos «Concreto y abstracto» → $(\bullet, \circ)$; «Abstracto en el extremo» → $h_1 = \circ$.

## En espera y Elaborar (decidido el 15-12-2026)

**En espera** guarda unidades que vuelven al poema tal como están. Cada unidad conserva su tipo:

| Tipo | Qué es | Cómo se ve |
|---|---|---|
| Palabra | una palabra | ficha suelta |
| Fragmento | varias palabras seguidas de un mismo verso | ficha larga, sin corte de verso |
| Verso | un verso entero | una línea en la letra del poema, con su número de origen («v. 3») |
| Bloque | varios versos | líneas con un corchete al costado («vv. 5–8») |

- Al volver, cada unidad vuelve como lo que es: un verso o un bloque soltado entre versos es verso; una palabra o un fragmento soltado entre palabras entra en el verso. Un verso soltado dentro de otro pide confirmación, porque deja de ser verso.

**Elaborar** abre una unidad de trabajo con un segmento: vuelve transformado.

- Se comporta como un poema propio: inicio, final, marcas, lápiz, notas, guardados, comparación verso a verso. Arriba dice de dónde salió: «Componente de *título*, versos 5–8».
- **Por omisión se saca el original** y en su lugar queda una marca fina: «vv. 5–8 en elaboración».
- **Variante** (opción): el original queda en el poema y se trabaja una copia; al reintegrar se elige cuál queda.
- **Reintegrar** devuelve el segmento elaborado al lugar de la marca, o adonde se lo arrastre.
- Las palabras conservan su identidad: la comparación del poema muestra lo que cambió en el segmento y agrega «elaborado en *n* sesiones». En el PDF, la trayectoria del segmento va como página propia.
- Formalmente: $P = \langle v_1,\ldots,v_n\rangle$, $S = \langle v_i,\ldots,v_j\rangle$; elaborar $\varepsilon(P,i,j) = (\langle v_1,\ldots,v_{i-1},\kappa,v_{j+1},\ldots,v_n\rangle, S)$; se trabaja $S \to S_1 \to \cdots \to S'$; reintegrar $\rho(P',S')$ pone $S'$ en el lugar de $\kappa$. En espera es el caso $S' = S$.

## Marcas y leyendas

- Resaltado y subrayado se acumulan en capas: varios colores en la misma palabra, varios subrayados uno debajo del otro.
- **Leyendas por análisis:**
  - Cada color tiene un nombre editable. La leyenda de base es la de Revisión: rojo, problema de construcción; amarillo, observación; verde, acierto; azul, sugerencia; violeta, posibilidad compositiva.
  - Hay leyendas propias: isotopías, líneas narrativas, energía.
  - Las leyendas se guardan en el navegador y dentro de cada guardado.
- **Solo este color:** lo demás baja casi a transparente y el resaltado se vuelve suave.
- **Cómo se usa (hecho, 16-12-2026):** el botón Marcar del costado abre la paleta: Resaltar o Subrayar, los ocho colores con su nombre, el estilo del subrayado (los seis del lápiz), Quitar, Solo este color y la leyenda (Revisión, Isotopías, Líneas narrativas, Energía, Libre; Nombres para escribir los propios). Con la paleta abierta, lo que se toca o se recorre queda marcado al soltar; tocar de nuevo con lo mismo lo quita. También el título. Atajos: R resalta, S subraya (con selección, marca ya). Varios resaltados se reparten la altura de la palabra en franjas; los subrayados van uno debajo del otro. Cada capa se dice en el Registro: `v2 subrayado azul, cortado (sugerencia): «sed»`. Lógica pura en `js/marcas.js`. Si dos palabras seguidas llevan la misma capa, la capa sigue por el blanco entre ellas. En Nombres, cada color dice qué hace: solo nombra, elabora una cadena isotópica (va al final del Registro: `cadena isotópica (agua): «agua» v1, «sed» v2`) o tiende un hilo en el margen derecho, con un punto en cada verso donde aparece.
- **Hilo:** una línea en el margen une las apariciones de un color.
- **Cadena isotópica:** se elabora sola en el Cuaderno a partir de lo resaltado con ese color.
- **Sellos** (nombres editables):
  - tilde: acierto;
  - espiral: seguir trabajando;
  - círculo punteado gris con guion: aligerar (distinto de negativo, ⊖);
  - lupa: para explorar;
  - pregunta: duda;
  - destello: hallazgo;
  - además, tocando una palabra con un signo elegido de la paleta del lápiz: sube, baja, positivo, negativo, abstracto, saturación, concreto (no se repiten como botones aparte).
- Los sellos se enganchan a la palabra y van en el blanco de arriba, nunca encima de las letras.
- Elegir un sello no cambia el color de las demás herramientas.

## Concepto

Sobre la palabra (titulillo), Recuadro con nombre, Conexión con nombre, Nota. Hay un menú de conceptos (anáfora, isotopía, encabalgamiento, foricidad, condensación, imagen, sinestesia, contraste) y también se puede escribir uno libre.

**Hecho (17-12-2026).** Botón Concepto en el costado; abre una paleta como la de Marcar (cerrar una abre la otra; el lápiz se apaga). Se elige qué poner y el concepto del menú (los más usados primero, contados en el navegador; «Otro…» agrega uno propio que queda en el menú), y se toca o se recorre:
- **Sobre la palabra:** el nombre, chico y en versalitas (como pide la norma para los conceptos), encima de las palabras; si están en varios versos, encima de cada tramo. El verso toma un poco más de aire para que no toque el de arriba.
- **Recuadro:** un marco por verso alrededor de las palabras, con el nombre en el borde de arriba.
- **Conexión:** se recorre la primera parte, después la segunda («Cancelar» la deja). Entre versos, la línea sale por la derecha de cada parte y se curva en el margen, después de los hilos, sin cruzar el texto; en el mismo verso, un arco por debajo. El nombre va en la curva.
- **Nota:** se recorren las palabras y se escribe el texto; un número volado queda después de la última palabra y la nota se lee debajo del poema, numerada en el orden del poema. El concepto es optativo.
Tocar un nombre, un número o una nota permite cambiarlo; todo se deshace y viaja con el poema (`doc.notes`). Va también en el título. En el Registro: `v1–v2 titulillo (anáfora): «Bajo» «bajo»`, `v2–v3 recuadro (encabalgamiento): «…»`, `v1 conexión (contraste) v4: «tierra,» — «semilla.»`, `v0 nota 1: «dormida». Texto.`; en el Cuaderno tiene su filtro, Conceptos. Lógica pura en `js/conceptos.js`; el dibujo, en `conceptosVista` (`js/render.js`). Los conceptos van en el Registro en LaTeX; pendiente: llevarlos al PDF de la devolución.

## Cuaderno (panel inferior, pantalla dividida)

Una línea divisoria que se arrastra. Tres pestañas:

1. **Esquema:**
   - árbol, llaves o cadena, dibujados desde una sola estructura;
   - ramas libres; el rótulo «binario» aparece solo, y hay un binario estricto opcional;
   - nombre en las ramas; varios esquemas por poema;
   - nodos anclados a palabras, que muestran sus versos;
   - se escribe sobre el dibujo o en la lista: Enter, Tab, Mayúscula + Tab.
2. **Registro:**
   - cada anotación escrita formalmente: verso, palabras, etiqueta;
   - filtros por tipo, autor y guardado;
   - edición en los dos sentidos, entre el poema y el registro.
3. **Lista** para el alumno:
   - Tarea: pendiente → hecha.
   - Valoración: sin responder → de acuerdo · lo conversamos.
   - La aplicación propone «¿ya está hecha?» cuando el verso de una tarea cambió.

**Hecho (17-12-2026).** Botón Cuaderno en el costado; el panel ocupa la parte de abajo y la línea divisoria se arrastra (el alto queda guardado). Esquema: varios por poema; el nombre es la raíz; se escribe como lista (Enter, Tab, Mayúscula + Tab; Borrar en una rama vacía la quita); Anclar engancha una rama a las palabras seleccionadas y muestra sus versos (tocarla en el dibujo las muestra en el poema); árbol, llaves o cadena (la cadena une cada rama con la siguiente en orden de lectura); «binario» aparece solo y el binario estricto señala lo que no lo es; en el Registro se escribe con corchetes: `«La semilla»[«Encierro»[«tierra» (v1), «oscuras»], «Espera»]`. Registro: todo junto, con filtros (lápiz, marcas, fundamentos, esquemas; el filtro por autor y guardado queda para cuando haya más de un autor); tocar una línea muestra sus palabras en el poema; Quitar la borra del poema; los Fundamentos van ahí mientras el Cuaderno está abierto. Lista: una tarea se engancha a las palabras seleccionadas; si se reescriben, sigue en su verso. Lógica pura en `js/esquema.js` y `js/lista.js`; el panel, en `js/cuaderno.js`.

## Operadores

| Operador | Símbolo |
|---|---|
| Supresión | − |
| Adición | + |
| Sustitución | ↦ |
| Permutación | ↔ |
| Negación | ¬ |
| Corte de verso | / |
| Unión de versos | ⌒ |
| Expansión | 𝆒 (U+1D192) |
| Condensación | 𝆓 (U+1D193) |
| Integración | ⋈ (U+22C8) |

Los tres últimos son propios del Laboratorio (17-12-2026, a pedido de la persona, que propuso < > ∈): se eligen solo desde el menú. Expansión y condensación usan las horquillas de la notación musical, crescendo y decrescendo (el material crece, se concentra), y no < >, que en el lápiz son el dilema y el vértice; integración usa la reunión del álgebra relacional (junta lo que estaba separado), y no ∈, que en ISO 80000-2 es la pertenencia. La persona eligió estos signos (opción A) frente a las flechas ⇹ ⇼ ⊔ y las siglas E C I (17-12-2026). Las horquillas llevan su propia fuente (`fonts/horquillas-noto-music.ttf`, Noto Music, OFL), en la pantalla y en el PDF. La devolución usa conservar, explorar y reparar (confirmado por la persona el 17-12-2026).

**Lista de etiquetas (17-12-2026).** En Fundamentos, «Lista de etiquetas» muestra cada etiqueta con cuántas veces se eligió y una casilla: tocarla la saca del menú o la vuelve a poner, así van quedando las que sirven con el uso. También cuenta los operadores. «Copiar la lista» la lleva como texto, de la más usada a la menos.

Se proponen solos a partir de la comparación entre el inicio y el final. El mentor confirma y escribe el fundamento.

**Registro de fundamentos (hecho, 16-12-2026).** Debajo del Registro, una fila por verso que cambió: «está la semilla» pasa a «duerme la semilla». Los operadores propuestos se ven punteados, con «propuesto»; Confirmar los deja elegidos; «+ Operador» (menú) suma otro; tocar uno lo saca; «Volver a lo propuesto» deshace la elección. «Por qué»: etiquetas de un menú agrupado por las nueve categorías de la Obra (proyecto poético, significación, imaginario, lenguaje, sintaxis, sonoridad, ritmo, estructura, enunciación), cada una entera o por una de sus distinciones, que se dice con su categoría: «pausas (ritmo)» (17-12-2026; ver `docs/CATEGORIAS.md`), y «Otro…», que queda en el menú propio del navegador; más un texto libre. Los menús ponen primero lo más usado: la aplicación cuenta en el navegador cada operador y etiqueta elegidos (análisis de uso; falta exportarlo). Todo se deshace y viaja con el poema (`doc.fundamentos`, por verso del inicio). La devolución toma los operadores elegidos y agrega «Fundamento: …» a la nota del verso. Lógica pura en `js/fundamentos.js`.

## Título y participante (16-12-2026)

Criterio: mínimo perceptivo, máximo operativo. Cada dato aparece una sola vez, en el lugar que corresponde a su función.

- **Quién lo escribió** es un dato administrativo: va en la barra de arriba, debajo del tipo, muy chico y en gris, sin repetir «Alumno». Tocarlo permite corregirlo. Nunca entra en el cuerpo del poema.
- **El tipo** se elige en ese mismo lugar: cerrado muestra solo el tipo; abierto, debajo de «Alumno» están los alumnos con carpeta compartida y «Agregar alumno…». Al elegir un alumno, si el poema no tenía nombre, toma el suyo; ese nombre sigue a la elección: si después se elige otro alumno, cambia, y si se pasa a otro tipo de participante, se quita (16-12-2026). El nombre que escribió la persona no se toca.
- **El título** pertenece al texto: es el **verso 0**, en itálica, un poco más chico, numerado 0 y alineado con los versos. No se repite en la barra. Tocarlo permite cambiarlo; se puede deshacer. Desde el 16-12-2026 sus palabras son palabras del texto, con identidad propia (`doc.tit`, en `js/model.js`): el lápiz las trata como las de cualquier verso (círculo automático, figuras, lazo, tachado, recorte, sellos, líneas desde y hacia los versos, corte entre el título y el verso 1, aire para las cabezas), y el Registro las anota como v0. Al reescribir el título se conservan, en orden, las palabras que no cambian, y con ellas sus marcas. Lo propio del título se mantiene: se reescribe con su campo y sus palabras no se arrastran a los versos. Los documentos anteriores arman las palabras del título al abrirse.
- ‹ › pasan de poema y cambian a la vez nombre y título.
- En el teléfono la barra muestra solo las flechas; tipo y nombre se ven en la Biblioteca.

## Vistas

- Inicio, Los dos, Final.
- Verso a verso: el verso activo nítido y el resto aclarado.
- Poema anterior y Poema siguiente.
- Letra más grande o más chica.
- Buscar.
- Noche.

## Biblioteca y entrada de poemas (hecha, 16-12-2026)

Pedido de la persona: que los poemas lleguen sin copiar ni pegar, ordenados por tipo de participante, y que se pueda pasar de uno a otro dentro de la misma caja de edición.

- **Cuatro tipos de participante**: Visitante, Alumno, Mentor, Autor (consagrado, para análisis). Cada poema guarda su tipo, el nombre de quien lo escribió (si corresponde) y de dónde vino (campus, sitio, pegado, archivo, Drive).
- **Biblioteca** (pantalla de inicio): arriba, ‹ Tipo › para cambiar de tipo, con la cantidad de poemas; debajo, cuatro botones para ir directo a un tipo; después, los poemas de ese tipo, del más nuevo al más viejo. Tocar uno lo abre. Al final, «Poema nuevo · Tipo»: lo que se pega ahí queda en ese tipo. La aplicación recuerda el último tipo abierto. Al empezar por primera vez, Mentor.
- **Dentro del poema**: ‹ › en la barra superior pasan al poema anterior o siguiente del mismo tipo, sin volver a la Biblioteca; al lado, «2 de 5» y un selector para cambiar el tipo del poema (el cambio se puede deshacer). En el teléfono quedan solo las flechas; el tipo se cambia desde la Biblioteca. Dentro de un segmento en Elaborar las flechas se ocultan: primero se vuelve al poema.
- **Poemas repetidos**: si llega un poema que ya está (mismo texto, sin contar espacios ni líneas en blanco de más, y mismo autor), se abre el que estaba y se avisa.
- **Entrada desde el sitio** (contrato con la versión de Grok): el botón «Revisar» del campus o del sitio abre esta aplicación con el poema en la dirección, después de `#` (`#nuevo=<texto>&tipo=alumno&autor=<nombre>&titulo=<título>`, cada valor con `encodeURIComponent`; `tipo` es `visitante`, `alumno`, `mentor` o `autor`, y si falta, `visitante`). Lo que va después de `#` no se manda a ningún servidor. La aplicación crea el poema, lo clasifica, lo abre y borra el texto de la dirección. Si el sitio la inserta en un marco, lo mismo por `postMessage` con `{tipo: 'revisar-el-poema:nuevo', texto, participante, autor, titulo}`, aceptado solo desde laboratoriodelpoeta.com.
- **Materiales de la clase** (16-12-2026; `docs/CAMPUS.md`): con el poema llegan la nota de intención (dos partes: el poema y la sesión), el micro ensayo y el diario de la semana. Un solo botón, «Clase», los despliega en pestañas; en Drive van a la carpeta de la clase («AAAA-MM-DD · Título»), dentro de la compartida del alumno, donde también va la devolución al entregar. La devolución (`docs/ENTREGA.md`) abre con «Tu intención».
- **Límite**: sin servidor, un poema queda en el navegador de quien aprieta «Revisar». Para que el mentor reciba en su iPad los poemas de alumnos y visitantes hace falta un buzón: el mismo programa de Google (Apps Script) de «Entregar al mentor», que guarda en Drive, y una «Bandeja» en la Biblioteca que los trae de ahí.

## Guardar, PDF y trayectoria

- **Preguntas dentro de la página** (16-12-2026): nunca `confirm()` ni `prompt()` del navegador; en el iPad hacen reaparecer la barra de Safari que la persona ocultó. Se usa `js/dialogo.js`.
- **Guardar** crea avances numerados, como los guardados de la versión de Grok. **Términos de la génesis** (16-12-2026): *avance* es cada estado del texto, escrito o mental (recordado, presente o proyectado); el avance escrito es el «estado» de la crítica genética, y el mental amplía la noción a lo que no deja huella. *Variante*: diferencia puntual entre dos avances. *Versión*: reescritura global. «Estado» queda reservado para el estado narrativo.
- **Guardado automático** de cada cambio, con «Recuperar lo que estabas haciendo».
- **PDF de la revisión**, con el formato actual de la versión de Grok:
  - Revisión;
  - Revisión detallada;
  - Tres niveles.

  Le suma la página **Verso a verso**:
  - columnas: número, inicio, final si cambió, operador y fundamento;
  - debajo, Anotaciones del mentor (el Registro), el Esquema y «Para el próximo avance» (la Lista).
- **Cita según la MLA** (16-12-2026): todo PDF y toda versión que se lee llevan al pie, bajo «Obra citada», la referencia del trabajo, para citarlo (también en una tesis); arriba, título, autor y fecha como encabezado. Formato (`js/cita.js`), con la ortotipografía de la RAE:
  - alumno: Pérez, Ana. «Mar de sal». Poema inédito, revisado por Nombre Apellido, sesión de mentoría, avance 3, Laboratorio del Poeta, 16 de diciembre de 2026.
  - visitante: igual, con «encuentro»; poema propio: «Poema inédito»; autor consagrado: «Análisis de Nombre Apellido».
  - El autor se invierte (Apellido, Nombre) cuando son dos palabras o viene con coma; con más palabras no se adivina: se escribe «Apellidos, Nombre». El avance es el número del guardado. El nombre del mentor se escribe una vez en la Biblioteca («Para las citas») y queda en el dispositivo.
- **Nombre de los archivos:** «Persona — Título» (como una referencia: autor, obra), así en cada carpeta se agrupan por persona; si el poema es de un alumno de la lista, con el nombre de la lista.
- **PDF de la trayectoria:** una página por guardado, marcando qué cambió respecto del anterior.
- **Sin zoom accidental:** tocar varias veces con el dedo o el lápiz nunca agranda la página (en la versión de Grok, el doble toque de Safari la agranda entera). El tamaño de letra se cambia con A− y A+; el pellizco con dos dedos sigue disponible. Cómo (16-12-2026): todos los botones llevan `touch-action: manipulation` (el doble toque ya no agranda) y los campos de texto tienen al menos 16 px (Safari agranda al escribir en uno más chico). No se usa `maximum-scale=1`: impediría el pellizco en Android. Refuerzo (16-12-2026, porque Safari en el iPad igual agrandaba): el segundo toque rápido fuera del poema se toma como un toque común; se cancela el zoom y, si fue sobre un botón, se aprieta igual (`sinZoomDobleToque` en `js/main.js`). El poema, En espera y Elaborar conservan sus gestos de doble toque.
- **Subir a Drive:** en el iPad, Archivos no se conecta con Google Drive, así que no se sincroniza: se sube. Un programa de Google (Apps Script) en la cuenta de la mentora recibe el archivo y lo guarda en una carpeta de Drive. Un botón, sin pasar por Archivos.
- **Compartir** usa la hoja de compartir del sistema (Mail, mensajes, la aplicación de Drive si está instalada). Es la salida de respaldo si no hay conexión con el programa.
- **Entregar al mentor:** un programa de Google (Apps Script) en la cuenta del mentor guarda la revisión en Drive/Alumnos/nombre. Lo protege la clave del enlace del campus.
- **Archivo de revisión:** se exporta y se abre de nuevo. Es la vía para pasar trabajos entre mentor y alumno sin servidor.

## Cimientos

1. Formato de datos único, con número de versión y anotaciones separadas del texto (standoff). Cada palabra tiene identidad propia, así las marcas viajan con ella.
2. Importar los guardados de la versión de Grok: directamente si la aplicación vive en el mismo dominio, o por archivo.
3. Base de datos del navegador (IndexedDB), almacenamiento persistente, instalable en la pantalla de inicio y con funcionamiento sin conexión. Safari borra los datos de un sitio a los 7 días sin uso si no está instalado.
4. Copia de seguridad en archivo.
5. Detección de dos pestañas con el mismo poema.
6. Un solo historial para deshacer, que cubre todas las acciones.
7. Pruebas automáticas antes de cada publicación.
8. Un informe de errores que se copia; nada se envía solo.
9. La aplicación es un bloque cerrado que el sitio solo inserta, con un contrato fijo: abrir poema, guardar, Llevar a, campus.
10. Publicación en una dirección aparte, con un interruptor para cambiar de versión y la versión de Grok como respaldo.
11. Accesibilidad:
    - botones de al menos 44 puntos;
    - VoiceOver;
    - contraste también en Noche;
    - sin animaciones para quien las desactiva;
    - colores siempre con su nombre.
12. Textos en español y en inglés desde el comienzo.
13. Tipografías propias dentro de la aplicación.
14. Un recorrido inicial de 30 segundos para aprender los gestos, y una hoja «Gestos» en Más.
15. Preparada para la App Store: aprovecha el lápiz, funciona sin conexión, usa Archivos y la hoja de compartir. Hará falta una política de privacidad.

## Etapas

**Etapa 1:**
- todo lo de la versión de Grok;
- los cimientos;
- gestos y barra;
- marcas en capas, leyendas y sellos;
- lápiz con relaciones, etiquetas y enganche;
- Concepto;
- Cuaderno (Esquema, Registro, Lista);
- operadores;
- los PDF, con la página Verso a verso;
- Compartir y archivo de revisión;
- **Guardar en Drive** (hecho el 16-12-2026; reemplaza a Entregar al mentor mientras haya un solo mentor):
  - un botón en la barra; la primera vez se abre la ventana de Google (permiso `drive.file`: la aplicación solo ve lo que ella crea);
  - crea en el Drive propio «Revisar el poema» con Visitantes, Alumnos, Mentor y Autores; cada poema es un archivo «Título — Autor.json», con el formato de la copia de seguridad (se vuelve a abrir con «Recuperar una copia»);
  - después sube solo al Guardar, al volver a la Biblioteca y al pasar a otro poema; si cambia el tipo, el archivo se mueve de carpeta; sin conexión o sin permiso queda «Pendiente» y se sube la próxima vez;
  - cada alumno hace lo mismo en su Drive; «Dejar de guardar en Drive» está en la Biblioteca;
  - las carpetas llevan una marca invisible (appProperties): se las encuentra aunque se muevan o cambien de nombre, desde cualquier dispositivo;
  - **carpetas compartidas de los alumnos** (16-12-2026): en la línea chiquita de arriba de un poema de alumno, un menú elige su carpeta compartida (o la toma sola si el nombre del autor coincide); «Agregar alumno…» abre el selector de Google, que arranca en la carpeta de alumnos de la persona (la elige una vez en la Biblioteca, o se toma sola: la que contiene a las primeras carpetas elegidas) y deja marcar varias carpetas de una vez. El archivo de trabajo (.json) queda en la carpeta privada «Revisar el poema › Alumnos › nombre»; en la compartida va solo la versión que se lee (.txt por ahora; el PDF cuando esté), y solo al entregar: «Guardar» guarda un avance en el dispositivo y el respaldo privado en Drive, sin que el alumno vea nada; el botón de Drive, a la derecha de «Guardar», entrega (16-12-2026: pedido de la persona; la entrega final será un PDF con los avances, en el formato de los informes de mentoría). «Ya no es alumno» lo saca de los menús y deja de actualizar lo compartido; lo que está en Drive queda. La clave del selector de Google se pega una vez en la Biblioteca y queda solo en ese dispositivo;
  - proyecto de Google «Revisar el poema» en modo de prueba: solo entran las cuentas anotadas como usuarios de prueba (hasta 100); para abrirlo a todos hace falta la verificación de Google, con política de privacidad.
- **Registro en LaTeX:** exportar las anotaciones en notación formal, listo para compilar (decidido el 16-12-2026). **Hecho (17-12-2026):** en el Cuaderno, pestaña Registro, «Descargar LaTeX» (archivo `AAAA-MM-DD · Registro de «Título».tex`) y «Copiar LaTeX». Documento completo para XeLaTeX (en Overleaf: Menú, Compilador, XeLaTeX): encabezado con título, fecha y cita MLA; el poema numerado (el título es el verso 0; los blancos entre estrofas, como aire); y una sección por cada parte del Registro (Lápiz con la forma temática, Marcas, Conceptos, Fundamentos, Esquemas, Lista para el alumno), con los mismos renglones que en la aplicación. Signos: los que tienen nombre matemático van en modo matemático (↦ ↔ ¬ ⋈ ⌒ ⊕ ↑ ↓); las horquillas de expansión y condensación se dibujan con TikZ; los demás, con fuentes de respaldo de TeX Live (STIX Two Math o Latin Modern Math para los matemáticos, DejaVu Sans para el resto), elegidas según lo que haya instalado; el exponente (nivel) y el subíndice (tema) del lápiz salen como tales. El español de babel se usa si la instalación lo trae. Lógica pura en `js/latex.js`;
- **Ejemplario por recurso:** un fragmento marcado se guarda con un toque en una antología de ejemplos ordenada por recurso, para enseñar y publicar (decidido el 16-12-2026).

- **Menús de operadores y de etiquetas** en lugar de escribirlos a mano, con **Registro de fundamentos** (la explicación de cada operación) (decidido el 16-12-2026);
- **Análisis de uso:** la aplicación cuenta qué operadores y etiquetas se usan (los del mentor y los de los alumnos) y lo exporta; con eso se proponen etiquetas fijas y se mejora la aplicación (decidido el 16-12-2026).

- **Devolución: categorías (17-12-2026).** Al Kit (1 a 10) se suman Expansión, Condensación, Sinceridad, Contemporaneidad y Fuerza (11 a 15), con su ejercicio y su toma de conciencia; el operador de expansión lleva a la 11 y el de condensación a la 12. En el menú Foco, «Agregar categoría…» pide un nombre y la capacidad que trabaja: queda guardada en el dispositivo (`bloquesPropios`) para todos los poemas, y la elegida viaja con el poema (`entrega.bloques`), así que se ve en la devolución y en el PDF aunque después se borre de la lista. «Elegir cuáles se ven…» permite ocultar categorías del Kit (`bloquesOcultos`) y borrar las propias, con confirmación.

- **Capas (17-12-2026).** Botón Capas en el costado: resaltados, subrayados, lápiz (corchetes, llaves, flechas, glosas) y conceptos, cada uno con su cantidad, una casilla para verlo u ocultarlo (ocultar no lo borra; queda guardado en el dispositivo y al abrir la herramienta de esa capa vuelve a verse) y Borrar (la capa entera; se deshace). «Dejar solo el original» vuelve al texto del inicio y borra todas las capas; el Cuaderno y la devolución quedan. Lógica pura en `js/capas.js`.
- **Escribir en el texto (17-12-2026).** Reescribir una palabra: quieta medio segundo y soltar, o seleccionarla y «Reescribir»; varias palabras separadas por espacios entran todas; vacía, va a En espera. Agregar palabras: seleccionar el verso (su número) y «Escribir en el verso», que las suma al final; un verso vacío (doble toque a la derecha de un verso lo crea) se escribe con un toque.
- **Subrayados apilados (17-12-2026):** el verso se hace más alto para que no tapen el de abajo.

- **Isotopías con nombre (17-12-2026).** En Marcar, con Resaltar, el botón «Isotopía» hace del color elegido una isotopía (en este poema). Todo lo resaltado con ese color, en cualquier verso, salteado o de corrido, forma una sola isotopía. Debajo del poema, un solo titulillo «Isotopías» y, por cada una, una esfera del color y, a la derecha, su nombre en ese color, que se escribe ahí mismo (casa, astronomía, botánica); se puede deshacer. Los nombres son de cada poema: no pasan a los demás. El Registro dice el nombre: `v1 resaltado rosa (astronomía): «tierra»` y `cadena isotópica (astronomía): «tierra» v1, «raíces.» v5`. Los colores que no son isotopía siguen en la leyenda de siempre, debajo.

- **Sin superposiciones en Concepto (17-12-2026).** En un verso que se parte en renglones, cada renglón lleva su propio recuadro. El recuadro abarca los signos del lápiz que están sobre sus palabras. Los nombres de titulillos y recuadros suben por encima de los signos del lápiz, de los bordes de los recuadros y de otros nombres, y el verso gana aire arriba para que no toquen el verso anterior. Una conexión que sale de una palabra seguida de más texto en su renglón baja y pasa por debajo hasta el final del renglón; varias conexiones bajo el mismo renglón van en carriles distintos. El aire de los subrayados apilados va en el renglón (`.ws`), así el lápiz no lo pisa al rehacer el suyo.

- **Menú de conceptos (17-12-2026).** En Concepto, el botón con el concepto elegido abre una lista que se acomoda a mano: las tres barritas grises de la derecha se arrastran para subir o bajar un concepto; deslizar un renglón hacia la izquierda lo quita (aviso con Deshacer); abajo se escribe uno nuevo, que entra primero y queda elegido. Los del Kit que se quitan quedan ocultos y vuelven si se escriben (sin importar mayúsculas ni tildes); los propios se borran. Lo que no se acomodó va después, lo más usado primero. Se guarda en el dispositivo (`conceptosOrden`, `conceptosQuitados`, `conceptosPropios`). Lógica pura en `js/conceptos.js` (`listaConceptos`, `moverConcepto`, `quitarConcepto`, `agregarAlMenu`).
- **Lista para el alumno:** los estados se llaman Pendiente y Completada (el dato interno sigue siendo `hecha`, para no tocar lo guardado).

- **PDF de los avances (17-12-2026).** Cada guardado como se veía, uno por página: el poema con sus resaltados, subrayados (con su estilo), lápiz, conceptos, isotopías con su nombre y leyenda; si el último tiene más de una capa, una página por capa («Vista por capas»: Resaltados, Subrayados, Lápiz, Conceptos), para mirar una cosa por vez. Los guardados que no cambian nada respecto del anterior no se repiten. Es vectorial: el texto es texto (se busca, se copia, se anota en cualquier lector de PDF) y las marcas son trazos, nítidos a cualquier zoom; siempre con los colores claros, aunque la pantalla esté en modo noche. Encabezado «Avance n» y fecha; pie «© año Laboratorio del Poeta». Un poema largo sigue en otra página, partido entre versos. En Drive se sube junto al respaldo (.json), en la carpeta privada, como «Persona — Título · Avances.pdf», y se rehace en el mismo archivo con cada guardado nuevo; no va a la carpeta compartida del alumno (ahí, al entregar, va la devolución). También se descarga desde el Cuaderno, pestaña Registro, «PDF de los avances». Se dibuja fuera de la pantalla con un lápiz aparte; `js/escena.js` toma la escena y `js/avancespdf.js` (puro) produce el PDF.

- **Lámina para el alumno (17-12-2026; la persona: «la imagen visual es muy importante para comprender», sin sobrecargar ni repetir).** Al final del PDF de la devolución, como máximo dos páginas: «Tu poema, con la revisión» (todo, como quedó) e «Isotopías» (solo los resaltados de las isotopías, con sus nombres), esta solo si dice algo distinto de la primera. No van los avances ni las vistas por capa: esos quedan para el mentor, en el PDF de los avances. Sin marcas, no hay lámina. La cuenta de una isotopía es de palabras resaltadas (no suma subrayados del mismo color).

**Orden de trabajo acordado (16-12-2026):** Guardar en Drive (espera el ID de cliente de Google), resaltado y subrayado con leyendas, PDF, operadores, Cuaderno, Concepto, Registro en LaTeX y Ejemplario, y por último traer guardados de Grok, Compartir y recorrido de gestos.

**Etapa 2:**
- **perfil compositivo de cada alumno:** a partir de la trayectoria de todos sus poemas, qué operaciones tiende a hacer (suprime, agrega, sustituye, dónde corta); diagnóstico del proceso, no del texto (decidido el 16-12-2026);
- **inductor de vuelta:** al terminar una revisión, una consigna para la próxima versión que viaja con el poema (decidido el 16-12-2026);
- **álgebra de la revisión:** la revisión entera escrita como composición de operadores a partir de la trayectoria, $v_0 \xrightarrow{\sigma_1} v_1 \xrightarrow{\sigma_2 \circ \sigma_3} v_2$ (decidido el 16-12-2026);
- **glosario vivo:** tocar un signo muestra su definición según las Normas, con un ejemplo (decidido el 16-12-2026);
- **revelado gradual:** el alumno recibe la revisión por capas (sellos, marcas, notación), en el orden que decide el mentor (decidido el 16-12-2026);
- **la voz:** grabar la lectura de un verso o del poema, enganchada al texto (decidido el 16-12-2026; al final de la etapa);
- medida del verso y rima;
- lupa de repeticiones;
- comparar dos guardados cualesquiera;
- plantillas de análisis;
- devolución redactada;
- modo clase;
- vista de lectura;
- historial de cada verso;
- revisiones en el campus;
- paquete para la App Store.

## Cartografía del poema (decidido el 16-12-2026)

Pedido de la persona: que el poema quede visible en múltiples vistas y diagramas, como el narrógrafo, y que la entrega deje de ser solo el PDF de dos columnas.

- **Un modelo, muchas vistas** (como UML): el poema anotado $\mathcal{P}$ (texto, marcas, trayectoria) es uno solo; cada diagrama es una proyección $V_k : \mathcal{P} \to \mathcal{D}_k$.
- **Órdenes del registro:**
  1. primer orden: Registro de operaciones (hecho) y Registro de fundamentos;
  2. segundo orden: registro evolutivo de los cambios de la edición (la trayectoria, hecha; se amplía);
  3. tercer orden: cartografía de diagramas orientados al análisis (narrógrafo, red, jerarquía, ejes cartesianos, grafos).
- **Formato común de diagramas:** una especificación única (nodos, aristas, grupos, campos, ejes), escrita en las Normas, que hablan la aplicación, Claude y las aplicaciones del sitio.
- **Narrógrafo según los documentos de la persona** («Narrógrafo», «@ Narrógrafo», «Pileta narrativa · Andariveles narrativos · Narrógrafo», en su Drive): nodos con color del campo (isotopía), oscuro para lo secreto, tamaño según relevancia, posición dentro o fuera del campo; distancia como fuerza de vinculación; aristas continua (trayecto lectorial), discontinua y punteada; grupos paratácticos e hipotácticos; narrolíneas (principal, secundaria, terciaria; positiva o negativa), narrocanales (material, inmaterial), espacios mentales.
- **Tres caminos:**
  1. vistas que salen solas de las marcas, sin inteligencia artificial: colores → campos, conexiones del lápiz → aristas, anidación → relevancia y grupos;
  2. **Pasar por Claude:** un menú de pedidos predeterminados (narrógrafo, red semántica, roles, escena, presuposición, jerarquía, operadores…); primero copia el pedido con el poema y sus anotaciones en notación formal y abre Claude; la respuesta, en el formato común, se pega en la aplicación, que la dibuja y la guarda; más adelante, llamada directa a Claude desde un servidor;
  3. las aplicaciones del sitio como vistas del mismo poema.
- Lo que propone Claude queda como **propuesta** hasta que el mentor lo confirma, y el Registro distingue la autoría.
- **Manual de revisión del poema** (nuevo PDF): el poema, la revisión a dos columnas, los registros de primer y segundo orden, una página por diagrama con su leyenda y el glosario.

## Problemas encontrados en la versión de Grok (para no repetirlos)

- **Pantalla:**
  - Un espacio vacío enorme arriba del poema: el poema empieza a mitad de pantalla.
  - La barra de herramientas ocupa hasta seis filas y 270 px, con nombres cortados.
  - En el teléfono, los versos se cortan a la derecha.
- **Lápiz:**
  - Una franja de 2 cm en el borde izquierdo y otra invisible debajo de la barra se tragan los trazos.
  - Un trazo muy corto deja una flecha. El lazo con cola sale deforme.
  - Los sellos tapan las letras, y elegirlos cambia el color de las demás herramientas.
  - Los trazos se guardan como proporción de la pantalla, no enganchados a las palabras: si cambia el ancho (girar el iPad, abrir en el teléfono, otro tamaño de letra) quedan apuntando a otras palabras.
  - Una línea entre dos palabras no se engancha a ellas y cruza por encima de las letras.
  - Doble toque con el lápiz deja un punto suelto.
  - Con Selector, arrastrar un trazo seleccionado levanta el verso que está debajo en vez de mover el trazo.
  - Tema y relevancia (botones nuevos, revisados dos veces el 15-12-2026):
    - Elegir una letra o un triángulo apaga las flechas, los signos y las esferas, y al revés: un tema no puede llevar sube y baja.
    - Solo hay letras mayúsculas y cinco relevancias: no se puede escribir un tema propio («la casa», una minúscula, un número) ni otra relevancia.
    - «Inicio» o «Cierre» queda elegido después de cerrar el menú: una letra elegida más tarde va a la punta de abajo sin que se vea.
    - Tocar dos veces la misma letra la quita: fácil de perder sin darse cuenta.
    - Dos temas que empiezan o terminan en el mismo verso se pisan: la letra de uno queda encima de la flecha del otro («AB» en la primera prueba; «A» junto a ↑ y «B» sobre ↓ en la segunda).
    - Una letra en una línea entre palabras se pone sobre las letras del verso.
    - Un toque con una letra elegida no deja sello.
    - En un tramo chico el trazo se vuelve paréntesis (en la primera revisión, además, el triángulo desaparecía).
    - Ya corregido en la segunda revisión: el menú quedaba debajo de la franja del borde derecho; ahora se ve entero. También: después de usar A había que abrir el menú para B (sigue igual).
  - En el margen izquierdo: la franja de 2 cm se come la espina de los corchetes de afuera; los signos de las puntas tapan los números; dos signos que terminan en el mismo verso se superponen; el paréntesis se vuelve corchete; las cabezas de flecha no se aceptan en las puntas; la línea sale siempre negra.
- **Marcas:**
  - La Caja queda desalineada media línea.
  - Los resaltados se reemplazan en lugar de apilarse.
  - Un solo subrayado por palabra, y sale negro.
  - El panel de colores no se cierra.
- **Exportar:**
  - La barra con PDF, Compartir y Trayectoria solo aparece con los poemas de la fila del encuentro.
  - El botón de trayectoria no hace nada: el evento nunca se dispara.
  - Compartir, sin hoja de compartir, descarga un archivo «poema.pdf» con el texto «[object Promise]».
  - En el PDF de la trayectoria, las miniaturas de cada guardado salen chicas y desplazadas.

### Secciones plegables y fundamentos en orden (17-12-2026)
- Registro, Fundamentos y Trayectoria de la revisión, bajo el poema, se pliegan: cerradas de entrada, con un resumen al lado del título («5 entradas», «2 versos cambiados»). Cada una recuerda si quedó abierta (ajuste `abiertos`). En el Cuaderno, Fundamentos va siempre abierto.
- Menú «+ Fundamento»: las nueve categorías en orden alfabético; en cada una, primero la categoría entera («ritmo (en general)») y después sus distinciones en orden alfabético.
- Al agregar uno propio («Otro…»), se pide el nombre y después en qué categoría va. Queda en ese lugar, sin grupo «Propios» (ajuste `etiquetasCategoria`). Solo las propias de antes, sin categoría, van en «Sin categoría»; en la Lista de etiquetas, el «⋯» de cada propia permite cambiarla de categoría.
- Zoom: además del doble toque, en Safari tampoco acerca el pellizco desde el tamaño normal (gesturestart/gesturechange y touchmove con dos dedos). Si la página quedó acercada, se puede alejar. El texto se agranda con A+.
- Marcar el título (verso 0): con Marcar abierto, un toque cerca de una palabra del título (sobre el blanco o el borde de la itálica) cuenta como esa palabra; el recorrido puede empezar en el título y seguir por los versos; el doble toque marca todo el título. Mientras Marcar o Concepto están abiertos, tocar el título no lo abre para reescribirlo.

### Vista Final en dos columnas y un solo verbo para borrar (17-12-2026)
- Verbos: **Borrar** para lo que se saca del poema (marcas, trazos, conceptos, esquemas, una línea del Registro); **Sacar/Quitar** solo para lo que se saca de un menú o de una lista (el texto sigue existiendo). En Marcar, el botón pasa de «Quitar» a «Borrar», como en el Lápiz y en Capas.
- Solo en la vista Final y cuando hay lugar (iPad apaisado, computadora; desde 900 px de ancho útil): el poema a la izquierda y, a la derecha, una columna que queda quieta mientras el poema se desplaza (tiene su propio desplazamiento). En ella va lo que se lee a la par del poema: isotopías y marcas con nombre, notas de Concepto, operadores y fundamentos (abiertos de entrada).
- Debajo del poema: En espera, Elaborar y, al final, Registro y Trayectoria de la revisión juntos (plegados), porque no se leen en simultáneo con el poema. Mismo orden en la vista de una columna y en «Los dos».
- La barra entre las dos columnas se arrastra a izquierda o derecha (también con las flechas del teclado); el ancho queda guardado (`anchoColumna`). De entrada, la columna ocupa el 40 %.
- Tocar «v3 … pasa a …» en Fundamentos trae ese verso a la vista y lo hace destellar un momento.
- Inicio y «Los dos» no cambian; con poco ancho (iPad vertical, teléfono) todo vuelve a ir abajo.
- **Glosa** (17-12-2026): arriba de la columna, «Lista | Glosa». En Glosa, cada fundamento va a la altura de su verso, como una nota al margen, y la columna se desplaza junto con el poema. Cada glosa se lee en una o dos líneas: operadores (en itálica si todavía son propuestos), etiquetas con su categoría y el texto; si falta el porqué, lo dice. Tocarla la abre para elegir y escribir; «Listo» la vuelve a cerrar. Si dos glosas se pisarían, la de abajo baja lo justo y su marca al margen se vuelve punteada. La elección queda guardada (`modoColumna`).

### Lectura de un vistazo (17-12-2026)
- **El cambio con lo justo**: en Fundamentos (Lista y Glosa), el cambio se dice con lo que se tomó, una flecha y lo que quedó, en la letra del poema: ~~está~~ → *duerme*. Sin «pasa a», que competía con el verso (la frase entera queda en la ayuda al pasar). Se suprime: tachado; se agrega: «+ palabra».
- **Glosa**: tres renglones. Un titulillo gris en versalitas con el número de verso y la operación (atenuado si es propuesta); el tramo; el porqué (etiqueta y, en gris chico, su categoría; el texto en itálica; «¿por qué?» si falta). En Glosa, las glosas van primero, a la altura de sus versos; isotopías, notas y el encabezado de Fundamentos, después.
- **Al margen del poema**: junto al número de verso, el signo de la operación (↦ ↔ 𝆒 …, gris si es propuesta); a la izquierda, una barrita tanto más oscura cuantas más capas tocan el verso (resaltado, subrayado, lápiz, conceptos, operación): la densidad de la revisión.
- **Ida y vuelta**: tocar un cambio en la columna muestra su verso; seleccionar un verso (o palabras) enciende sus glosas, y en Lista la columna se desplaza sola hasta ellas.
- **Isotopías desde la columna**: tocar la esfera, la cuenta o el color de la leyenda deja solo ese color en el poema; otra vez, todos.
- **Pendientes**: «4 versos cambiados · 2 sin porqué»; «Siguiente sin porqué» lleva al próximo y lo deja abierto para escribir.
- **Confirmar todos** los operadores propuestos de una vez.
- **Mismo porqué que…**: en un cambio abierto, copia las etiquetas (y el texto, si no tiene) de otro verso.
- **Lectura** (barra de la izquierda): sin herramientas ni barra de arriba; el poema con sus marcas y la columna en solo lectura, sin En espera, Elaborar, Registro ni Trayectoria. Los gestos no modifican el poema. Se sale con «Salir de la lectura» o Escape.
- **Lema y variante** (17-12-2026): sin flecha para «pasa a» (→ ya es el vértice de crear y la transición). En pantalla, lo tomado tachado en gris y al lado lo que quedó, como un manuscrito corregido; un agregado, junto a su palabra vecina en gris. En el Registro (y su LaTeX), como en el aparato crítico de la ecdótica: «está» ] «duerme»; «testigos» ] om.; «riega» ] «riega despacio». En la devolución, para el alumno, en palabras y con lo justo: «está» pasa a «duerme». Anotado en la skill `notacion`.
- **El poema abre aire para sus glosas**: en Glosa, si una glosa no entra a la par de su verso, el poema deja aire antes del verso, como un códice glosado, y una línea de puntos en el margen lo distingue de un blanco entre estrofas. Al abrir una glosa para escribir, el poema no salta (cuenta con el alto que tenía cerrada).
- Con dos columnas, la barra de lo seleccionado va centrada sobre el poema y no tapa la columna.
- En la Biblioteca, cada poema tiene un botón para abrirlo directo en Lectura.

## Celular vertical: barra compacta y Enfoque

- En pantallas angostas la barra inferior muestra solo íconos (40×40, sin rótulos); el nombre de cada botón queda en `title` y `aria-label`. Así no se superponen las palabras y la barra ocupa una sola franja baja.
- Enfoque: en la vista Inicio, un doble toque sobre la hoja sube la barra superior y baja la inferior; queda solo el poema con su numeración. Otro doble toque las devuelve. La primera vez se muestra una ayuda breve. Al cambiar de vista se sale del Enfoque.

## Gestos más fáciles con el dedo (17-12-2026)

- Quietud: un cuarto de segundo con el dedo (medio segundo con lápiz o mouse) levanta lo que está debajo. Soltar sin mover deja eso seleccionado; sostener más de 0,7 s sobre una palabra y soltar la reescribe.
- Sostener sobre el blanco de un verso lo levanta entero (o todos los versos seleccionados, si es uno de ellos). Para mover una estrofa: seleccionar sus versos (deslizar por los números o recorrer las palabras), sostener sobre cualquiera y llevarla.
- Lo levantado flota en relieve con sombra; varios versos se ven como versos (hasta cinco). Se puede soltar entre versos o, sobre el centro de otro verso, entre sus palabras: entonces sus palabras entran en ese verso (con confirmación) y los versos de origen desaparecen (`linesIntoLine`).
- Mientras algo está levantado, cerca del borde de arriba o de abajo (junto a las barras) la página se desplaza sola, despacio y más rápido cuanto más cerca del borde.
- Doble toque: ventana de 0,4 s y 32 px; vale el lugar del primer toque. Cerca del hueco entre dos palabras (hasta 12 px, menos en palabras cortas) corta el verso ahí; sobre la primera letra del verso lo une con el de arriba; en el centro de una palabra sigue seleccionando el verso.

## Recuadro por contacto y en una sola figura (17-12-2026)

- Con Concepto › Recuadro, el dedo dibuja: entran solo las palabras por las que pasa (o por el blanco que la separa de la vecina, hasta la mitad), no todo lo que queda entre medio como al resaltar. Se iluminan mientras pasa; al levantar el dedo se produce el recuadro.
- El recuadro es una sola figura a través de los versos (`contornoEscalera`, en js/conceptos.js): un rectángulo por renglón y, entre dos renglones, cada borde cambia de ancho en el blanco que hay entre ellos (hacia afuera apenas termina el renglón de arriba, hacia adentro justo antes del de abajo). Una diagonal queda como escalera, sin divisiones internas y sin cruzar las palabras de afuera. Renglones lejanos (otra estrofa) van en figuras aparte; si en un renglón quedan palabras sueltas con otras en el medio, ese recuadro vuelve a ir por tramos.

## Recorte del lápiz por contacto y barras de opciones en el teléfono (17-12-2026)

- Lápiz › Recorte ahora también dibuja por contacto: encierra solo las palabras por las que pasó el trazo (`ws` en el trazo; `w0`/`w1` quedan como primera y última), en una sola figura en escalera a través de los versos (`contornoEscalera`). Los recortes viejos, con solo `w0`/`w1`, se siguen dibujando como antes. El Registro los escribe verso por verso: `v1 ▭(«uno», v2 «cuatro», v3 «seis»)`.
- En el teléfono la fila de herramientas de cada panel (Lápiz, Marcar, Concepto) baja a otro renglón en vez de esconderse a la derecha: «Opciones» (antes «Paleta», con una flechita que indica si está abierto) y «Cerrar» siempre se ven. Las filas largas de signos y colores se deslizan y se desvanecen en el borde derecho para que se note que siguen.

## Esquema: la coma produce ramas (17-12-2026)

- Cada rama sigue siendo una caja (para anclarla a sus versos y colgarle subramas), pero se escribe como en una sola: la coma corta lo escrito y abre la rama siguiente debajo, con el cursor ya en ella (`repartirComa`); pegar «a, b, c» produce tres. En el nombre del esquema (la raíz), la coma abre las ramas de primer nivel (`ramasDesdeNombre`), aprovechando la rama vacía con la que nace.
- El dibujo sigue lo que se escribe, letra por letra, sin tocar la historia; en pantallas angostas va arriba de las cajas.
- En el teléfono no hay Tab: cada rama tiene «‹» (subirla un nivel) y «›» (colgarla de la de arriba). Esos botones y «Anclar» actúan al soltar el dedo, después de guardar la caja que se estaba escribiendo (si no, el redibujo por el cambio de foco se comía el toque).

## Teléfono: nada cortado (17-12-2026)

- Barra de arriba en una sola fila, sin deslizarse: Biblioteca y Devolución solo con su ícono (el nombre queda al dejar el dedo); «Guardar» y Drive siempre a la vista.
- Barra de abajo: nueve botones (Lápiz, Marcar, Concepto, Capas, Lectura, Cuaderno, Más, Deshacer, Rehacer). «Más» abre, sobre la barra, Verso a verso, Letra más chica, Letra más grande, Noche y Restaurar con su nombre; la letra se puede tocar varias veces sin que se cierre.
- La página no se corre de costado (`overflow-x: clip`), y la curva de una conexión entre versos no sale del poema: en una pantalla angosta queda dentro, con lugar para su nombre.

## Zoom atascado y verso levantado a la vista (17-12-2026)

- Si Safari acerca la página igual (lo hace aunque se le pida que no), las palabras dejan de bloquear el pellizco y el desplazamiento (`body.ampliado`) y arriba aparece «Tamaño normal», que la devuelve de un toque (se cambia un instante el viewport). Ya acercada, el pellizco va libre en los dos sentidos; desde el tamaño normal sigue sin acercar.
- Un verso o varios levantados se ven en relieve a la izquierda del dedo (a la derecha no se veían en un teléfono vertical); si no hay lugar, arriba del dedo. Una palabra, arriba del dedo como antes. El destino entre versos es una línea azul más visible, con un punto al comienzo. Mientras se arrastra, la barra de selección se esconde.

## Conexiones que se apartan lo justo (17-12-2026)

- Una conexión entre versos ya no va al margen del verso más largo del poema: sale derecho, baja (o sube) un poco más allá de lo escrito entre sus dos puntas, tal como se ve en pantalla (si un verso largo baja de renglón, cuenta cada renglón), y vuelve derecho; esquinas redondeadas, nunca cruza el texto. Si otra conexión ocupa esa altura, va un paso más afuera. Su nombre queda junto a ella, no alineado con los demás.
- La vista con todos los comentarios alineados en una columna es otra vista: la columna de la derecha en Final (Lista o Glosa), que hoy lleva los fundamentos.

### Devolución en el celular (17-12-2026)
- La cabecera pasa a dos renglones en pantallas angostas: título y Cerrar arriba, Foco con su menú abajo a todo el ancho. Ya no se pisan.
- La hoja (21 cm) se achica entera hasta caber en el ancho de la ventana, así se ve completa sin desplazarse de costado.

### Verso a verso y las herramientas (17-12-2026)
- Verso a verso es una vista de atención, no una herramienta: se trabaja solo sobre el verso enfocado.
- Apoyar el dedo o el lápiz sobre otro verso (o en el blanco a su altura) solo cambia el foco: no selecciona, no marca, no subraya, no traza ni abre nada.
- Lo opacado nunca entra en una selección: un recorrido que sale del verso enfocado se queda con las palabras de ese verso. Al cambiar de verso, la selección anterior se suelta.

### Barra: las herramientas y la vista, separadas (17-12-2026)
- Primero las herramientas que escriben sobre el poema: Lápiz, Marcar, Concepto, Cuaderno.
- Una raya fina y después lo que solo cambia la vista, en el orden en que se usa: Verso a verso (para trabajar), Capas (para mirar por partes), Lectura (para ver cómo va quedando).
- Otra raya y los ajustes de pantalla (letra, noche, restaurar); en el teléfono siguen en «Más». Verso a verso sale de «Más» y queda en la barra del teléfono.
- Pendiente de charlar: barra a gusto de cada persona (ordenar, favoritos).

### Ejemplario abierto, paso 1 (18-12-2026)
Decidido por la persona: por ahora las fichas las hace solo el mentor; el índice usa los operadores y las nueve categorías de la Obra (con sus distinciones), más recursos propios; se llama «Ejemplario abierto».
- **Ficha:** los versos enteros que tocan la selección (con número y con sus resaltados y subrayados), el recurso, un comentario breve, la fuente en MLA (se puede completar a mano), quién la hizo, fecha, idioma y de qué poema salió. `publicar` queda en falso: está pensada para publicarse después.
- **Guardar:** elegir palabras o versos y tocar «Al Ejemplario» en la barra de la selección. «Otro recurso…» suma uno propio. Recuerda el último recurso usado.
- **Ver:** desde la Biblioteca («Abrir el Ejemplario») o desde el aviso «Ver» al guardar. Dos pestañas: Por recurso (índice con cuántas fichas tiene cada uno; la categoría entera incluye sus distinciones) y Novedades. Cada ficha: Copiar (como texto con su cita), Editar, Ir al poema, Borrar.
- **Dónde vive:** aparte de los poemas (`store.ejemplario`), en la copia de seguridad, y en Drive como «Ejemplario.json» en la carpeta raíz privada; al subir se juntan las fichas de otros dispositivos (gana la cambiada más tarde; las borradas no vuelven). Módulo puro `js/ejemplario.js`; pantalla en `js/ejemplariovista.js`.
- **Pasos siguientes (docs/ARQUITECTURA.md):** publicar las fichas elegidas como páginas del sitio (índice, novedades, una página por ficha), boletín por correo, hilos de discusión por ficha.

### Rendimiento en la tableta (18-12-2026)
- El PDF de los avances ya no se arma en cada «Guardar» (congelaba la pantalla un segundo o más, y más con cada guardado): se arma al salir del poema, o tras un minuto sin tocar nada, y entre página y página deja respirar a la pantalla. Al entregar, se arma como antes.
- El dibujo del lápiz recuerda la medida de cada palabra y no vuelve a interpretar la fuente: deshacer o rehacer con muchos trazos tarda un tercio menos.
- Informe de rendimiento: la aplicación anota cuándo un dibujo tarda más de 120 ms o la pantalla se congela, con la última acción, la vista y el tamaño del poema (sin su texto). Se copia desde la Biblioteca, «Copiar informe de rendimiento».

## El Convivio: entrada y vuelta por el # (25-12-2026)

Contrato completo en `docs/CONVIVIO.md`. Recibe `#poema=…&volver=/convivio/…`, abre el poema en la Biblioteca sin cuenta y muestra «Volver al Convivio» solo si la vuelta es una ruta del sitio que empieza por `/convivio`. Devuelve `version` con las estrofas y la sangría intactas, y `marcas` en el formato de la vieja. La vuelta se recuerda por pestaña (sessionStorage) junto con el poema, así sobrevive a recargar. En el teléfono, mientras está abierto un poema del Convivio, se esconden las flechas de la Biblioteca y el estado de Drive para que entre la barra. Si se entra por una carpeta sin barra final (`/revisar`), la página se recarga con la barra para que las rutas relativas encuentren sus archivos.

## Puntero con estela y datos de la devolución (25-12-2026)

- **Puntero** (barra lateral en iPad y computadora; «Más» en el teléfono): una capa sobre el poema que dibuja una estela roja que se borra sola en menos de un segundo, para señalar en clase. No escribe nada en el poema ni selecciona. Con dos dedos desplaza; con el mouse o el lápiz la estela sigue también sin apretar (sirve con un proyector). La capa se recorta para no tapar nunca las barras. Escape o el mismo botón lo apagan. `js/puntero.js`.
- **Devolución**: la línea bajo el título lleva alumno, modalidad, avance y fecha («Ana Pérez · Mentoría individual · avance 2 · 25 de diciembre de 2026»), como pedía la vieja (alumno, número de versión, fecha). El nombre del mentor sigue en la firma.
- **Pantallas bajas** (alto hasta 900 px, fuera del teléfono): la barra lateral se compacta y los botones de uso ocasional (letra, Noche, Puntero, Restaurar) quedan con su ícono solo, para que Deshacer y Rehacer entren siempre.

## Blanco (25-12-2026)

Como en la vieja, pero con el sentido que le da la persona: **saca palabras del campo perceptivo, no del poema**. Sirve para releer el poema por fragmentos: lo que queda a la vista se lee junto, sin que lo demás distraiga la mirada.

- En la barra de la selección: «Blanco» (pone o quita) y «Blanco al resto» (deja a la vista solo lo elegido; el título también queda en blanco).
- La palabra conserva su lugar (el verso no se corre) y se puede volver a tocar: elegida, se ve su contorno, y «Blanco» la muestra de nuevo.
- Bajo el poema, mientras haya palabras en blanco: «N en blanco: fuera de la vista, siguen en el poema» y «Mostrar todo».
- No cambia el texto: sigue en la versión que vuelve al Convivio, en el Registro y en todos los PDF. Se guarda con el poema (`doc.blancos`) y se deshace. `js/capas.js`.
- (25-12-2026, a pedido de la persona) Con una palabra en blanco se oculta también todo lo que se apoya en ella: las marcas la pierden (el resto de la marca sigue), y el lápiz, los conceptos (titulillo, recuadro, conexión, nota) y los sellos que tocan alguna palabra en blanco no se dibujan. Solo en pantalla (`CA.vista(doc, ocultas, { blancos: true })`): el documento, el Registro y los PDF quedan enteros.

## Teléfonos chicos (25-12-2026)

Hasta 360 px de ancho (iPhone SE, Android chicos) la barra de arriba entra entera: se esconden las flechas de poema a poema (la Biblioteca está a un toque) y, con un poema del Convivio, también Devolución, que es del mentor.

## Prueba en el sitio real y ajustes (25-12-2026)

Probado en laboratoriodelpoeta.com/revisar/ (iPad, computadora, iPhone 13 e iPhone SE): el poema llega, vuelve a /convivio con las estrofas intactas y sus marcas, y con un `volver` ajeno el botón no aparece. Ajustes:
- Un poema de visitante (el alumno sin cuenta, el que llega del Convivio) ya no carga el programa de Google al abrirse: nada sale del navegador si no se toca Drive. Si se toca «Guardar en Drive» en un poema así, se prepara la conexión y se pide tocar de nuevo. Para el mentor (poemas de mentor o alumno, o Drive conectado) se sigue precargando.
- iPad parado (hasta 900 px) con un poema del Convivio: sin las flechas de poema a poema y con «Convivio» corto, para que Drive entre en la barra.

## PDF de la devolución: sin huecos (25-12-2026)

Lo que el alumno recibe no muestra títulos sin contenido ni frases que anuncian algo que no viene:
- «Revisión comparada» va solo si el poema cambió o hay notas explicativas; sin notas, no va la sección «Notas explicativas».
- «Tu escritura en este poema» va solo si tiene algo más que su presentación.
- «Tu próximo proceso»: solo los momentos con preguntas; la tabla de sugerencias, solo si hay sugerencias; «Tu proceso hasta acá», solo si hay trayectoria o ficha.
- En la página del poema, el fondo de los rótulos de concepto va encima de las líneas de los recuadros, y un verso que no entra sigue con sangría francesa.
La vista previa editable sigue mostrando los recuadros vacíos, para completarlos.

## Recuadros superpuestos: niveles, nombres y números de nota (26-12-2026)

Una misma palabra puede estar en varios recuadros, cada uno con su concepto. Para que se vea dónde empieza y termina cada uno, se anidan como paréntesis (`js/conceptos.js`, `nivelesRecuadros`):
- El recuadro de adentro es nivel 0; el que lo contiene o lo cruza, uno más (hasta tres niveles). Cada nivel va 5 px más arriba y más abajo.
- Los bordes que empiezan o terminan en la misma palabra van 3 px uno afuera del otro, del de adentro al de afuera; la palabra deja ese aire a su lado (margen), así ningún borde cae sobre otro ni sobre la letra vecina.
- El nombre de cada recuadro va sobre su propio borde, a la altura de su nivel; si choca con otro, primero se corre a la derecha sobre su borde y solo si no entra sube.
- El número de nota va en un lugar que le deja la palabra (padding), dentro de sus recuadros: ningún borde lo toca.
Sin color propio por concepto: el color ya dice el criterio de los resaltados, y en el PDF en blanco y negro se pierde.
