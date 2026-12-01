const token = localStorage.getItem('token');
if (!token) window.location.href = '../index.html';

const emojis = {
  'Almacén / lácteos / fiambres':       '🛒',
  'Pastelería / azúcares / cremas':     '🍫',
  'Harinas especiales / conservas':     '🌾',
  'Harinas / sal / grasa':              '🌾',
  'Levadura':                           '🧪',
  'Chocolates especiales':              '🍫',
  'Especias / semillas / aceites':      '🌿',
  'Frutos secos':                       '🌰',
  'Semillas / pasas / fécula':          '🌱',
  'Insumos / packaging':                '📦',
  'Limpieza':                           '🧹',
  'Verduras y frutas':                  '🥦',
  'Frutos congelados':                  '🍓',
  'Repostería':                         '🎂',
  'Agua':                               '💧',
  'Huevos':                             '🥚',
  'Hielo':                              '🧊',
  'Rollo fiscal':                       '🧾',
};

const colores = ['#FFF3E0','#E3F2FD','#E8F5E9','#F3E5F5','#FCE4EC','#FFF8E1','#E0F2F1','#FBE9E7'];

let todosLosProveedores = [];
let todosLosProductosProv = [];

// ── CARGAR PROVEEDORES ───────────────────────────────────────
async function cargarProveedores() {
  try {
    const res = await fetch('http://localhost:3000/api/proveedores', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    todosLosProveedores = await res.json();
    renderProveedores(todosLosProveedores);
  } catch (err) {
    console.error('Error al cargar proveedores:', err);
    document.getElementById('prov-grid').innerHTML =
      '<div style="grid-column:1/-1;text-align:center;color:red;padding:20px;">Error al cargar proveedores</div>';
  }
}

function renderProveedores(lista) {
  const grid = document.getElementById('prov-grid');
  if (!grid) return;

  if (lista.length === 0) {
    grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;color:var(--text-muted);padding:20px;">No hay proveedores</div>';
    return;
  }

  grid.innerHTML = lista.map((p, i) => {
    const emoji = emojis[p.rubro] || '🏪';
    const bg    = colores[i % colores.length];
    return `
      <div class="card" style="margin:0;">
        <div style="display:flex; align-items:center; gap:12px; margin-bottom:12px;">
          <div style="width:44px;height:44px;border-radius:50%;background:${bg};display:flex;align-items:center;justify-content:center;font-size:20px;flex-shrink:0;">${emoji}</div>
          <div>
            <div style="font-weight:700; color:var(--text);">${p.nombre}</div>
            <div style="font-size:12px;color:var(--text-muted);">${p.rubro || '—'}</div>
          </div>
        </div>
        <div style="font-size:12px; color:var(--text-secondary); display:flex; flex-direction:column; gap:5px;">
          ${p.telefono    ? `<div>📞 ${p.telefono}</div>`          : ''}
          ${p.email       ? `<div>📧 ${p.email}</div>`             : ''}
          ${p.dias_entrega? `<div>📅 Entrega: ${p.dias_entrega}</div>` : ''}
          ${p.horario     ? `<div>🕐 ${p.horario}</div>`           : ''}
          ${p.notas       ? `<div style="margin-top:4px;color:var(--brown);font-size:11px;">💬 ${p.notas}</div>` : ''}
        </div>
        <div style="display:flex; gap:8px; margin-top:14px;">
          <button class="btn btn-ghost btn-sm" style="flex:1;" onclick="editarProveedor(${p.id})">✏️ Editar</button>
        </div>
      </div>
    `;
  }).join('');
}

// ── FILTRAR ──────────────────────────────────────────────────
function filtrarProveedores(texto) {
  const filtrado = todosLosProveedores.filter(p =>
    p.nombre.toLowerCase().includes(texto.toLowerCase()) ||
    (p.rubro || '').toLowerCase().includes(texto.toLowerCase())
  );
  renderProveedores(filtrado);
}

// ── PRODUCTOS QUE PROVEE (checkboxes en el modal) ─────────────
async function cargarProductosParaAsignar() {
  try {
    const res = await fetch('http://localhost:3000/api/productos', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    todosLosProductosProv = await res.json();
    renderListaProductosProveedor(todosLosProductosProv);
  } catch (err) {
    console.error('Error al cargar productos para asignar:', err);
    const cont = document.getElementById('lista-productos-proveedor');
    if (cont) cont.innerHTML = '<div style="color:red;">Error al cargar productos</div>';
  }
}

function renderListaProductosProveedor(lista, seleccionados) {
  const cont = document.getElementById('lista-productos-proveedor');
  if (!cont) return;

  // Si no me pasan seleccionados, conservo los que ya estén tildados (por si se está filtrando)
  const idsSeleccionadosActuales = seleccionados || obtenerProductosSeleccionados();

  if (lista.length === 0) {
    cont.innerHTML = '<div style="color:var(--text-muted);">Sin productos</div>';
    return;
  }

  cont.innerHTML = lista.map(p => `
    <label style="display:flex; align-items:center; gap:7px; cursor:pointer;">
      <input type="checkbox" class="check-producto-proveedor" value="${p.id}"
        ${idsSeleccionadosActuales.includes(p.id) ? 'checked' : ''}/>
      <span>${p.nombre}</span>
      <span style="color:var(--text-muted); font-size:11px;">${p.categoria_nombre || ''}</span>
    </label>
  `).join('');
}

function filtrarProductosProveedor(texto) {
  const t = texto.toLowerCase();
  const filtrados = todosLosProductosProv.filter(p => p.nombre.toLowerCase().includes(t));
  renderListaProductosProveedor(filtrados);
}

function obtenerProductosSeleccionados() {
  return Array.from(document.querySelectorAll('.check-producto-proveedor:checked'))
    .map(cb => parseInt(cb.value));
}

async function guardarAsignacionProductos(proveedorId) {
  const producto_ids = obtenerProductosSeleccionados();
  try {
    await fetch(`http://localhost:3000/api/proveedores/${proveedorId}/productos`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ producto_ids })
    });
  } catch (err) {
    console.error('Error al guardar productos asignados:', err);
  }
}

