const token = localStorage.getItem('token');
if (!token) window.location.href = '../index.html';

const unidadesPorCategoria = {
  harinas: 'kg', almacen: 'litros', pasteleria: 'kg',
  frutos: 'kg', insumos: 'unidades', limpieza: 'unidades'
};

const unidadesPorNombre = [
  { palabras: ['leche', 'crema', 'aceite', 'agua', 'jugo'], unidad: 'litros' },
  { palabras: ['harina', 'azucar', 'azucar', 'manteca', 'chocolate', 'dulce',
               'nuez', 'nueces', 'almendra', 'mani', 'mani', 'coco', 'sal',
               'levadura', 'polvo', 'maizena', 'cacao', 'grasa'], unidad: 'kg' },
  { palabras: ['huevo', 'huevos', 'paquete', 'bolsa', 'packaging', 'rollo'], unidad: 'unidades' },
  { palabras: ['esencia', 'extracto', 'vainilla'], unidad: 'ml' }
];

function normalizar(texto) {
  return texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function resolverUnidad() {
  const categoria = document.getElementById('insumos-select').value;
  const nombre = normalizar(document.getElementById('mp-nombre')?.value || '');
  const selectU = document.getElementById('unidad-select');
  if (!selectU) return;
  for (const regla of unidadesPorNombre) {
    if (regla.palabras.some(p => nombre.includes(p))) { selectU.value = regla.unidad; return; }
  }
  selectU.value = unidadesPorCategoria[categoria] || 'kg';
}

function abrirModalMP() {
  document.getElementById('modal-mp-titulo').textContent = 'Nueva materia prima o insumo';
  document.getElementById('mp-nombre').value = '';
  document.getElementById('mp-stock').value = '';
  document.getElementById('mp-minimo').value = '';
  document.getElementById('insumos-select').value = '';
  document.getElementById('mp-proveedor').value = '';
  document.getElementById('grupo-mp-proveedor').style.display = '';
  document.getElementById('btn-guardar-mp').textContent = 'Guardar';
  document.getElementById('btn-guardar-mp').onclick = guardarProducto;
  // Ocultar botón eliminar
  document.getElementById('btn-eliminar-mp').style.display = 'none';
  document.getElementById('modal-mp').style.display = 'flex';
  document.getElementById('seccion-lotes').style.display = 'none';
  resolverUnidad();
  const inputNombre = document.getElementById('mp-nombre');
  if (inputNombre) {
    inputNombre.removeEventListener('input', resolverUnidad);
    inputNombre.addEventListener('input', resolverUnidad);
  }
}

function autoUnidad() { resolverUnidad(); }

function showTab(id, btn) {
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('tab-' + id).classList.add('active');
  btn.classList.add('active');
}

function getEstado(stock, minimo) {
  if (!minimo || minimo === 0) return { label: 'OK', clase: 'badge-ok' };
  const r = stock / minimo;
  if (r <= 0.5) return { label: 'Crítico', clase: 'badge-critical' };
  if (r <= 1.0) return { label: 'Bajo',    clase: 'badge-low' };
  return               { label: 'OK',      clase: 'badge-ok' };
}

let todosLosProductos = [];
let todosLosLotes = [];
let todosLosProveedores = [];

async function cargarProveedoresDatalist() {
  try {
    const res = await fetch('http://localhost:3000/api/proveedores', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    todosLosProveedores = await res.json();
  } catch (err) {
    console.error('Error al cargar proveedores:', err);
  }
}

// Busca un proveedor por nombre (sin importar mayúsculas); si no existe, lo crea.
// Devuelve el id del proveedor, o null si el campo está vacío.
async function resolverProveedorId(nombreProveedor) {
  const nombre = (nombreProveedor || '').trim();
  if (!nombre) return null;

  const existente = todosLosProveedores.find(
    pr => normalizar(pr.nombre) === normalizar(nombre)
  );
  if (existente) return existente.id;

  try {
    const res = await fetch('http://localhost:3000/api/proveedores', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ nombre })
    });
    const data = await res.json();
    if (res.ok) {
      todosLosProveedores.push({ id: data.id, nombre });
      return data.id;
    }
  } catch (err) {
    console.error('Error al crear proveedor:', err);
  }
  return null;
}

