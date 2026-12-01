document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.querySelector('.menu-toggle');
  const sidebar = document.querySelector('.sidebar');
  const mainWrapper = document.querySelector('.main-wrapper');

  // Overlay para cerrar tocando afuera en mobile/tablet
  const overlay = document.createElement('div');
  overlay.style.cssText = `
    display: none;
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,0.4);
    z-index: 199;
  `;
  document.body.appendChild(overlay);

  // ¿Es un dispositivo donde el sidebar flota encima (no empuja el contenido)?
  function isOverlayMode() {
    return window.innerWidth < 1024;
  }

  function openSidebar() {
    sidebar.classList.remove('hidden');
    if (isOverlayMode()) {
      overlay.style.display = 'block';
      mainWrapper.classList.remove('expanded');
    } else {
      mainWrapper.classList.remove('expanded');
    }
  }

  function closeSidebar() {
    sidebar.classList.add('hidden');
    overlay.style.display = 'none';
    if (!isOverlayMode()) {
      mainWrapper.classList.add('expanded');
    }
  }

  function toggleSidebar() {
    sidebar.classList.contains('hidden') ? openSidebar() : closeSidebar();
  }

  // Estado inicial según el tamaño de pantalla
  function initSidebar() {
    if (isOverlayMode()) {
      // Tablet y mobile: empieza oculto, sin margen
      sidebar.classList.add('hidden');
      mainWrapper.classList.remove('expanded');
      mainWrapper.style.marginLeft = '0';
    } else {
      // Desktop: empieza visible, con margen
      sidebar.classList.remove('hidden');
      mainWrapper.classList.remove('expanded');
      mainWrapper.style.marginLeft = '';
    }
    overlay.style.display = 'none';
  }

  toggle.addEventListener('click', toggleSidebar);
  overlay.addEventListener('click', closeSidebar);

  // Al rotar o redimensionar, recalcular estado
  window.addEventListener('resize', () => {
    initSidebar();
  });

  // Arrancar
  initSidebar();
});



// ====== CUENTA USUARIO ======
//Dropdown usuario
const userChip = document.getElementById('userChip');
const userDropdown = document.getElementById('userDropdown');

userChip.addEventListener('click', function(e) {
  e.stopPropagation();
  userChip.classList.toggle('open');
});

//Cerrar al hacer clic afuera
document.addEventListener('click', function() {
  userChip.classList.remove('open');
});
const tokenSidebar = localStorage.getItem('token');

// ── BADGES DE ALERTAS ─────────────────────────────
async function actualizarBadgesAlertas() {

  try {

    const [resA, resP] = await Promise.all([
      fetch('http://localhost:3000/api/alertas', {
        headers: {
          'Authorization': `Bearer ${tokenSidebar}`
        }
      }),

      fetch('http://localhost:3000/api/productos', {
        headers: {
          'Authorization': `Bearer ${tokenSidebar}`
        }
      })
    ]);

    const alertas = await resA.json();
    const productos = await resP.json();

    const criticas = alertas.filter(a => a.estado === 'critico');

    const bajas = alertas.filter(a => a.estado === 'bajo');

    const hoy = new Date();

    const en7 = new Date();
    en7.setDate(hoy.getDate() + 7);

    const vencimientos = productos.filter(p => {

      if (!p.fecha_vencimiento) return false;

      const fv = new Date(p.fecha_vencimiento);

      return fv >= hoy && fv <= en7;
    });

    const total =
      criticas.length +
      bajas.length +
      vencimientos.length;

  document.querySelectorAll('#badge-total').forEach(el => {
  el.textContent = total;
});

document.querySelectorAll('#badge-notif').forEach(el => {
  el.textContent = total;
});

  } catch(err) {

    console.error('Error badges alertas:', err);
  }
}

actualizarBadgesAlertas();