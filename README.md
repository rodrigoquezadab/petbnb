# PetBnB

Plataforma para conectar a dueños de mascotas con anfitriones que cuidan mascotas en su casa.

## Líneas de negocio

La idea es reunir todo lo de mascotas en un solo lugar:

| Servicio | Estado |
| --- | --- |
| Alojamiento con anfitriones | MVP |
| Adopción (refugios y fundaciones) | Próximamente |
| Clínicas veterinarias | Próximamente |
| Venta de alimentos y accesorios | Próximamente |
| Paseo de mascotas | Próximamente |
| Plazas con caniles | Próximamente |

## MVP (fase 0)

Prototipo estático en HTML, CSS y JavaScript, ubicado en [`mvp/`](mvp/). Incluye:

- un carrusel publicitario en la portada;
- una sección con todos los servicios del plan de negocios;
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
