# Los puentes entre las tres aplicaciones

Cada aplicación lleva el poema a las otras dos por la dirección, después de `#` (no se manda a ningún servidor). El lado de Partitura está en `../puente.js`; estos parches son los otros dos lados, probados sobre las versiones que estaban en el sitio el 31-12-2026.

| Desde | A Partitura | A Revisar | Al Convivio |
|---|---|---|---|
| Partitura | | `#nuevo=` | `#nuevo=`, o la vuelta a la Hoja con `#version=&marcas=` |
| Revisar | `#texto=`, o `#poema=&volver=` si vino de una Hoja | | `#nuevo=`, o la vuelta a la Hoja |
| El Convivio | `#poema=&volver=` | `#poema=&volver=` | |

- `convivio.patch`: para `convivio/index.html`. «Abrir en Partitura» en la Hoja; recibe `#nuevo=` y deja el poema escrito en «Subir un poema», sin publicarlo.
- `revisar.patch`: para `index.html`, `js/main.js`, `js/convivio.js`, `js/i18n.js` y `css/app.css` de Revisar. Botón «Llevar». Lo que entregó un alumno no se ofrece para un grupo.

Se aplican con `patch -p1 < archivo.patch` desde la carpeta de cada aplicación (en El Convivio, la que contiene `convivio/`).
