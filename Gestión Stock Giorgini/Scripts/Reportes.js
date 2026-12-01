const token = localStorage.getItem('token');
if (!token) window.location.href = '../index.html';

function showTab(id, btn) {
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('tab-' + id).classList.add('active');
  btn.classList.add('active');
}

let todosLosProductosRep = [];

async function cargarFiltroProductos() {
  try {
    const res = await fetch('http://localhost:3000/api/productos', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    todosLosProductosRep = await res.json();
  } catch (err) {
    console.error('Error al cargar productos:', err);
  }
}

function buscarProductoReporte() {
  const texto = document.getElementById('input-producto-buscar').value.toLowerCase().trim();
  const contenedor = document.getElementById('sugerencias-reporte');

  if (!texto) {
    document.getElementById('filtro-producto').value = '';
    contenedor.style.display = 'none';
    cargarReportes();
    return;
  }

  const filtrados = todosLosProductosRep.filter(p =>
    p.nombre.toLowerCase().includes(texto)
  ).slice(0, 8);

  if (filtrados.length === 0) { contenedor.style.display = 'none'; return; }

  contenedor.innerHTML = filtrados.map(p => `
    <div onclick="seleccionarProductoReporte(${p.id}, '${p.nombre.replace(/'/g,"\\'")}' )"
         style="padding:8px 12px; cursor:pointer; font-size:13px; border-bottom:1px solid var(--border);"
         onmouseover="this.style.background='var(--bg-secondary)'"
         onmouseout="this.style.background='white'">
      ${p.nombre}
    </div>
  `).join('');

  contenedor.style.display = 'block';
}

function seleccionarProductoReporte(id, nombre) {
  document.getElementById('input-producto-buscar').value = nombre;
  document.getElementById('filtro-producto').value = id;
  document.getElementById('sugerencias-reporte').style.display = 'none';
  cargarReportes();
}

document.addEventListener('click', (e) => {
  if (!e.target.closest('#input-producto-buscar') && !e.target.closest('#sugerencias-reporte')) {
    const s = document.getElementById('sugerencias-reporte');
    if (s) s.style.display = 'none';
  }
});
  

async function cargarReportes() {
  const productoId = document.getElementById('filtro-producto')?.value || '';
  const desde      = document.getElementById('filtro-desde')?.value || '';
  const hasta      = document.getElementById('filtro-hasta')?.value || '';

  let url = 'http://localhost:3000/api/movimientos?';
  if (productoId) url += `producto_id=${productoId}&`;
  if (desde)      url += `desde=${desde}&`;
  if (hasta)      url += `hasta=${hasta}&`;

  try {
    const res = await fetch(url, { headers: { 'Authorization': `Bearer ${token}` } });
    const movimientos = await res.json();

    const entradas = movimientos.filter(m => m.tipo === 'entrada');
    const salidas  = movimientos.filter(m => m.tipo === 'salida' &&
      !['Descarte','Contaminación','Vencimiento','Derrame / rotura'].includes(m.motivo));
    const bajas    = movimientos.filter(m => m.tipo === 'salida' &&
      ['Descarte','Contaminación','Vencimiento','Derrame / rotura'].includes(m.motivo));

    renderTablaDetalle(entradas, 'tbody-entradas', 'entrada');
    renderTablaDetalle(salidas,  'tbody-salidas',  'salida');
    renderTablaDetalle(bajas,    'tbody-bajas',    'baja');

    renderResumenEntradas(entradas);
    renderResumenSalidas(salidas);
    renderResumenBajas(bajas);

    actualizarGrafico(movimientos, 'grafico-entradas', 'entrada');
    actualizarGrafico(movimientos, 'grafico-salidas',  'salida');
    actualizarGrafico(movimientos, 'grafico-bajas',    'baja');

  } catch (err) {
    console.error('Error al cargar reportes:', err);
  }
}

function renderTablaDetalle(lista, tbodyId, tipo) {
  const tbody = document.getElementById(tbodyId);
  if (!tbody) return;
  if (lista.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--text-muted);padding:16px;">Sin registros</td></tr>`;
    return;
  }
  tbody.innerHTML = lista.map(m => {
    const fecha = new Date(m.created_at);
    const fechaStr = `${String(fecha.getDate()).padStart(2,'0')}/${String(fecha.getMonth()+1).padStart(2,'0')}/${fecha.getFullYear()}`;
    const venc = m.fecha_vencimiento ? new Date(m.fecha_vencimiento).toLocaleDateString('es-AR') : '—';
    const badgeClass = tipo === 'entrada' ? 'badge-entrada' : tipo === 'salida' ? 'badge-salida' : 'badge-baja';
    const signo = tipo === 'entrada' ? '+' : '−';
    if (tipo === 'entrada') {
      return `<tr><td>${fechaStr}</td><td><strong>${m.producto_nombre}</strong></td><td><span class="badge ${badgeClass}">${signo}${m.cantidad} ${m.unidad}</span></td><td>${m.proveedor_nombre || '—'}</td><td>${m.lote || '—'}</td><td>${venc}</td><td>${m.usuario_nombre || '—'}</td></tr>`;
    } else {
      return `<tr><td>${fechaStr}</td><td><strong>${m.producto_nombre}</strong></td><td><span class="badge ${badgeClass}">${signo}${m.cantidad} ${m.unidad}</span></td><td>${m.motivo || '—'}</td><td>${m.observaciones || '—'}</td><td>${m.usuario_nombre || '—'}</td></tr>`;
    }
  }).join('');
}

