const express = require('express');
const pool = require('../config/db');
const requireAuth = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

// Mapeo oficial de las tablas en los módulos del Sistema Integrado
const MODULOS_ERP = [
    {
        id: 'seguridad',
        nombre: '1. SEGURIDAD & AUDITORÍA',
        tablas: ['usuarios', 'roles', 'permisos', 'roles_permisos', 'personas', 'usuarios_ips_confiables', 'bitacora_actividades']
    },
    {
        id: 'organizacion',
        nombre: '2. ESTRUCTURA ORGANIZACIONAL & SEDES',
        tablas: ['empresas', 'sedes_filiales', 'almacenes']
    },
    {
        id: 'materiales',
        nombre: '3. MATERIALES & CATÁLOGO MAESTRO',
        tablas: ['categorias', 'marcas', 'unidades_medida', 'grupos_materiales', 'productos', 'stock_por_almacen']
    },
    {
        id: 'compras',
        nombre: '4. PROVEEDORES, COMPRAS & IMPORTACIONES',
        tablas: ['proveedores', 'requerimientos', 'detalle_requerimiento', 'ordenes_compra', 'detalle_orden_compra', 'importaciones_dua', 'importaciones_dua_items']
    },
    {
        id: 'almacen',
        nombre: '5. ALMACÉN, KARDEX & TRASLADOS',
        tablas: ['movimientos_inventario', 'transferencias_filiales', 'detalle_transferencia', 'guias_remision']
    },
    {
        id: 'ventas',
        nombre: '6. VENTAS, COTIZACIONES & CRÉDITOS',
        tablas: ['clientes', 'cotizaciones', 'detalle_cotizacion', 'ventas', 'detalle_venta', 'cuentas_por_cobrar', 'pagos_cuentas_cobrar']
    },
    {
        id: 'tesoreria',
        nombre: '7. TESORERÍA & CAJAS',
        tablas: ['caja_sesiones', 'caja_movimientos']
    }
];

// GET /api/tablas - Lista las 28 tablas del avance con su total de registros
router.get('/', async (req, res) => {
    try {
        const [tablesRows] = await pool.query('SHOW TABLES;');
        const dbTables = tablesRows.map(r => Object.values(r)[0]);

        const modulosConConteo = [];

        for (const mod of MODULOS_ERP) {
            const tablasInfo = [];
            for (const t of mod.tablas) {
                if (dbTables.includes(t)) {
                    const [countRes] = await pool.query(`SELECT COUNT(*) AS total FROM \`${t}\``);
                    tablasInfo.push({
                        nombre: t,
                        total_filas: countRes[0]?.total || 0,
                        existe: true
                    });
                }
            }
            modulosConConteo.push({
                id: mod.id,
                nombre: mod.nombre,
                tablas: tablasInfo
            });
        }

        res.json({
            ok: true,
            total_tablas: dbTables.length,
            modulos: modulosConConteo
        });

    } catch (err) {
        console.error('Error al listar tablas:', err);
        res.status(500).json({ error: 'Error al consultar las tablas de la base de datos.' });
    }
});

// GET /api/tablas/:nombre - Retorna la estructura y datos de una tabla específica
router.get('/:nombre', async (req, res) => {
    const tablaNombre = req.params.nombre;

    // Validación de seguridad para evitar SQL Injection en nombre de tabla
    const [tablesRows] = await pool.query('SHOW TABLES;');
    const dbTables = tablesRows.map(r => Object.values(r)[0]);

    if (!dbTables.includes(tablaNombre)) {
        return res.status(404).json({ error: `La tabla "${tablaNombre}" no existe en la base de datos.` });
    }

    try {
        const [columns] = await pool.query(`DESCRIBE \`${tablaNombre}\``);
        const [rows] = await pool.query(`SELECT * FROM \`${tablaNombre}\` ORDER BY 1 DESC LIMIT 100`);

        res.json({
            tabla: tablaNombre,
            columnas: columns.map(c => ({
                campo: c.Field,
                tipo: c.Type,
                nulo: c.Null,
                llave: c.Key,
                defecto: c.Default,
                extra: c.Extra
            })),
            total_filas: rows.length,
            datos: rows
        });

    } catch (err) {
        console.error(`Error al consultar datos de ${tablaNombre}:`, err);
        res.status(500).json({ error: `Error al leer los datos de la tabla ${tablaNombre}.` });
    }
});

module.exports = router;
