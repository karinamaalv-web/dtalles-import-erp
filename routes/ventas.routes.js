const express = require('express');
const pool = require('../config/db');
const requireAuth = require('../middleware/auth');
const { registrarBitacora } = require('../config/auditoria');

const router = express.Router();
router.use(requireAuth);

// GET /api/ventas (historial, con filtros avanzados)
router.get('/', async (req, res) => {
    try {
        const { search, fecha_inicio, fecha_fin, limite = 250 } = req.query;
        let sql = `
            SELECT v.*, u.nombre_completo AS vendedor
            FROM ventas v
            JOIN usuarios u ON u.id = v.usuario_id
            WHERE 1=1
        `;
        const params = [];

        if (search) {
            sql += ' AND (v.cliente LIKE ? OR v.metodo_pago LIKE ? OR CAST(v.id AS CHAR) LIKE ?)';
            params.push(`%${search}%`, `%${search}%`, `%${search}%`);
        }
        if (fecha_inicio) {
            sql += ' AND DATE(v.fecha) >= ?';
            params.push(fecha_inicio);
        }
        if (fecha_fin) {
            sql += ' AND DATE(v.fecha) <= ?';
            params.push(fecha_fin);
        }

        sql += ' ORDER BY v.fecha DESC LIMIT ?';
        params.push(Number(limite));

        const [ventas] = await pool.query(sql, params);

        if (ventas.length === 0) return res.json([]);

        const ids = ventas.map(v => v.id);
        const [detalles] = await pool.query(
            `SELECT dv.venta_id, dv.cantidad, dv.precio_unitario, dv.subtotal, p.nombre, p.codigo, p.codigo_barra
             FROM detalle_venta dv
             JOIN productos p ON p.id = dv.producto_id
             WHERE dv.venta_id IN (?)`,
            [ids]
        );

        const detallesPorVenta = {};
        detalles.forEach(d => {
            if (!detallesPorVenta[d.venta_id]) detallesPorVenta[d.venta_id] = [];
            detallesPorVenta[d.venta_id].push(d);
        });

        const resultado = ventas.map(v => ({ ...v, items: detallesPorVenta[v.id] || [] }));
        res.json(resultado);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error al obtener el historial de ventas.' });
    }
});

// GET /api/ventas/reportes/rentabilidad (Reporte de Ganancias & Margen Contable por SKU)
router.get('/reportes/rentabilidad', async (req, res) => {
    try {
        const { fecha_inicio, fecha_fin, categoria_id, q } = req.query;
        let whereVentas = '';
        const params = [];

        if (fecha_inicio) {
            whereVentas += ' AND DATE(v.fecha) >= ?';
            params.push(fecha_inicio);
        }
        if (fecha_fin) {
            whereVentas += ' AND DATE(v.fecha) <= ?';
            params.push(fecha_fin);
        }

        let sql = `
            SELECT 
                p.id AS producto_id,
                p.codigo,
                p.codigo_barra,
                p.nombre,
                COALESCE(c.nombre, 'Sin Categoría') AS categoria,
                p.costo AS costo_unitario,
                p.precio AS precio_venta,
                COALESCE(p.stock, 0) AS stock_actual,
                COALESCE(SUM(dv.cantidad), 0) AS unidades_vendidas,
                COALESCE(SUM(dv.subtotal), 0) AS ingreso_total,
                COALESCE(SUM(dv.cantidad * p.costo), 0) AS costo_total_ventas,
                COALESCE(SUM(dv.subtotal) - SUM(dv.cantidad * p.costo), 0) AS ganancia_neta,
                CASE 
                    WHEN COALESCE(SUM(dv.subtotal), 0) > 0 
                    THEN ROUND(((SUM(dv.subtotal) - SUM(dv.cantidad * p.costo)) / SUM(dv.subtotal)) * 100, 2)
                    ELSE 0 
                END AS margen_porcentaje
            FROM productos p
            LEFT JOIN categorias c ON c.id = p.categoria_id
            LEFT JOIN (
                SELECT dv_sub.producto_id, dv_sub.cantidad, dv_sub.subtotal
                FROM detalle_venta dv_sub
                JOIN ventas v ON v.id = dv_sub.venta_id
                WHERE 1=1 ${whereVentas}
            ) dv ON dv.producto_id = p.id
            WHERE p.estado = 1
        `;

        if (categoria_id) {
            sql += ' AND p.categoria_id = ?';
            params.push(categoria_id);
        }

        if (q) {
            sql += ' AND (p.nombre LIKE ? OR p.codigo LIKE ? OR p.codigo_barra LIKE ?)';
            params.push(`%${q}%`, `%${q}%`, `%${q}%`);
        }

        sql += `
            GROUP BY p.id, p.codigo, p.codigo_barra, p.nombre, c.nombre, p.costo, p.precio, p.stock
            ORDER BY ingreso_total DESC, unidades_vendidas DESC, ganancia_neta DESC
        `;

        const [rows] = await pool.query(sql, params);
        res.json(rows);
    } catch (err) {
        console.error('Error al generar reporte de rentabilidad:', err);
        res.status(500).json({ error: 'Error al calcular reporte de rentabilidad.' });
    }
});

