// ---------- Mapa de servicios con datos reales ----------
// - Cuidadores: anuncios aprobados (js/nube.js), en el centro de su comuna.
// - Veterinarias: directorio revisado (js/datos-veterinarias.js) + OpenStreetMap.
// - Caniles, tiendas y refugios: OpenStreetMap (data/osm-*.json, se actualizan con scripts/actualizar_osm.py).
// Mobile first y pocos datos: cada capa se descarga solo al activarla; Leaflet (~40 KB) y los mosaicos
// solo al mostrar el mapa (con ahorro de datos, solo si el usuario lo pide). La lista funciona siempre.

const LEAFLET = {
  css: { href: 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css', sri: 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=' },
  js: { src: 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js', sri: 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=' },
};

const CAPAS = {
  hospedaje: { icono: '🏠', color: '#ff8a65' },
  visita: { icono: '🥣', color: '#ffb74d' },
  vet: { icono: '🩺', color: '#42a5f5', osm: 'veterinarias' },
  caniles: { icono: '🌳', color: '#66bb6a', osm: 'caniles' },
  tiendas: { icono: '🛍️', color: '#ab47bc', osm: 'tiendas' },
  refugios: { icono: '🐶', color: '#ec407a', osm: 'refugios' },
};
const LISTA_MAX = 40;

