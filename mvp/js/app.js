// ---------- Utilidades ----------
// Escapa texto antes de insertarlo con innerHTML (evita XSS cuando los datos vengan del backend)
const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Minúsculas y sin tildes, para que "vina" encuentre "Viña"
const normalizar = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
// Fecha local en formato AAAA-MM-DD (el de <input type="date">)
const hoyISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

// ---------- Carrusel publicitario ----------
// Imágenes optimizadas con scripts/optimizar_banner.py (originales en Imagenes/banner, no se publican).
// Por cada nombre hay en img/banner/: <nombre>-360.webp, -560.webp, -1120.webp (según la altura en pantalla;
// solo los que el original permite) y <nombre>-blur.webp. w = ancho de cada versión; r = ancho/alto.
// Si cambias la primera imagen, actualiza también el preload del <head> de index.html.
const ANUNCIOS = [
  { img: 'gata-escritorio', r: 840 / 1120, w: { 360: 270, 560: 420, 1120: 840 },  alt: 'Gata tricolor descansando sobre un escritorio' },
  { img: 'gata-ventana',    r: 1583 / 1120, w: { 360: 509, 560: 792, 1120: 1583 }, alt: 'Gata tricolor con collar mirando por la ventana' },
  { img: 'gata-alfombra',   r: 630 / 1120, w: { 360: 202, 560: 315, 1120: 630 },  alt: 'Gata tricolor estirada sobre una alfombra' },
  { img: 'san-bernardo',    r: 620 / 729,  w: { 360: 306, 560: 476, 1120: 620 },  alt: 'Familia con su San Bernardo' },
  { img: 'shiba',           r: 658 / 455,  w: { 360: 521, 560: 658 },             alt: 'Perro shiba inu' },
  { img: 'orca',            r: 750 / 631,  w: { 360: 428, 560: 666, 1120: 750 },  alt: 'Orca saltando en una piscina' },
  { img: 'tigre-sofa',      r: 590 / 350,  w: { 360: 590 },                       alt: 'Familia en el sofá junto a un tigre' },
  { img: 'pinguinos',       r: 566 / 360,  w: { 360: 566 },                       alt: 'Pingüinos en la mesa del comedor' },
  { img: 'chimpance-piano', r: 634 / 413,  w: { 360: 553, 560: 634 },             alt: 'Chimpancé tocando piano' },
  { img: 'tigre-jardin',    r: 590 / 525,  w: { 360: 405, 560: 590 },             alt: 'Tigre en el jardín con una familia' },
];

// Modo ahorro de datos: lo activa el navegador (Save-Data, red 2G) o el usuario (botón del pie de página).
// El <head> lo deja en <html data-ahorro="si|no"> antes de cargar nada.
const ahorroDatos = () => document.documentElement.dataset.ahorro === 'si';

// Atributos de <img>: mobile-first. Siempre parte por la versión de 360 px de alto; con datos normales
// el navegador puede elegir una mayor según la pantalla. El ancho en pantalla es la altura del carrusel
// (46vh en móvil, min(70vh, 560px) desde 761px; ver styles.css) * r, sin pasar el ancho de la ventana.
function atributosImagen(a) {
  const base = `img/banner/${esc(a.img)}`;
  const niveles = Object.keys(a.w);
  const medidas = `width="${a.w[360]}" height="${Math.round(a.w[360] / a.r)}"`;
  if (ahorroDatos() || niveles.length === 1) return `src="${base}-360.webp" ${medidas}`;
  const r = a.r.toFixed(4);
  const srcset = niveles.map(n => `${base}-${n}.webp ${a.w[n]}w`).join(', ');
  return `src="${base}-360.webp" srcset="${srcset}" ` +
    `sizes="(min-width: 761px) min(100vw, calc(min(70vh, 560px) * ${r})), min(100vw, calc(46vh * ${r}))" ${medidas}`;
}

const INTERVALO_MS = 5000;