// ── MODAL ────────────────────────────────────────────────────
function abrirModal() {
  ['p-nombre','p-rubro','p-tel','p-email','p-dias','p-horario','p-notas'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  document.getElementById('buscador-productos-prov').value = '';
  document.getElementById('modal-prov').style.display = 'flex';
  document.getElementById('btn-eliminar-prov').style.display = 'none';

  const btnGuardar = document.querySelector('#modal-prov .btn-primary');
  btnGuardar.textContent = 'Guardar';
  btnGuardar.onclick = guardarProveedor;

  renderListaProductosProveedor(todosLosProductosProv, []); // sin nada tildado
}

function cerrarModal() {
  document.getElementById('modal-prov').style.display = 'none';
}

// ── GUARDAR ──────────────────────────────────────────────────
async function guardarProveedor() {
  const nombre = document.getElementById('p-nombre').value.trim();
  if (!nombre) { alert('Ingresá un nombre para el proveedor.'); return; }

  const body = {
    nombre,
    rubro:       document.getElementById('p-rubro').value,
    telefono:    document.getElementById('p-tel').value,
    email:       document.getElementById('p-email').value,
    dias_entrega:document.getElementById('p-dias').value,
    horario:     document.getElementById('p-horario').value,
    notas:       document.getElementById('p-notas').value,
  };

  try {
    const res = await fetch('http://localhost:3000/api/proveedores', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(body)
    });

    const data = await res.json();

    if (res.ok) {
      await guardarAsignacionProductos(data.id);
      cerrarModal();
      alert('✓ Proveedor guardado correctamente');
      cargarProveedores();
    } else {
      alert('Error: ' + data.error);
    }
  } catch (err) {
    alert('No se pudo conectar con el servidor.');
  }
}

// ── EDITAR ───────────────────────────────────────────────────
async function editarProveedor(id) {
  const p = todosLosProveedores.find(x => x.id === id);
  if (!p) return;

  document.getElementById('p-nombre').value  = p.nombre || '';
  document.getElementById('p-rubro').value   = p.rubro || '';
  document.getElementById('p-tel').value     = p.telefono || '';
  document.getElementById('p-email').value   = p.email || '';
  document.getElementById('p-dias').value    = p.dias_entrega || '';
  document.getElementById('p-horario').value = p.horario || '';
  document.getElementById('p-notas').value   = p.notas || '';
  document.getElementById('buscador-productos-prov').value = '';

  // Cambiar el botón Guardar para que actualice en vez de crear
  const btnGuardar = document.querySelector('#modal-prov .btn-primary');
  btnGuardar.textContent = 'Actualizar';
  btnGuardar.onclick = () => actualizarProveedor(id);
  const btnEliminar = document.getElementById('btn-eliminar-prov');
  btnEliminar.style.display = 'inline-flex';
  btnEliminar.onclick = () => eliminarProveedor(id);

  document.getElementById('modal-prov').style.display = 'flex';

  // Traer qué productos tiene asignados este proveedor y tildarlos
  try {
    const res = await fetch(`http://localhost:3000/api/proveedores/${id}/productos`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const idsAsignados = await res.json();
    renderListaProductosProveedor(todosLosProductosProv, idsAsignados);
  } catch (err) {
    console.error('Error al cargar productos asignados:', err);
    renderListaProductosProveedor(todosLosProductosProv, []);
  }
}

async function actualizarProveedor(id) {
  const body = {
    nombre:       document.getElementById('p-nombre').value.trim(),
    rubro:        document.getElementById('p-rubro').value,
    telefono:     document.getElementById('p-tel').value,
    email:        document.getElementById('p-email').value,
    dias_entrega: document.getElementById('p-dias').value,
    horario:      document.getElementById('p-horario').value,
    notas:        document.getElementById('p-notas').value,
  };

  if (!body.nombre) { alert('Ingresá un nombre.'); return; }

  try {
    const res = await fetch(`http://localhost:3000/api/proveedores/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(body)
    });

    if (res.ok) {
      await guardarAsignacionProductos(id);
      cerrarModal();
      alert('✓ Proveedor actualizado correctamente');
      cargarProveedores();
      // Restaurar botón para crear nuevo
      const btnGuardar = document.querySelector('#modal-prov .btn-primary');
      btnGuardar.textContent = 'Guardar';
      btnGuardar.onclick = guardarProveedor;
    } else {
      const data = await res.json();
      alert('Error: ' + data.error);
    }
  } catch (err) {
    alert('No se pudo conectar con el servidor.');
  }
}


// ── INIT ─────────────────────────────────────────────────────
cargarProveedores();
cargarProductosParaAsignar();

async function eliminarProveedor(id) {
  if (!confirm('¿Estás seguro que querés eliminar este proveedor?')) return;
  try {
    const res = await fetch(`http://localhost:3000/api/proveedores/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (res.ok) {
      cerrarModal();
      alert('✓ Proveedor eliminado correctamente');
      cargarProveedores();
    } else {
      const data = await res.json();
      alert('Error: ' + data.error);
    }
  } catch (err) {
    alert('No se pudo conectar con el servidor.');
  }
}