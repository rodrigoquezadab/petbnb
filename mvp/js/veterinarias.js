// ---------- Directorio de clínicas veterinarias ----------
// Datos públicos recopilados en diciembre de 2026 desde los sitios de cada clínica o
// desde directorios de urgencias. Cada entrada indica su fuente.
// h24: true = la fuente indica atención 24 horas; false = no confirmado.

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
    tel: '+56 2 2977 1840', web: 'https://veterinaria.uchile.cl/', h24: true, tipo: 'Hospital universitario', fuente: 'uchile' },
  { nombre: 'Hospital Clínico Veterinario U. de Chile · Sede Facultad', direccion: 'Av. Santa Rosa 11735', comuna: 'La Pintana', region: 'Metropolitana',
    tel: '+56 2 2978 5523', web: 'https://veterinaria.uchile.cl/', h24: false, tipo: 'Hospital universitario', fuente: 'uchile' },
  { nombre: 'Hospital Clínico Veterinario UNAB', direccion: 'Camino Lo Pinto km 2,5', comuna: 'Colina', region: 'Metropolitana',
    tel: '+56 2 2770 3688', h24: true, tipo: 'Hospital universitario', fuente: 'urgenciavet',
    nota: 'Consultas con hora: lun a vie 8:30–18:30 y sáb 8:30–13:00.' },
  { nombre: 'Vet24 · Clínica Veterinaria 24 Horas', direccion: 'General Gorostiaga 1223', comuna: 'Ñuñoa', region: 'Metropolitana',
    tel: '+56 9 9305 3823', web: 'https://vet24.cl/', h24: true, tipo: 'Clínica', fuente: 'propio' },
  { nombre: 'Hospital San Martín', direccion: 'Aragón 6', comuna: 'La Florida', region: 'Metropolitana',
    tel: '+56 2 2347 4400', web: 'https://sanmartinvet.cl/', h24: true, tipo: 'Hospital', fuente: 'urgenciavet' },
  { nombre: 'Clínica Veterinaria San Pablo', direccion: 'San Pablo 5040', comuna: 'Quinta Normal', region: 'Metropolitana',
    tel: '+56 2 2773 3382', web: 'https://www.vetsanpablo.cl/', h24: true, tipo: 'Clínica y hospital', fuente: 'propio' },
  { nombre: 'Hospital Veterinario Trinidad', direccion: 'Av. Padre Alberto Hurtado 0111', comuna: 'Estación Central', region: 'Metropolitana',
    tel: '+56 2 2276 6198', h24: true, tipo: 'Hospital', fuente: 'urgenciavet' },
  { nombre: 'Hospital Veterinario Oriente', direccion: 'Padre Alfredo Arteaga 1660', comuna: 'Lo Barnechea', region: 'Metropolitana',
    tel: '+56 2 2793 1699', h24: true, tipo: 'Hospital', fuente: 'urgenciavet' },
  { nombre: 'Hospital Veterinario La Dehesa', direccion: 'El Rodeo 13467', comuna: 'Lo Barnechea', region: 'Metropolitana',
    tel: '+56 9 4574 7696', h24: true, tipo: 'Hospital', fuente: 'urgenciavet' },
  { nombre: 'Integravet Las Condes', direccion: 'Latadía 5017', comuna: 'Las Condes', region: 'Metropolitana',
    tel: '+56 2 2228 8100', h24: true, tipo: 'Clínica', fuente: 'urgenciavet' },
  { nombre: 'Medvet', direccion: 'Av. Ossa 1778', comuna: 'La Reina', region: 'Metropolitana',
    tel: '+56 2 2905 3536', h24: true, tipo: 'Clínica', fuente: 'urgenciavet' },
  { nombre: 'Helpet Hospital Veterinario', direccion: 'Av. Gral. San Martín 14280, Chicureo', comuna: 'Colina', region: 'Metropolitana',
    tel: '+56 9 7331 0415', h24: true, tipo: 'Hospital', fuente: 'urgenciavet' },
  { nombre: 'Hospital Veterinario Alemán', direccion: 'Simón Bolívar 2197', comuna: 'Ñuñoa', region: 'Metropolitana',
    tel: '+56 2 2769 9409', h24: false, tipo: 'Hospital', fuente: 'cacttus' },

  // Valparaíso
  { nombre: 'Clínica Veterinaria Los Castaños', direccion: 'Quillota 156', comuna: 'Viña del Mar', region: 'Valparaíso',
    tel: '+56 32 365 0812', h24: true, tipo: 'Clínica', fuente: 'cacttus' },
  { nombre: 'Centro Veterinario Recreo', direccion: 'Diego Portales 456', comuna: 'Viña del Mar', region: 'Valparaíso',
    tel: '+56 32 239 4639', h24: true, tipo: 'Clínica', fuente: 'cacttus' },

  // Biobío y Ñuble
  { nombre: 'Clínica Veterinaria Universidad de Concepción', direccion: 'Victoria 495, Barrio Universitario', comuna: 'Concepción', region: 'Biobío',
    tel: '+56 41 220 7347', web: 'https://vet.udec.cl/', h24: false, tipo: 'Clínica universitaria', fuente: 'udec' },
  { nombre: 'Hospital Veterinario Concepción', direccion: 'Bernardino Corral 117', comuna: 'Concepción', region: 'Biobío',
    tel: '+56 41 293 5273', h24: true, tipo: 'Hospital', fuente: 'cacttus' },
  { nombre: 'SOS Vet', direccion: 'Av. Lientur 669', comuna: 'Concepción', region: 'Biobío',
    tel: '+56 41 318 0869', h24: false, tipo: 'Urgencias', fuente: 'cacttus' },
  { nombre: 'Hospital Veterinario Universidad de Concepción', direccion: 'Av. Vicente Méndez 595', comuna: 'Chillán', region: 'Ñuble',
    tel: '+56 42 220 8790', web: 'https://vet.udec.cl/', h24: false, tipo: 'Hospital universitario', fuente: 'udec' },

  // Norte y sur
  { nombre: 'Centro Integral de Mascotas', direccion: 'Av. Edmundo Pérez Zujovic 5440', comuna: 'Antofagasta', region: 'Antofagasta',
    tel: '+56 9 3321 4120', h24: false, tipo: 'Clínica', fuente: 'cacttus' },
  { nombre: 'Clínica Veterinaria Antakari', direccion: 'Av. Juan Cisternas 2902', comuna: 'La Serena', region: 'Coquimbo',
    tel: '+56 9 3408 2534', h24: false, tipo: 'Clínica', fuente: 'cacttus' },
  { nombre: 'Veterinaria Alcántara', direccion: 'Barros Arana 03805', comuna: 'Temuco', region: 'La Araucanía',
    tel: '+56 9 5340 7251', h24: false, tipo: 'Clínica', fuente: 'cacttus' },
  { nombre: 'Hospital Veterinario del Lago', direccion: 'San Francisco 990', comuna: 'Puerto Montt', region: 'Los Lagos',
    tel: '+56 9 9399 9946', h24: false, tipo: 'Hospital', fuente: 'cacttus' },
];

