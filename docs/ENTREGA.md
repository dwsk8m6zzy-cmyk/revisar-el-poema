# PDF de entrega: el modelo de devolución

**Pedido de la persona (16-12-2026).** La entrega es una devolución completa, no solo el antes y el después. Debe:
- servir al poema y también a la escritura: las capacidades que el poema dejó ver;
- mirar el próximo proceso, no solo el producto;
- decir qué conservar, qué explorar y qué reparar;
- no abrumar: exactamente lo que el alumno necesita para seguir.

Todo sale solo al entregar. El mentor completa algunos cuadros breves, nada más.

**Formato.** El PDF mezcla los documentos de la persona:
- «Plantilla comparada» (HTML): la página de revisión, exacta;
- `semilla.pdf`;
- el PDF de la versión de Grok;
- el *Kit de inicio poético*: voz, checklist, cuaderno y rondas;
- «Dispositivos visuales de revisión poética»;
- «Protocolo integral de feedback».

**Archivos.**
- Datos de ejemplo: `docs/entrega/semilla.mjs`.
- Vista: `docs/entrega/semilla.html`.
- Código: `js/entrega.js`.

## Principio

El feedback sirve cuando el autor puede responder tres preguntas (Sadler, 1989; Hattie y Timperley, 2007):
- **¿Adónde voy?** Su intención.
- **¿Dónde estoy?** La lectura devuelta, lo que se puso de relieve, la revisión.
- **¿Cómo sigo?** Un foco, un plan y la toma de conciencia del proceso.

El PDF las recorre en ese orden: describe antes de prescribir, y lo creativo va antes que lo editorial.

## No una regla de tres: un foco y tres direcciones

Fijar «tres prioridades» siempre es arbitrario. El modelo tiene **un solo foco**: la capacidad que más pide este poema. Lo demás no se pierde: queda en la ficha como «para más adelante».

El plan tiene **una tarjeta por dirección**, y solo si esa dirección tiene algo. Por eso son de uno a tres ejercicios, según lo que el poema necesite:

| Dirección | De dónde sale | Ejercicio |
|---|---|---|
| Reparar | El foco: el bloque de la checklist que más pesa | El del Cuaderno para ese bloque |
| Explorar | La marca «explorar», «duda» o «a revisar» más relevante | La pregunta de exploración del mentor (revisión creativa, b) |
| Desarrollar | Lo que se conserva: un acierto o hallazgo con bloque | «Llevalo a otro poema»: transferencia a un poema nuevo |

**Peso de un bloque.** Cuenta las notas del Registro y las marcas para reparar. Pesa más lo relevante (▲) y, sobre todo, lo que vuelve de poemas anteriores, que es un patrón de la escritura y no del poema:
$$\operatorname{peso}(b) = \sum_{\nu \in \beta^{-1}(b)} \bigl(1 + [\nu\ \blacktriangle]\bigr) \;+\; \sum_{\mu \in \mathrm{Rep},\ \beta(\mu)=b} \bigl(1 + [\mu\ \blacktriangle]\bigr) \;+\; 2\,[\,b \in \text{patrones previos}\,]$$

El foco es el bloque de más peso: $\operatorname{foco} = \arg\max_b \operatorname{peso}(b)$. Si el mentor elige otro, rige el suyo.

## Lo que se puso de relieve

Las marcas del mentor sobre el poema ya dicen qué hacer con cada pasaje. No hay que escribirlo de nuevo:

| Dirección | Sellos y juicios del lápiz |
|---|---|
| Conservar | ✓ acierto, ✦ hallazgo, ✓ funciona |
| Explorar | ⌕ explorar, ? duda, ? a revisar |
| Reparar | ✗ no funciona, − aligerar, @ seguir trabajando |

Esto reemplaza al cuadro «Conservar / Modificar / Revisar antes de decidir». Señala un acierto solo cuando orienta qué conservar (Protocolo, pauta 4).

## Las páginas (cuatro)