async function cargarProductos() {
  try {
    const [resP, resL] = await Promise.all([
      fetch('http://localhost:3000/api/productos', { headers: { 'Authorization': `Bearer ${token}` } }),
      fetch('http://localhost:3000/api/movimientos/lotes-stock', { headers: { 'Authorization': `Bearer ${token}` } })
    ]);
    const productos = await resP.json();
    todosLosLotes   = await resL.json();
    todosLosProductos = productos;

    const materiaPrima = productos.filter(p =>
      ['Harinas', 'Almacén', 'Pastelería', 'Frutos secos y semillas'].includes(p.categoria_nombre)
    );
    const insumos  = productos.filter(p => p.categoria_nombre === 'Insumos');
    const limpieza = productos.filter(p => p.categoria_nombre === 'Limpieza');

    renderTabla(materiaPrima, 'tbody-materiaPrima', true);
    renderTabla(insumos,      'tbody-insumos',      false);
    renderTabla(limpieza,     'tbody-limpieza',      false);

  } catch (err) {
    console.error('Error al cargar productos:', err);
  }
}

function renderTabla(lista, tbodyId, conCategoria) {
  const tbody = document.getElementById(tbodyId);
  if (!tbody) return;
  tbody.innerHTML = '';

  if (lista.length === 0) {
    const cols = conCategoria ? 7 : 5;
    tbody.innerHTML = `<tr><td colspan="${cols}" style="text-align:center;color:var(--text-muted);padding:20px;">Sin productos</td></tr>`;
    return;
  }

  lista.forEach(p => {
    const est  = getEstado(p.stock_actual, p.stock_minimo);
    const nombreNorm = normalizar(p.nombre);

   if (conCategoria) {
  const lotesProd = todosLosLotes.filter(l => l.producto_id === p.id);
  let stockPorLoteHtml = `${p.stock_actual} ${p.unidad}`; // fallback si no hay lotes cargados
  let lotesDetalleHtml = '—';

  if (lotesProd.length > 0) {
    const hoy = new Date();

    stockPorLoteHtml = lotesProd.map(l => `
      <div style="font-size:11px; margin-bottom:3px;">
        <strong>${l.lote || 'Sin código'}</strong> · ${l.cantidad_restante} ${p.unidad}
      </div>`).join('');

    lotesDetalleHtml = lotesProd.map(l => {
      const venc = l.fecha_vencimiento ? new Date(l.fecha_vencimiento).toLocaleDateString('es-AR') : '—';
      const dias = l.fecha_vencimiento ? Math.ceil((new Date(l.fecha_vencimiento) - hoy) / (1000*60*60*24)) : null;
      const color = dias === null ? 'var(--text-muted)' : dias <= 0 ? 'var(--red)' : dias <= 7 ? 'var(--orange)' : 'var(--green)';
      return `<div style="font-size:11px; margin-bottom:3px;">
        <strong>${l.lote || 'Sin código'}</strong> · <span style="color:${color};">vence ${venc}</span> · ${l.proveedor_nombre || '—'}
      </div>`;
    }).join('');
  }

  tbody.innerHTML += `
    <tr data-nombre="${nombreNorm}" data-estado="${est.label}">
      <td><strong>${p.nombre}</strong></td>
      <td>${p.categoria_nombre || '—'}</td>
      <td>${stockPorLoteHtml}</td>
      <td>${p.stock_minimo} ${p.unidad}</td>
      <td>${p.unidad}</td>
      <td>${lotesDetalleHtml}</td>
      <td><span class="badge ${est.clase}">${est.label}</span></td>
    </tr>`;
} else {
  tbody.innerHTML += `
    <tr data-nombre="${nombreNorm}" data-estado="${est.label}">
      <td><strong>${p.nombre}</strong></td>
      <td>${p.stock_actual} ${p.unidad}</td>
      <td>${p.stock_minimo} ${p.unidad}</td>
      <td>${p.unidad}</td>
      <td><span class="badge ${est.clase}">${est.label}</span></td>
    </tr>`;
}
  });
}

