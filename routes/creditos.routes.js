const express = require('express');
const pool = require('../config/db');
const requireAuth = require('../middleware/auth');
const { registrarBitacora } = require('../config/auditoria');

const router = express.Router();
router.use(requireAuth);

// GET /api/creditos (Listar cuentas por cobrar)
router.get('/', async (req, res) => {
    try {
        const { estado, q } = req.query;
        let sql = `
            SELECT cc.*,
                   (SELECT COUNT(*) FROM pagos_cuentas_cobrar WHERE cuenta_id = cc.id) AS total_abonos
            FROM cuentas_por_cobrar cc
            WHERE 1=1
        `;
        const params = [];

        if (estado && estado !== 'TODOS') {
            sql += ` AND cc.estado = ?`;
            params.push(estado);
        }

        if (q) {
            sql += ` AND (cc.codigo_credito LIKE ? OR cc.cliente_nombre LIKE ? OR cc.cliente_documento LIKE ?)`;
            const search = `%${q}%`;
            params.push(search, search, search);
        }

        sql += ` ORDER BY cc.id DESC`;

        const [creditos] = await pool.query(sql, params);
        res.json(creditos);
    } catch (err) {
        console.error('Error al listar créditos:', err);
        res.status(500).json({ error: 'Error al obtener cuentas por cobrar.' });
    }
});

// GET /api/creditos/:id (Ver detalle y pagos de un crédito)
router.get('/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const [credRows] = await pool.query(`SELECT * FROM cuentas_por_cobrar WHERE id = ?`, [id]);
        if (credRows.length === 0) {
            return res.status(404).json({ error: 'Crédito no encontrado.' });
        }

        const credito = credRows[0];
        const [pagos] = await pool.query(`
            SELECT p.*, u.nombre_completo AS usuario_nombre
            FROM pagos_cuentas_cobrar p
            LEFT JOIN usuarios u ON u.id = p.usuario_id
            WHERE p.cuenta_id = ?
            ORDER BY p.fecha_pago DESC
        `, [id]);

        credito.pagos = pagos;
        res.json(credito);
    } catch (err) {
        console.error('Error al obtener detalle del crédito:', err);
        res.status(500).json({ error: 'Error al consultar crédito.' });
    }
});

// POST /api/creditos (Crear una cuenta por cobrar)
router.post('/', async (req, res) => {
    const {
        cliente_nombre,
        cliente_documento = '',
        cliente_telefono = '',
        monto_total,
        fecha_vencimiento,
        notas = '',
        venta_id = null
    } = req.body;

    if (!cliente_nombre || !monto_total || !fecha_vencimiento) {
        return res.status(400).json({ error: 'Cliente, monto total y fecha de vencimiento son requeridos.' });
    }

    try {
        const [countRow] = await pool.query(`SELECT COUNT(*) AS total FROM cuentas_por_cobrar`);
        const correlativo = Number(countRow[0].total) + 1;
        const codigo = `CRE-${new Date().getFullYear()}-${String(correlativo).padStart(4, '0')}`;

        const total = Number(monto_total);
        const [result] = await pool.query(`
            INSERT INTO cuentas_por_cobrar
            (codigo_credito, venta_id, cliente_nombre, cliente_documento, cliente_telefono, monto_total, monto_pagado, saldo_pendiente, fecha_emision, fecha_vencimiento, estado, notas)
            VALUES (?, ?, ?, ?, ?, ?, 0.00, ?, CURRENT_DATE, ?, 'PENDIENTE', ?)
        `, [
            codigo,
            venta_id,
            cliente_nombre.trim(),
            cliente_documento.trim(),
            cliente_telefono.trim(),
            total,
            total,
            fecha_vencimiento,
            notas.trim()
        ]);

        registrarBitacora({
            usuario_id: req.usuario?.id || 1,
            usuario_nombre: req.usuario?.nombre || 'Administrador',
            accion: 'REGISTRO_CREDITO',
            detalles: `Crédito ${codigo} registrado para ${cliente_nombre} por S/ ${total.toFixed(2)}`,
            ip: req.ip || '127.0.0.1'
        });

        res.status(201).json({
            mensaje: 'Cuenta por cobrar registrada exitosamente.',
            id: result.insertId,
            codigo
        });
    } catch (err) {
        console.error('Error al registrar crédito:', err);
        res.status(500).json({ error: 'Error al registrar crédito.' });
    }
});

// POST /api/creditos/:id/abono y /:id/abonos (Registrar pago o amortización)
const registrarAbonoHandler = async (req, res) => {
    const { id } = req.params;
    const { monto_abono, monto, metodo_pago, nro_operacion = '', nro_voucher = '', notas = '' } = req.body;

    const abono = Number(monto_abono || monto);
    const voucher = (nro_operacion || nro_voucher || notas || '').trim();
    if (!abono || abono <= 0 || !metodo_pago) {
        return res.status(400).json({ error: 'Monto y método de pago válidos son requeridos.' });
    }

    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        const [credRows] = await conn.query(`SELECT * FROM cuentas_por_cobrar WHERE id = ? FOR UPDATE`, [id]);
        if (credRows.length === 0) {
            return res.status(404).json({ error: 'Crédito no encontrado.' });
        }

        const cred = credRows[0];
        const nuevoPagado = Number(cred.monto_pagado) + abono;
        const nuevoSaldo = Math.max(0, Number(cred.monto_total) - nuevoPagado);
        const nuevoEstado = nuevoSaldo <= 0.05 ? 'CANCELADO' : 'PARCIAL';

        const [countRow] = await conn.query(`SELECT COUNT(*) AS total FROM pagos_cuentas_cobrar`);
        const reciboNumero = `REC-ABO-${String(Number(countRow[0].total) + 1).padStart(5, '0')}`;

        await conn.query(`
            INSERT INTO pagos_cuentas_cobrar
            (cuenta_id, monto_abono, metodo_pago, nro_operacion, fecha_pago, usuario_id, recibo_numero)
            VALUES (?, ?, ?, ?, NOW(), ?, ?)
        `, [id, abono, metodo_pago, voucher, req.usuario?.id || 1, reciboNumero]);

        await conn.query(`
            UPDATE cuentas_por_cobrar
            SET monto_pagado = ?, saldo_pendiente = ?, estado = ?
            WHERE id = ?
        `, [nuevoPagado, nuevoSaldo, nuevoEstado, id]);

        await conn.commit();

        registrarBitacora({
            usuario_id: req.usuario?.id || 1,
            usuario_nombre: req.usuario?.nombre || 'Administrador',
            accion: 'ABONO_CREDITO',
            detalles: `Abono de S/ ${abono.toFixed(2)} a cuenta ${cred.codigo_credito}. Saldo restante: S/ ${nuevoSaldo.toFixed(2)}`,
            ip: req.ip || '127.0.0.1'
        });

        res.json({
            mensaje: `¡Abono de S/ ${abono.toFixed(2)} registrado correctamente!`,
            recibo: reciboNumero,
            nuevo_saldo: nuevoSaldo,
            estado: nuevoEstado
        });
    } catch (err) {
        await conn.rollback();
        console.error('Error al registrar abono:', err);
        res.status(500).json({ error: 'Error al registrar abono.' });
    } finally {
        conn.release();
    }
};

router.post('/:id/abono', registrarAbonoHandler);
router.post('/:id/abonos', registrarAbonoHandler);

module.exports = router;