**I · Lectura y revisión** (Latin Modern)

1. **Devolución de «Título».**
   - **Tu intención:** la nota de intención del alumno, si la hay.
   - **Lectura devuelta:** qué queda, qué imaginé, dónde me detuve.
   - **Lo que se puso de relieve:** Conservar, Explorar, Reparar, con las citas y los versos.
   - **Obra citada:** la cita MLA.
2. **Revisión de «Título».** La plantilla «Revisión comparada» exacta: Antes y Después numerados, con los subrayados gris y amarillo, y las Notas explicativas.

**II · Para seguir** (Outfit y amarillo, como el Kit)

3. **Tu escritura en este poema.**
   - Tres capacidades: *Ya sabés* (lo que se conserva), *Tu foco* y *Por abrir* (lo que se explora). Es la mirada sobre la escritura, no solo sobre el poema.
   - El objetivo del próximo avance, en una oración.
   - De una a tres tarjetas: Reparar, Explorar, Desarrollar.
   - Cómo vas a saber que lo lograste, con un criterio verificable por bloque.
   - La lectura modelo.
4. **Tu próximo proceso.**
   - **Toma de conciencia:** Antes de escribir, Mientras escribís, Al revisar. Son preguntas sobre el propio proceso, no sobre el producto, y van solo sobre el foco, lo que hay que abrir y la intención. Cada una lleva su bloque.
   - **Qué hiciste con cada sugerencia** (adoptada, adaptada o rechazada, y por qué), más «lo que aprendí, en una oración». La completa el alumno y la trae con su próximo avance.
   - **Tu proceso hasta acá:**
     - la trayectoria $T_0 \to T_1 \to \dots$;
     - el patrón que vuelve, en notación formal;
     - el recurso incorporado;
     - lo que no hay que perder;
     - lo que queda para más adelante.

Una sección sin datos no sale.

## Qué escribe el mentor

Al entregar, una hoja con cuadros breves. Todos son optativos, y los que se completan solos vienen ya escritos:

1. **Lectura devuelta:** tres renglones (qué queda, qué imaginé, dónde me detuve). La aplicación los une en un párrafo.
2. **Foco:** viene propuesto, con su objetivo y su criterio de logro; se puede cambiar.
3. **Pregunta de exploración:** se escribe junto a la marca «explorar» del poema.
4. **Lectura modelo:** obra y pregunta guía.
5. **Patrón que vuelve:** viene propuesto si el bloque ya fue foco en poemas anteriores.

Sale solo, de la aplicación:
- la intención, si el alumno la escribió;
- lo que se puso de relieve (las marcas);
- el antes y el después (los avances);
- las notas: el Registro de operaciones y su bloque sugerido;
- el foco, los ejercicios, el criterio de logro;
- la toma de conciencia;
- la tabla de decisiones, la trayectoria y la cita.

## Ejercicios, criterios y toma de conciencia por bloque

Están en `BLOQUES`, `EJERCICIOS` y `CONCIENCIA` de `js/entrega.js`. Salen del Cuaderno de trabajo, la Checklist y las Revisiones del Kit:

| Bloque | Capacidad | Ejercicio | Del Kit |
|---|---|---|---|
| 1 Imagen | concretar: hacer ver, oír y tocar | De lo abstracto a lo concreto | Cuaderno 2 · 2 |
| 2 Paradoja | sostener una paradoja | Una paradoja de todos los días | Cuaderno 1 · 3 |
| 3 Verbos | poner la escena en movimiento | Cambiá el «es» | Cuaderno 2 · 5 |
| 4 Ritmo | hacer oír el poema | Dos cortes para una oración | Cuaderno 3 · 1 |
| 5 Rima | hacer que el sonido sume sentido | La palabra verdadera | Checklist 5 |
| 6 Claridad | conducir al lector | Tu poema en una oración | Cuaderno 2 · 1 |
| 7 Impacto | decir lo propio | Tus raíces | Cuaderno 1 · 2 |
| 8 Lo obvio | desviar lo esperable | Sugerir en lugar de nombrar | Checklist 8 |
| 9 Cortes | confiar en la imagen y sacar lo que explica | Sacar la explicación | Revisiones, ronda 4 |
| 10 Voz alta | escucharte | Lectura final en voz alta | Checklist 10 |