// ── FILTROS ──────────────────────────────────────────────────
function filtrarTabla(texto, tbodyId) {
  const tbody = document.getElementById(tbodyId);
  if (!tbody) return;
  const textoNorm = normalizar(texto);
  tbody.querySelectorAll('tr').forEach(tr => {
    const nombre = tr.dataset.nombre || '';
    tr.style.display = nombre.includes(textoNorm) ? '' : 'none';
  });
}

function filtrarEstado(estado, tbodyId) {
  const tbody = document.getElementById(tbodyId);
  if (!tbody) return;
  tbody.querySelectorAll('tr').forEach(tr => {
    const est = tr.dataset.estado || '';
    tr.style.display = (!estado || est === estado) ? '' : 'none';
  });
}

// ── SELECTOR EDITAR ──────────────────────────────────────────
let todosLosProductosInactivos = [];
let tabSelectorActual = 'activos';

function abrirSelectorEditar() {
  tabSelectorActual = 'activos';
  document.getElementById('buscador-editar').value = '';
  actualizarEstiloTabs();
  renderListaSelector(todosLosProductos, false);
  document.getElementById('modal-editar-selector').style.display = 'flex';
}

function cerrarSelectorEditar() {
  document.getElementById('modal-editar-selector').style.display = 'none';
}

