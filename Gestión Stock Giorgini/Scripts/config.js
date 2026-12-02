// ── CONFIGURACIÓN DEL BACKEND ────────────────────────────────
// Cuando el sistema se abre en tu compu (localhost) usa el backend local.
// En cualquier otro lugar (Netlify, hosting del encargado) usa API_PRODUCCION.
// Para cambiar de servidor, modificá solo API_PRODUCCION.

const API_PRODUCCION = 'https://CAMBIAR-POR-URL-DE-RAILWAY.up.railway.app';

const esLocal = ['localhost', '127.0.0.1', ''].includes(window.location.hostname);
const API_URL = esLocal ? 'http://localhost:3000' : API_PRODUCCION;
