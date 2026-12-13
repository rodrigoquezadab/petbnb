// ---------- Preferencias: tema y ahorro de datos ----------
// El <head> de cada página aplica ambas antes de pintar (data-theme y data-ahorro en <html>).
(function () {
  const raiz = document.documentElement;
  const guardar = (clave, valor) => { try { localStorage.setItem(clave, valor); } catch { /* sin almacenamiento */ } };

  // Tema: oscuro (predeterminado) → intermedio → claro
  const TEMAS = [
    { id: 'oscuro', icono: '🌙', nombre: 'Oscuro' },
    { id: 'intermedio', icono: '🌗', nombre: 'Intermedio' },
    { id: 'claro', icono: '☀️', nombre: 'Claro' },
  ];
  const btnTema = document.getElementById('themeBtn');
  function aplicarTema(id) {
    const i = Math.max(0, TEMAS.findIndex(t => t.id === id));
    const t = TEMAS[i];
    const sig = TEMAS[(i + 1) % TEMAS.length];
    raiz.dataset.theme = t.id;
    btnTema.innerHTML = `<span aria-hidden="true">${t.icono}</span><span class="theme-name">${t.nombre}</span>`;
    btnTema.setAttribute('aria-label', `Tema: ${t.nombre}. Cambiar a ${sig.nombre}`);
    btnTema.title = `Cambiar a tema ${sig.nombre.toLowerCase()}`;
  }
  if (btnTema) {
    btnTema.addEventListener('click', () => {
      const i = TEMAS.findIndex(t => t.id === raiz.dataset.theme);
      const sig = TEMAS[(i + 1) % TEMAS.length].id;
      aplicarTema(sig);
      guardar('tema', sig);
    });
    aplicarTema(raiz.dataset.theme || 'oscuro');
  }

  // Ahorro de datos: imágenes más livianas, sin avance automático del carrusel y fotos más comprimidas al publicar.
  // Parte según el navegador (Save-Data o red 2G) y el usuario puede cambiarlo; la elección se recuerda.
  const btnAhorro = document.getElementById('ahorroBtn');
  function pintarAhorro() {
    const on = raiz.dataset.ahorro === 'si';
    btnAhorro.setAttribute('aria-pressed', on);
    btnAhorro.textContent = on ? '📶 Ahorro de datos: activado' : '📶 Ahorro de datos: desactivado';
  }
  if (btnAhorro) {
    btnAhorro.addEventListener('click', () => {
      const valor = raiz.dataset.ahorro === 'si' ? 'no' : 'si';
      raiz.dataset.ahorro = valor;
      guardar('ahorro', valor);
      pintarAhorro();
      document.dispatchEvent(new CustomEvent('ahorrocambio'));
    });
    pintarAhorro();
  }
})();
