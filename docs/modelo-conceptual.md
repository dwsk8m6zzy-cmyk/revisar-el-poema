# El Convivio — modelo conceptual

*Espacio de conversación de Laboratorio del Poeta, dedicado solo a la poesía. Borrador 0.1, diciembre de 2026.*

> Nombre: **El Convivio** (decidido, ver §22). El nombre viene del *convivium* latino, el banquete donde se come y se conversa, y del *Convivio* de Dante, un banquete de saber servido a quien quiera sentarse. La página del Campus ya habla de «la sala de al lado», y la Mesa dice de sí misma: «No es una conversación». El Convivio es la conversación que la Mesa deja fuera: el lugar donde el poema se discute antes de llegar a la Mesa.

---

## 0. Tesis

En Slack, Discord, Circle o Skool la unidad mínima es **el mensaje**: el poema queda pegado como texto y la conversación corre por debajo de él. En El Convivio la unidad mínima es **el poema**: la conversación se engancha al poema, a sus versos y a sus palabras, y sigue al poema de una versión a la siguiente.

Una analogía: en un chat el poema es una foto que se pasa de mano en mano. En El Convivio el poema está sobre la mesa y cada uno señala con el dedo una parte de él.

$$
\textbf{Chat:}\quad \text{Conversación} \supset \text{Poema}
\qquad\qquad
\textbf{El Convivio:}\quad \text{Poema} \supset \text{Conversación}
$$

---

## 1. Ontología mínima

### 1.1 El poema como objeto versionado

Un poema es una sucesión de versiones:

$$
\mathcal{P} = \langle P_0, P_1, \dots, P_n \rangle,
\qquad
P_k = \langle v_1, \dots, v_{m_k} \rangle,
\qquad
v_i = \langle w_{i,1}, \dots, w_{i,\ell_i} \rangle .
$$

Cada versión $P_k$ es una sucesión de versos $v_i$, y cada verso es una sucesión de palabras $w_{i,j}$. Las estrofas son una partición de los índices de verso.

### 1.2 El ancla

Un **ancla** es un tramo del poema en una versión concreta:

$$
\alpha = (k,\; i,\; j_1,\; j_2) \quad\text{con}\quad 1 \le j_1 \le j_2 \le \ell_i ,
$$

o sea, las palabras $j_1$ a $j_2$ del verso $i$ en la versión $k$. Casos particulares: la palabra ($j_1 = j_2$), el verso entero, la estrofa (un tramo de versos) y el poema entero ($\alpha = \top$).

**Ancla compuesta** (decisión 33). Un comentario puede referirse a varios tramos a la vez, de versos distintos: el ancla es una unión finita de tramos de la misma versión,

$$
\alpha = \bigl(k,\; \{\tau_1, \dots, \tau_m\}\bigr), \qquad \tau_r = (i_r,\; j_{1,r},\; j_{2,r}),
$$

y su lectura es el conjunto de posiciones $\operatorname{pal}(\alpha) = \bigcup_{r} \{(i_r, j) : j_{1,r} \le j \le j_{2,r}\}$. En la interfaz se elige palabra por palabra: tocar una palabra es la diferencia simétrica $S \mapsto S \,\triangle\, \{(i,j)\}$ (la agrega o la quita), y tocar el número de un verso agrega el verso entero, o lo quita si ya estaba completo. Los tramos se obtienen agrupando las palabras contiguas de cada verso. Ejemplo: en *Lámpara*, el comentario «Del brillo al grito» se ancla a $\{(1,1,2),\,(4,4,4)\}$, es decir «Brilla en» … «gritan?»: el arco entre el primer y el último verso, que un tramo único no puede nombrar.

**Ancla de comparación** (decisión 34). Un comentario puede poner al lado tramos de varios poemas del mismo grupo. El ancla deja de vivir en un solo poema y pasa a ser una familia de anclas, una por poema:

$$
\alpha = \{(p_r,\; k_r,\; T_r)\}_{r=1}^{m}, \qquad m \ge 2, \quad p_r \ne p_s \ \text{si}\ r \ne s,
$$

donde $T_r$ es un conjunto de tramos del poema $p_r$ en su versión $k_r$, y $T_r = \varnothing$ quiere decir el poema entero. El comentario tiene una casa, $p_1$, donde vive la conversación (respuestas, «¿Por qué?», «A mí también»), y aparece también en la Hoja de cada $p_r$ con $r \ge 2$, con un enlace a la casa. Restricciones: todos los $p_r$ son del mismo grupo, y un poema reservado solo entra si quien compara es su autor. Ejemplo: «El río de abajo», verso 5, «a escuchar cómo se olvida» $\leftrightarrow$ «Lámpara», verso 3, «¿Hacia dónde va el amor»: dos preguntas por el destino de algo que se va, una que se responde con un verbo y otra que queda abierta.

**Micropoema** (decisión 35). Un micropoema es un poema escondido dentro de otro: una subsucesión de sus palabras, en el orden del texto,

$$
\mu = (w_{i_1}, w_{i_2}, \dots, w_{i_n}), \qquad i_1 < i_2 < \dots < i_n, \quad n \ge 2,
$$

y su ancla es exactamente un ancla compuesta: el conjunto de posiciones elegidas. El renglón del micropoema es el verso de origen: las palabras que vienen del mismo verso quedan en la misma línea. Con *Arte poética* de Huidobro, la elección $\{(1,6,7),\,(2,2,4),\,(3,1,3)\}$ da «una llave / abra mil puertas. / Una hoja cae;». El **sorteo** ofrece doce posiciones al azar como pista ($Z \subset \operatorname{pal}(P)$, $\lvert Z \rvert = 12$): se iluminan, y cada uno elige entre ellas o entre cualquiera. Un convite de micropoemas sobre un mismo poema produce una familia $\{\mu_u\}$, una por participante, que después se compara.

### 1.3 Las operaciones: los siete operadores del Laboratorio

La gramática de las propuestas ya existe: son los siete movimientos de *Recursos*:

$$
\Omega = \{\, -,\; +,\; \mapsto,\; \leftrightarrow,\; \neg,\; /,\; \frown \,\}
$$

| Operador | Nombre | Acción sobre el ancla |
|---|---|---|
| $-$ | Supresión | $w \to \varnothing$ |
| $+$ | Adición | $\varnothing \to w$ |
| $\mapsto$ | Sustitución | $w \to w'$ |
| $\leftrightarrow$ | Permutación | $w_a w_b \to w_b w_a$ (palabras o versos) |
| $\neg$ | Negación | $\varphi \to \neg\varphi$ |
| $/$ | Corte | $v \to v' \,/\, v''$ |
| $\frown$ | Unión | $v' \,/\, v'' \to v'v''$ |

Una **enmienda** es un operador aplicado a un ancla:

$$
e = (\omega, \alpha, x), \qquad \omega \in \Omega,
$$

donde $x$ es el material nuevo (vacío en la supresión). Aplicar una enmienda produce una versión candidata: $e(P_k) = P_k'$.

La consecuencia didáctica es grande: **nadie puede proponer un cambio sin nombrar el movimiento**. Como dice el sitio: «si la podés nombrar, ya no es un retoque».

### 1.4 La intervención (lo que en un chat sería un «mensaje»)

$$
c = (\text{autor},\; \alpha,\; \tau,\; \text{cuerpo},\; e^{?},\; \mu^{?})
$$

- $\alpha$: el ancla (obligatoria; si es $\top$ se refiere al poema entero).
- $\tau \in T$: el tipo de intervención, de un repertorio cerrado:

$$
T = \{\ \textsf{lectura},\ \textsf{pregunta},\ \textsf{marca},\ \textsf{enmienda},\ \textsf{hipótesis},\ \textsf{referencia}\ \}
$$

| Tipo | Qué es | Ejemplo |
|---|---|---|
| lectura | qué percibe el lector, sin juzgar | «Acá leo una habitación a oscuras.» |
| pregunta | pide una decisión al autor | «¿La lámpara es la piel o la ilumina?» |
| marca | etiqueta un recurso ya presente | `imagen`, `quiasmo`, `encabalgamiento` |
| enmienda | propone $e = (\omega,\alpha,x)$ | $\mapsto$ «melodía» → «lámpara» |
| hipótesis | conjetura sobre cómo funciona el poema | «El poema se organiza por luz y sombra.» |
| referencia | enlaza al ejemplario | «Ver cómo resuelve esto Vallejo en…» |

- $e^{?}$: la enmienda, si la hay.
- $\mu^{?}$: el recurso o la marca del sistema (los conceptos de *Cinco marcas*, *Tarjetas*, etc.), si la hay.

### 1.5 El transporte de anclas entre versiones

Cuando el autor publica $P_{k+1}$, cada ancla de $P_k$ se transporta con una función parcial:

$$
\varphi_k : \mathrm{Anc}(P_k) \rightharpoonup \mathrm{Anc}(P_{k+1}).
$$

Hay tres casos:

1. $\varphi_k(\alpha)$ está definida y el tramo no cambió: la intervención **sigue viva** en la nueva versión.
2. Está definida pero el tramo cambió: la intervención queda **respondida por reescritura** (el autor movió el texto que se señalaba).
3. No está definida: el tramo desapareció, y la intervención queda **resuelta por supresión**.

Es el equivalente poético de lo que pasa en un code review cuando cambia la línea comentada. Esa información se registra sola, sin que nadie tenga que escribir «ya lo cambié».

### 1.6 La Huella

Entre dos versiones queda una entrada de la Huella:

$$
R_k = \big(\, \delta_k,\; E_k,\; \rho_k \,\big)
$$

- $\delta_k = \mathrm{diff}(P_k, P_{k+1})$: lo que cambió, expresado como una sucesión de operadores de $\Omega$.
- $E_k \subseteq \{e\}$: las enmiendas aceptadas, con su autor (procedencia).
- $\rho_k$: la razón del autor, en una línea («Por qué cambié esto»).

La composición de la Huella reconstruye el proceso compositivo entero:

$$
P_n = (\delta_{n-1} \circ \cdots \circ \delta_1 \circ \delta_0)(P_0).
$$

Eso es lo que hoy muestra el *Antes y después* de la portada, pero generado por el sistema y con todos los pasos intermedios.

**Principio de autoría:** solo el autor del poema produce versiones. Las enmiendas de otros son propuestas; el autor las acepta, las modifica o las descarta. La herramienta lo hace visible: «No estás recibiendo correcciones de tus poemas. Estás aprendiendo a entender cómo se componen, para decidir vos».

---

### 1.7 La conversación sobre una intervención

Una intervención se puede responder, y la respuesta sigue pegada al mismo pasaje del poema: es una nota al margen que otros completan, no un foro que se aleja del texto. Hay cuatro gestos, todos debajo de cada intervención.

**Responder.** Una respuesta $r$ responde a una intervención $c$, nunca a otra respuesta, y hereda su ancla:

$$
\operatorname{resp}(r) = c,\qquad \operatorname{prof}(r) \le 1,\qquad \alpha(r) = \alpha(c).
$$

El límite de un nivel es deliberado. Un árbol de respuestas a respuestas lleva la conversación lejos del verso; con un nivel, todo lo que se dice sobre «la lámpara de tu piel» queda junto a «la lámpara de tu piel».

**«¿Por qué?».** Es un inductor $e(c)$ que cualquier otro participante, el autor del poema incluido, dirige a quien escribió $c$. A esa persona le llega un aviso («Luis quiere saber por qué») y, junto a su intervención, una invitación a desarrollarla en dos líneas: qué hace ese pasaje en ella como lectora. La invitación desaparece cuando responde. Se ofrece en «Funciona», «No funciona», «Interesante» y en las lecturas libres, que son las que suelen quedar sin razón. En la Escalera es el paso de *señalar* a *explicar*:

$$
e(c)\colon\ \textit{señalar} \longrightarrow \textit{explicar},
$$

y lo propone la comunidad, no una corrección del mentor.

**«A mí también».** Quien coincide con una lectura la suscribe sin repetirla. Sea $\kappa(c) \subseteq M$ el conjunto de quienes coinciden con $c$. El autor ve $|\kappa(c)|$ como un número discreto («tres lectores tropiezan en el verso 4»), que es un dato de lectura y no un «me gusta»: no hay ranking ni contador público de popularidad. Nadie coincide consigo mismo ni se pregunta «por qué» a sí mismo.

**«Probalo».** Responde a una intervención con una enmienda concreta sobre el mismo pasaje: $e = (\omega, \alpha(c), x)$, que cita a $c$ sin anidarse. Pasa de la opinión a la prueba: «decís que sobra el adjetivo; mirá cómo queda sin él». Como toda enmienda, el autor la acepta, y genera versión y Huella, o la descarta.

**Avisos.** Una respuesta le avisa a quien escribió la intervención; un «¿Por qué?», también. «A mí también» no genera aviso, para no convertir la coincidencia en ruido.

## 2. Espacios

| Espacio | Qué contiene | Analogía |
|---|---|---|
| **Grupo** (canal) | un grupo, un taller o una cohorte | el aula |
| **Hoja** (hilo) | un poema, sus versiones, sus intervenciones | el poema en su hoja |
| **Pizarra** | el ejercicio de la semana, sus restricciones y las respuestas | el pizarrón |
| **Ejemplario** | poemas de referencia anotados, compartidos | la biblioteca |
| **Perfil** | el poeta: obra, lecturas, ejemplario personal, servicios | la tarjeta y el portfolio |
| **Mensaje directo** | conversación privada, también enganchable a un poema | el pasillo |

El hilo no es una lista de mensajes ordenada en el tiempo: es el poema con sus intervenciones en el margen, y una línea de tiempo de versiones arriba.

```
 v1  v2  v3●                          [Abrir en Revisar el poema]
 ─────────────────────────────────────────────────────────────
 Brilla en mi habitación,             │ ↦  Ana · enmienda
 la lámpara de tu piel.               │    «melodía» → «lámpara»
                                      │    respondida por reescritura (v2)
 ¿Hacia dónde va el amor              │ ?  Luis · pregunta
 cuando sale de los cuerpos?          │    ¿«sale» o «se va»?
                                      │
 Huella v2→v3: ↦ verso 4 «gritan» → «sale de»
 «Quería que el amor se moviera, no que hiciera ruido.»
```

---

## 3. Roles y permisos

$$
\text{Rol} = \{\ \textsf{alumno},\ \textsf{mentor},\ \textsf{editor},\ \textsf{lector}\ \}
$$

| | publicar poema | intervenir | enmienda | marcar recurso | cerrar Hoja | Ejemplario |
|---|---|---|---|---|---|---|
| alumno | sí | sí | sí | sí | su poema | leer y proponer |
| mentor | sí | sí | sí | sí, y validar marcas | cualquiera de su sala | editar |
| editor | sí | sí | sí | sí | — | proponer para publicación |
| lector | no | lectura y pregunta | no | no | — | leer |

El editor tiene una acción propia: **seleccionar para publicación** (una antología, la Mesa del sitio, una revista). Así se conecta El Convivio con la Mesa pública: «Entra cuando el alumno dice que sí».

---

## 4. La dinámica: el ciclo de una Hoja

$$
\textsf{Presentar} \to \textsf{Leer} \to \textsf{Marcar} \to \textsf{Proponer} \to \textsf{Reescribir} \to \textsf{Registrar} \to (\textsf{Leer} \mid \textsf{Cerrar})
$$

Corresponde a los tres tiempos del método:

| Tiempo | Paso de la Hoja | En El Convivio |
|---|---|---|
| Improvisar | Presentar | el poema llega desde la Pizarra o desde cero |
| Componer | Leer, Marcar, Proponer | las intervenciones ancladas |
| Revisar | Reescribir, Registrar, Cerrar | versiones y Huella |

### Reglas de juego (la diferencia frente a un chat genérico)

1. **Lectura a ciegas.** Las primeras lecturas de un poema se escriben sin ver las de los demás; se revelan juntas al cabo de un plazo o cuando hay $N$. Evita que la primera opinión condicione a todos.
2. **Una decisión por vez.** El autor puede tener abierta una sola pregunta para la sala («¿qué hago con el verso 3?»). Enfoca la conversación.
3. **Dar antes de recibir.** Para presentar un poema hay que haber intervenido en $N$ Mesas ajenas. Es la regla de las mastermind, aplicada sola.
4. **Sin enmienda sin operador.** Toda propuesta de cambio lleva su operador de $\Omega$.
5. **El autor cierra.** La Hoja se cierra con una versión final y una línea de la Huella; puede pasar entonces a la Mesa pública.

### Métrica de aprendizaje (no de popularidad)

En lugar de «me gusta» y puntos genéricos, el perfil acumula lo que la persona sabe hacer:

