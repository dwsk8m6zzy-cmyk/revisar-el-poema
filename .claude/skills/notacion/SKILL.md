---
name: notacion
description: Convenciones de notación aprobadas del Laboratorio del Poeta (RAE, ISO, MLA, lingüística, métrica, retórica, semiótica). Usar siempre que se agregue o cambie un signo, una marca del lápiz, una línea del Registro, un texto del PDF, una cita o una fecha en Revisar el poema, o cuando se escriba notación formal sobre un poema.
---

# Notación del Laboratorio del Poeta

Aprobada por la persona el 16-12-2026. El documento de referencia es «Normas y convenciones de notación · Laboratorio del Poeta» (Google Docs, carpeta «Formatos aprobados»); el diseño de la herramienta, `docs/DISENO.md`. Si algo de acá no coincide con ellos, rigen ellos: avisá y corregí esta skill.

## Principio

Primero la norma o la convención que ya existe. Lo propio del Laboratorio se agrega solo donde no hay nada, y se declara como propio. **Ningún signo se usa con un sentido distinto del que ya tiene en una norma o disciplina.** Antes de proponer un signo nuevo, buscá si ya significa otra cosa (AFI, métrica, lógica, ISO 80000-2) y, si choca, proponé otro.

## Orden de las fuentes

Si dos fuentes no coinciden, rige la de más arriba.

1. RAE y ASALE: Ortografía (2010), Nueva gramática, Glosario de términos gramaticales (2019), Libro de estilo (2018), Diccionario panhispánico de dudas.
2. Ortotipografía editorial en español: Martínez de Sousa.
3. ISO: 80000-2:2019 (signos matemáticos y lógicos), ISO/IEC 10646 (Unicode), 5776:2022 y UNE 54051:2016 (corrección de textos), 8601-1:2019 (fechas), 690:2021 (referencias), 639 con BCP 47 (lenguas), 24612:2012 (anotación separada del texto: es el modelo de datos), 24617 (anotación semántica). TEI P5 para exportar verso y edición genética.
4. Disciplinas: lingüística, AFI, métrica española (Navarro Tomás, Quilis, Domínguez Caparrós), retórica (cuadripartita ratio; Grupo μ), semiótica (Peirce, Saussure, Hjelmslev, Greimas, Jakobson), narratología (Genette).
5. Citas y referencias: **MLA**, con la ortotipografía de la RAE.
6. Notación propia del Laboratorio.

## Ortotipografía

- Comillas « » primero, “ ” dentro, ‘ ’ para un significado.
- Versos en una línea: « / »; cambio de estrofa: « // ». Omisión: […].
- Cursiva para títulos de libros; comillas para títulos de poemas.
- Verso: v. 3, vv. 3-5 en el PDF y los materiales; v3 en la herramienta, por espacio.
- Conceptos y temas en versalitas: LA VIDA ES UN VIAJE. En Revisar el poema, los nombres de Concepto (sobre la palabra, recuadro, conexión) van en versalitas sobre el poema; en el Registro, en texto plano entre paréntesis: `v1 titulillo (anáfora): «Bajo»`.
- Fechas: 2026-12-16 en los datos (ISO 8601); 16-12-2026 o 16 de diciembre de 2026 a la vista.
- Cita de una revisión (MLA 9 con la ortotipografía de la RAE; `js/cita.js`): Apellido, Nombre. «Título». Poema inédito, revisado por Mentor, sesión de mentoría, avance n, Laboratorio del Poeta, 16 de diciembre de 2026. Va al pie, bajo «Obra citada».
- Términos de la génesis (16-12-2026): **avance** es cada estado del texto en su génesis, escrito o mental (recordado, presente o proyectado); el avance escrito corresponde al «estado» de la crítica genética (Grésillon; Lois). **Variante**: diferencia puntual entre dos avances. **Versión**: reescritura global (el mismo poema como haiku y como soneto). No usar «estado» para esto: en la teoría del Laboratorio, «estado» es el estado narrativo. Cada guardado en la app es un avance numerado.

## Tres capas que no se mezclan

1. **Diagnóstico lingüístico**: `*` no satisface la norma, `#` anomalía de sentido (sin juicio: en un poema puede ser un acierto), `%` variación regional o de registro. `?` y `??` dudoso.
2. **Juicio estético** del mentor o del autor: `✓` funciona, `✗` no funciona, `?` a revisar.
3. **Marca sobre el texto**: el resultado de una acción basada en ese juicio (operaciones de la retórica, signos de corrección de la ISO 5776).

Nunca uses `*` para un juicio estético ni `✗` para la agramaticalidad. Las marcas de las capas 1 y 2 van como en lingüística: arriba a la izquierda de la palabra, en tamaño de exponente; para un verso, inmediatamente antes de su primera letra.

## Signos de las puntas (en el orden de Peirce)

