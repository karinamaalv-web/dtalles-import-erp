const mysql = require('mysql2/promise');

async function seedMasterData() {
    const conn = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'dtalles_import'
    });

    try {
        console.log('🌱 Insertando datos maestros REALES para D\'Talles Import S.A.C. (SUNAT / Veritrade)...');

        // 1. Datos Reales de la Empresa
        await conn.query(`
            INSERT INTO empresas (ruc, razon_social, nombre_comercial, direccion_fiscal, telefono, correo, web)
            VALUES (
                '20602278043',
                'D\\'TALLES IMPORT SOCIEDAD ANONIMA CERRADA - D\\'TALLES IMPORT S.A.C',
                'D\\'TALLES IMPORT S.A.C.',
                'Av. España Nro. 782 Dpto. 701 Int. 701B Res. Fuerte España, Breña, Lima',
                '(01) 424-8890',
                'contacto@dtallesimport.pe',
                'www.dtallesimport.pe'
            )
            ON DUPLICATE KEY UPDATE 
                razon_social = VALUES(razon_social),
                nombre_comercial = VALUES(nombre_comercial),
                direccion_fiscal = VALUES(direccion_fiscal);
        `);

        // 2. Sedes / Filiales Reales
        await conn.query(`
            INSERT INTO sedes_filiales (codigo_filial, nombre_filial, tipo, direccion, departamento, provincia, distrito)
            VALUES
            ('FIL-001', 'Sede Central - Almacén & Fiscal (Breña)', 'CENTRAL', 'Av. España Nro. 782 Dpto. 701, Res. Fuerte España', 'LIMA', 'LIMA', 'BREÑA'),
            ('FIL-002', 'Tienda Mayorista Jr. Cusco (Mesa Redonda)', 'TIENDA_FILIAL', 'Jr. Cusco Nro. 626 Int. E38, Barrios Altos / Mesa Redonda', 'LIMA', 'LIMA', 'LIMA'),
            ('FIL-003', 'Tienda Jr. Andahuaylas (Mesa Redonda)', 'TIENDA_FILIAL', 'Jr. Andahuaylas Nro. 284, Barrios Altos', 'LIMA', 'LIMA', 'LIMA')
            ON DUPLICATE KEY UPDATE 
                nombre_filial = VALUES(nombre_filial),
                direccion = VALUES(direccion),
                distrito = VALUES(distrito);
        `);

        // 3. Almacenes Reales
        await conn.query(`
            INSERT INTO almacenes (filial_id, codigo_almacen, nombre_almacen, tipo_almacen)
            VALUES
            (1, 'ALM-CENTRAL', 'Almacén Central Distribución (Breña)', 'MERCADERIA'),
            (1, 'ALM-MERMA', 'Almacén de Mermas & Roturas (Cerámica/Vidrio)', 'MERMA_FALLAS'),
            (2, 'ALM-CUSCO', 'Almacén Tienda Mayorista Jr. Cusco', 'MERCADERIA'),
            (3, 'ALM-ANDAHUAYLAS', 'Almacén Tienda Jr. Andahuaylas', 'MERCADERIA')
            ON DUPLICATE KEY UPDATE 
                nombre_almacen = VALUES(nombre_almacen),
                tipo_almacen = VALUES(tipo_almacen);
        `);

        // 4. Grupos de Materiales (Partidas Arancelarias Veritrade de Importación)
        await conn.query(`
            INSERT INTO grupos_materiales (codigo_grupo, nombre_grupo, descripcion)
            VALUES
            ('001', 'CERÁMICA, VAJILLAS & TAZAS (Partida 69)', 'Tazas de cerámica sublimables, vajillas, platos de porcelana y adornos'),
            ('002', 'PLÁSTICOS & HOGAR (Partida 39)', 'Organizadores, recipientes herméticos, tápers, botellas y polímeros'),
            ('003', 'LÁMPARAS & DECORACIÓN (Partida 94)', 'Lámparas led decorativas, mobiliario auxiliar y letreros luminosos'),
            ('004', 'BAZAR, NOVEDADES & FIESTA (Partidas 96 / 95)', 'Artículos de fiesta, encendedores, bolígrafos, peluches y novedades'),
            ('005', 'VIDRIO & CRISTALERÍA (Partida 70)', 'Copas de cristal, vasos decorativos, frascos herméticos y jarras'),
            ('006', 'CAJAS DE SEGURIDAD & METÁLICOS (Partida 83)', 'Mini cajas de seguridad, candados, campanas y herrajes decorativos'),
            ('007', 'BOLSOS, ESTUCHES & BILLETERAS (Partida 42)', 'Neceseres, estuches de regalo, billeteras y bolsos'),
            ('008', 'PACKAGING & SUMINISTROS EMBALAJE', 'Cajas de regalo troqueladas, cinta embalaje, papel kraft y viruta')
            ON DUPLICATE KEY UPDATE 
                nombre_grupo = VALUES(nombre_grupo),
                descripcion = VALUES(descripcion);
        `);

        // 5. Unidades de Medida Estándar SUNAT
        await conn.query(`
            INSERT IGNORE INTO unidades_medida (codigo_sunat, nombre_unidad, abreviatura)
            VALUES
            ('NIU', 'Unidad', 'UND'),
            ('BX', 'Caja Master (Importación)', 'CJA'),
            ('DZN', 'Docena (Mayorista)', 'DOC'),
            ('SET', 'Juego / Set', 'SET'),
            ('PK', 'Paquete', 'PAQ'),
            ('MTR', 'Metro Lineal', 'M');
        `);

        // 6. Marcas de Importación
        await conn.query(`
            INSERT IGNORE INTO marcas (nombre_marca)
            VALUES
            ('D\\'Talles Home'),
            ('Ceramics & Co.'),
            ('Luminarc Import'),
            ('Deco Art'),
            ('Plast Home'),
            ('Direct Import China');
        `);

        console.log('✅ ¡Datos maestros REALES (SUNAT/Veritrade) insertados y actualizados exitosamente!');

    } catch (e) {
        console.error('Error al insertar semillas:', e);
    } finally {
        await conn.end();
    }
}

seedMasterData();
