// ---------- Utilidades ----------
// Escapa texto antes de insertarlo con innerHTML (evita XSS cuando los datos vengan del backend)
const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Minúsculas y sin tildes, para que "vina" encuentre "Viña"
const normalizar = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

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

// ---------- Cuidadores (anuncios reales, aprobados, desde js/nube.js) ----------
const SERVICIO_TXT = { hospedaje: '🏠 Hospedaje', visita: '🥣 Visita a domicilio' };
const MASCOTA_TXT = { perro: 'Perro', gato: 'Gato', ave: 'Ave', exotico: 'Exótico' };
let CUIDADORES = [];

const clp = n => n.toLocaleString('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 });
const enlaceWhatsapp = a => `https://wa.me/${encodeURIComponent(String(a.whatsapp).replace(/\D/g, ''))}?text=${encodeURIComponent(`Hola, vi tu anuncio «${a.titulo}» en PetBnB`)}`;
const esMiniatura = v => /^data:image\/(webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(v || '');

// servicio: el elegido en el buscador; sin filtro se muestra el precio de cada servicio que ofrece
function renderCards(lista, servicio = '') {
  const cont = document.getElementById('cards');
  cont.innerHTML = lista.map(a => {
    const precios = Object.entries(a.servicios || {})
      .filter(([s]) => !servicio || s === servicio)
      .map(([s, p]) => `<span class="price"><strong>${clp(Number(p))}</strong> / ${s === 'visita' ? 'visita' : 'noche'}</span>`)
      .join('');
    return `
    <article class="card">
      ${esMiniatura(a.miniatura)
        ? `<img class="card-foto" src="${a.miniatura}" alt="" loading="lazy" decoding="async">`
        : '<div class="card-img" aria-hidden="true">🐾</div>'}
      <div class="card-body">
        <h3>${esc(a.titulo)}</h3>
        <p class="meta">${esc(a.comuna)}</p>
        <div class="tags">
          ${Object.keys(a.servicios || {}).map(s => `<span class="tag tag-servicio">${esc(SERVICIO_TXT[s] || s)}</span>`).join('')}
          ${(a.mascotas || []).map(m => `<span class="tag">${esc(MASCOTA_TXT[m] || m)}</span>`).join('')}
        </div>
        ${a.descripcion ? `<p class="meta">${esc(a.descripcion)}</p>` : ''}
        ${a.servicios?.visita && servicio !== 'hospedaje' ? '<p class="meta visita-detalle">La visita incluye comida, agua, arenero y compañía.</p>' : ''}
        <div class="row">
          <div class="prices">${precios}</div>
          <a class="btn btn-wsp" href="${esc(enlaceWhatsapp(a))}" target="_blank" rel="noopener">WhatsApp</a>
        </div>
      </div>
    </article>`;
  }).join('');
}

// Sin resultados: mensaje y una invitación a publicar
function sinCuidadores(texto) {
  document.getElementById('cards').innerHTML = `
    <div class="vacio">
      <p>${esc(texto)}</p>
      <a class="btn" href="publicar.html">Ofrece tus cuidados</a>
    </div>`;
}

function iniciarBuscador() {
  const form = document.getElementById('searchForm');
  const info = document.getElementById('resultsInfo');

  const buscar = () => {
    const datos = new FormData(form);
    const lugar = normalizar((datos.get('lugar') || '').trim());
    const mascota = datos.get('mascota');
    const servicio = datos.get('servicio');
    const res = CUIDADORES.filter(a =>
      (!lugar || normalizar(`${a.comuna} ${a.region}`).includes(lugar)) &&
      (!mascota || (a.mascotas || []).includes(mascota)) &&
      (!servicio || servicio in (a.servicios || {})));
    const tipo = servicio === 'visita' ? 'para visitas a domicilio' : 'con hospedaje';
    if (res.length) {
      renderCards(res, servicio);
      info.textContent = `${res.length} cuidador(es) ${tipo}.`;
    } else {
      sinCuidadores(CUIDADORES.length
        ? 'No hay cuidadores con esos filtros todavía.'
        : 'Todavía no hay cuidadores publicados. ¿Cuidas mascotas? Sé de los primeros.');
      info.textContent = `0 cuidadores ${tipo}.`;
    }
    return res;
  };

  form.addEventListener('submit', e => {
    e.preventDefault();
    buscar();
    document.getElementById('alojamientos').scrollIntoView({ behavior: 'smooth' });
  });

  // Enlaces de Servicios que eligen el servicio y muestran los resultados
  document.querySelectorAll('[data-servicio]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    form.elements.servicio.value = a.dataset.servicio;
    form.requestSubmit();
  }));

  // Carga inicial: todos los cuidadores aprobados
  leerAnuncios().then(lista => {
    CUIDADORES = lista;
    if (lista.length) {
      renderCards(lista);
      info.textContent = `${lista.length} cuidador(es) publicados.`;
    } else {
      sinCuidadores('Todavía no hay cuidadores publicados. ¿Cuidas mascotas? Sé de los primeros.');
      info.textContent = '';
    }
  }).catch(() => {
    sinCuidadores('No pudimos cargar los cuidadores. Revisa tu conexión.');
    info.textContent = '';
  });
}

iniciarCarrusel();
iniciarBuscador();
