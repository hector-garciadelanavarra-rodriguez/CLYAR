// Escenarios de la prueba de usabilidad (P3).
// «Restablecer todo» solo limpia el estado PROPIO de la demo (sessionStorage y localStorage de
// este origen y la selección de texto) y vuelve al índice. No habla con CLYAR: la extensión se
// restablece desde su panel siguiendo usabilidad/reiniciar.md.
(() => {
  const CLAVE_ULTIMA = 'p3-ultima-pagina';
  const CLAVE_AVISO = 'p3-reiniciada';

  // Cada escenario apunta que se ha abierto (se ve en el índice)
  const escenario = document.body.dataset.escenario;
  try {
    if (escenario) sessionStorage.setItem(CLAVE_ULTIMA, escenario);
  } catch (e) {
    /* almacenamiento no disponible (p. ej. file:// restringido): la demo funciona igual */
  }

  // En el índice: última página abierta y aviso tras restablecer
  const ultima = document.getElementById('ultima');
  const aviso = document.getElementById('aviso');
  try {
    if (ultima) {
      const u = sessionStorage.getItem(CLAVE_ULTIMA);
      ultima.textContent = u ? `Última página abierta: ${u}.` : '';
    }
    if (aviso && sessionStorage.getItem(CLAVE_AVISO)) {
      sessionStorage.removeItem(CLAVE_AVISO);
      aviso.textContent = 'Demo restablecida ✓ Ahora restablece CLYAR desde su panel (ver la guía del moderador).';
    }
  } catch (e) {
    /* sin almacenamiento */
  }

  document.addEventListener('click', (e) => {
    if (!e.target.closest('[data-reiniciar]')) return;
    try {
      sessionStorage.clear();
      localStorage.clear();
      sessionStorage.setItem(CLAVE_AVISO, '1');
    } catch (err) {
      /* sin almacenamiento */
    }
    const sel = window.getSelection();
    if (sel) sel.removeAllRanges();
    location.replace(new URL('index.html', location.href).href);
  });
})();
