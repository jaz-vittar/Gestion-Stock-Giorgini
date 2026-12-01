const express = require('express');
const cors    = require('cors');
require('dotenv').config();

const app = express();

// ── MIDDLEWARES ──────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.static('../')); // sirve el front desde la raíz del proyecto

// ── RUTAS ────────────────────────────────────────────────────
app.use('/api/auth',        require('./routes/auth'));
app.use('/api/productos',   require('./routes/productos'));
app.use('/api/movimientos', require('./routes/movimientos'));
app.use('/api',             require('./routes/varios'));

// ── RUTA BASE ────────────────────────────────────────────────
app.get('/api', (req, res) => {
  res.json({ mensaje: '✅ API Giorgini funcionando', version: '1.0' });
});

// ── INICIO DEL SERVIDOR ──────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});
