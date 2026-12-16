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
| `ensayo_titulo`, `ensayo` | El micro ensayo |
| `diario_fecha` (AAAA-MM-DD), `diario` | La entrada del diario |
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
- `Nota de intención.txt`, `Micro ensayo.txt` y `Diario.txt`, que se suben con el primer guardado y de nuevo solo si cambian;
- al entregar (botón de Drive), la devolución.

El archivo de trabajo (.json, con los avances) sigue en la carpeta privada. Si el alumno no tiene carpeta compartida, la carpeta de la clase va en la privada.

## Pedido para Grok (campus)

Texto listo para pegar:

> En el campus, en el lugar donde el alumno deja su poema, agregá una sección «Nota de intención» con estos campos, en este orden:
>
> **El poema**
> 1. «¿Qué quisiste hacer con el poema?» (obligatorio, 2 a 4 renglones);
> 2. «¿Qué efecto buscás en el lector?» (optativo);
> 3. «¿Dónde tenés dudas?» (optativo).
>
> **La sesión**
> 4. «¿Qué ayuda pedís?», con tres botones: Creativa, Editorial, Ambas;
> 5. «¿Qué esperás de la sesión?» (optativo).
>
> Guardalos junto con el poema, el micro ensayo y la entrada del diario de esa semana.
>
> En la vista del mentor, el botón «Revisar» de ese poema tiene que abrir la herramienta Revisar el poema con todo junto, sumando a la dirección actual (`#nuevo=…&tipo=alumno&autor=…&titulo=…`) estos parámetros, cada uno con `encodeURIComponent` y solo si tiene contenido:
> `intencion_quiso`, `intencion_efecto`, `intencion_dudas`, `sesion_ayuda` (creativa, editorial o ambas), `sesion_espera`, `ensayo_titulo`, `ensayo`, `diario_fecha` (AAAA-MM-DD), `diario`, `clase` (AAAA-MM-DD, el día de la clase).
>
> Si la herramienta va dentro de un marco, mandá lo mismo en el mensaje `revisar-el-poema:nuevo`, en un campo `materiales`:
> `{ intencion: { quiso, efecto, dudas, ayuda, espera }, ensayo: { titulo, texto }, diario: { fecha, texto }, clase }`.
>
> No cambies nada más del campus.
