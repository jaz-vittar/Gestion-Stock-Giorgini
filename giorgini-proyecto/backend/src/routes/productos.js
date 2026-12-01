const express = require('express');
const router  = express.Router();
const db      = require('../db');
const { verificarToken, soloAdmin } = require('../middleware/auth');

// GET /api/productos — todos (autenticados)
router.get('/', verificarToken, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT p.*, c.nombre AS categoria_nombre, pr.nombre AS proveedor_nombre,
        (SELECT m.lote FROM movimientos m WHERE m.producto_id = p.id AND m.tipo = 'entrada' ORDER BY m.created_at DESC LIMIT 1) AS ultimo_lote
      FROM productos p
      LEFT JOIN categorias c ON p.categoria_id = c.id
      LEFT JOIN proveedores pr ON p.proveedor_id = pr.id
      WHERE p.activo = 1
    `);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener productos' });
  }
});

// GET /api/productos/lotes/todos
router.get('/lotes/todos', verificarToken, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT m.id, m.producto_id, m.lote, m.fecha_vencimiento, m.cantidad, pr.nombre AS proveedor_nombre
       FROM movimientos m
       LEFT JOIN proveedores pr ON m.proveedor_id = pr.id
       WHERE m.tipo = 'entrada' AND m.lote IS NOT NULL AND m.lote != ''
       ORDER BY m.created_at DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener lotes' });
  }
});

// GET /api/productos/:id/lotes
router.get('/:id/lotes', verificarToken, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT m.id, m.lote, m.fecha_vencimiento, m.cantidad, m.created_at, pr.nombre AS proveedor_nombre
       FROM movimientos m
       LEFT JOIN proveedores pr ON m.proveedor_id = pr.id
       WHERE m.producto_id = ? AND m.tipo = 'entrada' AND m.lote IS NOT NULL AND m.lote != ''
       ORDER BY m.created_at DESC`,
      [req.params.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener lotes' });
  }
});

// GET /api/productos/:id
router.get('/:id', verificarToken, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT p.*, c.nombre AS categoria_nombre, pr.nombre AS proveedor_nombre
       FROM productos p
       LEFT JOIN categorias c   ON p.categoria_id = c.id
       LEFT JOIN proveedores pr ON p.proveedor_id = pr.id
       WHERE p.id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Producto no encontrado' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener producto' });
  }
});

// POST /api/productos
router.post('/', verificarToken, soloAdmin, async (req, res) => {
  const { nombre, categoria_id, proveedor_id, unidad, presentacion, stock_actual, stock_minimo, notas, fecha_vencimiento } = req.body;
  if (!nombre || !categoria_id || !unidad) {
    return res.status(400).json({ error: 'Nombre, categoría y unidad son requeridos' });
  }
  try {
    const [result] = await db.query(
      `INSERT INTO productos (nombre, categoria_id, proveedor_id, unidad, presentacion, stock_actual, stock_minimo, notas, fecha_vencimiento)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [nombre, categoria_id, proveedor_id, unidad, presentacion, stock_actual || 0, stock_minimo || 0, notas, fecha_vencimiento || null]
    );

    // Vincular producto-proveedor para que aparezca en el filtro de Movimientos
    if (proveedor_id) {
      await db.query(
        `INSERT IGNORE INTO producto_proveedor (producto_id, proveedor_id) VALUES (?, ?)`,
        [result.insertId, proveedor_id]
      );
    }

    res.status(201).json({ id: result.insertId, mensaje: 'Producto creado correctamente' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al crear producto' });
  }
});

// PUT /api/productos/:id
router.put('/:id', verificarToken, soloAdmin, async (req, res) => {
  const { nombre, categoria_id, proveedor_id, unidad, presentacion, stock_actual, stock_minimo, fecha_vencimiento, notas } = req.body;
  try {
    await db.query(
      `UPDATE productos SET nombre=?, categoria_id=?, proveedor_id=?, unidad=?, presentacion=?, stock_actual=?, stock_minimo=?, fecha_vencimiento=?, notas=? WHERE id=?`,
      [nombre, categoria_id, proveedor_id || null, unidad, presentacion || null, stock_actual, stock_minimo, fecha_vencimiento, notas || null, req.params.id]
    );

    // Vincular producto-proveedor para que aparezca en el filtro de Movimientos
    if (proveedor_id) {
      await db.query(
        `INSERT IGNORE INTO producto_proveedor (producto_id, proveedor_id) VALUES (?, ?)`,
        [req.params.id, proveedor_id]
      );
    }

    res.json({ mensaje: 'Producto actualizado correctamente' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al actualizar producto' });
  }
});

// PATCH /api/productos/:id/stock-minimo
router.patch('/:id/stock-minimo', verificarToken, soloAdmin, async (req, res) => {
  const { stock_minimo } = req.body;
  if (stock_minimo === undefined) return res.status(400).json({ error: 'stock_minimo requerido' });
  try {
    await db.query('UPDATE productos SET stock_minimo=? WHERE id=?', [stock_minimo, req.params.id]);
    res.json({ mensaje: 'Stock mínimo actualizado' });
  } catch (err) {
    res.status(500).json({ error: 'Error al actualizar stock mínimo' });
  }
});

// DELETE /api/productos/:id — ahora es un borrado lógico (queda inactivo, no se pierde el historial)
router.delete('/:id', verificarToken, soloAdmin, async (req, res) => {
  try {
    await db.query('UPDATE productos SET activo = 0 WHERE id = ?', [req.params.id]);
    res.json({ mensaje: 'Producto marcado como inactivo' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al desactivar producto' });
  }
});

// GET /api/productos/inactivos/todos — lista de productos inactivos (para poder reactivarlos)
router.get('/inactivos/todos', verificarToken, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT p.*, c.nombre AS categoria_nombre, pr.nombre AS proveedor_nombre
      FROM productos p
      LEFT JOIN categorias c ON p.categoria_id = c.id
      LEFT JOIN proveedores pr ON p.proveedor_id = pr.id
      WHERE p.activo = 0
      ORDER BY p.nombre ASC
    `);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener productos inactivos' });
  }
});

// PATCH /api/productos/:id/activar — reactiva un producto marcado como inactivo
router.patch('/:id/activar', verificarToken, soloAdmin, async (req, res) => {
  try {
    await db.query('UPDATE productos SET activo = 1 WHERE id = ?', [req.params.id]);
    res.json({ mensaje: 'Producto reactivado correctamente' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al reactivar producto' });
  }
});

module.exports = router;