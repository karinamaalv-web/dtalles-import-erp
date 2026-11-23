const express = require('express');
const pool = require('../config/db');
const requireAuth = require('../middleware/auth');
const { registrarBitacora } = require('../config/auditoria');
const shalomService = require('../services/shalom.service');

const router = express.Router();
router.use(requireAuth);

// Helper para crear tabla si no existe
let tablaVerificada = false;
async function verificarTablaEnvios() {
    if (tablaVerificada) return;
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS envios_shalom (
                id INT AUTO_INCREMENT PRIMARY KEY,
                venta_id INT NULL,
                numero_comprobante VARCHAR(30) NULL,
                guia_remision_remitente VARCHAR(30) NULL,
                codigo_rastreo_shalom VARCHAR(50) NOT NULL,
                clave_recojo_seguridad VARCHAR(10) NULL,
                modalidad_pago ENUM('PAGO_EN_DESTINO', 'PAGADO_EN_ORIGEN') DEFAULT 'PAGO_EN_DESTINO',
                costo_envio_flete DECIMAL(10,2) DEFAULT 0.00,
                agencia_origen VARCHAR(100) DEFAULT 'LIMA - CENTRAL LA VICTORIA / 28 DE JULIO',
                departamento_destino VARCHAR(60) NOT NULL,
                ciudad_destino VARCHAR(60) NOT NULL,
                agencia_destino_nombre VARCHAR(150) NOT NULL,
                destinatario_nombre VARCHAR(200) NOT NULL,
                destinatario_tipo_doc VARCHAR(10) DEFAULT 'DNI',
                destinatario_numero_doc VARCHAR(20) NOT NULL,
                destinatario_telefono VARCHAR(20) NOT NULL,
                cantidad_bultos INT DEFAULT 1,
                peso_kg_estimado DECIMAL(8,2) DEFAULT 5.00,
                descripcion_contenido VARCHAR(255) DEFAULT 'MENAJE Y REGALOS (FRAGIL)',
                estado_envio VARCHAR(50) DEFAULT 'REGISTRADO_SISTEMA',
                fecha_emision DATETIME DEFAULT CURRENT_TIMESTAMP,
                fecha_entrega DATETIME NULL,
                observaciones TEXT NULL
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
        `);
        tablaVerificada = true;
    } catch (err) {
        console.warn('Nota: verificación de tabla envios_shalom:', err.message);
    }
}

// Datos de respaldo en memoria si la BD no está levantada
const memoriaEnvios = [
    {
        id: 1,
        numero_comprobante: 'B001-000512',
        guia_remision_remitente: 'T001-000084',
        codigo_rastreo_shalom: 'SHL-AQP-883921',
        clave_recojo_seguridad: '4920',
        modalidad_pago: 'PAGO_EN_DESTINO',
        costo_envio_flete: 22.00,
        agencia_origen: 'LIMA - CENTRAL 28 DE JULIO',
        departamento_destino: 'Arequipa',
        ciudad_destino: 'Arequipa',
        agencia_destino_nombre: 'Shalom Arequipa - Av. Parra 320 / Parque Industrial',
        destinatario_nombre: 'Bazar & Novedades Arequipa E.I.R.L.',
        destinatario_tipo_doc: 'RUC',
        destinatario_numero_doc: '20492817263',
        destinatario_telefono: '958472910',
        cantidad_bultos: 3,
        peso_kg_estimado: 14.50,
        descripcion_contenido: '3 CAJAS MENAJE TAZAS CERÁMICA (FRÁGIL)',
        estado_envio: 'EN_TRANSITO_NACIONAL',
        fecha_emision: new Date(Date.now() - 14 * 60 * 60 * 1000).toISOString()
    },
    {
        id: 2,
        numero_comprobante: 'F001-000145',
        guia_remision_remitente: 'T001-000085',
        codigo_rastreo_shalom: 'SHL-TRU-452109',
        clave_recojo_seguridad: '7183',
        modalidad_pago: 'PAGADO_EN_ORIGEN',
        costo_envio_flete: 18.00,
        agencia_origen: 'LIMA - CENTRAL 28 DE JULIO',
        departamento_destino: 'La Libertad',
        ciudad_destino: 'Trujillo',
        agencia_destino_nombre: 'Shalom Trujillo - Av. América Sur 1240',
        destinatario_nombre: 'Comercializadora El Porvenir S.A.C.',
        destinatario_tipo_doc: 'RUC',
        destinatario_numero_doc: '20601948271',
        destinatario_telefono: '944812304',
        cantidad_bultos: 2,
        peso_kg_estimado: 8.00,
        descripcion_contenido: '2 CAJAS TERMOS DE ACERO & ADORNOS',
        estado_envio: 'LLEGO_AGENCIA_DESTINO',
        fecha_emision: new Date(Date.now() - 28 * 60 * 60 * 1000).toISOString()
    },
    {
        id: 3,
        numero_comprobante: 'B001-000508',
        guia_remision_remitente: 'T001-000083',
        codigo_rastreo_shalom: 'SHL-HYO-319842',
        clave_recojo_seguridad: '9031',
        modalidad_pago: 'PAGO_EN_DESTINO',
        costo_envio_flete: 15.00,
        agencia_origen: 'LIMA - CENTRAL 28 DE JULIO',
        departamento_destino: 'Junín',
        ciudad_destino: 'Huancayo',
        agencia_destino_nombre: 'Shalom Huancayo - Av. Ferrocarril 850',
        destinatario_nombre: 'María Elena Quispe Rojas',
        destinatario_tipo_doc: 'DNI',
        destinatario_numero_doc: '43928104',
        destinatario_telefono: '964829104',
        cantidad_bultos: 1,
        peso_kg_estimado: 4.20,
        descripcion_contenido: '1 CAJA JUEGO DE TAZAS CAFÉ',
        estado_envio: 'ENTREGADO_A_CLIENTE',
        fecha_emision: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString()
    }
];

// GET /api/envios/shalom/agencias
router.get('/agencias', (req, res) => {
    res.json(shalomService.listarAgencias());
});

// GET /api/envios/shalom (Listado general de despachos)
router.get('/', async (req, res) => {
    await verificarTablaEnvios();
    try {
        const [rows] = await pool.query(`
            SELECT * FROM envios_shalom 
            ORDER BY id DESC
        `);

        if (rows && rows.length > 0) {
            return res.json(rows);
        }
        return res.json(memoriaEnvios);
    } catch (err) {
        return res.json(memoriaEnvios);
    }
});

// POST /api/envios/shalom/crear (Genera la guía e integra con Shalom)
router.post('/crear', async (req, res) => {
    await verificarTablaEnvios();
    try {
        const datos = req.body;

        if (!datos.destinatario_nombre || !datos.destinatario_numero_doc || !datos.ciudad_destino) {
            return res.status(400).json({ error: 'Nombre de destinatario, documento y ciudad de destino son obligatorios.' });
        }

        // Llamar al servicio Shalom (Genera tracking code, clave de seguridad y guía)
        const resultadoShalom = await shalomService.crearGuiaEncomienda(datos);

        const nuevoEnvio = {
            venta_id: datos.venta_id || null,
            numero_comprobante: datos.numero_comprobante || `VTA-${Math.floor(1000 + Math.random() * 9000)}`,
            guia_remision_remitente: datos.guia_remision_remitente || `T001-0000${Math.floor(10 + Math.random() * 90)}`,
            codigo_rastreo_shalom: resultadoShalom.codigo_rastreo,
            clave_recojo_seguridad: resultadoShalom.clave_seguridad,
            modalidad_pago: datos.modalidad_pago || 'PAGO_EN_DESTINO',
            costo_envio_flete: parseFloat(datos.costo_envio_flete) || 18.00,
            agencia_origen: resultadoShalom.agencia_origen,
            departamento_destino: resultadoShalom.departamento_destino,
            ciudad_destino: resultadoShalom.ciudad_destino,
            agencia_destino_nombre: resultadoShalom.agencia_destino,
            destinatario_nombre: datos.destinatario_nombre,
            destinatario_tipo_doc: datos.destinatario_tipo_doc || 'DNI',
            destinatario_numero_doc: datos.destinatario_numero_doc,
            destinatario_telefono: datos.destinatario_telefono || '999999999',
            cantidad_bultos: parseInt(datos.cantidad_bultos) || 1,
            peso_kg_estimado: parseFloat(datos.peso_kg_estimado) || 5.0,
            descripcion_contenido: datos.descripcion_contenido || 'MENAJE Y REGALOS (FRAGIL)',
            estado_envio: 'REGISTRADO_SISTEMA',
            fecha_emision: new Date().toISOString(),
            observaciones: datos.observaciones || ''
        };

        try {
            const [ins] = await pool.query(`
                INSERT INTO envios_shalom 
                (venta_id, numero_comprobante, guia_remision_remitente, codigo_rastreo_shalom, clave_recojo_seguridad, 
                 modalidad_pago, costo_envio_flete, agencia_origen, departamento_destino, ciudad_destino, 
                 agencia_destino_nombre, destinatario_nombre, destinatario_tipo_doc, destinatario_numero_doc, 
                 destinatario_telefono, cantidad_bultos, peso_kg_estimado, descripcion_contenido, estado_envio, observaciones)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `, [
                nuevoEnvio.venta_id, nuevoEnvio.numero_comprobante, nuevoEnvio.guia_remision_remitente,
                nuevoEnvio.codigo_rastreo_shalom, nuevoEnvio.clave_recojo_seguridad, nuevoEnvio.modalidad_pago,
                nuevoEnvio.costo_envio_flete, nuevoEnvio.agencia_origen, nuevoEnvio.departamento_destino,
                nuevoEnvio.ciudad_destino, nuevoEnvio.agencia_destino_nombre, nuevoEnvio.destinatario_nombre,
                nuevoEnvio.destinatario_tipo_doc, nuevoEnvio.destinatario_numero_doc, nuevoEnvio.destinatario_telefono,
                nuevoEnvio.cantidad_bultos, nuevoEnvio.peso_kg_estimado, nuevoEnvio.descripcion_contenido,
                nuevoEnvio.estado_envio, nuevoEnvio.observaciones
            ]);
            nuevoEnvio.id = ins.insertId;
        } catch (dbErr) {
            nuevoEnvio.id = memoriaEnvios.length + 1;
            memoriaEnvios.unshift(nuevoEnvio);
        }

        // Registrar en auditoría
        try {
            await registrarBitacora(
                req.session?.usuario?.id || 1,
                'ENVIO_SHALOM_CREADO',
                `Guía Shalom generada: ${resultadoShalom.codigo_rastreo} para ${nuevoEnvio.destinatario_nombre} (${nuevoEnvio.ciudad_destino})`
            );
        } catch (e) {}

        res.status(201).json({
            ok: true,
            mensaje: 'Guía de Encomienda generada con éxito en Shalom.',
            envio: nuevoEnvio,
            shalom: resultadoShalom
        });
    } catch (err) {
        console.error('Error al registrar envío Shalom:', err);
        res.status(500).json({ error: err.message || 'Error al procesar guía con Shalom' });
    }
});

// GET /api/envios/shalom/tracking/:codigo (Rastreo en tiempo real)
router.get('/tracking/:codigo', async (req, res) => {
    try {
        const { codigo } = req.params;
        const tracking = await shalomService.consultarTracking(codigo);
        res.json(tracking);
    } catch (err) {
        res.status(500).json({ error: 'No se pudo consultar el tracking de Shalom.' });
    }
});

module.exports = router;
