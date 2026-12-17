# La Sala — modelo conceptual

*Espacio de conversación de Laboratorio del Poeta, dedicado solo a la poesía. Borrador 0.1, diciembre de 2026.*

> Nombre de trabajo: **La Sala**. La página del Campus ya habla de «la sala de al lado», y la Mesa dice de sí misma: «No es una conversación». La Sala es la conversación que la Mesa deja fuera: el lugar donde el poema se discute antes de llegar a la Mesa.

---

## 0. Tesis

En Slack, Discord, Circle o Skool la unidad mínima es **el mensaje**: el poema queda pegado como texto y la conversación corre por debajo de él. En La Sala la unidad mínima es **el poema**: la conversación se engancha al poema, a sus versos y a sus palabras, y sigue al poema de una versión a la siguiente.

Una analogía: en un chat el poema es una foto que se pasa de mano en mano. En La Sala el poema está sobre la mesa y cada uno señala con el dedo una parte de él.

$$
\textbf{Chat:}\quad \text{Conversación} \supset \text{Poema}
\qquad\qquad
\textbf{La Sala:}\quad \text{Poema} \supset \text{Conversación}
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

### 1.6 El Registro

Entre dos versiones queda una entrada del Registro:

$$
R_k = \big(\, \delta_k,\; E_k,\; \rho_k \,\big)
$$

- $\delta_k = \mathrm{diff}(P_k, P_{k+1})$: lo que cambió, expresado como una sucesión de operadores de $\Omega$.
- $E_k \subseteq \{e\}$: las enmiendas aceptadas, con su autor (procedencia).
- $\rho_k$: la razón del autor, en una línea («Por qué cambié esto»).

La composición del Registro reconstruye el proceso compositivo entero:

$$
P_n = (\delta_{n-1} \circ \cdots \circ \delta_1 \circ \delta_0)(P_0).
$$

Eso es lo que hoy muestra el *Antes y después* de la portada, pero generado por el sistema y con todos los pasos intermedios.

**Principio de autoría:** solo el autor del poema produce versiones. Las enmiendas de otros son propuestas; el autor las acepta, las modifica o las descarta. La herramienta lo hace visible: «No estás recibiendo correcciones de tus poemas. Estás aprendiendo a entender cómo se componen, para decidir vos».

---

## 2. Espacios

| Espacio | Qué contiene | Analogía |
|---|---|---|
| **Sala** (canal) | un grupo, un taller o una cohorte | el aula |
| **Mesa de poema** (hilo) | un poema, sus versiones, sus intervenciones | el poema sobre la mesa |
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
 Registro v2→v3: ↦ verso 4 «gritan» → «sale de»
 «Quería que el amor se moviera, no que hiciera ruido.»
