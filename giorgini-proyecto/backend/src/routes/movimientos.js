const express = require('express');
const router = express.Router();
const db = require('../db');
const { verificarToken } = require('../middleware/auth');

// GET /api/movimientos — con filtros opcionales
router.get('/', verificarToken, async (req, res) => {
  const { tipo, producto_id, categoria, desde, hasta } = req.query;

  let query = `
  SELECT m.*, p.nombre AS producto_nombre, p.unidad,
           pr.nombre AS proveedor_nombre,
           u.nombre  AS usuario_nombre,
           op.nombre AS operario_nombre,
           c.nombre  AS categoria_nombre
    FROM movimientos m
    LEFT JOIN productos  p  ON m.producto_id  = p.id
    LEFT JOIN categorias c  ON p.categoria_id = c.id
    LEFT JOIN proveedores pr ON m.proveedor_id = pr.id
    LEFT JOIN usuarios   u  ON m.usuario_id   = u.id
    LEFT JOIN usuarios   op ON m.operario_id  = op.id
    WHERE 1=1
  `;
  const params = [];

  if (tipo) { query += ' AND m.tipo = ?'; params.push(tipo); }
  if (producto_id) { query += ' AND m.producto_id = ?'; params.push(producto_id); }
  if (categoria) { query += ' AND c.nombre = ?'; params.push(categoria); }
  if (desde) { query += ' AND m.fecha_ingreso >= ?'; params.push(desde); }
  if (hasta) { query += ' AND m.fecha_ingreso <= ?'; params.push(hasta); }

  query += ' ORDER BY m.created_at DESC LIMIT 100';

  try {
    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener movimientos' });
  }
});

// POST /api/movimientos — registrar entrada o salida
router.post('/', verificarToken, async (req, res) => {
  const {
    producto_id, tipo, motivo, cantidad,
    proveedor_id, lote, fecha_ingreso,
    fecha_vencimiento, observaciones, operario_id
  } = req.body;

  if (!producto_id || !tipo || !cantidad) {
    return res.status(400).json({ error: 'producto_id, tipo y cantidad son requeridos' });
  }
  if (!['entrada', 'salida'].includes(tipo)) {
    return res.status(400).json({ error: 'tipo debe ser "entrada" o "salida"' });
  }

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    // 1. Insertar movimiento
    const [result] = await conn.query(
      `INSERT INTO movimientos
   (producto_id, tipo, motivo, cantidad, proveedor_id, lote, fecha_ingreso, fecha_vencimiento, observaciones, usuario_id, operario_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [producto_id, tipo, motivo, cantidad, proveedor_id, lote,
        fecha_ingreso || new Date(), fecha_vencimiento, observaciones, req.usuario.id, operario_id || null]
    );

    // 2. Actualizar stock
    const operacion = tipo === 'entrada' ? '+' : '-';
    await conn.query(
      `UPDATE productos SET stock_actual = stock_actual ${operacion} ? WHERE id = ?`,
      [cantidad, producto_id]
    );

    // 3. Manejo de lotes (FEFO: primero el que vence antes; si no tiene vencimiento, FIFO por fecha de ingreso)
    if (tipo === 'entrada') {
      // Cada entrada genera un nuevo lote con su cantidad restante en full
      await conn.query(
        `INSERT INTO lotes (producto_id, proveedor_id, lote, cantidad_inicial, cantidad_restante, fecha_ingreso, fecha_vencimiento, movimiento_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [producto_id, proveedor_id || null, lote || null, cantidad, cantidad,
          fecha_ingreso || new Date(), fecha_vencimiento || null, result.insertId]
      );
    } else {
      // Salida: descontar primero del lote que vence antes (FEFO).
      // Los lotes sin fecha de vencimiento (ej: packaging, insumos de limpieza)
      // quedan al final, ordenados por fecha de ingreso (FIFO) entre ellos.
      let restante = Number(cantidad);

      const [lotesDisponibles] = await conn.query(
        `SELECT id, cantidad_restante FROM lotes
     WHERE producto_id = ? AND cantidad_restante > 0
     ORDER BY fecha_vencimiento IS NULL, fecha_vencimiento ASC, fecha_ingreso ASC, id ASC
     FOR UPDATE`,
        [producto_id]
      );

      for (const l of lotesDisponibles) {
        if (restante <= 0) break;
        const descuento = Math.min(Number(l.cantidad_restante), restante);
        await conn.query(
          `UPDATE lotes SET cantidad_restante = cantidad_restante - ? WHERE id = ?`,
          [descuento, l.id]
        );
        restante -= descuento;
      }
      // Si restante > 0 acá, significa que se salió más de lo que había en lotes registrados
      // (puede pasar con stock cargado antes de tener el sistema de lotes). No se bloquea la salida.
    }

    await conn.commit();
    res.status(201).json({
      id: result.insertId,
      mensaje: `${tipo === 'entrada' ? 'Entrada' : 'Salida'} registrada correctamente`
    });

  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ error: 'Error al registrar movimiento' });
  } finally {
    conn.release();
  }
});