async function cambiarTabSelector(tab) {
  tabSelectorActual = tab;
  actualizarEstiloTabs();
  document.getElementById('buscador-editar').value = '';

  if (tab === 'inactivos') {
    if (todosLosProductosInactivos.length === 0) {
      try {
        const res = await fetch('http://localhost:3000/api/productos/inactivos/todos', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        todosLosProductosInactivos = await res.json();
      } catch (err) {
        console.error('Error al cargar productos inactivos:', err);
      }
    }
    renderListaSelector(todosLosProductosInactivos, true);
  } else {
    renderListaSelector(todosLosProductos, false);
  }
}

function actualizarEstiloTabs() {
  const activoStyle   = 'flex:1; padding:9px; border-radius:9px; border:1.5px solid #6B3A2A; background:#6B3A2A; color:white; font-size:13px; font-weight:600; cursor:pointer;';
  const inactivoStyle = 'flex:1; padding:9px; border-radius:9px; border:1.5px solid #6B3A2A; background:white; color:#6B3A2A; font-size:13px; font-weight:600; cursor:pointer;';
  document.getElementById('tab-activos').style.cssText   = tabSelectorActual === 'activos'   ? activoStyle : inactivoStyle;
  document.getElementById('tab-inactivos').style.cssText = tabSelectorActual === 'inactivos' ? activoStyle : inactivoStyle;
}

function renderListaSelector(lista, esInactivos) {
  const cont = document.getElementById('lista-productos-editar');
  if (!cont) return;

  if (lista.length === 0) {
    cont.innerHTML = `<div style="text-align:center;color:var(--text-muted);padding:16px;">${esInactivos ? 'No hay productos inactivos' : 'Sin productos'}</div>`;
    return;
  }

  if (esInactivos) {
    cont.innerHTML = lista.map(p => `
      <div style="display:flex; align-items:center; gap:10px; padding:14px; border-radius:12px; background:#f5f5f5;">
        <div style="flex:1;">
          <strong>${p.nombre}</strong><br>
          <small>${p.categoria_nombre || 'Sin categoría'}</small>
        </div>
        <button onclick="reactivarProducto(${p.id})" class="btn btn-sm btn-primary">↩️ Reactivar</button>
      </div>`).join('');
  } else {
    cont.innerHTML = lista.map(p => `
      <button onclick="seleccionarProductoEditar(${p.id})"
        style="padding:14px;border:none;border-radius:12px;background:#f5f5f5;cursor:pointer;text-align:left;width:100%;">
        <strong>${p.nombre}</strong><br>
        <small>${p.categoria_nombre || 'Sin categoría'}</small>
      </button>`).join('');
  }
}

async function reactivarProducto(id) {
  if (!confirm('¿Reactivar este producto?')) return;
  try {
    const res = await fetch(`http://localhost:3000/api/productos/${id}/activar`, {
      method: 'PATCH',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (res.ok) {
      alert('✓ Producto reactivado correctamente');
      todosLosProductosInactivos = todosLosProductosInactivos.filter(p => p.id !== id);
      renderListaSelector(todosLosProductosInactivos, true);
      cargarProductos();
    } else {
      alert('Error al reactivar el producto.');
    }
  } catch (err) {
    alert('No se pudo conectar con el servidor.');
  }
}

function seleccionarProductoEditar(id) {
  cerrarSelectorEditar();
  editarProducto(id);
}

function filtrarProductosEditar() {
  const texto = normalizar(document.getElementById('buscador-editar').value);
  if (tabSelectorActual === 'inactivos') {
    const filtrados = todosLosProductosInactivos.filter(p => normalizar(p.nombre).includes(texto));
    renderListaSelector(filtrados, true);
  } else {
    const filtrados = todosLosProductos.filter(p => normalizar(p.nombre).includes(texto));
    renderListaSelector(filtrados, false);
  }
}

// ── EDITAR PRODUCTO ──────────────────────────────────────────
function editarProducto(id) {
  const p = todosLosProductos.find(x => x.id === id);
  if (!p) return;

  document.getElementById('modal-mp-titulo').textContent = 'Editar producto';
  document.getElementById('mp-nombre').value     = p.nombre || '';
  document.getElementById('mp-stock').value      = p.stock_actual || 0;
  document.getElementById('mp-minimo').value     = p.stock_minimo || 0;
  document.getElementById('unidad-select').value = p.unidad || 'kg';
  document.getElementById('mp-proveedor').value  = p.proveedor_nombre || '';
  document.getElementById('grupo-mp-proveedor').style.display = 'none';
  

  const categoriasReverseMap = {
    'Harinas': 'harinas', 'Almacén': 'almacen', 'Pastelería': 'pasteleria',
    'Frutos secos y semillas': 'frutos', 'Insumos': 'insumos', 'Limpieza': 'limpieza'
  };
  document.getElementById('insumos-select').value = categoriasReverseMap[p.categoria_nombre] || '';

  document.getElementById('btn-guardar-mp').textContent = 'Actualizar';
  document.getElementById('btn-guardar-mp').onclick = () => actualizarProducto(id);

  // Mostrar botón eliminar
  const btnEliminar = document.getElementById('btn-eliminar-mp');
  btnEliminar.style.display = 'inline-flex';
  btnEliminar.onclick = () => eliminarProducto(id);

  document.getElementById('modal-mp').style.display = 'flex';
document.getElementById('seccion-lotes').style.display = 'none';
cargarLotesEnModal(id);
}

async function actualizarProducto(id) {
  const nombre      = document.getElementById('mp-nombre').value.trim();
  const stock       = parseFloat(document.getElementById('mp-stock').value) || 0;
  const minimo      = parseFloat(document.getElementById('mp-minimo').value) || 0;
  const unidad      = document.getElementById('unidad-select').value;
  const catValor    = document.getElementById('insumos-select').value;
  const proveedorTexto = document.getElementById('mp-proveedor').value;
  
  if (!nombre) { alert('Ingresá un nombre.'); return; }

  const categoriasMap = { harinas:1, almacen:2, pasteleria:3, frutos:4, insumos:5, limpieza:6 };
  const categoria_id = categoriasMap[catValor];
  const proveedor_id = await resolverProveedorId(proveedorTexto);

  try {
    const res = await fetch(`http://localhost:3000/api/productos/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ nombre, categoria_id, proveedor_id, unidad, stock_actual: stock, stock_minimo: minimo })
    });

    if (res.ok) {
      document.getElementById('modal-mp').style.display = 'none';
      alert('✓ Producto actualizado correctamente');
      cargarProductos();
      document.getElementById('btn-guardar-mp').textContent = 'Guardar';
      document.getElementById('btn-guardar-mp').onclick = guardarProducto;
    } else {
      const data = await res.json();
      alert('Error: ' + data.error);
    }
  } catch (err) {
    alert('No se pudo conectar con el servidor.');
  }
}

// ── ELIMINAR PRODUCTO ────────────────────────────────────────
async function eliminarProducto(id) {
  if (!confirm('¿Marcar este producto como inactivo? Vas a poder reactivarlo más adelante desde "Editar Producto → Inactivos".')) return;
  try {
    const res = await fetch(`http://localhost:3000/api/productos/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (res.ok) {
      document.getElementById('modal-mp').style.display = 'none';
      alert('✓ Producto marcado como inactivo');
      todosLosProductosInactivos = []; // forzar recarga la próxima vez que se abra la pestaña de inactivos
      cargarProductos();
    } else {
      const data = await res.json();
      alert('Error: ' + data.error);
    }
  } catch (err) {
    alert('No se pudo conectar con el servidor.');
  }
}

// ── GUARDAR NUEVO PRODUCTO ───────────────────────────────────
async function guardarProducto() {
  const nombre   = document.getElementById('mp-nombre').value.trim();
  const stock    = parseFloat(document.getElementById('mp-stock').value) || 0;
  const minimo   = parseFloat(document.getElementById('mp-minimo').value) || 0;
  const unidad   = document.getElementById('unidad-select').value;
  const catValor = document.getElementById('insumos-select').value;
  const proveedorTexto = document.getElementById('mp-proveedor').value;
  
  if (!nombre)   { alert('Ingresá un nombre para el producto.'); return; }
  if (!catValor) { alert('Seleccioná una categoría.'); return; }

  const categoriasMap = { harinas:1, almacen:2, pasteleria:3, frutos:4, insumos:5, limpieza:6 };
  const categoria_id = categoriasMap[catValor];
  const proveedor_id = await resolverProveedorId(proveedorTexto);

  try {
    const res = await fetch('http://localhost:3000/api/productos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ nombre, categoria_id, proveedor_id, unidad, stock_actual: stock, stock_minimo: minimo })
    });

    if (res.ok) {
      document.getElementById('modal-mp').style.display = 'none';
      alert('✓ Producto guardado correctamente');
      cargarProductos();
    } else {
      const data = await res.json();
      alert('Error: ' + data.error);
    }
  } catch (err) {
    alert('No se pudo conectar con el servidor.');
  }
}

// ── VER LOTES DE UN PRODUCTO ─────────────────────────────────
async function verLotes(productoId, nombreProducto) {
  try {
    const res = await fetch(`http://localhost:3000/api/movimientos/lotes-stock/${productoId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const lotes = await res.json();

    let contenido = '';
    if (lotes.length === 0) {
      contenido = '<div style="text-align:center;color:var(--text-muted);padding:16px;">Sin stock en lotes</div>';
    } else {
      contenido = lotes.map(l => {
        const venc  = l.fecha_vencimiento ? new Date(l.fecha_vencimiento).toLocaleDateString('es-AR') : '—';
        const hoy   = new Date();
        const diasVenc = l.fecha_vencimiento ? Math.ceil((new Date(l.fecha_vencimiento) - hoy) / (1000*60*60*24)) : null;
        const colorVenc = diasVenc === null ? 'var(--text-muted)' : diasVenc <= 0 ? 'var(--red)' : diasVenc <= 7 ? 'var(--orange)' : 'var(--green)';
        return `
          <div style="padding:12px; border:1px solid var(--border); border-radius:10px; margin-bottom:8px;">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <div>
                <div style="font-weight:700; font-size:14px;">Lote ${l.lote || 'Sin código'}</div>
                <div style="font-size:12px; color:var(--text-muted);">${l.proveedor_nombre || '—'}</div>
              </div>
              <div style="text-align:right;">
                <div style="font-size:13px; font-weight:700;">${l.cantidad_restante} restante</div>
                <div style="font-size:12px; color:${colorVenc};">Vence: ${venc}${diasVenc !== null && diasVenc > 0 ? ` (${diasVenc}d)` : diasVenc <= 0 ? ' ⚠️ Vencido' : ''}</div>
              </div>
            </div>
          </div>`;
      }).join('');
    }

    // Crear popup
    const overlay = document.createElement('div');
    overlay.id = 'popup-lotes';
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:9999;display:flex;align-items:center;justify-content:center;';
    overlay.innerHTML = `
      <div style="background:white;border-radius:16px;padding:28px;width:100%;max-width:480px;max-height:80vh;overflow-y:auto;box-shadow:0 8px 32px rgba(0,0,0,0.2);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
          <h2 style="font-size:17px;font-weight:700;">📦 Lotes — ${nombreProducto}</h2>
          <button onclick="document.getElementById('popup-lotes').remove()" style="background:none;border:none;font-size:22px;cursor:pointer;">✕</button>
        </div>
        ${contenido}
      </div>`;
    document.body.appendChild(overlay);

  } catch (err) {
    console.error('Error al cargar lotes:', err);
  }
}

// ── LOTES EN MODAL (edición del código de lote del movimiento de entrada) ──
async function cargarLotesEnModal(productoId) {
  const seccion = document.getElementById('seccion-lotes');
  const lista   = document.getElementById('lista-lotes-modal');
  if (!seccion || !lista) return;

  try {
    const res = await fetch(`http://localhost:3000/api/movimientos/lotes-stock/${productoId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const lotes = await res.json();

    if (lotes.length === 0) {
      seccion.style.display = 'none';
      return;
    }

    seccion.style.display = 'block';
    lista.innerHTML = lotes.map(l => {
      const vencInput = l.fecha_vencimiento ? new Date(l.fecha_vencimiento).toISOString().slice(0,10) : '';
      return `
      <div style="display:flex; align-items:center; gap:6px; margin-bottom:8px; flex-wrap:wrap;">
        <input type="text" value="${l.lote || ''}" id="lote-input-${l.id}" placeholder="Código de lote"
               style="flex:1; min-width:100px; padding:7px 10px; border-radius:8px; border:1px solid var(--border); font-size:13px;"/>
        <input type="number" value="${l.cantidad_restante}" id="lote-cantidad-${l.id}" placeholder="Cantidad" step="0.01"
               style="width:80px; padding:7px 10px; border-radius:8px; border:1px solid var(--border); font-size:13px;"/>
        <input type="date" value="${vencInput}" id="lote-vencimiento-${l.id}"
               style="padding:7px 10px; border-radius:8px; border:1px solid var(--border); font-size:13px;"/>
        <button onclick="guardarLote(${l.id}, '${productoId}')" 
                class="btn btn-sm btn-ghost">Guardar</button>
      </div>
    `;
    }).join('');

  } catch (err) {
    console.error('Error al cargar lotes en modal:', err);
  }
}

async function guardarLote(loteId, productoId) {
  const nuevoLote   = document.getElementById(`lote-input-${loteId}`).value.trim();
  const nuevaCant   = document.getElementById(`lote-cantidad-${loteId}`).value;
  const nuevaVenc   = document.getElementById(`lote-vencimiento-${loteId}`).value;

  if (!nuevoLote) { alert('El lote no puede estar vacío.'); return; }
  if (nuevaCant === '' || parseFloat(nuevaCant) < 0) { alert('Ingresá una cantidad válida.'); return; }

  try {
    const res = await fetch(`http://localhost:3000/api/movimientos/lote-stock/${loteId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({
        lote: nuevoLote,
        cantidad_restante: parseFloat(nuevaCant),
        fecha_vencimiento: nuevaVenc || null
      })
    });

    if (res.ok) {
      alert('✓ Lote actualizado correctamente');
      cargarProductos();
      cargarLotesEnModal(productoId);
    } else {
      alert('Error al actualizar el lote.');
    }
  } catch (err) {
    alert('No se pudo conectar con el servidor.');
  }
}

cargarProductos();
cargarProveedoresDatalist();