$$
\mathrm{Competencia}(u) = \Big( \#\{c : \text{autor}(c)=u,\ \mu(c)=m\} \Big)_{m \in M}
$$

es decir, qué recursos $m$ sabe nombrar en poemas ajenos, y qué operadores usa en los propios ($\delta_k$ de sus Huellas). Es un mapa del oficio, no un ranking.

---

## 5. Integración con las herramientas del Laboratorio

| Herramienta | Uso desde El Convivio |
|---|---|
| **Revisar el poema** | botón «Abrir en Revisar el poema»: el poema viaja con su versión; vuelve con las marcas convertidas en intervenciones ancladas de tipo *marca* |
| **Permutar / Combinar palabras** | genera variantes de un verso; cada variante entra como enmienda ($\leftrightarrow$, $\mapsto$) |
| **Cinco marcas** | vocabulario cerrado del tipo *marca* |
| **Tarjetas / Frases** | enlazables como *referencia* en una intervención |
| **Hipótesis** | plantilla del tipo *hipótesis* |
| **Una figura / Antes y después** | se generan de la Huella de una Hoja cerrada |
| **Mesa (pública)** | destino de los poemas cerrados con consentimiento |
| **Escritorio en Notion** | exportación de la Hoja cerrada a la página del alumno |

El contrato entre El Convivio y las herramientas es uno solo:

$$
\textsf{herramienta} : (P_k,\ \alpha) \longrightarrow \{\, c_1, \dots, c_r \,\}
$$

recibe el poema y un ancla, y devuelve intervenciones ancladas. Con ese contrato cualquier herramienta nueva del Laboratorio se enchufa sin rediseñar nada.

### 5.1 La ida y vuelta con Revisar el poema

**Acceso.** Revisar el poema vive en laboratoriodelpoeta.com/start y se abre directo con `/start#revisar`. Hoy carga sin cuenta: cualquier visitante la usa. La regla es que **las herramientas quedan abiertas siempre**; lo único que pide cuenta es El Convivio, porque ahí hay poemas inéditos y conversación con nombre.

**Cómo pasa hoy el texto.** Dentro de /start, cuando un poema pasa de una aplicación a otra, el texto queda guardado en el navegador y la siguiente lo levanta. Eso funciona solo dentro del mismo sitio.

**El circuito.** Sin descargar ni subir archivos:

1. En la Hoja, el alumno aprieta «Abrir en Revisar el poema».
2. Se abre la herramienta con el poema cargado; el enlace lleva el texto y la dirección de vuelta.
3. Revisa y marca como siempre.
4. Un botón **«Volver al Convivio»** (solo visible si vino la dirección de vuelta) devuelve el texto revisado y las marcas.
5. El Convivio pregunta «¿Guardar como versión nueva?»; si sí, crea $P_{k+1}$ con su línea de Huella, y las marcas quedan ancladas como intervenciones de tipo *marca*.

Formalmente, la ida y la vuelta son

$$
\textsf{ida}(P_k) = \texttt{/start\#revisar}\,\Vert\,(\texttt{poema}=P_k,\ \texttt{volver}=u_{\text{Hoja}}), \qquad
\textsf{vuelta} = u_{\text{Hoja}}\,\Vert\,(\texttt{version}=P',\ \texttt{marcas}=\{c_1,\dots,c_r\}).
$$

**Privacidad.** El sitio tiene Google Analytics, que registra las direcciones visitadas. Por eso el poema viaja siempre **después del signo #** (el fragmento no llega al servidor) y nunca en la parte con `?`. Si El Convivio vive en la misma dirección del sitio (`/convivio`), las dos aplicaciones comparten el navegador y el texto puede pasar sin ir en el enlace; es la opción confirmada (§22.1, decisión 21): la dirección de vuelta es `laboratoriodelpoeta.com/convivio`.

**Estado al 19 de diciembre de 2026.** La ruta está confirmada. En el sitio en vivo todavía no existen ni la ruta `/convivio` ni el botón «Volver al Convivio» en Revisar el poema: se agregan cuando se construya la sala (etapa B del procedimiento).

**Lo que Grok informa que agregó (19 de diciembre de 2026).** En Revisar el poema:

- **Entrada:** `/start#revisar&poema=TEXTO&volver=%2Fconvivio`. Los parámetros se leen solo del fragmento (#), nunca de la parte con `?`. Si no vienen, la herramienta se abre igual que antes.
- **Vuelta:** el botón «Volver al Convivio» aparece solo si vino `volver`, visible (antes quedaba escondido detrás de «Más») y sin destacar. Abre la dirección de `volver` y agrega después del # `version` (el texto revisado) y `marcas` (verso, palabra, tipo y nota).
- El resto de la herramienta no cambió y sigue abierta para todos, sin cuenta.

**Verificación en el sitio publicado (19 de diciembre de 2026).** Con la dirección de entrada y un poema de prueba, `/start` se abrió en la portada de herramientas, sin cargar el poema ni mostrar el botón; en el código publicado del sitio no aparece todavía «Volver al Convivio». Lo más probable es que el cambio esté hecho en Grok pero no publicado. Hay que volver a probar después de publicarlo.

**Respuesta de Grok (25 de diciembre de 2026).** El cambio y el cierre del botón están hechos en la copia de trabajo del sitio; falta que Lisandro lo publique desde Grok. El botón acepta como `volver` solo una ruta del propio sitio que empiece por `/convivio` (por ejemplo `/convivio/h/123`); si es otro dominio, `//algo` o una dirección completa, no aparece y el poema no sale. Para servir la sala elige el camino (a), con una condición: el navegador tiene que seguir viendo `laboratoriodelpoeta.com/convivio`, sin salto a otro dominio. Claude aloja la aplicación y Grok deja una redirección interna. Si en cambio se le entregara código, lo necesita como una sola página de su aplicación, sin navegador interno propio; no le sirve una página HTML suelta. Sobre la cuenta: no debe ser la del Campus, porque el enlace del Campus es una puerta temporal y no una identidad, y no debe ser dueña de un poema inédito. El Convivio tiene su propio ingreso por enlace al correo (Supabase); la lista de correos del Campus puede servir para decidir quién está invitado, pero la sesión va aparte (§22.1, decisión 29).

**Verificación en el sitio publicado (25 de diciembre de 2026).** Con un celular simulado:

- La entrada carga el poema y muestra «Volver al Convivio».
- La vuelta abre `/convivio/h/123#version=…&marcas=[]`, en la Hoja de origen.
- Con `volver` apuntando a `https://otro.com`, `//otro.com`, `/otra-ruta` o `/convivio.otro.com`, el poema se carga pero el botón no aparece: el cierre funciona.
- **Pendiente:** la vuelta pierde el renglón en blanco entre estrofas («uno / dos // tres / cuatro» vuelve como cuatro versos seguidos). Para un poema la estrofa es estructura, así que hay que pedirle a Grok que conserve los saltos de línea tal como están.
- Detalles para el lado del Convivio: la vuelta codifica los espacios como `+`, y la aplicación los lee así.
- No se pudo comprobar desde la prueba qué recibe Analytics, porque esa conexión estaba bloqueada. Igual el poema viaja solo después del #, que el navegador no envía a ningún servidor.

**La versión nueva, en el sitio real (25 de diciembre de 2026).** Grok sirve la nueva en `laboratoriodelpoeta.com/revisar/`. Su contrato está en `docs/CONVIVIO.md` de la rama `etapa-1`. La entrada es `/revisar/#poema=TEXTO&volver=%2Fconvivio%2Fh%2F123`; también acepta la forma vieja `#revisar&poema=…`. Prueba con un iPhone simulado y un navegador limpio para cada caso:

- El poema se carga sin pedir cuenta y la pantalla no se desborda.
- «Volver al Convivio» lleva a `/convivio/h/123#version=…&marcas=[…]`, con las estrofas intactas: el texto vuelve idéntico, renglón en blanco incluido.
- Con `volver` igual a `https://otro.com`, `//otro.com`, `/otra-ruta`, `/convivio.otro.com`, `/convivio/../admin` o `/convivio\..\x`, el botón no aparece.
- Sin la barra final (`/revisar#…`), la página se corrige sola y carga el poema.
- **Un caso menor, sin riesgo.** Si el mismo navegador ya tenía guardado ese poema con una vuelta válida, y después llega el mismo texto con una vuelta falsa, el botón aparece pero lleva a la Hoja válida anterior. El poema no sale del sitio.
- **Una sugerencia, no bloqueante.** Al abrirse, la herramienta contacta a `accounts.google.com`, el ingreso de Google para Drive, aunque quien la usa sea un visitante. No envía el poema, porque va en el #. Convendría cargarlo solo cuando el mentor usa Drive.

Con esto, el Convivio usa la versión nueva (decisión 30). La sesión de la nueva la probó también en iPad y en computadora, con marcas reales, el mismo 25 de diciembre. La dirección que usa la aplicación está en `supabase/conexion.md`.

**Un ajuste de seguridad (resuelto por Grok el 25 de diciembre de 2026, falta publicarlo).** El botón tiene que aceptar como `volver` **solo direcciones del propio sitio que empiecen con `/convivio`**. Si acepta cualquier dirección, alguien podría preparar un enlace con `volver` apuntando a otro sitio, y el poema revisado (que puede ser inédito) viajaría a ese sitio al tocar el botón. Además, `volver` va a llevar la Hoja concreta (por ejemplo `/convivio/h/123`), para que el poema vuelva a su lugar.

**Cómo se sirve `/convivio`.** El sitio lo hace Grok. Hay dos caminos para que la sala, construida en sesiones con Claude, quede en esa ruta: (a) que el sitio sirva la ruta `/convivio` desde la aplicación alojada aparte (redirección interna o proxy: el navegador sigue viendo laboratoriodelpoeta.com); (b) que Grok integre en el sitio el código que se le entregue. Como el poema viaja en el #, la ida y vuelta funciona en los dos casos. Grok eligió el camino (a) el 25 de diciembre de 2026 (ver arriba): la aplicación vive en una sola página alojada aparte y el sitio la sirve en `/convivio` sin cambiar la dirección.

**Pedido para Grok** (el constructor del sitio), listo para copiar:

> En la aplicación «Revisar el poema» de /start#revisar, agregá dos cosas sin cambiar nada de lo que ya funciona:
>
> 1. **Recibir un poema por enlace.** Si la dirección trae, después del #, los parámetros `poema` (texto codificado para URL) y `volver` (una dirección), cargá ese texto en la herramienta como poema a revisar. Leelos solo del fragmento (#), nunca de la parte con ?, para que el texto no quede registrado en Analytics. Si no vienen, la herramienta funciona igual que hoy.
> 2. **Botón «Volver al Convivio».** Mostralo solo cuando vino el parámetro `volver`. Al apretarlo, abrí esa dirección agregando después del # dos parámetros codificados: `version`, con el texto revisado, y `marcas`, con las marcas en JSON (verso, palabra, tipo de marca, nota). Mismo estilo visual que el resto de los botones de la herramienta, sin destacarlo.
>
> La herramienta sigue abierta para todos, sin cuenta.

Del lado del Convivio, recibir la vuelta es el punto 5 de la etapa B del procedimiento del piloto.

---

## 6. Perfil del poeta

- Obra: poemas cerrados (con su Huella, si el autor lo hace público).
- Autores favoritos y lecturas actuales.
- Ejemplario personal: poemas ajenos anotados.
- Mapa de oficio (§4).
- **En el perfil del mentor**: «Contratar mentoría», «Invitar a leer», «Invitar a dar un taller», como enlaces discretos al pie y no como botones principales (§19.8). Cada uno abre una solicitud con calendario (Calendly o el calendario del sitio) y queda como Mensaje directo.

Esto vuelve El Convivio un canal de ingresos del Laboratorio y de otros mentores que se sumen (modelo de *marketplace* moderado).

### 6.1 La presentación: para conocernos todos

> Ubicación: dentro de §6, porque es parte del perfil; vale para todos (docentes, alumnos, usuarios y visitantes con cuenta), no solo para los poetas con obra.

Cada persona tiene una **presentación** con cuatro partes:

| Parte | Qué es | Límite | Ejemplo |
|---|---|---|---|
| **Foto de identificación** | una foto propia, donde se vea la cara; opcional | — | (sin foto se muestra la inicial sobre gris) |
| **Frase** | un verso, una frase o un enunciado poético que la caracterice | 120 caracteres | «Una tarde entera para no llamarte.» |
| **Microbiografía** | quién es, en dos o tres líneas | 280 caracteres | Ingeniero. Escribo desde hace veinte años y casi nunca lo muestro. |
| **Qué espera del grupo** | lo que viene a buscar | 200 caracteres | Que alguien me pregunte por qué elegí cada palabra. |

Formalmente, la presentación de $u$ es

$$
\pi(u) = (\text{foto}^{?},\ \text{frase},\ \text{micro},\ \text{espera}), \qquad |\text{frase}| \le 120,\ \ |\text{micro}| \le 280,\ \ |\text{espera}| \le 200,
$$

y la ven exactamente los que comparten algún grupo o espacio con $u$:

$$
\text{ve}(v, \pi(u)) \iff \exists\, s : u \in M_s \,\wedge\, v \in M_s .
$$

La única excepción es el **coordinador**: su presentación aparece también en la portada pública de su espacio (§26.2).

**Dónde aparece.**

- En el perfil, con el botón «Editar tu presentación».
- En **«Quiénes somos»**, dentro de cada grupo o espacio: una tarjeta por miembro, para conocerse antes de leerse.
- La foto reemplaza a la inicial en los comentarios, las Hojas y los avisos.
- Al entrar por primera vez, se invita a completarla (no es obligatoria).

**Por qué.** La lectura de poemas es íntima: se lee mejor a alguien de quien se sabe algo. La frase es además un primer poema compartido: dice cómo escribe cada uno antes de que suba nada. Y «qué espera del grupo» le da al coordinador y a los lectores una pista de qué tipo de comentario sirve a cada persona.

**Cuidados.**

- La foto es **opcional** y tiene que ser **de la propia persona**: nada de imágenes de otros ni de contenido inapropiado. Se puede denunciar desde la tarjeta.
- Mientras los espacios sean para mayores de 18 (§23.4), no hay fotos de menores.
- La presentación no pide datos sensibles; cada uno cuenta lo que quiere.
- Cada uno puede cambiarla o borrarla cuando quiera.

En la maqueta: «Grupos › Quiénes somos» (captura 16) y «Mi perfil › Editar tu presentación» (captura 17).

---

## 7. Diferencia comparativa

| | Slack / Discord | Circle / Skool | Google Docs | Genius | Foros de taller | **El Convivio** |
|---|---|---|---|---|---|---|
| Unidad mínima | mensaje | publicación | documento | letra publicada | publicación | **poema versionado** |
| Comentario anclado a palabra | no | no | sí | sí | no | **sí** |
| Versiones con razón del cambio | no | no | historial sin razón | no | no | **Huella** |
| Gramática de la propuesta | libre | libre | sugerencia libre | libre | libre | **7 operadores** |
| Comentario sigue al texto entre versiones | — | — | parcial | — | — | **transporte $\varphi_k$** |
| Herramientas de análisis poético | no | no | no | no | no | **sí** |
| Comunidad, cohortes, perfiles | sí | sí | no | sí | sí | **sí** |
| Ruta de mentoría y pago | no | sí | no | no | no | **sí** |
| Métrica | actividad | puntos | — | IQ de anotador | respuestas | **mapa de oficio** |

Cada pieza existe en algún lado; **la intersección no existe**. Lo más cercano a cada rasgo:

- Anotación anclada: Genius y Hypothesis, pero sobre textos publicados, no sobre borradores que cambian.
- Versiones con revisión: GitHub (pull request), pero para código.
- Comunidad con pago: Circle y Skool, pero con contenido genérico.

El Convivio es, en una frase, **un pull request para poemas, dentro de una comunidad de taller, con una gramática de cambio propia**.

---

## 8. Alcance de una primera versión

**Dentro**

1. Un canal por grupo (invitación por enlace, como hoy el Campus).
2. Hoja: publicar, versionar, intervenir anclado a palabra o verso.
3. Tipos de intervención y enmiendas con operador; respuestas de un nivel, «¿Por qué?», «A mí también» y «Probalo» (§1.7).
4. Transporte de anclas y Huella.
5. Lectura a ciegas.
6. Botón «Abrir en Revisar el poema» (ida y vuelta).
7. Perfil básico con los tres botones del mentor.

**Fuera, por ahora**

- Mensajes directos libres, llamadas, notificaciones complejas.
- Mapa de oficio (se calcula después, cuando haya datos).
- Marketplace con varios mentores.

**Insertar en laboratoriodelpoeta.com:** una ruta propia dentro del mismo sitio, hoy `/convivio`, servida con redirección interna (decisiones 21 y 29).

---

## 9. Tres modos de uso

El Convivio no es solo un canal de grupo. Tiene tres modos, y los tres trabajan sobre el mismo objeto: el poema con su Huella.

### 9.1 Pantalla: el poema fijo arriba, la conversación debajo

```
┌───────────────────────────────────────────────┐
│  «Lámpara» · Ana · v3      [v1][v2][v3]  PDF  │  ← fijo (sticky)
│  Brilla en mi habitación,                     │
│  la lámpara de tu piel.                       │  ← cada palabra se toca
│  ¿Hacia dónde va el amor ...                  │
├───────────────────────────────────────────────┤
│  Luis · verso 2 · «lámpara» · Funciona        │
│  Ana  · Herramienta: Imaginador  [abrir]      │  ← scroll
│  Luis · ↦ «tu piel» → «tus manos»  [Aceptar]  │
├───────────────────────────────────────────────┤
│ [Funciona][No funciona][Interesante][?][Ω][⚒] │  ← botones
└───────────────────────────────────────────────┘
```

Tocar una palabra o un verso fija el ancla, y el botón elegido produce la intervención. Los tres primeros botones son los mismos que ya usan las aplicaciones del Campus (*Funciona, No funciona, Interesante*), así que el alumno ya los conoce.

### 9.2 Modo Encuentro (de a dos, en vivo)

Dos alumnos se citan, suben un poema cada uno y siguen un guion con tiempos:

$$
\mathcal{E}(A,B) = \underbrace{\big(A \circlearrowleft P^A \;\|\; B \circlearrowleft P^B\big)}_{\text{1. cada uno el suyo}}
\;\to\;
\underbrace{A \rightarrow P^B}_{\text{2. A mentor de B}}
\;\to\;
\underbrace{B \rightarrow P^A}_{\text{3. B mentor de A}}
\;\to\;
\underbrace{R^A,\ R^B,\ \mathrm{PDF}}_{\text{4. huella}}
$$

- $\circlearrowleft$ es la autorrevisión, $\|$ significa en paralelo y $\rightarrow$ es revisar el poema del otro.
- En la fase 1 cada uno elige una herramienta del Campus y trabaja su propio poema.
- En las fases 2 y 3, el que hace de mentor recibe un **guion de mentor** (qué preguntar y en qué orden). Así aprende también a enseñar, que es la otra mitad del Laboratorio («Quiero enseñar a escribir»).
- **Edición colaborativa con mano prestada:** los dos ven el poema y los cursores en tiempo real, pero lo que escribe el invitado entra como enmienda pendiente, con su operador, y el autor la acepta con un toque. Se edita a la vez sin perder la autoría.
- Al cerrar, cada uno descarga el PDF: versión inicial, versión final, enmiendas con su autor y la línea de la Huella.
- Puede haber audio o video (una llamada) o ser solo por escrito.

### 9.3 Modo Fuente (asíncrono, cuando hay tiempo libre)

Una base de poemas que esperan lectura. Cada poema declara qué pide:

$$
b = (P_k,\ \text{pide} \subseteq M,\ \text{herramienta sugerida},\ \text{plazo})
$$

Por ejemplo: *pide: imagen, último verso; herramienta: Imaginador*. Quien tiene un rato **toma** un poema (queda reservado para esa persona), lo trabaja con la herramienta y lo **entrega**. El autor recibe la notificación, como en Slack.

Se lleva una cuenta de reciprocidad:

$$
\beta(u) = \#\,\text{entregas hechas}(u) \;-\; \#\,\text{entregas recibidas}(u)
$$

Con $\beta(u) < 0$ se puede seguir participando, pero los poemas propios quedan más atrás en la cola. Es la regla de «dar antes de recibir» convertida en un número visible.

### 9.4 Notificaciones

Como en Slack, pero sobre el poema y no sobre el canal:

| Evento | Texto |
|---|---|
| intervención anclada | «Luis señaló el verso 2 de *Lámpara*: Funciona» |
| enmienda | «Luis propone $\mapsto$ en el verso 2» |
| enmienda aceptada | «Ana aceptó tu enmienda: ahora es parte de la v3» |
| Fuente | «Tu poema fue tomado» · «Llegó una entrega» |
| Encuentro | «Luis te invita a un Encuentro el jueves a las 19 h» · «Empieza en 10 min» |
| versión nueva | «Ana publicó la v3: 2 de tus comentarios quedaron respondidos por reescritura» |

Con resumen diario opcional y horario de silencio.

---

## 10. Lo que no hace ninguna otra plataforma (y encaja con el Laboratorio)

1. **La herramienta como mensaje.** El resultado de una aplicación (*Imaginador*, *Red semántica*, *Encabalgar*) se comparte como una tarjeta que el otro abre en el mismo estado y puede seguir trabajando. No es una captura: es la herramienta viva.
2. **Recetas: cadenas de herramientas.** Un alumno comparte un procedimiento, por ejemplo *Desbloqueador de rutina → Imaginador → Encabalgar → Revisar el poema*, y otro lo aplica a su poema. El método se vuelve transferible entre pares.
3. **La propuesta con operador** ($\Omega$) y **el crédito de la enmienda**: se sabe quién propuso cada cambio que quedó en el poema.
4. **El comentario que sigue al verso** entre versiones ($\varphi_k$).
5. **Lectura a ciegas** antes de ver las otras lecturas.
6. **Guion de mentor** para el alumno que revisa a otro: mentoría entre pares con estructura.
7. **Lectura en voz alta anclada** (con *Hablar*): se graba el poema y se comenta la respiración, la pausa o el corte en un verso preciso del audio.
8. **Consigna verificable** en la Pizarra: el ejercicio de la semana tiene restricciones formales («sin adjetivos», «último verso sin verbo») que la herramienta comprueba sola.
9. **Antes y después automático:** de la Huella salen el PDF y la lámina, listos para la Mesa pública o para Instagram, con consentimiento.
10. **Sin «me gusta».** Solo intervenciones que enseñan algo, y un mapa de oficio en lugar de un ranking.
11. **Tres niveles de privacidad por poema:** borrador (solo yo), sala (mi grupo), público (la Mesa). El poema inédito no circula fuera de donde el autor decidió.
12. **La IA como herramienta y no como participante:** puede devolver marcas o hipótesis firmadas como «herramienta», pero nunca reescribe el poema ni habla en nombre de un compañero.

---

## 11. El ecosistema: lo que sale de cruzar la Poética del Laboratorio con la interacción social

Cada función de esta sección nace de un principio que ya está escrito en laboratoriodelpoeta.com, y responde a un problema que quien escribe tiene pero todavía no se planteó. Están ordenadas por las cuatro dimensiones de la *Poética de la Excelencia*.

Para cada una: **principio** (la fuente en el sitio), **problema no planteado**, **función** y **dinámica entre pares**.

### 11.1 Perspectiva y mentalidad — «¿Cómo pienso?»

#### A. La sala respeta los tres tiempos

- **Principio.** «Hay tres tiempos, y se pisan mal. […] Es no hacer las tres tareas con la misma mano.» (*Improvisar, componer, revisar*)
- **Problema no planteado.** Todas las plataformas permiten cualquier comentario en cualquier momento. Un «esto no funciona» sobre un borrador que todavía está naciendo apaga lo que estaba saliendo. El daño lo hace el momento en que llega el comentario, no su contenido.
- **Función.** Cada poema declara en qué tiempo está, y **los botones disponibles cambian con el tiempo**:

$$
T(\theta) \subseteq T, \qquad \theta \in \{\textsf{improvisar},\ \textsf{componer},\ \textsf{revisar}\}
$$

| Tiempo $\theta$ | Lo que se puede hacer | Lo que no está disponible |
|---|---|---|
| improvisar | «Seguí», «¿Qué más hay acá?», «Lo que veo», consignas para expandir | «No funciona», enmiendas |
| componer | jerarquía, orden, trayectoria; marcar las cinco tensiones (arco, puente, trampolín, resorte, gancho); $\leftrightarrow$, $/$, $\frown$ | sustituciones finas de palabra |
| revisar | los siete operadores, sonido, puntuación, «Funciona / No funciona» | — |

- **Dinámica.** El compañero aprende, sin que nadie se lo explique, que hay un momento para cada cosa. El método se enseña a través de la interfaz.

#### B. El espejo cruzado

- **Principio.** «El poeta no dice lo que sabe. Sabe lo que dice solo cuando lo dice.» (*El espejo del poema*)
- **Problema no planteado.** Quien escribe no sabe qué le dice su poema a otro, y tampoco sabe con claridad qué descubrió al escribirlo.
- **Función.** Al presentar el poema, el autor escribe en una línea **qué apareció**: la idea fuerza que encontró al escribir. Esa línea queda oculta. Cada lector escribe, sin verla, su propia paráfrasis: qué le dice el poema. Al revelarse, el autor ve la distancia:

$$
d\big(\iota_{\text{autor}},\ \iota_{\text{lector}_r}\big), \qquad r = 1,\dots,R
$$

Si las lecturas coinciden entre sí y no con el autor, el poema dice algo que el autor todavía no vio: es el espejo funcionando. Si las lecturas se dispersan, la idea fuerza todavía no tiene contorno.
- **Dinámica.** No es un juicio, es una devolución de lo que se ve. El autor descubre su poema en los otros.

#### C. El marco y el paisaje

- **Principio.** «La premisa verbal es un punto de partida, no el destino. […] El texto no le debe lealtad a su primera oración.» (*La premisa es el marco*)
- **Problema no planteado.** El autor no se da cuenta de que sigue atado a la frase que lo hizo empezar.
- **Función.** La primera línea que generó el poema queda guardada como **marco**. En la Huella se ve si el marco sigue en el poema, se transformó o se suprimió. Los compañeros pueden proponer «quitar el marco» como enmienda especial: leer el poema sin esa línea.
- **Dinámica.** «Probá sin el marco» se vuelve un gesto común entre pares.

### 11.2 Valores y hábitos — «¿Qué priorizo y cómo actúo regularmente?»

#### D. El Trébol del día

- **Principio.** El Trébol, la forma de exactamente tres palabras; y «Escribí lo que hiciste hoy».
- **Problema no planteado.** Entre encuentro y encuentro la práctica se corta, y la comunidad se enfría. Publicar un poema entero cada día es demasiado; no escribir nada es perder el hábito.
- **Función.** Cada día, cada miembro de la microcomunidad deja un Trébol sobre su día. Se responde solo con otro Trébol. La herramienta comprueba la forma (tres palabras).
- **Dinámica.** Es el hábito diario más pequeño posible, y es también un juego de grupo. Una semana de Tréboles es un banco de imágenes para la improvisación del Encuentro. Y la forma del Laboratorio circula todos los días.

#### E. El pacto

- **Principio.** La carta de *Declaración de compromiso y propósito creativo* del Campus.
- **Problema no planteado.** Los propósitos creativos se declaran una vez y no los acompaña nadie.
- **Función.** La carta se publica dentro de la microcomunidad, con una meta y una fecha («terminar seis poemas sobre la casa antes de marzo»). Cada semana el sistema pregunta en qué punto está, y dos compañeros asignados la acompañan.
- **Dinámica.** Responsabilidad compartida sin vigilancia: se acompaña, no se controla.

#### F. El espejo del lector: lo que señalás en otros

- **Principio.** «Expresar para saber»; aprender a mirar es aprender a escribir.
- **Problema no planteado.** Lo que uno señala en los poemas ajenos dice mucho de lo que todavía le falta, o de lo que ya domina, en los propios. Nadie lo mide.
- **Función.** Se comparan dos vectores sobre el repertorio de recursos $M$:

$$
\vec{s}(u) = \big(\#\,\text{marcas de } m \text{ que } u \text{ hizo en poemas ajenos}\big)_{m\in M},
\qquad
\vec{p}(u) = \big(\#\,\text{usos de } m \text{ en las Huellas de } u\big)_{m\in M}
$$

Donde $s_m$ es alto y $p_m$ es bajo, **ves el recurso en otros pero no lo usás**: es el próximo paso natural del entrenamiento. Donde $p_m$ es alto y $s_m$ es bajo, lo usás sin reconocerlo todavía.
- **Dinámica.** Revisar a otros se vuelve el diagnóstico más preciso del propio proceso.

### 11.3 Técnicas y capacidades — «¿Qué facultades tengo y cómo las desarrollo?»

#### G. Lectura progresiva: medir el suspenso con lectores reales

- **Principio.** «Suspenso es querer saber. […] Los indicios alimentan el saber. Los huecos alimentan el deseo.» Y las cinco tensiones: arco, puente, trampolín, resorte, gancho.
- **Problema no planteado.** Nadie sabe qué le pasa a un lector **en el tiempo** mientras lee su poema: dónde se engancha, dónde anticipa y dónde lo sorprende. Los comentarios llegan siempre después de leerlo entero.
- **Función.** El poema se le muestra al lector **un verso por vez**. Antes de pasar al siguiente, el lector marca dos cosas:
  - cuánto quiere seguir (de 1 a 5);
  - qué espera que venga (una palabra o una línea).

  Con eso se obtienen dos curvas por verso $i$:

$$
q_i = \text{deseo de seguir}, \qquad
\sigma_i = d\big(\text{lo esperado}_i,\ v_{i+1}\big) \ \ \text{(sorpresa)}
$$

  - Un pico de $q$ al principio es el **gancho**.
  - Un valle de $q$ seguido de una subida es un **puente** que funcionó.
  - Una $\sigma$ alta con $q$ alto es la sorpresa que sostiene.
  - Una $\sigma$ alta con $q$ que cae es la sorpresa que desarma.
  - Una zona de $\sigma$ baja después de varias altas es el **alivio comprensivo**: la norma vuelve para que el desvío se note.

- **Dinámica.** Leer así es también un ejercicio para el lector: entrena la anticipación, que es la misma facultad con la que se compone. Ninguna plataforma de escritura mide la experiencia temporal de la lectura.

#### H. ¿Se puede filmar?

- **Principio.** «No le des al lector un subtítulo. […] La carne del texto es lo que se podría filmar.» (*Narrar, no evaluar*)
- **Problema no planteado.** El autor no ve sus propias evaluaciones («hermoso», «inolvidable», «mística»): para él están cargadas de imagen.
- **Función.** Un botón de lectura: los lectores marcan cada palabra que no se puede filmar. Se superponen las marcas de todos y queda un mapa de calor de evaluaciones. Después, el juego **Filmalo**: un compañero reescribe una evaluación como escena, y el autor elige, descarta o se inspira.
- **Dinámica.** El concepto se aprende marcando, no leyendo una regla.

#### I. El músculo dominante

- **Principio.** «No entrenes un solo músculo. […] La maestría no es la saturación. Es el contrapeso.» (*Alivio comprensivo*)
- **Problema no planteado.** Al aprender un recurso nuevo, se lo usa en todos lados, y uno no se da cuenta.
- **Función.** Con las Huellas, el perfil muestra la distribución de operadores y recursos de los últimos poemas. Si uno solo concentra la mayor parte, el sistema lo señala y propone un contrapeso, por ejemplo una consigna que prohíbe ese recurso por una semana.

$$
\text{dominancia}(u) = \max_{m\in M} \frac{p_m(u)}{\sum_{m'} p_{m'}(u)}
$$

- **Dinámica.** Se puede abrir la propia distribución a la microcomunidad y pedir: «Revisame sin dejarme usar corte de verso».

### 11.4 Ejecución textual y herramientas — «¿Qué hago sobre el texto y con qué recursos?»

#### J. El abanico

- **Principio.** «Una decisión por vez.» y la aplicación *Un poema, tres veces*.
- **Función.** El autor elige un verso y pide un abanico. Cada compañero propone una sola variante con un solo operador. El autor ve todas juntas, alineadas debajo del verso, y elige o no elige nada. No hay votación: decide el autor y escribe por qué.
- **Dinámica.** Se aprende viendo cuántos poemas distintos caben en un mismo verso.

#### K. Cadena a varias manos

- **Principio.** Las aplicaciones *Cadena* y *Constitución de hilos*.
- **Función.** Un poema colectivo con restricción: cada miembro agrega un verso y solo ve el anterior; al final se lee completo. Después cada uno revisa el poema colectivo con un operador. Es la composición vista desde adentro: nadie controla la trayectoria, y hay que leerla.

#### L. Genealogía del verso

- **Principio.** El Ejemplario y *Una constelación de poemas*.
- **Función.** Un verso puede declarar de qué aprendió: «este corte lo aprendí de Pizarnik», «esta imagen viene de un Trébol de Luis». Se forma un grafo de influencias dentro de la comunidad y hacia los maestros.
- **Dinámica.** Da crédito entre pares y muestra que el oficio se transmite.

### 11.5 Microcomunidades

| Forma | Quiénes | Para qué |
|---|---|---|
| **Pareja** | dos alumnos | Encuentro (§9.2), pacto, Trébol diario |
| **Tríada** | autor, lector, observador, con roles que rotan | el observador comenta **la calidad de la devolución**: ¿respetó el tiempo del poema?, ¿narró o evaluó?, ¿usó operador? Así se entrena a mentores |
| **Constelación** | quienes trabajan el mismo problema (el último verso, el gancho, la imagen) | el sistema propone la constelación a partir del mapa de oficio y del espejo del lector (§11.2 F); no se agrupa por nivel sino por problema |
| **Mesa de mentores** | mentores entre sí | supervisión: comparten (con consentimiento) devoluciones que dieron y otros mentores las comentan; intercambian consignas; también presentan poemas propios en la Fuente, anónimos, y los alumnos los leen |
| **Grupo de taller** | el grupo de los jueves, la mentoría en grupo | lo que hoy es el Campus, con El Convivio como espacio entre clases |

La lectura anónima (como en la Mesa del sitio: «Sin nombre») vale para todos: un poema de mentor leído sin nombre por alumnos invierte la jerarquía por un rato, y es una de las experiencias más edificantes para ambos lados.

### 11.6 Conexión con el sitio

Cada parte del sitio tiene una puerta al Convivio y vuelve con algo:

| En el sitio | Puerta | Vuelve al sitio |
|---|---|---|
| cada entrada del blog («Esto se practica en…») | «Practicarlo en El Convivio»: abre la consigna en la Pizarra | los mejores resultados, con permiso, como ejemplo en la entrada |
| *Recursos* y *Tarjetas* | las tarjetas son botones de marca | — |
| la Mesa pública (ejercicio, antes y después, poema terminado) | el ejercicio semanal es la Pizarra | los poemas cerrados con su Huella alimentan el antes y el después |
| la carta (newsletter) | — | «Esta semana en El Convivio»: una Huella, un Trébol, un abanico |
| *Diagnóstico de trayectoria* y *Clínica de obra* | — | la Huella y el espejo del lector se ofrecen como preinforme para el mentor: el alumno llega a la sesión paga con datos |
| el Trébol | el Trébol del día | una antología anual de Tréboles de la comunidad |

### 11.7 Otras ventajas comparativas

#### M. La palabra oculta: sorpresa inevitable

Se oculta una palabra clave del poema y los lectores intentan adivinarla. Después se revela y cada lector responde si, ya vista, le parece necesaria. Cada palabra queda en uno de cuatro cuadrantes:

$$
\big(\ \Pr(\text{acierto}),\ \ \text{necesidad}\ \big) \in [0,1]^2
$$

| | necesaria | no necesaria |
|---|---|---|
| **todos la adivinan** | correcta pero previsible | lugar común |
| **nadie la adivina** | **sorpresa inevitable** (la meta) | arbitraria |

Mide de forma objetiva lo que cualquier mentor dice de palabra: «sorprende y, al mismo tiempo, no podría ser otra».

#### N. Reconstruir el orden: la necesidad de la composición

Los versos (o las estrofas) se mezclan y los lectores intentan reconstruir el orden original, con la aplicación *Ordenar los versos*. Se mide la distancia entre el orden de cada lector, $\pi_r$, y el del autor, $\pi^\ast$:

$$
\tau(\pi_r, \pi^\ast) = \#\{(i,j) : \text{el par } (i,j) \text{ queda en orden inverso}\}
$$

Si los lectores reconstruyen el orden del autor, la trayectoria tiene necesidad. Si coinciden entre sí en **otro** orden, quizá ese orden sea mejor. Si se dispersan, la composición todavía no decide. Lo mismo vale a escala de libro, para la clínica de obra: los compañeros ordenan tus poemas.

#### O. Lectura en voz ajena

Un compañero lee en voz alta el poema sin haberlo visto antes, y queda grabado. Donde tropieza, duda o respira fuera de lugar, el sistema pone una marca anclada al verso. El autor escucha su poema en el cuerpo de otro y descubre el ritmo real del corte y de la puntuación, que en su propia voz no puede oír porque ya sabe cómo suena.

#### P. Repetición del proceso

Cualquier poema puede verse **en cámara lenta**, desde la primera palabra hasta la versión final, como una película del proceso, con pausas donde se puede comentar. Sobre todo, los mentores pueden abrir el proceso de sus propios poemas, y el alumno ve por primera vez cómo se hace un poema, no solo cómo queda. En ningún lado se puede ver el proceso de un poeta paso a paso.

#### Q. Certificado de proceso

La Huella, encadenada y fechada (cada versión con una huella de la anterior), prueba que el poema tuvo un proceso humano:

$$
h_k = H\big(P_k \,\|\, h_{k-1}\big)
$$

En una época en que se sospecha que cualquier texto lo escribió una IA, el autor puede presentar a un concurso, una editorial o una revista el certificado de cómo escribió su poema. Ninguna red social ofrece esto, y le da a la Huella un valor fuera de la comunidad.

#### R. Destilación en Trébol

Cada lector condensa el poema en un Trébol (tres palabras). Si los Tréboles convergen, esas palabras son el núcleo del poema; si divergen, el poema tiene varios centros que compiten. Es el espejo cruzado (§11.1 B) llevado a la forma mínima del Laboratorio.

#### S. Poema respuesta

Se responde a un poema con otro poema, y la conversación queda como un hilo de poemas enlazados. Es la tradición de la respuesta poética, hecha estructura: el diálogo se produce en el mismo lenguaje que se aprende.

#### T. Lectura asignada, no un feed

*Es la forma en que la Fuente (§9.3) entrega poemas por defecto: no son dos piezas distintas.*

No hay desplazamiento infinito ni algoritmo de atención. Cada día cada miembro recibe **un** poema para leer, elegido según su constelación y su balance de reciprocidad. Se lee menos y mejor, y todos los poemas reciben lectores, no solo los populares.

#### U. El inédito protegido

Los poemas no se indexan en buscadores, no se usan para entrenar modelos y no salen del nivel de privacidad que el autor eligió. Así siguen siendo inéditos a los efectos de concursos y editoriales. Para quien escribe, esto es una condición para compartir borradores, y las redes abiertas no la garantizan.

### 11.8 Por dónde empezar

Si hay que elegir tres funciones nuevas para la primera versión, propongo estas, porque son las que nadie más tiene y las que mejor expresan el método:

1. **A. La sala respeta los tres tiempos**: cambia la conducta de todos sin necesidad de reglas escritas.
2. **G. Lectura progresiva**: la más sorprendente; nadie mide hoy el suspenso con lectores.
3. **D. El Trébol del día**: el hábito diario que mantiene viva la comunidad entre encuentro y encuentro.

---

## 12. Microservicios

Un microservicio es una pieza que la aplicación presta por sí sola, sin que nadie haga una actividad: recibe algo, devuelve algo y se puede conectar con las demás piezas, con el sitio y con otras plataformas. Cada uno se describe por su contrato:

$$
s : \text{Entrada} \longrightarrow \text{Salida}
$$

Están en cuatro capas. La marca **(propio)** indica que el servicio no existe en ninguna plataforma social; la marca **(base)** indica infraestructura que todas tienen, pero que acá trabaja sobre el poema.

### 12.1 Capa del poema (el núcleo)

| Servicio | Contrato | Qué resuelve |
|---|---|---|
| **Anclaje** (propio) | $(P_k,\ \alpha) \to$ identificador estable del tramo | que un comentario, una marca o una cita apunte a un verso o una palabra y no se pierda |
| **Transporte de anclas** (propio) | $(P_k,\ P_{k+1},\ \{\alpha\}) \to \{\varphi_k(\alpha)\} \cup \{\bot\}$ | que los comentarios sigan al verso entre versiones y se marquen solos como vivos, respondidos o resueltos |
| **Diff poético** (propio) | $(P_k,\ P_{k+1}) \to \delta_k \in \Omega^{\ast}$ | describe el cambio entre dos versiones con los siete operadores, sin que el autor tenga que explicarlo: «2 sustituciones, 1 corte, 1 supresión» |
| **Huella** (propio) | $\langle P_0,\dots,P_n\rangle \to \langle R_0,\dots,R_{n-1}\rangle$ | la historia del poema con cambios, autores de cada propuesta y razones |
| **Certificado de proceso** (propio) | $\langle P_k \rangle \to (h_n,\ \text{fechas},\ \text{enlace de verificación})$ | prueba verificable por terceros de que el poema tuvo un proceso humano; se adjunta a un concurso o a una editorial |
| **Orquestador de herramientas** (propio) | $(P_k,\ \alpha,\ \text{app}) \to \{c_1,\dots,c_r\}$ | conecta las 55 aplicaciones del Campus con un contrato único: cualquier herramienta recibe el poema y devuelve marcas ancladas |
| **Estado compartible de herramienta** (propio) | $(\text{app},\ \text{estado}) \to \text{enlace}$ | abrir una aplicación en el mismo estado en que la dejó otra persona |

### 12.2 Capa de la obra (lo que pasa con el poema fuera de la sala)

| Servicio | Contrato | Qué resuelve |
|---|---|---|
| **Gestión del manuscrito** (propio) | $\{\mathcal{P}\} \to$ libro (orden, secciones, estado de cada poema) | ordenar los poemas como obra; sirve a la clínica de obra |
| **Convocatorias y envíos** (propio) | $(\text{poema},\ \text{bases}) \to$ cumple o no cumple, con motivos | una base de concursos y revistas con plazos; comprueba extensión, cantidad de versos, condición de inédito; registra qué poema se envió adónde y avisa si el mismo poema está en dos concursos que piden exclusividad |
| **Custodia del inédito** (propio) | $(\text{poema},\ \text{nivel}) \to$ accesos permitidos y registro de quién leyó | que el poema no se indexe, no se use para entrenar IA, no salga del grupo elegido; con revocación y lista de lecturas |
| **Crédito y derechos** (propio) | $\{e \text{ aceptadas}\} \to$ créditos; $(\text{poema},\ \text{destino}) \to$ consentimiento | quién aportó qué a un poema; permisos firmados para publicar en la Mesa, la carta o una antología |
| **Maquetación y exportación** (base) | $(\mathcal{P},\ \text{formato}) \to$ PDF, plaqueta, manuscrito para concurso, ePub, lámina para Instagram | salir de la sala con un documento presentable, en el formato que piden las bases |
| **Traducción paralela** (propio) | $(P_k,\ \text{idioma}) \to P_k'$ alineado verso a verso | el sitio ya es bilingüe: un poema y su traducción con anclas compartidas, para comentar entre hispanohablantes y angloparlantes |
| **Voz** (propio) | $(\text{audio},\ P_k) \to$ audio alineado verso a verso | grabar el poema, que cada verso tenga su tramo de audio y que se pueda comentar el audio en un verso preciso |

### 12.3 Capa de las personas

| Servicio | Contrato | Qué resuelve |
|---|---|---|
| **Emparejamiento** (propio) | $(u,\ \text{perfil},\ \text{disponibilidad}) \to$ compañeros sugeridos | conecta personas que se complementan: lo que una ve en otros y la otra todavía no usa; también mentor y alumno, o mentores entre sí, por problema y no por nivel |
| **Perfil de oficio** (propio) | Huellas de $u \to$ distribución de operadores y recursos, tiempos de trabajo | un retrato del proceso creativo de la persona, para ella y para su mentor |
| **Panel del mentor** (propio) | grupo $\to$ quién no escribe hace días, qué poemas esperan devolución, qué problema se repite en el grupo | el mentor ve el estado del grupo sin leer todo; prepara la clase con datos |
| **Preinforme de trayectoria** (propio) | $\{\mathcal{P}\}$ de un alumno $\to$ informe | el borrador del *Diagnóstico de trayectoria*: el mentor llega a la sesión con el proceso ya resumido |
| **Agenda** (base) | $(u_1,\ u_2,\ \text{zonas horarias}) \to$ cita, sala de video, recordatorios | encuentros, mentorías, lecturas y talleres sin salir de la aplicación |
| **Avisos** (base, sobre el poema) | evento $\to$ notificación por la aplicación, correo o Telegram, con resumen diario y horario de silencio | lo de Slack, pero «Luis comentó el verso 3», no «hay 14 mensajes nuevos» |
| **Clima de la conversación** (propio) | borrador de comentario $\to$ sugerencia de reformulación | antes de enviar, detecta un comentario que evalúa sin mostrar («esto es malo») y propone decirlo como lectura («acá no veo la escena»); cuida que la comunidad sea edificante |
| **Identidad y membresías** (base) | sesión del sitio $\to$ rol y nivel (grupo, mentoría, membresía) | cada nivel abre lo que corresponde; El Convivio tiene su propio ingreso, separado del enlace del Campus (decisión 29) |
| **Pagos y reservas** (base) | (servicio, mentor) $\to$ reserva pagada | «Contratar mentoría», «Invitar a leer», «Invitar a dar un taller»; con comisión, si más adelante se suman otros mentores |

### 12.4 Capa del conocimiento

| Servicio | Contrato | Qué resuelve |
|---|---|---|
| **Búsqueda estructural** (propio) | consulta por recurso, operador, tiempo, autor $\to$ versos y poemas | buscar por estructura y no solo por palabra: «todos los cortes de verso que aceptó Ana», «poemas del grupo que abren con una pregunta», «todas las sustituciones de adjetivo por sustantivo» |
| **Ejemplario** (propio) | $(\text{recurso}\ m) \to$ ejemplos de poetas y de la comunidad, anclados | cada recurso del método con ejemplos reales, que crecen solos a medida que se marcan en la sala |
| **Memoria del grupo** (propio) | grupo $\to$ lo decidido, las consignas, las mejores Huellas | lo que en Slack se pierde en el desplazamiento; queda como biblioteca del grupo |
| **Asistente como herramienta** (propio) | $(P_k,\ \alpha) \to$ marcas e hipótesis firmadas como «herramienta» | IA que señala, pero no reescribe ni habla en nombre de nadie |

### 12.5 Capa de integración

| Servicio | Contrato | Qué resuelve |
|---|---|---|
| **Inserción en el sitio** | componente $\to$ `/sala` y piezas sueltas (un poema con su Huella, un antes y después) insertables en cualquier página del sitio | que la sala viva dentro de laboratoriodelpoeta.com y que el sitio muestre lo que pasa en ella |
| **Puentes** | eventos $\leftrightarrow$ Notion (Escritorio), Telegram, Zoom, Google Calendar, la carta | no duplicar lo que ya funciona; la sala alimenta el Escritorio y la carta |
| **API pública** | contrato de §12.1 abierto a terceros | que otros talleres o escuelas usen el anclaje, el diff poético y el certificado de proceso; posible fuente de ingresos |

### 12.6 Los que más diferencian

De todos, los cinco que no existen en ningún otro lado y que resuelven problemas reales de quien escribe:

1. **Diff poético**: el cambio entre versiones, descrito con los siete operadores.
2. **Certificado de proceso**: la prueba de autoría humana.
3. **Convocatorias y envíos**: bases, plazos, cumplimiento y control de exclusividad.
4. **Custodia del inédito**: compartir sin dejar de ser inédito.
5. **Búsqueda estructural**: buscar por recurso y operador, no por palabra.

---

## 13. Microsalas de investigación y experimentación

> **Nota.** La sección 15 reorganiza esta: las microsalas de investigación y de experimentación pasan a ser proyectos (líneas y pruebas) de esas dos áreas, y la mastermind queda en producción. Lo que sigue vale como descripción del ciclo de vida, la coordinación y los servicios de cualquier proyecto.

El Campus ya anuncia dos cosas que hoy no tienen espacio propio: **Investigación** («procesos creativos, lenguaje poético, estilos, experimentación; hay líneas abiertas y proyectos puntuales») y **la Mesa como mastermind** («recibir revisión de colegas, revisar el texto de otro, visitar la clase de un compañero»). Las microsalas son ese espacio.

### 13.1 Qué es una microsala

Una microsala es una sala pequeña, con una pregunta, un tiempo y un resultado. Se define por una tupla:

$$
\mathcal{M} = \big(\ Q,\ H,\ \Pi,\ U,\ \kappa,\ [t_0, t_1],\ C,\ \Sigma\ \big)
$$

| Componente | Qué es | Ejemplo |
|---|---|---|
| $Q$ | la pregunta de investigación | ¿El corte de verso cambia cuánto quiere seguir leyendo el lector? |
| $H$ | la hipótesis, si la hay | Un corte después del verbo aumenta el deseo de seguir. |
| $\Pi$ | el protocolo: la restricción o la variable que se prueba | mismo poema, dos versiones que difieren solo en un operador $/$ |
| $U$ | los miembros, con su rol | coordinador, investigadores, lectores |
| $\kappa$ | el modelo de coordinación | ver §13.3 |
| $[t_0,t_1]$ | la duración | seis semanas |
| $C$ | el corpus: poemas propios, poemas de referencia, Huellas | 20 poemas del grupo y 10 del Ejemplario |
| $\Sigma$ | el entregable | un informe, una entrada del blog, una antología, una herramienta nueva |

La diferencia con una sala común es que **una microsala termina y produce algo**.

### 13.2 Tres tipos

| Tipo | Para qué | Duración | Entregable |
|---|---|---|---|
| **Línea de investigación** | una pregunta abierta sobre el proceso creativo o el lenguaje poético; se suma gente a lo largo del tiempo | abierta, con cortes trimestrales | informes parciales, entradas del blog, un concepto nuevo del método |
| **Proyecto de experimentación** | probar una forma, una restricción o una herramienta (el Trébol nació así) | 4 a 8 semanas | poemas producidos bajo el protocolo, manifiesto o reglas de la forma, antología |
| **Mastermind** | un grupo cerrado de pares que se sostienen en un proyecto de obra (un libro, una serie) | un ciclo de 10 a 12 semanas | el avance de la obra de cada uno, con su Huella |

### 13.3 Modelos de coordinación

$$
\kappa \in \{\ \textsf{dirigida},\ \textsf{delegada},\ \textsf{rotativa},\ \textsf{por convocatoria}\ \}
$$

| Modelo | Quién coordina | Cuándo conviene |
|---|---|---|
| **Dirigida** | vos | las líneas de investigación del Laboratorio y los programas pagos |
| **Delegada** | un mentor o un alumno avanzado, con tu aval | cuando la línea ya tiene protocolo y vos supervisás desde la Mesa de mentores |
| **Rotativa** | cada miembro coordina un ciclo | las masterminds entre pares: todos aprenden a coordinar |
| **Por convocatoria** | quien propone la microsala, si cumple un criterio | proyectos que nacen de la comunidad |

En el modelo por convocatoria, cualquiera puede proponer una microsala, y la aplicación la abre cuando se cumplen las condiciones:

$$
\text{abrir}(\mathcal{M}) \iff Q \neq \varnothing \ \wedge\ \Pi \neq \varnothing \ \wedge\ |U| \geq n_{\min} \ \wedge\ \text{aval}(\mathcal{M})
$$

Es decir: una pregunta, un protocolo, un mínimo de interesados (por ejemplo, cuatro) y el aval tuyo o de un mentor. Así la comunidad propone, pero la calidad la cuida el Laboratorio.

### 13.4 Ciclo de vida

$$
\textsf{propuesta} \to \textsf{convocatoria} \to \textsf{apertura} \to \textsf{ciclos} \to \textsf{síntesis} \to \textsf{publicación} \to \textsf{archivo}
$$

- **Propuesta:** pregunta, protocolo, duración, cupo y entregable.
- **Convocatoria:** se publica en la sala general, en el sitio y en la carta; la gente se anota.
- **Ciclos:** semanas de trabajo con un ritmo fijo (por ejemplo, un poema por semana bajo el protocolo y una reunión quincenal).
- **Síntesis:** el coordinador reúne lo encontrado.
- **Publicación:** el resultado sale al sitio (blog, Mesa, Recursos) con el crédito de cada participante.
- **Archivo:** la microsala queda como consulta, con su corpus y su Huella, para quien abra una línea parecida después.

### 13.5 Lo que la aplicación presta a una microsala

Siguiendo la lógica de los microservicios (§12), las microsalas usan servicios propios:

| Servicio | Contrato | Qué resuelve |
|---|---|---|
| **Protocolo** | $\Pi \to$ restricción verificable sobre cada poema | la aplicación comprueba sola que cada poema cumple la condición del experimento (tres palabras, sin adjetivos, un solo corte) |
| **Condiciones comparadas** | $(P^{a},\ P^{b})$ que difieren en un operador $\to$ diferencia en las respuestas de lectores | el experimento literal: misma pieza, un solo cambio, lectores que no saben cuál leen. Es un laboratorio en sentido estricto |
| **Cuaderno de laboratorio** | entradas fechadas de hipótesis, observación, resultado | la bitácora de la investigación, encadenada como la Huella (con fecha verificable de cada hallazgo) |
| **Corpus compartido** | $C \to$ búsqueda estructural sobre el corpus | consultar por recurso y operador solo dentro de los poemas del proyecto |
| **Crédito de hallazgos** | aportes $\to$ autoría | quién propuso la hipótesis, quién encontró el ejemplo, quién formuló el concepto |
| **Síntesis y publicación** | microsala cerrada $\to$ informe, entrada del blog, antología en PDF | el paso al sitio, con consentimiento y créditos |
| **Agenda del programa** | ciclos $\to$ calendario, recordatorios, sala de video | el ritmo de la mastermind sin coordinarlo a mano |

### 13.6 Mastermind como programa

Una mastermind es una microsala de tipo programa, con estructura fija:

- de 4 a 8 personas, por invitación o por solicitud con criterio (por ejemplo, tener un proyecto de obra en marcha);
- cada miembro declara su proyecto y su meta del ciclo (el pacto, §11.2 E);
- un ciclo de 10 a 12 semanas con reuniones fijas;
- en cada reunión, uno o dos miembros presentan su avance y el grupo devuelve;
- al final, cada uno cierra con su Huella y el grupo produce, si quiere, una muestra conjunta.

Puede ser un producto pago con cupo, coordinado por vos o por un mentor avalado, al lado del grupo de poesía, la mentoría en grupo y la mentoría individual.

### 13.7 Conexión con el sitio

- La página de **Investigación** del Campus lista las microsalas abiertas, las que están en convocatoria y las archivadas.
- Los hallazgos alimentan el blog con la misma forma que ya usás («Fuente: cuaderno…»): ahora puede decir «Fuente: microsala…».
- Una forma nueva, como pasó con el Trébol, puede nacer en una microsala, con su manifiesto, sus reglas y su primer caso.

---

## 14. Oferta por niveles de interés

### 14.1 La escalera

No todos llegan con el mismo interés. El Convivio ofrece un escalón para cada nivel, y cada escalón muestra el siguiente sin empujar:

$$
N_0 \to N_1 \to N_2 \to N_3 \to N_4
$$

| Nivel | Quién es | Qué recibe | Costo |
|---|---|---|---|
| $N_0$ **Visitante** | llegó por el podcast, Instagram o el blog | la wiki pública, el Trébol del día en modo lectura, las lecturas abiertas como público | gratis |
| $N_1$ **Curioso** | quiere probar sin comprometerse | entrada a un **En vivo** temático, una **revisión a pedido** breve, inscripción como lector en un ciclo de lecturas | pago por evento, bajo |
| $N_2$ **Practicante** | escribe con regularidad | El Convivio completo: Hoja, Fuente, Encuentros, herramientas del Campus | membresía (hoy USD 15) |
| $N_3$ **Comprometido** | quiere método y acompañamiento | grupo de poesía, mentoría en grupo, microsalas, mastermind | los productos actuales (USD 30, USD 60, cupos) |
| $N_4$ **Autor con obra** | tiene un libro en marcha | clínica de obra, manuscrito, convocatorias, editoriales, vitrina de manuscritos | mentoría individual y servicios de obra |

Cada escalón se puede usar sin subir al siguiente. El que solo quiere ver un En vivo por mes tiene su lugar; el que quiere publicar un libro también.

### 14.2 En vivo con entrada

Una charla tuya sobre un tema concreto, con entrada paga y barata.

- **Antes:** se anuncia el tema (por ejemplo, «El último verso no explica»). Quien compra la entrada puede enviar un poema relacionado.
- **Durante:** hablás del tema y revisás en vivo una selección de los poemas enviados. Las marcas que hacés quedan ancladas en el poema, como en cualquier Hoja.
- **Después:** quien tiene entrada conserva la grabación, los poemas revisados con su Huella y la lámina del antes y después (con consentimiento).
- **Lo que ningún webinar ofrece:** el poema del asistente vuelve revisado y versionado; no se queda en lo que se dijo en el video.

### 14.3 Revisión a pedido

Un botón en tu perfil: «Pedir una revisión». Tres formatos:

| Formato | Qué incluye | Plazo |
|---|---|---|
| **Lectura breve** | marcas ancladas y una pregunta clave | 48 h |
| **Revisión completa** | marcas, enmiendas con operador, hipótesis sobre el poema | 5 días |
| **Sesión en vivo** | 30 minutos sobre el poema, con la Huella de la sesión | con agenda |

La aplicación lleva la cola, los plazos, el pago y el aviso de entrega. La revisión llega **dentro del poema**, no como un correo con comentarios, y el alumno puede responder versionando. Más adelante pueden ofrecer el mismo servicio otros mentores avalados.

### 14.4 Ciclos de lectura

Un botón para anotarse en los conciertos de lectura, con dos inscripciones distintas:

- **como lector**: con cupo, eligiendo los poemas que va a leer;
- **como público**: con entrada gratis o paga.

La aplicación arma el programa (orden de lectores, tiempos), la sala de video o el lugar, y los recordatorios. Al cerrar el ciclo, queda una antología en PDF con los poemas leídos y, si se graba, el audio alineado verso a verso.

### 14.5 Wiki del Laboratorio

Una wiki con tres tipos de entrada:

| Tipo | Ejemplo | De dónde sale |
|---|---|---|
| **Concepto** | alivio comprensivo, gancho, idea fuerza, operadores | el método: Recursos, Tarjetas, blog |
| **Pregunta** | ¿Cuándo un adjetivo sí funciona? | las preguntas que se repiten en el Convivio y en los En vivo |
| **Hallazgo** | Un corte después del verbo sostiene el deseo de seguir | la síntesis de una microsala (§13) |

Lo que la distingue de una wiki común:

- **cada entrada tiene ejemplos anclados** en poemas reales del Ejemplario y de la comunidad, que se suman solos cuando alguien marca ese recurso en el Convivio;
- **se enlaza desde las intervenciones**: un comentario de tipo *marca* lleva a la entrada del concepto;
- **se edita con control**: los miembros proponen cambios y un mentor los aprueba; cada entrada muestra quién la escribió y de qué microsala salió.

La parte de conceptos es pública ($N_0$) y sirve para atraer lectores al sitio; los hallazgos completos quedan para los miembros.

### 14.6 Editoriales: qué es relevante y qué ya existe

Las listas de editoriales ya están en internet. Una lista más no aporta nada. Lo que no existe, y sí sería valioso, es esto:

1. **Ficha pensada para quien escribe poesía.** No solo nombre y página web, sino lo que importa al enviar: si tiene colección de poesía, si recibe manuscritos y por qué vía (convocatoria, envío abierto, solo por recomendación), si es edición tradicional o **coedición pagada por el autor** (con aviso claro), plazos y país.
2. **Experiencia de la comunidad.** Cuánto tardó de verdad en responder, cómo fue el trato, si cumplió. Esa información no está en ningún lado, y la comunidad la produce sola si cada envío queda registrado (el servicio de convocatorias y envíos, §12.2).
3. **Afinidad.** A partir del catálogo de cada editorial y del manuscrito del autor, la aplicación sugiere las editoriales cuya línea se parece al libro. Se evita mandar un libro a quien nunca publicaría algo así.
4. **Preparación del envío.** Carta de presentación, muestra de poemas y propuesta del libro, revisadas por un mentor antes de mandarlas. Es una extensión natural de la clínica de obra.
5. **Editor invitado.** Editores que aceptan participar dan un En vivo sobre qué buscan y cómo leen un manuscrito, y pueden recorrer una **vitrina de manuscritos**: libros terminados que sus autores eligieron mostrar, con su Huella como garantía de proceso.

Conviene empezar chico: unas pocas editoriales con ficha bien hecha y alguna relación personal, antes que un directorio grande sin cuidar.

### 14.7 Prestaciones para alumnos y para mentores

| Para alumnos | Para mentores |
|---|---|
| Hoja, versiones y Huella | panel del grupo: quién no escribe, qué espera devolución, qué problema se repite |
| Fuente, Encuentros, Trébol del día | cola de revisiones a pedido, con plazos y cobro |
| herramientas del Campus dentro de la conversación | plantillas de devolución y guiones de mentor reutilizables |
| perfil de oficio y espejo del lector | preinforme de trayectoria de cada alumno |
| En vivo, revisión a pedido, ciclos de lectura | perfil profesional con «Contratar mentoría», «Invitar a leer», «Invitar a dar un taller» |
| wiki con ejemplos | publicación en la wiki y en el blog con crédito |
| convocatorias, editoriales, preparación del envío | coordinación de microsalas y masterminds |
| certificado de proceso | Mesa de mentores: supervisión entre pares, intercambio de consignas |
| custodia del inédito | ingresos: En vivo, revisiones, programas; con comisión si se suman otros mentores |

---

## 15. Las cinco áreas: producción, experimentación, investigación, docencia y difusión

Todo lo descrito hasta acá se ordena en cinco áreas, como las funciones de una institución de conocimiento. Las tres primeras son las que propusiste; la docencia ya estaba en todo el modelo; la quinta, **difusión**, completa el ciclo: es lo que sale del Laboratorio hacia afuera.

$$
\text{El Convivio} = \mathsf{P} \,\sqcup\, \mathsf{E} \,\sqcup\, \mathsf{I} \,\sqcup\, \mathsf{D} \,\sqcup\, \mathsf{X}
$$

| Área | Pregunta | Unidad | Qué contiene (de las secciones anteriores) |
|---|---|---|---|
| $\mathsf{P}$ **Producción** | ¿qué estoy escribiendo? | el poema y la obra | Hoja, versiones y Huella, Encuentros, Fuente, Trébol del día, manuscrito, mastermind |
| $\mathsf{E}$ **Experimentación** | ¿qué pasa si hago esto? | la prueba | pruebas con protocolo, ejemplos de antes y después, condiciones comparadas |
| $\mathsf{I}$ **Investigación** | ¿qué es esto y cómo funciona? | la línea | líneas teóricas, hallazgos, wiki |
| $\mathsf{D}$ **Docencia** | ¿cómo se aprende y cómo se enseña? | el grupo y la mentoría | grupos y talleres, mentorías, En vivo, revisión a pedido, Pizarra y consignas, panel del mentor, guiones de mentor, tríadas, Mesa de mentores |
| $\mathsf{X}$ **Difusión** | ¿qué sale al mundo? | la publicación | ciclos de lectura, Mesa pública, blog, antologías, convocatorias, editoriales, vitrina de manuscritos, certificado de proceso |

Lo que atraviesa las cinco áreas (la Biblioteca común, las consultas a IA, la búsqueda, los avisos, la agenda) es transversal: sirve a todas.

Las áreas se alimentan en ciclo:

$$
\mathsf{I} \to \mathsf{E} \to \mathsf{P} \to \mathsf{X},
\qquad
\mathsf{I} \to \mathsf{D} \to \mathsf{P},
\qquad
\mathsf{P} \to \mathsf{E} \to \mathsf{I}
$$

La teoría se prueba en la práctica, la práctica se vuelve obra, la obra sale al mundo; la teoría se enseña y lo enseñado se escribe; y lo que aparece al escribir abre nuevas pruebas y nuevas preguntas.

Cada persona puede estar en varias áreas a la vez. En experimentación e investigación rige el límite de tres proyectos (§15.3).

### 15.1 Nombres dentro de experimentación e investigación

| Pieza | Nombre | Por qué |
|---|---|---|
| unidad de experimentación | **prueba** | algo que se ensaya sobre poemas y se muestra |
| unidad de investigación | **línea** | el Campus ya habla de «líneas abiertas» |
| la bitácora de cada una | **cuaderno** | es tu palabra: el blog ya cita «Fuente: cuaderno…» |
| el repositorio común | **Biblioteca** | documentos y consultas a IA, por categoría |

Para el usuario, las pruebas y las líneas son **proyectos**; la aplicación distingue a qué área pertenece cada uno. La mastermind (§13.6) pertenece a producción.

### 15.2 Las dos alas

$$
\mathcal{O} = \mathcal{E} \,\sqcup\, \mathcal{I},
\qquad
\mathcal{E} = \{\text{pruebas}\}, \quad \mathcal{I} = \{\text{líneas}\}
$$

| | Experimentación (pruebas) | Investigación (líneas) |
|---|---|---|
| Pregunta | ¿qué pasa si hago esto en un poema? | ¿qué es esto y cómo funciona? |
| Material | poemas, versiones, antes y después | conceptos, fuentes, poemas de referencia |
| Entrada del cuaderno | consigna o protocolo, ejemplo antes y después, prompt usado, observación | pregunta, tesis, fuentes, ejemplos a favor y en contra, prompt usado |
| Resultado | ejemplos mostrables, una técnica probada | un concepto, una entrada de la wiki, una entrada del blog |
| Ejemplo | «Suprimir todos los adjetivos del primer verso: 12 poemas, antes y después» | «El alivio comprensivo: ¿cuánta norma necesita un desvío para notarse?» |

Las dos alas se alimentan entre sí, como en cualquier laboratorio:

$$
\text{línea} \xrightarrow{\ \text{propone}\ } \text{hipótesis} \xrightarrow{\ \text{se prueba en}\ } \text{prueba} \xrightarrow{\ \text{devuelve}\ } \text{ejemplos} \xrightarrow{\ \text{confirman o corrigen}\ } \text{línea}
$$

Cada entrada del cuaderno puede enlazar con un proyecto del otro ala. Así se ve qué teoría tiene ejemplos y qué práctica tiene explicación.

### 15.3 Participación

- Cualquier miembro se anota en los proyectos que quiera, **hasta tres a la vez**:

$$
|\,\text{proy}(u)\,| \leq 3 \qquad \text{para todo miembro } u
$$

- El límite cuida la profundidad: es mejor sostener tres proyectos que anotarse en diez y no aportar en ninguno.
- Se puede salir de un proyecto y entrar a otro en cualquier momento; lo aportado queda en el cuaderno con su autor.
- Cada proyecto tiene un responsable (vos, un mentor o un miembro avalado, según §13.3).

### 15.4 El cuaderno

Cada proyecto tiene un cuaderno: la bitácora fechada de todo lo que se hizo. Una entrada es

$$
x = (\text{autor},\ \text{fecha},\ \text{tipo},\ \text{contenido},\ \text{prompt}^{?},\ \text{enlaces})
$$

- **Tipo**: en experimentación, *protocolo*, *ejemplo*, *observación*; en investigación, *pregunta*, *tesis*, *fuente*, *contraejemplo*.
- **Prompt**: si la entrada usó una IA (ChatGPT, Claude u otra), se sube el prompt y la respuesta (ver §15.6).
- **Enlaces**: a poemas del Convivio, a entradas de la wiki, a proyectos del otro ala.

El cuaderno de cada proyecto se puede leer completo, filtrar por tipo y exportar. Los cuadernos de todos los proyectos juntos forman **la bitácora de experimentación e investigación**: todas las experimentaciones y todas las teorías, en un solo lugar.

### 15.5 La Biblioteca común

Un lugar donde cada miembro deja documentos compartidos y los encuentra ordenados.

**Qué se guarda:** apuntes, resúmenes de clases, esquemas, láminas, lecturas, fichas de autores, consignas, plantillas, consultas a IA.

**Cómo se ordena:** cada documento lleva categorías de tres ejes, así se puede llegar a él por cualquier camino:

| Eje | Valores |
|---|---|
| **Dimensión** (Poética de la Excelencia) | perspectiva y mentalidad · valores y hábitos · técnicas y capacidades · ejecución textual y herramientas |
| **Tiempo** del método | improvisar · componer · revisar |
| **Recurso** | imagen, corte, gancho, idea fuerza, operadores… (el mismo repertorio de la wiki) |

Además, cada documento puede pertenecer a un proyecto, a un área o a una sala. Un mentor puede marcar un documento como **recomendado**, y así sube en la búsqueda.

### 15.6 Consultas a IA compartidas

Una consulta a IA es un objeto de la Biblioteca con forma propia:

$$
q = (\text{autor},\ \text{modelo},\ \text{prompt},\ \text{respuesta},\ \text{categorías},\ \text{lectura crítica},\ \text{¿sirvió?})
$$

- **Prompt y respuesta** quedan juntos, con el modelo usado y la fecha.
- **Lectura crítica**: quien sube la consulta escribe una línea sobre qué está bien, qué está mal o qué falta en la respuesta. Sin esa línea no se publica. Así la Biblioteca no se llena de texto de IA sin revisar, y cada consulta enseña también a leer críticamente a la IA.
- **¿Sirvió?**: los demás indican si el prompt les funcionó al usarlo con su propio poema.
- **Reutilizar**: un botón copia el prompt para usarlo en ChatGPT o Claude. Con el tiempo se forma una biblioteca de prompts del método, ordenada por categoría y probada por la comunidad. Es la ampliación natural de «La instrucción para tu ChatGPT» que ya está en el Campus.
- **Separación clara**: el texto generado por IA queda siempre marcado como tal, y nunca entra en la Huella de un poema como si fuera del autor. El certificado de proceso (§12.1) se mantiene confiable.

### 15.7 Conexión con el resto

- Los hallazgos de las pruebas alimentan el **Ejemplario**; las conclusiones de las líneas, la **wiki**.
- Lo mejor de cada cuaderno sale al **blog** («Fuente: Investigación, línea…»).
- Las pruebas que funcionan pueden volverse **aplicaciones nuevas** del Campus, o una **forma nueva**, como el Trébol.
- La Biblioteca y la bitácora se pueden buscar con la **búsqueda estructural** (§12.4).

---

## 16. Desbloqueo por oficio

### 16.1 Principio

No todos tienen que ver todo desde el primer día. La aplicación se va abriendo a medida que la persona practica, como el método: primero se aprende a leer, después a señalar, después a proponer, después a acompañar a otro. El desbloqueo **no se compra y no es un ranking**: ordena la experiencia y hace que la interfaz sea simple al principio.

Formalmente, cada persona $u$ tiene un estado $\sigma(u)$ en un orden de etapas, y cada etapa habilita un conjunto de funciones:

$$
\sigma \preceq \sigma' \;\Longrightarrow\; F(\sigma) \subseteq F(\sigma')
$$

Lo que ya se abrió no se vuelve a cerrar. El paso de una etapa a la siguiente depende de lo que la persona hizo (su historial), nunca de cuántas reacciones recibió:

$$
\sigma(u) \to \sigma'(u) \iff \text{cond}_{\sigma'}\big(\text{historial}(u)\big) \ \vee\ \text{aval de un mentor}
$$

El aval permite que vos o un mentor abran una etapa a mano, por ejemplo a alguien que llega con experiencia.

### 16.2 Tres reglas

1. **Se desbloquean responsabilidades, no contenidos.** Leer, escribir y recibir lecturas está abierto siempre. Lo que se abre con la práctica es lo que tiene efecto sobre otros: proponer cambios, acompañar, coordinar.
2. **Lo pagado nunca se bloquea.** Quien paga un producto (En vivo, mentoría, revisión) lo recibe completo, esté en la etapa que esté.
3. **El progreso es privado.** Lo ven la persona y su mentor. No hay tabla de posiciones ni insignias públicas que comparen.

### 16.3 Las etapas

Cada etapa agrega un tipo de interacción más rica que la anterior. La riqueza crece en este orden: percibir, valorar, comprender, transformar, aportar conocimiento, acompañar.

$$
\textsf{leer} \prec \textsf{señalar} \prec \textsf{explicar} \prec \textsf{proponer} \prec \textsf{compartir} \prec \textsf{acompañar}
$$

| Etapa | Nombre | Qué hace | Qué se abre | Cómo se llega |
|---|---|---|---|---|
| 1 | **Leer** | recibe el poema; todavía no lo juzga | leer en la sala y en la Fuente, subir poemas propios, Trébol del día, lectura progresiva como lector | al entrar |
| 2 | **Señalar** | valora sin fundamentar: dice qué funciona, qué no, qué le interesa | los tres botones (*Funciona, No funciona, Interesante*), ¿se puede filmar?, palabra oculta | haber leído $n_1$ poemas ajenos |
| 3 | **Explicar** | identifica el mecanismo: el porqué de lo que señaló | marca de recurso, hipótesis, pregunta, espejo cruzado, mapa de tensiones | haber dejado $n_2$ señalamientos |
| 4 | **Proponer** | transforma: reescritura, corrección, propuesta | enmiendas con operador (uno por vez, §16.4), abanico | que $n_3$ explicaciones propias hayan sido útiles para el autor (citadas en su Huella o marcadas por él) |
| 5 | **Compartir** | aporta conocimiento a la comunidad | Biblioteca, consultas a IA y prompts, Ejemplario, wiki, cuadernos de experimentación e investigación | que $n_4$ enmiendas propias hayan sido aceptadas |
| 6 | **Acompañar** | dialoga con otro en su proceso | Encuentros uno a uno, revisión recíproca de pares, tríadas, tomar poemas de la Fuente, guion de mentor, crear convites de acompañamiento (§17) | haber compartido material que otros usaron, o aval de un mentor |

Más arriba de la escalera quedan dos roles que no se alcanzan por actividad sino por aval:

| Rol | Qué se abre | Quién lo otorga |
|---|---|---|
| **Coordinador** | coordinar proyectos, tríadas, una mastermind rotativa | un mentor |
| **Mentor** | revisión a pedido como mentor, Mesa de mentores, panel de grupo | vos |

Los números $n_1,\dots,n_4$ se ajustan con el uso. Conviene que las tres primeras etapas se alcancen en pocos días, para que nadie sienta una espera.

La distinción entre **señalar** y **explicar** es la que más enseña: separa la reacción («esto no funciona») del juicio fundado («no funciona porque es una evaluación y no se puede filmar»). Quien aprende a pasar de una a otra aprende a revisar su propio poema.

### 16.4 Los operadores, uno por vez

Dentro de la etapa de proponer, los siete operadores se abren de a uno, siguiendo el principio del método («una por vez»):

$$
- \;\prec\; + \;\prec\; \mapsto \;\prec\; \leftrightarrow \;\prec\; / \;\prec\; \frown \;\prec\; \neg
$$

Cada operador se abre cuando el anterior se usó con éxito (una enmienda aceptada, propia o en un poema ajeno). Quien aprende el método ve, en la propia herramienta, que cada movimiento tiene su momento. El orden de la tabla es una propuesta: vos sabés mejor en qué orden conviene enseñarlos.

### 16.5 Reconocimientos

No hay puntos ni medallas automáticas. Hay **sellos**, y los otorga una persona (vos o un mentor) por algo concreto y visible en la Huella:

- *Primer poema cerrado*: un poema llevado de la versión 1 a la final, con Huella.
- *Enmienda que quedó*: una propuesta propia que otro autor aceptó.
- *Lectura que abrió*: una intervención que el autor citó en su línea de la Huella.
- *Hallazgo*: una entrada de cuaderno que pasó a la wiki o al blog.
- *Primer Encuentro acompañado*: haber hecho de mentor de un par con el guion completo.

El sello queda en el perfil enlazado a lo que lo motivó. Así un reconocimiento muestra oficio y no popularidad, y enseña a los demás qué tipo de trabajo se valora.

### 16.6 La primera vez

Para que sea fácil, la primera experiencia es mínima:

1. Entrar con la misma cuenta del sitio.
2. Ver un solo lugar: la sala del grupo, con un poema fijo arriba.
3. Tres botones y un campo de texto.
4. Una sugerencia: «Dejá tu primer poema» o «Leé el poema de hoy».
5. Todo lo demás aparece cuando hace falta: el botón de enmienda aparece al llegar a la etapa 4, el Encuentro aparece cuando hay un compañero disponible, la Fuente aparece cuando hay poemas para tomar.

Cada vez que se abre algo, un aviso breve explica qué es y para qué sirve, con un ejemplo, y se puede descartar.

---

## 17. Convites

### 17.1 Qué es

Un convite es una invitación abierta: «busco a alguien para…». Como cuando alguien publica que busca con quién compartir un alquiler, un viaje o una mesa. Quien lo ve dice **«Me sumo»**, y cuando se completa el cupo el convite se cumple y la aplicación organiza el encuentro.

$$
c = \big(\ \text{autor},\ \text{propósito},\ \text{descripción},\ \text{perfil buscado},\ n,\ \text{modalidad},\ \text{frecuencia},\ S,\ \text{plazo}\ \big)
$$

| Campo | Qué es | Ejemplo |
|---|---|---|
| propósito | el tipo de convite (§17.2) | revisión recíproca |
| descripción | qué busca, en dos o tres líneas | «Tengo una serie sobre la casa de mi abuela y quiero alguien que trabaje la memoria» |
| perfil buscado | opcional | alguien que esté en etapa de proponer, que escriba en prosa poética |
| $n$ | cuántas personas busca | 1, 2, 3… |
| modalidad | en vivo por video · por escrito, sin horario · presencial | en vivo |
| frecuencia | una sola vez · semanal · por un ciclo | una sola vez |
| $S$ | los horarios posibles que propone el autor | jueves 19 h, sábado 11 h, domingo 18 h |
| plazo | hasta cuándo está abierto | una semana |

### 17.2 Cómo se cumple

Cada persona que se suma marca en cuáles de los horarios $S$ puede, $S_u \subseteq S$. El convite se cumple cuando hay cupo completo y al menos un horario que sirve a todos:

$$
\text{cumplido}(c) \iff |U_c| = n \ \wedge\ \bigcap_{u \in U_c \cup \{\text{autor}\}} S_u \neq \varnothing
$$

Si no hay un horario común, la aplicación elige el que sirve a más personas y se lo propone al autor. Al cumplirse:

- se crea el espacio que corresponde (un Encuentro, una microsala, un hilo);
- se agenda la cita con recordatorios y enlace de video, o la dirección si es presencial;
- todos reciben el aviso: «Tu convite se cumplió: jueves a las 19 h con Luis y Marta».

Si el plazo vence sin cupo completo, el autor elige entre seguir con los que se sumaron, extender el plazo o cerrarlo.

### 17.3 Tipos de convite

La aplicación ofrece plantillas, para que proponer sea un toque y no un formulario largo. Las opciones que ve cada uno dependen de su etapa (§16.3).

| Propósito | Para qué | Desde la etapa |
|---|---|---|
| **Leer juntos** | leer en voz alta poemas propios o ajenos | leer |
| **Escribir en compañía** | escribir cada uno lo suyo, en silencio, con cámara, durante un tiempo fijo | leer |
| **Ir juntos** | una lectura presencial, una feria del libro, una presentación | leer |
| **Lectura cruzada** | intercambiar poemas y señalar | señalar |
| **Explicarnos un poema** | dos o tres personas analizan juntas un poema del Ejemplario | explicar |
| **Revisión recíproca** | Encuentro de a dos con el guion de §9.2 | proponer |
| **Estudiar un tema** | leer juntos un texto teórico o un capítulo | compartir |
| **Abrir una prueba o una línea** | buscar compañeros para un proyecto de experimentación o investigación | compartir |
| **Compañero de proceso** | acompañarse durante un ciclo (pacto, §11.2 E) | acompañar |
| **Busco mentor** | pedir acompañamiento a un mentor | cualquier etapa |

Hay también una opción libre, para lo que no entra en ninguna plantilla.

### 17.4 Dónde se ven

- En la sala del grupo, como un mensaje destacado con el botón «Me sumo».
- En una cartelera de convites abiertos, filtrable por propósito, modalidad y horario.
- Si el perfil buscado coincide con alguien, la aplicación le avisa: «Hay un convite que parece para vos».

---

## 18. Guía de interacciones

Un instructivo breve, dentro de la aplicación, para aprovechar cada tipo de interacción. Cada entrada responde cuatro preguntas: para qué sirve, cuándo conviene, cómo se aprovecha y qué evitar.

| Interacción | Para qué sirve | Cuándo conviene | Cómo se aprovecha | Qué evitar |
|---|---|---|---|---|
| **Leer** | ver qué hace el poema en otro | siempre, antes de cualquier otra cosa | leer dos veces, la segunda en voz alta | opinar en la primera lectura |
| **Señalar** | darle al autor un mapa de reacciones | cuando el poema está en revisión | tocar la palabra exacta, no el verso entero | señalar todo; mejor tres señales precisas |
| **Explicar** | mostrar el mecanismo | después de señalar | nombrar el recurso y decir por qué produce ese efecto | explicar lo que el poema «quiere decir» |
| **Proponer** | abrir una posibilidad | cuando el autor la pidió o el poema está en revisión | una enmienda, un operador, una razón | reescribir el poema a tu manera |
| **Compartir** | que otros aprendan de lo que encontraste | cuando algo te sirvió | decir para qué sirvió y en qué poema | subir material sin decir para qué |
| **Acompañar** | sostener el proceso de otro | cuando hay confianza y tiempo | preguntar más que afirmar; seguir el guion | decidir por el autor |
| **Encuentro** | revisar en vivo, de a dos | cuando los dos tienen un poema en marcha | primero cada uno el suyo, después el del otro | saltear la autorrevisión |
| **Fuente** | leer cuando hay un rato libre | cuando querés practicar sin compromiso | elegir un poema que pida algo que sabés ver | tomar y no entregar |
| **Convite** | encontrar con quién | cuando buscás algo concreto | describir bien qué buscás y proponer varios horarios | convites sin propósito claro |

Además de la guía, la aplicación **sugiere la interacción oportuna** según lo que pasa:

| Situación | Sugerencia |
|---|---|
| un poema propio lleva dos semanas en la misma versión | «¿Querés proponer un convite de revisión recíproca?» |
| un poema recibió muchos señalamientos y ninguna explicación | «Pedí a tus lectores el porqué» |
| alguien señala mucho pero nunca explica | «Probá decir por qué»: con un ejemplo de explicación |
| alguien comparte un prompt que varios marcaron como útil | «Podrías abrir una prueba con esto» |
| dos personas se leen mucho entre sí | «¿Quieren hacer un Encuentro?» |

---

## 19. Vidriera y cocina (aportes de otra conversación)

Esta sección suma lo que se planteó en otra conversación sobre la comunidad del Laboratorio y no figuraba en las secciones anteriores. No modifica lo anterior.

### 19.1 Principio: primero la vidriera, después la cocina

- **La vidriera** son páginas públicas que se comparten y aparecen en los buscadores: análisis de poemas, tarjetas de citas, el Ejemplario abierto. Atraen gente.
- **La cocina** es la conversación entre miembros (el Convivio). Retiene a la gente.
- Lo que se dice en un chat no lo ve nadie de afuera; por eso la visibilidad del Laboratorio depende de la vidriera, no de la cocina.

El objetivo de la vidriera es que más gente vea el trabajo del Laboratorio y elija contratar mentorías, invitar a lecturas o a dar clases.

### 19.2 Espíritu académico y multilingüe

- **Citas en formato MLA** en toda ficha o análisis que use un texto ajeno.
- **Notación formal** (operadores, marcas) como lenguaje común de los análisis.
- **Multilingüe:** la interfaz se traduce a varios idiomas; los poemas quedan siempre en su lengua original (la traducción paralela de §12.2 es opcional y aparte).

### 19.3 Ejemplario abierto: la ficha

Cada ficha pública tiene:

$$
f = (\text{fragmento},\ \text{recurso u operador},\ \text{marca o notación},\ \text{comentario},\ \text{fuente MLA},\ \text{autor de la ficha},\ \text{fecha},\ \text{idioma})
$$

- Se entra por **recurso** (índice tipo glosario) o por **novedades** (como un blog).
- **Suscripción por correo, por tema** (por ejemplo, solo fichas de corte de verso).
- Cada ficha tiene su enlace propio para compartir. Al pie, en gris y en tamaño chico, un enlace discreto a las mentorías (ver §19.8).

### 19.4 Foro de discusión por ficha

Cada ficha del Ejemplario tiene su foro, organizado por temas, orientado a comprender los operadores estéticos. Es un foro y no un chat porque la discusión queda pegada al ejemplo, se encuentra después y es pública: suma a la vidriera.

### 19.5 Comunidad abierta

Además de la sala de alumnos (privada), una comunidad abierta con:

- perfiles con autores favoritos, poemas y análisis;
- microcomunidades por género: **poesía, microficción, traducción**;
- eventos, vivos y **espacios para universidades** (cátedras, seminarios, grupos de investigación).

Orden de las piezas propuesto en esa conversación:

1. Ejemplario abierto.
2. Foro de discusión por ficha.
3. Grupo de alumnos del Laboratorio.
4. Comunidad abierta.

Este orden empieza por la vidriera, y es distinto del alcance de primera versión de §8 y §11.8, que empieza por el Convivio. Queda para decidir cuál se sigue (ver preguntas abiertas).

### 19.6 Técnica

- **Construcción propia**, dentro de la web del Laboratorio, como el Campus; no una plataforma ajena, que solo sería una puerta hacia afuera.
- **Servidor Supabase**, gratuito mientras la comunidad sea chica.
- **El Ejemplario publicado no necesita servidor**: son páginas estáticas.
- **Más adelante, aplicación para App Store y Google Play** con el mismo código, compartiendo cuenta y formato del poema con Revisar el poema.
- **Cuándo:** después de terminar Revisar el poema. El Ejemplario nace dentro de esa herramienta y es la primera pieza de la vidriera.

### 19.7 Cuidado legal

- Fragmentos de obras publicadas solo como **cita breve con su fuente**; confirmar el derecho de cita del país.
- Obras de **dominio público** completas.
- Poemas propios y de alumnos, **solo con permiso** (en línea con el consentimiento de §12.2).

---

### 19.8 Las acciones comerciales son secundarias

Contratar una mentoría, invitar a leer o invitar a dar un taller son acciones que tiene que encontrar quien las busca, no acciones que se impongan. Por eso:

- nunca van como botón principal ni en amarillo ni en negro;
- van como enlace en gris, en tamaño chico, al pie de la página o del perfil;
- el lugar principal de cada pantalla queda siempre para el poema y la lectura.

El trabajo visible (las fichas, los antes y después, las devoluciones) es lo que convence; el enlace solo está disponible para quien ya decidió.

---

## 20. Usos de las revisiones: promoción, docencia e investigación

### 20.1 Principio

Toda revisión que se hace en el Convivio (marcas, explicaciones, enmiendas, Huella, antes y después) puede usarse para tres fines:

$$
\mathcal{U} = \{\ \textsf{promoción},\ \textsf{docencia},\ \textsf{investigación}\ \}
$$

| Uso | Qué incluye | Ejemplo |
|---|---|---|
| **Promoción** | mostrar el trabajo del Laboratorio | el antes y el después en la portada del sitio, en Instagram, en la carta |
| **Docencia** | enseñar con casos reales | una Huella como ejemplo en una clase, una ficha del Ejemplario, un curso |
| **Investigación** | producir conocimiento | ejemplos en la tesis o en los artículos del mentor, en las líneas de investigación, en ponencias |

Se acepta una sola vez, al entrar al Convivio, como parte de las condiciones de participación. Queda escrito en un lugar visible, en lenguaje claro y sin letra chica, y se recuerda cada vez que se sube un poema («Este poema y su revisión pueden usarse para promoción, docencia e investigación del Laboratorio»).

### 20.2 Qué se cede y qué no

- **Se cede el uso, no la autoría.** El poema sigue siendo de quien lo escribió. El Laboratorio puede citarlo y mostrar su revisión, pero no publicarlo como propio ni venderlo.
- **La revisión es del mentor.** Las marcas, las explicaciones y el análisis son trabajo del mentor (o de quien los hizo); por eso pueden usarse en su investigación.
- **Uso no comercial del poema.** Promocionar el Laboratorio con un antes y un después es distinto de publicar el poema en un libro a la venta. Lo segundo siempre necesita un permiso aparte.

### 20.3 Cómo aparece el autor: siempre anónimo

Todo uso de promoción, docencia e investigación es **anónimo**, sin excepción y sin opciones que consultar. Lo que se muestra son trabajos en evolución, y lo que interesa es el proceso, no quién lo hizo. Así no hace falta buscar quién permitió qué antes de usar un ejemplo.

$$
\text{firma}(x) =
\begin{cases}
\text{nombre y apellido} & \text{si } x \text{ es una versión final entregada como tal por el autor} \\
\text{anónimo} & \text{en cualquier otro caso}
\end{cases}
$$

- **La única excepción** es el poema terminado: cuando el autor entrega una versión como final y pide que se publique con su nombre. Es el mismo criterio que ya usa la Mesa del sitio («El poema terminado. Nombre y apellido. Entra cuando el alumno dice que sí»). Serán casos poco frecuentes, y cada uno se decide en ese momento.
- **Anónimo quiere decir no identificable.** Además de quitar el nombre, se quitan del fragmento y de su contexto los datos que permitirían reconocer al autor (nombres propios de personas cercanas, lugares muy precisos, fechas personales), cambiándolos o recortando el fragmento.

### 20.4 La tensión con el inédito

Muchos concursos y editoriales piden poemas inéditos. Si un poema completo se publica para promocionar el Laboratorio, puede dejar de ser inédito. Para cuidar eso:

| Uso | Qué se muestra sin pedir nada más | Qué requiere permiso del autor en ese momento |
|---|---|---|
| promoción | fragmentos breves (unos pocos versos) y el antes y el después de un tramo | el poema completo |
| docencia | el poema completo, **solo dentro de espacios cerrados** (clases, grupos, campus) | el poema completo en un espacio público |
| investigación | fragmentos con su análisis, como cita, en tesis, artículos y ponencias | el poema completo publicado |

Además, el autor puede marcar un poema como **reservado**, por ejemplo porque lo va a mandar a un concurso. Un poema reservado no se usa en promoción ni en publicaciones abiertas hasta que el autor quite la marca. Con esto la cesión general no interfiere con la custodia del inédito (§12.2).

### 20.5 Cuidados

- **Menores de edad:** el uso requiere el consentimiento de sus padres o tutores.
- **Retiro:** quien deja el Convivio puede pedir que no se usen sus poemas en piezas nuevas; lo ya publicado o impreso (una tesis presentada, un libro) no se retira.
- **Contenido sensible:** si un poema trata un tema muy íntimo, conviene usar solo un fragmento que no exponga ese tema, aun siendo anónimo.
- **Registro de usos:** la aplicación lleva una lista de dónde se usó cada poema (el sitio, una clase, una tesis), que el autor puede ver desde su perfil.
- **Revisión legal:** antes de publicar las condiciones, conviene que las revise un abogado, sobre todo en lo que toca a la ley de propiedad intelectual y la de protección de datos personales del país donde se ofrece el servicio.

---

## 21. La pauta de revisión y la línea de progreso

### 21.1 La pauta

Quien entrega un poema para que lo revisen completa antes una **pauta**: qué quiere que revisen, qué no se toca y qué tipo de devolución acepta. Le da a quien lo toma una consigna clara, y protege lo que el autor ya decidió.

$$
\pi = \big(\ A,\ Z,\ T_\pi,\ \Omega_\pi,\ d,\ \text{nota}\ \big)
$$

| Componente | Qué es | Opciones |
|---|---|---|
| $A$ | aspectos a revisar | todo, o una selección: imagen, corte de verso, ritmo y sonido, puntuación, primer verso, último verso, orden, título, narrar o evaluar, idea fuerza |
| $Z$ | lo que no se toca | versos o palabras marcados en el poema |
| $T_\pi$ | tipos de devolución aceptados | señalar, explicar, preguntar, proponer con operador, reescritura como comentario |
| $\Omega_\pi \subseteq \Omega$ | operadores permitidos, si acepta propuestas | por ejemplo, solo $-$, $\mapsto$ y $/$ |
| $d$ | profundidad | breve, media, profunda |
| nota | lo que más le preocupa al autor | texto libre, una línea |

Para que completarla no sea una carga, hay **pautas prearmadas** de un toque: «revisión completa», «solo la imagen», «primer y último verso», «solo señalar». También se propone una por defecto según el tiempo del poema (§11.1 A): un poema en improvisación no acepta propuestas; uno en revisión acepta todo.

**En el piloto** (decisión 36), la pauta se completa al subir el poema o desde la Hoja («¿Qué buscás con este poema?») con cuatro de sus componentes: los aspectos $A$, la nota, si acepta además consejos generales, y lo que no se toca $Z$ (en una versión dada). Se muestra arriba del poema como «Lo que pide el autor», con cuántos comentarios recibió cada aspecto. $T_\pi$, $\Omega_\pi$, la profundidad $d$ y la línea de progreso quedan para después del piloto.

### 21.2 La pauta se cumple sola

La interfaz solo habilita lo que la pauta permite. Una intervención $c$ es admisible cuando:

$$
\text{adm}(c) \iff \alpha(c) \cap Z = \varnothing \ \wedge\ \tau(c) \in T_\pi \ \wedge\ \big(\tau(c) = \textsf{enmienda} \Rightarrow \omega(c) \in \Omega_\pi\big) \ \wedge\ a(c) \in A \ \wedge\ \tau(c) \in F\big(\sigma(\text{revisor})\big)
$$

Es decir: no ancla en lo que no se toca, es de un tipo aceptado, usa un operador permitido, corresponde a un aspecto pedido, y quien revisa está en una etapa de la escalera (§16) que habilita ese tipo de intervención. En la práctica, las palabras protegidas no se pueden seleccionar, y los botones y operadores no permitidos no aparecen. Quien quiera hacer otra cosa no puede: el poema no está habilitado para eso.

### 21.3 Revisión parcial y la línea de progreso

Cada aspecto de la pauta se toma por separado. Un revisor puede tomar uno solo, entregarlo y dejar los demás para otros. Cada aspecto tiene tres estados:

$$
\text{estado}(a) \in \{\ \text{libre},\ \text{tomado por } u,\ \text{cubierto por } u\ \}
$$

Un aspecto queda **cubierto** cuando recibe una devolución que alcanza la profundidad pedida:

| Profundidad $d$ | Qué cubre un aspecto |
|---|---|
| breve | al menos un señalamiento anclado |
| media | al menos una explicación (el porqué) |
| profunda | una explicación y, si la pauta las acepta, una propuesta o una pregunta |

La **línea de progreso** del poema es la proporción de aspectos cubiertos:

$$
p(\pi) = \frac{\big|\{\, a \in A : \text{cubierto}(a) \,\}\big|}{|A|}
$$

Se ve en la tarjeta del poema en la Fuente y arriba del poema en la sala: una barra, «2 de 3 aspectos», y debajo cada aspecto con su estado y quién lo trabajó.

### 21.4 Reglas

- **Reserva con plazo.** Un aspecto tomado queda reservado unos días; si no se entrega, vuelve a estar libre y quien lo tenía recibe un aviso antes.
- **El autor confirma.** El autor puede reabrir un aspecto si la devolución no responde a lo que pidió; vuelve a libre y el progreso baja.
- **Crédito por aspecto.** Cada aspecto cubierto suma a la reciprocidad de quien lo trabajó ($\beta$, §9.3) y queda con su nombre en la Huella. Las revisiones parciales cuentan.
- **Se cierra al 100 %** o cuando el autor decide cerrarla antes.
- **La misma pauta para todos.** Sirve para la Fuente, para la revisión entre pares en un Encuentro y para la revisión a pedido de un mentor (§14.3): el mentor también recibe la consigna del autor.

### 21.5 Por qué importa

- Quien revisa sabe a qué atenerse y no se pierde en el poema entero.
- El autor aprende a formular qué necesita: pedir bien una revisión ya es parte del oficio.
- Las revisiones parciales bajan la barrera de entrada: alcanza con un rato libre para cubrir un aspecto.
- Lo que el autor ya decidió queda protegido.

---

## 22. Decisiones tomadas y preguntas abiertas

### 22.1 Decisiones (aceptadas el 18 de diciembre de 2026)

| | Tema | Decisión |
|---|---|---|
| 1 | Nombre | **El Convivio**. Reemplaza a «La Sala» en todo el modelo. |
| 2 | Hilo de un poema | **Hoja** (antes «Mesa de poema»), para no confundirlo con la Mesa pública del sitio. |
| 3 | Nombres internos | **Huella** en lugar de Registro (las razones de cada versión); **Biblioteca** en lugar de Archivo (documentos y consultas a IA). |
| 4 | Color | El amarillo queda reservado al poema: palabra seleccionada, anclas, enmiendas, fragmentos. Los botones principales y las marcas de estado van en gris oscuro (#3a3a3c). El negro se usa solo para el texto. |
| 5 | Grises | Escala de grises fríos: #f5f5f7, #e5e5ea, #d1d1d6, #8a8a8e, #6e6e73, #3a3a3c. |
| 6 | Orden de construcción | Primero la cocina: terminar Revisar el poema, después el piloto del Convivio, después el Ejemplario abierto (la vidriera). |
| 7 | Piloto | Con el grupo de poesía, de 6 a 10 personas, en febrero y marzo de 2027. |
| 8 | Presentación | Mostrar la maqueta en la primera semana de enero de 2027, durante el Desafío. |
| 9 | Construcción | La construye Claude en sesiones de trabajo, sobre este repositorio. |
| 10 | Ubicación | Si hay acceso al repositorio del sitio, como ruta del sitio; si no, en el subdominio convivio.laboratoriodelpoeta.com. *Reemplazada por la decisión 21: el subdominio queda descartado.* |
| 11 | Cuentas | Ingreso por enlace al correo (sin contraseña). |
| 12 | Diseño | Primero para celular. |
| 13 | Avisos | Por correo en el piloto; Telegram más adelante. |
| 14 | Precio | Incluido en la membresía de USD 15 y en todos los productos pagos; no es un nivel aparte. |
| 15 | Mentores | Por ahora el único mentor es Lisandro; los próximos salen de la escalera (§16), con su aval. |
| 16 | IA | Solo como herramienta (consultas con lectura crítica, §15.5), nunca como participante que comenta poemas. |
| 17 | Legal | **Cambiada el 25 de diciembre de 2026: no habrá revisión por un abogado.** Claude redacta las condiciones de uso (§20) en lenguaje claro y con criterio prudente: el autor conserva todos sus derechos, todo uso es anónimo salvo pedido expreso, el autor puede retirar sus poemas y sus datos, se piden los datos mínimos y se informa que se guardan en Supabase. Toman como referencia la Ley 11.723 de propiedad intelectual y la Ley 25.326 de datos personales, sin reemplazar un asesoramiento profesional. Si el Convivio se abre a instituciones o crece mucho, conviene reconsiderarlo. |
| 18 | Notación en pantalla | El símbolo Ω no aparece en la interfaz: el botón dice «Enmienda» (ver también la decisión 19). La notación formal queda para la enseñanza y la investigación. |
| 19 | Operaciones en pantalla | Tampoco aparecen los símbolos de los operadores ($-,+,\mapsto,\leftrightarrow,\neg,/,\frown$): la pantalla dice Supresión, Adición, Sustitución, Permutación, Negación, Corte, Unión, con un enlace discreto «¿Qué hace cada una?» a la página de operadores del sitio. La notación sigue completa en este documento. |
| 20 | Ida y vuelta con Revisar el poema | Por enlace, con el poema después del #, y botón «Volver al Convivio» (§5.1). Las herramientas quedan abiertas a todos, sin cuenta. |
| 21 | Ubicación | **Confirmada (19 de diciembre de 2026): ruta `/convivio` dentro de laboratoriodelpoeta.com**, no un subdominio. Es una sala del Laboratorio, como el Campus: misma puerta, mismo aspecto (la cuenta es propia del Convivio: decisión 29). Quien va a Revisar el poema y vuelve no sale del sitio; la dirección de vuelta es laboratoriodelpoeta.com/convivio y el poema viaja solo después del #. Un subdominio sería otra casa: otro ingreso y la vuelta al poema se corta. |
| 22 | Espacios institucionales | Se aprueba el modelo de §23: gratis para educación sin fines de lucro, con límites y aprobación previa. Se construye después del piloto; el formulario se publica desde enero de 2027 como lista de espera. |
| 23 | Beneficios para docentes e investigadores | Se enumeran en §23.9: el Convivio es también un reservorio de casos de estudio autorizado. |
| 24 | Escritos | Lugar propio para notas y artículos firmados, con publicación retrospectiva o paralela en otros lugares (§24). |
| 25 | Documentación | Una base (este documento), un manual para Lisandro y cuadernillos por tipo de usuario (§25). |
| 26 | Portada, enlace y directorio | Cada espacio tiene portada pública, enlace que da acceso solo a ese espacio, y tres formas de entrar; el directorio «Explorar espacios» lista los visibles (§26). Se suman los grupos independientes sin fines de lucro. |
| 27 | Presentación de cada persona | Foto opcional, frase (un verso o enunciado), microbiografía y qué espera del grupo; visible para quienes comparten grupo o espacio; tarjetas en «Quiénes somos» (§6.1). |
| 28 | Un cuadernillo para todos | Un solo cuadernillo para participantes (alumnos, miembros y quienes llegan por un espacio), con las diferencias en recuadros (§25). El piloto sigue siendo con el grupo de poesía (decisión 7). |
| 29 | Cómo se sirve y cómo se entra | **Decidido con Grok (25 de diciembre de 2026).** La aplicación es una sola página alojada aparte; el sitio la sirve en `laboratoriodelpoeta.com/convivio` con una redirección interna, sin que cambie la dirección. Los datos viven en Supabase (base creada el 25 de diciembre). El ingreso es propio, por enlace al correo; no se usa la sesión del Campus, que es una puerta temporal y no una identidad. La lista de correos del Campus puede servir para saber quién está invitado. |
| 30 | Qué Revisar el poema se conecta | **Cumplida el 25 de diciembre de 2026: el Convivio usa la nueva, en `/revisar/`, probada en el sitio real (§5.1).** Plan original: La definitiva es la versión nueva (rama `etapa-1`, hoy en `dwsk8m6zzy-cmyk.github.io/revisar-el-poema/`). Orden: la vieja de `/start#revisar` sigue conectada hasta que la nueva (1) se sirva dentro del sitio, en `/revisar`, con la misma redirección interna que `/convivio`, para que el poema no salga del dominio; (2) tenga la entrada y la vuelta de §5.1, con el cierre a `/convivio` y las estrofas intactas; (3) funcione para un alumno sin cuenta de Google; y (4) pase la prueba de ida y vuelta. Recién entonces el Convivio apunta a la nueva y la vieja queda privada, para uso de Lisandro. La nueva se trabaja en su propio chat; desde el del Convivio no se toca. |
| 31 | Conversación sobre los comentarios | **25 de diciembre de 2026.** Cada intervención se puede responder, con un solo nivel de respuestas que heredan el ancla; se suman «¿Por qué?» (invita a explicar), «A mí también» (coincidencia discreta, sin ranking) y «Probalo» (responder con una enmienda). Está en la maqueta y en `supabase/02-conversacion.sql` (§1.7). |
| 32 | Versión real del piloto | **25 de diciembre de 2026.** Construida en `convivio/index.html`: una sola página, como pidió Grok. Incluye el ingreso por enlace al correo (y por código de seis cifras), las condiciones al entrar (`docs/condiciones.md`), los grupos con invitación por enlace, la Hoja con anclas, los cinco tipos de comentario, respuestas, «¿Por qué?», «A mí también», las versiones con Huella, la ida y vuelta con Revisar el poema (las marcas vuelven como comentarios anclados), los convites, las presentaciones con foto y los avisos dentro de la aplicación. Tiene un modo de prueba con datos inventados (`/convivio/?demo`). Quedan para después: «Probalo», los avisos por correo y el transporte de anclas entre versiones. Probada de punta a punta (`convivio/pruebas/`). |
| 33 | Anclas de varios tramos | **26 de diciembre de 2026, a pedido de Lisandro.** Un comentario puede marcar palabras de varios versos a la vez (§1.2, ancla compuesta). Tocar una palabra la agrega o la quita; el número del verso, en letra chica y subrayado, marca el verso entero. Base de datos: columna `anclas` (`supabase/03-anclas.sql`); el primer tramo sigue en `verso`, `palabra_desde`, `palabra_hasta`, y las respuestas heredan el ancla completa. |
| 34 | Comparar poemas | **26 de diciembre de 2026, a pedido de Lisandro.** Tipo de comentario **Comparar**: se marca lo de este poema, se suman uno o más poemas del grupo y se marca en cada uno (§1.2, ancla de comparación). El comentario vive en el poema donde se escribe y aparece en todos los comparados; el autor de cada poema comparado recibe un aviso. No se comparan poemas de otro grupo ni poemas reservados ajenos. Base de datos: tabla `comparados` (`supabase/03-anclas.sql`). |
| 35 | Convites con foco, micropoemas y poemas de otros autores | **26 de diciembre de 2026, a pedido de Lisandro.** (a) El convite elige un **foco** de un menú (revisión recíproca, leer a un autor, extraer herramientas, explorar un operador, explorar una estética, comienzos, cierres, micropoemas, leer en voz alta, escribir juntos, otro), con una **pregunta orientadora** que se completa sola y se puede editar, y opcionalmente un poema del grupo sobre el que se trabaja. (b) Tipo de comentario **Micropoema**, con sorteo de doce palabras como pista (§1.2). (c) Al subir un poema se puede indicar que **es de otro autor**, con su nombre y, si se quiere, la fuente; se muestra «lo trajo» quien lo subió. Se sugiere preferir dominio público o fragmentos, sin prohibirlo: el poema queda dentro del grupo, para estudiarlo (§17.3, condiciones). Base de datos: `supabase/03-anclas.sql`. |
| 36 | «Qué buscás con este poema» | **26 de diciembre de 2026, a pedido de Lisandro.** Versión del piloto de la pauta (§21.1): el autor elige pautas rápidas o aspectos, escribe lo que más le preocupa, indica si acepta consejos generales y marca lo que no se toca. Quien comenta elige a qué aspecto responde; si el autor no acepta consejos generales, elegirlo es obligatorio. Lo que no se toca no se puede marcar, y la base de datos lo hace cumplir aunque se saltee la aplicación. Base de datos: `supabase/04-pauta.sql`. |
| 37 | Menú de convites en dos niveles | **26 de diciembre de 2026, a pedido de Lisandro.** Los focos se agrupan en «Básicos» (revisión recíproca, leer a un autor, comienzos, cierres, leer en voz alta, escribir juntos) y «Para ir más lejos» (extraer herramientas, explorar un operador o una estética, micropoemas, a la manera de, responderle a un poema, variaciones con una regla, investigar juntos), más «Otro». La modalidad empieza en «Por escrito, acá», que no pide horarios: los horarios aparecen solo en video o presencial. Los enlaces en comentarios, convites y descripciones de grupo se pueden tocar, para compartir, por ejemplo, un cuaderno de NotebookLM. |
| 38 | «Cómo funciona» y focos con verbo | **26 de diciembre de 2026, a pedido de Lisandro.** Para que quien entra sepa dónde se mete y qué significan las palabras: un glosario mínimo (grupo, poema y Hoja, señalar, qué buscás, versión y Huella, convite, avisos) aparece antes de las condiciones, desplegable en la pantalla de entrada y como página propia («Cómo funciona», desde el inicio y el perfil), con el cuadernillo en PDF para más detalle. En convites, una línea gris dice qué es un convite. Los focos empiezan con un verbo (probar comienzos, extraer micropoemas, escribir a la manera de, variar con una regla). |
| 39 | Focos de mecanismo y de proceso | **26 de diciembre de 2026, a pedido de Lisandro.** Dos focos más en «Para ir más lejos», según la escala de lo que se mira: herramienta (un recurso), operador (una transformación), estética (un sistema de elecciones) y **mecanismo** (la relación entre las partes y el efecto, $P\mapsto E(P)$; una parte $e_i$ cumple función si $E(P-e_i)\neq E(P)$). «Comprender el mecanismo» pide variar una parte y observar qué cambia; «Seguir el proceso» lee las versiones y sus Huellas para ver qué decisiones formaron el poema. |
| 40 | Enlace fijo con cerradura | **31 de diciembre de 2026, a pedido de Lisandro.** Para un evento o un correo automático (el desafío gratuito): un enlace de invitación que no vence y que es siempre el mismo, con una cerradura que quien coordina abre y cierra. Cerrado, no suma a nadie nuevo («La inscripción a este grupo está cerrada por ahora»); quien ya es miembro sigue adentro. Se ve cuántas personas entraron por cada enlace y se puede borrar. Los enlaces comunes siguen venciendo a los 30 días. Base de datos: `supabase/05-cerradura.sql`. |
| 41 | Marcar por barrido | **31 de diciembre de 2026, a pedido de Lisandro.** Además de tocar palabra por palabra, se marca deslizando (mouse, lápiz o dedo; con el dedo, tras mantener apretado un instante, para no confundirlo con desplazar la página). Sobre las palabras, el barrido marca el tramo continuo entre la primera y la última, aunque cruce versos; sobre los números, versos enteros. Cada barrido se suma a lo ya marcado: $S\mapsto S\cup[a,b]$. Un barrido que empieza sobre algo ya marcado funciona como goma: $S\mapsto S\setminus[a,b]$. Cada cambio queda en un historial con deshacer y rehacer. «Comentar el poema entero» permite una señal sin ancla ($\alpha=\varnothing$); sin ese botón, las señales siguen pidiendo un ancla, para sostener la precisión. |
| 42 | Lectura y gestos en la Hoja | **31 de diciembre de 2026, a pedido de Lisandro.** En el teléfono, los tipos de comentario van en una sola fila deslizable, y la caja de abajo ocupa la mitad que antes: más poema a la vista. Botones A− y A+ para el tamaño de la letra del poema, que se recuerda. La ayuda para marcar queda en una línea, con «Cómo marcar» desplegable. El subrayado de lo ya comentado es más tenue, para no competir con el poema. El barrido tolera el dedo entre palabras o más allá del final del renglón: toma la palabra más cercana. Revisión posterior: lo que el autor protege ya no se ve tachado (el tachado se lee como «suprimir»), sino resguardado, con fondo gris; mientras se responde un comentario se oculta la caja de abajo, para que haya una sola caja de escritura; al elegir Comparar o Micropoema se muestra su panel; la miga de pan nombra el grupo. |
| 43 | Mapa de lecturas | **31 de diciembre de 2026.** Junto a cada verso, la distribución de señales que recibió en la versión que se ve: $m(v)=\{\,\tau(c) : c\in C_V,\ v\in\operatorname{versos}(\alpha(c))\,\}$, con un punto por clase (funciona, no funciona, otras) y $|\{c : v\in\operatorname{versos}(\alpha(c))\}|$. Tocarlo filtra el hilo a ese verso. El ancla de un comentario ya no reemplaza la selección propia: ilumina el lugar un instante. |
| 44 | Revisión entre versiones y seguimiento | **31 de diciembre de 2026, aprobado por Lisandro.** (1) **Qué cambió:** la diferencia palabra por palabra entre $v_{k-1}$ y $v_k$, por subsecuencia común más larga: $v_{k-1}=A\cup D$, $v_k=A\cup I$, con $D$ tachado e $I$ en amarillo; la Huella dice *por qué*, la diferencia dice *qué*. (2) **Vigencia:** un comentario $c$ hecho en $v_j$ sigue valiendo en $v_k$ ($j<k$) si todo verso $n$ que señala cumple $v_j[n]=v_k[n]$; entonces cuenta en el mapa y en el hilo de $v_k$, con «sigue igual»; si no, dice «cambió». Así el autor ve qué críticas resolvió. (3) **Te queda por responder:** preguntas al autor sin respuesta suya, «no funciona» sin resolver y «¿por qué?» pedidos a quien comentó. (4) **Borradores** guardados en el dispositivo mientras se escribe. (5) **Guía breve** en el campo según el tipo: «no funciona» pregunta qué se esperaba y qué se encontró. (6) **Novedades:** cada dispositivo recuerda cuántos comentarios y versiones vio de cada poema. |
| 45 | Revisión exhaustiva del 31 de diciembre | **A pedido de Lisandro, aprobado de antemano.** **Velocidad:** la Hoja pide sus datos en paralelo (tres viajes en lugar de ocho), los miembros del grupo se recuerdan durante la sesión, la tipografía ya no frena la primera pintura y una línea amarilla fina indica que una pantalla está cargando. **Dinámicas nuevas:** (1) *lectura a ciegas*, opción de la pauta: quien no dejó su lectura no ve las ajenas (evita el anclaje: la primera lectura condiciona las siguientes); (2) *Me sirvió*, la devolución del autor al lector, $\sigma: C\to\{0,1\}$, que cierra el circuito lector→autor→lector; (3) *Esperan lectura*, orden del grupo por $|C(p)|$ creciente, para repartir la atención; (4) *Tu forma de leer*, la distribución $\tau_*(C_{\text{yo}})$ de los tipos de tus lecturas, con una sugerencia según la escalera (leer, señalar, explicar); (5) filtro por tipo y *orden del poema* en el hilo, que ordena por $(\text{verso},\text{palabra})$; (6) *Lo que te señalaron*, visible mientras se escribe la versión nueva; (7) *Resumen para imprimir*, verso por verso; (8) roles visibles (mentor, coordina) y editables por quien coordina. **Coherencia:** «Marcaste» en lugar de «Ancla»; «Explicación» en la etiqueta del comentario; el cuadernillo corrige lo que ya no era cierto (entrar con código, marcar por barrido, los botones reales debajo de cada comentario, sin mensajes directos ni agenda automática, sin etapas bloqueadas). **Base de datos:** sexta parte (`06-sirvio-y-roles.sql`). |
| 46 | Auditoría exhaustiva | **31 de diciembre de 2026, a pedido de Lisandro.** **Seguridad de la base:** la política de edición de comentarios permitía al autor de un poema cambiar el texto y la firma de los comentarios ajenos sobre ese poema (sea $c$ un comentario con autor $a(c)$ sobre el poema $p$; la condición era $u=a(c)\lor u=a(p)$ sobre la fila entera). Ahora cada tabla concede solo las columnas que la aplicación cambia, $\mathrm{upd}(\textit{comentarios})=\{\textit{estado},\textit{cuerpo}\}$, y un disparador exige $u=a(c)$ para cambiar $\textit{cuerpo}$, dejando la fecha en $\textit{editado\_en}$. Lo mismo en poemas (título, pauta), convites (estado, horario), avisos (leído), invitaciones (activa) y grupos (nombre, descripción). Comprobado contra una copia local: antes el ataque pasaba, después lo rechaza, y todo lo legítimo sigue funcionando. **Editar un comentario propio**, marcado «(editado)». **Aviso en vivo:** cada 30 segundos la Hoja cuenta comentarios y versiones (dos consultas sin texto) y, si cambió, muestra «Llegó un comentario nuevo · Ver»; al tocarlo se suma sin perder el lugar ni el borrador. **Accesibilidad (WCAG 2.1 AA, revisada en las doce pantallas):** el gris de los textos chicos pasa de 3,4:1 a 4,5:1; las pantallas de entrada tienen su región principal; el texto legal se recorre con el teclado; los números de verso se marcan con Enter o espacio e informan si están marcados. Resultado: cero faltas. **Seguridad del código:** se cargó texto hostil en todos los campos y se recorrieron todas las pantallas: no se ejecutó nada. **Errores en castellano** (sin conexión, sesión vencida, sin permiso) y botón **Probar de nuevo**. **Celular:** ícono para la pantalla de inicio, manifiesto de aplicación y vista previa al compartir el enlace (imagen con dos versos de «Lámpara»). **Detalles:** el tipo elegido queda a la vista en la fila deslizable; máscara con prefijo para Safari viejo; índices nuevos para cuando los grupos crezcan. |
| 47 | La ronda de la semana y buscar en el grupo | **31 de diciembre de 2026, a pedido de Lisandro («seguí»).** **Ronda:** sea $A$ el conjunto de miembros con poema propio en el grupo y $P=\{p_a : a\in A\}$ el último poema de cada uno, $n=|P|$. Cada lunes $w$ se toma una permutación $\sigma_w$ de $P$, determinista (semilla: grupo y semana), de modo que todos la calculan igual sin consultar la base. El miembro cuyo poema ocupa la posición $i$ lee $\sigma_w(i+1)$ y $\sigma_w(i+2)$, índices módulo $n$; así nadie se lee a sí mismo y el grado de entrada de cada poema es exactamente $2$. Los miembros sin poema reciente, ordenados por la misma semilla, toman pares consecutivos de la rueda, $\sigma_w(2r),\sigma_w(2r+1)$. Requiere al menos tres miembros y $n\ge 3$ (o $n\ge 2$ para quien no tiene poema). Los poemas de autores externos no entran: la ronda sirve a los poemas del grupo. Se marca **leído** si el lector comentó ese poema desde el lunes. Analogía: una mesa redonda donde cada uno le pasa su poema a los dos que tiene a la derecha, y cada semana se cambian los lugares. **Buscar:** con más de cuatro poemas, un campo filtra por título, autor o cualquier palabra del texto, sin distinguir tildes ni mayúsculas. |
| 48 | Velocidad y navegación | **1 de enero de 2027, a pedido de Lisandro.** **Página guardada en el teléfono** (trabajador de servicio, `convivio/sw.js`): el sitio no permite revalidar la página (sin ETag), así que cada visita bajaba de nuevo unos 105 KB comprimidos. Ahora la página se entrega desde el teléfono al instante y, en paralelo, se baja la del sitio; si difiere, se guarda y aparece **Hay una versión nueva del Convivio · Actualizar**. Solo se guarda el programa, nunca poemas ni comentarios, que siempre se piden a la base; la vuelta del inicio de sesión por enlace nunca se sirve guardada. Sin conexión, el Convivio abre igual. **Volver** restituye la posición de la pantalla anterior (cada entrada del historial anota su altura). **Precarga:** el poema empieza a pedirse al apoyar el dedo en su enlace, antes de que se complete el toque. **Lápiz y mouse:** la palabra se ilumina al pasar por encima; con el lápiz el barrido empieza sin espera (con el dedo se mantiene la pausa breve para no confundirlo con desplazar la página). |
| 49 | Modo oscuro, avisos con título y entrada por código | **1 de enero de 2027, a pedido de Lisandro.** **Modo oscuro** automático (sigue al teléfono) o elegido en **Apariencia**; sin faltas de contraste. **Avisos** con el título del poema. **Entrada:** en la prueba real en el iPad, tocar el enlace del correo en otro aparato o aplicación gastaba el código y devolvía a la pantalla del correo; además, el error de código vencido se traducía como «Tu sesión venció». Ahora el pedido de código se recuerda una hora en el aparato (se vuelve directo a escribirlo), hay **Mandame otro código** y **Usar otro correo**, la vuelta de un enlace fallido explica qué pasó, y los errores de código y de espera se dicen bien. Lisandro sacó el enlace de las plantillas del correo el mismo día: solo queda el código. |
| 50 | Deslizar sin esperar | **1 de enero de 2027, a pedido de Lisandro** («no tiene sentido mantener el dedo apretado»). Con el dedo, el gesto se decide por la dirección del primer movimiento: hacia el costado marca de inmediato; hacia arriba o abajo desplaza la página (el navegador se encarga, `touch-action: pan-y`). Un toque elige una palabra; sobre los números de la izquierda, deslizar en cualquier dirección marca versos enteros. **Tolerancia de renglón:** durante el barrido, un desvío vertical de hasta tres cuartos de la altura del renglón no cambia de verso; se pasa al siguiente solo al bajar o subir claramente. Analogía: el renglón es un carril con banquinas anchas. |
| 51 | Registro del mentor y reescrituras | **1 de enero de 2027, a pedido de Lisandro.** **Reescribir** lleva a la pantalla la enmienda $e=(\omega,\alpha,x)$ de §1.3: se elige el ancla $\alpha$, el movimiento $\omega\in\Omega$ (con nombres llanos) y el material $x$; se muestra «antes → después». **Probalo**, bajo la lectura anclada de otro, precarga $\alpha(c)$ y guarda la cita. No se puede reescribir lo que el autor protegió. Comentario y reescritura son dos clases de documento: $D = D_{\mathrm{com}} \sqcup D_{\mathrm{rees}}$. El **Registro de lecturas** (solo mentor y coordinación) y el **Resumen** del poema dejan elegir $D_{\mathrm{com}}$, $D_{\mathrm{rees}}$ o ambas, por persona y período, e imprimir o guardar en PDF. Sin cambios en la base: las columnas ya estaban desde la segunda parte. |
| 52 | Orden por frecuencia de uso | **1 de enero de 2027, a pedido de Lisandro.** Lo que se usa todos los días va a la vista. La luna (o el sol, en modo oscuro) queda en la barra, a la izquierda de la campanita (se usa más seguido), y cambia de un toque. En el perfil, arriba, Apariencia; después Tu forma de leer, que también cuenta las reescrituras; después Tu presentación y Cuenta. El círculo, a la derecha de todo, es el lugar de lo tuyo y de la configuración. |
| 53 | Portada, pie, recorrido y herramientas graduales | **1 de enero de 2027, aprobado por Lisandro.** **Qué es** (en la puerta, tres líneas) se separa de **cómo funciona** (adentro, frente a los botones). Portada: «Tus grupos» en tarjetas y **+ Crear un grupo** en una línea, que abre el formulario. Pie aireado en todas las pantallas: ayuda a la izquierda (Cómo funciona, Cuadernillo, Condiciones, Recorrido de esta pantalla); Laboratorio a la derecha. **Recorrido guiado** en Inicio, Grupo y Hoja: la primera vez se ofrece en una línea; si se acepta, el resto se oscurece y cada elemento se ilumina con borde amarillo y un globo con flecha; se saltea, se cierra con Escape y se repite desde el pie. **Herramientas graduales:** Partitura y Revisar el poema aparecen para mentores, coordinación y quien ya subió una segunda versión; antes, no compiten con lo que se está aprendiendo. |
| 54 | Abrir al mundo: dos puertas, afinidad y reciprocidad | **1 de enero de 2027, aprobado por Lisandro** (séptima parte de la base). **Grupo** (pertenencia estable) y **convite** (llamado con fecha) son cosas distintas, y cada uno es una puerta. Un grupo es *cerrado* (por invitación, invisible) o *abierto a pedidos*: se ve la puerta (nombre, descripción, quién coordina, cuántos son, etiquetas), nunca los poemas; quien quiere pide sumarse y quien coordina decide. Un convite puede ser *abierto al Convivio*: se suma gente de afuera **solo a esa actividad**. **Afinidad:** con $I_u$ los intereses del perfil y $E_x$ las etiquetas del grupo, la portada ordena por $\operatorname{af}(u,x)=\lvert I_u\cap E_x\rvert/\lvert I_u\cup E_x\rvert$ y muestra lo que coincide; se ve la lista completa, sin algoritmos opacos. **Reciprocidad:** $\text{subir}(u)\iff\lvert L_u(t_{\text{último}},t)\rvert\ge n$, con $n\in\{0,1,2,3\}$ elegido por quien coordina (2 por defecto); el primer poema no espera, mentor y coordinación tampoco, y traer el poema de otro autor no cuenta. Se avisa antes de escribir («te falta 1») y la base lo garantiza. **Descartado a propósito:** puntos, niveles, tablas de posiciones y premios automáticos (premian cantidad; ley de Goodhart). Los hitos sobrios, basados en «Me sirvió», quedan para cuando haya semanas de uso real. |
| 55 | Convites como menú, encuentros y Sobremesa | **1 de enero de 2027, aprobado por Lisandro** (octava parte de la base). **Menú:** el convite se elige entre tarjetas en tres franjas, de lo más fácil a lo más complejo (*Para empezar*, *Para profundizar*, *Salir juntos*); cada tarjeta completa descripción, pregunta, modalidad y cupo, y solo queda publicar. **Cómo y dónde con botones:** por escrito; videollamada (Meet, Zoom u otra), cuyo enlace ven solo quien propone y quienes se suman; presencial, con lugar, barrio y mapa, siempre en lugares públicos; evento de afuera, con su enlace. **Cuándo:** fecha fija, o días y franjas que se combinan solos (*martes a la noche*). **Perfil:** zona aproximada (nunca la dirección) y «Me interesan salidas»; los convites presenciales cercanos suben en la portada. **Sobremesa:** lo que se comparte después del banquete (noticia, libro, evento, convocatoria, enlace), sin compromiso, con «Me interesa», retirado solo a los 30 días; un evento se convierte en convite *Salir juntos* con un toque. Distinción: $\text{convite}=\text{invitación a hacer}$, $\text{sobremesa}=\text{ofrecimiento sin compromiso}$. |
| 56 | Encuentros entre personas | **1 de enero de 2027, aprobado por Lisandro** (novena parte de la base). Problema de fondo: el poeta no sabe quién lo lee bien, y quien recién llega se va si su primer poema queda en silencio. **Primera lectura garantizada:** el primer poema propio en un grupo avisa a todos y aparece arriba, en «Primeros poemas que esperan», hasta tener dos lecturas. **Perfil:** proyecto en curso, *doy* y *busco*; si lo que el otro da coincide con lo que yo busco, aparece «da lo que buscás» (la complementariedad une más que la semejanza). **Invitar** con menú, sin página en blanco: a leer un poema mío, a hacer un convite juntos, a sumarse a otro grupo mío; solo a quien conocés y hasta 10 por día. **Constelación** en «Quiénes somos»: grafo $G=(V,E)$ con $(u,v)\in E$ si $u$ comentó un poema de $v$; caras en los vértices, hilos más gruesos si la lectura es mutua; muestra $\lvert E\rvert$ de $\lvert V\rvert(\lvert V\rvert-1)$ hilos posibles y a quién todavía no leíste. **Próximos** en el inicio: convites con fecha y eventos de la Sobremesa. **Convite desde una imagen o un sonido:** foto subida o enlace (YouTube, audio) como inductor. **Descartado a propósito:** lista de conectados (con pocos usuarios muestra una sala vacía; la poesía es asincrónica) y salas de chat (toda conversación queda anclada a un verso, un convite o una noticia). Pendiente de decisión: pareja de lectura entre grupos distintos, porque exige que un poema se vea fuera de su grupo. |
| 57 | Mesa larga (hoy Mesa abierta, ver 58), Simposio y microproyectos; entrada bilingüe | **1 de enero de 2027, aprobado por Lisandro** (décima parte de la base). Dos ritmos que unen a todos los grupos, con nombres del banquete. **Mesa larga** (mensual): una consigna común; cada uno trae, si quiere, hasta tres hallazgos **propios** (un fragmento de su poema, una lectura, una reescritura), con nombre y un porqué; se elige uno por persona, nunca el propio, **con un porqué** de al menos una línea; los conteos se ven al cierre, para que la elección no siga a la mayoría. Con lo elegido se prepara el **Cuaderno** del mes. **Simposio** (cada cuatro meses; *symposion* es banquete): trabajos breves para leer en un encuentro, reunidos en **Actas**. **Microproyectos de investigación**: los abre el Laboratorio, con cupo; al anotado que ya participó en una Mesa larga se lo señala, y así la Mesa larga funciona como degustación. Solo el Laboratorio abre eventos; al abrir uno, a todos les llega un aviso. Privacidad: nada sale de un grupo si su autor no lo trae. **Entrada bilingüe** (ES / EN), según el idioma del aparato y con botón; el resto de la aplicación, en inglés después del piloto. |
| 58 | Nombres: Convivio, Mesa abierta, verso a verso | **1 de enero de 2027, aprobado por Lisandro.** La aplicación se llama **Convivio**, sin artículo, en el logo, los títulos y la imagen para compartir: funciona en castellano y en inglés y evoca *Il Convivio*, donde Dante comenta sus propios poemas (la canción es el plato; el comentario, el pan). En las frases en castellano se conserva el artículo («entrá al Convivio»). Subtítulo: **verso a verso** (*line by line*). Descartados: *Convivium* (solemne, distante y muy usado) y nombres con la raíz de *poética* (genéricos). El encuentro mensual pasa de «Mesa larga» (sonaba a mesa de examen) a **Mesa abierta**, propuesta de Lisandro: *mes* está dentro de *mesa*, y *abierta* dice que es para todos los grupos y voluntaria. Se descartaron Tertulia, Brindis, Ágape y Festín. La Mesa abierta es la **antesala de la Mesa pública** del sitio: lo mejor del mes puede pasar a la Mesa si su autor quiere (grupo → Mesa abierta → Mesa). Se descartó el subtítulo «la mesa del poema» para no sumar una tercera mesa. |
| 59 | Busco y ofrezco, muestra de obra y consultas | **1 de enero de 2027, aprobado por Lisandro.** El perfil suma dos listas para tocar, **Busco** (lectores para un poema, un grupo, un mentor, un taller, publicar un libro, una revista donde publicar, una traducción, leer en voz alta, escribir en compañía, ilustración) y **Ofrezco, sin costo** (las mismas, salvo mentor y taller), además de la línea propia de la novena parte, y **una muestra de obra** (un solo enlace). El cruce es exacto por tema: la tarjeta dice «ofrece lo que buscás: publicar un libro». **Busco y ofrezco** reúne lo que se ofrece en todo el Convivio, más allá de los grupos. **Nada pago entre miembros**: permitir que se cobren servicios dentro del Convivio dispersaría lo que lleva a la mentoría del Laboratorio; quien busca un mentor o un taller encuentra al Laboratorio, con un enlace discreto a la mentoría (§19.8). **Consultarle** reemplaza a «pedir ayuda», que sonaba desesperado: un pedido breve (10 a 300 letras) llega como aviso; si la otra persona acepta, se ve el contacto que eligió mostrar (correo, Telegram o un enlace), guardado aparte y visible solo con una consulta aceptada; con eso, además, se ven los perfiles. Límites: 5 consultas por día y una pendiente por persona. No es un LinkedIn: sin currículum, seguidores, recomendaciones ni cifras; presenta la obra y lo que se da. Duodécima parte de la base: `supabase/12-busco-y-ofrezco.sql`. |
| 60 | Letras del poema según su estado | **1 de enero de 2027, confirmado por Lisandro**, siguiendo el «Criterio de diseño» del Laboratorio (vigente desde el 15-12-2026): **Latin Modern Roman** para el poema en revisión (de alumnos, propios en proceso, ejemplos, fragmentos, reescrituras, aportes de la Mesa abierta); **Libre Baskerville** («Poem Serif»), sin negrita, para el poema cerrado o de autor consagrado (en el Convivio: el que se trae de otro autor, en la Hoja, en la lista y en el resumen; un 8 % más chica, porque es más ancha); **Outfit** para todo lo demás, incluida la voz del mentor (notas y conceptos), como en Revisar el poema. Se compararon las versiones de Latin Modern para cuerpo 17, 12 y 10 en pantalla, en claro y en oscuro: Lisandro se quedó con la de **cuerpo 17**, la de trazos más finos. |
| 61 | Horas con su región; cuadernillo dentro del Convivio; la voz del mentor | **1 de enero de 2027, pedido por Lisandro.** Toda fecha con hora se muestra en la zona del dispositivo de quien mira y dice su región: «jueves 8 de enero, 19:00 (hora de Madrid)». Los horarios a elegir de un convite guardan la región de quien los propone («martes a la tarde (hora de Buenos Aires)»), porque son texto y no una hora exacta. El cuadernillo se lee como página dentro del Convivio (`cuadernillo.html`, hecha del mismo texto que el PDF), con «Volver al Convivio» arriba y «Descargar PDF»: en la aplicación instalada en el teléfono o en el iPad, el PDF se abría sin forma de volver. Se mostró la voz del mentor en Latin Modern junto a la actual: Lisandro eligió dejarla en Outfit («en realidad es la voz del sistema»). |
| 62 | Horizonte: de los poetas a todo lenguaje artístico (idea, no para hacer ahora) | **1 de enero de 2027, idea de Lisandro para tener presente.** El Convivio empieza con poetas, pero podría abrirse a todo autor o investigador de textos estéticos (docentes e investigadores universitarios) y, más adelante, a todo lenguaje artístico (música, pintura, cine…). Al entrar, cada uno diría su **lenguaje** (literatura, música, cine…), su **género** dentro del lenguaje (poesía, narrativa… en literatura) y su **rol** (alumno, profesor, mentor, autor, visitante o sin clasificar); quien es profesor o mentor, su **institución** (universidad, centro cultural, fundación), de una lista o escrita a mano. Cada docente podría conectar su carpeta de Google Drive para descargar comentarios y reescrituras de sus alumnos. No compite con el campus de cada universidad: es un espacio **transversal** a instituciones, lenguajes, países y culturas, con una interacción ordenada y orientada al proceso creativo y a la obra. Diseño que lo deja abierto sin hacerlo ya: la Hoja no depende de que la obra sea texto (el ancla puede ser un verso, un compás, un plano o una región de una imagen); los nombres de la interfaz ya son generales (Hoja, Huella, Convite, Mesa abierta). |
| 63 | Perfil en tarjetas, qué recibe cada uno, seguir una Hoja, orden de los convites y Sobremesa con IA | **2 de enero de 2027, pedido por Lisandro.** El perfil deja de ser una lista: tarjetas con índice (Quién sos, Tu arte, Con tu grupo, Busco y ofrezco, Qué recibís, Avisos, Tu forma de leer, Cuenta); la apariencia pasa al final, porque ya está arriba. **Tu arte**: lenguaje, géneros, qué hace (estudio, escribo, enseño, acompaño procesos, investigo, solo leo) e institución; prepara la decisión 62 sin abrirla todavía. **Qué recibís**: cada uno prende o apaga invitaciones a leer, a convites, a otros grupos y consultas; quien invita no ve lo apagado y la base lo rechaza igual. **Seguir una Hoja** sin comentar: avisos de cada comentario y versión nueva; por correo o Telegram si la persona lo eligió (parte 13). **Convites, «Para empezar»**, en el orden del oficio: escribir juntos, escribir desde una imagen o un sonido, revisión recíproca, leer en voz alta. **Sobremesa**: «Para la IA» (una pregunta o instrucción útil, con Copiar) e «Imagen»; «Enlace» sale del menú porque todo lo demás ya lleva enlace. Base: parte 14. |
| 64 | Estética más liviana, saludo con frase, pie como el de Google y recorrido completo | **2 de enero de 2027, pedido por Lisandro.** Sin negro: el botón principal es el amarillo del Laboratorio; lo elegido, un gris suave; tarjetas con sombra leve; casi sin negritas. El inicio saluda según la hora («Buen día», «Buenas tardes», «Buenas noches», «Trabajando de noche») y muestra una frase del oficio, una nueva en cada visita, de un banco de 196 frases propias del Laboratorio que se recorre sin repetir; no usa inteligencia artificial. «Para todos los grupos» pasa a microtarjetas. El pie, como el de Google: arriba lo del Convivio y la ayuda; abajo las otras aplicaciones a la izquierda y la marca del Laboratorio en el extremo inferior derecho. Deshacer y rehacer con los íconos de Revisar, arriba, junto al tamaño de la letra. El recorrido, igual al de Partitura: se avanza tocando la sombra, hay botón «Atrás» y cubre todas las pantallas y sus botones principales. |
| 65 | El mapa de quienes participan; la Hoja sin pie | **2 de enero de 2027, pedido por Lisandro.** Cada persona elige en su perfil, en «En el mapa», si aparece (por defecto no): elige el país y toca el mapa donde está su ciudad; se guarda redondeado a un décimo de grado, unos 10 km, nunca la dirección. El mapa del grupo va en «Quiénes somos» («Dónde estamos») y el de todo el Convivio en su propia pantalla, enlazada desde el pie; solo lo ve quien tiene cuenta. Las caras que caen cerca se juntan con un número. El dibujo del mundo es propio (convivio/mundo.json), sin servicios externos. Parte 15 de la base. En la Hoja no hay pie: entre el poema y la caja para comentar solo van los comentarios; la barra de filtros queda fija; el recorrido se abre con el botón «?» a la derecha de A+. «Salir de la cuenta», en rojo suave. |
| 66 | Perfil en tres bloques y Hoja en dos columnas | **2 de enero de 2027, pedido por Lisandro.** El perfil se ordena por uso: «Vos» (Quién sos, Tu arte, En el mapa), «Cómo participás» (Con tu grupo, Busco y ofrezco, Tu forma de leer) y «Ajustes» (Qué recibís, Avisos, Cuenta); la barra de arriba lleva a esos tres bloques. En pantallas anchas (desde 1000 px), la Hoja se abre como un libro: el poema a la izquierda, en tres quintos, y la conversación a la derecha, en dos quintos, cada columna con su propio desplazamiento, y la caja para comentar fija abajo en la columna de la conversación. En el teléfono y el iPad vertical sigue como antes. |

### 22.2 Preguntas abiertas

1. ¿El Convivio reemplaza al Escritorio en Notion o lo alimenta?
2. ¿Hay lectores externos (público) o es siempre cerrado?
3. ¿Las enmiendas aceptadas dan crédito visible en la versión final, o solo en la Huella?
4. ¿Qué precio tiene la entrada de un En vivo, y cuántos poemas se revisan en cada uno?
5. ¿Pueden avalar coordinadores y mentores también los mentores ya avalados, o solo Lisandro?
6. ¿En qué orden conviene abrir los siete operadores?
7. ¿Con qué editoriales hay relación personal para empezar?

---

## 23. Espacios institucionales: universidades, institutos, talleres y proyectos

> Ubicación: va al final, como sección nueva, para no cambiar la numeración que ya citan los otros documentos (§8, §19, §20, §22). Retoma y amplía lo que §19.5 dice de la comunidad abierta y de las universidades.

### 23.1 La idea

Un docente, un tallerista o un investigador completa un formulario, abre un **espacio** propio dentro del Convivio e invita a sus alumnos. El Laboratorio pasa a ser la infraestructura donde otros enseñan poesía: como en una biblioteca pública, quien entra a estudiar ve también quién la sostiene.

En términos del modelo, un espacio es una tupla

$$
s = (\text{titular},\ \text{tipo},\ \text{institución},\ M_s,\ \text{período},\ v_s), \qquad v_s \in \{\text{cerrado},\ \text{vidriera}\},
$$

donde $M_s$ es el conjunto de miembros y $v_s$ la visibilidad.

### 23.2 Gratis para quién

| Caso | Condición | Justificación |
|---|---|---|
| Universidades, institutos, escuelas, bibliotecas, centros culturales, proyectos de investigación, cursos sin fines de lucro | **gratis** para el docente y para los alumnos | la ganancia es visibilidad, demanda y calidad del espacio común |
| Talleres privados pagos («nombre del emprendimiento») | **no** entran en el espacio gratuito: cuota baja de tallerista o la misma membresía | si no, otro tallerista cobra su taller sobre la plataforma sin costo y el Laboratorio queda como su proveedor gratuito y su competencia a la vez |

### 23.3 Límites del espacio gratuito

- Hasta **40 alumnos** por espacio.
- Hasta **3 espacios** por docente.
- Por un **período** definido (un cuatrimestre, un curso), renovable.
- Lo que pase de ahí, por **convenio**.

Justificación: Supabase y el correo cuestan cuando el uso crece; los límites hacen que lo gratuito sea sostenible.

### 23.4 Cuidados

- **Menores de edad.** Una escuela secundaria implica autorización de padres y más responsabilidad legal. Se empieza solo con mayores de 18 (universidades, terciarios, talleres de adultos); lo otro se abre después de la revisión legal (§22.1, decisión 17). El formulario lo pregunta y, si la respuesta es no, deja el pedido en espera.
- **Usos de las revisiones (§20).** En un espacio institucional, los poemas son de alumnos de otro docente. Por defecto nada sale a promoción ni a investigación; sale solo con doble consentimiento:

$$
\text{uso}(x) \iff \text{acepta}(\text{autor}(x)) \,\wedge\, \text{acepta}(\text{titular}(s)).
$$

- **Aprobación previa.** El formulario no crea el espacio en el acto: lo aprueba Lisandro o un coordinador. Lleva un minuto y evita espacios falsos o comerciales disfrazados.

### 23.5 El formulario «Abrir un espacio»

| Campo | Ejemplo |
|---|---|
| Tipo | Universidad · Instituto o terciario · Taller independiente · Grupo independiente sin fines de lucro · Biblioteca o centro cultural · Proyecto de investigación |
| Institución o proyecto | Universidad Nacional de… |
| Curso o materia | Taller de escritura poética II |
| Responsable | nombre, correo institucional, rol (profesor, tallerista, investigador) |
| Alumnos estimados | 25 |
| Edad | todos mayores de 18: sí / no |
| Período | de marzo a julio de 2027 |
| Propósito | dos o tres líneas |
| Con fines de lucro | sí / no |
| Poemas fuera del espacio | cerrado · con vidriera (los poemas que cada alumno elija pueden ir al Ejemplario) |
| Portada | frase, trayectoria, espíritu de trabajo, qué poemas, nivel, edades, quiénes participan, reglas (§26) |
| Cómo se entra | solo con enlace · visible con pedido · visible y abierto (§26.3) |
| Condiciones | aceptación de las condiciones de uso |

Está en la maqueta (barra lateral, «Espacios › Abrir un espacio»; captura 13).

### 23.6 Dentro del espacio

- El docente invita por **enlace** o pegando una **lista de correos**.
- El docente queda como **coordinador** de su espacio: tiene abierta toda la escalera (§16) y ve el panel del grupo.
- Sus alumnos empiezan en «leer», como todos.
- Las herramientas, la Fuente y los convites comunes quedan a su alcance; lo que pasa en el espacio queda en el espacio, salvo lo que cada uno decida mostrar.

### 23.7 Lo que gana el Laboratorio

- **Visibilidad con firma.** Cada espacio dice «en El Convivio · Laboratorio del Poeta», y todas las herramientas que usan son del Laboratorio.
- **Demanda que llega sola.** Al pie, como en §19.8, un enlace discreto a mentorías y a «invitar a leer o dar un taller»: el docente que quiere más profundidad, o una clase puntual para su curso, encuentra cómo pedirla.
- **Investigación.** Una universidad que usa los operadores con sus alumnos es la puerta natural para proyectos conjuntos, tesis o publicaciones sobre la notación. Vale más que cualquier cuota.
- **Calidad del espacio común.** Docentes y estudiantes universitarios en la Fuente y en los convites elevan el nivel para todos.
- **Mentores.** Los docentes de esos espacios son candidatos naturales a la Mesa de mentores.

### 23.8 Cuándo

No en el piloto de febrero: el piloto prueba la Hoja con el grupo propio. Los espacios institucionales vienen después, cuando la base funcione. El formulario se puede publicar antes, desde enero de 2027, como **lista de espera**, para medir el interés.

### 23.9 Beneficios para docentes e investigadores

Lo que un docente o un investigador obtiene, sin costo, al abrir un espacio o al sumarse al Convivio:

1. **Un reservorio de casos de estudio.** Poemas con todas sus versiones, la Huella (por qué cambió cada cosa) y las intervenciones ancladas de lectores y mentores. Todo con permiso de los autores, que al entrar aceptan el uso para docencia e investigación (§20), siempre anónimo salvo la versión final entregada como tal.
2. **Material de proceso, no solo de producto.** Lo que la crítica genética busca en borradores y manuscritos (el antetexto) acá está ordenado, fechado y con las razones del autor. Es un material escaso: casi nunca se tiene el borrador, el cambio y el porqué juntos.
3. **Búsqueda por estructura.** Con la búsqueda estructural (§12.4) se elabora un corpus por recurso, operación, tiempo del método o nivel: «todas las supresiones de adjetivo en primeros versos», «poemas que cambiaron el final después de una pregunta».
4. **Exportación anonimizada** del corpus (tabla o JSON) para analizarlo con otras herramientas, con la constancia de consentimiento de cada caso.
5. **Citas estables.** Cada caso tiene enlace propio, fecha verificable (la cadena de la Huella, §11) y una cita lista en formato MLA (§19.2), como las fichas del Ejemplario.
6. **El corpus del propio curso.** En un espacio institucional, los poemas de sus alumnos forman un corpus propio, usable con el doble consentimiento de §23.4.
7. **Herramientas del Laboratorio** para sus clases: Revisar el poema y las demás aplicaciones de /start, la pauta de revisión (§21), el panel del grupo y los guiones de mentor.
8. **Un lugar para publicar lo que piensa y lo que investiga** (§24): notas breves y artículos, con comentarios anclados por párrafo, que se pueden publicar también, antes o después, en otro lugar.
9. **Pares.** La Mesa de mentores, los convites y las líneas de investigación (§13, §15): con quién discutir, con quién investigar, a quién invitar.
10. **Constancia.** Una constancia de coordinación del espacio o de participación en una línea de investigación, útil para el currículum académico.
11. **Visibilidad.** Perfil público con sus escritos y sus espacios; enlaces discretos para que lo inviten a leer, a dar un taller o a colaborar (§19.8).

Formalmente, el corpus disponible para investigación es

$$
\mathcal{C} = \{\, x \in \text{Huellas} \;:\; \textsf{investigación} \in \text{usos}(x) \,\}, \qquad
\mathcal{C}_s = \{\, x \in \mathcal{C} \;:\; x \in s \ \wedge\ \text{acepta}(\text{titular}(s)) \,\},
$$

donde $\mathcal{C}$ es el corpus común y $\mathcal{C}_s$ el de un espacio institucional $s$.

**Cuidado.** Si una universidad exige aprobación de un comité de ética para investigar con producciones de estudiantes, el Convivio no la reemplaza: aporta el registro de consentimiento de cada caso, que es lo que esos comités suelen pedir.

---

## 24. Escritos: el lugar de los pensamientos y los artículos

> Ubicación: sección nueva, porque sirve a todos (alumnos, mentores, docentes, investigadores) y no solo a los espacios institucionales. No reemplaza a otros lugares que ya existen: la diferencia está en la tabla de §24.2.

### 24.1 Qué es

Un espacio donde mentores, docentes, investigadores y poetas publican lo que van pensando sobre la escritura, con su nombre. Tiene dos formas:

- **Nota**: un pensamiento breve, una observación, un hallazgo de la semana. Unas pocas líneas.
- **Artículo**: un texto largo, con desarrollo, referencias y casos citados del corpus.

### 24.2 En qué se distingue de lo que ya existe

| Lugar | Qué guarda | De quién |
|---|---|---|
| Cuaderno de un proyecto (§15.4) | la bitácora fechada de una prueba o una línea de investigación | del proyecto |
| Wiki (§14.5) | respuestas acordadas a preguntas que se repiten | de la comunidad |
| Biblioteca (§15.5) | documentos de trabajo: apuntes, fichas, consultas a IA | compartida |
| Blog del sitio | lo que el Laboratorio publica hacia afuera | del Laboratorio |
| **Escritos** | el pensamiento firmado de una persona | **de su autor** |

### 24.3 Cómo funciona

- **Comentarios anclados por párrafo**, con el mismo mecanismo que el poema: un artículo se lee y se discute como una Hoja.
- **Versiones**: un artículo puede corregirse, y cada versión queda fechada.
- **Casos citados**: un artículo enlaza casos del corpus (§23.9); el caso muestra a su vez en qué escritos se citó.
- **Publicación retrospectiva o paralela**: el autor conserva todos los derechos. Puede publicar el texto en el Convivio antes de mandarlo a una revista, después de publicarlo en otro lugar (con el enlace a la publicación original), o en los dos a la vez. Elige la licencia: todos los derechos reservados, o Creative Commons sin uso comercial.
- **Del Escrito al sitio**: un Escrito puede pasar, con permiso del autor, al blog del Laboratorio o a la wiki.
- **Quién publica**: en el piloto, solo mentores y docentes; después, cualquiera desde la etapa «compartir» de la escalera (§16).

---

## 25. Mapa de los documentos

> Ubicación: al final, porque describe todos los documentos, este incluido.

La información se organiza en tres niveles, como un libro con su índice general y sus separatas:

| Nivel | Documento | Para quién | Qué contiene |
|---|---|---|---|
| **Base** | `docs/modelo-conceptual.md` | Lisandro y quien construya la aplicación | toda la información: modelo, decisiones, justificaciones. Nada se borra de acá; se reubica |
| **Manual** | `docs/manual-del-laboratorio.md` | Lisandro | cómo operar El Convivio: qué decidir, qué aprobar, qué revisar, en qué orden |
| **Procedimiento** | `docs/piloto-procedimiento.md` | Lisandro | las etapas, del mostrar la maqueta a los espacios institucionales |
| **Cuadernillos** | `docs/cuadernillo-participantes.md` (y su PDF) | alumnos de los talleres, miembros de la membresía y todos los que participan | cómo se usa, en lenguaje simple: lo común en el cuerpo y las diferencias en recuadros («Si sos alumno de un taller», «Si sos miembro», «Si llegaste por el enlace de un espacio»). Reemplaza al cuadernillo para alumnos del piloto, que lo decía solo para alumnos |
| | `docs/cuadernillo-docentes.md` | docentes e investigadores | qué ofrece un espacio, cómo se abre, qué se puede investigar y publicar |
| | (más adelante) cuadernillo para mentores | mentores | panel, pauta, guiones, revisión a pedido |

Hay **un solo cuadernillo para participantes** y no uno por tipo de usuario: un cuadernillo «para alumnos» le dice a un miembro que no es para él, aunque casi todo le sirva; y dos cuadernillos casi iguales terminan diciendo cosas distintas cuando se actualiza uno y el otro no. Se decidió el 19 de diciembre de 2026 (decisión 28).

Regla: los cuadernillos y el manual **toman** de la base y nunca dicen algo que la base no diga. Si algo cambia, cambia primero en la base.

---

## 26. Portada, enlace y directorio de espacios

> Ubicación: sección nueva al final, para no cambiar la numeración. Amplía §23 (espacios institucionales) y vale también para grupos independientes sin fines de lucro y para los espacios del propio Laboratorio. Nombre: se mantiene **espacio** para lo que abre un docente o un particular, porque **Grupo** ya nombra los canales internos (decisión 2 y §2); en la conversación se lo puede llamar «sala» sin problema.

### 26.1 La idea

Cada espacio tiene una **portada**: la puerta del taller, con su cartel. Cuenta quién lo coordina, qué se hace adentro y cómo se pide pasar. La portada sirve para dos cosas: que el coordinador **comparta su espacio** con un enlace, y que quien navega el Convivio **encuentre** espacios que le interesen y pida entrar.

### 26.2 Qué tiene una portada

| Parte | Contenido | Ejemplo |
|---|---|---|
| Coordinador | nombre, foto, **una frase** propia, trayectoria en una o dos líneas, enlace a su perfil | «Escribir es decidir; revisar es saber por qué decidiste.» |
| Propósito | para qué existe el espacio | Llevar cada poema a una versión que el autor pueda defender verso por verso. |
| Espíritu de trabajo | el tono, el ritmo, lo que se valora | Cálido y exigente a la vez. Se celebra el riesgo, se discute el cliché. |
| Qué poemas | etiquetas | poemas de amor, verso libre, traducción, prosa poética |
| El grupo | nivel, edades, quiénes participan (pertenencia institucional o comunidad), ritmo, idioma, cupo | universitario · 18 a 30 · estudiantes de Letras · semanal · 9 lugares libres |
| Reglas | tres a cinco reglas de convivencia y de trabajo | Cada comentario se ancla a una palabra o a un verso. |
| Muestra (opcional) | poemas que sus autores eligieron mostrar (vidriera) | — |

La portada es pública: la ve quien tiene el enlace o quien navega el directorio. **El interior no**: poemas, Hojas y conversación son solo de los miembros.

### 26.3 Tres formas de entrar

| Forma | ¿Aparece en el directorio? | Cómo se entra |
|---|---|---|
| **Solo con enlace** | no | con el enlace que comparte el coordinador |
| **Visible, con pedido** | sí | se aceptan las reglas, se escribe una presentación breve y el coordinador aprueba, rechaza o escribe para conversar |
| **Visible y abierto** | sí | se aceptan las reglas y se entra, hasta completar el cupo |

Por defecto, un espacio institucional empieza como **solo con enlace** (es un curso con sus alumnos); el coordinador puede cambiarlo cuando quiera.

### 26.4 El enlace

Cada espacio tiene un enlace propio, del tipo `laboratoriodelpoeta.com/convivio/e/nombre-del-espacio`. El enlace:

- muestra la portada a cualquiera, con o sin cuenta (quien no tiene cuenta se registra desde ahí);
- da acceso **solo a ese espacio**, nunca a otros;
- se puede **renovar** (el anterior deja de funcionar), tener **vencimiento** o **límite de usos**.

Formalmente, una invitación es $i = (s,\ \text{vence},\ \text{usos})$ y

$$
\text{acceso}(u) = \{\, s \;:\; u \in M_s \,\}, \qquad
\text{usar}(i, u) \;\Rightarrow\; M_s \leftarrow M_s \cup \{u\} \ \text{ y nada más.}
$$

Entrar a un espacio no abre ningún otro: el acceso de cada persona es exactamente el conjunto de espacios de los que es miembro.

### 26.5 El directorio «Explorar espacios»

- Lista los espacios visibles (con pedido o abiertos), con su tarjeta: nombre, institución, coordinador, frase, etiquetas, nivel, edades, ritmo, forma de entrada y lugares libres.
- Se filtra por **qué poemas**, nivel, edades, idioma, modalidad, institución y lugares libres.
- Desde la portada: «Pedir ingreso» (o «Entrar al espacio» si es abierto), «Compartir este espacio» y, en gris al pie, «Escribirle al coordinador» para preguntar antes.

### 26.6 El pedido de ingreso

$$
\text{visitante} \xrightarrow{\ \text{acepta reglas}\ } \text{pedido} \xrightarrow{\ \text{presentación}\ } \text{coordinador} \xrightarrow{\ \text{aprueba}\ } \text{miembro (etapa «leer»)}
$$

- El coordinador ve los pedidos con la presentación y el perfil del visitante; puede aprobar, rechazar con un mensaje amable o escribirle.
- Quien entra empieza en la etapa «leer» de la escalera (§16), como todos.
- Un espacio lleno no recibe pedidos, pero puede guardar una **lista de espera**.

### 26.7 Cuidados

- **La portada pasa por la aprobación del espacio** (§23.4): el Laboratorio revisa que la descripción sea veraz y que no sea una publicidad comercial disfrazada.
- **Edades**: se describe el rango del grupo, no la edad de cada persona; mientras los espacios sean solo para mayores de 18 (§23.4), ninguna portada puede ofrecerse a menores.
- **Pertenencia**: se describe por institución, comunidad o interés (estudiantes de Letras, vecinos de la biblioteca, traductores). No se piden ni se publican datos sensibles de las personas.
- **Denuncia**: cada portada tiene un enlace discreto para avisar al Laboratorio si algo no corresponde.

### 26.8 Por qué conviene

- El docente tiene una **portada propia** con su perfil: es su vidriera dentro del Convivio y una forma de sumar participantes.
- Quien navega encuentra un grupo **a su medida** (por tipo de poemas, edad, ritmo), lo que mejora la permanencia.
- El Convivio deja de ser un conjunto de aulas cerradas y se vuelve un lugar de encuentro, sin perder la privacidad de lo que pasa dentro de cada espacio.
- Para el Laboratorio, cada portada lleva su firma («en El Convivio · Laboratorio del Poeta»), y el directorio muestra la variedad de lo que se hace con sus herramientas.

En la maqueta: «Espacios › Explorar espacios» (captura 14) y la portada de cada espacio (captura 15). El formulario «Abrir un espacio» (captura 13) suma los campos de la portada y la forma de entrar.

