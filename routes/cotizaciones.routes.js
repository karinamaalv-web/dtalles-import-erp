const express = require('express');
const pool = require('../config/db');
const requireAuth = require('../middleware/auth');
const { registrarBitacora } = require('../config/auditoria');

const router = express.Router();
router.use(requireAuth);

let tablasVerificadas = false;
async function asegurarTablasCotizaciones() {
    if (tablasVerificadas) return;
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS \`cotizaciones\` (
              \`id\` int(11) NOT NULL AUTO_INCREMENT,
              \`codigo\` varchar(30) NOT NULL UNIQUE,
              \`cliente_id\` int(11) DEFAULT 1,
              \`cliente_nombre\` varchar(150) NOT NULL,
              \`cliente_documento\` varchar(20) DEFAULT '',
              \`fecha_emision\` date NOT NULL,
              \`fecha_vencimiento\` date NOT NULL,
              \`validez_dias\` int(11) DEFAULT 15,
              \`subtotal\` decimal(12,2) DEFAULT 0.00,
              \`igv\` decimal(12,2) DEFAULT 0.00,
              \`total\` decimal(12,2) DEFAULT 0.00,
              \`estado\` enum('PENDIENTE','APROBADA','FACTURADA','VENCIDA','ANULADA') DEFAULT 'PENDIENTE',
              \`notas\` text,
              \`usuario_id\` int(11) DEFAULT 1,
              \`creado_en\` timestamp DEFAULT CURRENT_TIMESTAMP,
              PRIMARY KEY (\`id\`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        `);

        await pool.query(`
            CREATE TABLE IF NOT EXISTS \`detalle_cotizacion\` (
              \`id\` int(11) NOT NULL AUTO_INCREMENT,
              \`cotizacion_id\` int(11) NOT NULL,
              \`producto_id\` int(11) NOT NULL,
              \`cantidad\` int(11) NOT NULL,
              \`precio_unitario\` decimal(10,2) NOT NULL,
              \`descuento\` decimal(10,2) DEFAULT 0.00,
              \`subtotal\` decimal(12,2) NOT NULL,
              PRIMARY KEY (\`id\`),
              KEY \`fk_det_cotiz\` (\`cotizacion_id\`),
              CONSTRAINT \`fk_det_cotiz\` FOREIGN KEY (\`cotizacion_id\`) REFERENCES \`cotizaciones\` (\`id\`) ON DELETE CASCADE
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        `);

        tablasVerificadas = true;
    } catch (e) {
        console.warn('Error asegurando tablas de cotizaciones:', e.message);
        throw e;
    }
}

// GET /api/cotizaciones (Listar cotizaciones con filtros)
router.get('/', async (req, res) => {
    try {
        await asegurarTablasCotizaciones();
        const { estado, q } = req.query;
        let sql = `
            SELECT c.*, u.nombre_completo AS usuario_nombre,
                   (SELECT COUNT(*) FROM detalle_cotizacion WHERE cotizacion_id = c.id) AS total_items
            FROM cotizaciones c
            LEFT JOIN usuarios u ON u.id = c.usuario_id
            WHERE 1=1
        `;
        const params = [];

        if (estado && estado !== 'TODOS') {
            sql += ` AND c.estado = ?`;
            params.push(estado);
        }

        if (q) {
            sql += ` AND (c.codigo LIKE ? OR c.cliente_nombre LIKE ? OR c.cliente_documento LIKE ?)`;
            const search = `%${q}%`;
            params.push(search, search, search);
        }

        sql += ` ORDER BY c.id DESC`;

        const [cotizaciones] = await pool.query(sql, params);
        res.json(cotizaciones);
    } catch (err) {
        console.error('Error al listar cotizaciones:', err);
        res.status(500).json({ error: 'No se pudieron cargar las cotizaciones.' });
    }
});

