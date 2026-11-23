const express = require('express');
const pool = require('../config/db');
const requireAuth = require('../middleware/auth');
const { registrarBitacora } = require('../config/auditoria');

const router = express.Router();
router.use(requireAuth);

// GET /api/clientes
router.get('/', async (req, res) => {
    try {
        const { tipo, q, estado } = req.query;
        let sql = `SELECT * FROM clientes WHERE 1=1`;
        const params = [];

        if (tipo && tipo !== 'TODOS') { sql += ` AND tipo_cliente = ?`; params.push(tipo); }
        if (estado !== undefined && estado !== '') { sql += ` AND estado = ?`; params.push(estado === '1' || estado === 'activo' ? 1 : 0); }
        if (q) {
            sql += ` AND (nombres_razon_social LIKE ? OR numero_documento LIKE ? OR telefono LIKE ? OR correo LIKE ?)`;
            const s = `%${q}%`;
            params.push(s, s, s, s);
        }

        sql += ` ORDER BY id DESC`;
        const [rows] = await pool.query(sql, params);
        res.json(rows);
    } catch (err) {
        console.error('Error al listar clientes:', err);
        res.status(500).json({ error: 'Error al obtener clientes.' });
    }
});

// GET /api/clientes/:id
router.get('/:id', async (req, res) => {
    try {
        const [rows] = await pool.query(`SELECT * FROM clientes WHERE id = ?`, [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ error: 'Cliente no encontrado.' });
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: 'Error al consultar cliente.' });
    }
});

// POST /api/clientes
router.post('/', async (req, res) => {
    const { nombres_razon_social, tipo_documento = 'DNI', numero_documento = '', telefono = '', correo = '', direccion = '', tipo_cliente = 'MINORISTA' } = req.body;
    if (!nombres_razon_social) return res.status(400).json({ error: 'El nombre es requerido.' });

    try {
        // Check duplicate document
        if (numero_documento) {
            const [dup] = await pool.query(`SELECT id FROM clientes WHERE numero_documento = ? AND tipo_documento = ?`, [numero_documento, tipo_documento]);
            if (dup.length > 0) return res.status(409).json({ error: `Ya existe un cliente con ese ${tipo_documento}.` });
        }

        const [result] = await pool.query(`
            INSERT INTO clientes (tipo_documento, numero_documento, nombres_razon_social, telefono, correo, direccion, tipo_cliente, estado)
            VALUES (?, ?, ?, ?, ?, ?, ?, 1)
        `, [tipo_documento, numero_documento.trim(), nombres_razon_social.trim(), telefono.trim(), correo.trim(), direccion.trim(), tipo_cliente]);

        await registrarBitacora({ req, usuarioId: req.session?.usuarioId, usuarioNombre: req.session?.usuarioNombre, modulo: 'CLIENTES', accion: 'CREAR_CLIENTE', detalles: `Cliente creado: ${nombres_razon_social}` });

        res.status(201).json({ mensaje: 'Cliente registrado correctamente.', id: result.insertId });
    } catch (err) {
        console.error('Error al crear cliente:', err);
        res.status(500).json({ error: 'Error al registrar cliente.' });
    }
});

// PUT /api/clientes/:id
router.put('/:id', async (req, res) => {
    const { id } = req.params;
    const { nombres_razon_social, tipo_documento, numero_documento, telefono, correo, direccion, tipo_cliente } = req.body;
    if (!nombres_razon_social) return res.status(400).json({ error: 'El nombre es requerido.' });

    try {
        await pool.query(`
            UPDATE clientes SET tipo_documento=?, numero_documento=?, nombres_razon_social=?, telefono=?, correo=?, direccion=?, tipo_cliente=?
            WHERE id=?
        `, [tipo_documento, numero_documento, nombres_razon_social, telefono, correo, direccion, tipo_cliente, id]);

        await registrarBitacora({ req, usuarioId: req.session?.usuarioId, usuarioNombre: req.session?.usuarioNombre, modulo: 'CLIENTES', accion: 'EDITAR_CLIENTE', detalles: `Cliente #${id} actualizado: ${nombres_razon_social}` });

        res.json({ mensaje: 'Cliente actualizado correctamente.' });
    } catch (err) {
        console.error('Error al actualizar cliente:', err);
        res.status(500).json({ error: 'Error al actualizar cliente.' });
    }
});

// PATCH /api/clientes/:id/estado
router.patch('/:id/estado', async (req, res) => {
    const { id } = req.params;
    try {
        const [rows] = await pool.query(`SELECT estado, nombres_razon_social FROM clientes WHERE id = ?`, [id]);
        if (rows.length === 0) return res.status(404).json({ error: 'Cliente no encontrado.' });

        const nuevoEstado = rows[0].estado === 1 ? 0 : 1;
        await pool.query(`UPDATE clientes SET estado = ? WHERE id = ?`, [nuevoEstado, id]);

        await registrarBitacora({ req, usuarioId: req.session?.usuarioId, usuarioNombre: req.session?.usuarioNombre, modulo: 'CLIENTES', accion: nuevoEstado ? 'ACTIVAR_CLIENTE' : 'DESACTIVAR_CLIENTE', detalles: `Cliente #${id} ${nuevoEstado ? 'activado' : 'desactivado'}: ${rows[0].nombres_razon_social}` });

        res.json({ mensaje: `Cliente ${nuevoEstado ? 'activado' : 'desactivado'} correctamente.`, estado: nuevoEstado });
    } catch (err) {
        console.error('Error al cambiar estado:', err);
        res.status(500).json({ error: 'Error al cambiar estado del cliente.' });
    }
});

// GET /api/clientes/:id/compras - historial de compras del cliente
router.get('/:id/compras', async (req, res) => {
    try {
        const [cliente] = await pool.query(`SELECT numero_documento FROM clientes WHERE id = ?`, [req.params.id]);
        if (!cliente.length) return res.status(404).json({ error: 'Cliente no encontrado.' });

        const doc = cliente[0].numero_documento;
        // Try to match by documento in ventas/salidas tables
        const [ventas] = await pool.query(`
            SELECT id, codigo_salida, cliente, tipo_documento, numero_documento, total_neto, fecha_salida, estado
            FROM salidas_almacen
            WHERE numero_documento = ? OR cliente LIKE ?
            ORDER BY fecha_salida DESC
            LIMIT 50
        `, [doc, `%${doc}%`]).catch(() => [[]]);

        res.json(ventas);
    } catch (err) {
        res.status(500).json({ error: 'Error al consultar historial.' });
    }
});

module.exports = router;
