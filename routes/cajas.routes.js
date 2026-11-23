const express = require('express');
const pool = require('../config/db');
const requireAuth = require('../middleware/auth');
const { registrarBitacora } = require('../config/auditoria');

const router = express.Router();
router.use(requireAuth);

// GET /api/cajas/sesion-activa (Verifica si hay un turno de caja abierto)
router.get('/sesion-activa', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT * FROM caja_sesiones 
            WHERE estado = 'ABIERTA' 
            ORDER BY id DESC 
            LIMIT 1
        `);

        if (rows.length === 0) {
            return res.json({ activa: false, sesion: null });
        }

        const sesion = rows[0];

        // Calcular ventas acumuladas del turno
        const [ventasAcumuladas] = await pool.query(`
            SELECT 
                COALESCE(SUM(CASE WHEN metodo_pago = 'Efectivo' THEN total ELSE 0 END), 0) AS total_efectivo,
                COALESCE(SUM(CASE WHEN metodo_pago IN ('Yape', 'Plin', 'Yape/Plin') THEN total ELSE 0 END), 0) AS total_yape_plin,
                COALESCE(SUM(CASE WHEN metodo_pago IN ('Tarjeta', 'POS Niubiz', 'POS Izipay') THEN total ELSE 0 END), 0) AS total_tarjeta,
                COALESCE(SUM(CASE WHEN metodo_pago IN ('Transferencia', 'Transferencia BCP', 'BBVA') THEN total ELSE 0 END), 0) AS total_transferencia,
                COALESCE(SUM(total), 0) AS total_ventas,
                COUNT(*) AS cantidad_ventas
            FROM ventas
            WHERE fecha >= ?
        `, [sesion.fecha_apertura]);

        // Calcular egresos e ingresos de caja chica
        const [movs] = await pool.query(`
            SELECT * FROM caja_movimientos 
            WHERE sesion_id = ? 
            ORDER BY id DESC
        `, [sesion.id]);

        const ingresosCaja = movs.filter(m => m.tipo === 'INGRESO').reduce((acc, m) => acc + Number(m.monto), 0);
        const egresosCaja = movs.filter(m => m.tipo === 'EGRESO').reduce((acc, m) => acc + Number(m.monto), 0);

        const v = ventasAcumuladas[0];
        const efectivoEsperado = Number(sesion.monto_inicial_efectivo) + Number(v.total_efectivo) + ingresosCaja - egresosCaja;

        res.json({
            activa: true,
            sesion,
            ventas: v,
            movimientos: movs,
            resumen: {
                monto_inicial: Number(sesion.monto_inicial_efectivo),
                efectivo_ventas: Number(v.total_efectivo),
                ingresos_caja: ingresosCaja,
                egresos_caja: egresosCaja,
                efectivo_esperado: efectivoEsperado,
                total_yape_plin: Number(v.total_yape_plin),
                total_tarjeta: Number(v.total_tarjeta),
                total_transferencia: Number(v.total_transferencia),
                total_recaudado: Number(v.total_ventas)
            }
        });
    } catch (err) {
        console.error('Error al obtener sesión de caja:', err);
        res.status(500).json({ error: 'Error al consultar estado de caja.' });
    }
});

// GET /api/cajas/historial (Historial de turnos y arqueos)
router.get('/historial', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT cs.*, 
                   (SELECT COUNT(*) FROM caja_movimientos WHERE sesion_id = cs.id) AS total_movimientos
            FROM caja_sesiones cs
            ORDER BY cs.id DESC
            LIMIT 50
        `);
        res.json(rows);
    } catch (err) {
        console.error('Error al listar historial de cajas:', err);
        res.status(500).json({ error: 'Error al obtener historial de turnos.' });
    }
});

// POST /api/cajas/abrir (Apertura de turno de caja)
router.post('/abrir', async (req, res) => {
    const { monto_inicial_efectivo = 0, sede_nombre = 'Tienda Jr. Cusco (Mesa Redonda)' } = req.body;

    try {
        // Validar si ya hay una caja abierta
        const [abiertas] = await pool.query(`SELECT id FROM caja_sesiones WHERE estado = 'ABIERTA'`);
        if (abiertas.length > 0) {
            return res.status(400).json({ error: 'Ya existe un turno de caja abierto actualmente.' });
        }

        const [countRow] = await pool.query(`SELECT COUNT(*) AS total FROM caja_sesiones`);
        const correlativo = Number(countRow[0].total) + 1;
        const codigo = `TUR-${new Date().getFullYear()}-${String(correlativo).padStart(4, '0')}`;

        const [result] = await pool.query(`
            INSERT INTO caja_sesiones
            (codigo_turno, usuario_id, usuario_nombre, sede_nombre, fecha_apertura, monto_inicial_efectivo, estado)
            VALUES (?, ?, ?, ?, NOW(), ?, 'ABIERTA')
        `, [
            codigo,
            req.usuario?.id || 1,
            req.usuario?.nombre || 'Administrador',
            sede_nombre,
            Number(monto_inicial_efectivo)
        ]);

        registrarBitacora({
            usuario_id: req.usuario?.id || 1,
            usuario_nombre: req.usuario?.nombre || 'Administrador',
            accion: 'APERTURA_CAJA',
            detalles: `Apertura de turno ${codigo} con fondo inicial S/ ${Number(monto_inicial_efectivo).toFixed(2)}`,
            ip: req.ip || '127.0.0.1'
        });

        res.status(201).json({
            mensaje: `Turno de caja ${codigo} abierto con éxito.`,
            id: result.insertId,
            codigo
        });
    } catch (err) {
        console.error('Error al abrir caja:', err);
        res.status(500).json({ error: 'Error al abrir turno de caja.' });
    }
});