// GET /api/cotizaciones/:id (Obtener detalle completo de una cotización)
router.get('/:id', async (req, res) => {
    const { id } = req.params;
    try {
        await asegurarTablasCotizaciones();
        const [cotizRows] = await pool.query(`
            SELECT c.*, u.nombre_completo AS usuario_nombre
            FROM cotizaciones c
            LEFT JOIN usuarios u ON u.id = c.usuario_id
            WHERE c.id = ?
        `, [id]);

        if (cotizRows.length === 0) {
            return res.status(404).json({ error: 'Cotización no encontrada.' });
        }

        const cotizacion = cotizRows[0];

        const [detalles] = await pool.query(`
            SELECT dc.*, 
                   p.codigo AS producto_codigo, 
                   p.nombre AS producto_nombre,
                   p.stock AS producto_stock, 
                   c.nombre AS categoria_nombre
            FROM detalle_cotizacion dc
            LEFT JOIN productos p ON p.id = dc.producto_id
            LEFT JOIN categorias c ON c.id = p.categoria_id
            WHERE dc.cotizacion_id = ?
        `, [id]);

        cotizacion.detalles = detalles;
        res.json(cotizacion);
    } catch (err) {
        console.error('Error al obtener cotización:', err);
        res.status(500).json({ error: 'No se pudo cargar el detalle de la cotización.' });
    }
});

// POST /api/cotizaciones (Crear nueva cotización)
router.post('/', async (req, res) => {
    const {
        cliente_id,
        cliente_nombre,
        cliente_documento,
        validez_dias = 15,
        notas = '',
        items = []
    } = req.body;

    if (!cliente_nombre || items.length === 0) {
        return res.status(400).json({ error: 'Debe ingresar el cliente y al menos un producto.' });
    }

    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        // Generar correlativo
        const [countRow] = await conn.query(`SELECT COUNT(*) AS total FROM cotizaciones`);
        const correlativo = Number(countRow[0].total) + 1;
        const codigo = `COT-${new Date().getFullYear()}-${String(correlativo).padStart(4, '0')}`;

        // Calcular fechas y totales
        const fechaEmision = new Date().toISOString().slice(0, 10);
        const fechaVenceDate = new Date();
        fechaVenceDate.setDate(fechaVenceDate.getDate() + Number(validez_dias));
        const fechaVencimiento = fechaVenceDate.toISOString().slice(0, 10);

        let subtotalTotal = 0;
        for (const it of items) {
            const cant = Number(it.cantidad || 1);
            const pu = Number(it.precio_unitario || 0);
            const desc = Number(it.descuento || 0);
            const itemSub = (cant * pu) - desc;
            subtotalTotal += itemSub;
        }

        const igv = subtotalTotal * 0.18;
        const total = subtotalTotal + igv;

        const [insertResult] = await conn.query(`
            INSERT INTO cotizaciones 
            (codigo, cliente_id, cliente_nombre, cliente_documento, fecha_emision, fecha_vencimiento, validez_dias, subtotal, igv, total, estado, notas, usuario_id)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDIENTE', ?, ?)
        `, [
            codigo,
            cliente_id || 1,
            cliente_nombre.trim(),
            cliente_documento || '',
            fechaEmision,
            fechaVencimiento,
            validez_dias,
            subtotalTotal,
            igv,
            total,
            notas.trim(),
            req.session?.usuarioId || req.usuario?.id || 1
        ]);

        const cotizacionId = insertResult.insertId;

        for (const it of items) {
            const cant = Number(it.cantidad || 1);
            const pu = Number(it.precio_unitario || 0);
            const desc = Number(it.descuento || 0);
            const itemSub = (cant * pu) - desc;

            await conn.query(`
                INSERT INTO detalle_cotizacion
                (cotizacion_id, producto_id, cantidad, precio_unitario, descuento, subtotal)
                VALUES (?, ?, ?, ?, ?, ?)
            `, [cotizacionId, it.producto_id, cant, pu, desc, itemSub]);
        }

        await conn.commit();

        await registrarBitacora({
            req,
            usuarioId: req.session?.usuarioId || 1,
            personaId: req.session?.personaId || null,
            usuarioNombre: req.session?.usuarioNombre || 'Administrador',
            modulo: 'COTIZACIONES',
            accion: 'CREAR_COTIZACION',
            detalles: `Cotización ${codigo} creada para ${cliente_nombre} por S/ ${total.toFixed(2)}`
        });

        res.status(201).json({
            mensaje: 'Cotización registrada exitosamente.',
            id: cotizacionId,
            codigo
        });
    } catch (err) {
        await conn.rollback();
        console.error('Error al registrar cotización:', err);
        res.status(500).json({ error: 'Error al registrar la cotización.' });
    } finally {
        conn.release();
    }
});

