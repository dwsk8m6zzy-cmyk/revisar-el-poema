# Para el campus: nota de intención y botón «Revisar»

Texto para pegarle a Grok. El código ya está escrito y probado: hay que incluirlo, no reescribirlo.

---

Hay que hacer dos cambios en el campus del Laboratorio del Poeta, usando el archivo ya escrito `revisar-el-poema.js`. No lo reescribas ni lo copies a mano: incluilo tal cual.

```html
<script src="https://dwsk8m6zzy-cmyk.github.io/revisar-el-poema/campus/revisar-el-poema.js"></script>
```

## 1. Formulario del alumno («Dejá tu poema»)

El formulario conserva lo que ya tiene:
- el poema;
- el enlace del micro ensayo;
- el enlace del diario.

En lugar de los campos de la nota de intención que agregaste, poné este elemento:

```html
<nota-de-intencion id="nota"></nota-de-intencion>
```

El elemento ya trae las dos partes con sus preguntas exactas:
- **El poema:** qué quiso hacer (obligatorio), qué efecto busca, dónde tiene dudas.
- **La sesión:** qué ayuda pide (creativa, editorial o ambas) y qué espera.

Al enviar:

```js
const nota = document.getElementById('nota');
if (!nota.validar()) return;      // marca y enfoca la pregunta obligatoria si está vacía
const intencion = nota.value;     // { quiso, efecto, dudas, ayuda, espera }
```

Guardá `intencion` (un objeto JSON) junto con el poema, los dos enlaces y la fecha de la clase. Para mostrar o editar una nota ya guardada: `nota.value = intencion`.

Si el formulario está hecho con React u otro marco, el elemento funciona igual: leelo con una `ref`.

## 2. Vista del mentor (Alumnos): el botón «Revisar»

Hoy «Revisar» lleva solo el poema. Tiene que llevar las cuatro piezas juntas:

```js
RevisarElPoema.abrir({
  poema: entrega.poema,             // el texto, con sus saltos de línea
  titulo: entrega.titulo,
  autor: entrega.nombreDelAlumno,
  intencion: entrega.intencion,     // lo que devolvió nota.value
  ensayo: { url: entrega.enlaceMicroensayo },
  diario: { url: entrega.enlaceDiario },
  clase: entrega.fechaDeLaClase,    // 'AAAA-MM-DD'
});
```

Eso abre la herramienta con todo. En la herramienta, el botón «Clase» despliega el poema, la nota de intención, el micro ensayo y el diario, y al guardar sube todo a Drive.

Tu botón «La clase» del campus puede quedar como está o llamar a lo mismo.

## 3. Drive: no hace falta nada del campus

Es cierto que el sitio no puede escribir en Drive. Lo hace la herramienta, con la cuenta del mentor. Dentro de la carpeta compartida de cada alumno (por ejemplo, «Clase Eric») crea una carpeta por clase, con la fecha: `2026-12-16 · Semilla`. Ahí guarda:
- la nota de intención;
- accesos directos al micro ensayo y al diario;
- al entregar, la devolución.

## Qué no hay que tocar

- Los nombres de los parámetros. Los arma `RevisarElPoema.enlace`; una prueba automática comprueba que coinciden con la herramienta.
- El resto del campus.

## Para probar

Hay un ejemplo funcionando en:
https://dwsk8m6zzy-cmyk.github.io/revisar-el-poema/campus/ejemplo.html
