# Revisar el poema: diseño de la versión unificada

Une la aplicación «Revisar el poema» de laboratoriodelpoeta.com (hecha con Grok) con la versión de Claude. Ninguna función de la versión de Grok se pierde. La versión de Grok queda de respaldo hasta que esta esté probada.

Boceto aprobado: https://claude.ai/artifact/4NVRevbanZ9ggbSbcVhY3J

## Principios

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

Umbral: unos 0,35 s quieto. El lápiz y el dedo funcionan igual, salvo que en el teléfono deslizar sobre el texto sin herramienta mueve la hoja.

| Dónde | Gesto | Acción |
|---|---|---|
| Palabra | Quieto y después mover | Levantar la palabra y llevarla a cualquier parte |
| Palabra | Deslizar enseguida | Marcar con la herramienta elegida |
| Palabra | Doble toque | Seleccionar: Copiar, Cortar, Escribir |
| Palabra | Doble toque y deslizar | Extender la selección a varias palabras del verso |
| Número del verso | Un toque | Seleccionar ese verso (otro toque lo quita) |
| Número del verso | Apoyar y deslizar por la columna de números | Seleccionar varios versos |
| Selección | Quieto y después mover | Llevarse toda la selección: a otro lugar, a En espera o a Elaborar |
| Palabra | Un toque | Abrir la ficha de su marca, si la tiene |
| Blanco del verso | Quieto y mover arriba o abajo | Mover el verso; la numeración queda fija |
| Blanco del verso | Quieto y mover al costado | Sangrar el verso |
| Entre dos palabras | Doble toque | Cortar el verso |
| A la derecha del verso | Doble toque | Verso nuevo vacío debajo |
| Número del verso | Doble toque | Unir con el verso de arriba |
| Palabra, verso o selección | Soltar en En espera | Sacarlo del poema sin perderlo |
| Verso o selección | Soltar en Elaborar | Abrir una unidad de trabajo con ese segmento |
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
- Una línea entre dos palabras sale de debajo de una y llega a la otra, sin cruzar las letras.
- **Conexiones por la derecha:** un trazo que sale de una palabra hacia la derecha y vuelve a otra palabra se suaviza en una curva ondulada que pasa por fuera del verso más largo del tramo, enganchada a las dos palabras. No se endereza ni se vuelve corchete: la curva se lee mejor. Si varias conexiones se envuelven, cada una pasa un poco más afuera para no tocarse. Llevan los signos de la paleta en sus puntas, como cualquier línea.
- Las líneas llevan **etiqueta**.

### Lápiz: una paleta, dos puntas (decidido el 15-12-2026)

Toda línea es una terna $\ell = (e, h_0, h_1)$: un estilo y un signo para cada punta.

- **Estilos** $E$ (6): continuo, punteado, cortado, gruesa, doble, ondulante. El subrayado usa estos mismos 6; no hay fila aparte.
- **Signos** $H$ (14), una sola paleta:
  - cabezas: sin signo, barra, doble barra, vértice, doble vértice, media, dos copetes;
  - tensión: sube (rojo), baja (azul);
  - valor: positivo (dorado), negativo (negro);
  - esferas: abstracto (vacía), saturación (con punto), concreto (llena).
