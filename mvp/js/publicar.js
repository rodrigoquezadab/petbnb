// ---------- Ofrece tus cuidados: datos mínimos y fotos comprimidas en el teléfono ----------
// Se guarda en Firestore (js/nube.js) con estado "pendiente" hasta que una persona lo aprueba.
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
let COMUNAS = []; // [nombre, región, lat, lng] de data/comunas.json (OpenStreetMap)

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
const aDataURL = blob => new Promise((ok, falla) => {
  const lector = new FileReader();
  lector.onload = () => ok(lector.result);
  lector.onerror = falla;
  lector.readAsDataURL(blob);
});

// Miniatura para la lista de cuidadores (~15 KB): así la portada no descarga las fotos grandes
async function miniatura(blob) {
  const img = await cargarImagen(blob);
  const escala = Math.min(1, 360 / img.width);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.width * escala);
  canvas.height = Math.round(img.height * escala);
  canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
  img.close?.();
  let b = await aBlob(canvas, 'image/webp', 0.6);
  if (!b || b.type !== 'image/webp') b = await aBlob(canvas, 'image/jpeg', 0.6);
  return aDataURL(b);
}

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

// Comunas reales: lista para autocompletar y ubicación aproximada (centro de la comuna)
const normalizar = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const buscarComuna = nombre => COMUNAS.find(c => normalizar(c[0]) === normalizar(nombre));
fetch('data/comunas.json').then(r => r.json()).then(lista => {
  COMUNAS = lista;
  document.getElementById('listaComunas').innerHTML = lista.map(c => `<option value="${esc(c[0])}">`).join('');
}).catch(() => { /* sin lista: se avisa al publicar */ });

// WhatsApp chileno: +569 y 8 dígitos (acepta espacios, guiones o sin +56)
function normalizarWhatsapp(t) {
  const d = t.replace(/\D/g, '');
  const n = d.startsWith('569') ? d : d.length === 9 && d.startsWith('9') ? '56' + d : d.length === 8 ? '569' + d : d;
  return /^569\d{8}$/.test(n) ? '+' + n : null;
}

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
    whatsapp: (d.get('whatsapp') || '').trim(),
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
    form.elements.whatsapp.value = b.whatsapp || '';
    form.querySelectorAll('[name=mascotas]').forEach(c => { c.checked = (b.mascotas || []).includes(c.value); });
  }
} catch { /* borrador dañado: se ignora */ }
contar();
mostrarPrecios();

const boton = form.querySelector('[type=submit]');

form.addEventListener('submit', async e => {
  e.preventDefault();
  const datos = leerDatos();
  const comuna = buscarComuna(datos.comuna);
  const whatsapp = normalizarWhatsapp(datos.whatsapp);
  const faltan = [];
  if (!fotos.length) faltan.push('al menos una foto');
  if (datos.titulo.length < 3) faltan.push('el título');
  if (!comuna) faltan.push(COMUNAS.length ? 'una comuna de la lista' : 'la comuna (revisa tu conexión)');
  if (!datos.mascotas.length) faltan.push('qué mascotas recibes');
  if (!datos.servicios.length) faltan.push('qué servicio ofreces');
  if (datos.servicios.includes('hospedaje') && (!datos.precio || datos.precio < 1000)) faltan.push('el precio por noche');
  if (datos.servicios.includes('visita') && (!datos.precioVisita || datos.precioVisita < 1000)) faltan.push('el precio por visita');
  if (!whatsapp) faltan.push('un WhatsApp válido (+56 9 y 8 dígitos)');
  if (!form.elements.acepto.checked) faltan.push('aceptar que se muestre tu WhatsApp');
  if (faltan.length) {
    errorBox.textContent = `Falta ${faltan.join(', ')}.`;
    errorBox.hidden = false;
    return;
  }
  errorBox.hidden = true;

  if (!nubeActiva()) {
    resultado.innerHTML = `
      <h2>Todavía no recibimos anuncios</h2>
      <p>La publicación se activa pronto. Tu borrador quedó guardado en este teléfono para cuando abramos.</p>`;
    resultado.hidden = false;
    resultado.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }

  boton.disabled = true;
  boton.textContent = 'Enviando…';
  try {
    const servicios = {};
    if (datos.precio) servicios.hospedaje = Math.round(datos.precio);
    if (datos.precioVisita) servicios.visita = Math.round(datos.precioVisita);
    const anuncio = {
      titulo: datos.titulo, comuna: comuna[0], region: comuna[1], lat: comuna[2], lng: comuna[3],
      mascotas: datos.mascotas, servicios, descripcion: datos.descripcion, whatsapp,
      miniatura: await miniatura(fotos[0].blob),
      fotos: await Promise.all(fotos.map(f => aDataURL(f.blob))),
    };
    const peso = JSON.stringify(anuncio).length;
    await publicarAnuncio(anuncio);
    try { localStorage.removeItem(BORRADOR); } catch { /* sin almacenamiento */ }
    resultado.innerHTML = `
      <h2>¡Recibimos tu anuncio!</h2>
      <p>Lo revisamos y aparecerá en PetBnB cuando esté aprobado. Se enviaron <strong>${kb(peso)}</strong>.</p>
      <ul class="pub-summary">
        <li><strong>${esc(anuncio.titulo)}</strong> · ${esc(anuncio.comuna)}</li>
        ${servicios.hospedaje ? `<li>🏠 Hospedaje: $${servicios.hospedaje.toLocaleString('es-CL')} / noche</li>` : ''}
        ${servicios.visita ? `<li>🥣 Visita a domicilio: $${servicios.visita.toLocaleString('es-CL')} / visita</li>` : ''}
      </ul>`;
    form.hidden = true;
  } catch {
    resultado.innerHTML = '<h2>No se pudo enviar</h2><p>Revisa tu conexión e inténtalo de nuevo. Tu borrador sigue guardado.</p>';
  } finally {
    boton.disabled = false;
    boton.textContent = 'Publicar';
  }
  resultado.hidden = false;
  resultado.scrollIntoView({ behavior: 'smooth', block: 'start' });
});
