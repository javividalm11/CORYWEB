# Alcance acordado para Cory ? revisi?n interna

Esta lista es para Javier y Cory; no se muestra como publicidad t?cnica en la web p?blica.

**Propuesta:** USD 500 por el proyecto; USD 250 al iniciar y USD 250 al finalizar. Plazo estimado de 10 a 15 d?as despu?s de disponer del material y los accesos necesarios, sujeto a revisiones y autorizaciones externas. Hosting de Cloudflare incluido de parte de Javier, seg?n los l?mites del servicio elegido. Dominio a cargo de Cory y servicios premium externos por separado, con confirmaci?n previa. Un mes de soporte despu?s del lanzamiento para los ajustes y mantenimiento acordados.

| Funci?n propuesta | Implementaci?n actual | Lo necesario para activarla en producci?n |
| --- | --- | --- |
| Dise?o personalizado, f?cil de navegar y m?vil | Recorrido con contenido real de Cory, niveles directos y navegaci?n que permite omitir la animaci?n | Revisar y aprobar textos e identidad |
| B?squeda inmobiliaria / IDX | B?squeda oficial externa funcional y contenedor preparado para IDX insertable | Enlace autorizado y aprobaci?n de MLS/broker cuando corresponda |
| Calendario para llamadas | Selecci?n de d?a y franja horaria; solicitud que Cory confirma. Acceso a calendario externo preparado | Enlace del calendario real si se desea disponibilidad/reserva gestionada por proveedor |
| Notificaciones de consultas y llamadas | Endpoint Cloudflare Email Sending, validaci?n, destinatario fijo y l?mite de solicitudes. Interfaz con detecci?n de disponibilidad | Correo receptor confirmado, remitente habilitado, token del servidor y vinculaciones. Probar entrega real antes de publicar |
| Asistente de IA | Interfaz visible desde el recorrido y accesos persistentes; endpoint Workers AI preparado; gu?a local cuando no est? configurado | Modelo, vinculaci?n AI y control de uso. Confirmar cuotas del proveedor. No hay acceso MLS en tiempo real |
| Tour 3D | Nivel dedicado, vista ilustrativa y contenedor que sustituye la muestra por un recorrido autorizado | Enlace del tour y permiso de uso. No incluye filmaci?n ni producci?n de un tour |
| SEO y contenido ?til para buscadores | Metadatos, canonical, Open Graph, datos del agente, preguntas frecuentes estructuradas, sitemap y robots | Publicar, verificar Search Console y enviar sitemap. No garantiza indexaci?n, posicionamiento ni aparici?n en respuestas de IA |
| Hosting y HTTPS | Carpeta dist preparada para alojamiento y funciones para Cloudflare | Cuenta, dominio, configuraci?n y despliegue autorizados |
| Soporte y entrega | C?digo editable, instrucciones, pruebas y capturas guardadas | Iniciar el periodo de soporte desde el lanzamiento acordado |

Los secretos deben configurarse en Cloudflare, nunca en el HTML. `src/integrations.json` solo contiene enlaces p?blicos y el correo de contacto. Esta entrega local no ha enviado correos reales, no ha publicado el dominio y no presenta una integraci?n pendiente como activa.