function renderResumenEntradas(lista) {
  const tbody = document.getElementById('tbody-resumen-entradas');
  if (!tbody) return;
  const agrupado = {};
  lista.forEach(m => {
    if (!agrupado[m.producto_nombre]) agrupado[m.producto_nombre] = { total: 0, unidad: m.unidad, proveedor: m.proveedor_nombre };
    agrupado[m.producto_nombre].total += parseFloat(m.cantidad);
  });
  if (Object.keys(agrupado).length === 0) { tbody.innerHTML = '<tr><td colspan="3" style="text-align:center;color:var(--text-muted);padding:16px;">Sin entradas</td></tr>'; return; }
  tbody.innerHTML = Object.entries(agrupado).map(([nombre, datos]) => `<tr><td><strong>${nombre}</strong></td><td>${datos.total} ${datos.unidad}</td><td>${datos.proveedor || '—'}</td></tr>`).join('');
}

function renderResumenSalidas(lista) {
  const tbody = document.getElementById('tbody-resumen-salidas');
  if (!tbody) return;
  const agrupado = {};
  lista.forEach(m => {
    if (!agrupado[m.producto_nombre]) agrupado[m.producto_nombre] = { total: 0, unidad: m.unidad };
    agrupado[m.producto_nombre].total += parseFloat(m.cantidad);
  });
  if (Object.keys(agrupado).length === 0) { tbody.innerHTML = '<tr><td colspan="3" style="text-align:center;color:var(--text-muted);padding:16px;">Sin salidas</td></tr>'; return; }
  tbody.innerHTML = Object.entries(agrupado).map(([nombre, datos]) => {
    const promedio = (datos.total / 30).toFixed(1);
    return `<tr><td><strong>${nombre}</strong></td><td>${datos.total} ${datos.unidad}</td><td>${promedio} ${datos.unidad}/día</td></tr>`;
  }).join('');
}

function renderResumenBajas(lista) {
  const tbody = document.getElementById('tbody-resumen-bajas');
  if (!tbody) return;
  const agrupado = {};
  lista.forEach(m => {
    if (!agrupado[m.producto_nombre]) agrupado[m.producto_nombre] = { total: 0, unidad: m.unidad, motivo: m.motivo };
    agrupado[m.producto_nombre].total += parseFloat(m.cantidad);
  });
  if (Object.keys(agrupado).length === 0) { tbody.innerHTML = '<tr><td colspan="3" style="text-align:center;color:var(--text-muted);padding:16px;">Sin bajas</td></tr>'; return; }
  tbody.innerHTML = Object.entries(agrupado).map(([nombre, datos]) => `<tr><td><strong>${nombre}</strong></td><td style="color:var(--orange);">${datos.total} ${datos.unidad}</td><td>${datos.motivo || '—'}</td></tr>`).join('');
}

