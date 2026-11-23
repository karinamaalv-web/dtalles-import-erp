const express = require('express');
const pool = require('../config/db');
const requireAuth = require('../middleware/auth');
const { registrarBitacora } = require('../config/auditoria');

const router = express.Router();
router.use(requireAuth);

// GET /api/requerimientos
router.get('/', async (req, res) => {
    try {
        const [requerimientos] = await pool.query(`
            SELECT r.*,
                   r.codigo_req AS codigo,
                   r.sede AS filial_origen,
                   u.nombre_completo AS usuario_nombre,
                   u.nombre_completo AS solicitante,
                   (SELECT COUNT(*) FROM detalle_requerimiento dr WHERE dr.requerimiento_id = r.id) AS total_items,
                   (SELECT COALESCE(SUM(dr.cantidad_requerida), 0) FROM detalle_requerimiento dr WHERE dr.requerimiento_id = r.id) AS total_unidades
            FROM requerimientos r
            JOIN usuarios u ON u.id = r.usuario_id
            ORDER BY r.creado_en DESC
        `);
        res.json(requerimientos);
    } catch (err) {
        console.error('Error al obtener requerimientos:', err);
        res.status(500).json({ error: 'Error del servidor al listar los requerimientos.' });
    }
});

async function obtenerSiguienteCodigoReq(connOrPool) {
    const anio = new Date().getFullYear();
    const [rows] = await connOrPool.query('SELECT codigo_req FROM requerimientos WHERE codigo_req LIKE ?', [`REQ-${anio}-%`]);
    let maxNum = 0;
    for (const r of rows) {
        const match = r.codigo_req && r.codigo_req.match(/REQ-\d{4}-(\d+)/);
        if (match) {
            const num = parseInt(match[1], 10);
            if (num > maxNum) maxNum = num;
        }
    }
    return `REQ-${anio}-${String(maxNum + 1).padStart(4, '0')}`;
}

async function obtenerSiguienteCodigoTrf(connOrPool) {
    const anio = new Date().getFullYear();
    const [rows] = await connOrPool.query('SELECT codigo_transferencia FROM transferencias_filiales WHERE codigo_transferencia LIKE ?', [`TRF-${anio}-%`]);
    let maxNum = 0;
    for (const r of rows) {
        const match = r.codigo_transferencia && r.codigo_transferencia.match(/TRF-\d{4}-(\d+)/);
        if (match) {
            const num = parseInt(match[1], 10);
            if (num > maxNum) maxNum = num;
        }
    }
    return `TRF-${anio}-${String(maxNum + 1).padStart(5, '0')}`;
}

// GET /api/requerimientos/siguiente-codigo
router.get('/siguiente-codigo', async (req, res) => {
    try {
        const codigo = await obtenerSiguienteCodigoReq(pool);
        res.json({ codigo });
    } catch (err) {
        res.json({ codigo: 'REQ-2026-' + Date.now().toString().slice(-4) });
    }
});

// GET /api/requerimientos/:id
router.get('/:id', async (req, res) => {
    try {
        const [reqRows] = await pool.query(`
            SELECT r.*,
                   r.codigo_req AS codigo,
                   r.sede AS filial_origen,
                   u.nombre_completo AS usuario_nombre,
                   u.nombre_completo AS solicitante,
                   u.correo AS solicitante_correo
            FROM requerimientos r
            JOIN usuarios u ON u.id = r.usuario_id
            WHERE r.id = ?
        `, [req.params.id]);

        if (reqRows.length === 0) {
            return res.status(404).json({ error: 'Requerimiento no encontrado.' });
        }

        const requerimiento = reqRows[0];

        const [items] = await pool.query(`
            SELECT dr.*,
                   dr.cantidad_requerida AS cantidad,
                   dr.costo_estimado AS costo_unitario,
                   dr.subtotal_estimado AS subtotal,
                   p.codigo, p.codigo AS producto_codigo,
                   p.nombre, p.nombre AS producto_nombre,
                   p.stock, p.stock AS stock_actual_sistema,
                   p.stock AS stock_central,
                   p.costo AS costo_actual,
                   c.nombre AS categoria_nombre
            FROM detalle_requerimiento dr
            JOIN productos p ON p.id = dr.producto_id
            JOIN categorias c ON c.id = p.categoria_id
            WHERE dr.requerimiento_id = ?
            ORDER BY dr.id ASC
        `, [req.params.id]);

        res.json({
            ...requerimiento,
            items
        });
    } catch (err) {
        console.error('Error al obtener detalle del requerimiento:', err);
        res.status(500).json({ error: 'Error al consultar el requerimiento.' });
    }
});

