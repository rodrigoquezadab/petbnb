// ---------- Directorio de clínicas veterinarias ----------
// Los datos están en js/datos-veterinarias.js. Datos públicos recopilados en diciembre de 2026 desde los sitios de cada clínica o
// desde directorios de urgencias. Cada entrada indica su fuente.
// h24: true = la fuente indica atención 24 horas; false = no confirmado.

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