// POST /api/cotizaciones/:id/convertir-venta (Convertir cotización en venta / nota de salida en 1 clic)
router.post('/:id/convertir-venta', async (req, res) => {
    const { id } = req.params;
    const conn = await pool.getConnection();

    try {
        await conn.beginTransaction();

        const [cotizRows] = await conn.query(`SELECT * FROM cotizaciones WHERE id = ? FOR UPDATE`, [id]);
        if (cotizRows.length === 0) {
            await conn.rollback();
            return res.status(404).json({ error: 'Cotización no encontrada.' });
        }

        const cotiz = cotizRows[0];
        if (cotiz.estado === 'FACTURADA') {
            await conn.rollback();
            return res.status(400).json({ error: 'Esta cotización ya fue convertida a venta previamente.' });
        }

        const [detalles] = await conn.query(`SELECT * FROM detalle_cotizacion WHERE cotizacion_id = ?`, [id]);
        if (detalles.length === 0) {
            await conn.rollback();
            return res.status(409).json({ error: 'La cotización no tiene partidas registradas para convertir a venta.' });
        }

        const usuarioId = req.session?.usuarioId || req.usuario?.id || cotiz.usuario_id || 1;
        const usuarioNombre = req.session?.usuarioNombre || 'Administrador';
        const clienteTexto = cotiz.cliente_nombre ? cotiz.cliente_nombre.trim().slice(0, 120) : 'Cliente Mostrador';

        // 1. Insertar Venta en tabla ventas (usuario_id, cliente, metodo_pago, total)
        const [ventaResult] = await conn.query(`
            INSERT INTO ventas
            (usuario_id, cliente, metodo_pago, total)
            VALUES (?, ?, 'Efectivo', ?)
        `, [
            usuarioId,
            clienteTexto,
            cotiz.total
        ]);

        const ventaId = ventaResult.insertId;

        // 2. Insertar cada partida en detalle_venta, descontar stock físico y registrar movimiento
        for (const it of detalles) {
            await conn.query(`
                INSERT INTO detalle_venta
                (venta_id, producto_id, cantidad, precio_unitario, subtotal)
                VALUES (?, ?, ?, ?, ?)
            `, [ventaId, it.producto_id, it.cantidad, it.precio_unitario, it.subtotal]);

            // Descontar Stock físico
            await conn.query(`
                UPDATE productos
                SET stock = GREATEST(0, stock - ?)
                WHERE id = ?
            `, [it.cantidad, it.producto_id]);

            // Registrar movimiento de almacén compatible con tabla movimientos_inventario
            const motivo = `Nota de Salida #${ventaId} - ${clienteTexto} (${cotiz.codigo})`.slice(0, 150);
            await conn.query(`
                INSERT INTO movimientos_inventario
                (producto_id, usuario_id, tipo, motivo, cantidad, monto)
                VALUES (?, ?, 'Salida', ?, ?, ?)
            `, [it.producto_id, usuarioId, motivo, it.cantidad, it.subtotal]);
        }

        // 3. Marcar cotización como FACTURADA
        await conn.query(`UPDATE cotizaciones SET estado = 'FACTURADA' WHERE id = ?`, [id]);

        await conn.commit();

        await registrarBitacora({
            req,
            usuarioId,
            personaId: req.session?.personaId || null,
            usuarioNombre,
            modulo: 'COTIZACIONES',
            accion: 'CONVERTIR_COTIZACION_VENTA',
            detalles: `Cotización ${cotiz.codigo} convertida a venta #${ventaId} por S/ ${Number(cotiz.total).toFixed(2)}`
        });

        res.json({
            mensaje: `¡Cotización convertida exitosamente a Venta #${ventaId}!`,
            venta_id: ventaId,
            comprobante: `NS-${ventaId}`
        });
    } catch (err) {
        await conn.rollback();
        console.error('Error al convertir cotización:', err);
        res.status(500).json({ error: err.message || 'Error al procesar la conversión de cotización a venta.' });
    } finally {
        conn.release();
    }
});

// PUT /api/cotizaciones/:id/estado (Actualizar estado: APROBADA, ANULADA, VENCIDA)
router.put('/:id/estado', async (req, res) => {
    const { id } = req.params;
    const { estado } = req.body;

    if (!['PENDIENTE', 'APROBADA', 'FACTURADA', 'VENCIDA', 'ANULADA'].includes(estado)) {
        return res.status(400).json({ error: 'Estado no válido.' });
    }

    try {
        await pool.query(`UPDATE cotizaciones SET estado = ? WHERE id = ?`, [estado, id]);
        res.json({ mensaje: `Estado de cotización actualizado a ${estado}.` });
    } catch (err) {
        console.error('Error al actualizar estado:', err);
        res.status(500).json({ error: 'Error al actualizar el estado de la cotización.' });
    }
});

module.exports = router;