// GET /api/movimientos/producto/:id — historial de un producto específico
router.get('/producto/:id', verificarToken, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT m.*, p.nombre AS producto_nombre, p.unidad,
       pr.nombre AS proveedor_nombre,
       u.nombre  AS usuario_nombre,
       op.nombre AS operario_nombre,
       c.nombre  AS categoria_nombre
       FROM movimientos m
       LEFT JOIN productos  p  ON m.producto_id  = p.id
       LEFT JOIN categorias c  ON p.categoria_id = c.id
       LEFT JOIN proveedores pr ON m.proveedor_id = pr.id
       LEFT JOIN usuarios   u  ON m.usuario_id   = u.id
       LEFT JOIN usuarios   op ON m.operario_id  = op.id
       WHERE m.producto_id = ?
       ORDER BY m.created_at DESC`,
      [req.params.id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener historial' });
  }
});

// GET /api/movimientos/proveedores-por-producto/:id
router.get('/proveedores-por-producto/:id', verificarToken, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT pr.id, pr.nombre
       FROM producto_proveedor pp
       JOIN proveedores pr ON pp.proveedor_id = pr.id
       WHERE pp.producto_id = ?
       ORDER BY pr.nombre ASC`,
      [req.params.id]
    );
    if (rows.length > 0) return res.json(rows);

    // Si no tiene relación en producto_proveedor, usar el proveedor_id de la ficha del producto (si tiene)
    const [prod] = await db.query(
      `SELECT pr.id, pr.nombre
       FROM productos p
       JOIN proveedores pr ON p.proveedor_id = pr.id
       WHERE p.id = ?`,
      [req.params.id]
    );
    if (prod.length > 0) {
      // Aprovechamos y creamos la relación para que la próxima vez ya esté vinculado
      await db.query(
        `INSERT IGNORE INTO producto_proveedor (producto_id, proveedor_id) VALUES (?, ?)`,
        [req.params.id, prod[0].id]
      );
      return res.json(prod);
    }

    // Si tampoco tiene proveedor_id en la ficha, buscar los proveedores usados
    // en los lotes/entradas históricas de este producto
    const [porLotes] = await db.query(
      `SELECT DISTINCT pr.id, pr.nombre
       FROM lotes l
       JOIN proveedores pr ON l.proveedor_id = pr.id
       WHERE l.producto_id = ?
       ORDER BY pr.nombre ASC`,
      [req.params.id]
    );
    if (porLotes.length > 0) {
      // Vinculamos para que la próxima vez ya quede resuelto directo
      for (const pr of porLotes) {
        await db.query(
          `INSERT IGNORE INTO producto_proveedor (producto_id, proveedor_id) VALUES (?, ?)`,
          [req.params.id, pr.id]
        );
      }
      return res.json(porLotes);
    }

    // Si tampoco tiene nada de esto, ahí sí mostramos todos como último recurso
    const [todos] = await db.query('SELECT id, nombre FROM proveedores ORDER BY nombre ASC');
    return res.json(todos);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener proveedores' });
  }
});