function iniciarCarrusel() {
  const track = document.getElementById('carouselTrack');
  const dots = document.getElementById('carouselDots');
  const carousel = track.parentElement;
  let actual = 0;
  let timer = null;
  const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)');

  ANUNCIOS.forEach((a, i) => {
    const slide = document.createElement('div');
    slide.className = 'slide';
    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-label', `${i + 1} de ${ANUNCIOS.length}`);
    slide.innerHTML = `
      <div class="slide-bg" style="background-image:url('img/banner/${esc(a.img)}-blur.webp')"></div>
      <img ${atributosImagen(a)} alt="${esc(a.alt)}" decoding="async" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'}>`;
    track.appendChild(slide);

    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', `Ir al anuncio ${i + 1}`);
    dot.addEventListener('click', () => { irA(i); reiniciar(); });
    dots.appendChild(dot);
  });

  // Pide de inmediato la imagen del slide siguiente, para que no aparezca vacío al avanzar
  const precargar = i => {
    const img = track.children[(i + ANUNCIOS.length) % ANUNCIOS.length]?.querySelector('img');
    if (img && !ahorroDatos()) img.loading = 'eager';
  };

  function irA(i) {
    actual = (i + ANUNCIOS.length) % ANUNCIOS.length;
    precargar(actual + 1);
    precargar(actual - 1);
    track.style.transform = `translateX(-${actual * 100}%)`;
    [...dots.children].forEach((d, j) => j === actual ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current'));
  }
  const siguiente = () => irA(actual + 1);
  const anterior = () => irA(actual - 1);

  const pausar = () => clearInterval(timer);
  // No avanza solo si el usuario pidió reducir el movimiento
  function reiniciar() {
    pausar();
    // Sin avance automático si se pidió menos movimiento o ahorro de datos (cada slide es una descarga)
    if (!sinMovimiento.matches && !ahorroDatos()) timer = setInterval(siguiente, INTERVALO_MS);
  }

  document.getElementById('nextBtn').addEventListener('click', () => { siguiente(); reiniciar(); });
  document.getElementById('prevBtn').addEventListener('click', () => { anterior(); reiniciar(); });

  // Pausa al pasar el mouse o al enfocar un control del carrusel
  carousel.addEventListener('mouseenter', pausar);
  carousel.addEventListener('mouseleave', () => { if (!carousel.contains(document.activeElement)) reiniciar(); });
  carousel.addEventListener('focusin', pausar);
  carousel.addEventListener('focusout', e => { if (!carousel.contains(e.relatedTarget)) reiniciar(); });
  sinMovimiento.addEventListener('change', reiniciar);

  // Teclado: no interfiere cuando se escribe en un campo
  document.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.target.closest('input, select, textarea, [contenteditable]')) return;
    if (e.key === 'ArrowRight') { siguiente(); reiniciar(); }
    if (e.key === 'ArrowLeft') { anterior(); reiniciar(); }
  });

  // Swipe en móvil
  let x0 = null;
  carousel.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  carousel.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 40) { dx < 0 ? siguiente() : anterior(); reiniciar(); }
    x0 = null;
  });

  // Al activar o desactivar el ahorro de datos, rehace las imágenes y el avance automático
  document.addEventListener('ahorrocambio', () => {
    [...track.children].forEach((slide, i) => {
      const a = ANUNCIOS[i];
      slide.querySelector('img').outerHTML =
        `<img ${atributosImagen(a)} alt="${esc(a.alt)}" decoding="async" ${i === actual ? '' : 'loading="lazy"'}>`;
    });
    reiniciar();
  });

  irA(0);
  reiniciar();
}

