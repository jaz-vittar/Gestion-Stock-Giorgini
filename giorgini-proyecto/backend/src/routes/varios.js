const express = require('express');
const router  = express.Router();
const db      = require('../db');
const { verificarToken, soloAdmin } = require('../middleware/auth');

// ── PROVEEDORES ──────────────────────────────────────────────

// GET /api/proveedores
router.get('/proveedores', verificarToken, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM proveedores WHERE activo = 1 ORDER BY nombre');
    res.json(rows);

  } catch (err) {
    res.status(500).json({ error: 'Error al obtener proveedores' });
  }
});

// POST /api/proveedores — solo admin
router.post('/proveedores', verificarToken, soloAdmin, async (req, res) => {
  const { nombre, rubro, telefono, email, dias_entrega, horario, notas } = req.body;
  if (!nombre) return res.status(400).json({ error: 'Nombre requerido' });
  try {
    const [result] = await db.query(
      'INSERT INTO proveedores (nombre, rubro, telefono, email, dias_entrega, horario, notas) VALUES (?,?,?,?,?,?,?)',
      [nombre, rubro, telefono, email, dias_entrega, horario, notas]
    );
    res.status(201).json({ id: result.insertId, mensaje: 'Proveedor creado' });
  } catch (err) {
    res.status(500).json({ error: 'Error al crear proveedor' });
  }
});

// PUT /api/proveedores/:id — solo admin
router.put('/proveedores/:id', verificarToken, soloAdmin, async (req, res) => {
  const { nombre, rubro, telefono, email, dias_entrega, horario, notas } = req.body;
  try {
    await db.query(
      'UPDATE proveedores SET nombre=?,rubro=?,telefono=?,email=?,dias_entrega=?,horario=?,notas=? WHERE id=?',
      [nombre, rubro, telefono, email, dias_entrega, horario, notas, req.params.id]
    );
    res.json({ mensaje: 'Proveedor actualizado' });
  } catch (err) {
    res.status(500).json({ error: 'Error al actualizar proveedor' });
  }
});

// ── PRODUCTOS QUE PROVEE CADA PROVEEDOR (producto_proveedor) ──

// GET /api/proveedores/:id/productos — ids de productos asignados a este proveedor
router.get('/proveedores/:id/productos', verificarToken, async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT producto_id FROM producto_proveedor WHERE proveedor_id = ?',
      [req.params.id]
    );
    res.json(rows.map(r => r.producto_id));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener productos del proveedor' });
  }
});

// PUT /api/proveedores/:id/productos — reemplaza la lista de productos asignados
// body: { producto_ids: [1, 2, 3] }
router.put('/proveedores/:id/productos', verificarToken, soloAdmin, async (req, res) => {
  const { producto_ids } = req.body;
  if (!Array.isArray(producto_ids)) {
    return res.status(400).json({ error: 'producto_ids debe ser un array' });
  }

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    await conn.query('DELETE FROM producto_proveedor WHERE proveedor_id = ?', [req.params.id]);

    if (producto_ids.length > 0) {
      const values = producto_ids.map(pid => [req.params.id, pid]);
      await conn.query(
        'INSERT INTO producto_proveedor (proveedor_id, producto_id) VALUES ?',
        [values]
      );
    }

    await conn.commit();
    res.json({ mensaje: 'Productos asignados actualizados correctamente' });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ error: 'Error al asignar productos al proveedor' });
  } finally {
    conn.release();
  }
});

// ── CATEGORÍAS ───────────────────────────────────────────────

// GET /api/categorias
router.get('/categorias', verificarToken, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM categorias ORDER BY nombre');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener categorías' });
  }
});

// POST /api/categorias — solo admin
router.post('/categorias', verificarToken, soloAdmin, async (req, res) => {
  const { nombre, descripcion } = req.body;
  if (!nombre) return res.status(400).json({ error: 'Nombre requerido' });
  try {
    const [result] = await db.query(
      'INSERT INTO categorias (nombre, descripcion) VALUES (?,?)',
      [nombre, descripcion]
    );
    res.status(201).json({ id: result.insertId, mensaje: 'Categoría creada' });
  } catch (err) {
    res.status(500).json({ error: 'Error al crear categoría' });
  }
});

// PUT /api/categorias/:id — solo admin
router.put('/categorias/:id', verificarToken, soloAdmin, async (req, res) => {
  const { nombre, descripcion } = req.body;
  try {
    await db.query(
      'UPDATE categorias SET nombre=?, descripcion=? WHERE id=?',
      [nombre, descripcion, req.params.id]
    );
    res.json({ mensaje: 'Categoría actualizada' });
  } catch (err) {
    res.status(500).json({ error: 'Error al actualizar categoría' });
  }
});

// ── ALERTAS ──────────────────────────────────────────────────

// GET /api/alertas — productos con stock bajo o crítico
router.get('/alertas', verificarToken, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT p.id, p.nombre, p.stock_actual, p.stock_minimo, p.unidad,
             c.nombre AS categoria,
             CASE
               WHEN p.stock_actual <= p.stock_minimo * 0.5 THEN 'critico'
               WHEN p.stock_actual <= p.stock_minimo        THEN 'bajo'
             END AS estado
      FROM productos p
      LEFT JOIN categorias c ON p.categoria_id = c.id
      WHERE p.activo = 1
        AND p.stock_actual <= p.stock_minimo
      ORDER BY p.stock_actual / p.stock_minimo ASC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener alertas' });
  }
});

// ── USUARIOS ─────────────────────────────────────────────────

// GET /api/usuarios — solo admin
router.get('/usuarios', verificarToken, soloAdmin, async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT id, nombre, usuario, rol, turno, activo FROM usuarios ORDER BY rol, nombre'
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener usuarios' });
  }
});

router.delete('/proveedores/:id', verificarToken, soloAdmin, async (req, res) => {
  try {
    await db.query('DELETE FROM proveedores WHERE id=?', [req.params.id]);
    res.json({ mensaje: 'Proveedor eliminado' });
  } catch (err) {
    res.status(500).json({ error: 'Error al eliminar proveedor' });
  }
});

module.exports = router;