// POST /api/requerimientos
router.post('/', async (req, res) => {
    const { codigo, codigo_req, sede, filial_origen, tipo_requerimiento, motivo, observaciones, items } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ error: 'No se puede guardar. Debes seleccionar y especificar al menos un material o producto con cantidad mayor a cero.' });
    }

    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        const codigoFinal = codigo || codigo_req || await obtenerSiguienteCodigoReq(conn);

        let totalEstimado = 0;
        const itemsValidados = [];

        for (const it of items) {
            const cant = Number(it.cantidad_requerida !== undefined ? it.cantidad_requerida : it.cantidad);
            const pId = parseInt(it.producto_id, 10);
            if (!pId || isNaN(cant) || cant <= 0) {
                continue;
            }

            const [pRows] = await conn.query('SELECT id, nombre, codigo, stock, costo FROM productos WHERE id = ?', [pId]);
            if (pRows.length === 0) continue;
            const p = pRows[0];

            const costoUnit = Number(it.costo_unitario !== undefined ? it.costo_unitario : (it.costo_estimado !== undefined ? it.costo_estimado : p.costo)) || 0;
            const subtotal = costoUnit * cant;
            totalEstimado += subtotal;

            itemsValidados.push({
                producto_id: p.id,
                cantidad_requerida: cant,
                stock_al_momento: Number(p.stock) || 0,
                costo_estimado: costoUnit,
                subtotal_estimado: subtotal,
                producto_nombre: p.nombre,
                producto_codigo: p.codigo
            });
        }

        if (itemsValidados.length === 0) {
            throw new Error('No se han ingresado cantidades válidas mayores a cero.');
        }

        const [insertReq] = await conn.query(`
            INSERT INTO requerimientos (codigo_req, usuario_id, sede, tipo_requerimiento, motivo, estado, total_estimado, observaciones)
            VALUES (?, ?, ?, ?, ?, 'PENDIENTE', ?, ?)
        `, [
            codigoFinal,
            req.session?.usuarioId || 1,
            filial_origen || sede || 'Almacén Central',
            tipo_requerimiento || 'Mercadería para Venta & Bazar',
            motivo || 'Consumo Mensual',
            totalEstimado,
            observaciones || ''
        ]);

        const reqId = insertReq.insertId;

        for (const iv of itemsValidados) {
            await conn.query(`
                INSERT INTO detalle_requerimiento (requerimiento_id, producto_id, cantidad_requerida, stock_al_momento, costo_estimado, subtotal_estimado)
                VALUES (?, ?, ?, ?, ?, ?)
            `, [
                reqId,
                iv.producto_id,
                iv.cantidad_requerida,
                iv.stock_al_momento,
                iv.costo_estimado,
                iv.subtotal_estimado
            ]);
        }

        await conn.commit();

        await registrarBitacora({
            req,
            usuarioId: req.session?.usuarioId,
            personaId: req.session?.personaId,
            usuarioNombre: req.session?.usuarioNombre,
            modulo: 'COMPRAS_REQUERIMIENTOS',
            accion: 'REQUERIMIENTO_CREADO',
            detalles: 'Requerimiento ' + codigoFinal + ' creado con ' + itemsValidados.length + ' materiales solicitados (' + (tipo_requerimiento || 'Mercadería') + ' - Motivo: ' + (motivo || 'Consumo Mensual') + ') · Total Est: S/ ' + totalEstimado.toFixed(2)
        });

        res.status(201).json({
            ok: true,
            id: reqId,
            codigo: codigoFinal,
            codigo_req: codigoFinal,
            mensaje: 'Requerimiento ' + codigoFinal + ' registrado exitosamente.',
            total_items: itemsValidados.length,
            total_estimado: totalEstimado
        });

    } catch (err) {
        await conn.rollback();
        console.error('Error al registrar requerimiento:', err);
        res.status(400).json({ error: err.message || 'Error al grabar el requerimiento de materiales.' });
    } finally {
        conn.release();
    }
});