// ---------- Alojamientos de ejemplo ----------
// ocupado: rangos [desde, hasta] (inclusive) en que el anfitrión no recibe mascotas
const ALOJAMIENTOS = [
  { titulo: 'Casa con patio grande', comuna: 'La Florida, Santiago', mascotas: ['perro'], precio: 15000, nota: 4.9, emoji: '🐕', color: '#ffe8d6',
    ocupado: [['2026-12-20', '2027-01-03']] },
  { titulo: 'Depto tranquilo para gatos', comuna: 'Providencia, Santiago', mascotas: ['gato'], precio: 12000, nota: 4.8, emoji: '🐈', color: '#e3f2fd',
    ocupado: [['2027-01-15', '2027-01-31']] },
  { titulo: 'Parcela con espacio libre', comuna: 'Colina, Santiago', mascotas: ['perro', 'gato'], precio: 18000, nota: 4.7, emoji: '🌳', color: '#e8f5e9' },
  { titulo: 'Experta en aves y exóticos', comuna: 'Viña del Mar', mascotas: ['ave', 'exotico'], precio: 14000, nota: 5.0, emoji: '🦜', color: '#fff8e1' },
  { titulo: 'Cuidado de razas grandes', comuna: 'Puente Alto, Santiago', mascotas: ['perro'], precio: 20000, nota: 4.6, emoji: '🐾', color: '#fce4ec',
    ocupado: [['2026-12-24', '2026-12-26'], ['2027-02-01', '2027-02-28']] },
  { titulo: 'Acuarios y peces', comuna: 'Concepción', mascotas: ['exotico'], precio: 10000, nota: 4.9, emoji: '🐠', color: '#e0f7fa' },
];

const MASCOTA_TXT = { perro: 'Perro', gato: 'Gato', ave: 'Ave', exotico: 'Exótico' };

// ¿El alojamiento está libre entre ini y fin? (fechas AAAA-MM-DD, se comparan como texto)
const disponible = (a, ini, fin) => !ini || !(a.ocupado || []).some(([o1, o2]) => ini <= o2 && fin >= o1);

