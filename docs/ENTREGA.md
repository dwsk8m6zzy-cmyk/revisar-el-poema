# PDF de entrega: el modelo de devolución

Pedido de la persona (16-12-2026): la entrega de un poema no es solo el antes y el después, sino una devolución completa. Debe decir qué corregir y también qué ejercicios hacer a partir de eso. El formato mezcla los documentos que compartió, y el PDF que se guarda debe seguirlo exactamente.

Fuentes del formato:
- «Plantilla comparada» (Drive): «Revision Semilla.html» y «Revision Kilometros.html». Las dos usan la misma hoja de estilos; sus medidas se copian tal cual.
- `semilla.pdf` del sitio.
- El PDF de la versión de Grok («trayectoria.pdf»: revisión detallada, tres niveles, qué se decide).
- El *Kit de inicio poético*: Outfit y amarillo; Checklist de diez bloques; Cuaderno de trabajo; Revisiones por rondas; «Cómo leer las marcas».
- «Dispositivos visuales de revisión poética»: antes → después → fundamento; trayectoria $T_0 \xrightarrow{\varepsilon_1} T_1$; cuadro de decisiones.
- «Protocolo integral de feedback»: nueve fases; no más de tres prioridades; describir antes de prescribir.

Ejemplo completo:
- datos: `docs/entrega/semilla.mjs`;
- vista: `docs/entrega/semilla.html`;
- código: `js/entrega.js`.

## El modelo

Una entrega es la tupla
$$\mathcal{E} = \langle T_0,\ T_n,\ N,\ L,\ D,\ P,\ F \rangle$$
donde:
- $T_0, T_n$: el primer avance y el último;
- $N = (\nu_1, \dots, \nu_k)$: las notas, cada una $\nu_i = \langle \text{recurso}, \text{lugar}, \text{operador}, \text{texto}, \text{utilidad}, b_i \rangle$, con $b_i \in \{1, \dots, 10\}$ un bloque de la checklist del Kit;
- $L$: la lectura devuelta;
- $D = \langle C, M, R \rangle$: conservar, modificar, revisar antes de decidir;
- $P$: el plan de reescritura;
- $F$: la ficha de progreso.

**Puente entre corregir y ejercitar.** Cada nota cae en un bloque, y cada bloque tiene un ejercicio:
$$\beta : N \to \{1,\dots,10\}, \qquad \eta : \{1,\dots,10\} \to \text{Ejercicios}.$$

Si el mentor no elige el bloque, lo sugiere el operador del Registro:

| Operador | Bloque sugerido |
|---|---|
| supresión | 9 Cortes |
| adición | 1 Imagen |
| sustitución | 1 Imagen |
| negación | 2 Paradoja |
| corte de verso | 4 Ritmo |
| unión de versos | 4 Ritmo |
| puntuación | 4 Ritmo |
| permutación | 6 Claridad |
| traslado | 6 Claridad |

Las prioridades son los bloques con más notas (en un empate, el de la primera nota), como mucho tres (Protocolo):
$$\Pi = \operatorname{top}_3 \bigl( b \mapsto |\beta^{-1}(b)| \bigr), \qquad P.\text{ejercicios} = \eta(\Pi).$$

Así la devolución queda trazable: cada ejercicio dice «Por las notas 1, 6» y remite al Kit.

## Las páginas

**Parte I · Revisión.** En Latin Modern, con la plantilla «Revisión comparada» exacta.

Medidas (1 rem = 12 pt):
- tamaños: título 17 pt, subtítulo 10, titulillos 14, poema 12, notas 11, pie 9, números 8;
- página A4, márgenes de 2,5 cm a los lados;
- subrayados: gris `#999` en el antes, amarillo `#f5d60d` en el después.