- **Punta** (3): Al principio, Al final, En los dos. Dice qué punta se está eligiendo; cada punta recuerda su signo. «En los dos» pone el mismo signo en ambas.
- Cualquier signo va en cualquier punta, con cualquier estilo: $6 \cdot 14^2 = 1176$ líneas, con 23 botones. Una flecha puede terminar en esfera.
- **El mismo signo es sello o cabeza según el gesto:** tocar una palabra lo pone como sello; trazar una línea lo pone en la punta. No hay botones repetidos de «en el extremo».
- Los sellos de la mentora (acierto, espiral, aligerar, lupa, duda, hallazgo) están en el grupo Sellos, aparte: no son puntas de línea.
- **Anidación, siempre a la izquierda de los versos** (como las suposiciones anidadas de una deducción del cálculo proposicional): ahí quedan los vértices.
  - **Tres formas**, que decide el trazo: corchete «[» (con esquinas), paréntesis «(» (curvo), llave «{» (con un pico al medio). Cada una conserva su forma: un paréntesis no se vuelve corchete.
  - **Cada punta lleva un signo** de la paleta, como cualquier línea: también vértices y barras, no solo sube, baja, positivo, negativo y esferas. Por omisión: la flecha roja que sube arriba y la azul que baja abajo.
  - **Las puntas se enganchan al centro del verso** y terminan antes del número: el signo nunca tapa la numeración.
  - **El nivel acomoda solo la separación:** un signo dentro de otro va más cerca del texto, a distancia fija; el de afuera se corre. El margen se ensancha lo que haga falta; no hay franja del borde que se trague el trazo.
  - **Dos signos no se cruzan:** uno está dentro del otro o fuera de él; si un trazo cruzaría, se ajusta al verso más cercano que respete el anidamiento. Si dos signos terminan en el mismo verso, sus puntas se escalonan para que los signos no se superpongan.
  - Respeta el color elegido, también en la línea.
  - En el Registro: $[\,v_i \ldots v_j\,]^{n}$, $(\,v_i \ldots v_j\,)^{n}$ o $\{\,v_i \ldots v_j\,\}^{n}$: versos $i$ a $j$, nivel $n$, con los signos de las puntas.
  - **Rótulo: tema y relevancia** (revisado el 15-12-2026, a partir de los botones nuevos de Grok). Encabeza la punta de arriba, a la izquierda del signo, y **no reemplaza los signos de las puntas**: un corchete puede ser «tema A» y llevar a la vez la flecha que sube y la que baja.
    - Tema: una letra mayúscula, A a Z. El corchete se abre donde empieza el tema y se cierra donde termina; un tema dentro de otro es un subtema.
    - Al elegir «Tema», el rótulo se propone solo: afuera de todo tema, la primera letra que no se usó (A, después B…); adentro de un tema, un subtema numerado que dice de cuál depende (dentro de A: A1, A2; dentro de A1: A1.1, A1.2). El menú permite elegir otro o repetir uno: un tema que vuelve.
    - Relevancia: alta (▲), baja (▼), fuera de tema (···). Se combina con la letra («A▲»), salvo «fuera de tema», que no lleva letra.
    - Vale para las tres formas (corchete, paréntesis, llave), también para un tramo de un solo verso: el rótulo no se pierde porque el trazo sea chico.
    - En el Registro: $A^{\blacktriangle}\![\,v_i \ldots v_j\,]^{n}$, y la **forma temática** del poema, los temas en orden con los subtemas entre paréntesis: $A\,(B\;C)\;A$ dice «A, con B y C adentro, y A que vuelve»; con subtemas, $A\,(A_1\;A_2)\;B$.
    - El rótulo es del tramo de versos, no de una línea suelta: con un tema elegido, un trazo que no es de anidación lo avisa en vez de ignorarlo en silencio.
- **Encerrar** (antes «Corchetes» en Más): llaves, corchetes y paréntesis alrededor de palabras. Es otra cosa que el corchete de anidación.
- **Relaciones:**
  - Diccionario de base: eco, se transforma en, se opone a, causa, resuena, límite, recíproca.
  - Cada relación es un nombre más un aspecto $(e, h_0, h_1)$.
  - Cualquier combinación se guarda como relación propia, en el navegador de cada uno.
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

Se proponen solos a partir de la comparación entre el inicio y el final. El mentor confirma y escribe el fundamento.

## Vistas

- Inicio, Los dos, Final.
- Verso a verso: el verso activo nítido y el resto aclarado.
- Poema anterior y Poema siguiente.
- Letra más grande o más chica.
- Buscar.
- Noche.

## Guardar, PDF y trayectoria

- **Guardar** crea versiones numeradas, como en la versión de Grok.
- **Guardado automático** de cada cambio, con «Recuperar lo que estabas haciendo».
- **PDF de la revisión**, con el formato actual de la versión de Grok:
  - Revisión;
  - Revisión detallada;
  - Tres niveles.

  Le suma la página **Verso a verso**:
  - columnas: número, inicio, final si cambió, operador y fundamento;
  - debajo, Anotaciones del mentor (el Registro), el Esquema y «Para la próxima versión» (la Lista).
- **PDF de la trayectoria:** una página por guardado, marcando qué cambió respecto del anterior.
- **Sin zoom accidental:** tocar varias veces con el dedo o el lápiz nunca agranda la página (en la versión de Grok, el doble toque de Safari la agranda entera). El tamaño de letra se cambia con A− y A+; el pellizco con dos dedos sigue disponible.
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
- Entregar al mentor (Apps Script).

**Etapa 2:**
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
  - Tema y relevancia (botones nuevos): elegir una letra o un triángulo borra los signos de las puntas y al revés, así que un tema no puede llevar sube y baja; dos temas que empiezan en el mismo verso se pisan las letras («AB») y sus corchetes quedan en la misma columna, sin que se vea cuál está adentro; en un tramo chico el trazo se vuelve paréntesis y el triángulo desaparece; con un tema elegido, una línea suelta no muestra la letra y no avisa; el menú de letras queda en parte debajo de la franja del borde derecho y «Fuera de tema» y la última columna (G, N, U) no se pueden tocar; después de usar A hay que abrir el menú otra vez para B.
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
