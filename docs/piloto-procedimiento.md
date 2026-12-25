# El Convivio — procedimiento para empezar con los alumnos

*Para Lisandro. Diciembre de 2026.*

## Dónde estamos

El Convivio existe hoy como **maqueta**: se ve y se comporta como la aplicación, pero no tiene cuentas ni servidor. Cada persona que la abre ve su propia copia con datos de ejemplo. Lo que escribe no le llega a nadie y se borra al recargar.

Por eso el camino tiene tres etapas:

| Etapa | Qué se hace | Con qué | Duración |
|---|---|---|---|
| **A. Mostrar** | los alumnos recorren la maqueta y dan su opinión | la maqueta | primera semana de enero de 2027, durante el Desafío |
| **B. Construir** | se hace la versión mínima que funciona de verdad | desarrollo en sesiones con Claude (Supabase, ingreso por enlace al correo, primero para celular), en la ruta /convivio del sitio | enero de 2027 |
| **C. Piloto** | un grupo la usa en serio | la versión mínima | febrero y marzo de 2027 |
| **D. Espacios institucionales** | docentes de otras instituciones abren espacios para sus alumnos (modelo conceptual §23) | formulario «Abrir un espacio» | lista de espera desde enero de 2027; apertura después del piloto |

---

## Etapa A. Mostrar la maqueta (se puede hacer ahora)

**Objetivo:** saber, antes de construir, qué entienden tus alumnos, qué usarían y qué les sobra.

1. Compartí el enlace de la maqueta desde su página en claude.ai (botón de compartir).
2. Mandá el mensaje de abajo a un grupo chico (5 a 10 personas).
3. Pediles que respondan las preguntas en una semana.
4. Juntá las respuestas y ajustamos el diseño antes de construir.

### Mensaje para los alumnos (listo para copiar)

> Hola. Estoy preparando un espacio nuevo del Laboratorio para que podamos trabajar los poemas entre todos, entre clase y clase. Se llama **El Convivio**.
>
> La idea es simple: el poema queda fijo arriba y los comentarios se enganchan a un verso o a una palabra, en lugar de decir «en el tercer verso…». Cada poema guarda sus versiones, y se ve qué cambió y por qué.
>
> Por ahora es una maqueta: se puede recorrer y tocar, pero lo que escribas no le llega a nadie y se borra al recargar. Te pido que la recorras unos 15 minutos y me respondas cinco preguntas.
>
> Enlace: [enlace de la maqueta]
>
> Para recorrerla:
> 1. Tocá una palabra del poema y después uno de los botones de abajo (Funciona, No funciona, Interesante, Pregunta).
> 2. Probá «Enmienda»: elegí una palabra, un operador y escribí el cambio. Después aceptalo y mirá cómo se crea una versión nueva.
> 3. Entrá a «Iniciar Encuentro» y pasá por las fases.
> 4. Mirá la «Fuente de poemas» y los «Convites».
> 5. Mirá «Mi perfil».
>
> Las preguntas:
> 1. ¿Qué entendiste sin que nadie te lo explique, y qué no?
> 2. ¿Qué usarías esta misma semana?
> 3. ¿Qué te sobra o te parece complicado?
> 4. ¿Con quién del grupo te gustaría hacer un Encuentro o una revisión recíproca?
> 5. ¿Qué le falta para que la uses de verdad?
>
> Gracias. Lo que me digas cambia cómo se construye.

---

## Etapa B. Construir la versión mínima

Lo que tiene que funcionar para el piloto, y nada más:

1. **Ingreso por enlace al correo**, sin contraseña, en **laboratoriodelpoeta.com/convivio** (ruta confirmada; el subdominio quedó descartado). Con ingreso propio, no la cuenta del Campus (modelo, decisión 29).
2. **Canal del grupo** con el poema fijo arriba y comentarios anclados a palabra o verso.
3. **Tres botones** (Funciona, No funciona, Interesante), **Pregunta** y **Explicar** (marca de recurso con el porqué).
4. **Versiones y Huella** (una línea de por qué en cada versión).
5. **Abrir en Revisar el poema** y volver con las marcas, por enlace y sin descargar nada (modelo conceptual §5.1, con el pedido para Grok listo para copiar).
6. **Convites** básicos (propósito, cupo, horarios, «Me sumo»).
7. **Avisos** por la aplicación; por correo, después de conectar el servicio de correo propio (Telegram queda para después del piloto).
8. **Condiciones de participación** aceptadas al entrar (§20 del modelo conceptual).

Queda fuera del piloto: enmiendas con operador, Fuente, Encuentros con guion y reloj, Trébol, proyectos de experimentación e investigación, wiki, Ejemplario público, editoriales, certificado de proceso.

---

## Etapa C. El piloto

### Quiénes y cuánto

- **El grupo de poesía**, de 6 a 10 alumnos, con vos como único mentor.
- **Febrero y marzo de 2027** (de 4 a 6 semanas de uso).
- Incluido en la membresía: no se cobra aparte.

### Antes de empezar

1. Leé y aprobá las condiciones de participación (`docs/condiciones.md`), que la aplicación muestra al entrar (modelo, decisión 17).
2. Creá la sala del grupo e invitá a los alumnos con el enlace.
3. Subí vos el primer poema (uno tuyo o uno de ejemplo), para que nadie tenga que ser el primero.
4. Mandá el cuadernillo para participantes: el PDF (`docs/cuadernillo-participantes.pdf`) para compartir, o el texto (`docs/cuadernillo-participantes.md`).

### Semana a semana

| Semana | Qué se propone | Para qué |
|---|---|---|
| 1 | cada uno lee tres poemas y deja un señalamiento en cada uno | que todos aprendan a anclar y a usar los botones |
| 2 | cada uno sube un poema y explica el porqué en dos poemas ajenos | pasar de señalar a explicar |
| 3 | cada uno publica una versión nueva de su poema con su línea de la Huella | que se vea el valor de las versiones |
| 4 | cada uno propone o se suma a un convite de revisión recíproca | que haya encuentros entre pares |
| 5–6 | uso libre; en la última clase, conversación sobre la experiencia | evaluar |

En cada clase de la semana, dedicá cinco minutos a mostrar algo que pasó en el Convivio: un comentario bien anclado, una explicación buena, una Huella interesante. Es la forma más rápida de que todos entiendan qué se espera.

### Cómo saber si funciona

| Qué se mide | Señal de que funciona |
|---|---|
| poemas que llegan a una tercera versión | más de la mitad |
| comentarios que explican (no solo señalan) | uno de cada tres, o más |
| convites que se cumplen | al menos uno por alumno en el piloto |
| alumnos que entran sin que se lo recuerdes | la mayoría, cada semana |
| lo que dicen en la conversación final | que les sirvió para revisar sus propios poemas |

### Al terminar

1. Conversación final con el grupo (las mismas cinco preguntas de la etapa A, ahora sobre el uso real).
2. Elegí, de forma anónima, dos o tres antes y después para el sitio.
3. Decidimos qué se suma en la siguiente versión (enmiendas, Fuente, Encuentros con guion) y con qué grupo sigue.
