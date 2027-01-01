# El Convivio — manual del Laboratorio

Manual de uso para Lisandro: qué hay que decidir, aprobar y revisar para que El Convivio funcione. Toma todo de la base (`docs/modelo-conceptual.md`); si algo cambia, cambia primero allá (§25).

---

## 1. Qué es, en tres líneas

El Convivio es el espacio de conversación del Laboratorio del Poeta donde **el poema es el objeto**: los comentarios se anclan a una palabra o a un verso, cada versión queda con su porqué (la Huella) y el poema va y vuelve de Revisar el poema sin descargar nada. Lo usan alumnos, mentores, docentes de otras instituciones e investigadores.

## 2. Los documentos

| Documento | Para qué lo abrís |
|---|---|
| `docs/modelo-conceptual.md` | la base: para consultar cualquier decisión y su justificación |
| `docs/manual-del-laboratorio.md` | este manual: para operar el día a día |
| `docs/piloto-procedimiento.md` | para seguir las etapas A a D |
| `docs/cuadernillo-participantes.md` y `.pdf` | para mandar a alumnos, miembros y cualquiera que participe (el PDF está listo para compartir) |
| `docs/cuadernillo-docentes.md` | para mandar a docentes e investigadores interesados |
| `prototipo/index.html` y `prototipo/capturas/` | la maqueta navegable y sus capturas |

## 3. Calendario

| Cuándo | Qué | Dónde está |
|---|---|---|
| Primera semana de enero de 2027, durante el Desafío | mostrar la maqueta a los alumnos | procedimiento, etapa A |
| Desde enero de 2027 | publicar el formulario «Abrir un espacio» como lista de espera | modelo, §23.8 |
| Enero de 2027 | construir la versión mínima en sesiones con Claude | procedimiento, etapa B |
| Febrero y marzo de 2027 | piloto con el grupo de poesía (6 a 10 personas) | procedimiento, etapa C |
| Después del piloto | abrir los espacios institucionales | procedimiento, etapa D |

## 4. Lo que tenés que hacer vos

### 4.1 Antes de construir

- [x] Decidir dónde vive El Convivio: **ruta `/convivio`** dentro del sitio, confirmada el 19 de diciembre de 2026 (modelo, §22.1, decisión 21).
- [x] Preguntarle a Grok cómo se sirve `/convivio` (respondió el 25 de diciembre de 2026: aplicación alojada aparte, servida en `/convivio` con redirección interna; ver modelo, §5.1 y decisión 29): desde una aplicación alojada aparte o integrando código en el sitio (modelo, §5.1). Texto para copiar:

  > Para la ruta /convivio: ¿el sitio puede servir esa ruta desde una aplicación alojada aparte (redirección interna o proxy, de modo que el navegador siga viendo laboratoriodelpoeta.com/convivio), o preferís que te entregue el código para integrarlo dentro del sitio? Si es lo segundo, ¿en qué forma lo necesitás (componentes React, una página HTML, otra)? ¿Y la sala puede usar la misma cuenta del Campus, o conviene un ingreso propio por enlace al correo?