| Grupo | Signo | Unicode | Nota |
|---|---|---|---|
| forma | barra, doble barra | ⊣ U+22A3, ⫤ U+2AE4 | En el Registro. No usar \| ni ‖: son pausa (AFI), cesura (métrica). Condiciones |
| forma | media, dos copetes | ⇀ U+21C0, ⇉ U+21C9 | Habilitante, favorecedora |
| forma | transición | ≻ U+227B | Uve ondulada, dibujada entre ≻ y ⊱ como una uve manuscrita: los brazos salen de la punta en diagonal y se doblan hacia afuera (16-12-2026). Pasa a otro estado temporal, hacia atrás o hacia adelante; la misma entidad, otro tiempo. En texto, ≻ («sucede a»): el orden es el del paso que marca la línea, no la cronología del relato |
| forma | transformación | ↦ U+21A6 | Atajo (16-12-2026): la entidad pasa a ser otra. Cabeza de vértice y cola corta en el origen. Barra en el origen con vértice al final es la misma figura y se lee igual, ↦: una forma, un sentido. Mismo signo que la sustitución de los operadores, en otro nivel (el mundo, no el texto) |
| forma | (orden) | | Progresión de las formas: condiciones; transición (el tiempo); dilema y seleccionar (la elección); transformación (el mapeo); cambiar (la incidencia, ya en la materialidad); crear |
| forma | dilema, seleccionar | < U+003C, ⫝ U+2ADD | Dilema: la uve al revés, abierta hacia adelante, dos brazos (bifurcación). Seleccionar (16-12-2026): un semicírculo perfecto, como el dilema al revés (la C invertida), con la línea al centro de su lomo (elige, accede); en texto, ⫝. En lógica de modelos ⫝ es la independencia sin bifurcación; acá solo se usa como cabeza, dentro del Registro |
| forma | vértice, doble vértice | > U+003E, » U+00BB | Cambiar, crear (16-12-2026; no «causa»: puede ser motivo, razón o fuerza; es una incidencia sobre algo que ya está). Crear produce un estado nuevo; en el Registro el vértice final se escribe → |
| tensión | sube, baja | ↑ U+2191, ↓ U+2193 | Repetibles hasta 3 |
| densidad | abstracto, saturación, concreto | ○ U+25CB, ⊙ U+2299, ● U+25CF | Reservados para densidad; la métrica usa ó / o y ˈ |
| valor | positivo, negativo | ⊕ U+2295, ⊖ U+2296 | |
| relevancia | alta, baja | ▲ U+25B2, ▼ U+25BC | Sin relevancia = no poner nada |
| norma | * # % | U+002A, U+0023, U+0025 | Capa 1 |
| juicio | ✓ ✗ ? | U+2713, U+2717, U+003F | Capa 2 |
| tema | letras, números, ··· | | ··· = fuera de tema |

Operadores propios de la revisión (17-12-2026; tabla completa en `docs/DISENO.md`, «Operadores»): expansión 𝆒 U+1D192 y condensación 𝆓 U+1D193 (horquillas de la notación musical, crescendo y decrescendo; nunca < >, que son el dilema y el vértice), integración ⋈ U+22C8 (reunión del álgebra relacional; nunca ∈, pertenencia en ISO 80000-2).

El orden de dibujo y de escritura sigue esta tabla. Los signos están en `js/heads.js` (`GROUPS`, `GLYPH`); los dibujos, en `js/pencil.js` (`ICON`, `glyph`).

## Notación formal en el Registro

- Anidación: superíndice para el nivel, subíndice para el tema, como en un corchete rotulado: `[_{A} ↑ v1 … v4 ↓]^0` se ve como $[_{A}\ \uparrow\ v_1 \ldots v_4\ \downarrow]^{0}$. El tema sale del inicio; si no tiene, del final o del medio. Con tema al inicio y al final, el del final queda en su punta: transición $A \to B$. Ver `formal` en `js/nest.js`; el render de `^n` y `_{…}` está en `js/render.js` (`sups`).
- Palabras del poema entre « », siempre: son cita textual.
- Un cambio de texto se escribe como en el aparato crítico de la ecdótica, lema ] variante (17-12-2026): «está» ] «duerme»; lo suprimido, «testigos» ] om.; lo agregado, con su palabra vecina, «riega» ] «riega despacio». Solo lo que cambió, no el verso entero. En pantalla, lo tomado va tachado en gris y lo que quedó a su lado, como en un manuscrito corregido. Nunca → para «pasa a»: → es el vértice final de crear y la transición. Para el alumno (devolución), en palabras: «está» pasa a «duerme».
- Corte entre versos: continuo = seguro, cortado = podría no estar, punteado = a evaluar.
- Retórica: las operaciones son adición, supresión, sustitución y permutación (cuadripartita ratio), por nivel del Grupo μ (metaplasmo, metataxis, metasemema, metalogismo). Negación, corte y unión son operadores propios, declarados.
- Semiótica y narratología, con su notación de origen: cuadrado semiótico S1, S2, S̄1, S̄2; programa narrativo PN = F [S1 → (S2 ∩ Ov)]; frecuencia de Genette 1R/1H, nR/1H, 1R/nH.

## Cómo agregar o cambiar un signo

1. Buscá si ya existe en una norma o disciplina; si existe, usalo con ese sentido.
2. Si no existe, elegí un carácter Unicode que no choque y declaralo como propio, con nombre, código y sentido.
3. Agregalo en `js/heads.js`, su dibujo en `js/pencil.js`, su nombre en `js/i18n.js` (es y en), su línea en `docs/DISENO.md` y una prueba en `tests/unit/`.
4. Si cambia una convención aprobada, preguntá antes a la persona, y después actualizá esta skill, `docs/DISENO.md` y el documento de Normas.
