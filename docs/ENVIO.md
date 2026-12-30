# Enviar la devolución por correo a quien dejó el poema

La herramienta no conoce ni guarda correos: los guarda el sitio (laboratoriodelpoeta.com) con cada entrega. La herramienta solo manda el PDF de la devolución y el identificador de la entrega; el sitio busca el correo y lo envía.

## 1. Ida: del Tablero a la herramienta
«Abrir en la herramienta» agrega a la dirección el identificador de la entrega:

```
/revisar/#nuevo=…&tipo=…&autor=…&titulo=…&entrega=<id>
```

`<id>`: letras, números, `-` o `_`, hasta 80 caracteres. Nunca el correo ni el nombre. La herramienta lo guarda con el poema (`doc.entregaSitio`).

## 2. Envío: de la herramienta al sitio
Con un poema que tiene entrega, la Devolución muestra «Enviar al alumno» (solo en laboratoriodelpoeta.com). Pregunta antes de enviar y después hace:

```
POST /api/devoluciones/enviar        (misma dirección, con la sesión del Tablero: credentials same-origin)
Content-Type: multipart/form-data
  entrega  = <id>
  titulo   = título del poema
  archivo  = el PDF (application/pdf), «AAAA-MM-DD · Devolución de «Título».pdf»; hasta unos 10 MB
```

Respuestas que entiende:
- `200 {"ok": true, "para": "a***@gmail.com"}`: enviada (el correo, enmascarado, se muestra en el aviso).
- `401` o `403`: sin sesión del Tablero; pide entrar con la clave y volver a tocar.
- cualquier otra: «No se pudo enviar», y la devolución queda en la herramienta.

## 3. Lo que hace el sitio
- Solo con la sesión del mentor (Tablero). Sin sesión: 401.
- Busca la entrega por `<id>`; si no existe o no tiene correo: 404 `{"ok": false}`.
- Envía un correo a la dirección de la entrega, con el PDF adjunto. Asunto: «Tu devolución: «Título»». Remitente: Laboratorio del Poeta. Cuerpo breve, sin datos de otros alumnos.
- Anota en el Tablero «Devolución enviada» con la fecha.

# Enviar al mentor: el poema trabajado por un alumno, al Tablero

Un alumno o visitante que trabaja un poema en `/revisar/` (escrito o pegado ahí, no uno que llegó del sitio) ve «Enviar» en la barra lateral (en el teléfono, en «Más»). En el navegador del mentor no aparece: el que ya abrió un poema desde el Tablero queda marcado como del mentor.

## 4. Envío del alumno al sitio
Pide nombre y apellido y correo (se recuerdan en ese navegador), pregunta, y hace:

```
POST /api/entregas/herramienta          (sin sesión: como el formulario de entrega)
Content-Type: application/json
{ "nombre": "…", "correo": "…", "titulo": "…", "texto": "el poema en limpio, con sus estrofas",
  "documento": { …el poema completo con sus anotaciones (formato de la herramienta)… } }
```

Responde `200 {"ok": true}`; cualquier otra cosa: «No se pudo enviar», y el poema queda en el navegador del alumno.

El sitio lo guarda como una entrega más (con su correo, para la devolución), con un límite de tamaño (2 MB) y de envíos por minuto.

## 5. Del Tablero a la herramienta, con las anotaciones
Para una entrega que trae `documento`, «Abrir en la herramienta» va a:

```
/revisar/#importar=<id>
```

y la herramienta pide, con la sesión del Tablero:

```
GET /api/entregas/<id>/documento   →  200 {"documento": {…}, "nombre": "…", "tipo": "visitante" | "alumno"}
```

La herramienta lo guarda como poema propio (con la entrega anotada, para «Enviar al alumno»). Si el alumno lo envió otra vez, la versión nueva queda aparte y no pisa lo que el mentor ya anotó.
