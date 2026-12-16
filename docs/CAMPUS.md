# Lo que el alumno deja para la clase

Pedido de la persona (16-12-2026). Cuando el alumno deja el poema en el campus, deja también:
- el micro ensayo;
- la entrada del diario de la semana;
- la **nota de intención**.

En la aplicación, un solo botón, **Clase**, despliega los cuatro documentos. Todo entra en la carpeta de la clase en Drive.

## La nota de intención: campos, no un documento

Son campos cortos en el formulario del campus, no un documento aparte:
- se escriben en el mismo momento en que se deja el poema;
- guían con preguntas concretas;
- llegan junto con el poema;
- la devolución puede responderles una por una («Tu intención», en la primera página del PDF).

Un documento suelto habría que abrirlo, buscarlo y leerlo sin estructura.

Dos partes (Protocolo integral de feedback, fase 2):

**El poema**
- *¿Qué quisiste hacer con el poema?* Qué querés decir, qué buscabas. Este campo es el único obligatorio.
- *¿Qué efecto buscás en el lector?*
- *¿Dónde tenés dudas?* Un pasaje que te preocupa.

**La sesión**
- *¿Qué ayuda pedís?* Revisión creativa, editorial o ambas: tres botones.
- *¿Qué esperás de la sesión?* En qué querés que nos enfoquemos.

Cada campo admite de 2 a 4 renglones.

## Contrato con el campus

Es el mismo de siempre (`docs/DISENO.md`, «Entrada desde el sitio»): el botón «Revisar» del campus abre la aplicación con el poema después de `#`. Se le suman estos parámetros, todos optativos, cada valor con `encodeURIComponent`:

| Parámetro | Contenido |
|---|---|
| `intencion_quiso` | ¿Qué quisiste hacer con el poema? |
| `intencion_efecto` | ¿Qué efecto buscás en el lector? |
| `intencion_dudas` | ¿Dónde tenés dudas? |
| `sesion_ayuda` | `creativa`, `editorial` o `ambas` |
| `sesion_espera` | ¿Qué esperás de la sesión? |
| `ensayo_url`, `ensayo_titulo`, `ensayo` | El micro ensayo: enlace a su documento, título, texto |
| `diario_url`, `diario_fecha` (AAAA-MM-DD), `diario` | La entrada del diario: enlace, fecha, texto |
| `clase` (AAAA-MM-DD) | Día de la clase; si falta, el día en que llega |

Si la aplicación va dentro de un marco, el mensaje `revisar-el-poema:nuevo` suma el campo `materiales`:
```js
{ intencion: { quiso, efecto, dudas, ayuda, espera },
  ensayo: { titulo, texto },
  diario: { fecha, texto },
  clase }
```

Si el mismo poema llega otra vez (por ejemplo, con el diario corregido), no se duplica: se actualizan sus materiales.

Código:
- `js/materiales.js`;
- `entrada` y `enlace` en `js/biblioteca.js`;
- `verClase` en `js/main.js`.

## En Drive: la carpeta de la clase

La carpeta de la clase está dentro de la carpeta compartida del alumno y se llama `2026-12-16 · Semilla`: la fecha primero, así las clases se ordenan solas.

Contiene:
- `Nota de intención.txt`, que se sube con el primer guardado y de nuevo solo si cambia;
- el micro ensayo y el diario: si llegaron como enlace a un documento de Drive, un acceso directo a ese documento (si Drive no lo permite, un archivo con el enlace); si llegaron como texto, un archivo de texto;
- al entregar (botón de Drive), la devolución.

El archivo de trabajo (.json, con los avances) sigue en la carpeta privada. Si el alumno no tiene carpeta compartida, la carpeta de la clase va en la privada.

## Lo que ya hizo el campus (revisado el 16-12-2026)

En el campus publicado ya están:
- el formulario «Dejá el poema», con el enlace del microensayo (`essay`), el enlace del diario (`diary`) y la nota de intención en dos campos obligatorios:
  - `intent`: «Qué quisiste hacer con este poema. El foco, las dudas, lo que querés decir»;
  - `expect`: «Qué esperás de la sesión»;
- la vista «La clase» del mentor.

Su «Revisar» lleva el poema a la caja de edición propia del campus, no a esta herramienta. Por eso lo único que falta es un botón que abra esta herramienta con todo.

Cómo entran los dos campos de Grok: `intent` → `quiso` y `expect` → `espera`. Los otros campos de la nota (efecto, dudas, ayuda) quedan disponibles en `<nota-de-intencion>`, si algún día se quieren separar.

## Pieza para el campus (16-12-2026)

Grok agregó los campos, pero su «Revisar» seguía llevando solo el poema. La persona pidió escribir aquí el código para que Grok lo incluya sin reescribirlo:
- `campus/revisar-el-poema.js`: el elemento `<nota-de-intencion>` y `RevisarElPoema.abrir(datos)`;
- `campus/ejemplo.html`: un ejemplo que funciona;
- `campus/PARA-GROK.md`: las instrucciones para pegarle a Grok.

`tests/unit/campus.test.mjs` comprueba que la pieza y la herramienta usan los mismos parámetros y que todo llega entero.