// POST /api/cajas/cerrar (Cierre y arqueo de caja con desglose)
router.post('/cerrar', async (req, res) => {
    const {
        sesion_id,
        total_efectivo_contado,
        observaciones = ''
    } = req.body;

    if (!sesion_id) {
        return res.status(400).json({ error: 'ID de sesión requerido.' });
    }

    try {
        const [sesionRows] = await pool.query(`SELECT * FROM caja_sesiones WHERE id = ? AND estado = 'ABIERTA'`, [sesion_id]);
        if (sesionRows.length === 0) {
            return res.status(404).json({ error: 'No se encontró la sesión de caja abierta.' });
        }

        const sesion = sesionRows[0];

        // Calcular ventas
        const [ventas] = await pool.query(`
            SELECT 
                COALESCE(SUM(CASE WHEN metodo_pago = 'Efectivo' THEN total ELSE 0 END), 0) AS total_efectivo,
                COALESCE(SUM(CASE WHEN metodo_pago IN ('Yape', 'Plin', 'Yape/Plin') THEN total ELSE 0 END), 0) AS total_yape_plin,
                COALESCE(SUM(CASE WHEN metodo_pago IN ('Tarjeta', 'POS Niubiz', 'POS Izipay') THEN total ELSE 0 END), 0) AS total_tarjeta,
                COALESCE(SUM(CASE WHEN metodo_pago IN ('Transferencia', 'Transferencia BCP', 'BBVA') THEN total ELSE 0 END), 0) AS total_transferencia
            FROM ventas
            WHERE fecha >= ?
        `, [sesion.fecha_apertura]);

        const [movs] = await pool.query(`SELECT * FROM caja_movimientos WHERE sesion_id = ?`, [sesion_id]);
        const ingresosCaja = movs.filter(m => m.tipo === 'INGRESO').reduce((acc, m) => acc + Number(m.monto), 0);
        const egresosCaja = movs.filter(m => m.tipo === 'EGRESO').reduce((acc, m) => acc + Number(m.monto), 0);

        const v = ventas[0];
        const efectivoEsperado = Number(sesion.monto_inicial_efectivo) + Number(v.total_efectivo) + ingresosCaja - egresosCaja;
        const contado = Number(total_efectivo_contado || 0);
        const diferencia = contado - efectivoEsperado;

        await pool.query(`
            UPDATE caja_sesiones
            SET fecha_cierre = NOW(),
                total_efectivo_sistema = ?,
                total_yape_plin = ?,
                total_tarjeta = ?,
                total_transferencia = ?,
                total_efectivo_contado = ?,
                diferencia = ?,
                estado = 'CERRADA',
                observaciones = ?
            WHERE id = ?
        `, [
            efectivoEsperado,
            v.total_yape_plin,
            v.total_tarjeta,
            v.total_transferencia,
            contado,
            diferencia,
            observaciones.trim(),
            sesion_id
        ]);

        registrarBitacora({
            usuario_id: req.usuario?.id || 1,
            usuario_nombre: req.usuario?.nombre || 'Administrador',
            accion: 'CIERRE_CAJA',
            detalles: `Cierre de turno ${sesion.codigo_turno}. Contado: S/ ${contado.toFixed(2)}, Esperado: S/ ${efectivoEsperado.toFixed(2)}, Dif: S/ ${diferencia.toFixed(2)}`,
            ip: req.ip || '127.0.0.1'
        });

        res.json({
            mensaje: 'Caja cerrada y arqueada exitosamente.',
            resumen: {
                codigo_turno: sesion.codigo_turno,
                efectivo_esperado: efectivoEsperado,
                efectivo_contado: contado,
                diferencia,
                cuadre_perfecto: Math.abs(diferencia) < 0.05
            }
        });
    } catch (err) {
        console.error('Error al cerrar caja:', err);
        res.status(500).json({ error: 'Error al procesar el cierre de caja.' });
    }
});

// POST /api/cajas/movimiento (Registrar ingreso o egreso de caja chica)
router.post('/movimiento', async (req, res) => {
    const { sesion_id, tipo, monto, motivo, comprobante_ref = '' } = req.body;

    if (!sesion_id || !tipo || !monto || !motivo) {
        return res.status(400).json({ error: 'Todos los campos son obligatorios.' });
    }

    try {
        await pool.query(`
            INSERT INTO caja_movimientos
            (sesion_id, tipo, monto, motivo, comprobante_ref, usuario_id)
            VALUES (?, ?, ?, ?, ?, ?)
        `, [
            sesion_id,
            tipo,
            Number(monto),
            motivo.trim(),
            comprobante_ref.trim(),
            req.usuario?.id || 1
        ]);

        res.status(201).json({ mensaje: `Movimiento de ${tipo} por S/ ${Number(monto).toFixed(2)} registrado.` });
    } catch (err) {
        console.error('Error al registrar movimiento:', err);
        res.status(500).json({ error: 'Error al registrar movimiento de caja.' });
    }
});

module.exports = router;