// GET /api/movimientos/lotes-stock — lotes con cantidad_restante > 0, para todos los productos
router.get('/lotes-stock', verificarToken, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT l.id, l.producto_id, l.lote, l.cantidad_restante, l.fecha_vencimiento,
              pr.nombre AS proveedor_nombre
       FROM lotes l
       LEFT JOIN proveedores pr ON l.proveedor_id = pr.id
       WHERE l.cantidad_restante > 0
       ORDER BY l.producto_id, l.fecha_vencimiento ASC`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener stock por lotes' });
  }
});

// GET /api/movimientos/lotes-stock/:producto_id — lotes de un producto puntual
router.get('/lotes-stock/:producto_id', verificarToken, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT l.id, l.lote, l.cantidad_restante, l.fecha_vencimiento,
              pr.nombre AS proveedor_nombre
       FROM lotes l
       LEFT JOIN proveedores pr ON l.proveedor_id = pr.id
       WHERE l.producto_id = ? AND l.cantidad_restante > 0
       ORDER BY l.fecha_vencimiento ASC`,
      [req.params.producto_id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener lotes del producto' });
  }
});

// PATCH /api/movimientos/:id/lote — actualiza el código de lote en movimientos (compatibilidad vieja)
router.patch('/:id/lote', verificarToken, async (req, res) => {
  const { lote } = req.body;
  if (!lote) return res.status(400).json({ error: 'Lote requerido' });
  try {
    await db.query('UPDATE movimientos SET lote = ? WHERE id = ?', [lote, req.params.id]);
    // También actualiza el lote asociado en la tabla lotes, si existe
    await db.query('UPDATE lotes SET lote = ? WHERE movimiento_id = ?', [lote, req.params.id]);
    res.json({ mensaje: 'Lote actualizado correctamente' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al actualizar lote' });
  }
});

// PATCH /api/movimientos/lote-stock/:id — actualiza código, cantidad restante y/o vencimiento de un lote
router.patch('/lote-stock/:id', verificarToken, async (req, res) => {
  const { lote, cantidad_restante, fecha_vencimiento } = req.body;
  if (lote === undefined && cantidad_restante === undefined && fecha_vencimiento === undefined) {
    return res.status(400).json({ error: 'No se recibió ningún campo para actualizar' });
  }
  try {
    const campos = [];
    const valores = [];
    if (lote !== undefined) { campos.push('lote = ?'); valores.push(lote); }
    if (cantidad_restante !== undefined) { campos.push('cantidad_restante = ?'); valores.push(cantidad_restante); }
    if (fecha_vencimiento !== undefined) { campos.push('fecha_vencimiento = ?'); valores.push(fecha_vencimiento || null); }
    valores.push(req.params.id);

    await db.query(`UPDATE lotes SET ${campos.join(', ')} WHERE id = ?`, valores);

    // Si se cambió la cantidad, recalculamos el stock_actual del producto
    // en base a la suma real de todos sus lotes (para que no quede desincronizado)
    if (cantidad_restante !== undefined) {
      const [[loteRow]] = await db.query('SELECT producto_id FROM lotes WHERE id = ?', [req.params.id]);
      if (loteRow) {
        await db.query(
          `UPDATE productos SET stock_actual = (
             SELECT COALESCE(SUM(cantidad_restante), 0) FROM lotes WHERE producto_id = ?
           ) WHERE id = ?`,
          [loteRow.producto_id, loteRow.producto_id]
        );
      }
    }

    // Reflejar el código de lote también en movimientos, para mantener todo sincronizado
    if (lote !== undefined) {
      await db.query(
        `UPDATE movimientos m
         JOIN lotes l ON l.movimiento_id = m.id
         SET m.lote = ?
         WHERE l.id = ?`,
        [lote, req.params.id]
      );
    }

    res.json({ mensaje: 'Lote actualizado correctamente' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al actualizar lote' });
  }
});

// DELETE /api/movimientos/lote-stock/:id — elimina un lote SOLO si está vencido
router.delete('/lote-stock/:id', verificarToken, async (req, res) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    // La comparación se hace en MySQL para evitar problemas de zona horaria
    const [rows] = await conn.query(
      `SELECT id, producto_id, (fecha_vencimiento < CURDATE()) AS vencido
       FROM lotes WHERE id = ? FOR UPDATE`,
      [req.params.id]
    );

    if (rows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ error: 'Lote no encontrado' });
    }
    if (!rows[0].vencido) {
      await conn.rollback();
      return res.status(400).json({ error: 'Solo se pueden eliminar lotes vencidos' });
    }

    await conn.query('DELETE FROM lotes WHERE id = ?', [req.params.id]);

    // Recalcular stock_actual con los lotes que quedan
    await conn.query(
      `UPDATE productos SET stock_actual = (
         SELECT COALESCE(SUM(cantidad_restante), 0) FROM lotes WHERE producto_id = ?
       ) WHERE id = ?`,
      [rows[0].producto_id, rows[0].producto_id]
    );

    await conn.commit();
    res.json({ mensaje: 'Lote eliminado correctamente' });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ error: 'Error al eliminar el lote' });
  } finally {
    conn.release();
  }
});