const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clp = n => Number(n).toLocaleString('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 });
const telHref = t => 'tel:' + String(t).split(/[;,]/)[0].replace(/[^\d+]/g, '');
const webSegura = u => /^https?:\/\//i.test(u || '') ? u : '';
const ahorro = () => document.documentElement.dataset.ahorro === 'si';
// Horario de OSM ("Mo-Fr 09:00-20:00; Sa 10:00-14:00") en español
const horario = h => h === '24/7' ? '24 horas' : h
  .replace(/\bMo\b/g, 'Lu').replace(/\bTu\b/g, 'Ma').replace(/\bWe\b/g, 'Mi').replace(/\bTh\b/g, 'Ju')
  .replace(/\bFr\b/g, 'Vi').replace(/\bSa\b/g, 'Sá').replace(/\bSu\b/g, 'Do').replace(/\bPH\b/g, 'festivos')
  .replace(/\boff\b|\bclosed\b/g, 'cerrado');

const form = document.getElementById('mapFilters');
const lista = document.getElementById('lugares');
const contador = document.getElementById('mapCount');
const LUGARES = [];             // todos los lugares cargados, en un solo formato
const cargadas = {};            // capa -> promesa de carga (cada capa se descarga una vez)
let CENTROS = { '': [-36.5, -71.5] };
let mapa = null;
let capaPuntos = null;          // renderer canvas para los puntos de OSM (cientos, livianos)
const marcadores = new Map();   // id -> marcador de Leaflet

// ---------- Carga de datos por capa ----------
function cargarCapa(capa) {
  if (cargadas[capa]) return cargadas[capa];
  if (capa === 'hospedaje' || capa === 'visita') {
    cargadas.hospedaje = cargadas.visita = leerAnuncios().then(anuncios => {
      anuncios.forEach(a => {
        const s = Object.keys(a.servicios || {}).filter(k => CAPAS[k]);
        if (!s.length || typeof a.lat !== 'number') return;
        LUGARES.push({
          id: `c-${a.id}`, capas: s, lat: a.lat, lng: a.lng, region: a.region, mascotas: a.mascotas || [], propio: true,
          icono: s.length > 1 ? '🐾' : CAPAS[s[0]].icono, titulo: a.titulo, sub: `${a.comuna} · zona aproximada`,
          detalle: s.map(k => `${CAPAS[k].icono} ${k === 'visita' ? 'Visita' : 'Hospedaje'}: ${clp(a.servicios[k])} / ${k === 'visita' ? 'visita' : 'noche'}`),
          whatsapp: a.whatsapp,
        });
      });
    }).catch(() => { contador.textContent = 'No se pudieron cargar los cuidadores.'; });
    return cargadas[capa];
  }
  cargadas[capa] = fetch(`data/osm-${CAPAS[capa].osm}.json`).then(r => r.json()).then(d => {
    if (capa === 'vet') {
      // Primero el directorio revisado (con 24 h confirmadas); de OSM, solo las que no están ya
      VETERINARIAS.forEach((v, i) => LUGARES.push({
        id: `v${i}`, capas: ['vet'], lat: v.lat, lng: v.lng, region: v.region, h24: v.h24, propio: true,
        icono: '🩺', titulo: v.nombre, sub: `${v.direccion}, ${v.comuna}${v.ubic === 'exacta' ? '' : ' · ubicación aproximada'}`,
        detalle: [v.h24 ? '24 horas' : 'Horario no confirmado'], tel: v.tel, web: webSegura(v.web),
      }));
    }
    d.lugares.forEach(([lat, lng, nombre, region, comuna, tel, web, hor], i) => {
      if (capa === 'vet' && VETERINARIAS.some(v => Math.abs(v.lat - lat) < 0.0015 && Math.abs(v.lng - lng) < 0.0015)) return;
      LUGARES.push({
        id: `${capa}${i}`, capas: [capa], lat, lng, region, h24: hor === '24/7',
        icono: CAPAS[capa].icono, titulo: nombre, sub: [comuna, region].filter(Boolean).join(', '),
        detalle: hor ? [horario(hor)] : [], tel, web: webSegura(web),
      });
    });
  }).catch(() => { contador.textContent = 'No se pudo cargar una capa. Revisa tu conexión.'; });
  return cargadas[capa];
}

// ---------- Filtros ----------
const capasActivas = () => [...form.querySelectorAll('[data-capa][aria-pressed="true"]')].map(b => b.dataset.capa);

function filtrar() {
  const capas = capasActivas();
  const region = form.elements.region.value;
  const mascota = form.elements.mascota.value;
  const solo24 = form.elements.h24.checked;
  return LUGARES.filter(l =>
    l.capas.some(c => capas.includes(c)) &&
    (!region || l.region === region) &&
    (!mascota || !l.mascotas || l.mascotas.includes(mascota)) &&
    (!solo24 || !l.capas.includes('vet') || l.h24));
}

function enlaces(l) {
  const a = [];
  if (l.tel) a.push(`<a href="${esc(telHref(l.tel))}">📞 Llamar</a>`);
  if (l.whatsapp) a.push(`<a href="https://wa.me/${esc(String(l.whatsapp).replace(/\D/g, ''))}" target="_blank" rel="noopener">WhatsApp</a>`);
  if (l.web) a.push(`<a href="${esc(l.web)}" target="_blank" rel="noopener nofollow">Sitio web</a>`);
  if (!l.whatsapp) a.push(`<a href="https://www.google.com/maps/dir/?api=1&destination=${l.lat},${l.lng}" target="_blank" rel="noopener">Cómo llegar</a>`);
  return a.join(' · ');
}

const popupHtml = l => `<strong>${esc(l.titulo)}</strong><br><small>${esc(l.sub)}</small>` +
  `${l.detalle.length ? '<br>' + l.detalle.map(esc).join('<br>') : ''}<br>${enlaces(l)}`;

function marcador(l) {
  if (marcadores.has(l.id)) return marcadores.get(l.id);
  // Directorio propio y cuidadores: pin con emoji. OSM: punto de color en canvas (cientos sin trabar el teléfono)
  const m = l.propio
    ? L.marker([l.lat, l.lng], {
      title: l.titulo, alt: l.titulo,
      icon: L.divIcon({ className: `pin pin-${l.capas.includes('vet') ? 'vet' : 'cuidador'}`, html: `<span aria-hidden="true">${l.icono}</span>`, iconSize: [34, 34], iconAnchor: [17, 17], popupAnchor: [0, -14] }),
    })
    : L.circleMarker([l.lat, l.lng], { renderer: capaPuntos, radius: 7, weight: 2, color: '#fff', fillColor: CAPAS[l.capas[0]].color, fillOpacity: 0.95 });
  m.bindPopup(() => popupHtml(l));
  marcadores.set(l.id, m);
  return m;
}

function pintar() {
  const visibles = filtrar();
  // Con mapa: la lista muestra lo que está a la vista, lo más cercano al centro primero.
  // Sin mapa: todo lo de la región, primero cuidadores y el directorio revisado.
  let enLista = visibles;
  if (mapa) {
    const b = mapa.getBounds();
    const c = mapa.getCenter();
    const d = l => (l.lat - c.lat) ** 2 + ((l.lng - c.lng) * Math.cos(c.lat * Math.PI / 180)) ** 2;
    enLista = visibles.filter(l => b.contains([l.lat, l.lng])).sort((x, y) => d(x) - d(y));
  } else {
    enLista = [...visibles].sort((x, y) => (y.propio || 0) - (x.propio || 0));
  }
  contador.textContent = mapa
    ? `${enLista.length} lugar(es) en esta zona del mapa${visibles.length !== enLista.length ? ` · ${visibles.length} en total con estos filtros` : ''}`
    : `${visibles.length} lugar(es)`;
  const sinCuidadores = capasActivas().some(c => c === 'hospedaje' || c === 'visita') && !LUGARES.some(l => l.whatsapp);
  lista.innerHTML = enLista.slice(0, LISTA_MAX).map(l => `
    <li>
      <button type="button" class="lugar" data-id="${esc(l.id)}">
        <span class="lugar-icono" aria-hidden="true">${l.icono}</span>
        <span><strong>${esc(l.titulo)}</strong><small>${esc(l.sub)}</small>${l.detalle.length ? `<small>${l.detalle.map(esc).join(' · ')}</small>` : ''}</span>
      </button>
      ${l.tel ? `<a class="lugar-tel" href="${esc(telHref(l.tel))}" aria-label="Llamar a ${esc(l.titulo)}">📞</a>` : ''}
    </li>`).join('') ||
    `<li class="muted">No hay lugares con esos filtros${mapa ? ' en esta zona: aleja el mapa o cambia de región' : ''}.</li>`;
  if (enLista.length > LISTA_MAX) lista.insertAdjacentHTML('beforeend', `<li class="muted">… y ${enLista.length - LISTA_MAX} más: acerca el mapa para ver menos.</li>`);
  if (sinCuidadores) lista.insertAdjacentHTML('afterbegin', '<li class="muted">Todavía no hay cuidadores publicados. <a href="publicar.html">¿Cuidas mascotas?</a></li>');

  if (!mapa) return;
  const ids = new Set(visibles.map(l => l.id));
  for (const [id, m] of marcadores) if (!ids.has(id)) m.remove();
  visibles.forEach(l => marcador(l).addTo(mapa));
}

async function actualizar() {
  await Promise.all(capasActivas().map(cargarCapa));
  pintar();
}

function centrarRegion() {
  if (!mapa) return;
  const r = form.elements.region.value;
  mapa.setView(CENTROS[r] || CENTROS[''], !r ? 5 : r === 'Metropolitana' ? 11 : 9);
}

form.addEventListener('click', e => {
  const b = e.target.closest('[data-capa]');
  if (!b) return;
  b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
  actualizar();
});
form.addEventListener('change', e => {
  if (e.target.name === 'region') centrarRegion();
  pintar();
});

// Tocar un lugar de la lista lo muestra en el mapa
lista.addEventListener('click', e => {
  const b = e.target.closest('.lugar');
  if (!b || !mapa) return;
  const l = LUGARES.find(x => x.id === b.dataset.id);
  const m = marcador(l);
  // Sin animación: más liviano en teléfonos sencillos y el popup abre siempre
  mapa.setView([l.lat, l.lng], Math.max(mapa.getZoom(), 15), { animate: false });
  m.addTo(mapa).openPopup();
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
    document.getElementById('mapa').innerHTML = '<p class="mapa-error">No se pudo cargar el mapa. Revisa tu conexión; la lista sigue funcionando.</p>';
    return;
  }
  mapa = L.map('mapa');
  capaPuntos = L.canvas({ padding: 0.3 });
  centrarRegion();
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(mapa);
  mapa.on('moveend', pintar);
  pintar();

  // "Cerca de mí": la ubicación solo centra el mapa en el teléfono; no se envía a ningún lado
  if ('geolocation' in navigator) {
    const btn = document.getElementById('cercaBtn');
    btn.hidden = false;
    btn.addEventListener('click', () => {
      btn.textContent = '📍 Buscando…';
      navigator.geolocation.getCurrentPosition(p => {
        btn.textContent = '📍 Cerca de mí';
        form.elements.region.value = '';
        mapa.setView([p.coords.latitude, p.coords.longitude], 14);
        L.circleMarker([p.coords.latitude, p.coords.longitude], { radius: 7, color: '#ff5a5f', fillOpacity: 0.9 }).addTo(mapa);
      }, () => { btn.textContent = '📍 Sin permiso de ubicación'; }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
    });
  }
}

// ---------- Inicio ----------
fetch('data/regiones.json').then(r => r.json()).then(r => { CENTROS = { '': CENTROS[''], ...r }; }).catch(() => {}).finally(() => {
  const nombres = Object.keys(CENTROS).filter(Boolean).sort((a, b) => a.localeCompare(b, 'es'));
  form.elements.region.innerHTML = '<option value="">Todo Chile</option>' +
    nombres.map(r => `<option value="${esc(r)}">${r === 'Metropolitana' ? 'Región Metropolitana' : esc(r)}</option>`).join('');
  form.elements.region.value = 'Metropolitana';
  actualizar();
  if (ahorro()) {
    document.getElementById('mapaAhorro').hidden = false;
    document.getElementById('cargarMapa').addEventListener('click', iniciarMapa, { once: true });
  } else {
    iniciarMapa();
  }
});
