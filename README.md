# PetBnB

Plataforma para conectar a dueños de mascotas con anfitriones que cuidan mascotas en su casa.

## MVP (fase 0)

Prototipo estático en HTML, CSS y JavaScript, ubicado en [`mvp/`](mvp/). Incluye:

- un carrusel publicitario en la portada;
- un buscador con filtro por lugar y tipo de mascota;
- alojamientos de ejemplo.

El buscador filtra sobre datos de ejemplo escritos en el JavaScript. No hay backend.

### Ejecutar en local

```bash
node mvp/server.js
# http://localhost:5173
```

Se publica en GitHub Pages desde la carpeta `mvp/` mediante GitHub Actions.

## Stack objetivo

Esquema híbrido:

- **Firebase:** Auth, Storage, Hosting y Firestore para el chat.
- **Backend:** Node.js con Express y Prisma, sobre MySQL.
- **Frontend:** React con Vite.
