// ---------- Mapa de servicios: cuidadores (hospedaje y visitas) y veterinarias ----------
// Mobile first y pocos datos: la lista funciona siempre; Leaflet (~40 KB) y los mosaicos del mapa
// se descargan solo cuando hace falta (con ahorro de datos, solo si el usuario lo pide).

const LEAFLET = {
  css: { href: 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css', sri: 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=' },
  js: { src: 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js', sri: 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=' },
};

// Regiones con su vista inicial [lat, lng, zoom]. Las de cuidadores se deducen de la comuna.
const REGIONES_MAPA = {
  'Metropolitana': [-33.45, -70.63, 11],
  'Valparaíso': [-33.03, -71.55, 13],
  'Biobío': [-36.82, -73.04, 13],
  'Ñuble': [-36.6, -72.1, 13],
  'Antofagasta': [-23.6, -70.4, 12],
  'Coquimbo': [-29.91, -71.25, 12],
  'La Araucanía': [-38.74, -72.6, 12],
  'Los Lagos': [-41.47, -72.94, 12],
  '': [-36.5, -71.5, 5],   // todo Chile
};
const REGION_DE_COMUNA = { 'Viña del Mar': 'Valparaíso', 'Concepción': 'Biobío' };

const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clp = n => n.toLocaleString('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 });
const telHref = t => 'tel:' + t.replace(/[^\d+]/g, '');
const ahorro = () => document.documentElement.dataset.ahorro === 'si';

// Todos los lugares en un solo formato
const LUGARES = [
  ...ALOJAMIENTOS.map((a, i) => {
    const comuna = a.comuna.split(',')[0];
    const s = Object.keys(a.servicios);
    return {
      id: `c${i}`, tipo: 'cuidador', capas: s, lat: a.lat, lng: a.lng, mascotas: a.mascotas,
      region: REGION_DE_COMUNA[comuna] || 'Metropolitana',
      icono: s.length > 1 ? '🐾' : s[0] === 'visita' ? '🥣' : '🏠',
      titulo: a.titulo, sub: `${comuna} · zona aproximada`,
      detalle: Object.entries(a.servicios).map(([k, p]) => `${SERVICIO_TXT[k]}: ${clp(p)} / ${k === 'visita' ? 'visita' : 'noche'}`),
      nota: a.nota,
    };
  }),
  ...VETERINARIAS.map((v, i) => ({
    id: `v${i}`, tipo: 'vet', capas: ['vet'], lat: v.lat, lng: v.lng, region: v.region, h24: v.h24,
    icono: '🩺', titulo: v.nombre,
    sub: `${v.direccion}, ${v.comuna}${v.ubic === 'exacta' ? '' : ` · ubicación aproximada (${v.ubic})`}`,
    detalle: [v.h24 ? '24 horas' : 'Horario no confirmado'], tel: v.tel,
  })),
];

const form = document.getElementById('mapFilters');
const lista = document.getElementById('lugares');
const contador = document.getElementById('mapCount');
let mapa = null;
const marcadores = {};

// ---------- Filtros ----------
form.elements.region.innerHTML = Object.keys(REGIONES_MAPA)
  .map(r => `<option value="${esc(r)}">${r === '' ? 'Todo Chile' : r === 'Metropolitana' ? 'Región Metropolitana' : esc(r)}</option>`).join('');
form.elements.region.value = 'Metropolitana';

const capasActivas = () => [...form.querySelectorAll('[data-capa][aria-pressed="true"]')].map(b => b.dataset.capa);

function filtrar() {
  const capas = capasActivas();
  const region = form.elements.region.value;
  const mascota = form.elements.mascota.value;
  const solo24 = form.elements.h24.checked;
  return LUGARES.filter(l =>
    l.capas.some(c => capas.includes(c)) &&
    (!region || l.region === region) &&
    (!mascota || l.tipo !== 'cuidador' || l.mascotas.includes(mascota)) &&
    (!solo24 || l.tipo !== 'vet' || l.h24));
}

function popupHtml(l) {
  const extra = l.tipo === 'vet'
    ? `<a href="${esc(telHref(l.tel))}">📞 ${esc(l.tel)}</a> · <a href="https://www.google.com/maps/dir/?api=1&destination=${l.lat},${l.lng}" target="_blank" rel="noopener">Cómo llegar</a>`
    : `<a href="./#buscar">Buscar y reservar</a>`;
  return `<strong>${esc(l.titulo)}</strong><br><small>${esc(l.sub)}</small><br>${l.detalle.map(esc).join('<br>')}<br>${extra}`;
}

function pintar() {
  const visibles = filtrar();
  contador.textContent = `${visibles.length} lugar(es)`;
  lista.innerHTML = visibles.map(l => `
    <li>
      <button type="button" class="lugar" data-id="${l.id}">
        <span class="lugar-icono" aria-hidden="true">${l.icono}</span>
        <span><strong>${esc(l.titulo)}</strong><small>${esc(l.sub)}</small><small>${l.detalle.map(esc).join(' · ')}</small></span>
      </button>
      ${l.tel ? `<a class="lugar-tel" href="${esc(telHref(l.tel))}" aria-label="Llamar a ${esc(l.titulo)}">📞</a>` : ''}
    </li>`).join('') || '<li class="muted">No hay lugares con esos filtros.</li>';

  if (!mapa) return;
  const ids = new Set(visibles.map(l => l.id));
  for (const [id, m] of Object.entries(marcadores)) {
    if (ids.has(id)) m.addTo(mapa); else m.remove();
  }
}

form.addEventListener('click', e => {
  const b = e.target.closest('[data-capa]');
  if (!b) return;
  b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
  pintar();
});
form.addEventListener('change', e => {
  if (e.target.name === 'region' && mapa) {
    const [lat, lng, z] = REGIONES_MAPA[e.target.value];
    mapa.setView([lat, lng], z);
  }
  pintar();
});

// Tocar un lugar de la lista lo muestra en el mapa
lista.addEventListener('click', e => {
  const b = e.target.closest('.lugar');
  if (!b || !mapa) return;
  const m = marcadores[b.dataset.id];
  mapa.flyTo(m.getLatLng(), Math.max(mapa.getZoom(), 14), { duration: 0.6 });
  m.openPopup();
  document.getElementById('mapa').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
});

// ---------- Mapa (Leaflet bajo demanda) ----------
function cargarRecurso(tag, attrs) {
  return new Promise((ok, falla) => {
    const el = Object.assign(document.createElement(tag), attrs);
    el.crossOrigin = 'anonymous';
    el.onload = ok;
    el.onerror = falla;
    document.head.appendChild(el);
  });
}

async function iniciarMapa() {
  document.getElementById('mapaAhorro').hidden = true;
  try {
    await Promise.all([
      cargarRecurso('link', { rel: 'stylesheet', href: LEAFLET.css.href, integrity: LEAFLET.css.sri }),
      cargarRecurso('script', { src: LEAFLET.js.src, integrity: LEAFLET.js.sri }),
    ]);
  } catch {
    document.getElementById('mapa').innerHTML = '<p class="mapa-error">No se pudo cargar el mapa. Revisa tu conexión; la lista de abajo sigue funcionando.</p>';
    return;
  }
  const [lat, lng, z] = REGIONES_MAPA[form.elements.region.value];
  mapa = L.map('mapa', { zoomControl: true }).setView([lat, lng], z);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(mapa);

  for (const l of LUGARES) {
    const icono = L.divIcon({
      className: `pin pin-${l.tipo}`,
      html: `<span aria-hidden="true">${l.icono}</span>`,
      iconSize: [34, 34], iconAnchor: [17, 17], popupAnchor: [0, -14],
    });
    marcadores[l.id] = L.marker([l.lat, l.lng], { icon: icono, title: l.titulo, alt: l.titulo }).bindPopup(popupHtml(l));
  }
  pintar();

  // "Cerca de mí": la ubicación se usa solo en el teléfono para centrar el mapa; no se envía a ningún lado
  if ('geolocation' in navigator) {
    const btn = document.getElementById('cercaBtn');
    btn.hidden = false;
    btn.addEventListener('click', () => {
      btn.textContent = '📍 Buscando…';
      navigator.geolocation.getCurrentPosition(p => {
        btn.textContent = '📍 Cerca de mí';
        mapa.setView([p.coords.latitude, p.coords.longitude], 14);
        L.circleMarker([p.coords.latitude, p.coords.longitude], { radius: 7, color: '#ff5a5f', fillOpacity: 0.9 }).addTo(mapa);
      }, () => { btn.textContent = '📍 Sin permiso de ubicación'; }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
    });
  }
}

pintar();
if (ahorro()) {
  document.getElementById('mapaAhorro').hidden = false;
  document.getElementById('cargarMapa').addEventListener('click', iniciarMapa, { once: true });
} else {
  iniciarMapa();
}
