# Activar los anuncios reales de cuidadores (Firebase)

La app guarda los anuncios de «Ofrece tus cuidados» en **Cloud Firestore** y usa una sesión anónima de **Firebase Authentication** para saber quién publicó. No usa el SDK de Firebase (pesa ~300 KB): habla con su API REST desde `mvp/js/nube.js`.

Todo esto entra en el plan gratuito (Spark). Las fotos se guardan comprimidas dentro del mismo anuncio, así que no hace falta Cloud Storage, que hoy exige un plan pagado.

## Pasos (unos 10 minutos)

1. **Crear el proyecto.** Entra a <https://console.firebase.google.com>, elige «Agregar proyecto» y ponle un nombre. Google Analytics no es necesario.
2. **Crear la base de datos.** Ve a *Compilación → Firestore Database → Crear base de datos*, en **modo de producción**. Elige la ubicación `southamerica-west1` (Santiago).
3. **Publicar las reglas.** En la pestaña *Reglas* de Firestore, pega el contenido de [`firestore.rules`](../firestore.rules) y presiona *Publicar*.
4. **Activar el acceso anónimo.** Ve a *Compilación → Authentication → Comenzar → Método de acceso → Anónimo → Habilitar*.
5. **Registrar la app web.** Ve a *Configuración del proyecto* (⚙️) *→ Tus apps → Web (`</>`)* y registra la app (no hace falta Hosting). Copia `apiKey` y `projectId` en [`mvp/js/config.js`](../mvp/js/config.js).
6. **Restringir la clave** (recomendado). En Google Cloud Console, en *APIs y servicios → Credenciales*, abre la clave «Browser key». Limítala a los sitios `https://rodrigoquezadab.github.io/*` y `http://localhost:*/*`.
7. Sube los cambios a `main`. Desde ese momento, «Publicar» envía anuncios de verdad.

## Aprobar anuncios

Cada anuncio nuevo llega con `estado: "pendiente"` y nadie más lo ve.

Para aprobarlo, ve a *Firestore → Datos → anuncios* y abre el documento. Revisa las fotos (campo `fotos`), el texto y el WhatsApp. Si está bien, cambia `estado` a `aprobado` y aparecerá en la portada y en el mapa en unos minutos; la portada guarda una copia de 5 minutos.

Para rechazarlo, borra el documento, o cambia su estado a `rechazado` si quieres conservarlo.

## Qué protegen las reglas

- Solo se leen anuncios aprobados. Los pendientes no salen de la base.
- Un anuncio solo se puede crear con sesión, siempre como `pendiente` y con la fecha del servidor.
- Las reglas validan cada campo:
  - título, comuna y región;
  - coordenadas dentro de Chile;
  - mascotas permitidas;
  - precios entre $1.000 y $200.000;
  - WhatsApp chileno (`+569` y 8 dígitos);
  - hasta 3 fotos, de 250 KB cada una como máximo.
- Nadie puede editar ni borrar desde la app. Se hace desde la consola.

## Antes de crecer

- **Spam:** activa [App Check](https://firebase.google.com/docs/app-check) con reCAPTCHA Enterprise para que solo la app pueda escribir.
- **Volumen:** el plan gratuito permite 50.000 lecturas y 20.000 escrituras al día. La portada lee una vez cada 5 minutos por visitante.
