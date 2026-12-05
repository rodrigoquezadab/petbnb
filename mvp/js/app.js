// ---------- Carrusel publicitario ----------
const ANUNCIOS = [
  { src: 'img/san-bernardo.jpeg',    alt: 'Familia con su San Bernardo' },
  { src: 'img/shiba.jpeg',           alt: 'Perro shiba inu' },
  { src: 'img/orca.jpeg',            alt: 'Orca saltando en una piscina' },
  { src: 'img/tigre-sofa.jpeg',      alt: 'Familia en el sofá junto a un tigre' },
  { src: 'img/pinguinos.jpeg',       alt: 'Pingüinos en la mesa del comedor' },
  { src: 'img/chimpance-piano.jpeg', alt: 'Chimpancé tocando piano' },
  { src: 'img/tigre-jardin.jpeg',    alt: 'Tigre en el jardín con una familia' },
];

const INTERVALO_MS = 5000;

function iniciarCarrusel() {
  const track = document.getElementById('carouselTrack');
  const dots = document.getElementById('carouselDots');
  const carousel = track.parentElement;
  let actual = 0;
  let timer = null;

  ANUNCIOS.forEach((a, i) => {
    const slide = document.createElement('div');
    slide.className = 'slide';
    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-label', `${i + 1} de ${ANUNCIOS.length}`);
    slide.innerHTML = `
      <div class="slide-bg" style="background-image:url('${a.src}')"></div>
      <img src="${a.src}" alt="${a.alt}" ${i === 0 ? '' : 'loading="lazy"'}>`;
    track.appendChild(slide);

    const dot = document.createElement('button');
    dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-label', `Ir al anuncio ${i + 1}`);
    dot.addEventListener('click', () => { irA(i); reiniciar(); });
    dots.appendChild(dot);
  });

  function irA(i) {
    actual = (i + ANUNCIOS.length) % ANUNCIOS.length;
    track.style.transform = `translateX(-${actual * 100}%)`;
    [...dots.children].forEach((d, j) => d.setAttribute('aria-selected', j === actual));
  }
  const siguiente = () => irA(actual + 1);
  const anterior = () => irA(actual - 1);

  function reiniciar() {
    clearInterval(timer);
    timer = setInterval(siguiente, INTERVALO_MS);
  }

  document.getElementById('nextBtn').addEventListener('click', () => { siguiente(); reiniciar(); });
  document.getElementById('prevBtn').addEventListener('click', () => { anterior(); reiniciar(); });

  // Pausa al pasar el mouse
  carousel.addEventListener('mouseenter', () => clearInterval(timer));
  carousel.addEventListener('mouseleave', reiniciar);

  // Teclado
  document.addEventListener('keydown', e => {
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

  irA(0);
  reiniciar();
}

// ---------- Alojamientos de ejemplo ----------
const ALOJAMIENTOS = [
  { titulo: 'Casa con patio grande', comuna: 'La Florida, Santiago', mascotas: ['perro'], precio: 15000, nota: 4.9, emoji: '🐕', color: '#ffe8d6' },
  { titulo: 'Depto tranquilo para gatos', comuna: 'Providencia, Santiago', mascotas: ['gato'], precio: 12000, nota: 4.8, emoji: '🐈', color: '#e3f2fd' },
  { titulo: 'Parcela con espacio libre', comuna: 'Colina, Santiago', mascotas: ['perro', 'gato'], precio: 18000, nota: 4.7, emoji: '🌳', color: '#e8f5e9' },
  { titulo: 'Experta en aves y exóticos', comuna: 'Viña del Mar', mascotas: ['ave', 'exotico'], precio: 14000, nota: 5.0, emoji: '🦜', color: '#fff8e1' },
  { titulo: 'Cuidado de razas grandes', comuna: 'Puente Alto, Santiago', mascotas: ['perro'], precio: 20000, nota: 4.6, emoji: '🐾', color: '#fce4ec' },
  { titulo: 'Acuarios y peces', comuna: 'Concepción', mascotas: ['exotico'], precio: 10000, nota: 4.9, emoji: '🐠', color: '#e0f7fa' },
];

const clp = n => n.toLocaleString('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 });

function renderCards(lista) {
  const cont = document.getElementById('cards');
  cont.innerHTML = lista.map(a => `
    <article class="card">
      <div class="card-img" style="background:${a.color}">${a.emoji}</div>
      <div class="card-body">
        <h3>${a.titulo}</h3>
        <p class="meta">${a.comuna}</p>
        <div class="tags">${a.mascotas.map(m => `<span class="tag">${m}</span>`).join('')}</div>
        <div class="row">
          <span class="price"><strong>${clp(a.precio)}</strong> / noche</span>
          <span>★ ${a.nota.toFixed(1)}</span>
        </div>
      </div>
    </article>`).join('') || '<p class="muted">No hay alojamientos con esos filtros.</p>';
}

function iniciarBuscador() {
  const form = document.getElementById('searchForm');
  const info = document.getElementById('resultsInfo');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const datos = new FormData(form);
    const lugar = (datos.get('lugar') || '').trim().toLowerCase();
    const mascota = datos.get('mascota');
    const res = ALOJAMIENTOS.filter(a =>
      (!lugar || a.comuna.toLowerCase().includes(lugar)) &&
      (!mascota || a.mascotas.includes(mascota)));
    renderCards(res);
    info.textContent = `${res.length} resultado(s) · datos de ejemplo del MVP.`;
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
        <div class="avatar" style="background:${e.color}" aria-hidden="true">${iniciales(e.nombre)}</div>
        <div>
          <h3>${e.nombre}</h3>
          <p>${e.comuna} · ${e.fecha}</p>
        </div>
      </div>
      <div class="stars" aria-label="${e.nota} de 5 estrellas">${'★'.repeat(e.nota)}${'☆'.repeat(5 - e.nota)}</div>
      <blockquote>“${e.texto}”</blockquote>
      <div class="review-foot">
        <span>${e.mascota}</span>
        <span class="badge">${ROL_TXT[e.rol]}</span>
      </div>
    </article>`).join('');
}

function iniciarFiltroExperiencias() {
  const chips = document.querySelectorAll('.reviews-filter .chip');
  chips.forEach(chip => chip.addEventListener('click', () => {
    chips.forEach(c => c.setAttribute('aria-selected', c === chip));
    renderExperiencias(chip.dataset.filtro);
  }));
}

iniciarCarrusel();
renderCards(ALOJAMIENTOS);
iniciarBuscador();
renderExperiencias();
iniciarFiltroExperiencias();