// Handler unificado para cambiar estado (PUT y PATCH)
const cambiarEstadoRequerimientoHandler = async (req, res) => {
    const { estado, observaciones } = req.body;
    const estadoUpper = (estado || '').toUpperCase();
    const estadosValidos = ['PENDIENTE', 'REGISTRADA', 'APROBADO', 'APROBADA', 'RECHAZADO', 'RECHAZADA', 'ATENDIDO', 'ATENDIDA', 'ANULADO'];

    if (!estadosValidos.includes(estadoUpper)) {
        return res.status(400).json({ error: 'Estado de requerimiento no válido.' });
    }

    const estadoFinal = estadoUpper.startsWith('APROB') ? 'APROBADO' :
                        estadoUpper.startsWith('RECH') ? 'RECHAZADO' :
                        estadoUpper.startsWith('ATEND') ? 'ATENDIDO' :
                        estadoUpper.startsWith('PEND') ? 'PENDIENTE' : estadoUpper;

    try {
        const [reqRows] = await pool.query('SELECT * FROM requerimientos WHERE id = ?', [req.params.id]);
        if (reqRows.length === 0) return res.status(404).json({ error: 'Requerimiento no encontrado.' });
        const requerimiento = reqRows[0];

        if (requerimiento.estado === 'ATENDIDO' && estadoFinal !== 'ATENDIDO') {
            return res.status(400).json({ error: 'Este requerimiento ya fue atendido e ingresado al almacén.' });
        }

        await pool.query('UPDATE requerimientos SET estado = ?, observaciones = COALESCE(?, observaciones) WHERE id = ?', [
            estadoFinal,
            observaciones || null,
            req.params.id
        ]);

        await registrarBitacora({
            req,
            usuarioId: req.session?.usuarioId,
            personaId: req.session?.personaId,
            usuarioNombre: req.session?.usuarioNombre,
            modulo: 'COMPRAS_REQUERIMIENTOS',
            accion: 'REQUERIMIENTO_' + estadoFinal,
            detalles: 'Requerimiento ' + requerimiento.codigo_req + ' marcado como ' + estadoFinal + ' por ' + (req.session?.usuarioNombre || 'Administrador')
        });

        res.json({ ok: true, mensaje: 'Requerimiento ' + requerimiento.codigo_req + ' actualizado a ' + estadoFinal + '.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error al cambiar estado del requerimiento.' });
    }
};

router.put('/:id/estado', cambiarEstadoRequerimientoHandler);
router.patch('/:id/estado', cambiarEstadoRequerimientoHandler);

