# Chatbot Gemini: agregar solo la clave

El boton circular abre el asistente desde la introduccion y el recorrido. El chat conserva las ultimas cuatro preguntas y respuestas en memoria mientras la pagina esta abierta. No guarda el historial en el navegador.

## Probar en tu equipo

1. Abre `.dev.vars` en la raiz del proyecto y pega tu clave entre las comillas:

   GEMINI_API_KEY="PEGA_TU_CLAVE_AQUI"

2. Ejecuta `npm.cmd run build` y `npm.cmd run dev` desde esta carpeta.
3. Abre http://127.0.0.1:4174 y utiliza el boton del chatbot.
4. Si cambias la clave, reinicia el servidor de vista previa.

La clave se lee solamente en el servidor. No la pegues en index.html, src/integrations.json ni en el chat. `.dev.vars` esta excluido de Git y no se copia a dist. `.dev.vars.example` es una plantilla sin credenciales.

Abrir index.html mediante file:// permite ver la interfaz y consultar la guia local, pero no ejecutar Gemini. La API necesita el servidor local o Cloudflare Pages Functions.

## Cloudflare Pages

Desde la raiz del repositorio, despliega con Pages Functions (la carpeta `functions` debe formar parte del proyecto). Build: `npm run build`. Carpeta de salida: `dist`.

En la configuracion de Variables y secretos del proyecto Pages, agrega un secreto llamado `GEMINI_API_KEY`. Agregalo al entorno Production y, si lo necesitas, Preview. Vuelve a desplegar para aplicarlo. No basta con subir solamente el HTML a un alojamiento estatico sin Functions.

No es necesario contratar Workers AI ni configurar las antiguas vinculaciones AI y AI_MODEL. Modelo predeterminado: `gemini-3.5-flash-lite`. Puedes cambiarlo mediante la variable opcional `GEMINI_MODEL` sin editar codigo.

## Comportamiento y limites

- Responde sobre los servicios de Cory, sus zonas, contacto y como solicitar una llamada. Contesta en el idioma del visitante.
- No consulta el MLS en tiempo real ni confirma precios, disponibilidad o citas.
- Usa POST /api/guide con instrucciones separadas del historial, timeout y limites de longitud. La clave viaja a Google en el encabezado x-goog-api-key y nunca se devuelve al navegador.
- Incluye un limite basico de 12 solicitudes/minuto por IP y por instancia. Para limites distribuidos de produccion se admite opcionalmente una vinculacion AI_LIMITER. El limite basico no es un tope global de facturacion: configura cuotas en Google segun tu cuenta.
- Si falta la clave, falla Google o no hay conexion, muestra informacion local y permite reintentar; no presenta esa respuesta como una respuesta de IA.
- La disponibilidad y los posibles cargos dependen de tu cuenta y cuotas de Gemini. No se promete uso ilimitado ni gratuito.

Documentacion oficial: https://ai.google.dev/api/generate-content y https://ai.google.dev/gemini-api/docs/models

Validacion: `npm.cmd test` usa respuestas simuladas. La prueba real queda pendiente hasta agregar una clave valida.