// POST /api/movimientos/masivo — ajuste masivo de stock (la cantidad es el stock CONTADO)
// Con simular:true calcula las diferencias pero no guarda nada (para la vista previa)
router.post('/masivo', verificarToken, async (req, res) => {
  const { items, simular } = req.body;
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'No se recibieron filas para procesar' });
  }

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const resultado = [];
    const vistos = new Set();
    let hayErrores = false;

    for (const it of items) {
      const producto_id = Number(it.producto_id);
      const contado = Number(it.cantidad);

      if (!Number.isInteger(producto_id) || it.cantidad === '' || it.cantidad == null || isNaN(contado) || contado < 0) {
        resultado.push({ producto_id: it.producto_id, error: 'Id o cantidad inválidos' });
        hayErrores = true;
        continue;
      }
      if (vistos.has(producto_id)) {
        resultado.push({ producto_id, error: 'Id repetido en el archivo' });
        hayErrores = true;
        continue;
      }
      vistos.add(producto_id);

      const [[prod]] = await conn.query(
        'SELECT id, nombre, stock_actual FROM productos WHERE id = ? FOR UPDATE',
        [producto_id]
      );
      if (!prod) {
        resultado.push({ producto_id, error: 'El producto no existe' });
        hayErrores = true;
        continue;
      }

      const actual = Number(prod.stock_actual);
      const diff = Math.round((contado - actual) * 1000) / 1000;
      resultado.push({ producto_id, nombre: prod.nombre, stock_actual: actual, contado, diferencia: diff });
      if (diff === 0) continue;

      const tipo = diff > 0 ? 'entrada' : 'salida';
      const cantidad = Math.abs(diff);

      const [mov] = await conn.query(
        `INSERT INTO movimientos (producto_id, tipo, motivo, cantidad, fecha_ingreso, observaciones, usuario_id)
         VALUES (?, ?, 'ajuste de inventario', ?, NOW(), 'Actualización masiva', ?)`,
        [producto_id, tipo, cantidad, req.usuario.id]
      );

      await conn.query('UPDATE productos SET stock_actual = ? WHERE id = ?', [contado, producto_id]);

      if (tipo === 'entrada') {
        await conn.query(
          `INSERT INTO lotes (producto_id, lote, cantidad_inicial, cantidad_restante, fecha_ingreso, movimiento_id)
           VALUES (?, CONCAT('AJUSTE-', DATE_FORMAT(NOW(), '%Y%m%d')), ?, ?, NOW(), ?)`,
          [producto_id, cantidad, cantidad, mov.insertId]
        );
      } else {
        // Descontar de los lotes: primero el que vence antes (igual que una salida normal)
        let restante = cantidad;
        const [lotes] = await conn.query(
          `SELECT id, cantidad_restante FROM lotes
           WHERE producto_id = ? AND cantidad_restante > 0
           ORDER BY fecha_vencimiento IS NULL, fecha_vencimiento ASC, fecha_ingreso ASC, id ASC
           FOR UPDATE`,
          [producto_id]
        );
        for (const l of lotes) {
          if (restante <= 0) break;
          const descuento = Math.min(Number(l.cantidad_restante), restante);
          await conn.query('UPDATE lotes SET cantidad_restante = cantidad_restante - ? WHERE id = ?', [descuento, l.id]);
          restante -= descuento;
        }
      }
    }

    if (hayErrores || simular) {
      await conn.rollback();
      return res.status(hayErrores && !simular ? 400 : 200).json({ ok: !hayErrores, simulacion: !!simular, resultado });
    }

    await conn.commit();
    res.json({ ok: true, resultado });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ error: 'Error en la actualización masiva' });
  } finally {
    conn.release();
  }
});

module.exports = router;