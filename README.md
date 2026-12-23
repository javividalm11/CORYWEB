# Close With Cory ? recorrido del prompt Alpine Tower

La portada fue rehecha siguiendo la composici?n y el motor de la referencia: escenario fijo, siete escenas, cinco vuelos de c?mara, 1700vh de scroll con paradas de lectura, paleta lavanda y tipograf?a Playfair Display / Montserrat.

## Inicio Skyline (actualizado)

La web empieza con `skyline-homes.html`, adaptado a Cory, y continua con el recorrido Alpine existente. La introduccion conserva el skyline, el video, la transicion al interior y las tarjetas animadas. Las tarjetas muestran servicios reales, sin inventar precios ni anuncios de propiedades.

- `src/skyline-original.html`: copia intacta de la referencia suministrada.
- `src/skyline-bridge.js`: acciones, rueda, tacto y teclado de la introduccion.
- `src/intro.js` y `src/intro.css`: union de las dos experiencias y calculo de sus tramos de scroll.
- `scripts/prepare-skyline.mjs`: adapta la referencia usando los recursos locales de `assets/skyline/`.
- `node --use-system-ca scripts/prepare-skyline.mjs` regenera `src/skyline.html` al cambiar la adaptacion. Despues ejecutar `node scripts/build.mjs`.
- `node scripts/check-intro.mjs`: verifica ambas experiencias en escritorio y movil, incluido el archivo autonomo.
- Capturas actuales: `previews/skyline/`.

El archivo autonomo actualizado ocupa aproximadamente 67 MB; el HTML de alojamiento, 14 MB. Todos los recursos del inicio estan incrustados y funcionan sin depender de los enlaces originales.

## Panorama interior 360

`src/panorama-tour.js` proyecta un panorama equirectangular completo desde el interior de una esfera, con giro de 360 grados, vista al techo y al suelo, arrastre, teclado y zoom. Incluye respaldo de proyeccion esferica con Canvas 2D. `src/depth-tour.css` conserva los estilos del visor. La imagen es Glasshouse Interior de Dario Barresi / Poly Haven, licencia CC0, guardada en `assets/interior-360.webp`; su procedencia esta en `assets/interior-360-source.json`. No usa APIs de pago ni descarga recursos al abrir la web. Es una demostracion panoramica, no un modelo navegable por habitaciones ni una propiedad anunciada por Cory. Un tour de una propiedad se puede conectar desde `src/integrations.json` con una URL autorizada. `src/depth-tour.js` conserva la implementacion anterior como referencia y ya no se carga.

Verificacion: `node scripts/check-depth.mjs`. Capturas: `previews/depth/`.

## Paneles luxury

`src/luxury.css` unifica los paneles informativos y formularios con las fuentes locales del inicio: Outfit, Poppins y Pinyon Script. Incluye superficies marfil, azul profundo, detalles champagne/lavanda, botones redondeados, retrato enmarcado y efectos de hover que respetan movimiento reducido. La cabecera del panel se mantiene visible durante el scroll. No modifica el scroll ni las dimensiones del visor 360.

Verificacion visual: `node scripts/check-luxury.mjs`. Capturas: `previews/luxury/`.

## Abrir

- `index.html`: archivo aut?nomo con fuentes, im?genes, biblioteca de video y los cinco MP4 incrustados. Se puede abrir directamente en Chrome. Pesa aproximadamente 67 MB por los videos.
- `dist/`: versi?n para alojamiento. Su HTML pesa aproximadamente 14 MB y los cinco MP4 se guardan separados en `dist/assets/ride/`. Usar esta carpeta al preparar la publicaci?n; el HTML aut?nomo supera el l?mite por archivo de algunos proveedores.
- No se ha publicado ni modificado el dominio de Cory.

## Experiencia implementada

- Torre al atardecer ? entrada ? lobby ? fachada ? penthouse ? piscina ? torre nocturna.
- Scroll reversible con suavizado, fotogramas de video dibujados sobre canvas y estados de respaldo con im?genes.
- Niveles estables 00, 01, 08, 16, 32, 40 y 48, con alto contraste, navegaci?n directa y botones anterior/siguiente.
- Los vuelos conectan las escenas; durante las paradas se muestra la imagen original n?tida, no el ?ltimo fotograma comprimido o desenfocado del video.
- Cada parada integra contenido y acciones de Cory: presentaci?n, b?squeda, servicios, tours, asistente y solicitud de llamada.
- Accesos persistentes a b?squeda, llamadas y asistente. Trazo luminoso en el cierre.
- Navegaci?n, encabezado y controles dispuestos seg?n las proporciones del prompt, con adaptaci?n a pantallas de 390 y 360 p?xeles.
- Marca y llamadas a la acci?n adaptadas a Cory. Su presentaci?n, servicios, comunidades y contacto se abren en paneles para mantener el recorrido a pantalla completa.
- Los recursos alpinos son los del prompt proporcionado. Se identifican expresamente como un concepto arquitect?nico y no como propiedades reales de Cory o de Florida.

## Editar y ejecutar

1. Editar los archivos de `src/`.
2. Ejecutar `npm.cmd run build`.
3. Ejecutar `npm.cmd run dev` para revisar en http://127.0.0.1:4174.