// POST /api/requerimientos/:id/atender-transferencia (Despacho y Transferencia Inter-Sedes de Almacén Breña a Tiendas)
router.post('/:id/atender-transferencia', async (req, res) => {
    const { chofer_transporte, observaciones_despacho, numero_guia } = req.body;

    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        const [reqRows] = await conn.query('SELECT * FROM requerimientos WHERE id = ? FOR UPDATE', [req.params.id]);
        if (reqRows.length === 0) throw new Error('Requerimiento no encontrado.');
        const requerimiento = reqRows[0];

        if (requerimiento.estado === 'ATENDIDO') {
            throw new Error('Este requerimiento ya ha sido atendido y despachado previamente.');
        }

        const [items] = await conn.query('SELECT * FROM detalle_requerimiento WHERE requerimiento_id = ?', [req.params.id]);
        if (items.length === 0) throw new Error('El requerimiento no contiene materiales para transferir.');

        // Determinar filial destino
        let filialDestinoId = 2; // Default Tienda Jr. Cusco
        let almacenDestinoId = 9;
        let puntoLlegada = 'Jr. Cusco Nro. 626 Int. E38, Barrios Altos (Mesa Redonda)';

        const sedeNombre = (requerimiento.sede || '').toLowerCase();
        if (sedeNombre.includes('andahuaylas')) {
            filialDestinoId = 3;
            almacenDestinoId = 10;
            puntoLlegada = 'Jr. Andahuaylas Nro. 284, Barrios Altos';
        } else if (sedeNombre.includes('cusco')) {
            filialDestinoId = 2;
            almacenDestinoId = 9;
            puntoLlegada = 'Jr. Cusco Nro. 626 Int. E38, Barrios Altos (Mesa Redonda)';
        }

        // Generar correlativo TRF seguro
        const codigoTrf = await obtenerSiguienteCodigoTrf(conn);
        const numGuiaTraslado = numero_guia || `GRT-001-${codigoTrf.split('-').pop()}`;

        // Insertar en transferencias_filiales
        const [trfInsert] = await conn.query(`
            INSERT INTO transferencias_filiales (
                codigo_transferencia, requerimiento_origen_id,
                almacen_origen_id, almacen_destino_id,
                filial_origen_id, filial_destino_id,
                punto_partida, punto_llegada,
                numero_guia_traslado, fecha_despacho, fecha_recepcion,
                estado, observaciones
            ) VALUES (?, ?, 1, ?, 1, ?, 'Av. España Nro. 782, Breña (Almacén Central)', ?, ?, CURRENT_DATE, CURRENT_DATE, 'RECEPCIONADO', ?)
        `, [
            codigoTrf,
            requerimiento.id,
            almacenDestinoId,
            filialDestinoId,
            puntoLlegada,
            numGuiaTraslado,
            observaciones_despacho || `Atención Requerimiento ${requerimiento.codigo_req} - Chofer: ${chofer_transporte || 'Movilidad Interna D\'Talles'}`
        ]);

        const trfId = trfInsert.insertId;
        const itemsDespachados = [];

        for (const item of items) {
            const [pRows] = await conn.query('SELECT * FROM productos WHERE id = ? FOR UPDATE', [item.producto_id]);
            if (pRows.length === 0) continue;
            const prod = pRows[0];

            const cantTransferida = Number(item.cantidad_requerida);
            const costoUnit = Number(prod.costo) || Number(item.costo_estimado) || 0;

            // Insertar detalle de transferencia
            await conn.query(`
                INSERT INTO detalle_transferencia (
                    transferencia_id, producto_id, cantidad_despachada, cantidad_recibida, costo_unitario
                ) VALUES (?, ?, ?, ?, ?)
            `, [
                trfId,
                prod.id,
                cantTransferida,
                cantTransferida,
                costoUnit
            ]);

            // Registrar salida por transferencia en Almacén Central Breña
            const motivoKardexSalida = `Transferencia Inter-Sedes ${codigoTrf} -> ${requerimiento.sede} (Req: ${requerimiento.codigo_req})`;
            await conn.query(`
                INSERT INTO movimientos_inventario (producto_id, tipo, motivo, cantidad, monto)
                VALUES (?, 'Salida', ?, ?, ?)
            `, [
                prod.id,
                motivoKardexSalida,
                cantTransferida,
                cantTransferida * costoUnit
            ]);

            itemsDespachados.push({
                codigo: prod.codigo,
                nombre: prod.nombre,
                cantidad: cantTransferida,
                costo: costoUnit,
                subtotal: cantTransferida * costoUnit
            });
        }

        // Marcar requerimiento como ATENDIDO
        await conn.query("UPDATE requerimientos SET estado = 'ATENDIDO' WHERE id = ?", [req.params.id]);

        await conn.commit();

        await registrarBitacora({
            req,
            usuarioId: req.session?.usuarioId,
            personaId: req.session?.personaId,
            usuarioNombre: req.session?.usuarioNombre,
            modulo: 'TRANSFERENCIAS_INTERSEDES',
            accion: 'TRANSFERENCIA_REQUERIMIENTO_ATENDIDO',
            detalles: `Requerimiento ${requerimiento.codigo_req} atendido. Transferencia ${codigoTrf} emitida con ${itemsDespachados.length} productos hacia ${requerimiento.sede}`
        });

        res.json({
            ok: true,
            codigo_transferencia: codigoTrf,
            numero_guia: numGuiaTraslado,
            mensaje: `¡Requerimiento ${requerimiento.codigo_req} atendido exitosamente! Transferencia ${codigoTrf} registrada hacia ${requerimiento.sede}.`,
            transferencia: {
                id: trfId,
                codigo: codigoTrf,
                guia: numGuiaTraslado,
                origen: 'Sede Central - Almacén Breña',
                destino: requerimiento.sede,
                fecha: new Date().toISOString(),
                responsable: chofer_transporte || 'Movilidad Interna D\'Talles',
                items: itemsDespachados,
                total: itemsDespachados.reduce((a, b) => a + b.subtotal, 0)
            }
        });

    } catch (err) {
        await conn.rollback();
        console.error(err);
        res.status(400).json({ error: err.message || 'Error al procesar la transferencia inter-sedes.' });
    } finally {
        conn.release();
    }
});

