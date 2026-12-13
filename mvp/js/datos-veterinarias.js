// ---------- Datos: clínicas veterinarias ----------
// Los usan veterinarias.html (directorio) y mapa.html.
// lat/lng: geocodificadas con OpenStreetMap (Nominatim) en diciembre de 2026.
// ubic: 'exacta' (número o nombre de la clínica), 'calle' (solo la calle) o 'comuna' (centro de la comuna).

const FUENTES = {
  uchile: { nombre: 'uchile.cl', url: 'https://uchile.cl/productos-y-servicios/atencion-de-salud-en-la-universidad-de-chile' },
  udec: { nombre: 'vet.udec.cl', url: 'https://vet.udec.cl/sitio/contacto/' },
  urgenciavet: { nombre: 'urgenciavet.cl', url: 'https://urgenciavet.cl/' },
  cacttus: { nombre: 'cacttus.cl', url: 'https://cacttus.cl/post/veterinarias-24-horas' },
  propio: { nombre: 'sitio de la clínica' },
};

const VETERINARIAS = [
  // Región Metropolitana
  { nombre: 'Hospital Clínico Veterinario U. de Chile · Sede Bilbao', direccion: 'Av. Francisco Bilbao 2854', comuna: 'Providencia', region: 'Metropolitana',
    tel: '+56 2 2977 1840', web: 'https://veterinaria.uchile.cl/', h24: true, tipo: 'Hospital universitario', fuente: 'uchile',
    lat: -33.43525, lng: -70.59156, ubic: 'exacta' },
  { nombre: 'Hospital Clínico Veterinario U. de Chile · Sede Facultad', direccion: 'Av. Santa Rosa 11735', comuna: 'La Pintana', region: 'Metropolitana',
    tel: '+56 2 2978 5523', web: 'https://veterinaria.uchile.cl/', h24: false, tipo: 'Hospital universitario', fuente: 'uchile',
    lat: -33.57461, lng: -70.63213, ubic: 'exacta' },
  { nombre: 'Hospital Clínico Veterinario UNAB', direccion: 'Camino Lo Pinto km 2,5', comuna: 'Colina', region: 'Metropolitana',
    tel: '+56 2 2770 3688', h24: true, tipo: 'Hospital universitario', fuente: 'urgenciavet',
    nota: 'Consultas con hora: lun a vie 8:30–18:30 y sáb 8:30–13:00.',
    lat: -33.26987, lng: -70.73949, ubic: 'calle' },
  { nombre: 'Vet24 · Clínica Veterinaria 24 Horas', direccion: 'General Gorostiaga 1223', comuna: 'Ñuñoa', region: 'Metropolitana',
    tel: '+56 9 9305 3823', web: 'https://vet24.cl/', h24: true, tipo: 'Clínica', fuente: 'propio',
    lat: -33.44362, lng: -70.58202, ubic: 'exacta' },
  { nombre: 'Hospital San Martín', direccion: 'Aragón 6', comuna: 'La Florida', region: 'Metropolitana',
    tel: '+56 2 2347 4400', web: 'https://sanmartinvet.cl/', h24: true, tipo: 'Hospital', fuente: 'urgenciavet',
    lat: -33.5303, lng: -70.59718, ubic: 'calle' },
  { nombre: 'Clínica Veterinaria San Pablo', direccion: 'San Pablo 5040', comuna: 'Quinta Normal', region: 'Metropolitana',
    tel: '+56 2 2773 3382', web: 'https://www.vetsanpablo.cl/', h24: true, tipo: 'Clínica y hospital', fuente: 'propio',
    lat: -33.43509, lng: -70.67427, ubic: 'calle' },
  { nombre: 'Hospital Veterinario Trinidad', direccion: 'Av. Padre Alberto Hurtado 0111', comuna: 'Estación Central', region: 'Metropolitana',
    tel: '+56 2 2276 6198', h24: true, tipo: 'Hospital', fuente: 'urgenciavet',
    lat: -33.46134, lng: -70.68259, ubic: 'calle' },
  { nombre: 'Hospital Veterinario Oriente', direccion: 'Padre Alfredo Arteaga 1660', comuna: 'Lo Barnechea', region: 'Metropolitana',
    tel: '+56 2 2793 1699', h24: true, tipo: 'Hospital', fuente: 'urgenciavet',
    lat: -33.36236, lng: -70.50873, ubic: 'calle' },
  { nombre: 'Hospital Veterinario La Dehesa', direccion: 'El Rodeo 13467', comuna: 'Lo Barnechea', region: 'Metropolitana',
    tel: '+56 9 4574 7696', h24: true, tipo: 'Hospital', fuente: 'urgenciavet',
    lat: -33.35194, lng: -70.51199, ubic: 'exacta' },
  { nombre: 'Integravet Las Condes', direccion: 'Latadía 5017', comuna: 'Las Condes', region: 'Metropolitana',
    tel: '+56 2 2228 8100', h24: true, tipo: 'Clínica', fuente: 'urgenciavet',
    lat: -33.4279, lng: -70.57112, ubic: 'exacta' },
  { nombre: 'Medvet', direccion: 'Av. Ossa 1778', comuna: 'La Reina', region: 'Metropolitana',
    tel: '+56 2 2905 3536', h24: true, tipo: 'Clínica', fuente: 'urgenciavet',
    lat: -33.43627, lng: -70.57418, ubic: 'exacta' },
  { nombre: 'Helpet Hospital Veterinario', direccion: 'Av. Gral. San Martín 14280, Chicureo', comuna: 'Colina', region: 'Metropolitana',
    tel: '+56 9 7331 0415', h24: true, tipo: 'Hospital', fuente: 'urgenciavet',
    lat: -33.20247, lng: -70.67491, ubic: 'comuna' },
  { nombre: 'Hospital Veterinario Alemán', direccion: 'Simón Bolívar 2197', comuna: 'Ñuñoa', region: 'Metropolitana',
    tel: '+56 2 2769 9409', h24: false, tipo: 'Hospital', fuente: 'cacttus',
    lat: -33.44815, lng: -70.58169, ubic: 'calle' },

  // Valparaíso
  { nombre: 'Clínica Veterinaria Los Castaños', direccion: 'Quillota 156', comuna: 'Viña del Mar', region: 'Valparaíso',
    tel: '+56 32 365 0812', h24: true, tipo: 'Clínica', fuente: 'cacttus',
    lat: -33.02157, lng: -71.54711, ubic: 'exacta' },
  { nombre: 'Centro Veterinario Recreo', direccion: 'Diego Portales 456', comuna: 'Viña del Mar', region: 'Valparaíso',
    tel: '+56 32 239 4639', h24: true, tipo: 'Clínica', fuente: 'cacttus',
    lat: -33.02625, lng: -71.56293, ubic: 'calle' },

  // Biobío y Ñuble
  { nombre: 'Clínica Veterinaria Universidad de Concepción', direccion: 'Victoria 495, Barrio Universitario', comuna: 'Concepción', region: 'Biobío',
    tel: '+56 41 220 7347', web: 'https://vet.udec.cl/', h24: false, tipo: 'Clínica universitaria', fuente: 'udec',
    lat: -36.83247, lng: -73.0358, ubic: 'calle' },
  { nombre: 'Hospital Veterinario Concepción', direccion: 'Bernardino Corral 117', comuna: 'Concepción', region: 'Biobío',
    tel: '+56 41 293 5273', h24: true, tipo: 'Hospital', fuente: 'cacttus',
    lat: -36.8178, lng: -73.0259, ubic: 'exacta' },
  { nombre: 'SOS Vet', direccion: 'Av. Lientur 669', comuna: 'Concepción', region: 'Biobío',
    tel: '+56 41 318 0869', h24: false, tipo: 'Urgencias', fuente: 'cacttus',
    lat: -36.81069, lng: -73.04474, ubic: 'calle' },
  { nombre: 'Hospital Veterinario Universidad de Concepción', direccion: 'Av. Vicente Méndez 595', comuna: 'Chillán', region: 'Ñuble',
    tel: '+56 42 220 8790', web: 'https://vet.udec.cl/', h24: false, tipo: 'Hospital universitario', fuente: 'udec',
    lat: -36.59808, lng: -72.08164, ubic: 'exacta' },

  // Norte y sur
  { nombre: 'Centro Integral de Mascotas', direccion: 'Av. Edmundo Pérez Zujovic 5440', comuna: 'Antofagasta', region: 'Antofagasta',
    tel: '+56 9 3321 4120', h24: false, tipo: 'Clínica', fuente: 'cacttus',
    lat: -23.56384, lng: -70.39918, ubic: 'calle' },
  { nombre: 'Clínica Veterinaria Antakari', direccion: 'Av. Juan Cisternas 2902', comuna: 'La Serena', region: 'Coquimbo',
    tel: '+56 9 3408 2534', h24: false, tipo: 'Clínica', fuente: 'cacttus',
    lat: -29.90895, lng: -71.24232, ubic: 'calle' },
  { nombre: 'Veterinaria Alcántara', direccion: 'Barros Arana 03805', comuna: 'Temuco', region: 'La Araucanía',
    tel: '+56 9 5340 7251', h24: false, tipo: 'Clínica', fuente: 'cacttus',
    lat: -38.70848, lng: -72.55045, ubic: 'exacta' },
  { nombre: 'Hospital Veterinario del Lago', direccion: 'San Francisco 990', comuna: 'Puerto Montt', region: 'Los Lagos',
    tel: '+56 9 9399 9946', h24: false, tipo: 'Hospital', fuente: 'cacttus',
    lat: -41.46737, lng: -72.92084, ubic: 'calle' },
];

// Orden de norte a sur para el selector de región
const REGIONES = ['Antofagasta', 'Coquimbo', 'Valparaíso', 'Metropolitana', 'Ñuble', 'Biobío', 'La Araucanía', 'Los Lagos'];
