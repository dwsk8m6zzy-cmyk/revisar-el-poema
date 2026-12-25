# Conexión con Supabase (datos públicos)

Estos dos datos van dentro de la aplicación y los ve el navegador de cada persona. No son secretos: lo que protege los poemas son las reglas de acceso de `01-esquema.sql`.

| Dato | Valor |
|---|---|
| Dirección del proyecto | `https://qhcxzomleozlwpvozsnx.supabase.co` |
| Clave pública | `sb_publishable_hjl48EeYR-aJPfqhwVZlvQ_b-n6j54-` |

La clave secreta (*Secret* o *service_role*) no se guarda acá ni en ningún otro archivo del repositorio.

Verificado el 25 de diciembre de 2026: el ingreso por correo está activo y, sin cuenta, la tabla de poemas responde «permiso denegado».

## Revisar el poema (ida y vuelta)

El Convivio abre la versión nueva, servida por Grok dentro del sitio:

```
https://laboratoriodelpoeta.com/revisar/#poema=TEXTO&volver=%2Fconvivio%2Fh%2FID
```

La vuelta llega a `/convivio/h/ID#version=TEXTO&marcas=JSON`, con los espacios como `+`. El contrato está en `docs/CONVIVIO.md` de la rama `etapa-1`. Lo probaron dos sesiones de Claude en el sitio real el 25 de diciembre de 2026: teléfono, iPad y computadora. La vieja (`/start#revisar`) ya no se usa.
