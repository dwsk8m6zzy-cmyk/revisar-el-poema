# Bibliotecas incluidas

Se cargan solo al producir el PDF de la devolución (js/entregapdf.js), sin paso de compilación.

- `pdf-lib.min.js`: pdf-lib 1.17.1 (https://pdf-lib.js.org), licencia MIT (`PDF-LIB-LICENSE.md`). Expone `window.PDFLib`.
- `fontkit.umd.min.js`: @pdf-lib/fontkit 1.1.1, derivado de fontkit (foliojs), licencia MIT. Expone `window.fontkit`; lee TTF y WOFF2.
