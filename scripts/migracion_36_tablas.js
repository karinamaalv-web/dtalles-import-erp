const db = require('../config/db');

async function migrar() {
    try {
        console.log('Iniciando migración de 8 nuevas tablas...');

        // 1. COTIZACIONES
        await db.query(`
            CREATE TABLE IF NOT EXISTS \`cotizaciones\` (
              \`id\` int(11) NOT NULL AUTO_INCREMENT,
              \`codigo\` varchar(30) NOT NULL UNIQUE,
              \`cliente_id\` int(11) DEFAULT 1,
              \`cliente_nombre\` varchar(150) NOT NULL,
              \`cliente_documento\` varchar(20) DEFAULT '',
              \`fecha_emision\` date NOT NULL,
              \`fecha_vencimiento\` date NOT NULL,
              \`validez_dias\` int(11) DEFAULT 15,
              \`subtotal\` decimal(12,2) DEFAULT 0.00,
              \`igv\` decimal(12,2) DEFAULT 0.00,
              \`total\` decimal(12,2) DEFAULT 0.00,
              \`estado\` enum('PENDIENTE','APROBADA','FACTURADA','VENCIDA','ANULADA') DEFAULT 'PENDIENTE',
              \`notas\` text,
              \`usuario_id\` int(11) DEFAULT 1,
              \`creado_en\` timestamp DEFAULT CURRENT_TIMESTAMP,
              PRIMARY KEY (\`id\`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        `);

        // 2. DETALLE COTIZACIÓN
        await db.query(`
            CREATE TABLE IF NOT EXISTS \`detalle_cotizacion\` (
              \`id\` int(11) NOT NULL AUTO_INCREMENT,
              \`cotizacion_id\` int(11) NOT NULL,
              \`producto_id\` int(11) NOT NULL,
              \`cantidad\` int(11) NOT NULL,
              \`precio_unitario\` decimal(10,2) NOT NULL,
              \`descuento\` decimal(10,2) DEFAULT 0.00,
              \`subtotal\` decimal(12,2) NOT NULL,
              PRIMARY KEY (\`id\`),
              KEY \`fk_det_cotiz\` (\`cotizacion_id\`),
              CONSTRAINT \`fk_det_cotiz\` FOREIGN KEY (\`cotizacion_id\`) REFERENCES \`cotizaciones\` (\`id\`) ON DELETE CASCADE
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        `);

        // 3. CAJA SESIONES / TURNOS
        await db.query(`
            CREATE TABLE IF NOT EXISTS \`caja_sesiones\` (
              \`id\` int(11) NOT NULL AUTO_INCREMENT,
              \`codigo_turno\` varchar(30) NOT NULL UNIQUE,
              \`usuario_id\` int(11) NOT NULL,
              \`usuario_nombre\` varchar(100) NOT NULL,
              \`sede_nombre\` varchar(100) DEFAULT 'Tienda Jr. Cusco (Mesa Redonda)',
              \`fecha_apertura\` datetime NOT NULL,
              \`fecha_cierre\` datetime DEFAULT NULL,
              \`monto_inicial_efectivo\` decimal(10,2) DEFAULT 0.00,
              \`total_efectivo_sistema\` decimal(10,2) DEFAULT 0.00,
              \`total_yape_plin\` decimal(10,2) DEFAULT 0.00,
              \`total_tarjeta\` decimal(10,2) DEFAULT 0.00,
              \`total_transferencia\` decimal(10,2) DEFAULT 0.00,
              \`total_efectivo_contado\` decimal(10,2) DEFAULT 0.00,
              \`diferencia\` decimal(10,2) DEFAULT 0.00,
              \`estado\` enum('ABIERTA','CERRADA','OBSERVADA') DEFAULT 'ABIERTA',
              \`observaciones\` text,
              \`creado_en\` timestamp DEFAULT CURRENT_TIMESTAMP,
              PRIMARY KEY (\`id\`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        `);

        // 4. CAJA MOVIMIENTOS
        await db.query(`
            CREATE TABLE IF NOT EXISTS \`caja_movimientos\` (
              \`id\` int(11) NOT NULL AUTO_INCREMENT,
              \`sesion_id\` int(11) NOT NULL,
              \`tipo\` enum('INGRESO','EGRESO') NOT NULL,
              \`monto\` decimal(10,2) NOT NULL,
              \`motivo\` varchar(255) NOT NULL,
              \`comprobante_ref\` varchar(50) DEFAULT '',
              \`usuario_id\` int(11) DEFAULT 1,
              \`creado_en\` timestamp DEFAULT CURRENT_TIMESTAMP,
              PRIMARY KEY (\`id\`),
              KEY \`fk_mov_sesion\` (\`sesion_id\`),
              CONSTRAINT \`fk_mov_sesion\` FOREIGN KEY (\`sesion_id\`) REFERENCES \`caja_sesiones\` (\`id\`) ON DELETE CASCADE
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        `);

        // 5. CUENTAS POR COBRAR
        await db.query(`
            CREATE TABLE IF NOT EXISTS \`cuentas_por_cobrar\` (
              \`id\` int(11) NOT NULL AUTO_INCREMENT,
              \`codigo_credito\` varchar(30) NOT NULL UNIQUE,
              \`venta_id\` int(11) DEFAULT NULL,
              \`cliente_nombre\` varchar(150) NOT NULL,
              \`cliente_documento\` varchar(20) DEFAULT '',
              \`cliente_telefono\` varchar(30) DEFAULT '',
              \`monto_total\` decimal(12,2) NOT NULL,
              \`monto_pagado\` decimal(12,2) DEFAULT 0.00,
              \`saldo_pendiente\` decimal(12,2) NOT NULL,
              \`fecha_emision\` date NOT NULL,
              \`fecha_vencimiento\` date NOT NULL,
              \`estado\` enum('PENDIENTE','PARCIAL','CANCELADO','VENCIDO') DEFAULT 'PENDIENTE',
              \`notas\` text,
              \`creado_en\` timestamp DEFAULT CURRENT_TIMESTAMP,
              PRIMARY KEY (\`id\`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        `);

        // 6. PAGOS CUENTAS POR COBRAR
        await db.query(`
            CREATE TABLE IF NOT EXISTS \`pagos_cuentas_cobrar\` (
              \`id\` int(11) NOT NULL AUTO_INCREMENT,
              \`cuenta_id\` int(11) NOT NULL,
              \`monto_abono\` decimal(10,2) NOT NULL,
              \`metodo_pago\` varchar(50) NOT NULL,
              \`nro_operacion\` varchar(50) DEFAULT '',
              \`fecha_pago\` datetime NOT NULL,
              \`usuario_id\` int(11) DEFAULT 1,
              \`recibo_numero\` varchar(30) DEFAULT '',
              \`creado_en\` timestamp DEFAULT CURRENT_TIMESTAMP,
              PRIMARY KEY (\`id\`),
              KEY \`fk_pago_cuenta\` (\`cuenta_id\`),
              CONSTRAINT \`fk_pago_cuenta\` FOREIGN KEY (\`cuenta_id\`) REFERENCES \`cuentas_por_cobrar\` (\`id\`) ON DELETE CASCADE
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        `);

        // 7. IMPORTACIONES DUA
        await db.query(`
            CREATE TABLE IF NOT EXISTS \`importaciones_dua\` (
              \`id\` int(11) NOT NULL AUTO_INCREMENT,
              \`nro_dua\` varchar(50) NOT NULL UNIQUE,
              \`nro_contenedor\` varchar(50) NOT NULL,
              \`proveedor_origen\` varchar(150) NOT NULL,
              \`pais_origen\` varchar(100) DEFAULT 'China (Ningbo/Shanghai)',
              \`puerto_llegada\` varchar(100) DEFAULT 'Callao, Perú',
              \`fecha_embarque\` date DEFAULT NULL,
              \`fecha_arribo\` date NOT NULL,
              \`total_fob_usd\` decimal(12,2) NOT NULL,
              \`flete_internacional_usd\` decimal(10,2) DEFAULT 0.00,
              \`seguro_internacional_usd\` decimal(10,2) DEFAULT 0.00,
              \`ad_valorem_soles\` decimal(10,2) DEFAULT 0.00,
              \`igv_aduanero_soles\` decimal(10,2) DEFAULT 0.00,
              \`gastos_locales_soles\` decimal(10,2) DEFAULT 0.00,
              \`tipo_cambio_aduana\` decimal(6,4) DEFAULT 3.7500,
              \`costo_total_landed_soles\` decimal(12,2) NOT NULL,
              \`estado\` enum('EN_TRANSITO','EN_ADUANA','LIQUIDADO_ALMACEN','OBSERVADO') DEFAULT 'LIQUIDADO_ALMACEN',
              \`observaciones\` text,
              \`creado_en\` timestamp DEFAULT CURRENT_TIMESTAMP,
              PRIMARY KEY (\`id\`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        `);

        // 8. IMPORTACIONES DUA ITEMS
        await db.query(`
            CREATE TABLE IF NOT EXISTS \`importaciones_dua_items\` (
              \`id\` int(11) NOT NULL AUTO_INCREMENT,
              \`dua_id\` int(11) NOT NULL,
              \`producto_id\` int(11) DEFAULT NULL,
              \`codigo_sku\` varchar(50) NOT NULL,
              \`descripcion\` varchar(255) NOT NULL,
              \`cantidad_bultos\` int(11) DEFAULT 1,
              \`cantidad_unidades\` int(11) NOT NULL,
              \`fob_unitario_usd\` decimal(10,2) NOT NULL,
              \`landed_cost_unitario_soles\` decimal(10,2) NOT NULL,
              \`arancel_partida\` varchar(30) DEFAULT '9617.00.00.00',
              PRIMARY KEY (\`id\`),
              KEY \`fk_dua_item\` (\`dua_id\`),
              CONSTRAINT \`fk_dua_item\` FOREIGN KEY (\`dua_id\`) REFERENCES \`importaciones_dua\` (\`id\`) ON DELETE CASCADE
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        `);

        // POBLAR DATOS DE PRUEBA REALISTAS
        console.log('Insertando datos de prueba realistas...');

        // Cotizaciones
        await db.query(`
            INSERT IGNORE INTO \`cotizaciones\` 
            (\`id\`, \`codigo\`, \`cliente_id\`, \`cliente_nombre\`, \`cliente_documento\`, \`fecha_emision\`, \`fecha_vencimiento\`, \`validez_dias\`, \`subtotal\`, \`igv\`, \`total\`, \`estado\`, \`notas\`, \`usuario_id\`)
            VALUES 
            (1, 'COT-2026-001', 1, 'Inversiones & Distribuciones Lima S.A.C.', '20554893021', '2026-09-18', '2026-10-03', 15, 1250.00, 225.00, 1475.00, 'APROBADA', 'Pedido por mayor para tienda de regalos navideños.', 1),
            (2, 'COT-2026-002', 1, 'Bazar Comercial San Miguel E.I.R.L.', '20601284931', '2026-09-19', '2026-10-04', 15, 840.00, 151.20, 991.20, 'PENDIENTE', 'Cotización solicitada por WhatsApp.', 1),
            (3, 'COT-2026-003', 1, 'Corporación Gift & Home Perú S.A.', '20603849102', '2026-09-20', '2026-10-05', 15, 2300.00, 414.00, 2714.00, 'FACTURADA', 'Convertida a venta POS.', 1);
        `);

        await db.query(`
            INSERT IGNORE INTO \`detalle_cotizacion\`
            (\`id\`, \`cotizacion_id\`, \`producto_id\`, \`cantidad\`, \`precio_unitario\`, \`descuento\`, \`subtotal\`)
            VALUES
            (1, 1, 1, 24, 25.00, 0.00, 600.00),
            (2, 1, 2, 26, 25.00, 0.00, 650.00),
            (3, 2, 3, 28, 30.00, 0.00, 840.00),
            (4, 3, 1, 50, 23.00, 0.00, 1150.00),
            (5, 3, 2, 50, 23.00, 0.00, 1150.00);
        `);

        // Caja Sesiones
        await db.query(`
            INSERT IGNORE INTO \`caja_sesiones\`
            (\`id\`, \`codigo_turno\`,\`usuario_id\`, \`usuario_nombre\`, \`sede_nombre\`, \`fecha_apertura\`, \`fecha_cierre\`, \`monto_inicial_efectivo\`, \`total_efectivo_sistema\`, \`total_yape_plin\`, \`total_tarjeta\`, \`total_transferencia\`, \`total_efectivo_contado\`, \`diferencia\`, \`estado\`, \`observaciones\`)
            VALUES
            (1, 'TUR-2026-0001', 1, 'Administrador General', 'Tienda Jr. Cusco (Mesa Redonda)', '2026-09-20 08:30:00', '2026-09-20 19:30:00', 200.00, 1450.00, 820.00, 640.00, 450.00, 1450.00, 0.00, 'CERRADA', 'Caja cerrada conforme sin diferencias.'),
            (2, 'TUR-2026-0002', 1, 'Administrador General', 'Tienda Jr. Cusco (Mesa Redonda)', '2026-09-21 08:30:00', NULL, 200.00, 580.00, 310.00, 180.00, 0.00, 0.00, 0.00, 'ABIERTA', 'Turno en curso.');
        `);

        await db.query(`
            INSERT IGNORE INTO \`caja_movimientos\`
            (\`id\`, \`sesion_id\`, \`tipo\`, \`monto\`, \`motivo\`, \`comprobante_ref\`, \`usuario_id\`)
            VALUES
            (1, 1, 'EGRESO', 25.00, 'Compra de cinta de embalaje y bolsas', 'BV-00129', 1),
            (2, 2, 'EGRESO', 15.00, 'Pago de flete menor taxi para recojo de muestras', 'REC-004', 1);
        `);

        // Cuentas por Cobrar
        await db.query(`
            INSERT IGNORE INTO \`cuentas_por_cobrar\`
            (\`id\`, \`codigo_credito\`, \`venta_id\`, \`cliente_nombre\`, \`cliente_documento\`, \`cliente_telefono\`, \`monto_total\`, \`monto_pagado\`, \`saldo_pendiente\`, \`fecha_emision\`, \`fecha_vencimiento\`, \`estado\`, \`notas\`)
            VALUES
            (1, 'CRE-2026-001', 1, 'Distribuidora San Juan E.I.R.L.', '20601928401', '987654321', 1850.00, 1000.00, 850.00, '2026-09-10', '2026-09-30', 'PARCIAL', 'Crédito mayorista a 20 días.'),
            (2, 'CRE-2026-002', 2, 'Comercializadora El Sol S.A.C.', '20551029381', '944321098', 1200.00, 0.00, 1200.00, '2026-09-15', '2026-10-05', 'PENDIENTE', 'Factura F001-00042.');
        `);

        await db.query(`
            INSERT IGNORE INTO \`pagos_cuentas_cobrar\`
            (\`id\`, \`cuenta_id\`, \`monto_abono\`, \`metodo_pago\`, \`nro_operacion\`, \`fecha_pago\`, \`usuario_id\`, \`recibo_numero\`)
            VALUES
            (1, 1, 1000.00, 'Transferencia BCP', 'OP-829381', '2026-09-16 11:20:00', 1, 'REC-001-001');
        `);

        // Importaciones DUA
        await db.query(`
            INSERT IGNORE INTO \`importaciones_dua\`
            (\`id\`, \`nro_dua\`, \`nro_contenedor\`, \`proveedor_origen\`, \`pais_origen\`, \`puerto_llegada\`, \`fecha_embarque\`, \`fecha_arribo\`, \`total_fob_usd\`, \`flete_internacional_usd\`, \`seguro_internacional_usd\`, \`ad_valorem_soles\`, \`igv_aduanero_soles\`, \`gastos_locales_soles\`, \`tipo_cambio_aduana\`, \`costo_total_landed_soles\`, \`estado\`, \`observaciones\`)
            VALUES
            (1, '118-2026-10-048291', 'TGHU9283710 (40HQ)', 'Yiwu Shengtai Houseware Co., Ltd.', 'China (Ningbo)', 'Callao, Perú', '2026-08-05', '2026-09-10', 14850.00, 2400.00, 180.00, 2980.00, 12450.00, 3200.00, 3.7500, 78450.00, 'LIQUIDADO_ALMACEN', 'Contenedor 40HQ recibido conforme en Almacén Central Breña.'),
            (2, '118-2026-10-059102', 'MSKU8392014 (40HQ)', 'Zhejiang Royal Glassware Trading', 'China (Shanghai)', 'Callao, Perú', '2026-09-02', '2026-10-08', 18900.00, 2600.00, 210.00, 3800.00, 15800.00, 3500.00, 3.7550, 99800.00, 'EN_TRANSITO', 'Arribo estimado primera semana de octubre.');
        `);

        await db.query(`
            INSERT IGNORE INTO \`importaciones_dua_items\`
            (\`id\`, \`dua_id\`, \`producto_id\`, \`codigo_sku\`, \`descripcion\`, \`cantidad_bultos\`, \`cantidad_unidades\`, \`fob_unitario_usd\`, \`landed_cost_unitario_soles\`, \`arancel_partida\`)
            VALUES
            (1, 1, 1, 'PM-01', 'Taza Cerámica Modelo Gato con Tapa', 40, 960, 2.40, 12.80, '6912.00.00.00'),
            (2, 1, 2, 'PM-02', 'Taza Cerámica Nórdica Mate 350ml', 40, 960, 2.80, 14.50, '6912.00.00.00'),
            (3, 1, 3, 'PM-03', 'Termo Acero Inoxidable Digital 500ml', 50, 1200, 4.50, 22.40, '9617.00.00.00');
        `);

        const [tables] = await db.query('SHOW TABLES;');
        console.log(`\n======================================================`);
        console.log(`MIGRACIÓN EXITOSA. TOTAL DE TABLAS EN MYSQL: ${tables.length}`);
        console.log(`======================================================\n`);
        tables.forEach((t, i) => console.log(`${i+1}. ${Object.values(t)[0]}`));

        process.exit(0);
    } catch (err) {
        console.error('Error en migración:', err);
        process.exit(1);
    }
}

migrar();
