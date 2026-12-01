const token = localStorage.getItem('token');
if (!token) window.location.href = '../index.html';

async function cargarAlertas() {
  try {
    const res = await fetch('http://localhost:3000/api/alertas', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const alertas = await res.json();

    const resP = await fetch('http://localhost:3000/api/productos', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const productos = await resP.json();

    const resL = await fetch('http://localhost:3000/api/movimientos/lotes-stock', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const lotes = await resL.json();

    const criticas = alertas.filter(a => a.estado === 'critico');
    const bajas    = alertas.filter(a => a.estado === 'bajo');

    // Comparamos solo por AÑO-MES-DÍA, sin horas, para evitar desfasajes de zona horaria
    function soloFecha(valor) {
      const str = String(valor).slice(0, 10); // "2026-07-30"
      const [y, m, d] = str.split('-').map(Number);
      return new Date(y, m - 1, d);
    }

    const ahora = new Date();
    const hoy = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
    const en7 = new Date(hoy); en7.setDate(hoy.getDate() + 7);

    // Vencimientos ahora se calculan sobre los LOTES (no sobre la ficha del producto)
    const vencen = lotes
      .filter(l => {
        if (!l.fecha_vencimiento) return false;
        const fv = soloFecha(l.fecha_vencimiento);
        return fv >= hoy && fv <= en7;
      })
      .map(l => {
        const prod = productos.find(p => p.id === l.producto_id) || {};
        return {
          nombre: prod.nombre || 'Producto',
          unidad: prod.unidad || '',
          categoria_nombre: prod.categoria_nombre || '—',
          fecha_vencimiento: l.fecha_vencimiento,
          stock_actual: l.cantidad_restante,
          lote: l.lote,
          proveedor_nombre: l.proveedor_nombre
        };
      })
      .sort((a, b) => soloFecha(a.fecha_vencimiento) - soloFecha(b.fecha_vencimiento));

    document.getElementById('count-critico').textContent = criticas.length;
    document.getElementById('count-bajo').textContent    = bajas.length;
    document.getElementById('count-vence').textContent   = vencen.length;

    const total = criticas.length + bajas.length + vencen.length;
    document.getElementById('badge-total').textContent = total;
    document.getElementById('badge-notif').textContent = total;
    document.getElementById('alertas-sub').textContent =
      total > 0 ? `${total} alertas activas requieren atención` : 'Sin alertas activas';

    renderCriticas(criticas);
    renderVencimientos(vencen);
    renderBajas(bajas);

  } catch (err) {
    console.error('Error al cargar alertas:', err);
  }
}

function renderCriticas(lista) {
  const cont = document.getElementById('lista-criticas');
  if (!cont) return;
  if (lista.length === 0) {
    cont.innerHTML = '<div style="text-align:center;color:var(--text-muted);padding:16px;">✅ Sin stock crítico</div>';
    return;
  }
  cont.innerHTML = lista.map(a => `
    <div class="alerta-item">
      <div class="dot-unread"></div>
      <div class="alerta-icon alerta-critica">🚨</div>
      <div class="alerta-body">
        <div class="alerta-titulo">${a.nombre} — Stock crítico</div>
        <div class="alerta-desc">Stock actual: ${a.stock_actual} ${a.unidad} · Mínimo requerido: ${a.stock_minimo} ${a.unidad}</div>
        <div class="alerta-fecha">${a.categoria || '—'}</div>
      </div>
    </div>
  `).join('');
}

function renderVencimientos(lista) {
  const cont = document.getElementById('lista-vencimientos');
  if (!cont) return;
  if (lista.length === 0) {
    cont.innerHTML = '<div style="text-align:center;color:var(--text-muted);padding:16px;">✅ Sin vencimientos próximos</div>';
    return;
  }
  const ahora = new Date();
  const hoy = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());

  cont.innerHTML = lista.map(p => {
    const str = String(p.fecha_vencimiento).slice(0, 10);
    const [y, m, d] = str.split('-').map(Number);
    const fv = new Date(y, m - 1, d);
    const dias = Math.round((fv - hoy) / (1000 * 60 * 60 * 24));
    const fechaStr = fv.toLocaleDateString('es-AR');
    return `
      <div class="alerta-item">
        <div class="dot-unread"></div>
        <div class="alerta-icon alerta-vence">⏰</div>
        <div class="alerta-body">
          <div class="alerta-titulo">${p.nombre} — Vence en ${dias} día${dias !== 1 ? 's' : ''}</div>
          <div class="alerta-desc">Fecha de vencimiento: ${fechaStr} · Lote ${p.lote || 'sin código'} · Stock: ${p.stock_actual} ${p.unidad}${p.proveedor_nombre ? ' · ' + p.proveedor_nombre : ''}</div>
          <div class="alerta-fecha">${p.categoria_nombre || '—'}</div>
        </div>
      </div>
    `;
  }).join('');
}

function renderBajas(lista) {
  const cont = document.getElementById('lista-bajo');
  if (!cont) return;
  if (lista.length === 0) {
    cont.innerHTML = '<div style="text-align:center;color:var(--text-muted);padding:16px;">✅ Sin stock bajo</div>';
    return;
  }
  cont.innerHTML = lista.map(a => `
    <div class="alerta-item">
      <div class="alerta-icon alerta-baja">⚠️</div>
      <div class="alerta-body">
        <div class="alerta-titulo">${a.nombre} — Stock bajo</div>
        <div class="alerta-desc">Stock actual: ${a.stock_actual} ${a.unidad} · Mínimo requerido: ${a.stock_minimo} ${a.unidad}</div>
        <div class="alerta-fecha">${a.categoria || '—'}</div>
      </div>
    </div>
  `).join('');
}

// ── MAPA de tipo → id de sección/tarjeta ──────────────────────
const SECCIONES = {
  critica: { seccion: 'seccion-criticas',      tarjeta: 'card-critico' },
  vence:   { seccion: 'seccion-vencimientos',  tarjeta: 'card-vence'   },
  bajo:    { seccion: 'seccion-bajo',          tarjeta: 'card-bajo'    }
};

// ── FILTRAR AL TOCAR LA TARJETA + PREGUNTAR DESCARGA ──────────
function onTarjetaClick(tipo) {
  filtrarPorTarjeta(tipo);
  abrirModalDescarga(tipo);
}

function filtrarPorTarjeta(tipoClickeado) {
  // Mapear el id usado en las tarjetas (critica/vence/bajo) a las claves reales
  const tipo = tipoClickeado === 'critica' ? 'critica' : tipoClickeado;

  Object.entries(SECCIONES).forEach(([key, ids]) => {
    const seccion = document.getElementById(ids.seccion);
    const tarjeta = document.getElementById(ids.tarjeta);
    if (!seccion) return;
    seccion.style.display = (key === tipo) ? '' : 'none';
    if (tarjeta) tarjeta.style.opacity = (key === tipo) ? '1' : '0.5';
  });

  document.getElementById('btn-quitar-filtro').style.display = 'inline-flex';

  const seccionVisible = document.getElementById(SECCIONES[tipo].seccion);
  if (seccionVisible) seccionVisible.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function quitarFiltroTarjetas() {
  Object.values(SECCIONES).forEach(ids => {
    const seccion = document.getElementById(ids.seccion);
    const tarjeta = document.getElementById(ids.tarjeta);
    if (seccion) seccion.style.display = '';
    if (tarjeta) tarjeta.style.opacity = '1';
  });
  document.getElementById('btn-quitar-filtro').style.display = 'none';
}

// ── MODAL DE DESCARGA ─────────────────────────────────────────
function abrirModalDescarga(tipo) {
  const modal = document.getElementById('modal-descarga-alerta');
  if (!modal) return;

  const btnExcel = document.getElementById('btn-descarga-excel');
  const btnPdf   = document.getElementById('btn-descarga-pdf');

  btnExcel.onclick = () => { exportarAlertaExcel(tipo); modal.style.display = 'none'; };
  btnPdf.onclick   = () => { exportarAlertaPDF(tipo);   modal.style.display = 'none'; };

  modal.style.display = 'flex';
}

    function exportarAlertaExcel(tipo) {
  const XLSX = window.XLSX;
  let datos = [];
  let nombre = '';

  if (tipo === 'critica') {
    nombre = 'Stock_Critico';
    document.querySelectorAll('#lista-criticas .alerta-item').forEach(item => {
      const titulo = item.querySelector('.alerta-titulo')?.textContent || '';
      const desc   = item.querySelector('.alerta-desc')?.textContent || '';
      const cat    = item.querySelector('.alerta-fecha')?.textContent || '';
      datos.push({ Alerta: titulo, Detalle: desc, Categoría: cat });
    });
  } else if (tipo === 'vence') {
    nombre = 'Por_Vencer';
    document.querySelectorAll('#lista-vencimientos .alerta-item').forEach(item => {
      const titulo = item.querySelector('.alerta-titulo')?.textContent || '';
      const desc   = item.querySelector('.alerta-desc')?.textContent || '';
      const cat    = item.querySelector('.alerta-fecha')?.textContent || '';
      datos.push({ Alerta: titulo, Detalle: desc, Categoría: cat });
    });
  } else if (tipo === 'bajo') {
    nombre = 'Stock_Bajo';
    document.querySelectorAll('#lista-bajo .alerta-item').forEach(item => {
      const titulo = item.querySelector('.alerta-titulo')?.textContent || '';
      const desc   = item.querySelector('.alerta-desc')?.textContent || '';
      const cat    = item.querySelector('.alerta-fecha')?.textContent || '';
      datos.push({ Alerta: titulo, Detalle: desc, Categoría: cat });
    });
  }

  if (datos.length === 0) { alert('Sin datos para exportar.'); return; }
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(datos);
  XLSX.utils.book_append_sheet(wb, ws, nombre);
  XLSX.writeFile(wb, `alertas-${nombre.toLowerCase()}.xlsx`);
}

function exportarAlertaPDF(tipo) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  doc.setFontSize(16);

  let titulo = '';
  let listaId = '';
  if (tipo === 'critica') { titulo = 'Stock Crítico'; listaId = 'lista-criticas'; }
  else if (tipo === 'vence') { titulo = 'Por Vencer (7 días)'; listaId = 'lista-vencimientos'; }
  else if (tipo === 'bajo') { titulo = 'Stock Bajo'; listaId = 'lista-bajo'; }

  doc.text(`Giorgini — Alertas: ${titulo}`, 14, 15);
  doc.setFontSize(10);
  doc.text(new Date().toLocaleDateString('es-AR'), 14, 22);

  const filas = [];
  document.querySelectorAll(`#${listaId} .alerta-item`).forEach(item => {
    const t = item.querySelector('.alerta-titulo')?.textContent || '';
    const d = item.querySelector('.alerta-desc')?.textContent || '';
    const c = item.querySelector('.alerta-fecha')?.textContent || '';
    filas.push([t, d, c]);
  });

  if (filas.length === 0) { alert('Sin datos para exportar.'); return; }

  doc.autoTable({
    head: [['Alerta', 'Detalle', 'Categoría']],
    body: filas,
    startY: 28,
    styles: { fontSize: 8 },
    headStyles: { fillColor: [107, 58, 42] }
  });

  doc.save(`alertas-${tipo}.pdf`);
}

cargarAlertas();