// Alias para transferencia desde vista de atención
router.post('/:id/transferir', async (req, res, next) => {
    req.url = `/${req.params.id}/atender-transferencia`;
    return router.handle(req, res, next);
});

// POST /api/requerimientos/:id/atender-ingreso (Para compras externas o reposición directa)
router.post('/:id/atender-ingreso', async (req, res) => {
    const { numero_guia_factura, modalidad } = req.body;

    // Si la modalidad es transferencia interna, redirigir al flujo de transferencia
    if (modalidad && modalidad.includes('TRANSFERENCIA')) {
        return router.handle(Object.assign(req, { url: `/${req.params.id}/atender-transferencia` }), res);
    }

    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        const [reqRows] = await conn.query('SELECT * FROM requerimientos WHERE id = ? FOR UPDATE', [req.params.id]);
        if (reqRows.length === 0) throw new Error('Requerimiento no encontrado.');
        const requerimiento = reqRows[0];

        if (requerimiento.estado === 'ATENDIDO') {
            throw new Error('Este requerimiento ya ha sido atendido previamente.');
        }

        const [items] = await conn.query('SELECT * FROM detalle_requerimiento WHERE requerimiento_id = ?', [req.params.id]);
        if (items.length === 0) throw new Error('El requerimiento no contiene materiales para ingresar.');

        const numeroDoc = numero_guia_factura || ('GR-' + requerimiento.codigo_req);

        for (const item of items) {
            const [pRows] = await conn.query('SELECT * FROM productos WHERE id = ? FOR UPDATE', [item.producto_id]);
            if (pRows.length === 0) continue;
            const prod = pRows[0];

            const stockAnterior = Number(prod.stock);
            const costoAnterior = Number(prod.costo);
            const cantidadIngreso = Number(item.cantidad_requerida);
            const costoCompra = Number(item.costo_estimado) || costoAnterior;
            const nuevoStock = stockAnterior + cantidadIngreso;

            const nuevoCostoPonderado = nuevoStock > 0
                ? Number((((stockAnterior * costoAnterior) + (cantidadIngreso * costoCompra)) / nuevoStock).toFixed(4))
                : costoCompra;

            await conn.query('UPDATE productos SET stock = ?, costo = ? WHERE id = ?', [
                nuevoStock,
                nuevoCostoPonderado,
                prod.id
            ]);

            const motivoKardex = 'Atención Requerimiento ' + requerimiento.codigo_req + ' (Doc: ' + numeroDoc + ')';
            await conn.query(`
                INSERT INTO movimientos_inventario (producto_id, tipo, motivo, cantidad, monto)
                VALUES (?, 'Entrada', ?, ?, ?)
            `, [
                prod.id,
                motivoKardex,
                cantidadIngreso,
                cantidadIngreso * costoCompra
            ]);
        }

        await conn.query("UPDATE requerimientos SET estado = 'ATENDIDO' WHERE id = ?", [req.params.id]);

        await conn.commit();

        await registrarBitacora({
            req,
            usuarioId: req.session?.usuarioId,
            personaId: req.session?.personaId,
            usuarioNombre: req.session?.usuarioNombre,
            modulo: 'COMPRAS_REQUERIMIENTOS',
            accion: 'REQUERIMIENTO_ATENDIDO_INGRESO',
            detalles: 'Requerimiento ' + requerimiento.codigo_req + ' atendido exitosamente. ' + items.length + ' productos ingresados al almacén bajo Doc: ' + numeroDoc
        });

        res.json({
            ok: true,
            mensaje: '¡Requerimiento ' + requerimiento.codigo_req + ' atendido! Mercadería ingresada al inventario y Kardex actualizado.'
        });

    } catch (err) {
        await conn.rollback();
        console.error(err);
        res.status(400).json({ error: err.message || 'Error al procesar la atención del requerimiento.' });
    } finally {
        conn.release();
    }
});

