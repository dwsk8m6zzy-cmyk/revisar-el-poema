# Pendientes de Lisandro (al 31 de diciembre de 2026)

Una lista para retomar sin buscar en los chats. Se tacha lo hecho; no se borra.

## Para Grok (sitio), de a un mensaje por vez, esperando «publicado» entre uno y otro

1. **Desafío y Primera lectura** (del chat «Revisión de un poema»): el mensaje de cinco puntos (etiqueta que no se guarda, «Cerrar ahora» que no cierra /encuentro, falta el correo, «Revisar» abre dos pestañas, enlace al formulario en el Campus). Después, la prueba corta para Willy.
2. **Partitura** (del chat «Partitura»): el último «Mensaje para Grok» de ese chat; reemplaza a los anteriores. Ese chat seguía trabajando: tomar el que quede al final.
3. **www** (de este chat):

   > Agregá www.laboratoriodelpoeta.com como dominio del proyecto en Vercel, con redirección a laboratoriodelpoeta.com, para que tenga su propio certificado. Hoy el navegador muestra un error de conexión segura al entrar con www. No cambies nada más del sitio.

4. ~~**Vista previa del Convivio**~~ Hecho el 31 de diciembre: Grok lo publicó y quedó comprobado en el sitio. (Era opcional, de este chat):

   > En las páginas bajo /convivio no reemplaces las etiquetas og:title, og:description, og:image ni twitter:card, ni agregues otro manifest ni apple-touch-icon: el Convivio trae los suyos (imagen /convivio/og.png y manifiesto /convivio/manifest.webmanifest). En el resto del sitio, dejá todo como está.

## Para Willy (quinto correo del desafío)

- Enlace principal: el Campus.
- Enlace secundario: El Convivio, con el **enlace fijo** del grupo del desafío (en el Convivio: el grupo, «Quiénes somos», «Enlaces fijos», «Copiar»).
- Texto: «Al entrar, te llega un código por correo: escribilo en la pantalla.» Sin decir cuántos dígitos.

## Del Convivio (Lisandro)

- ~~**Sexta parte de la base de datos**~~ Hecha el 1 de enero de 2027 («sexta parte lista»). (cuando puedas, son dos minutos): abrir https://claude.ai/artifact/FG6aoVkcuB3qe1ErGBzvLq, tocar Copiar, pegar en el SQL Editor de Supabase y tocar Run. Tiene que decir «El Convivio: sexta parte lista». Activa «Me sirvió», el cambio de roles, la marca «editado» y permisos más finos (el autor de un poema ya no puede cambiar el texto ni la firma de los comentarios de otros). Si ya la habías corrido antes del 31 de diciembre a la noche, corrila otra vez: se puede repetir sin problema.

- Cuando termine la inscripción del desafío, **cerrar la cerradura** del enlace fijo (botón «Cerrar»). Quien ya entró sigue entrando.
- Si el Convivio no carga: Supabase pausa el proyecto tras una semana sin uso. Entrar a Supabase y tocar «Resume».
- Maqueta: mostrarla la primera semana de enero de 2027.

## Nada pendiente en código

El Convivio está publicado y probado. Para seguir, abrir el chat «Convivio».


## Séptima parte de la base (1 de enero de 2027)

- [x] Correr `supabase/07-abrir-al-mundo.sql` desde la página para copiar: https://claude.ai/artifact/FG6aoVkcuB3qe1ErGBzvLq. Agrega grupos y convites abiertos, pedidos de ingreso, intereses y reciprocidad. Hasta que se corra, el Convivio funciona igual que antes y esas opciones no aparecen.
- [x] Correr `supabase/08-encuentros-y-sobremesa.sql` desde la misma página para copiar. Hasta que se corra, la Sobremesa, la zona y el enlace privado de la videollamada no aparecen; el menú de convites funciona igual.
- [x] Correr `supabase/09-encuentros-entre-personas.sql` desde la misma página para copiar. Hasta que se corra no aparecen doy y busco, Invitar ni el aviso de bienvenida; la constelación, Próximos y «Primeros poemas que esperan» ya funcionan.
- [x] Correr `supabase/10-mesa-larga-y-simposio.sql` desde la misma página para copiar; después, abrir la primera Mesa abierta.
- [x] Correr `supabase/11-mesa-abierta.sql` (mínima: el aviso de eventos dice «Mesa abierta»).
- [x] Correr `supabase/12-busco-y-ofrezco.sql` (Busco y ofrezco, muestra de obra y consultas).

## Decimotercera parte de la base (2 de enero de 2027)

- [x] Correr `supabase/13-avisos-afuera.sql` y guardar las dos claves (Resend y el bot de Telegram) desde la página para copiar: https://claude.ai/artifact/FG6aoVkcuB3qe1ErGBzvLq. Hasta entonces, el Convivio funciona igual y la opción de recibir avisos por correo o Telegram no aparece. Sin WhatsApp por decisión de Lisandro. (hecho el 2 de enero de 2027: parte 13 corrida y claves guardadas, según Lisandro)
- [x] Correr `supabase/14-preferencias-y-seguir.sql` (perfil en tarjetas, qué recibe cada uno, seguir una Hoja, Sobremesa con IA e imagen), desde la página para copiar. (hecho el 2 de enero de 2027)
- [x] Correr la parte 15 de la base (`supabase/15-mapa.sql`, el mapa) desde https://claude.ai/artifact/LqFenEzuqboJPNkVMZmNpX (hecho el 2 de enero de 2027)
