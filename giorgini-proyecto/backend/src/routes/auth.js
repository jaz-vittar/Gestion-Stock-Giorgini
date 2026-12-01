const express = require('express');
const router  = express.Router();
const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const db      = require('../db');

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { usuario, password } = req.body;

  if (!usuario || !password) {
    return res.status(400).json({ error: 'Usuario y contraseña requeridos' });
  }

  try {
    const [rows] = await db.query(
      'SELECT * FROM usuarios WHERE usuario = ? AND activo = 1',
      [usuario]
    );

    if (rows.length === 0) {
      return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
    }

    const user = rows[0];

    // Verificar contraseña (MD5 por ahora, migrar a bcrypt en producción)
    const passwordMD5 = require('crypto').createHash('md5').update(password).digest('hex');
    if (user.password !== passwordMD5) {
      return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
    }

    // Generar token
    const token = jwt.sign(
      { id: user.id, nombre: user.nombre, usuario: user.usuario, rol: user.rol, turno: user.turno },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    res.json({
      token,
      usuario: { id: user.id, nombre: user.nombre, rol: user.rol, turno: user.turno }
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error del servidor' });
  }
});
// GET /api/auth/operarios
router.get('/operarios', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT id, nombre FROM usuarios WHERE rol = "operario" AND activo = 1'
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener operarios' });
  }
});
module.exports = router;
