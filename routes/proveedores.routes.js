const express = require('express');
const pool = require('../config/db');

const router = express.Router();

// GET /api/proveedores - listar todos los proveedores activos
router.get('/', async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT * FROM proveedores WHERE estado = 1 ORDER BY razon_social ASC'
        );
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error del servidor.' });
    }
});

// POST /api/proveedores - crear un proveedor nuevo
router.post('/', async (req, res) => {
    const { razon_social, ruc, contacto, telefono, correo, direccion } = req.body;

    if (!razon_social) {
        return res.status(400).json({ error: 'La razón social es obligatoria.' });
    }

    try {
        const [result] = await pool.query(
            `INSERT INTO proveedores (razon_social, ruc, contacto, telefono, correo, direccion)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [razon_social, ruc || null, contacto || null, telefono || null, correo || null, direccion || null]
        );
        res.json({ id: result.insertId, ok: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error del servidor.' });
    }
});

// PUT /api/proveedores/:id - editar un proveedor
router.put('/:id', async (req, res) => {
    const { id } = req.params;
    const { razon_social, ruc, contacto, telefono, correo, direccion } = req.body;

    try {
        await pool.query(
            `UPDATE proveedores SET razon_social = ?, ruc = ?, contacto = ?, telefono = ?, correo = ?, direccion = ?
             WHERE id = ?`,
            [razon_social, ruc || null, contacto || null, telefono || null, correo || null, direccion || null, id]
        );
        res.json({ ok: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error del servidor.' });
    }
});

// DELETE /api/proveedores/:id - baja lógica (no borra, solo desactiva)
router.delete('/:id', async (req, res) => {
    const { id } = req.params;

    try {
        await pool.query('UPDATE proveedores SET estado = 0 WHERE id = ?', [id]);
        res.json({ ok: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error del servidor.' });
    }
});

module.exports = router;