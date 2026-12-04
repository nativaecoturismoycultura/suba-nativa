/**
 * NATIVA · Video superpuesto (solo index)
 * Seguridad: el ID del video se valida (11 caracteres), el iframe se crea solo al dar
 * "reproducir" (no se contacta a YouTube antes), con sandbox y youtube-nocookie.
 * Compatible con la CSP (script 'self' y frame-src solo youtube-nocookie.com).
 */
(function () {
  'use strict';

  const modal = document.getElementById('video-modal');
  if (!modal) return;

  const id = modal.getAttribute('data-video-id') || '';
  if (!/^[A-Za-z0-9_-]{11}$/.test(id)) return; // ID no válido: no se muestra nada

  const frame = document.getElementById('video-frame');
  const play = document.getElementById('video-play');
  const botonCerrar = modal.querySelector('.video-modal-close');
  const root = document.documentElement;
  const CLAVE = 'nativa_video_visto';
  let focoPrevio = null;

  const leer = (k) => { try { return sessionStorage.getItem(k) || ''; } catch (e) { return ''; } };
  const guardar = (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) { /* almacenamiento bloqueado */ } };

  function abrir() {
    if (!modal.hidden) return;
    focoPrevio = document.activeElement;
    modal.hidden = false;
    root.classList.add('video-abierto');
    guardar(CLAVE, '1');
    play.focus();
  }

  function cerrar() {
    if (modal.hidden) return;
    const f = frame.querySelector('iframe');
    if (f) f.remove();          // al quitar el iframe se detiene la reproducción
    play.hidden = false;
    modal.hidden = true;
    root.classList.remove('video-abierto');
    if (focoPrevio && typeof focoPrevio.focus === 'function') focoPrevio.focus();
  }

  function reproducir() {
    if (frame.querySelector('iframe')) return;
    const f = document.createElement('iframe');
    f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-presentation'); // antes que src
    f.className = 'video-iframe';
    f.title = 'Video: Nativa, ecoturismo y cultura';
    f.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture; fullscreen');
    f.setAttribute('allowfullscreen', '');
    f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&playsinline=1';
    play.hidden = true;
    frame.appendChild(f);
    botonCerrar.focus(); // el foco no entra al reproductor de YouTube: así Escape sigue cerrando la ventana
  }

  play.addEventListener('click', reproducir);
  modal.querySelectorAll('[data-cerrar-video]').forEach((el) => el.addEventListener('click', cerrar));
  document.querySelectorAll('[data-abrir-video]').forEach((el) => el.addEventListener('click', abrir));

  document.addEventListener('keydown', function (e) {
    if (modal.hidden) return;
    if (e.key === 'Escape') { cerrar(); return; }
    if (e.key !== 'Tab') return;
    // El foco se queda dentro de la ventana mientras está abierta
    const foco = Array.from(modal.querySelectorAll('button, a[href], iframe')).filter((n) => !n.hidden && n.offsetParent !== null);
    if (!foco.length) return;
    const primero = foco[0];
    const ultimo = foco[foco.length - 1];
    if (e.shiftKey && document.activeElement === primero) { e.preventDefault(); ultimo.focus(); }
    else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primero.focus(); }
  });

  // Se abre sola una vez por sesión, salvo que la persona llegue a una sección concreta (#reservas, ?ruta=...)
  if (!leer(CLAVE) && !window.location.hash && !window.location.search) {
    setTimeout(abrir, 800);
  }
})();
