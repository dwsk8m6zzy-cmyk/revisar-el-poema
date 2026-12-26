# Partitura (prototipo)

Revisar un borrador como se edita una canción por pistas: el tiempo va de izquierda a derecha, una columna por sílaba, y cada capa del poema tiene su carril (*carril* en la pantalla, donde se trabaja; *capa* en la teoría). Es un experimento separado de Revisar el poema; toma de allí la paleta, las tipografías y el vocabulario.

**Qué se quiere probar.** Si al cambiar una palabra el poeta mira los otros carriles y eso influye en su decisión.

| Carril | De dónde sale |
|---|---|
| Palabras | el poema; cada verso guarda su original y sus variantes |
| Métrica | automática (sílabas, sinalefas, acentos); el poeta corrige |
| Sonido | automática: ecos de consonantes, vocales tónicas y rimas, en pronunciación rioplatense |
| Sintaxis | automática, según la puntuación: frases, pausas y versos donde la frase sigue |
| Repetición | automática: palabras que vuelven iguales o variadas, y anáforas |
| Isotopías | las marca el poeta, con nombre, valor (positivo o negativo) y fuerza |
| Relaciones | el poeta une dos palabras: causa y efecto, condición, finalidad, transformación, parte y todo, oposición, semejanza |
| Historia | por verso: momento de la historia (orden) y velocidad (detenido, lento, a la par, acelerado) |
| Voz | por verso: persona gramatical (se agrega) |
| Intensidad | emocional; dos curvas dibujadas a mano: lo que busco y lo que oigo |
| Valencia | por palabra: ⊕, ⊖ o 0. Neutra es una decisión; sin marcar (∅) es que falta escucharla |
| Densidad | por palabra: ● concreta, ⊙ saturación, ○ abstracta |
| Sorpresa | por palabra: inesperada, abierta, esperada |
| Necesidad | por palabra: necesaria, favorece, prescindible |
| Cruces | automático: cuántos carriles a la vista cambian al entrar en cada verso |
| Foricidad | por palabra: → anticipa (catáfora) o ← retoma (anáfora gramatical), con destino o abierta |
| Relevancia | por palabra: del 1 al 10. Es independiente de la intensidad |
| Relieve | por palabra: primer plano, plano medio, fondo (figura y fondo) |
| Subtexto | por palabra: dicho, sugerido, callado |
| Implícito | fichas escritas por el analista y sostenidas por una palabra: ⟦ ⟧ presuposición (abajo), → implicatura y cf. alusión (arriba). Propone posibles inductores de presuposición. *Tres textos* lo muestra en columnas: ya estaba, dice, se desprende |
| Pausas | se lee sola: puntuación, cortes de verso sin pausa y blancos |
| Dinámica | por palabra: describe o narra |
| Actantes | microrrelatos con sus papeles (Greimas); una palabra puede tener uno distinto en cada microrrelato |
| Acto de habla | por verso, en dos subcapas: la forma de la oración, que se lee sola, y el acto |
| Transiciones | entre dos versos, a ⇀ b. Propone pares según las marcas de otros carriles |
| Intención | por verso: mostrar, establecer problema, descargar afecto… |
| Lector | por verso: estado y pensamiento de un lector posible |
| Modalidad | por palabra: saber, creer, querer, poder, deber |
| Figuración | por palabra: literal, figurada, doble |
| Perfil | reúne varias capas en una curva: lado del eje, valencia; distancia al cero, intensidad; sombreado o rayado, densidad; arcos, causa y efecto. Se eligen las capas. Arrastrar un punto escribe valencia e intensidad |
| Sentidos | por palabra: vista, oído, tacto, olfato, gusto, movimiento (se agrega) |

«Escuchar» toca la prosodia: golpe grave en los acentos, un tono por vocal, volumen según la intensidad, tercera mayor o menor según la valencia. No lee las palabras.

## Explorar

El poema como grafo: las palabras son vértices; relaciones, isotopías, repeticiones, rimas y ecos son vínculos.

- **Filtrar**: una posición (primeras palabras, extremos de verso, primer verso de estrofa…) y una condición (un campo, una valencia, un vínculo), o todo menos eso.
- **Caminos**: el más corto entre dos palabras, por búsqueda en anchura. Todos los pasos cuentan igual.
- **Nudos e islas**: palabras con más vínculos, puentes (vértices de corte), componentes y palabras sueltas.
- **Actividad, Cruces, Acoplamientos**: qué carril cambia más, dónde cambian varios y qué pares cambian juntos (índice de Jaccard sobre los versos con cambio) o se alternan.

**Grafo** muestra las palabras en círculo, en el orden del texto. Qué cuenta como cambio en cada carril está en `QUE_CAMBIA` (`grafo.js`); los carriles sin marcas no entran en la cuenta.

**Perfil** tiene dos modos. *Recorrido*: el texto en el eje horizontal. *Plano*: un parámetro en cada eje, por ejemplo intensidad y relevancia. Los dos aceptan los filtros de Explorar.

**Tres niveles.** Los carriles se agrupan en capas que se abren y se cierran; los carriles por palabra se abren en subcarriles, uno por valor.

**Comparar** mide el parecido entre todos los versos, de este poema o de otro guardado en el cuaderno, y superpone los dos que se elijan. El cuaderno vive en el navegador (`partitura-cuaderno-1`).

## Archivos

- `motor.js`: módulo puro (sin DOM) con el análisis del verso. Pruebas: `npm test` dentro de esta carpeta.
- `grafo.js`: módulo puro con vínculos, filtros, caminos y medidas.
- `enunciado.js`: módulo puro con formas de la oración, actos y pausas.
- `comparar.js`: módulo puro con la firma de cada verso y el parecido entre firmas.
- `implicito.js`: módulo puro con los tipos de lo implícito, los inductores y los tres textos.
- `perfil.js`: módulo puro con los puntos, tramos y lectura del perfil.
- `capas.js`: catálogo de capas y parámetros. Para sumar una capa se empieza acá.
- `app.js`, `estilo.css`, `index.html`: la mesa de carriles. Sin paso de compilación; hay que servirla (`python3 -m http.server`).
- El borrador queda solo en el navegador (`localStorage`), sin enviarse a ningún lado.

## Límites conocidos

- El cómputo propone la lectura más común. Los hiatos expresivos y los acentos secundarios los decide quien lee: se toca la palabra y se corrige.
- La sinalefa se une por defecto salvo tras pausa fuerte; no contempla dialefas de escuela ni sinéresis.
- La historia se marca por verso, no por palabra. Falta la capa de diseño gráfico.
- Las relaciones unen palabras sueltas, todavía no grupos de palabras.