- [x] Crear el proyecto en Supabase, con ingreso por correo y la dirección del sitio `https://laboratoriodelpoeta.com/convivio`.
- [x] Crear la base de datos: se pegó `supabase/01-esquema.sql` en el SQL Editor (25 de diciembre de 2026). Si hiciera falta repetirlo, se puede correr de nuevo sin perder datos.
- [x] Pasarle a Claude la clave pública del proyecto (está en `supabase/conexion.md`). La clave secreta nunca se comparte.
- [x] Pasarle a Grok el pedido para que Revisar el poema reciba y devuelva poemas (modelo, §5.1). Grok informa que lo agregó el 19 de diciembre de 2026.
- [x] Publicar el sitio desde Grok y volver a probarlo (25 de diciembre de 2026: la ida, la vuelta y el cierre del botón funcionan en el sitio publicado).
- [x] Las estrofas: la nueva las devuelve intactas. Ya no hace falta pedirle a Grok que lo corrija en la vieja.
- [x] Pedirle a Grok que `volver` acepte solo direcciones que empiecen con `/convivio` (hecho en la copia de trabajo el 25 de diciembre de 2026; se activa al publicar) (modelo, §5.1, «Un ajuste de seguridad pendiente»).
- [x] Pasar el Convivio a la Revisar el poema nueva (modelo, decisión 30): servida por Grok en `/revisar/` y probada en el sitio real el 25 de diciembre de 2026.
- [ ] Cuando quieras, dejar la vieja de `/start#revisar` como privada, para tu uso. El Convivio ya no depende de ella.
- [ ] Opcional, en el chat de la nueva: que el ingreso de Google se cargue solo cuando el mentor usa Drive, no al abrirla un visitante.
- [x] Versión real construida y probada (25 de diciembre de 2026): `convivio/index.html` (modelo, decisión 32).
- [x] Publicada en la página de GitHub (carpeta `convivio/` de la rama `etapa-1`, 25 de diciembre de 2026): `https://dwsk8m6zzy-cmyk.github.io/revisar-el-poema/convivio/`. La fuente sigue en esta rama; allá va una copia.
- [x] Grok sirve `/convivio` y sus rutas internas con la aplicación (26 de diciembre de 2026). Probado en el sitio real, en un celular simulado: la entrada conecta con Supabase, las rutas internas y la recarga funcionan, y la ida a `/revisar/` y la vuelta a la Hoja llegan con el panel de la vuelta.
- [x] Segunda parte de la base de datos corrida en Supabase, con el correo de administrador (26 de diciembre de 2026).
- [x] Dirección de vuelta agregada en Supabase (*Authentication → URL Configuration*, 26 de diciembre de 2026). Enlace directo: `supabase.com/dashboard/project/<proyecto>/auth/url-configuration`.
- [x] Correo propio, primera parte (26 de diciembre de 2026): cuenta en Resend, dominio `laboratoriodelpoeta.com` agregado en la región São Paulo, y sus 4 registros DNS cargados en Squarespace (TXT `resend._domainkey`, CNAME `rsend`, CNAME `send`, TXT `_dmarc`). El sitio está alojado en Vercel, pero el dominio y sus DNS se administran en Squarespace.
- [x] Correo propio, segunda parte (26 de diciembre de 2026): dominio verificado en Resend y SMTP guardado en Supabase. Límite subido a 100 por hora. Primera prueba: el correo llega desde El Convivio. Prueba completa con un segundo correo: llega el código y se entra (26 de diciembre de 2026). Invitación probada: con el enlace de invitación, la segunda cuenta entró al grupo. Pendiente aparte: `www.laboratoriodelpoeta.com` da error de conexión segura (sin www anda bien); pedirle a Grok que lo arregle. Plantillas *Confirm signup* y *Magic Link* ya cambiadas (26 de diciembre de 2026), con el asunto «Tu enlace para entrar al Convivio». Motivo: (`{{ .Token }}`) en las plantillas *Confirm signup* y *Magic Link* (*Authentication → Emails → Templates*), en castellano, porque las plantillas de fábrica solo traen el enlace en inglés, y el enlace falla si se abre en otro navegador. Datos: crear una API Key («Convivio», *Sending access*) y pegarla en Supabase (*Authentication → SMTP*): remitente `convivio@laboratoriodelpoeta.com`, nombre «El Convivio», servidor `smtp.resend.com`, puerto 465, usuario `resend`. Después, subir el límite de correos por hora y probar con el correo de alguien de afuera.
- [x] Primer ingreso real del administrador en laboratoriodelpoeta.com/convivio (26 de diciembre de 2026): llegó el enlace, aceptó las condiciones y ve «Crear un grupo».
- [ ] Crear el primer grupo y probar con un poema propio.
- [x] Tercera parte de la base de datos corrida en Supabase (26 de diciembre de 2026): anclas de varios versos, comparación de poemas, micropoemas, poemas de otros autores y convites con foco.
- [x] Cuarta parte de la base de datos corrida en Supabase (26 de diciembre de 2026): «Qué buscás con este poema».
- [x] Quinta parte de la base de datos corrida en Supabase (31 de diciembre de 2026): cerradura de los enlaces. Nota: en el plan gratuito, Supabase pausa el proyecto tras una semana sin uso; se reanuda desde el panel (Resume).
- [x] Sexta parte de la base de datos (1 de enero de 2027): «Me sirvió», cambio de roles en el grupo, marca «editado» y permisos por columna (`supabase/06-sirvio-y-roles.sql`). Página para copiar: https://claude.ai/artifact/FG6aoVkcuB3qe1ErGBzvLq. Hasta correrla, el Convivio funciona igual; solo «Me sirvió» y el cambio de rol avisan que falta.
- [x] Séptima parte de la base de datos (1 de enero de 2027): grupos y convites abiertos, pedidos de ingreso, intereses y reciprocidad (`supabase/07-abrir-al-mundo.sql`). Página para copiar: https://claude.ai/artifact/FG6aoVkcuB3qe1ErGBzvLq
- [x] Octava parte de la base de datos (1 de enero de 2027): encuentros (lugar, enlace, fecha), zona y salidas en el perfil, Sobremesa (`supabase/08-encuentros-y-sobremesa.sql`). Página para copiar: https://claude.ai/artifact/FG6aoVkcuB3qe1ErGBzvLq
- [x] Novena parte de la base de datos (1 de enero de 2027): proyecto, doy y busco; bienvenida al primer poema; invitar; convite desde una imagen o un sonido (`supabase/09-encuentros-entre-personas.sql`). Página para copiar: https://claude.ai/artifact/FG6aoVkcuB3qe1ErGBzvLq
- [x] Décima parte de la base de datos (1 de enero de 2027): Mesa abierta, Simposio y microproyectos (`supabase/10-mesa-larga-y-simposio.sql`). Página para copiar: https://claude.ai/artifact/FG6aoVkcuB3qe1ErGBzvLq
- [x] Undécima parte de la base de datos: el aviso de eventos dice «Mesa abierta» (`supabase/11-mesa-abierta.sql`).
- [x] Duodécima parte de la base de datos (1 de enero de 2027): Busco y ofrezco, muestra de obra y consultas (`supabase/12-busco-y-ofrezco.sql`).
- [ ] Abrir la primera Mesa abierta desde **Mesa abierta y Simposio** → **Abrir un evento** (solo la ve el Laboratorio).
- [ ] Leer y aprobar las condiciones de uso que redacta Claude (modelo, §20 y decisión 17; sin revisión de un abogado, por decisión del 25 de diciembre de 2026).

