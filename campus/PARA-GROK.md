# Para el campus: abrir la nueva herramienta con la clase completa

Texto para pegarle a Grok. Revisado el 16-12-2026 contra el campus publicado, para no pedir lo que ya está hecho:
- el formulario con los enlaces del microensayo y del diario;
- la nota de intención en dos campos (`intent`, `expect`);
- la vista «La clase».

Falta una sola cosa: que la nueva herramienta reciba la clase completa.

---

Lo que hiciste en el campus está bien y queda como está:
- el formulario «Dejá el poema», con el enlace del microensayo, el enlace del diario y la nota de intención en dos campos (`intent` y `expect`);
- la vista «La clase»;
- el botón «Revisar», que sigue llevando el poema a la caja de edición del campus.

Falta una sola cosa, en la vista del mentor (Alumnos): un botón nuevo, **«Abrir en la herramienta»**, al lado de «Revisar», en cada poema. Tiene que abrir la herramienta nueva con el poema, la nota de intención, el microensayo y el diario, todo junto.

1. Incluí este archivo, tal cual (no lo reescribas ni lo copies a mano):

```html
<script src="https://dwsk8m6zzy-cmyk.github.io/revisar-el-poema/campus/revisar-el-poema.js"></script>
```

2. El botón llama a esta función con los datos del poema (`n` es el poema, como en «La clase»):

```js
RevisarElPoema.abrir({
  poema: n.body,
  titulo: n.title,
  autor: [n.name, n.surname].filter(Boolean).join(' '),
  intencion: { quiso: n.intent, espera: n.expect },
  ensayo: { url: n.essay },
  diario: { url: n.diary },
  clase: fechaDelPoema,   // 'AAAA-MM-DD', el día en que lo dejó; si no la tenés a mano, omitila
});
```

No hace falta nada más:
- Drive lo maneja la herramienta, con la cuenta del mentor. El campus no tiene que escribir en Drive ni elegir carpetas.
- No cambies los nombres de los parámetros: los arma la función, y una prueba comprueba que coinciden con la herramienta.
- No toques el resto del campus.