const clp = n => n.toLocaleString('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 });

function renderCards(lista) {
  const cont = document.getElementById('cards');
  cont.innerHTML = lista.map(a => `
    <article class="card">
      <div class="card-img" style="background:${esc(a.color)}" aria-hidden="true">${esc(a.emoji)}</div>
      <div class="card-body">
        <h3>${esc(a.titulo)}</h3>
        <p class="meta">${esc(a.comuna)}</p>
        <div class="tags">${a.mascotas.map(m => `<span class="tag">${esc(MASCOTA_TXT[m] || m)}</span>`).join('')}</div>
        <div class="row">
          <span class="price"><strong>${clp(a.precio)}</strong> / noche</span>
          <span aria-label="Nota ${a.nota.toFixed(1)} de 5">★ ${a.nota.toFixed(1)}</span>
        </div>
      </div>
    </article>`).join('') || '<p class="muted">No hay alojamientos con esos filtros.</p>';
}

function iniciarBuscador() {
  const form = document.getElementById('searchForm');
  const info = document.getElementById('resultsInfo');
  const desde = form.elements.desde;
  const hasta = form.elements.hasta;

  // No se puede llegar antes de hoy ni salir antes de llegar
  desde.min = hoyISO();
  hasta.min = desde.min;
  const validarFechas = () => {
    hasta.min = desde.value || desde.min;
    hasta.setCustomValidity(desde.value && hasta.value && hasta.value < desde.value
      ? 'La salida debe ser igual o posterior a la llegada.' : '');
  };
  desde.addEventListener('change', validarFechas);
  hasta.addEventListener('change', validarFechas);

  form.addEventListener('submit', e => {
    e.preventDefault();
    validarFechas();
    if (!form.reportValidity()) return;
    const datos = new FormData(form);
    const lugar = normalizar((datos.get('lugar') || '').trim());
    const mascota = datos.get('mascota');
    // Con una sola fecha se busca disponibilidad para ese día
    const ini = datos.get('desde') || datos.get('hasta');
    const fin = datos.get('hasta') || ini;
    const res = ALOJAMIENTOS.filter(a =>
      (!lugar || normalizar(a.comuna).includes(lugar)) &&
      (!mascota || a.mascotas.includes(mascota)) &&
      disponible(a, ini, fin));
    renderCards(res);
    info.textContent = `${res.length} resultado(s)${ini ? ' disponibles en esas fechas' : ''} · datos de ejemplo del MVP.`;
    document.getElementById('alojamientos').scrollIntoView({ behavior: 'smooth' });
  });
}

// ---------- Experiencias de usuarios (ficticias) ----------
const EXPERIENCIAS = [
  { nombre: 'Camila Rojas', rol: 'huesped', comuna: 'Ñuñoa', mascota: '🐕 Toby, golden retriever', nota: 5, fecha: 'Octubre 2026', color: '#ff8a65',
    texto: 'Me fui una semana al sur y todos los días recibí fotos de Toby jugando en el patio. Volvió feliz y cansado. Ya reservé para el verano.' },
  { nombre: 'Matías Fuentes', rol: 'anfitrion', comuna: 'La Florida', mascota: 'Anfitrión hace 1 año', nota: 5, fecha: 'Septiembre 2026', color: '#4db6ac',
    texto: 'Trabajo desde la casa y tengo patio grande. Con PetBnB gano un ingreso extra cuidando perros, y cada visita es distinta. Muy recomendable.' },
  { nombre: 'Valentina Soto', rol: 'huesped', comuna: 'Viña del Mar', mascota: '🦜 Lola, cotorra', nota: 5, fecha: 'Agosto 2026', color: '#ba68c8',
    texto: 'Nadie quería cuidar a mi cotorra. Encontré a una anfitriona que sabía de aves y me explicó todo antes de reservar. Un alivio total.' },
  { nombre: 'Diego Muñoz', rol: 'huesped', comuna: 'Providencia', mascota: '🐈 Mishi y Pelusa, gatas', nota: 4, fecha: 'Julio 2026', color: '#64b5f6',
    texto: 'Las gatas son tímidas y la anfitriona tuvo mucha paciencia. Le pongo 4 estrellas solo porque me costó coordinar el horario de entrega.' },
  { nombre: 'Francisca Herrera', rol: 'anfitrion', comuna: 'Colina', mascota: 'Anfitriona hace 6 meses', nota: 5, fecha: 'Junio 2026', color: '#81c784',
    texto: 'Tenemos una parcela y nos encantan los animales. El chat con los dueños antes de la estadía hace que todo sea transparente y seguro.' },
  { nombre: 'Ignacio Paredes', rol: 'huesped', comuna: 'Concepción', mascota: '🐠 Acuario de agua salada', nota: 5, fecha: 'Mayo 2026', color: '#ffb74d',
    texto: 'Pensé que era imposible dejar mi acuario a cargo de alguien. El anfitrión era experto en peces y me mandó los parámetros del agua cada día.' },
];

const ROL_TXT = { huesped: 'Dueño de mascota', anfitrion: 'Anfitrión' };
const iniciales = n => n.split(' ').map(p => p[0]).slice(0, 2).join('');

function renderExperiencias(filtro = '') {
  const lista = EXPERIENCIAS.filter(e => !filtro || e.rol === filtro);
  document.getElementById('reviews').innerHTML = lista.map(e => `
    <article class="review">
      <div class="review-head">
        <div class="avatar" style="background:${esc(e.color)}" aria-hidden="true">${esc(iniciales(e.nombre))}</div>
        <div>
          <h3>${esc(e.nombre)}</h3>
          <p>${esc(e.comuna)} · ${esc(e.fecha)}</p>
        </div>
      </div>
      <div class="stars" role="img" aria-label="${e.nota} de 5 estrellas">${'★'.repeat(e.nota)}${'☆'.repeat(5 - e.nota)}</div>
      <blockquote>“${esc(e.texto)}”</blockquote>
      <div class="review-foot">
        <span>${esc(e.mascota)}</span>
        <span class="badge">${esc(ROL_TXT[e.rol])}</span>
      </div>
    </article>`).join('');
}

function iniciarFiltroExperiencias() {
  const chips = document.querySelectorAll('.reviews-filter .chip');
  chips.forEach(chip => chip.addEventListener('click', () => {
    chips.forEach(c => c.setAttribute('aria-pressed', c === chip));
    renderExperiencias(chip.dataset.filtro);
  }));
}

iniciarCarrusel();
renderCards(ALOJAMIENTOS);
iniciarBuscador();
renderExperiencias();
iniciarFiltroExperiencias();
