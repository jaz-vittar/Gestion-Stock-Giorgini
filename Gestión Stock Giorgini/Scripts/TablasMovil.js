// ── TABLAS EN CELULAR ─────────────────────────────────────────
// Las tablas con 4 columnas o más no entran en la pantalla de un celular.
// Este script marca esas tablas y le pone a cada celda el nombre de su
// columna (data-label); el CSS (Topbar.css) las muestra como tarjetas
// solo en pantallas chicas. En la computadora se ven igual que siempre.

(function () {
  function etiquetarTabla(tabla) {
    const titulos = [...tabla.querySelectorAll('thead th')].map(th => th.textContent.trim());
    if (titulos.length < 4) return;

    tabla.classList.add('tabla-tarjetas');
    tabla.querySelectorAll('tbody tr').forEach(fila => {
      [...fila.children].forEach((celda, i) => {
        if (celda.colSpan > 1) {
          celda.classList.add('celda-completa'); // "Sin registros", "Cargando...", etc.
        } else if (celda.getAttribute('data-label') !== titulos[i]) {
          celda.setAttribute('data-label', titulos[i] || '');
        }
      });
    });
  }

  let pendiente = false;
  function etiquetarTodas() {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(() => {
      pendiente = false;
      document.querySelectorAll('.table-wrapper table').forEach(etiquetarTabla);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    etiquetarTodas();
    // Las tablas se completan después, con los datos del servidor
    new MutationObserver(etiquetarTodas).observe(document.body, { childList: true, subtree: true });
  });
})();
