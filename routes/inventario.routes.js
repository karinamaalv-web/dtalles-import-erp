const express = require('express');
const pool = require('../config/db');
const requireAuth = require('../middleware/auth');
const { registrarBitacora } = require('../config/auditoria');

const router = express.Router();
router.use(requireAuth);

// GET /api/inventario/movimientos (Lista general de movimientos recientes)
router.get('/movimientos', async (req, res) => {
    try {
        const [movimientos] = await pool.query(`
            SELECT m.*, p.nombre AS producto_nombre, p.codigo AS producto_codigo
            FROM movimientos_inventario m
            JOIN productos p ON p.id = m.producto_id
            ORDER BY m.fecha DESC
            LIMIT 200
        `);
        res.json(movimientos);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error al obtener los movimientos de almacén.' });
    }
});

// GET /api/inventario/kardex/:productoId (Historial y trazabilidad de Kardex por SKU)
router.get('/kardex/:productoId', async (req, res) => {
    const { productoId } = req.params;
    try {
        const [prodRows] = await pool.query(
            `SELECT p.*, c.nombre AS categoria_nombre 
             FROM productos p 
             JOIN categorias c ON c.id = p.categoria_id 
             WHERE p.id = ?`,
            [productoId]
        );
        const producto = prodRows[0];
        if (!producto) {
            return res.status(404).json({ error: 'Producto no encontrado.' });
        }

        const [movs] = await pool.query(
            `SELECT id, tipo, motivo, cantidad, monto, fecha 
             FROM movimientos_inventario 
             WHERE producto_id = ? 
             ORDER BY fecha ASC, id ASC`,
            [productoId]
        );

        let listaMovimientos = [...movs];
        const tieneAjuste = listaMovimientos.some(m => m.tipo === 'Ajuste');

        // Si no hay un ajuste que redefina el stock y el producto tiene existencias iniciales,
        // calcular y agregar el movimiento de apertura inicial
        if (!tieneAjuste) {
            const ent = listaMovimientos.filter(m => m.tipo === 'Entrada').reduce((a, b) => a + Number(b.cantidad), 0);
            const sal = listaMovimientos.filter(m => m.tipo === 'Salida').reduce((a, b) => a + Number(b.cantidad), 0);
            const saldoInicial = Number(producto.stock) + sal - ent;

            if (saldoInicial > 0 && (listaMovimientos.length === 0 || !listaMovimientos[0].motivo.includes('Importación'))) {
                listaMovimientos.unshift({
                    id: 'INI-' + producto.id,
                    tipo: 'Entrada',
                    motivo: 'Inventario Inicial / Saldo de Apertura',
                    cantidad: saldoInicial,
                    monto: saldoInicial * Number(producto.costo),
                    fecha: producto.creado_en || '2026-08-25T08:00:00.000Z'
                });
            }
        }

        // Calcular saldos cronológicos progresivos
        let saldoAcumulado = 0;
        const movimientosKardex = listaMovimientos.map(m => {
            const esEntrada = m.tipo === 'Entrada';
            const esSalida = m.tipo === 'Salida';
            
            if (esEntrada) {
                saldoAcumulado += Number(m.cantidad);
            } else if (esSalida) {
                saldoAcumulado -= Number(m.cantidad);
            } else { // Ajuste
                saldoAcumulado = Number(m.cantidad);
            }

            const costoUnitario = Number(producto.costo) || 0;
            const valorTotalSaldo = saldoAcumulado * costoUnitario;

            return {
                id: m.id,
                fecha: m.fecha,
                tipo: m.tipo,
                motivo: m.motivo,
                cantidadEntrada: esEntrada ? Number(m.cantidad) : 0,
                cantidadSalida: esSalida ? Number(m.cantidad) : 0,
                costoUnitario,
                montoOperacion: Number(m.monto),
                saldoFisico: saldoAcumulado,
                saldoValorizado: valorTotalSaldo
            };
        });

        res.json({
            producto,
            movimientos: movimientosKardex.reverse(), // Mostrar más recientes primero en tabla
            resumen: {
                stockActual: producto.stock,
                costoUnitario: producto.costo,
                valorTotalInventario: Number(producto.stock) * Number(producto.costo),
                totalMovimientos: movimientosKardex.length
            }
        });

    } catch (err) {
        console.error('Error al generar kardex por producto:', err);
        res.status(500).json({ error: 'Error al consultar el Kardex del producto.' });
    }
});

