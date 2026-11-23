const express = require('express');
const pool = require('../config/db');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();
router.use(requireAdmin);

// GET /api/auditoria - Listar registros de la bitácora con filtros
router.get('/', async (req, res) => {
    try {
        const { search, modulo, accion, fecha_inicio, fecha_fin, limite = 150, offset = 0 } = req.query;

        let sql = `
            SELECT 
                b.id,
                b.usuario_id,
                b.persona_id,
                b.usuario_nombre,
                COALESCE(p.dni, 'Sin DNI') AS dni,
                b.modulo,
                b.accion,
                b.detalles,
                b.ip_origen,
                b.user_agent,
                b.fecha_hora
            FROM bitacora_actividades b
            LEFT JOIN personas p ON p.id = b.persona_id
            WHERE 1=1
        `;
        const params = [];

        if (search && search.trim() !== '') {
            sql += ` AND (b.usuario_nombre LIKE ? OR b.detalles LIKE ? OR b.ip_origen LIKE ? OR p.dni LIKE ?)`;
            const term = `%${search.trim()}%`;
            params.push(term, term, term, term);
        }

        if (modulo && modulo !== 'TODOS') {
            sql += ` AND b.modulo = ?`;
            params.push(modulo.toUpperCase());
        }

        if (accion && accion !== 'TODOS') {
            sql += ` AND b.accion LIKE ?`;
            params.push(`%${accion.toUpperCase()}%`);
        }

        if (fecha_inicio) {
            sql += ` AND DATE(b.fecha_hora) >= ?`;
            params.push(fecha_inicio);
        }

        if (fecha_fin) {
            sql += ` AND DATE(b.fecha_hora) <= ?`;
            params.push(fecha_fin);
        }

        sql += ` ORDER BY b.id DESC LIMIT ? OFFSET ?`;
        params.push(Number(limite), Number(offset));

        const [rows] = await pool.query(sql, params);
        res.json(rows);

    } catch (err) {
        console.error('Error al consultar bitácora de auditoría:', err);
        res.status(500).json({ error: 'Error al consultar registros de auditoría.' });
    }
});

// GET /api/auditoria/estadisticas - Resumen para KPIs del módulo de auditoría
router.get('/estadisticas', async (req, res) => {
    try {
        const [[{ totalEventos }]] = await pool.query('SELECT COUNT(*) AS totalEventos FROM bitacora_actividades');
        
        const [[{ eventosHoy }]] = await pool.query(
            'SELECT COUNT(*) AS eventosHoy FROM bitacora_actividades WHERE DATE(fecha_hora) = CURDATE()'
        );

        const [[{ logins2fa }]] = await pool.query(
            "SELECT COUNT(*) AS logins2fa FROM bitacora_actividades WHERE accion LIKE '%2FA_VALIDADO%'"
        );

        const [[{ loginsDirectos }]] = await pool.query(
            "SELECT COUNT(*) AS loginsDirectos FROM bitacora_actividades WHERE accion LIKE '%LOGIN_DIRECTO%'"
        );

        const [[{ ipsUnicas }]] = await pool.query(
            'SELECT COUNT(DISTINCT ip_origen) AS ipsUnicas FROM bitacora_actividades'
        );

        const [ultimosAccesos] = await pool.query(`
            SELECT usuario_nombre, accion, ip_origen, user_agent, fecha_hora 
            FROM bitacora_actividades 
            WHERE modulo = 'AUTENTICACIÓN' 
            ORDER BY id DESC LIMIT 5
        `);

        res.json({
            totalEventos,
            eventosHoy,
            logins2fa,
            loginsDirectos,
            ipsUnicas,
            ultimosAccesos
        });

    } catch (err) {
        console.error('Error al obtener estadísticas de auditoría:', err);
        res.status(500).json({ error: 'Error al obtener estadísticas de auditoría.' });
    }
});

module.exports = router;
