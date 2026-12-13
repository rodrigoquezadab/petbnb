// ---------- Datos: cuidadores de ejemplo ----------
// Los usan index.html (buscador) y mapa.html.
// lat/lng: centro de la comuna, a propósito: el mapa muestra la zona, no la casa del cuidador.
// servicios: precio por noche (hospedaje en casa del cuidador) y/o por visita (el cuidador va a tu casa:
// comida, agua, arenero y compañía, con foto al terminar).
// ocupado: rangos [desde, hasta] (inclusive) en que el cuidador no está disponible.
const ALOJAMIENTOS = [
  { titulo: 'Casa con patio grande', comuna: 'La Florida, Santiago', lat: -33.52042, lng: -70.60062, mascotas: ['perro'], servicios: { hospedaje: 15000, visita: 7000 },
    nota: 4.9, emoji: '🐕', color: '#ffe8d6', ocupado: [['2026-12-20', '2027-01-03']] },
  { titulo: 'Depto tranquilo para gatos', comuna: 'Providencia, Santiago', lat: -33.42922, lng: -70.61129, mascotas: ['gato'], servicios: { hospedaje: 12000 },
    nota: 4.8, emoji: '🐈', color: '#e3f2fd', ocupado: [['2027-01-15', '2027-01-31']] },
  { titulo: 'Visitas para gatos en tu casa', comuna: 'Ñuñoa, Santiago', lat: -33.45432, lng: -70.59364, mascotas: ['gato'], servicios: { visita: 6000 },
    nota: 5.0, emoji: '🥣', color: '#ede7f6' },
  { titulo: 'Parcela con espacio libre', comuna: 'Colina, Santiago', lat: -33.20247, lng: -70.67491, mascotas: ['perro', 'gato'], servicios: { hospedaje: 18000 },
    nota: 4.7, emoji: '🌳', color: '#e8f5e9' },
  { titulo: 'Comida, agua y paseo corto', comuna: 'Maipú, Santiago', lat: -33.50944, lng: -70.75618, mascotas: ['perro', 'gato'], servicios: { visita: 5500 },
    nota: 4.8, emoji: '🦮', color: '#fff3e0', ocupado: [['2026-12-24', '2026-12-25']] },
  { titulo: 'Experta en aves y exóticos', comuna: 'Viña del Mar', lat: -33.02445, lng: -71.55176, mascotas: ['ave', 'exotico'], servicios: { hospedaje: 14000, visita: 6500 },
    nota: 5.0, emoji: '🦜', color: '#fff8e1' },
  { titulo: 'Cuidado de razas grandes', comuna: 'Puente Alto, Santiago', lat: -33.60953, lng: -70.57547, mascotas: ['perro'], servicios: { hospedaje: 20000 },
    nota: 4.6, emoji: '🐾', color: '#fce4ec', ocupado: [['2026-12-24', '2026-12-26'], ['2027-02-01', '2027-02-28']] },
  { titulo: 'Acuarios y peces', comuna: 'Concepción', lat: -36.82707, lng: -73.05021, mascotas: ['exotico'], servicios: { visita: 5000 },
    nota: 4.9, emoji: '🐠', color: '#e0f7fa' },
];

const MASCOTA_TXT = { perro: 'Perro', gato: 'Gato', ave: 'Ave', exotico: 'Exótico' };
const SERVICIO_TXT = { hospedaje: '🏠 Hospedaje', visita: '🥣 Visita a domicilio' };