// ── GRÁFICO DINÁMICO ─────────────────────────────────────────
console.log("Entradas:", document.getElementById("grafico-entradas"));
console.log("Salidas:", document.getElementById("grafico-salidas"));
console.log("Bajas:", document.getElementById("grafico-bajas"));
function actualizarGrafico(movimientos, svgId, tipo) {
  const svg = document.getElementById(svgId);
  if (!svg) return;

  const periodo = document.getElementById('filtro-periodo')?.value || 'semanal';

  const filtrados = movimientos.filter(m =>
    tipo === 'entrada' ? m.tipo === 'entrada' :
    tipo === 'salida'  ? (m.tipo === 'salida' && !['Descarte','Contaminación','Vencimiento','Derrame / rotura'].includes(m.motivo)) :
    (m.tipo === 'salida' && ['Descarte','Contaminación','Vencimiento','Derrame / rotura'].includes(m.motivo))
  );

  const grupos = {};
  let labels = [];

  if (periodo === 'diario') {
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const key = `${d.getDate()}/${d.getMonth()+1}`;
      grupos[key] = 0; labels.push(key);
    }
    filtrados.forEach(m => {
      const d = new Date(m.created_at);
      const key = `${d.getDate()}/${d.getMonth()+1}`;
      if (grupos[key] !== undefined) grupos[key] += parseFloat(m.cantidad);
    });
  } else if (periodo === 'semanal') {
    labels = ['S1','S2','S3','S4'];
    labels.forEach(l => grupos[l] = 0);
    filtrados.forEach(m => {
      const d = new Date(m.created_at);
      const diffDias = Math.floor((new Date() - d) / (1000 * 60 * 60 * 24));
      const semana = diffDias < 7 ? 'S4' : diffDias < 14 ? 'S3' : diffDias < 21 ? 'S2' : 'S1';
      grupos[semana] += parseFloat(m.cantidad);
    });
  } else {
    for (let i = 5; i >= 0; i--) {
      const d = new Date(); d.setMonth(d.getMonth() - i);
      const key = d.toLocaleString('es-AR', { month: 'short' });
      grupos[key] = 0; labels.push(key);
    }
    filtrados.forEach(m => {
      const d = new Date(m.created_at);
      const key = d.toLocaleString('es-AR', { month: 'short' });
      if (grupos[key] !== undefined) grupos[key] += parseFloat(m.cantidad);
    });
  }

  const valores = labels.map(l => grupos[l] || 0);
  const maxVal  = Math.max(...valores, 1);
  const W = 240, padL = 12, padT = 20, padB = 20, H = 110;
  const step = (W - padL) / (labels.length - 1 || 1);

  const puntos = valores.map((v, i) => ({
    x: padL + i * step,
    y: padT + (H - padT - padB) * (1 - v / maxVal)
  }));

  const color   = tipo === 'entrada' ? '#4CAF50' : tipo === 'salida' ? '#9C27B0' : '#E64A19';
  const colorBg = tipo === 'entrada' ? 'rgba(76,175,80,0.08)' : tipo === 'salida' ? 'rgba(156,39,176,0.07)' : 'rgba(230,74,25,0.08)';
  const ptsStr  = puntos.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const areaStr = ptsStr + ` ${puntos[puntos.length-1].x.toFixed(1)},${H-padB} ${padL},${H-padB}`;
  const circles = puntos.map(p => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4" fill="${color}"/>`).join('');
  const lbls    = labels.map((l, i) => `<text x="${(padL + i * step).toFixed(1)}" y="${H}" text-anchor="middle" font-size="9" fill="currentColor" opacity="0.5">${l}</text>`).join('');

  svg.innerHTML = `
    <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${H-padB}" stroke="currentColor" stroke-width="0.5" opacity="0.2"/>
    <line x1="${padL}" y1="${H-padB}" x2="${W}" y2="${H-padB}" stroke="currentColor" stroke-width="0.5" opacity="0.2"/>
    <polygon points="${areaStr}" fill="${colorBg}"/>
    <polyline points="${ptsStr}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
    ${circles}
    ${lbls}
  `;
}

// ── EXPORTAR EXCEL ───────────────────────────────────────────
function exportarExcel() {
  const tabActiva = document.querySelector('.tab-panel.active');
  const tabla = tabActiva.querySelector('table');
  if (!tabla) { alert('No hay datos para exportar.'); return; }
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.table_to_sheet(tabla);
  XLSX.utils.book_append_sheet(wb, ws, 'Reporte');
  XLSX.writeFile(wb, 'reporte-giorgini.xlsx');
}

// ── EXPORTAR PDF ─────────────────────────────────────────────
function exportarPDF() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text('Giorgini Panetteria — Reporte', 14, 15);
  doc.setFontSize(10);
  doc.text(new Date().toLocaleDateString('es-AR'), 14, 22);
  const tabActiva = document.querySelector('.tab-panel.active');
  const tablas = tabActiva.querySelectorAll('table');
  let y = 30;
  tablas.forEach(tabla => {
    doc.autoTable({ html: tabla, startY: y, styles: { fontSize: 8 }, headStyles: { fillColor: [107, 58, 42] } });
    y = doc.lastAutoTable.finalY + 10;
  });
  doc.save('reporte-giorgini.pdf');
}

cargarFiltroProductos();
cargarReportes();

console.log("Entradas:", document.getElementById("grafico-entradas"));
console.log("Salidas:", document.getElementById("grafico-salidas"));
console.log("Bajas:", document.getElementById("grafico-bajas"));