# Objetivo a mediano plazo (17-12-2026)

Revisar el poema irá a la App Store (iPhone, iPad, Mac) y a Google Play (celular y tablet), además de la web. Más adelante, una segunda aplicación de mensajería entre poetas, que compartirá con esta el formato del poema y la cuenta del Laboratorio.

## Camino elegido
- Una sola aplicación web; para las tiendas, cajas nativas con Capacitor. No se reescribe en otro sistema.
- Núcleo sin pantalla (los módulos puros de hoy) separado de la presentación: el núcleo servirá también a la mensajería.

## Reglas desde ahora (no cuestan nada)
- Lo que dependa del aparato (guardar, compartir, PDF, iniciar sesión, Drive) queda en pocos lugares, para luego reunirlo en `js/plataforma.js`.
- Todo funciona con los archivos dentro de la aplicación: nada imprescindible cargado desde otro sitio (las fuentes ya son propias).
- El formato del documento sigue versionado (`FORMAT`): es lo que viajará entre aplicaciones.

## Para cuando toque (recordárselo a la persona)
1. Capa de plataforma, funcionamiento sin conexión e instalación desde el navegador.
2. Cajas de Capacitor; inicio de sesión de Google nativo (Google no lo permite dentro de un WebView); prueba en TestFlight y en Google Play.
3. Cuentas y servidor (Supabase) pensados para las dos aplicaciones; «Entrar con Apple» si hay «Entrar con Google»; borrar la cuenta desde la aplicación.
4. Mensajería: denunciar, bloquear y filtrar, como piden las tiendas.
