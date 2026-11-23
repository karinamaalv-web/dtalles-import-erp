const express = require('express');
const pool = require('../config/db');
const requireAuth = require('../middleware/auth');
const { registrarBitacora } = require('../config/auditoria');

const router = express.Router();
router.use(requireAuth);

// GET /api/importaciones-dua (Listar pólizas DUA)
router.get('/', async (req, res) => {
    try {
        const { estado, q } = req.query;
        let sql = `
            SELECT d.*, 
                   (SELECT COUNT(*) FROM importaciones_dua_items WHERE dua_id = d.id) AS total_items,
                   (SELECT COALESCE(SUM(cantidad_unidades), 0) FROM importaciones_dua_items WHERE dua_id = d.id) AS total_unidades
            FROM importaciones_dua d
            WHERE 1=1
        `;
        const params = [];

        if (estado && estado !== 'TODOS') {
            sql += ` AND d.estado = ?`;
            params.push(estado);
        }

        if (q) {
            sql += ` AND (d.nro_dua LIKE ? OR d.nro_contenedor LIKE ? OR d.proveedor_origen LIKE ?)`;
            const search = `%${q}%`;
            params.push(search, search, search);
        }

        sql += ` ORDER BY d.id DESC`;

        const [duas] = await pool.query(sql, params);
        res.json(duas);
    } catch (err) {
        console.error('Error al listar DUAs:', err);
        res.status(500).json({ error: 'Error al obtener pólizas DUA.' });
    }
});

// GET /api/importaciones-dua/:id (Detalle de DUA con items y prorrateo landed cost)
router.get('/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const [duaRows] = await pool.query(`SELECT * FROM importaciones_dua WHERE id = ?`, [id]);
        if (duaRows.length === 0) {
            return res.status(404).json({ error: 'Expediente DUA no encontrado.' });
        }

        const dua = duaRows[0];
        const [items] = await pool.query(`
            SELECT di.*, p.stock AS stock_actual, p.costo AS costo_sistema_actual
            FROM importaciones_dua_items di
            LEFT JOIN productos p ON p.id = di.producto_id OR p.codigo = di.codigo_sku
            WHERE di.dua_id = ?
        `, [id]);

        dua.items = items;
        res.json(dua);
    } catch (err) {
        console.error('Error al obtener DUA:', err);
        res.status(500).json({ error: 'Error al consultar expediente DUA.' });
    }
});

// POST /api/importaciones-dua (Registrar nueva DUA y costeo Landed Cost)
router.post('/', async (req, res) => {
    const {
        nro_dua,
        nro_contenedor,
        proveedor_origen,
        pais_origen = 'China (Ningbo/Shanghai)',
        puerto_llegada = 'Callao, Perú',
        fecha_embarque,
        fecha_arribo,
        total_fob_usd,
        flete_internacional_usd = 0,
        seguro_internacional_usd = 0,
        ad_valorem_soles = 0,
        igv_aduanero_soles = 0,
        gastos_locales_soles = 0,
        tipo_cambio_aduana = 3.75,
        observaciones = '',
        items = []
    } = req.body;

    if (!nro_dua || !nro_contenedor || !proveedor_origen || !fecha_arribo || items.length === 0) {
        return res.status(400).json({ error: 'Faltan campos obligatorios o la lista de artículos está vacía.' });
    }

    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        const tc = Number(tipo_cambio_aduana) || 3.75;
        const totalFobUsd = Number(total_fob_usd);
        const fleteUsd = Number(flete_internacional_usd);
        const seguroUsd = Number(seguro_internacional_usd);
        const adValoremSoles = Number(ad_valorem_soles);
        const igvAduanaSoles = Number(igv_aduanero_soles);
        const gastosLocalesSoles = Number(gastos_locales_soles);

        // Costo Landed Total en Soles = (FOB USD + Flete USD + Seguro USD) * TC + AdValorem + GastosLocales
        const cifSoles = (totalFobUsd + fleteUsd + seguroUsd) * tc;
        const landedTotalSoles = cifSoles + adValoremSoles + gastosLocalesSoles;

        // Factor de incremento sobre FOB
        const fobTotalSoles = totalFobUsd * tc;
        const factorLanded = fobTotalSoles > 0 ? (landedTotalSoles / fobTotalSoles) : 1;

        const [duaResult] = await conn.query(`
            INSERT INTO importaciones_dua
            (nro_dua, nro_contenedor, proveedor_origen, pais_origen, puerto_llegada, fecha_embarque, fecha_arribo, total_fob_usd, flete_internacional_usd, seguro_internacional_usd, ad_valorem_soles, igv_aduanero_soles, gastos_locales_soles, tipo_cambio_aduana, costo_total_landed_soles, estado, observaciones)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'LIQUIDADO_ALMACEN', ?)
        `, [
            nro_dua.trim(),
            nro_contenedor.trim(),
            proveedor_origen.trim(),
            pais_origen.trim(),
            puerto_llegada.trim(),
            fecha_embarque || null,
            fecha_arribo,
            totalFobUsd,
            fleteUsd,
            seguroUsd,
            adValoremSoles,
            igvAduanaSoles,
            gastosLocalesSoles,
            tc,
            landedTotalSoles,
            observaciones.trim()
        ]);

        const duaId = duaResult.insertId;

        for (const it of items) {
            const fobUnitUsd = Number(it.fob_unitario_usd || 0);
            const landedUnitSoles = fobUnitUsd * tc * factorLanded;

            await conn.query(`
                INSERT INTO importaciones_dua_items
                (dua_id, producto_id, codigo_sku, descripcion, cantidad_bultos, cantidad_unidades, fob_unitario_usd, landed_cost_unitario_soles, arancel_partida)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            `, [
                duaId,
                it.producto_id || null,
                it.codigo_sku.trim(),
                it.descripcion.trim(),
                Number(it.cantidad_bultos || 1),
                Number(it.cantidad_unidades || 1),
                fobUnitUsd,
                landedUnitSoles,
                it.arancel_partida || '9617.00.00.00'
            ]);
        }

        await conn.commit();

        registrarBitacora({
            usuario_id: req.usuario?.id || 1,
            usuario_nombre: req.usuario?.nombre || 'Administrador',
            accion: 'REGISTRO_IMPORTACION_DUA',
            detalles: `Liquidación DUA ${nro_dua} (Contenedor ${nro_contenedor}) por Landed Cost S/ ${landedTotalSoles.toFixed(2)}`,
            ip: req.ip || '127.0.0.1'
        });

        res.status(201).json({
            mensaje: 'Expediente DUA y liquidación Landed Cost registrados con éxito.',
            id: duaId,
            landed_total_soles: landedTotalSoles
        });
    } catch (err) {
        await conn.rollback();
        console.error('Error al registrar DUA:', err);
        res.status(500).json({ error: 'Error al registrar expediente DUA.' });
    } finally {
        conn.release();
    }
});

module.exports = router;