// Orden de norte a sur para el selector de región
const REGIONES = ['Antofagasta', 'Coquimbo', 'Valparaíso', 'Metropolitana', 'Ñuble', 'Biobío', 'La Araucanía', 'Los Lagos'];

const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const normalizar = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const telHref = t => 'tel:' + t.replace(/[^\d+]/g, '');
const mapaHref = v => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(`${v.nombre}, ${v.direccion}, ${v.comuna}, Chile`);

function renderVeterinarias(lista) {
  document.getElementById('vetCount').textContent = `${lista.length} de ${VETERINARIAS.length} clínicas`;
  document.getElementById('vetList').innerHTML = lista.map(v => {
    const f = FUENTES[v.fuente];
    const fuente = f.url ? `<a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.nombre)}</a>` : esc(f.nombre);
    return `
    <article class="vet">
      <div class="vet-head">
        <h3>${esc(v.nombre)}</h3>
        <span class="status ${v.h24 ? 'status-on' : ''}">${v.h24 ? '24 horas' : 'Horario no confirmado'}</span>
      </div>
      <p class="vet-type">${esc(v.tipo)} · ${esc(v.comuna)}, ${esc(v.region === 'Metropolitana' ? 'Región Metropolitana' : v.region)}</p>
      <p class="vet-addr"><a href="${esc(mapaHref(v))}" target="_blank" rel="noopener">${esc(v.direccion)}, ${esc(v.comuna)}</a></p>
      ${v.nota ? `<p class="vet-note">${esc(v.nota)}</p>` : ''}
      <div class="vet-actions">
        <a class="btn" href="${esc(telHref(v.tel))}">📞 ${esc(v.tel)}</a>
        ${v.web ? `<a class="btn btn-outline" href="${esc(v.web)}" target="_blank" rel="noopener">Sitio web</a>` : ''}
      </div>
      <p class="vet-src">Fuente: ${fuente}</p>
    </article>`;
  }).join('') || '<p class="muted">No hay clínicas con esos filtros.</p>';
}

function iniciarDirectorio() {
  const form = document.getElementById('vetFilter');
  const region = form.elements.region;
  region.innerHTML = '<option value="">Todas las regiones</option>' +
    REGIONES.map(r => `<option value="${esc(r)}">${esc(r === 'Metropolitana' ? 'Región Metropolitana' : r)}</option>`).join('');

  const filtrar = () => {
    const q = normalizar(form.elements.q.value.trim());
    const r = region.value;
    const solo24 = form.elements.h24.checked;
    renderVeterinarias(VETERINARIAS.filter(v =>
      (!q || normalizar(`${v.nombre} ${v.comuna} ${v.direccion}`).includes(q)) &&
      (!r || v.region === r) &&
      (!solo24 || v.h24)));
  };
  form.addEventListener('input', filtrar);
  form.addEventListener('submit', e => { e.preventDefault(); filtrar(); });
  filtrar();
}

iniciarDirectorio();
