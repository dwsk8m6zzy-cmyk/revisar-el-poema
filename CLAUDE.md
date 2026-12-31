# Revisar el poema

Herramienta de revisión de poemas del Laboratorio del Poeta. El diseño aprobado está en `docs/DISENO.md`: es la referencia ante cualquier duda.

## Técnica
- Módulos ES sin paso de compilación. Se publica tal cual con GitHub Pages desde la raíz.
- Módulos puros (sin DOM): `js/model.js`, `js/diff.js`, `js/history.js`, `js/store.js`, `js/legend.js`, `js/nest.js`, `js/ink.js`, `js/heads.js`, `js/registro.js`, `js/trayectoria.js`, `js/biblioteca.js`, `js/cita.js`, `js/i18n.js`, `js/materiales.js`, `js/entrega.js`, `js/devolucion.js`, `js/marcas.js`, `js/fundamentos.js`, `js/lista.js`, `js/esquema.js`, `js/conceptos.js`, `js/capas.js`, `js/latex.js`, `js/avancespdf.js`, `js/ejemplario.js`, `js/convivio.js`, `js/lectura.js`, `js/repeticiones.js`, `js/entregapdf.js` (este recibe pdf-lib y las fuentes; en el navegador las carga `cargarPDF`). Cada uno con pruebas en `tests/unit/` (`npm test`, usa `node:test`).
- Toda modificación del documento pasa por `History.apply` para que se pueda deshacer. Única excepción: `doc.trayectoria`, que se anota después de cada cambio y no se deshace (ver `js/main.js`, `makeHist`).
- Las marcas se enganchan a identificadores de palabra, nunca a posiciones.
- Nada de `confirm()` ni `prompt()`: en el iPad hacen reaparecer la barra de Safari. Usar `js/dialogo.js`.
- Bibliotecas de terceros solo en `js/vendor/` (pdf-lib y fontkit, MIT), cargadas cuando hacen falta.
- Formato de documento versionado (`FORMAT` en `model.js`): si cambia, `normalize` migra lo viejo.

## Notación
- Toda notación (signos, Registro, PDF, citas, fechas) sigue la skill `notacion` (`.claude/skills/notacion/SKILL.md`). Ningún signo con un sentido distinto del que ya tiene en una norma.

## Textos y vocabulario
- Español rioplatense con voseo en la interfaz; todo texto visible va en `js/i18n.js` (es y en).
- Sin emojis. Sin cruces como símbolo, salvo el aspa ✗ «No funciona» del lápiz, que pidió la persona el 16-12-2026.
- Decir «no satisface» (no «violar»), «elaborar/producir» (no «armar»), «inductor» (no «disparador»), «aprovechar» (no «explotar»). Nada de imágenes de muerte o violencia.

## No tocar
- La aplicación publicada por Grok en laboratoriodelpoeta.com: esta versión vive en otra dirección y no la reemplaza.
- Sin claves, contraseñas ni datos de alumnos en el repositorio. Única excepción: `js/config.js`, con los datos públicos de Google que van dentro de la página por diseño (identificador de cliente y clave del selector restringida a nuestra dirección y al selector). El «secreto del cliente» nunca.
