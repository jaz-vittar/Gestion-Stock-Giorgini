const token = localStorage.getItem('token');
if (!token) window.location.href = '../index.html';

// ── UNIDADES ─────────────────────────────────────────────────
const unidadesPorNombre = [
  { palabras: ['leche', 'crema', 'aceite', 'agua', 'jugo'], unidad: 'litros' },
  { palabras: ['harina', 'azucar', 'azúcar', 'manteca', 'chocolate', 'dulce',
               'nuez', 'nueces', 'almendra', 'mani', 'maní', 'coco', 'sal',
               'levadura', 'polvo', 'maizena', 'cacao', 'grasa'], unidad: 'kg' },
  { palabras: ['huevo', 'huevos', 'paquete', 'bolsa', 'packaging', 'rollo'], unidad: 'unidades' },
  { palabras: ['esencia', 'extracto', 'vainilla'], unidad: 'ml' }
];

// ── FECHA HOY ────────────────────────────────────────────────
function setFechaHoy() {
  const ahora = new Date();
  const dd    = String(ahora.getDate()).padStart(2, '0');
  const mm    = String(ahora.getMonth() + 1).padStart(2, '0');
  const yyyy  = ahora.getFullYear();
  const hh    = String(ahora.getHours()).padStart(2, '0');
  const min   = String(ahora.getMinutes()).padStart(2, '0');
  const valor = `${dd}/${mm}/${yyyy}  ${hh}:${min}`;

  ['fecha-ingreso', 'fecha-salida'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.value    = valor;
      el.readOnly = true;
      el.style.cssText = 'background:var(--bg-secondary, #ededed); color:var(--text-black); cursor:default;';
    }
  });
}

// ── FORMATO FECHA VENCIMIENTO ────────────────────────────────
function formatearFecha(input) {
  let v = input.value.replace(/\D/g, '').slice(0, 8);
  if (v.length >= 5)      v = v.slice(0,2) + '/' + v.slice(2,4) + '/' + v.slice(4);
  else if (v.length >= 3) v = v.slice(0,2) + '/' + v.slice(2);
  input.value = v;
}