```

---

## 3. Roles y permisos

$$
\text{Rol} = \{\ \textsf{alumno},\ \textsf{mentor},\ \textsf{editor},\ \textsf{lector}\ \}
$$

| | publicar poema | intervenir | enmienda | marcar recurso | cerrar Mesa | Ejemplario |
|---|---|---|---|---|---|---|
| alumno | sí | sí | sí | sí | su poema | leer y proponer |
| mentor | sí | sí | sí | sí, y validar marcas | cualquiera de su sala | editar |
| editor | sí | sí | sí | sí | — | proponer para publicación |
| lector | no | lectura y pregunta | no | no | — | leer |

El editor tiene una acción propia: **seleccionar para publicación** (una antología, la Mesa del sitio, una revista). Así se conecta La Sala con la Mesa pública: «Entra cuando el alumno dice que sí».

---

## 4. La dinámica: el ciclo de una Mesa

$$
\textsf{Presentar} \to \textsf{Leer} \to \textsf{Marcar} \to \textsf{Proponer} \to \textsf{Reescribir} \to \textsf{Registrar} \to (\textsf{Leer} \mid \textsf{Cerrar})
$$

Corresponde a los tres tiempos del método:

| Tiempo | Paso de la Mesa | En La Sala |
|---|---|---|
| Improvisar | Presentar | el poema llega desde la Pizarra o desde cero |
| Componer | Leer, Marcar, Proponer | las intervenciones ancladas |
| Revisar | Reescribir, Registrar, Cerrar | versiones y Registro |

### Reglas de juego (la diferencia frente a un chat genérico)

1. **Lectura a ciegas.** Las primeras lecturas de un poema se escriben sin ver las de los demás; se revelan juntas al cabo de un plazo o cuando hay $N$. Evita que la primera opinión condicione a todos.
2. **Una decisión por vez.** El autor puede tener abierta una sola pregunta para la sala («¿qué hago con el verso 3?»). Enfoca la conversación.
3. **Dar antes de recibir.** Para presentar un poema hay que haber intervenido en $N$ Mesas ajenas. Es la regla de las mastermind, aplicada sola.
4. **Sin enmienda sin operador.** Toda propuesta de cambio lleva su operador de $\Omega$.
5. **El autor cierra.** La Mesa se cierra con una versión final y una línea de Registro; puede pasar entonces a la Mesa pública.

### Métrica de aprendizaje (no de popularidad)

En lugar de «me gusta» y puntos genéricos, el perfil acumula lo que la persona sabe hacer:

$$
\mathrm{Competencia}(u) = \Big( \#\{c : \text{autor}(c)=u,\ \mu(c)=m\} \Big)_{m \in M}
$$

es decir, qué recursos $m$ sabe nombrar en poemas ajenos, y qué operadores usa en los propios ($\delta_k$ de sus Registros). Es un mapa del oficio, no un ranking.

---

## 5. Integración con las herramientas del Laboratorio

| Herramienta | Uso desde La Sala |
|---|---|
| **Revisar el poema** | botón «Abrir en Revisar el poema»: el poema viaja con su versión; vuelve con las marcas convertidas en intervenciones ancladas de tipo *marca* |
| **Permutar / Combinar palabras** | genera variantes de un verso; cada variante entra como enmienda ($\leftrightarrow$, $\mapsto$) |
| **Cinco marcas** | vocabulario cerrado del tipo *marca* |
| **Tarjetas / Frases** | enlazables como *referencia* en una intervención |
| **Hipótesis** | plantilla del tipo *hipótesis* |
| **Una figura / Antes y después** | se generan del Registro de una Mesa cerrada |
| **Mesa (pública)** | destino de los poemas cerrados con consentimiento |
| **Escritorio en Notion** | exportación de la Mesa cerrada a la página del alumno |

El contrato entre La Sala y las herramientas es uno solo:

$$
\textsf{herramienta} : (P_k,\ \alpha) \longrightarrow \{\, c_1, \dots, c_r \,\}
$$

recibe el poema y un ancla, y devuelve intervenciones ancladas. Con ese contrato cualquier herramienta nueva del Laboratorio se enchufa sin rediseñar nada.

---

## 6. Perfil del poeta

- Obra: poemas cerrados (con su Registro, si el autor lo hace público).
- Autores favoritos y lecturas actuales.
- Ejemplario personal: poemas ajenos anotados.
- Mapa de oficio (§4).
- **En el perfil del mentor**: «Contratar mentoría», «Invitar a leer», «Invitar a dar un taller». Cada botón abre una solicitud con calendario (Calendly o el calendario del sitio) y queda como Mensaje directo.

Esto vuelve La Sala un canal de ingresos del Laboratorio y de otros mentores que se sumen (modelo de *marketplace* moderado).

---

## 7. Diferencia comparativa

| | Slack / Discord | Circle / Skool | Google Docs | Genius | Foros de taller | **La Sala** |
|---|---|---|---|---|---|---|
| Unidad mínima | mensaje | publicación | documento | letra publicada | publicación | **poema versionado** |
| Comentario anclado a palabra | no | no | sí | sí | no | **sí** |
| Versiones con razón del cambio | no | no | historial sin razón | no | no | **Registro** |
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

La Sala es, en una frase, **un pull request para poemas, dentro de una comunidad de taller, con una gramática de cambio propia**.

---

## 8. Alcance de una primera versión

**Dentro**

1. Una Sala por grupo (invitación por enlace, como hoy el Campus).
2. Mesa de poema: publicar, versionar, intervenir anclado a palabra o verso.
3. Tipos de intervención y enmiendas con operador.
4. Transporte de anclas y Registro.
5. Lectura a ciegas.
6. Botón «Abrir en Revisar el poema» (ida y vuelta).
7. Perfil básico con los tres botones del mentor.

**Fuera, por ahora**

- Mensajes directos libres, llamadas, notificaciones complejas.
- Mapa de oficio (se calcula después, cuando haya datos).
- Marketplace con varios mentores.

**Insertar en laboratoriodelpoeta.com:** una ruta propia (`/sala`) dentro del mismo sitio, que ya usa React; mejor que un `iframe`, porque comparte sesión, estilos y el modo noche.

---

## 9. Tres modos de uso

La Sala no es solo un canal de grupo. Tiene tres modos, y los tres trabajan sobre el mismo objeto: el poema con su Registro.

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
\underbrace{R^A,\ R^B,\ \mathrm{PDF}}_{\text{4. registro}}
$$

- $\circlearrowleft$ es la autorrevisión, $\|$ significa en paralelo y $\rightarrow$ es revisar el poema del otro.
- En la fase 1 cada uno elige una herramienta del Campus y trabaja su propio poema.
- En las fases 2 y 3, el que hace de mentor recibe un **guion de mentor** (qué preguntar y en qué orden). Así aprende también a enseñar, que es la otra mitad del Laboratorio («Quiero enseñar a escribir»).
- **Edición colaborativa con mano prestada:** los dos ven el poema y los cursores en tiempo real, pero lo que escribe el invitado entra como enmienda pendiente, con su operador, y el autor la acepta con un toque. Se edita a la vez sin perder la autoría.
- Al cerrar, cada uno descarga el PDF: versión inicial, versión final, enmiendas con su autor y la línea del Registro.
- Puede haber audio o video (una llamada) o ser solo por escrito.

### 9.3 Modo Bolsa (asíncrono, cuando hay tiempo libre)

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
| Bolsa | «Tu poema fue tomado» · «Llegó una entrega» |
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
9. **Antes y después automático:** del Registro salen el PDF y la lámina, listos para la Mesa pública o para Instagram, con consentimiento.
10. **Sin «me gusta».** Solo intervenciones que enseñan algo, y un mapa de oficio en lugar de un ranking.
11. **Tres niveles de privacidad por poema:** borrador (solo yo), sala (mi grupo), público (la Mesa). El poema inédito no circula fuera de donde el autor decidió.
12. **La IA como herramienta y no como participante:** puede devolver marcas o hipótesis firmadas como «herramienta», pero nunca reescribe el poema ni habla en nombre de un compañero.

---

## 11. Preguntas abiertas

1. ¿La Sala reemplaza al Escritorio en Notion o lo alimenta?
2. ¿Pago: incluida en la membresía de USD 15, o un nivel aparte?
3. ¿Hay lectores externos (público) o es siempre cerrada?
4. ¿La IA interviene? Si lo hace, propongo que solo como herramienta del §5 (devuelve marcas e hipótesis firmadas como «herramienta»), nunca como un participante más.
5. ¿Las enmiendas aceptadas dan crédito visible en la versión final, o solo en el Registro?
