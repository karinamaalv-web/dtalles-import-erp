const express = require('express');
const requireAuth = require('../middleware/auth');
const emailService = require('../services/email.service');
const { registrarBitacora } = require('../config/auditoria');
const pool = require('../config/db');

const router = express.Router();
router.use(requireAuth);

// GET /api/notificaciones/historial
router.get('/historial', (req, res) => {
    res.json(emailService.obtenerHistorial());
});

// GET /api/notificaciones/config
router.get('/config', (req, res) => {
    res.json(emailService.obtenerConfiguracion());
});

// POST /api/notificaciones/config
router.post('/config', async (req, res) => {
    try {
        const nuevaConfig = req.body;
        const configGuardada = emailService.guardarConfiguracion(nuevaConfig);

        try {
            await registrarBitacora(
                req.session?.usuario?.id || 1,
                'CONFIGURACION_NOTIFICACIONES_ACTUALIZADA',
                'Se actualizó la lista de colaboradores destinatarios de alertas por correo'
            );
        } catch (e) {}

        res.json({ ok: true, mensaje: 'Configuración de alertas guardada exitosamente.', config: configGuardada });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/notificaciones/enviar-alerta-stock (Disparo manual desde alertas-stock.html)
router.post('/enviar-alerta-stock', async (req, res) => {
    try {
        let { productos, destinatarios } = req.body;

        // Si no vienen productos en el body, consultarlos de la base de datos
        if (!productos || productos.length === 0) {
            try {
                const [rows] = await pool.query(`
                    SELECT p.id, p.codigo, p.nombre, c.nombre AS categoria, p.stock, p.stock_minimo
                    FROM productos p
                    JOIN categorias c ON c.id = p.categoria_id
                    WHERE p.estado = 1 AND p.stock <= p.stock_minimo
                    ORDER BY p.stock ASC
                `);
                productos = rows;
            } catch (dbErr) {
                console.error('Error al consultar productos para la alerta:', dbErr);
                return res.status(500).json({ error: 'No se pudieron consultar los productos reales para la alerta. Intenta nuevamente.' });
            }
        }

        if (productos.length === 0) {
            return res.status(400).json({ error: 'No hay productos en nivel crítico para alertar.' });
        }

        const resultado = await emailService.enviarAlertaStockMinimo(productos, destinatarios);

        try {
            const correoEnviado = resultado.log?.modo === 'SMTP_REAL' && resultado.log?.estado === 'ENVIADO_EXITOSO';
            await registrarBitacora({
                req,
                usuarioId: req.session?.usuarioId || req.session?.usuario?.id || null,
                personaId: req.session?.personaId || null,
                usuarioNombre: req.session?.usuarioNombre || req.session?.usuario?.nombre || 'Usuario autenticado',
                modulo: 'NOTIFICACIONES',
                accion: correoEnviado ? 'ALERTA_STOCK_CORREO_ENVIADA' : 'ALERTA_STOCK_REGISTRADA_SIN_ENVIO',
                detalles: `Alerta de stock mínimo ${correoEnviado ? 'entregada al servidor SMTP' : 'registrada sin envío de correo'} para ${productos.length} productos. Destinatarios: ${(resultado.log?.destinatarios || destinatarios || []).join(', ')}`
            });
        } catch (e) {}

        res.json(resultado);
    } catch (err) {
        console.error('Error al enviar alerta de stock:', err);
        res.status(500).json({ error: err.message || 'Error al enviar alerta por correo' });
    }
});

// POST /api/notificaciones/enviar-alerta-despachos (Disparo manual desde envios.html)
router.post('/enviar-alerta-despachos', async (req, res) => {
    try {
        let { envios, destinatarios } = req.body;

        if (!envios || envios.length === 0) {
            try {
                const [rows] = await pool.query(`
                    SELECT id, codigo_rastreo_shalom, destinatario_nombre, ciudad_destino, 
                           agencia_destino_nombre, cantidad_bultos, fecha_emision,
                           TIMESTAMPDIFF(HOUR, fecha_emision, NOW()) AS horas_transcurridas
                    FROM envios_shalom 
                    WHERE estado_envio = 'EN_TRANSITO_NACIONAL'
                `);
                envios = rows;
            } catch (dbErr) {
                console.error('Error al consultar despachos para la alerta:', dbErr);
                return res.status(500).json({ error: 'No se pudieron consultar los despachos reales para la alerta. Intenta nuevamente.' });
            }
        }

        if (envios.length === 0) {
            return res.status(400).json({ error: 'No se encontraron despachos demorados para alertar.' });
        }

        const resultado = await emailService.enviarAlertaRetrasosDespacho(envios, destinatarios);

        try {
            const correoEnviado = resultado.log?.modo === 'SMTP_REAL' && resultado.log?.estado === 'ENVIADO_EXITOSO';
            await registrarBitacora({
                req,
                usuarioId: req.session?.usuarioId || req.session?.usuario?.id || null,
                personaId: req.session?.personaId || null,
                usuarioNombre: req.session?.usuarioNombre || req.session?.usuario?.nombre || 'Usuario autenticado',
                modulo: 'NOTIFICACIONES',
                accion: correoEnviado ? 'ALERTA_DESPACHOS_CORREO_ENVIADA' : 'ALERTA_DESPACHOS_REGISTRADA_SIN_ENVIO',
                detalles: `Alerta de demoras logísticas ${correoEnviado ? 'entregada al servidor SMTP' : 'registrada sin envío de correo'} para ${envios.length} despachos. Destinatarios: ${(resultado.log?.destinatarios || destinatarios || []).join(', ')}`
            });
        } catch (e) {}

        res.json(resultado);
    } catch (err) {
        console.error('Error al enviar alerta de despachos:', err);
        res.status(500).json({ error: err.message || 'Error al enviar alerta por correo' });
    }
});

// POST /api/notificaciones/test-smtp
router.post('/test-smtp', async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) {
            return res.status(400).json({ error: 'Ingresa un correo destinatario para la prueba.' });
        }

        const resultado = await emailService.enviarCorreoTest(email);
        res.json(resultado);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/notificaciones/preview-html/:tipo - Usa los productos actuales sin generar envíos.
router.get('/preview-html/:tipo', async (req, res) => {
    try {
        const { tipo } = req.params;
        let html = '';
        if (tipo === 'stock' || tipo === 'stock-minimo') {
            const [productos] = await pool.query(`
                SELECT p.id, p.codigo, p.nombre, c.nombre AS categoria, p.stock, p.stock_minimo
                FROM productos p
                JOIN categorias c ON c.id = p.categoria_id
                WHERE p.estado = 1 AND p.stock <= p.stock_minimo
                ORDER BY p.stock ASC
            `);
            const textoHtml = value => String(value ?? '').replace(/[&<>"']/g, character => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[character]));
            const productosVista = productos.map(producto => ({
                ...producto,
                codigo: textoHtml(producto.codigo),
                nombre: textoHtml(producto.nombre),
                categoria: textoHtml(producto.categoria)
            }));
            html = productos.length
                ? emailService.generarHtmlStockMinimo(productosVista)
                : '<h3>Alerta de stock</h3><p>No hay productos activos que requieran reposición en esta consulta.</p>';
        } else {
            html = '<div style="padding:24px;font-family:sans-serif"><h2>Alerta de despachos</h2><p>Los datos del reporte se completan con los despachos seleccionados al generar la notificación.</p></div>';
        }
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.send(html);
    } catch (err) {
        console.error('Error al consultar datos de la vista previa:', err);
        res.status(500).send('No se pudieron consultar los datos reales para la vista previa. Intenta nuevamente.');
    }
});

module.exports = router;