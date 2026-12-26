# Partitura (prototipo)

Revisar un borrador como se edita una canción por pistas: el tiempo va de izquierda a derecha, una columna por sílaba, y cada capa del poema es una pista. Es un experimento separado de Revisar el poema; toma de allí la paleta, las tipografías y el vocabulario.

**Qué se quiere probar.** Si al cambiar una palabra el poeta mira las otras pistas y eso influye en su decisión.

| Pista | De dónde sale |
|---|---|
| Palabras | el poema; cada verso guarda su original y sus variantes |
| Métrica | automática (sílabas, sinalefas, acentos); el poeta corrige |
| Sonido | automática: ecos de consonantes, vocales tónicas y rimas, en pronunciación rioplatense |
| Sintaxis | automática, según la puntuación: frases, pausas y versos donde la frase sigue |
| Isotopías | las marca el poeta, con nombre, valor (positivo o negativo) y fuerza |
| Relaciones | el poeta une dos palabras: causa y efecto, condición, finalidad, transformación, parte y todo, oposición, semejanza |
| Historia | por verso: momento de la historia (orden) y velocidad (detenido, lento, a la par, acelerado) |
| Voz | por verso: persona gramatical (se agrega) |
| Intensidad | emocional; dos curvas dibujadas a mano: lo que busco y lo que oigo |
| Valencia | por palabra: ⊕, ⊖ o 0. Neutra es una decisión; sin marcar (∅) es que falta escucharla |
| Densidad | por palabra: ● concreta, ⊙ saturación, ○ abstracta |
| Sentidos | por palabra: vista, oído, tacto, olfato, gusto, movimiento (se agrega) |

«Escuchar» toca la prosodia: golpe grave en los acentos, un tono por vocal, volumen según la intensidad, tercera mayor o menor según la valencia. No lee las palabras.

## Archivos

- `motor.js`: módulo puro (sin DOM) con el análisis del verso. Pruebas: `npm test` dentro de esta carpeta.
- `capas.js`: catálogo de capas y parámetros. Para sumar una capa se empieza acá.
- `app.js`, `estilo.css`, `index.html`: la mesa de pistas. Sin paso de compilación; hay que servirla (`python3 -m http.server`).
- El borrador queda solo en el navegador (`localStorage`), sin enviarse a ningún lado.

## Límites conocidos

- El cómputo propone la lectura más común. Los hiatos expresivos y los acentos secundarios los decide quien lee: se toca la palabra y se corrige.
- La sinalefa se une por defecto salvo tras pausa fuerte; no contempla dialefas de escuela ni sinéresis.
- La historia se marca por verso, no por palabra. Falta la capa de diseño gráfico.
- Las relaciones unen palabras sueltas, todavía no grupos de palabras.
