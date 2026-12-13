# PetBnB

Plataforma para conectar a dueños de mascotas con anfitriones que cuidan mascotas en su casa.

## Propuesta

Todo para tu mascota en un solo lugar, en cuatro pilares:

| Pilar | Servicios | Estado |
| --- | --- | --- |
| Cuidado | Hospedaje en casa de anfitrión · guardería de día · paseos | Hospedaje en el MVP |
| Salud | Directorio de veterinarias ([`veterinarias.html`](mvp/veterinarias.html)) · ficha y recordatorio de vacunas | Directorio en el MVP |
| Comunidad | Adopción con fundaciones · mascotas perdidas · mapa de plazas con caniles | Pronto |
| Tienda | Alimentos y accesorios con despacho | Pronto |

### Qué tomamos de otras plataformas (revisión de diciembre de 2026)

- **Dogin y Petme (Chile):** anfitriones verificados y hospedaje sin jaulas, en una casa.
- **Rover y similares:** fotos diarias, chat antes de reservar y reseñas.
- **Tagy:** ficha de la mascota con recordatorio de vacunas.
- **Regrésame:** red de mascotas perdidas.

Lo que nadie junta todavía, y es nuestra diferencia: cuidado, salud, adopción, caniles y tienda en una sola app.

## MVP (fase 0)

Prototipo estático en HTML, CSS y JavaScript, ubicado en [`mvp/`](mvp/). Incluye:

- un carrusel publicitario en la portada;
- los servicios agrupados en cuatro pilares y una franja con lo que da confianza;
- un directorio de clínicas veterinarias de Chile;
- modo oscuro por defecto, con variantes intermedia y clara (botón en el encabezado; se recuerda en el navegador);
- una página para publicar alojamientos ([`publicar.html`](mvp/publicar.html)) con datos mínimos y fotos comprimidas en el teléfono;
- modo de ahorro de datos (botón en el pie de página).
- un buscador con filtro por lugar (sin importar tildes), fechas y tipo de mascota;
- alojamientos de ejemplo;
- experiencias de usuarios ficticias, filtrables por rol.

El buscador filtra sobre datos de ejemplo escritos en el JavaScript. No hay backend.

### Ejecutar en local

```bash
node mvp/server.js
# http://localhost:5173
```

### Mobile first y datos limitados

El sitio se diseña primero para celular: el CSS base es el del teléfono y solo se amplía con `min-width` en pantallas mayores. Pensando en usuarios con planes de datos limitados:

- **Banner:** cada imagen tiene versiones de 360, 560 y 1120 px de alto en WebP. El teléfono parte por la de 360 px y solo pide una mayor si su pantalla la aprovecha. El fondo desenfocado usa una imagen de menos de 1 KB.
- **Ahorro de datos:** se activa solo si el navegador lo pide (Save-Data o red 2G), o con el botón del pie de página. Usa siempre las imágenes de 360 px, no avanza solo el carrusel y comprime más las fotos al publicar.
- **Publicar:** las fotos se achican y se convierten a WebP en el teléfono antes de subirlas (máx. 1280 px, o 960 px con ahorro de datos). Al redibujarlas se eliminan los metadatos, incluida la ubicación GPS. El texto del formulario se guarda como borrador por si se corta la conexión.

### Imágenes del banner

Los originales van en `Imagenes/banner/` (no se publican). Para agregar o cambiar una imagen:

```bash
pip install pillow
python scripts/optimizar_banner.py
```

El script genera en `mvp/img/banner/` las versiones de 360, 560 y 1120 px de alto (solo las que el original permite) y el fondo desenfocado, e imprime la línea para agregar la imagen a `ANUNCIOS` en `mvp/js/app.js` (falta escribir el texto alternativo).

Se publica en GitHub Pages desde la carpeta `mvp/` con el workflow [`.github/workflows/pages.yml`](.github/workflows/pages.yml), en cada push a `main`. En el repositorio, activa *Settings → Pages → Source: GitHub Actions*.

## Stack objetivo

Esquema híbrido:

- **Firebase:** Auth, Storage, Hosting y Firestore para el chat.
- **Backend:** Node.js con Express y Prisma, sobre MySQL.
- **Frontend:** React con Vite.
