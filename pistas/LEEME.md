# Pistas del poema (prototipo)

Revisar un borrador como se edita una canción por pistas: el tiempo va de izquierda a derecha, una columna por sílaba, y cada capa del poema es una pista. Es un experimento separado de Revisar el poema; toma de allí la paleta, las tipografías y el vocabulario.

**Qué se quiere probar.** Si al cambiar una palabra el poeta mira las otras pistas y eso influye en su decisión.

| Pista | De dónde sale |
|---|---|
| Palabras | el poema; cada verso guarda su original y sus variantes |
| Métrica | automática (sílabas, sinalefas, acentos); el poeta corrige |
| Sonido | automática: ecos de consonantes, vocales tónicas y rimas, en pronunciación rioplatense |
| Isotopías | las marca el poeta, con nombre, valor (positivo o negativo) y fuerza |
| Energía | dos curvas dibujadas a mano: lo que busco y lo que oigo |

«Escuchar» toca la prosodia: golpe grave en los acentos, un tono por vocal, volumen según la energía. No lee las palabras.

## Archivos

- `motor.js`: módulo puro (sin DOM) con el análisis del verso. Pruebas: `npm test` dentro de esta carpeta.
- `app.js`, `estilo.css`, `index.html`: la mesa de pistas. Sin paso de compilación; hay que servirla (`python3 -m http.server`).
- El borrador queda solo en el navegador (`localStorage`), sin enviarse a ningún lado.

## Límites conocidos

- El cómputo propone la lectura más común. Los hiatos expresivos y los acentos secundarios los decide quien lee: se toca la palabra y se corrige.
- La sinalefa se une por defecto salvo tras pausa fuerte; no contempla dialefas de escuela ni sinéresis.
- Faltan sintaxis, diseño gráfico y narrativa.
