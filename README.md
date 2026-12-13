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
- un buscador con filtro por lugar (sin importar tildes), fechas y tipo de mascota;
- alojamientos de ejemplo;
- experiencias de usuarios ficticias, filtrables por rol.

El buscador filtra sobre datos de ejemplo escritos en el JavaScript. No hay backend.

### Ejecutar en local

```bash
node mvp/server.js
# http://localhost:5173
```

Se publica en GitHub Pages desde la carpeta `mvp/` con el workflow [`.github/workflows/pages.yml`](.github/workflows/pages.yml), en cada push a `main`. En el repositorio, activa *Settings → Pages → Source: GitHub Actions*.

## Stack objetivo

Esquema híbrido:

- **Firebase:** Auth, Storage, Hosting y Firestore para el chat.
- **Backend:** Node.js con Express y Prisma, sobre MySQL.
- **Frontend:** React con Vite.
