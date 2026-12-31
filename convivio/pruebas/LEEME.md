# Pruebas de El Convivio

Dos pruebas de punta a punta con Playwright, en un iPhone simulado.

## 1. Modo de prueba (`prueba.js`)

Recorre toda la aplicación con los datos inventados del modo de prueba: condiciones, grupo, Hoja, anclas, los cinco tipos de comentario, respuestas, «¿Por qué?», «A mí también», versiones con Huella, la vuelta de Revisar el poema, convites, presentaciones, foto y avisos.

```
node convivio/pruebas/servidor.js &      # sirve /convivio/* en http://localhost:8090
node convivio/pruebas/prueba.js
```

## 2. Integración (`integracion.js`)

La aplicación real, con la biblioteca de Supabase del navegador, contra una copia local de la base de datos con las mismas reglas de acceso. Tres personas: el administrador crea el grupo y la invitación, una alumna entra con el enlace y sube un poema, y alguien de afuera no ve nada.

Hace falta:
- PostgreSQL 16, con `supabase/01-esquema.sql`, `02-conversacion.sql`, `03-anclas.sql`, `04-pauta.sql`, `05-cerradura.sql` y `06-sirvio-y-roles.sql` cargados sobre un esquema `auth` y `storage` mínimo (`auth.users`, `auth.uid()` que lee `request.jwt.claims`);
- PostgREST 13 en el puerto 3000, con `jwt-secret` igual al de la prueba;
- `supabase.js` (UMD de `@supabase/supabase-js` 2.120.0) en esta carpeta, o su ruta en `SUPABASE_UMD`.

Resultado del 26 de diciembre de 2026: 20 de 20 pasos (más el ancla de dos versos, la comparación entre poemas con su aviso, el poema de otro autor, el micropoema el convite con foco y la pauta del autor), sin errores. Esta prueba encontró dos fallas antes del piloto: los códigos de invitación dependían de un permiso de extensión, y las consultas de comentarios y convites tenían dos relaciones posibles con los perfiles.