// POST /api/inventario/entradas (Registrar entrada de mercadería / compra con comprobante)
router.post('/entradas', async (req, res) => {
    const { producto_id, cantidad, costo_unitario, motivo, proveedor_id, numero_factura } = req.body;

    if (!producto_id || !cantidad || cantidad <= 0) {
        return res.status(400).json({ error: 'Selecciona un producto y una cantidad válida.' });
    }

    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        const [prodRows] = await conn.query('SELECT * FROM productos WHERE id = ? FOR UPDATE', [producto_id]);
        const producto = prodRows[0];
        if (!producto) throw new Error('Producto no encontrado.');

        const stockAnterior = Number(producto.stock);
        const costoAnterior = Number(producto.costo);
        const costoCompraUnitario = costo_unitario ? Number(costo_unitario) : costoAnterior;
        const cantidadNum = Number(cantidad);
        const montoTotal = costoCompraUnitario * cantidadNum;
        const nuevoStock = stockAnterior + cantidadNum;

        // CÁLCULO FORMAL DEL COSTO PROMEDIO PONDERADO (ESTÁNDAR NIC 2 / SUNAT)
        const nuevoCostoPonderado = nuevoStock > 0
            ? Number((((stockAnterior * costoAnterior) + (cantidadNum * costoCompraUnitario)) / nuevoStock).toFixed(4))
            : costoCompraUnitario;

        // Actualizar stock y costo ponderado del producto
        await conn.query(
            'UPDATE productos SET stock = ?, costo = ? WHERE id = ?',
            [nuevoStock, nuevoCostoPonderado, producto_id]
        );

        // Registrar en movimientos de almacén (Kardex Valorizado)
        const motivoTexto = motivo || `Compra Factura ${numero_factura || 'F001'} (Costo Ponderado: S/ ${nuevoCostoPonderado.toFixed(2)})`;
        const [movRes] = await conn.query(
            `INSERT INTO movimientos_inventario (producto_id, tipo, motivo, cantidad, monto)
             VALUES (?, 'Entrada', ?, ?, ?)`,
            [producto_id, motivoTexto, cantidadNum, montoTotal]
        );

        await conn.commit();

        // Registrar en Bitácora de Auditoría
        await registrarBitacora({
            req,
            usuarioId: req.session?.usuarioId,
            personaId: req.session?.personaId,
            usuarioNombre: req.session?.usuarioNombre,
            modulo: 'ENTRADAS',
            accion: 'ENTRADA_STOCK_COMPRA',
            detalles: `Ingreso de ${cantidadNum} und. de "${producto.nombre}" (${producto.codigo}) - Factura: ${numero_factura || 'S/N'} - Total: S/ ${montoTotal.toFixed(2)}`
        });

        res.status(201).json({
            ok: true,
            movimientoId: movRes.insertId,
            producto: {
                id: producto.id,
                codigo: producto.codigo,
                nombre: producto.nombre,
                stockAnterior,
                nuevoStock,
                costoUnitario: nuevoCostoPonderado,
                totalCompra: montoTotal
            }
        });

    } catch (err) {
        await conn.rollback();
        console.error(err);
        res.status(400).json({ error: err.message || 'Error al registrar la entrada de inventario.' });
    } finally {
        conn.release();
    }
});

// POST /api/inventario/ajuste (Ajuste físico de inventario por auditoría)
router.post('/ajuste', async (req, res) => {
    const { producto_id, nuevo_stock, motivo_ajuste } = req.body;

    if (!producto_id || nuevo_stock === undefined || nuevo_stock < 0) {
        return res.status(400).json({ error: 'Ingresa un producto y un stock físico válido.' });
    }

    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        const [prodRows] = await conn.query('SELECT * FROM productos WHERE id = ? FOR UPDATE', [producto_id]);
        const producto = prodRows[0];
        if (!producto) throw new Error('Producto no encontrado.');

        const stockAnterior = producto.stock;
        const stockFinal = Number(nuevo_stock);
        const diferencia = stockFinal - stockAnterior;

        await conn.query('UPDATE productos SET stock = ? WHERE id = ?', [stockFinal, producto_id]);

        const motivoTexto = `Ajuste de Inventario: ${motivo_ajuste || 'Inventario Físico'} (De ${stockAnterior} a ${stockFinal})`;
        await conn.query(
            `INSERT INTO movimientos_inventario (producto_id, tipo, motivo, cantidad, monto)
             VALUES (?, 'Ajuste', ?, ?, ?)`,
            [producto_id, motivoTexto, stockFinal, Math.abs(diferencia) * Number(producto.costo)]
        );

        await conn.commit();

        await registrarBitacora({
            req,
            usuarioId: req.session?.usuarioId,
            personaId: req.session?.personaId,
            usuarioNombre: req.session?.usuarioNombre,
            modulo: 'INVENTARIO',
            accion: 'AJUSTE_FISICO_STOCK',
            detalles: `Ajuste en "${producto.nombre}" (${producto.codigo}): Stock anterior ${stockAnterior} -> Nuevo stock ${stockFinal} (${diferencia >= 0 ? '+' : ''}${diferencia} und.). Motivo: ${motivo_ajuste || 'Auditoría física'}`
        });

        res.json({ ok: true, stockAnterior, stockFinal, diferencia });

    } catch (err) {
        await conn.rollback();
        console.error(err);
        res.status(400).json({ error: err.message || 'Error al registrar ajuste de inventario.' });
    } finally {
        conn.release();
    }
});

module.exports = router;
