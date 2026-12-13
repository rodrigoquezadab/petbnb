// ---------- Publicar alojamiento: datos mínimos y fotos comprimidas en el teléfono ----------
// En el MVP no hay servidor: al publicar se arma el envío y se muestra cuánto pesaría.
// Las fotos se redibujan en un canvas, lo que además elimina los metadatos (EXIF, ubicación GPS).

const MAX_FOTOS = 3;
const MASCOTA_TXT = { perro: 'Perro', gato: 'Gato', ave: 'Ave', exotico: 'Exótico' };
const BORRADOR = 'borrador-publicacion';
const form = document.getElementById('pubForm');
const inputFotos = document.getElementById('fotos');
const thumbs = document.getElementById('thumbs');
const info = document.getElementById('fotosInfo');
const errorBox = document.getElementById('pubError');
const resultado = document.getElementById('pubResult');
const fotos = []; // { blob, url, original }

const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const kb = n => n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1).replace('.', ',')} MB` : `${Math.max(1, Math.round(n / 1024))} KB`;
const ahorro = () => document.documentElement.dataset.ahorro === 'si';

// Con ahorro de datos, fotos más chicas y más comprimidas
const ajustes = () => ahorro() ? { lado: 960, calidad: 0.6 } : { lado: 1280, calidad: 0.72 };

async function cargarImagen(file) {
  if ('createImageBitmap' in window) {
    try { return await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch { /* sigue con <img> */ }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}

const aBlob = (canvas, tipo, calidad) => new Promise(r => canvas.toBlob(r, tipo, calidad));

async function comprimir(file) {
  const { lado, calidad } = ajustes();
  const img = await cargarImagen(file);
  const w0 = img.width, h0 = img.height;
  const escala = Math.min(1, lado / Math.max(w0, h0));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(w0 * escala);
  canvas.height = Math.round(h0 * escala);
  canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
  img.close?.();
  // WebP si el navegador sabe generarlo; si no, JPEG
  let blob = await aBlob(canvas, 'image/webp', calidad);
  if (!blob || blob.type !== 'image/webp') blob = await aBlob(canvas, 'image/jpeg', calidad);
  // Siempre se usa la versión redibujada, aunque la original fuera chica: así nunca viajan metadatos
  return blob;
}

function pintarFotos() {
  thumbs.innerHTML = fotos.map((f, i) => `
    <li>
      <img src="${f.url}" alt="Foto ${i + 1}">
      <span>${kb(f.original)} → <strong>${kb(f.blob.size)}</strong></span>
      <button type="button" data-quitar="${i}" aria-label="Quitar foto ${i + 1}">✕</button>
    </li>`).join('');
  const total = fotos.reduce((s, f) => s + f.blob.size, 0);
  const orig = fotos.reduce((s, f) => s + f.original, 0);
  info.textContent = fotos.length
    ? `${fotos.length} de ${MAX_FOTOS} fotos · ${kb(total)} en vez de ${kb(orig)}${ahorro() ? ' (ahorro de datos)' : ''}.`
    : 'Se guardan livianas y sin datos de ubicación.';
  inputFotos.disabled = fotos.length >= MAX_FOTOS;
}

inputFotos.addEventListener('change', async () => {
  const elegidas = [...inputFotos.files].slice(0, MAX_FOTOS - fotos.length);
  inputFotos.value = '';
  if (!elegidas.length) return;
  info.textContent = 'Achicando fotos…';
  for (const file of elegidas) {
    if (!file.type.startsWith('image/')) continue;
    try {
      const blob = await comprimir(file);
      fotos.push({ blob, url: URL.createObjectURL(blob), original: file.size });
    } catch {
      info.textContent = `No se pudo leer «${file.name}». Prueba con otra foto.`;
    }
  }
  pintarFotos();
});

thumbs.addEventListener('click', e => {
  const i = e.target.dataset.quitar;
  if (i === undefined) return;
  URL.revokeObjectURL(fotos[i].url);
  fotos.splice(Number(i), 1);
  pintarFotos();
});

// Muestra solo los precios de los servicios marcados
function mostrarPrecios() {
  const elegidos = [...form.querySelectorAll('[name=servicios]:checked')].map(c => c.value);
  form.querySelectorAll('[data-para]').forEach(el => { el.hidden = !elegidos.includes(el.dataset.para); });
}
form.querySelectorAll('[name=servicios]').forEach(c => c.addEventListener('change', mostrarPrecios));

// Contador de la descripción
const desc = form.elements.descripcion;
const contador = document.getElementById('descCount');
const contar = () => { contador.textContent = `${desc.value.length}/280`; };
desc.addEventListener('input', contar);

// Borrador de texto en el teléfono (las fotos no: pesarían demasiado)
function leerDatos() {
  const d = new FormData(form);
  return {
    titulo: (d.get('titulo') || '').trim(),
    comuna: (d.get('comuna') || '').trim(),
    mascotas: d.getAll('mascotas'),
    servicios: d.getAll('servicios'),
    precio: d.getAll('servicios').includes('hospedaje') ? Number(d.get('precio')) || null : null,
    precioVisita: d.getAll('servicios').includes('visita') ? Number(d.get('precioVisita')) || null : null,
    descripcion: (d.get('descripcion') || '').trim(),
  };
}
form.addEventListener('input', () => {
  try { localStorage.setItem(BORRADOR, JSON.stringify(leerDatos())); } catch { /* sin almacenamiento */ }
});
try {
  const b = JSON.parse(localStorage.getItem(BORRADOR) || 'null');
  if (b) {
    form.elements.titulo.value = b.titulo || '';
    form.elements.comuna.value = b.comuna || '';
    form.elements.precio.value = b.precio || '';
    form.elements.precioVisita.value = b.precioVisita || '';
    if (b.servicios?.length) form.querySelectorAll('[name=servicios]').forEach(c => { c.checked = b.servicios.includes(c.value); });
    form.elements.descripcion.value = b.descripcion || '';
    form.querySelectorAll('[name=mascotas]').forEach(c => { c.checked = (b.mascotas || []).includes(c.value); });
  }
} catch { /* borrador dañado: se ignora */ }
contar();
mostrarPrecios();

form.addEventListener('submit', e => {
  e.preventDefault();
  const datos = leerDatos();
  const faltan = [];
  if (!fotos.length) faltan.push('al menos una foto');
  if (!datos.titulo) faltan.push('el título');
  if (!datos.comuna) faltan.push('la comuna');
  if (!datos.mascotas.length) faltan.push('qué mascotas recibes');
  if (!datos.servicios.length) faltan.push('qué servicio ofreces');
  if (datos.servicios.includes('hospedaje') && (!datos.precio || datos.precio < 1000)) faltan.push('el precio por noche');
  if (datos.servicios.includes('visita') && (!datos.precioVisita || datos.precioVisita < 1000)) faltan.push('el precio por visita');
  if (faltan.length) {
    errorBox.textContent = `Falta ${faltan.join(', ')}.`;
    errorBox.hidden = false;
    return;
  }
  errorBox.hidden = true;

  // Lo que se enviaría: un JSON chico + las fotos ya comprimidas
  const json = JSON.stringify(datos);
  const pesoFotos = fotos.reduce((s, f) => s + f.blob.size, 0);
  const pesoOriginal = fotos.reduce((s, f) => s + f.original, 0) + json.length;
  const total = pesoFotos + json.length;
  const ahorroPct = Math.max(0, Math.round(100 - total * 100 / pesoOriginal));

  resultado.innerHTML = `
    <h2>¡Listo para publicar!</h2>
    <p>Se enviarían <strong>${kb(total)}</strong> en vez de ${kb(pesoOriginal)}: <strong>${ahorroPct}% menos datos</strong>.</p>
    <ul class="pub-summary">
      <li><strong>${esc(datos.titulo)}</strong> · ${esc(datos.comuna)}</li>
      <li>${datos.mascotas.map(m => esc(MASCOTA_TXT[m] || m)).join(', ')}</li>
      ${datos.precio ? `<li>🏠 Hospedaje: $${datos.precio.toLocaleString('es-CL')} / noche</li>` : ''}
      ${datos.precioVisita ? `<li>🥣 Visita a domicilio: $${datos.precioVisita.toLocaleString('es-CL')} / visita</li>` : ''}
      <li>${fotos.length} foto(s) · ${kb(pesoFotos)}</li>
    </ul>
    <p class="hint">Es un MVP de demostración: todavía no se envía a ningún servidor.</p>`;
  resultado.hidden = false;
  resultado.scrollIntoView({ behavior: 'smooth', block: 'start' });
});