// ── TIPO ENTRADA / SALIDA ────────────────────────────────────
function setTipo(tipo) {
  document.getElementById('btn-entrada').className = 'tipo-btn';
  document.getElementById('btn-salida').className  = 'tipo-btn';
  document.getElementById('btn-' + tipo).classList.add('sel-' + tipo);

  document.getElementById('motivos-entrada').style.display = tipo === 'entrada' ? '' : 'none';
  document.getElementById('motivos-salida').style.display  = tipo === 'salida'  ? 'block' : 'none';
  document.getElementById('campos-entrada').style.display  = tipo === 'entrada' ? '' : 'none';
  document.getElementById('campos-salida').style.display   = tipo === 'salida'  ? 'block' : 'none';

  document.getElementById('btn-submit').textContent =
    tipo === 'entrada' ? 'Registrar entrada' : 'Registrar salida';

  // Listener para mostrar operario solo en Producción
  const motivoSalida = document.getElementById('select-motivo-salida');
  if (motivoSalida && !motivoSalida._listenerAgregado) {
    motivoSalida.addEventListener('change', () => {
  const campoOp = document.getElementById('campo-operario');
  if (campoOp) campoOp.style.display = motivoSalida.value ? 'flex' : 'none';
});
  
    motivoSalida._listenerAgregado = true;
  }
}
// ── CARGAR PRODUCTOS EN SELECT ───────────────────────────────
async function cargarSelectProductos() {
  try {
    const res = await fetch('http://localhost:3000/api/productos', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const productos = await res.json();
    const select = document.getElementById('select-mp');
    select.innerHTML = '<option value="">Seleccionar producto...</option>';

    // Agrupar por categoría
    const categorias = {};
    productos.forEach(p => {
      const cat = p.categoria_nombre || 'Otros';
      if (!categorias[cat]) categorias[cat] = [];
      categorias[cat].push(p);
    });

    Object.entries(categorias).forEach(([cat, prods]) => {
      const group = document.createElement('optgroup');
      group.label = cat;
      prods.forEach(p => {
        const opt = document.createElement('option');
        opt.value = p.id;
        opt.textContent = p.nombre;
        opt.dataset.unidad = p.unidad;
        group.appendChild(opt);
      });
      select.appendChild(group);
    });

    // Auto-seleccionar unidad al elegir producto
    select.addEventListener('change', async () => {
  const opt = select.options[select.selectedIndex];
  if (opt && opt.dataset.unidad) {
    document.getElementById('unidad-mov').value = opt.dataset.unidad;
  }
  // Filtrar proveedores según producto seleccionado
  const productoId = select.value;
  if (productoId) {
    await filtrarProveedoresPorProducto(productoId);
  }
});

  } catch (err) {
    console.error('Error al cargar productos:', err);
  }
}

// ── CARGAR PROVEEDORES EN SELECT ─────────────────────────────
async function cargarSelectProveedores() {
  try {
    const res = await fetch('http://localhost:3000/api/proveedores', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const proveedores = await res.json();
    const select = document.getElementById('select-proveedor');
    select.innerHTML = '<option value="">Seleccionar proveedor...</option>';
    proveedores.forEach(p => {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = p.nombre;
      select.appendChild(opt);
    });
  } catch (err) {
    console.error('Error al cargar proveedores:', err);
  }
}

// ── REGISTRAR MOVIMIENTO ─────────────────────────────────────
async function registrar() {
  const tipo       = document.getElementById('btn-entrada').classList.contains('sel-entrada') ? 'entrada' : 'salida';
  const producto_id = document.getElementById('select-mp').value;
  const cantidad   = parseFloat(document.getElementById('input-cantidad').value);
  const motivo     = tipo === 'entrada'
    ? document.getElementById('select-motivo-entrada').value
    : document.getElementById('select-motivo-salida').value;
  const observaciones = document.getElementById('obs').value;

  if (!producto_id) { alert('Seleccioná una materia prima.'); return; }
if (!cantidad || cantidad <= 0) { alert('Ingresá una cantidad válida.'); return; }
if (!motivo) { alert('Seleccioná un motivo.'); return; }

// Validaciones específicas de entrada
if (tipo === 'entrada') {
  const proveedor = document.getElementById('select-proveedor').value;
  const lote = document.getElementById('input-lote').value.trim();
  if (!proveedor) { alert('Seleccioná un proveedor.'); return; }
  if (!lote) { alert('Ingresá el número de lote.'); return; }
}

  const body = { producto_id: parseInt(producto_id), tipo, motivo, cantidad, observaciones };
if (tipo === 'salida') {
  const operario = document.getElementById('select-operario').value;
  if (operario) body.operario_id = parseInt(operario);
}
  // Campos solo de entrada
  if (tipo === 'entrada') {
    body.proveedor_id = parseInt(document.getElementById('select-proveedor').value) || null;
    body.lote = document.getElementById('input-lote').value;

   const fv = document.getElementById('mp-vencimiento').value;
if (fv) {
  body.fecha_vencimiento = fv;
} else {
  body.fecha_vencimiento = null;
}
  }

  try {
    const res = await fetch('http://localhost:3000/api/movimientos', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(body)
    });

    const data = await res.json();

    if (res.ok) {
      alert(`✓ ${data.mensaje}`);
      // Limpiar formulario
      document.getElementById('select-mp').value = '';
      document.getElementById('input-cantidad').value = '';
      document.getElementById('obs').value = '';
      document.getElementById('input-lote') && (document.getElementById('input-lote').value = '');
      document.getElementById('mp-vencimiento') && (document.getElementById('mp-vencimiento').value = '');
      // Recargar historial
      cargarHistorial();
    } else {
      alert('Error: ' + data.error);
    }
  } catch (err) {
    alert('No se pudo conectar con el servidor.');
  }
}

// ── HISTORIAL ────────────────────────────────────────────────
async function cargarHistorial() {
  const tipo  = document.getElementById('filtro-tipo').value;
  const fecha = document.getElementById('filtro-fecha').value;

  let url = 'http://localhost:3000/api/movimientos?';
  if (tipo)  url += `tipo=${tipo}&`;
  if (fecha) url += `desde=${fecha}&hasta=${fecha}`;

  try {
    const res = await fetch(url, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const movimientos = await res.json();
    renderHistorial(movimientos);
  } catch (err) {
    console.error('Error al cargar historial:', err);
  }
}

function renderHistorial(lista) {
  const cont = document.getElementById('historial-lista');
  if (!cont) return;

  if (lista.length === 0) {
    cont.innerHTML = '<div style="text-align:center; color:var(--text-muted); padding:20px;">No hay movimientos registrados</div>';
    return;
  }

  cont.innerHTML = lista.map(m => {
    const esEntrada = m.tipo === 'entrada';
    const color     = esEntrada ? 'var(--green)' : (m.motivo === 'Producción' ? 'var(--purple)' : 'var(--orange)');
    const icono     = esEntrada ? '↓' : '↑';
    const bgIcono   = esEntrada ? 'var(--green-light)' : (m.motivo === 'Producción' ? 'var(--purple-light)' : '#FFF3E0');
    const signo     = esEntrada ? '+' : '−';
    const fecha     = new Date(m.created_at);
    const fechaStr  = `${String(fecha.getDate()).padStart(2,'0')}/${String(fecha.getMonth()+1).padStart(2,'0')}/${fecha.getFullYear()} ${String(fecha.getHours()).padStart(2,'0')}:${String(fecha.getMinutes()).padStart(2,'0')}`;

    return `
      <div style="display:flex; align-items:center; gap:10px; padding:10px 0; border-bottom:1px solid var(--border);">
        <div class="mov-icon-circle" style="background:${bgIcono}; color:${color}; width:32px; height:32px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-weight:700; flex-shrink:0;">${icono}</div>
        <div style="flex:1;">
          <div style="font-size:13px; font-weight:700;">${m.producto_nombre} — ${m.cantidad} ${m.unidad}</div>
          <div style="font-size:11px; color:var(--text-muted);">${m.motivo || ''}${m.proveedor_nombre ? ' · ' + m.proveedor_nombre : ''}${m.lote ? ' · Lote ' + m.lote : ''}${m.operario_nombre ? ' · Op: ' + m.operario_nombre : ''}${m.observaciones ? ' · ' + m.observaciones : ''}</div>
        </div>
        <div style="text-align:right;">
          <div style="font-size:13px; font-weight:700; color:${color};">${signo}${m.cantidad} ${m.unidad}</div>
          <div style="font-size:11px; color:var(--text-muted);">${fechaStr} · ${m.usuario_nombre || '—'}</div>
        </div>
      </div>
    `;
  }).join('');
}

// ── FILTRAR PROVEEDORES POR PRODUCTO ─────────────────────────
async function filtrarProveedoresPorProducto(productoId) {
  try {
    const res = await fetch(`http://localhost:3000/api/movimientos/proveedores-por-producto/${productoId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const proveedores = await res.json();
    const select = document.getElementById('select-proveedor');
    select.innerHTML = '<option value="">Seleccionar proveedor...</option>';
    proveedores.forEach(p => {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = p.nombre;
      select.appendChild(opt);
    });
  } catch (err) {
    console.error('Error al filtrar proveedores:', err);
  }
}

// ── BUSCADOR DE PRODUCTOS ─────────────────────────────────────
let todosLosProductosMov = [];

async function cargarSelectProductos() {
  try {
    const res = await fetch('http://localhost:3000/api/productos', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    todosLosProductosMov = await res.json();

    const select = document.getElementById('select-mp');
    const inputBuscar = document.getElementById('input-mp-buscar');

    // Auto-filtrar proveedores cuando cambia el producto (hidden input)
    select.addEventListener('change', async () => {
      if (select.value) await filtrarProveedoresPorProducto(select.value);
    });

  } catch (err) {
    console.error('Error al cargar productos:', err);
  }
}

function buscarProductoMovimiento() {
  const texto = document.getElementById('input-mp-buscar').value.toLowerCase().trim();
  const contenedor = document.getElementById('sugerencias-mp');

  if (!texto) { contenedor.style.display = 'none'; return; }

  const filtrados = todosLosProductosMov.filter(p =>
    p.nombre.toLowerCase().includes(texto)
  ).slice(0, 8);

  if (filtrados.length === 0) { contenedor.style.display = 'none'; return; }

  contenedor.innerHTML = filtrados.map(p => `
    <div onclick="seleccionarProductoMov(${p.id}, '${p.nombre.replace(/'/g,"\\'")}', '${p.unidad}')"
         style="padding:8px 12px; cursor:pointer; font-size:13px; border-bottom:1px solid var(--border);"
         onmouseover="this.style.background='var(--bg-secondary)'"
         onmouseout="this.style.background='white'">
      ${p.nombre} <span style="color:var(--text-muted); font-size:11px;">(${p.unidad})</span>
    </div>
  `).join('');

  contenedor.style.display = 'block';
}

function seleccionarProductoMov(id, nombre, unidad) {
  document.getElementById('input-mp-buscar').value = nombre;
  document.getElementById('select-mp').value = id;
  document.getElementById('sugerencias-mp').style.display = 'none';
  document.getElementById('unidad-mov').value = unidad;
  filtrarProveedoresPorProducto(id);
}

// Cerrar sugerencias al hacer click afuera
document.addEventListener('click', (e) => {
  if (!e.target.closest('.form-group')) {
    const s = document.getElementById('sugerencias-mp');
    if (s) s.style.display = 'none';
  }
});
 
// ── CARGAR OPERARIOS ─────────────────────────────────────────
async function cargarOperarios() {
  try {
    const res = await fetch('http://localhost:3000/api/auth/operarios', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const operarios = await res.json();
    const select = document.getElementById('select-operario');
    if (!select) return;
    operarios.forEach(o => {
      const opt = document.createElement('option');
      opt.value = o.id;
      opt.textContent = o.nombre;
      select.appendChild(opt);
    });
  } catch (err) {
    console.error('Error al cargar operarios:', err);
  }
}

// ── ACTUALIZACIÓN MASIVA ─────────────────────────────────────
let filasMasivo = [];

function normalizarClave(texto) {
  return texto.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

function abrirModalMasivo() {
  filasMasivo = [];
  document.getElementById('masivo-archivo').value = '';
  document.getElementById('masivo-preview').innerHTML = '';
  document.getElementById('btn-aplicar-masivo').disabled = true;
  document.getElementById('modal-masivo').style.display = 'flex';
}

function cerrarModalMasivo() {
  document.getElementById('modal-masivo').style.display = 'none';
}

function descargarPlantillaMasivo() {
  const filas = todosLosProductosMov.map(p => ({
    id: p.id,
    producto: p.nombre,
    cantidad: Number(p.stock_actual) || 0
  }));
  const hoja = XLSX.utils.json_to_sheet(filas);
  const libro = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(libro, hoja, 'Stock');
  XLSX.writeFile(libro, 'plantilla-stock.xlsx');
}

function leerArchivoMasivo(input) {
  const file = input.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = async (e) => {
    try {
      const libro = XLSX.read(e.target.result, { type: 'array' });
      const hoja = libro.Sheets[libro.SheetNames[0]];
      const datos = XLSX.utils.sheet_to_json(hoja, { defval: '' });

      filasMasivo = datos.map(fila => {
        const claves = {};
        Object.keys(fila).forEach(k => { claves[normalizarClave(String(k)).trim()] = fila[k]; });
        return {
          producto_id: claves['id'],
          cantidad: String(claves['cantidad']).replace(',', '.').trim()
        };
      }).filter(f => f.producto_id !== '' || f.cantidad !== '');

      if (filasMasivo.length === 0) {
        document.getElementById('masivo-preview').innerHTML =
          '<div style="color:var(--red); font-size:13px;">No se encontraron filas. Revisá que el archivo tenga las columnas "id" y "cantidad".</div>';
        return;
      }
      await previsualizarMasivo();
    } catch (err) {
      console.error(err);
      alert('No se pudo leer el archivo.');
    }
  };
  reader.readAsArrayBuffer(file);
}

async function previsualizarMasivo() {
  const preview = document.getElementById('masivo-preview');
  const btn = document.getElementById('btn-aplicar-masivo');
  btn.disabled = true;
  preview.innerHTML = '<div style="font-size:13px;">Calculando diferencias...</div>';

  try {
    const res = await fetch('http://localhost:3000/api/movimientos/masivo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ items: filasMasivo, simular: true })
    });
    const data = await res.json();
    if (!data.resultado) {
      preview.innerHTML = `<div style="color:var(--red);">${data.error || 'Error al calcular.'}</div>`;
      return;
    }

    const filas = data.resultado.map(r => {
      if (r.error) {
        return `<tr style="background:#fdecea;">
          <td>${r.producto_id}</td><td colspan="3" style="color:var(--red);">${r.error}</td><td>❌</td></tr>`;
      }
      const color = r.diferencia > 0 ? 'var(--green)' : r.diferencia < 0 ? 'var(--red)' : 'var(--text-muted)';
      const signo = r.diferencia > 0 ? '+' : '';
      return `<tr>
        <td>${r.producto_id}</td><td>${r.nombre}</td><td>${r.stock_actual}</td>
        <td>${r.contado}</td>
        <td style="color:${color}; font-weight:700;">${r.diferencia === 0 ? 'sin cambios' : signo + r.diferencia}</td></tr>`;
    }).join('');

    preview.innerHTML = `
      <div class="table-wrapper"><table>
        <thead><tr><th>Id</th><th>Producto</th><th>Stock actual</th><th>Contado</th><th>Diferencia</th></tr></thead>
        <tbody>${filas}</tbody>
      </table></div>
      ${data.ok
        ? ''
        : '<div style="color:var(--red); font-size:13px; margin-top:10px;">Corregí las filas con error en el archivo y volvé a subirlo.</div>'}`;

    btn.disabled = !data.ok;
  } catch (err) {
    console.error(err);
    preview.innerHTML = '<div style="color:var(--red);">No se pudo conectar con el servidor.</div>';
  }
}

async function aplicarMasivo() {
  if (!confirm('¿Aplicar la actualización de stock? Se van a registrar movimientos de "ajuste de inventario".')) return;

  try {
    const res = await fetch('http://localhost:3000/api/movimientos/masivo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ items: filasMasivo, simular: false })
    });
    const data = await res.json();

    if (res.ok && data.ok) {
      const cambios = data.resultado.filter(r => r.diferencia && r.diferencia !== 0).length;
      alert(`✓ Stock actualizado (${cambios} producto${cambios === 1 ? '' : 's'} con cambios)`);
      cerrarModalMasivo();
      cargarHistorial();
      // Refrescar stock de productos (para la plantilla y el buscador)
      fetch('http://localhost:3000/api/productos', { headers: { 'Authorization': `Bearer ${token}` } })
        .then(r => r.json())
        .then(productos => { todosLosProductosMov = productos; })
        .catch(err => console.error('Error al refrescar productos:', err));
    } else {
      alert('Error: ' + (data.error || 'Revisá el archivo, hay filas con error.'));
    }
  } catch (err) {
    alert('No se pudo conectar con el servidor.');
  }
}

// ── INIT ─────────────────────────────────────────────────────
setFechaHoy();
setTipo('entrada');
cargarSelectProductos();
cargarSelectProveedores();
cargarOperarios();
cargarHistorial();