### 4.2 Aprobar un espacio institucional

Cada pedido del formulario llega a tu correo. Aprobalo si se cumplen estas condiciones (modelo, §23):

- [ ] Es una institución educativa, una biblioteca, un centro cultural, un proyecto de investigación, un grupo independiente o un curso **sin fines de lucro**.
- [ ] El correo es institucional, o hay otra forma clara de verificar quién es.
- [ ] Todos los participantes son **mayores de 18 años**.
- [ ] Entra en los límites: hasta 40 alumnos, hasta 3 espacios por docente, período definido.
- [ ] El propósito tiene que ver con la escritura, la lectura o la investigación de poesía (o de microficción y traducción, cuando se abran).
- [ ] La portada es veraz y no es una publicidad comercial disfrazada; describe al grupo por institución, comunidad o interés, sin datos sensibles (modelo, §26.7).

Si es un **taller pago**, no entra en el espacio gratuito: respondé con la opción para talleristas. Si hay **menores**, dejalo en espera hasta que esté la revisión legal.

Una vez aprobado el espacio, los pedidos de ingreso los decide **su coordinador**, no vos (modelo, §26.6). Vos solo intervenís si llega una denuncia sobre una portada.

### 4.3 Avalar coordinadores y mentores

- La escalera (modelo, §16) se recorre sola hasta «compartir». Coordinador y mentor necesitan tu aval.
- Avalá por algo concreto y visible en la Huella: devoluciones que el autor citó, enmiendas aceptadas, un poema llevado de la versión 1 a la final.
- Los docentes de espacios institucionales son candidatos naturales a la Mesa de mentores.

### 4.4 Usar un caso en promoción, clases o investigación

Antes de mostrar un poema o una revisión fuera de su Hoja (modelo, §20):

- [ ] El autor aceptó las condiciones al entrar.
- [ ] Si es para promoción o una publicación abierta: el poema **no** está marcado como reservado (modelo, §20.4).
- [ ] Va **anónimo**, salvo que sea la versión final entregada como tal y el autor haya pedido su nombre.
- [ ] Quitaste los datos que identifiquen al autor (nombres propios, lugares, detalles muy personales).
- [ ] Si viene de un espacio institucional: también lo aceptó el docente titular (doble consentimiento, §23.4).
- [ ] Quedó anotado en el registro de usos: qué, dónde, cuándo.

### 4.5 Escritos

- En el piloto publican solo mentores y docentes (modelo, §24).
- Si querés pasar un Escrito de otra persona al blog o a la wiki, pedile permiso al autor.
- Tus propias notas y artículos pueden ir primero al Convivio y después a una revista, o al revés, con el enlace a la publicación original.

### 4.6 Presentaciones y fotos

- Invitá a cada alumno a completar su presentación en la primera semana (cuadernillo para participantes, «Presentate»).
- Si llega una denuncia por una foto (no es de la persona, o es inapropiada), pedí que la cambie o quitala (modelo, §6.1).

### 4.7 Las acciones comerciales

Mentorías, invitaciones a leer y talleres: siempre como enlace gris y discreto al pie, nunca como botón principal (modelo, §19.8).

## 5. Criterios que no cambian

1. **El poema es el centro.** El amarillo es solo para el poema; nada comercial compite con él.
2. **Lo que se ve en pantalla es simple.** La notación formal es para la enseñanza y la investigación, no para los botones (modelo, §22.1, decisiones 18 y 19).
3. **Las herramientas quedan abiertas a todos.** Solo El Convivio pide cuenta.
4. **Todo es anónimo** salvo la versión final entregada como tal.
5. **Nada se borra de la base.** Se reubica, o se justifica por qué no va.
6. **La IA es una herramienta**, nunca un participante que comenta poemas.

## 6. Cómo saber si funciona (piloto)

Las métricas completas están en el procedimiento, etapa C. Las tres que más importan:

- Alumnos que entran sin que se lo recuerdes: la mayoría, cada semana.
- Comentarios que explican, no solo señalan: uno de cada tres, o más.
- Poemas que llegan a una tercera versión: más de la mitad.
