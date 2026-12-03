const token = localStorage.getItem('token');
const usuario = JSON.parse(localStorage.getItem('usuario'));
if (!token) window.location.href = '../index.html';

let todosLosProductos = [];

async function cargarProductos() {
  const res = await fetch(API_URL + '/api/productos', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  todosLosProductos = await res.json();
  const select = document.getElementById('producto-select');
  if (!select) return;
  select.innerHTML = '';
  todosLosProductos.forEach(p => {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.textContent = p.nombre;
    select.appendChild(opt);
  });
  if (todosLosProductos.length > 0) actualizarTarjeta(todosLosProductos[0]);
}

function actualizarTarjeta(p) {
  const stockEl = document.getElementById('stock-actual');
  const promEl  = document.getElementById('promedio-diario');
  const titleEl = document.getElementById('chart-title');
  if (stockEl)  stockEl.textContent = p.stock_actual + ' ' + p.unidad;
  if (promEl)   promEl.textContent  = p.stock_minimo + ' ' + p.unidad;
  if (titleEl)  titleEl.textContent = 'Evolución últimas 2 semanas — ' + p.nombre;
  cargarDatosProducto(p.id, p.unidad);
}

// ── DATOS DEL PRODUCTO (último lote + gráfico) ────────────────
async function cargarDatosProducto(productoId, unidad) {
  try {
    const res = await fetch(API_URL + '/api/movimientos/producto/' + productoId, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const movs = await res.json();
    mostrarUltimoLote(Array.isArray(movs) ? movs : [], unidad);
    renderGrafico(Array.isArray(movs) ? movs : [], unidad);
  } catch (err) {
    console.error('Error al cargar movimientos del producto:', err);
  }
}

function mostrarUltimoLote(movs, unidad) {
  const ultimaEntrada = movs.find(m => m.tipo === 'entrada');
  const loteEl = document.getElementById('ultimo-lote');
  const loteDetalle = document.getElementById('lote-detalle');
  if (ultimaEntrada) {
    if (loteEl) loteEl.textContent = ultimaEntrada.lote ? ultimaEntrada.lote : 'Sin código';
    if (loteDetalle) {
      const fecha = new Date(ultimaEntrada.created_at).toLocaleDateString('es-AR');
      loteDetalle.textContent = ultimaEntrada.cantidad + ' ' + unidad + ' · ' + fecha;
    }
  } else {
    if (loteEl) loteEl.textContent = '—';
    if (loteDetalle) loteDetalle.textContent = 'Sin entradas registradas';
  }
}

// ── GRÁFICO DE ENTRADAS Y SALIDAS (últimos 14 días, datos reales) ──
const nombresDias = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

function formatFechaKey(d) {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function ultimos14Dias() {
  const dias = [];
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  for (let i = 13; i >= 0; i--) {
    const d = new Date(hoy);
    d.setDate(hoy.getDate() - i);
    dias.push(d);
  }
  return dias;
}

function renderGrafico(movs, unidad) {
  const dias = ultimos14Dias();
  const entradasPorDia = dias.map(() => 0);
  const salidasPorDia  = dias.map(() => 0);

  movs.forEach(m => {
    const fechaMov = new Date(m.fecha_ingreso || m.created_at);
    if (isNaN(fechaMov)) return;
    const key = formatFechaKey(fechaMov);
    const idx = dias.findIndex(d => formatFechaKey(d) === key);
    if (idx === -1) return;
    const cantidad = Number(m.cantidad) || 0;
    if (m.tipo === 'entrada') entradasPorDia[idx] += cantidad;
    else if (m.tipo === 'salida') salidasPorDia[idx] += cantidad;
  });

  const maxValor = Math.max(1, ...entradasPorDia, ...salidasPorDia);

  const xInicio = 40, xFin = 650, yBase = 140, yTope = 20;
  const paso = (xFin - xInicio) / (dias.length - 1);
  const puntosX = dias.map((_, i) => xInicio + i * paso);
  const calcularY = valor => yBase - (valor / maxValor) * (yBase - yTope);

  const yEntradas = entradasPorDia.map(calcularY);
  const ySalidas  = salidasPorDia.map(calcularY);

  const construirLinea = (xs, ys) => xs.map((x, i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${ys[i].toFixed(1)}`).join(' ');
  const construirArea  = (xs, ys) => construirLinea(xs, ys) + ` L${xs[xs.length - 1].toFixed(1)},${yBase} L${xs[0].toFixed(1)},${yBase} Z`;

  const lineaEntrada = document.getElementById('linea-entrada');
  const areaEntrada  = document.getElementById('area-entrada');
  const lineaSalida  = document.getElementById('linea-salida');
  const areaSalida   = document.getElementById('area-salida');

  if (lineaEntrada) lineaEntrada.setAttribute('d', construirLinea(puntosX, yEntradas));
  if (areaEntrada)  areaEntrada.setAttribute('d', construirArea(puntosX, yEntradas));
  if (lineaSalida)  lineaSalida.setAttribute('d', construirLinea(puntosX, ySalidas));
  if (areaSalida)   areaSalida.setAttribute('d', construirArea(puntosX, ySalidas));

  // Puntos: se recrean en cada render porque la cantidad de datos puede variar
  const svg = document.querySelector('.line-chart');
  if (svg) {
    svg.querySelectorAll('.punto-entrada, .punto-salida').forEach(c => c.remove());
    const ns = 'http://www.w3.org/2000/svg';
    puntosX.forEach((x, i) => {
      const cE = document.createElementNS(ns, 'circle');
      cE.setAttribute('class', 'punto-entrada');
      cE.setAttribute('cx', x.toFixed(1));
      cE.setAttribute('cy', yEntradas[i].toFixed(1));
      cE.setAttribute('r', '3.5');
      cE.setAttribute('fill', '#4CAF50');
      svg.appendChild(cE);

      const cS = document.createElementNS(ns, 'circle');
      cS.setAttribute('class', 'punto-salida');
      cS.setAttribute('cx', x.toFixed(1));
      cS.setAttribute('cy', ySalidas[i].toFixed(1));
      cS.setAttribute('r', '3.5');
      cS.setAttribute('fill', '#9C27B0');
      svg.appendChild(cS);
    });
  }

  // Etiquetas de la escala (kg / litros / unidades / etc. según el producto)
  const labelTope  = document.getElementById('grid-label-tope');
  const labelMedio = document.getElementById('grid-label-medio');
  const labelBajo  = document.getElementById('grid-label-bajo');
  // Con valores chicos, redondear a enteros repite números (1, 1, 0): se usa un decimal
  const etiquetaEscala = v => (maxValor < 3 ? v.toFixed(1) : Math.round(v)) + ' ' + unidad;
  if (labelTope)  labelTope.textContent  = etiquetaEscala(maxValor);
  if (labelMedio) labelMedio.textContent = etiquetaEscala(maxValor * 2 / 3);
  if (labelBajo)  labelBajo.textContent  = etiquetaEscala(maxValor / 3);

  // Etiquetas de los días (fechas reales de los últimos 14 días)
  const contFechas = document.getElementById('fechas-grafico');
  if (contFechas) {
    const spans = contFechas.querySelectorAll('span');
    dias.forEach((d, i) => {
      if (spans[i]) spans[i].textContent = nombresDias[d.getDay()] + ' ' + d.getDate();
    });
  }

  // Respetar el toggle de vista (ambos / solo entradas / solo salidas) activo
  aplicarVisibilidadVista();
  corregirProporcionGrafico();
}

// El gráfico se dibuja en un lienzo de 700 de ancho que se estira o aplasta
// al ancho de la pantalla; en el celular eso deforma los textos y los puntos.
// Se compensa escalándolos al revés, solo en horizontal.
function corregirProporcionGrafico() {
  const svg = document.querySelector('.line-chart');
  if (!svg || !svg.clientWidth) return;
  const vb = svg.viewBox.baseVal;
  const escalaX = svg.clientWidth / vb.width;
  const escalaY = svg.clientHeight / vb.height;
  const factor = escalaY / escalaX;

  svg.querySelectorAll('text').forEach(t => {
    const x = t.getAttribute('x');
    t.setAttribute('transform', `translate(${x} 0) scale(${factor} 1) translate(${-x} 0)`);
  });
  svg.querySelectorAll('circle').forEach(c => {
    const cx = c.getAttribute('cx');
    c.setAttribute('transform', `translate(${cx} 0) scale(${factor} 1) translate(${-cx} 0)`);
  });
}

window.addEventListener('resize', corregirProporcionGrafico);

function actualizarProducto() {
  const select = document.getElementById('producto-select');
  const prod = todosLosProductos.find(p => p.id == select.value);
  if (prod) actualizarTarjeta(prod);
}

function normalizar(texto) {
  return texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function buscarProducto(e) {
  const texto = normalizar(e.target.value);
  const select = document.getElementById('producto-select');
  if (!select) return;
  select.innerHTML = '';
  const filtrados = todosLosProductos.filter(p => normalizar(p.nombre).includes(texto));
  filtrados.forEach(p => {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.textContent = p.nombre;
    select.appendChild(opt);
  });
  if (filtrados.length > 0) actualizarTarjeta(filtrados[0]);
}

let vistaActual = 'ambos';

function setVista(tipo) {
  vistaActual = tipo;

  ['ambos','entrada','salida'].forEach(t => {
    const btn = document.getElementById('btn-' + t);
    if (btn) btn.classList.remove('active-ambos','active-entrada','active-salida');
  });
  const btn = document.getElementById('btn-' + tipo);
  if (btn) btn.classList.add('active-' + tipo);

  const cardEntradas = document.getElementById('card-entradas');
  const cardSalidas  = document.getElementById('card-salidas');
  if (cardEntradas) cardEntradas.style.display = tipo === 'salida'  ? 'none' : '';
  if (cardSalidas)  cardSalidas.style.display  = tipo === 'entrada' ? 'none' : '';

  aplicarVisibilidadVista();
}

// Aplica la visibilidad de líneas/áreas/puntos según vistaActual.
// Se llama tanto desde setVista() como desde renderGrafico() (porque
// los puntos se recrean en cada render y nacen visibles por defecto).
function aplicarVisibilidadVista() {
  const mostrarEntrada = vistaActual === 'ambos' || vistaActual === 'entrada';
  const mostrarSalida  = vistaActual === 'ambos' || vistaActual === 'salida';

  const lineaEntrada = document.getElementById('linea-entrada');
  const areaEntrada  = document.getElementById('area-entrada');
  const lineaSalida  = document.getElementById('linea-salida');
  const areaSalida   = document.getElementById('area-salida');

  if (lineaEntrada) lineaEntrada.style.display = mostrarEntrada ? '' : 'none';
  if (areaEntrada)  areaEntrada.style.display  = mostrarEntrada ? '' : 'none';
  if (lineaSalida)  lineaSalida.style.display  = mostrarSalida  ? '' : 'none';
  if (areaSalida)   areaSalida.style.display   = mostrarSalida  ? '' : 'none';

  document.querySelectorAll('.punto-entrada').forEach(c => c.style.display = mostrarEntrada ? '' : 'none');
  document.querySelectorAll('.punto-salida').forEach(c  => c.style.display = mostrarSalida  ? '' : 'none');
}

async function cargarMovimientos() {
  try {
    const res = await fetch(API_URL + '/api/movimientos', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const movimientos = await res.json();
    renderMovimientos(movimientos.filter(m => m.tipo === 'entrada').slice(0, 3), 'lista-entradas', 'entrada');
    renderMovimientos(movimientos.filter(m => m.tipo === 'salida').slice(0, 3),  'lista-salidas',  'salida');
  } catch (err) {
    console.error('Error al cargar movimientos:', err);
  }
}

function renderMovimientos(lista, idContenedor, tipo) {
  const cont = document.getElementById(idContenedor);
  if (!cont) return;
  if (lista.length === 0) {
    cont.innerHTML = '<div style="text-align:center;color:var(--text-muted);padding:12px;font-size:13px;">Sin movimientos recientes</div>';
    return;
  }
  cont.innerHTML = '';
  lista.forEach(m => {
    const fecha = new Date(m.created_at).toLocaleDateString('es-AR');
    cont.innerHTML += `
      <div class="mov-item">
        <div class="mov-icon ${tipo}">${tipo === 'entrada' ? '↓' : '↑'}</div>
        <div class="mov-info">
          <div class="mov-name">${m.producto_nombre} — ${m.cantidad} ${m.unidad}</div>
          <div class="mov-sub">${m.motivo || ''}${m.proveedor_nombre ? ' · ' + m.proveedor_nombre : ''}${m.lote ? ' · Lote ' + m.lote : ''}</div>
        </div>
        <div class="mov-date">${fecha}</div>
      </div>
    `;
  });
}

// Compara fechas solo por AÑO-MES-DÍA, sin horas, para evitar desfasajes de zona horaria
function soloFecha(valor) {
  const str = String(valor).slice(0, 10);
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, m - 1, d);
}

async function mostrarPopupAlertas() {
  try {
    const resA = await fetch(API_URL + '/api/alertas',  { headers: { 'Authorization': `Bearer ${token}` } });
    const resP = await fetch(API_URL + '/api/productos', { headers: { 'Authorization': `Bearer ${token}` } });
    const resL = await fetch(API_URL + '/api/movimientos/lotes-stock', { headers: { 'Authorization': `Bearer ${token}` } });
    const alertas   = await resA.json();
    const productos = await resP.json();
    const lotes     = await resL.json();

    const criticas = alertas.filter(a => a.estado === 'critico');

    const ahora = new Date();
    const hoy = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
    const en7 = new Date(hoy); en7.setDate(hoy.getDate() + 7);

    // Vencidos y por vencer se calculan sobre los LOTES (fecha_vencimiento vive ahí, no en el producto)
    const lotesConProducto = lotes
      .filter(l => l.fecha_vencimiento)
      .map(l => {
        const prod = productos.find(p => p.id === l.producto_id) || {};
        return { ...l, nombre: prod.nombre || 'Producto' };
      });

    const vencidos = lotesConProducto.filter(l => soloFecha(l.fecha_vencimiento) < hoy);
    const vencen   = lotesConProducto.filter(l => {
      const fv = soloFecha(l.fecha_vencimiento);
      return fv >= hoy && fv <= en7;
    });

    var total = criticas.length + vencidos.length + vencen.length;
    if (total === 0) return;

    var contenido = '';

    if (criticas.length > 0) {
      contenido += '<div style="margin-bottom:12px;"><div style="font-weight:700;color:#C62828;margin-bottom:6px;">🚨 Stock crítico (' + criticas.length + ')</div>';
      criticas.forEach(function(a) {
        contenido += '<div style="font-size:13px;padding:4px 0;border-bottom:1px solid #f0f0f0;">· ' + a.nombre + ' — ' + a.stock_actual + ' ' + a.unidad + ' (mín: ' + a.stock_minimo + ')</div>';
      });
      contenido += '</div>';
    }

    if (vencidos.length > 0) {
      contenido += '<div style="margin-bottom:12px;"><div style="font-weight:700;color:#C62828;margin-bottom:6px;">❌ Vencidos (' + vencidos.length + ')</div>';
      vencidos.forEach(function(l) {
        var fechaStr = soloFecha(l.fecha_vencimiento).toLocaleDateString('es-AR');
        contenido += '<div style="font-size:13px;padding:4px 0;border-bottom:1px solid #f0f0f0;">· ' + l.nombre + ' — Lote ' + (l.lote || 'sin código') + ' venció el ' + fechaStr + '</div>';
      });
      contenido += '</div>';
    }

    if (vencen.length > 0) {
      contenido += '<div style="margin-bottom:12px;"><div style="font-weight:700;color:#F9A825;margin-bottom:6px;">⏰ Por vencer en 7 días (' + vencen.length + ')</div>';
      vencen.forEach(function(l) {
        var dias = Math.round((soloFecha(l.fecha_vencimiento) - hoy) / (1000 * 60 * 60 * 24));
        contenido += '<div style="font-size:13px;padding:4px 0;border-bottom:1px solid #f0f0f0;">· ' + l.nombre + ' — Lote ' + (l.lote || 'sin código') + ' vence en ' + dias + ' día' + (dias !== 1 ? 's' : '') + '</div>';
      });
      contenido += '</div>';
    }

    var overlay = document.createElement('div');
    overlay.id = 'popup-alertas';
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:9999;display:flex;align-items:center;justify-content:center;';
    overlay.innerHTML = '<div style="background:white;border-radius:16px;padding:28px;width:100%;max-width:480px;max-height:80vh;overflow-y:auto;box-shadow:0 8px 32px rgba(0,0,0,0.2);"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;"><h2 style="font-size:17px;font-weight:700;">🔔 Alertas del día — ' + total + ' activas</h2><button onclick="document.getElementById(\'popup-alertas\').remove()" style="background:none;border:none;font-size:22px;cursor:pointer;">✕</button></div>' + contenido + '<div style="display:flex;gap:8px;margin-top:16px;justify-content:flex-end;"><a href="Alertas.html"><button style="background:#6B3A2A;color:white;border:none;padding:8px 16px;border-radius:9px;font-size:13px;font-weight:700;cursor:pointer;">Ver todas las alertas</button></a><button onclick="document.getElementById(\'popup-alertas\').remove()" style="background:#f5f5f5;border:1px solid #ddd;padding:8px 16px;border-radius:9px;font-size:13px;cursor:pointer;">Cerrar</button></div></div>';
    document.body.appendChild(overlay);

  } catch (err) {
    console.error('Error al mostrar popup:', err);
  }
}

cargarProductos();
cargarMovimientos();
mostrarPopupAlertas();

var inputBuscador = document.getElementById('buscador-productos');
if (inputBuscador) inputBuscador.addEventListener('input', buscarProducto);