Si el mentor no elige el bloque de una nota, lo sugiere el operador:

| Operador | Bloque |
|---|---|
| supresión | 9 |
| adición, sustitución | 1 |
| negación | 2 |
| corte, unión, puntuación | 4 |
| permutación, traslado | 6 |

## Pendiente

**En la aplicación** (paso 3 del orden de trabajo):
- El botón de Drive abre la hoja de cuadros, produce el PDF en el navegador y lo sube a la carpeta del alumno en lugar del .txt.
- `doc.entrega` guarda lo escrito. El foco y el patrón de cada entrega se acumulan por alumno, para el peso de lo que vuelve.

**Variantes:**
- Revisión creativa: Texto y Alternativas con letras A, B, C; subrayado continuo para reparar y punteado para aprovechar. Va cuando el poema está en su primera versión.
- Nota de intención del alumno, en el enlace del campus.

**Notación:** la plantilla escribe «vv. 1–2» con raya corta y la skill de notación, «vv. 3-5» con guion. Por ahora se respeta la plantilla.

## En la aplicación: se corrige antes del PDF

El botón **Devolución** (y, con un alumno, **Guardar en Drive**) abre las cuatro páginas tal como van a imprimirse, con recuadros amarillos donde el mentor escribe o corrige: la lectura devuelta (qué queda, qué imaginé, dónde me detuve), la firma, cada nota (recurso, texto, utilidad), cada marca de relieve, la pregunta de exploración, el objetivo y el criterio de logro, la lectura modelo, el patrón (en palabras y en notación), el recurso incorporado, el cierre y la obra citada. Arriba se elige el foco (o queda el automático). Así no hace falta pasar el PDF a un documento para corregirlo: se corrige antes.

- `js/devolucion.js` calcula los datos desde la revisión: versos antes y después con lo que cambió entre `[[ ]]`, una nota por verso que cambió (operadores del Registro, lugar, bloque sugerido), las marcas del lápiz que juzgan (✓ ✗ ? y los sellos), la trayectoria y la nota de intención del alumno.
- Lo que escribe el mentor queda en `doc.entrega` y gana sobre lo calculado; borrar un recuadro devuelve lo calculado. Cada corrección se puede deshacer.
- Abajo: **PDF** (imprime sin los recuadros; en el iPad, «Guardar en Archivos» o «Guardar como PDF»), **Compartir** y **Copiar** (la devolución como texto) y, si se abrió desde Drive, **Entregar en Drive**.

## El PDF, producido en la aplicación

`js/entregapdf.js` dibuja las mismas cuatro páginas con pdf-lib (texto vectorial, se puede buscar y copiar) y las fuentes incrustadas: Latin Modern, Outfit (en TTF: pdf-lib no incrusta WOFF2) y un subconjunto de DejaVu Sans para los signos que les faltan (✓ ✦ ✗ ▲ τ ∖ ∪ ∅ ↦; la lupa ⌕ se dibuja). Las bibliotecas (`js/vendor/`) y las fuentes se cargan solo al pedir el PDF.

- **PDF** en la hoja: en el iPad abre la hoja de Compartir (Guardar en Archivos, Mail…); en la computadora, lo descarga.
- **Entregar en Drive**: el PDF va a la carpeta de la clase, dentro de la carpeta compartida del alumno; cada entrega actualiza el mismo archivo. Si el PDF no se pudiera producir, se entrega la versión en texto, como antes.
- Las fuentes se incrustan enteras (unos 290 KB por PDF): el recorte de fontkit pierde los contornos de las letras.
- Si una página no alcanza (un poema largo), sigue en otra con el mismo estilo.