// GET /api/requerimientos/traslados (Listado de transferencias inter-sedes históricas y activas)
router.get('/traslados/lista', async (req, res) => {
    try {
        const [traslados] = await pool.query(`
            SELECT t.*, 
                   so.nombre_filial AS sede_origen_nombre, 
                   sd.nombre_filial AS sede_destino_nombre,
                   (SELECT COUNT(*) FROM detalle_transferencia dt WHERE dt.transferencia_id = t.id) AS total_items,
                   (SELECT COALESCE(SUM(dt.cantidad_despachada), 0) FROM detalle_transferencia dt WHERE dt.transferencia_id = t.id) AS total_unidades
            FROM transferencias_filiales t
            LEFT JOIN sedes_filiales so ON so.id = t.filial_origen_id
            LEFT JOIN sedes_filiales sd ON sd.id = t.filial_destino_id
            ORDER BY t.creado_en DESC
        `);
        res.json(traslados);
    } catch (err) {
        console.error('Error al listar traslados:', err);
        res.status(500).json({ error: 'Error al consultar transferencias inter-sedes.' });
    }
});

// POST /api/requerimientos/traslados/manual (Registro manual de transferencia entre sedes)
router.post('/traslados/manual', async (req, res) => {
    const { origen_sede, destino_sede, producto_id, cantidad, chofer } = req.body;
    if (!producto_id || !cantidad || cantidad <= 0) {
        return res.status(400).json({ error: 'Selecciona un artículo y una cantidad válida.' });
    }

    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        const [prodRows] = await conn.query('SELECT * FROM productos WHERE id = ? FOR UPDATE', [producto_id]);
        if (prodRows.length === 0) throw new Error('Producto no encontrado.');
        const prod = prodRows[0];

        const codigoTrf = await obtenerSiguienteCodigoTrf(conn);
        const numGuia = `GRT-001-${codigoTrf.split('-').pop()}`;

        const [trfInsert] = await conn.query(`
            INSERT INTO transferencias_filiales (
                codigo_transferencia, almacen_origen_id, almacen_destino_id,
                filial_origen_id, filial_destino_id,
                punto_partida, punto_llegada,
                numero_guia_traslado, fecha_despacho, fecha_recepcion,
                estado, observaciones
            ) VALUES (?, 1, 9, 1, 2, ?, ?, ?, CURRENT_DATE, CURRENT_DATE, 'RECEPCIONADO', ?)
        `, [
            codigoTrf,
            origen_sede || 'Sede Central Breña',
            destino_sede || 'Tienda Jr. Cusco',
            numGuia,
            `Transferencia Manual - Chofer: ${chofer || 'Movilidad Interna'}`
        ]);

        const trfId = trfInsert.insertId;
        const cantNum = Number(cantidad);
        const costoUnit = Number(prod.costo) || 0;

        await conn.query(`
            INSERT INTO detalle_transferencia (
                transferencia_id, producto_id, cantidad_despachada, cantidad_recibida, costo_unitario
            ) VALUES (?, ?, ?, ?, ?)
        `, [
            trfId,
            prod.id,
            cantNum,
            cantNum,
            costoUnit
        ]);

        // Registrar en Kardex
        await conn.query(`
            INSERT INTO movimientos_inventario (producto_id, tipo, motivo, cantidad, monto)
            VALUES (?, 'Salida', ?, ?, ?)
        `, [
            prod.id,
            `Transferencia Inter-Sedes ${codigoTrf} (${origen_sede} -> ${destino_sede})`,
            cantNum,
            cantNum * costoUnit
        ]);

        await conn.commit();

        await registrarBitacora({
            req,
            usuarioId: req.session?.usuarioId,
            personaId: req.session?.personaId,
            usuarioNombre: req.session?.usuarioNombre,
            modulo: 'TRANSFERENCIAS_INTERSEDES',
            accion: 'TRANSFERENCIA_MANUAL_CREADA',
            detalles: `Transferencia manual ${codigoTrf}: ${cantNum} und. de "${prod.nombre}" de ${origen_sede} a ${destino_sede}`
        });

        res.status(201).json({
            ok: true,
            codigo_transferencia: codigoTrf,
            mensaje: `Transferencia ${codigoTrf} registrada exitosamente.`
        });

    } catch (err) {
        await conn.rollback();
        console.error(err);
        res.status(400).json({ error: err.message || 'Error al emitir transferencia.' });
    } finally {
        conn.release();
    }
});

module.exports = router;

