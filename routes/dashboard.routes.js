const express = require('express');
const pool = require('../config/db');
const requireAuth = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

// GET /api/dashboard
router.get('/', async (req, res) => {
    try {
        const [[ventasHoy]] = await pool.query(
            `SELECT COUNT(*) c, COALESCE(SUM(total),0) t FROM ventas WHERE DATE(fecha) = CURDATE()`
        );
        const [[{ totalProductos }]] = await pool.query(
            `SELECT COUNT(*) AS totalProductos FROM productos WHERE estado = 1`
        );
        const [[{ valorInventario }]] = await pool.query(
            `SELECT COALESCE(SUM(costo * stock), 0) AS valorInventario FROM productos WHERE estado = 1`
        );
        const [stockBajo] = await pool.query(
            `SELECT p.*, c.nombre AS categoria_nombre 
             FROM productos p
             JOIN categorias c ON c.id = p.categoria_id
             WHERE p.stock <= p.stock_minimo AND p.estado = 1 
             ORDER BY p.stock ASC LIMIT 8`
        );
        const [[{ stockBajoCount }]] = await pool.query(
            `SELECT COUNT(*) AS stockBajoCount FROM productos WHERE stock <= stock_minimo AND estado = 1`
        );
        const [ventas7dias] = await pool.query(
            `SELECT DATE(fecha) f, SUM(total) t FROM ventas
             WHERE fecha >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
             GROUP BY DATE(fecha) ORDER BY f ASC`
        );
        const [topProductos] = await pool.query(
            `SELECT p.nombre, p.codigo, SUM(dv.cantidad) cant, SUM(dv.subtotal) totalVendido
             FROM detalle_venta dv
             JOIN productos p ON p.id = dv.producto_id
             GROUP BY dv.producto_id
             ORDER BY cant DESC LIMIT 5`
        );
        const [categoriasStock] = await pool.query(
            `SELECT c.nombre, COUNT(p.id) AS total_productos, COALESCE(SUM(p.stock), 0) AS stock_total
             FROM categorias c
             LEFT JOIN productos p ON p.categoria_id = c.id AND p.estado = 1
             GROUP BY c.id
             ORDER BY stock_total DESC`
        );

        // Mapear los últimos 7 días
        const mapa = {};
        ventas7dias.forEach(v => {
            const f = new Date(v.f).toISOString().slice(0, 10);
            mapa[f] = Number(v.t);
        });
        const dias = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const key = d.toISOString().slice(0, 10);
            dias.push({
                fecha: d.toLocaleDateString('es-PE', { weekday: 'short', day: '2-digit', month: '2-digit' }),
                total: mapa[key] || 0,
            });
        }

        res.json({
            ventasHoy: { cantidad: ventasHoy.c, total: Number(ventasHoy.t) },
            totalProductos,
            valorInventario: Number(valorInventario),
            stockBajo,
            stockBajoCount,
            ventasUltimos7Dias: dias,
            topProductos,
            categoriasStock,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error al obtener datos del panel de inventario.' });
    }
});

module.exports = router;
