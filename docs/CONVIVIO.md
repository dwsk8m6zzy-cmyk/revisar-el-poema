# La ida y vuelta con El Convivio

Contrato de la conexión entre El Convivio y Revisar el poema (modelo conceptual del Convivio, §5.1, decisión 30). Código: `js/convivio.js` (módulo puro, con pruebas en `tests/unit/convivio.test.mjs`).

## Ida

```
https://laboratoriodelpoeta.com/revisar/#poema=TEXTO&volver=%2Fconvivio%2Fh%2F123
```

- Todo va después del `#`: el navegador no lo manda a ningún servidor y Analytics no lo ve.
- `poema`: el texto, codificado para URL (sirven `%20` y `+` para el espacio). Los saltos de línea y los renglones en blanco entre estrofas se conservan.
- `volver`: la Hoja de origen. Solo se acepta una ruta del propio sitio que empiece por `/convivio` (`/convivio` o `/convivio/…`). Con otro dominio, `//algo`, una dirección completa, `..`, barras invertidas o espacios, el poema se carga igual pero el botón no aparece y el poema no sale. Mismo cierre que la versión de Grok.
- Opcionales: `titulo` y `autor`.
- También se acepta la forma de la vieja, `#revisar&poema=…&volver=…`.
- No pide cuenta: el poema queda en la Biblioteca del navegador de quien lo abre, con el tipo «Visitante».

## Vuelta

El botón «Volver al Convivio» (en el teléfono, «Convivio») aparece solo con el poema que llegó así. Abre:

```
/convivio/h/123#version=TEXTO&marcas=JSON
```

- Si `volver` ya traía un `#`, sus parámetros se conservan y se agregan `version` y `marcas`.
- Los espacios van como `+` (URLSearchParams), igual que en la vieja.
- `version`: el texto revisado, con un renglón en blanco entre estrofas y la sangría como cuatro espacios por nivel.
- `marcas`: lista de `{ verso, palabra, tipo, nota }`, el mismo formato que la vieja.
  - `verso` cuenta solo los versos, desde 1 (los blancos entre estrofas no cuentan).
  - `tipo`: `resaltar <color>` (amarillo, verde, azul, violeta, rosa, naranja, rojo, gris), `subrayar`, `tachar`, `titulillo`, `recuadro` o `nota`.
  - `nota`: el texto de las notas que tocan ese verso; en `titulillo` y `recuadro`, el concepto. Una nota en un verso sin otra marca va como `{ verso, palabra: '', tipo: 'nota', nota }`.

## Servirla dentro del sitio

- Todas las rutas son relativas (estilos, fuentes, imágenes, scripts, pdf-lib): funciona en cualquier carpeta.
- Hay que servir la carpeta entera: `/revisar/` y todo lo que cuelga de ella (`/revisar/js/…`, `/revisar/css/…`, `/revisar/fonts/…`, `/revisar/img/…`).
- Conviene enlazar con la barra final (`/revisar/`). Si se entra por `/revisar`, la página se recarga sola con la barra, conservando el `#`.
- Al servirse en laboratoriodelpoeta.com, los poemas guardados en la dirección de GitHub no aparecen ahí (cada dirección tiene su propio almacenamiento del navegador): se pasan con «Copia de todo» en la Biblioteca o con Drive.
- Drive: desde el 25-12-2026, https://laboratoriodelpoeta.com está autorizada en Google Cloud (origen del identificador de cliente y restricción de la clave del selector), además de la dirección de GitHub.