// POST /api/ventas (registrar nueva salida / venta)
router.post('/', async (req, res) => {
    const { cliente, metodo_pago, items } = req.body;

    if (!items || items.length === 0) {
        return res.status(400).json({ error: 'Agrega al menos un producto a la orden de salida.' });
    }

    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        let total = 0;
        const detalles = [];

        for (const item of items) {
            const [rows] = await conn.query(
                'SELECT * FROM productos WHERE id = ? FOR UPDATE',
                [item.producto_id]
            );
            const prod = rows[0];
            if (!prod || prod.stock < item.cantidad) {
                throw new Error(`Stock insuficiente para: ${prod ? prod.nombre : 'producto'}`);
            }
            const pu = (item.precio_unitario && Number(item.precio_unitario) > 0) ? Number(item.precio_unitario) : Number(prod.precio);
            const subtotal = Number((pu * item.cantidad).toFixed(2));
            total += subtotal;
            detalles.push({
                producto_id: prod.id,
                nombre: prod.nombre,
                codigo: prod.codigo,
                cantidad: item.cantidad,
                precio_unitario: pu,
                subtotal,
            });
        }

        if (req.body.descuento_monto && Number(req.body.descuento_monto) > 0) {
            total = Math.max(0, Number((total - Number(req.body.descuento_monto)).toFixed(2)));
        }

        const [ventaResult] = await conn.query(
            'INSERT INTO ventas (usuario_id, cliente, metodo_pago, total) VALUES (?, ?, ?, ?)',
            [req.session.usuarioId, cliente || 'Cliente Mostrador', metodo_pago || 'Despacho por Venta', total]
        );
        const ventaId = ventaResult.insertId;

        for (const d of detalles) {
            // Guardar detalle de venta
            await conn.query(
                `INSERT INTO detalle_venta (venta_id, producto_id, cantidad, precio_unitario, subtotal)
                 VALUES (?, ?, ?, ?, ?)`,
                [ventaId, d.producto_id, d.cantidad, d.precio_unitario, d.subtotal]
            );

            // Descontar stock
            await conn.query(
                'UPDATE productos SET stock = stock - ? WHERE id = ?',
                [d.cantidad, d.producto_id]
            );

            // Registrar movimiento de almacén
            await conn.query(
                `INSERT INTO movimientos_inventario (producto_id, tipo, motivo, cantidad, monto)
                 VALUES (?, 'Salida', ?, ?, ?)`,
                [d.producto_id, `Nota de Salida #${ventaId} - ${cliente || 'Cliente'}`, d.cantidad, d.subtotal]
            );
        }

        await conn.commit();

        // Registrar en Bitácora de Auditoría
        await registrarBitacora({
            req,
            usuarioId: req.session?.usuarioId,
            personaId: req.session?.personaId,
            usuarioNombre: req.session?.usuarioNombre,
            modulo: 'SALIDAS',
            accion: 'SALIDA_STOCK_DESPACHO',
            detalles: `Nota de Salida #${ventaId} generada para "${cliente || 'Cliente Mostrador'}" (${metodo_pago}) - Total: S/ ${total.toFixed(2)} (${items.length} artículos despachados)`
        });

        res.status(201).json({
            id: ventaId,
            cliente: cliente || 'Cliente Mostrador',
            metodo_pago: metodo_pago || 'Efectivo',
            total,
            items: detalles,
            fecha: new Date(),
        });

    } catch (err) {
        await conn.rollback();
        console.error(err);
        res.status(400).json({ error: err.message || 'Error al procesar la salida de almacén.' });
    } finally {
        conn.release();
    }
});

// GET /api/ventas/:id (detalle de una venta específica)
router.get('/:id', async (req, res) => {
    try {
        const [ventas] = await pool.query(
            `SELECT v.*, u.nombre_completo AS vendedor
             FROM ventas v
             JOIN usuarios u ON u.id = v.usuario_id
             WHERE v.id = ?`,
            [req.params.id]
        );
        if (ventas.length === 0) {
            return res.status(404).json({ error: 'Venta no encontrada.' });
        }

        const [detalles] = await pool.query(
            `SELECT dv.*, p.nombre, p.codigo
             FROM detalle_venta dv
             JOIN productos p ON p.id = dv.producto_id
             WHERE dv.venta_id = ?`,
            [req.params.id]
        );

        res.json({ ...ventas[0], items: detalles });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error al obtener la venta.' });
    }
});

module.exports = router;