Sin dependencias npm. Node 20+ para los scripts. `index.source.html` y `index.html` son archivos generados; no editarlos directamente.

- `src/ride.html`: composici?n del recorrido y textos principales.
- `src/ride.css`: medidas, estilos y adaptaci?n m?vil de la referencia.
- `src/ride.js`: l?nea de tiempo, c?mara, fotogramas y navegaci?n.
- `src/chapters.js` y `src/chapters.css`: contenido por nivel, tiempos de lectura, herramientas y legibilidad.
- `src/integrations.json`: correo p?blico y enlaces autorizados de IDX, tour 3D y calendario. No guardar claves secretas en este archivo.
- `src/decoder.worker.js`: demux MP4Box 0.5.2, WebCodecs y tres codificadores JPEG.
- `src/site-content.html`: contenido profesional de Cory y formulario.
- `src/site-dialogs.html`: solicitudes de llamadas, b?squeda, gu?a y avisos.
- `src/site-interactions.js`: interacciones de los paneles.
- `src/site.css`: estilos del contenido complementario.
- `src/head.html`: metadatos SEO.
- `assets/ride/sources.json`: procedencia de los siete fondos y los cinco videos originales.

La versi?n anterior est? conservada en `versions/before-alpine-redesign/`.

## Servicios que necesitan configuraci?n para producci?n

- La b?squeda abre el buscador existente de Cory en Coldwell Banker. Un IDX insertado requiere su enlace y las autorizaciones correspondientes.
- `functions/api/leads.js` prepara el env?o autom?tico por Cloudflare Email Sending. Requiere los secretos `CF_EMAIL_API_TOKEN`, `CF_ACCOUNT_ID`, `LEAD_EMAIL_FROM`, `LEAD_EMAIL_TO` y una vinculaci?n `LEAD_LIMITER` con m?todo `limit({key})`. El remitente debe estar configurado para Email Sending y el destinatario debe cumplir los requisitos de la cuenta.
- Los formularios detectan si el servicio est? configurado. Solo muestran aceptaci?n despu?s de una respuesta v?lida del proveedor. Si no hay servicio configurado, preparan un correo en la aplicaci?n del visitante y lo indican. Si falla el proveedor, conservan los datos e informan que no se pudo confirmar el env?o.
- El destinatario real se fija ?nicamente desde el servidor; el visitante no puede cambiarlo. La API valida origen, formato, tama?o y l?mite de solicitudes. Las pruebas usan respuestas simuladas y no env?an correos reales.
- La solicitud de llamada recoge una preferencia que Cory confirma; no simula una reserva confirmada. Si se proporciona `calendarUrl`, aparece el acceso al calendario real de Cory.
- Si se proporciona `idxEmbedUrl`, se habilita un contenedor para cargar el buscador autorizado; sin ese enlace se conserva la b?squeda oficial externa.
- Si se proporciona `tourEmbedUrl`, la vista ilustrativa se sustituye por un iframe del recorrido 3D autorizado. La carga del proveedor se realiza cuando el visitante lo solicita.
- El chatbot usa Gemini desde `functions/api/guide.js`. Solo requiere el secreto `GEMINI_API_KEY`. La clave nunca se incluye en el HTML; ver `GEMINI-SETUP.md`.
- El recorrido arquitect?nico de la portada es un video controlado por scroll. No se presenta como un tour 3D de una propiedad real. Para insertar uno hace falta el enlace autorizado del proveedor.
- Revisar textos e identidad con Cory y su brokerage antes de publicar; conectar dominio, HTTPS, Search Console y sitemap despu?s.

## Verificaci?n

`npm.cmd run check:browser` comprueba en Chrome headless el recorrido, la decodificaci?n, el scroll inverso, los paneles, la solicitud de llamada, el movimiento reducido y las dimensiones m?viles. Guarda capturas y resultados en `previews/chapters/`. Tambi?n abre el archivo aut?nomo mediante file:// para verificar que contiene sus videos.

`npm.cmd test` ejecuta las doce pruebas de los endpoints de IA y notificaciones con proveedor simulado y sin consumo real.

Las pruebas de m?vil usan emulaci?n de dimensiones en Chrome, no dispositivos f?sicos. WebCodecs se utiliza cuando est? disponible; otros navegadores disponen de respaldo mediante video nativo y escenas est?ticas.

Las integraciones externas y el env?o real de correos no est?n activados ni probados en producci?n.

## Fuentes

- Dise?o y recursos del prompt Alpine Tower proporcionado por Javier.
- MP4Box 0.5.2: https://unpkg.com/mp4box@0.5.2/dist/mp4box.all.min.js
- Datos profesionales y retrato: https://coryprado.sites.cbmoxi.com/
- Referencias de Cory: https://www.zillow.com/profile/CoryPrado y https://vastardisteam.com/
- Recursos ilustrativos anteriores y prompt de la imagen generada: `assets/sources.json` y `assets/hero-prompt.txt`.
- Cloudflare AI: https://developers.cloudflare.com/workers-ai/configuration/bindings/

Documentaci?n del env?o de correos: https://developers.cloudflare.com/api/email-sending/methods/send/

Alcance de la propuesta y estado de cada integraci?n: `PROJECT-SCOPE.md`.