| Página | Contenido | Sale de |
|---|---|---|
| 1. Revisión | Título, «Mentoría individual», Antes / Después numerados con subrayados, Notas explicativas (recurso en cursiva, lugar, texto y, si hay, «Utilidad»), oración de cierre | Antes y después: los avances. Notas: el Registro de operaciones y de fundamentos, que el mentor completa |
| 2. Lectura y decisiones | Lectura devuelta (80 a 120 palabras, primera persona; Protocolo, fase 3); trayectoria $T_0 \to T_1 \to \dots$ con las operaciones de cada paso; Qué se decide: Conservar / Modificar / Revisar antes de decidir; Obra citada (MLA) | Lectura y decisiones: el mentor. Trayectoria: los avances guardados. Cita: `js/cita.js` |

**Parte II · Para seguir.** En Outfit y amarillo, como el Kit, sobre papel `#fbfaf7`.

| Página | Contenido | Sale de |
|---|---|---|
| 3. Tu plan de reescritura | Objetivo en una oración; dos o tres ejercicios del Cuaderno aplicados al poema propio, con renglones; lectura modelo con pregunta guía; criterio de logro y fecha | Ejercicios: $\eta(\Pi)$, automático, editable. Objetivo, lectura y criterio: el mentor |
| 4. Checklist y decisiones | Cómo leer las marcas; los bloques de $\Pi$ con sus casillas; Nota de decisiones (cada sugerencia: adoptada, adaptada o rechazada, y por qué) | Automático; la tabla la completa el alumno con su próximo avance (Protocolo, fase 7) |
| 5. Ficha de progreso | Fecha y texto, prioridades, patrón recurrente con su notación formal, recurso incorporado, próximo objetivo | Prioridades: automático. Lo demás: el mentor |

Reglas:
- Las páginas 2 y 5 aparecen solo si tienen contenido.
- Las notas no llevan los chips de bloque, para no alterar la plantilla; la relación se lee en la Parte II.
- El patrón de la ficha se escribe en notación formal, con la de `docs/DISENO.md`. Por ejemplo, la supresión aplicada: $\tau_{n+1} = \tau_n \setminus (\mathit{Adj}_{emo} \cup \mathit{Conect}_{expl})$.

## Ejercicios por bloque

Del Cuaderno de trabajo y la Checklist del Kit, en `EJERCICIOS` de `js/entrega.js`:

| Bloque | Ejercicio | Del Kit |
|---|---|---|
| 1 Imagen | De lo abstracto a lo concreto | Cuaderno 2 · 2 |
| 2 Paradoja | Una paradoja de todos los días | Cuaderno 1 · 3 |
| 3 Verbos | Cambiá el «es» | Cuaderno 2 · 5 |
| 4 Ritmo | Dos cortes para una oración | Cuaderno 3 · 1 |
| 5 Rima | La palabra verdadera | Checklist 5 |
| 6 Claridad | Tu poema en una oración | Cuaderno 2 · 1 |
| 7 Impacto | Tus raíces | Cuaderno 1 · 2 |
| 8 Lo obvio | Sugerir en lugar de nombrar | Checklist 8 |
| 9 Cortes | Sacar la explicación | Revisiones, ronda 4 |
| 10 Voz alta | Lectura final en voz alta | Checklist 10 |

## En la aplicación (pendiente, paso 3 del orden de trabajo)

1. **«Entregar»** (botón de Drive) abre una hoja previa con lo que falta escribir:
   - lectura devuelta;
   - utilidad de cada nota;
   - decisiones;
   - objetivo, lectura modelo, criterio;
   - patrón.

   Todo se puede dejar vacío; la página correspondiente no sale.
2. El PDF se produce en el navegador, sin servidor, y se sube a la carpeta compartida del alumno en lugar del .txt.
3. El documento guarda lo que el mentor escribió (`doc.entrega`). En la próxima entrega, la ficha anterior y la Nota de decisiones del alumno se leen junto con la nueva.

Dudas de notación:
- La plantilla aprobada escribe «vv. 1–2» con raya corta (–).
- La skill de notación dice «vv. 3-5» con guion.
- Mientras la persona no decida, se respeta la plantilla.
