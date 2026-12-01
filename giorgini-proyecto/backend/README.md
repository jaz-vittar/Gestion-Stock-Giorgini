# Giorgini Backend — API REST

## Requisitos
- Node.js v18+
- MySQL 8+

## Instalación

```bash
# 1. Instalar dependencias
npm install

# 2. Configurar variables de entorno
# Editar el archivo .env con tus datos de MySQL:
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=tu_password
DB_NAME=giorgini_db

# 3. Importar la base de datos en MySQL
mysql -u root -p < ../database/giorgini_db.sql

# 4. Iniciar el servidor
npm start
# o para desarrollo con auto-reload:
npm run dev
```

## Endpoints principales

| Método | Ruta                          | Descripción                  | Rol       |
|--------|-------------------------------|------------------------------|-----------|
| POST   | /api/auth/login               | Login y obtención de token   | Todos     |
| GET    | /api/productos                | Listar productos con stock   | Todos     |
| POST   | /api/productos                | Crear producto               | Admin     |
| PUT    | /api/productos/:id            | Editar producto              | Admin     |
| PATCH  | /api/productos/:id/stock-minimo | Actualizar stock mínimo    | Admin     |
| GET    | /api/movimientos              | Listar movimientos (filtros) | Todos     |
| POST   | /api/movimientos              | Registrar entrada o salida   | Todos     |
| GET    | /api/proveedores              | Listar proveedores           | Todos     |
| POST   | /api/proveedores              | Crear proveedor              | Admin     |
| GET    | /api/categorias               | Listar categorías            | Todos     |
| GET    | /api/alertas                  | Productos con stock bajo     | Todos     |
| GET    | /api/usuarios                 | Listar usuarios              | Admin     |

## Cómo funciona el login en el front

```javascript
// En Login.js — reemplazar el array hardcodeado por esto:
async function login(usuario, password) {
  const res = await fetch('http://localhost:3000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ usuario, password })
  });
  const data = await res.json();
  if (res.ok) {
    localStorage.setItem('token', data.token);
    localStorage.setItem('usuario', JSON.stringify(data.usuario));
    if (data.usuario.rol === 'administrador') {
      window.location.href = 'Administrador/Inicio.html';
    } else {
      window.location.href = 'Operario/Movimientos_Operario.html';
    }
  } else {
    alert(data.error);
  }
}
```

## Cómo hacer fetch con token desde el front

```javascript
// Función helper para llamar a la API con el token
async function apiFetch(url, options = {}) {
  const token = localStorage.getItem('token');
  return fetch('http://localhost:3000' + url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      ...options.headers
    }
  });
}

// Ejemplo: cargar productos
const res = await apiFetch('/api/productos');
const productos = await res.json();

// Ejemplo: registrar movimiento
const res = await apiFetch('/api/movimientos', {
  method: 'POST',
  body: JSON.stringify({
    producto_id: 1,
    tipo: 'salida',
    motivo: 'Producción',
    cantidad: 5,
    observaciones: 'Elaboración de medialunas'
  })
});
```
