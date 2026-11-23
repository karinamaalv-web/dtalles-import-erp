-- ============================================================================
-- D'TALLES IMPORT S.A.C. - RUC: 20602278043
-- ESQUEMA COMPLETO DE BASE DE DATOS EMPRESARIAL ERP (40 TABLAS NORMALIZADAS 3FN)
-- Diseñado bajo estándares de ERP Comercial, Contabilidad NIC 2 y SUNAT
-- ============================================================================

CREATE DATABASE IF NOT EXISTS dtalles_import CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE dtalles_import;

-- ============================================================================
-- 1. MÓDULO DE SEGURIDAD, ACCESOS & AUDITORÍA (5 TABLAS)
-- ============================================================================

-- 1.1. Tabla: usuarios
CREATE TABLE IF NOT EXISTS usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    codigo_usuario VARCHAR(20) NOT NULL UNIQUE,
    nombre_completo VARCHAR(120) NOT NULL,
    correo VARCHAR(100) NOT NULL UNIQUE,
    clave VARCHAR(255) NOT NULL,
    telefono VARCHAR(20) DEFAULT NULL,
    dni VARCHAR(15) DEFAULT NULL,
    rol ENUM('administrador', 'jefe_compras', 'almacenero_central', 'encargado_filial', 'cajero_vendedor') NOT NULL DEFAULT 'encargado_filial',
    estado TINYINT(1) NOT NULL DEFAULT 1,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 1.2. Tabla: roles
CREATE TABLE IF NOT EXISTS roles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    codigo_rol VARCHAR(30) NOT NULL UNIQUE,
    nombre_rol VARCHAR(80) NOT NULL,
    descripcion VARCHAR(255) DEFAULT NULL
);

-- 1.3. Tabla: permisos
CREATE TABLE IF NOT EXISTS permisos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    modulo VARCHAR(50) NOT NULL,
    clave_permiso VARCHAR(80) NOT NULL UNIQUE,
    descripcion VARCHAR(255) DEFAULT NULL
);

-- 1.4. Tabla: roles_permisos
CREATE TABLE IF NOT EXISTS roles_permisos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    rol_id INT NOT NULL,
    permiso_id INT NOT NULL,
    FOREIGN KEY (rol_id) REFERENCES roles(id) ON DELETE CASCADE,
    FOREIGN KEY (permiso_id) REFERENCES permisos(id) ON DELETE CASCADE,
    UNIQUE KEY (rol_id, permiso_id)
);

-- 1.5. Tabla: bitacora_actividades (Auditoría Inmutable)
CREATE TABLE IF NOT EXISTS bitacora_actividades (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT DEFAULT NULL,
    modulo VARCHAR(60) NOT NULL,
    accion VARCHAR(80) NOT NULL,
    detalles TEXT NOT NULL,
    ip VARCHAR(45) DEFAULT NULL,
    navegador VARCHAR(255) DEFAULT NULL,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL
);

-- ============================================================================
-- 2. MÓDULO DE ESTRUCTURA ORGANIZACIONAL & SEDES (4 TABLAS)
-- ============================================================================

-- 2.1. Tabla: empresas
CREATE TABLE IF NOT EXISTS empresas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ruc VARCHAR(11) NOT NULL UNIQUE,
    razon_social VARCHAR(150) NOT NULL,
    nombre_comercial VARCHAR(150) NOT NULL,
    direccion_fiscal VARCHAR(255) NOT NULL,
    telefono VARCHAR(20) DEFAULT NULL,
    correo VARCHAR(100) DEFAULT NULL,
    web VARCHAR(100) DEFAULT NULL,
    logo_url VARCHAR(255) DEFAULT NULL
);

-- 2.2. Tabla: sedes_filiales
CREATE TABLE IF NOT EXISTS sedes_filiales (
    id INT AUTO_INCREMENT PRIMARY KEY,
    codigo_filial VARCHAR(20) NOT NULL UNIQUE,
    nombre_filial VARCHAR(100) NOT NULL,
    tipo ENUM('CENTRAL', 'TIENDA_FILIAL', 'SHOWROOM', 'TALLER') NOT NULL DEFAULT 'TIENDA_FILIAL',
    direccion VARCHAR(255) NOT NULL,
    departamento VARCHAR(50) NOT NULL DEFAULT 'LIMA',
    provincia VARCHAR(50) NOT NULL DEFAULT 'LIMA',
    distrito VARCHAR(50) NOT NULL DEFAULT 'MIRAFLORES',
    encargado_id INT DEFAULT NULL,
    estado TINYINT(1) NOT NULL DEFAULT 1,
    FOREIGN KEY (encargado_id) REFERENCES usuarios(id) ON DELETE SET NULL
);

-- 2.3. Tabla: almacenes
CREATE TABLE IF NOT EXISTS almacenes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    filial_id INT NOT NULL,
    codigo_almacen VARCHAR(20) NOT NULL UNIQUE,
    nombre_almacen VARCHAR(100) NOT NULL,
    tipo_almacen ENUM('MERCADERIA', 'MERMA_FALLAS', 'SUMINISTROS_EMBALAJE', 'TRANSITO') NOT NULL DEFAULT 'MERCADERIA',
    estado TINYINT(1) NOT NULL DEFAULT 1,
    FOREIGN KEY (filial_id) REFERENCES sedes_filiales(id) ON DELETE CASCADE
);

-- 2.4. Tabla: ubicaciones_almacen
CREATE TABLE IF NOT EXISTS ubicaciones_almacen (
    id INT AUTO_INCREMENT PRIMARY KEY,
    almacen_id INT NOT NULL,
    codigo_ubicacion VARCHAR(30) NOT NULL UNIQUE,
    pasillo VARCHAR(10) DEFAULT NULL,
    rack VARCHAR(10) DEFAULT NULL,
    nivel VARCHAR(10) DEFAULT NULL,
    FOREIGN KEY (almacen_id) REFERENCES almacenes(id) ON DELETE CASCADE
);

-- ============================================================================
-- 3. MÓDULO DE MATERIALES & CATÁLOGO (7 TABLAS)
-- ============================================================================

-- 3.1. Tabla: grupos_materiales (Familias de Artículos) [Img 5]
CREATE TABLE IF NOT EXISTS grupos_materiales (
    id INT AUTO_INCREMENT PRIMARY KEY,
    codigo_grupo VARCHAR(20) NOT NULL UNIQUE,
    nombre_grupo VARCHAR(100) NOT NULL,
    descripcion VARCHAR(255) DEFAULT NULL,
    estado TINYINT(1) NOT NULL DEFAULT 1
);

-- 3.2. Tabla: subgrupos_materiales
CREATE TABLE IF NOT EXISTS subgrupos_materiales (
    id INT AUTO_INCREMENT PRIMARY KEY,
    grupo_id INT NOT NULL,
    codigo_subgrupo VARCHAR(20) NOT NULL,
    nombre_subgrupo VARCHAR(100) NOT NULL,
    FOREIGN KEY (grupo_id) REFERENCES grupos_materiales(id) ON DELETE CASCADE
);

-- 3.3. Tabla: marcas
CREATE TABLE IF NOT EXISTS marcas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre_marca VARCHAR(80) NOT NULL UNIQUE
);

-- 3.4. Tabla: unidades_medida
CREATE TABLE IF NOT EXISTS unidades_medida (
    id INT AUTO_INCREMENT PRIMARY KEY,
    codigo_sunat VARCHAR(10) NOT NULL UNIQUE,
    nombre_unidad VARCHAR(50) NOT NULL,
    abreviatura VARCHAR(10) NOT NULL
);

-- 3.5. Tabla: productos (Catálogo Maestro)
CREATE TABLE IF NOT EXISTS productos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    codigo VARCHAR(30) NOT NULL UNIQUE,
    codigo_referencial VARCHAR(30) DEFAULT NULL,
    codigo_barras VARCHAR(50) DEFAULT NULL,
    nombre VARCHAR(180) NOT NULL,
    descripcion_detallada TEXT DEFAULT NULL,
    grupo_id INT NOT NULL,
    subgrupo_id INT DEFAULT NULL,
    marca_id INT DEFAULT NULL,
    unidad_medida_id INT DEFAULT NULL,
    costo DECIMAL(12,4) NOT NULL DEFAULT 0.0000,
    precio_venta_general DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    precio_por_mayor DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    stock INT NOT NULL DEFAULT 0,
    stock_minimo INT NOT NULL DEFAULT 5,
    punto_reorden_rop INT NOT NULL DEFAULT 10,
    foto_url VARCHAR(255) DEFAULT NULL,
    estado TINYINT(1) NOT NULL DEFAULT 1,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (grupo_id) REFERENCES grupos_materiales(id),
    FOREIGN KEY (subgrupo_id) REFERENCES subgrupos_materiales(id) ON DELETE SET NULL,
    FOREIGN KEY (marca_id) REFERENCES marcas(id) ON DELETE SET NULL,
    FOREIGN KEY (unidad_medida_id) REFERENCES unidades_medida(id) ON DELETE SET NULL
);

-- 3.6. Tabla: stock_por_almacen (Existencias por Sede)
CREATE TABLE IF NOT EXISTS stock_por_almacen (
    id INT AUTO_INCREMENT PRIMARY KEY,
    almacen_id INT NOT NULL,
    producto_id INT NOT NULL,
    ubicacion_id INT DEFAULT NULL,
    stock_actual DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    stock_comprometido DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    FOREIGN KEY (almacen_id) REFERENCES almacenes(id) ON DELETE CASCADE,
    FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE CASCADE,
    FOREIGN KEY (ubicacion_id) REFERENCES ubicaciones_almacen(id) ON DELETE SET NULL,
    UNIQUE KEY (almacen_id, producto_id)
);

-- 3.7. Tabla: listas_precios
CREATE TABLE IF NOT EXISTS listas_precios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    codigo_lista VARCHAR(20) NOT NULL UNIQUE,
    nombre_lista VARCHAR(80) NOT NULL,
    porcentaje_descuento DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    estado TINYINT(1) NOT NULL DEFAULT 1
);

-- ============================================================================
-- 4. MÓDULO DE PROVEEDORES & COMPRAS (8 TABLAS) [Img 1, 4]
-- ============================================================================

-- 4.1. Tabla: proveedores
CREATE TABLE IF NOT EXISTS proveedores (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ruc VARCHAR(11) NOT NULL UNIQUE,
    razon_social VARCHAR(150) NOT NULL,
    nombre_comercial VARCHAR(150) DEFAULT NULL,
    contacto_nombre VARCHAR(100) DEFAULT NULL,
    telefono VARCHAR(30) DEFAULT NULL,
    correo VARCHAR(100) DEFAULT NULL,
    direccion VARCHAR(255) DEFAULT NULL,
    pais VARCHAR(50) NOT NULL DEFAULT 'PERU',
    condicion_pago ENUM('CONTADO', 'CREDITO_15', 'CREDITO_30', 'CREDITO_60') NOT NULL DEFAULT 'CONTADO',
    estado TINYINT(1) NOT NULL DEFAULT 1
);

-- 4.2. Tabla: requerimientos (Cabecera de Pedido Interno)
CREATE TABLE IF NOT EXISTS requerimientos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    codigo_req VARCHAR(30) NOT NULL UNIQUE,
    filial_solicitante_id INT NOT NULL,
    usuario_solicitante_id INT NOT NULL,
    fecha_requerimiento DATE NOT NULL,
    tipo_requerimiento VARCHAR(80) NOT NULL,
    motivo VARCHAR(100) NOT NULL,
    estado ENUM('REGISTRADA', 'PENDIENTE', 'APROBADA', 'ATENDIDA', 'RECHAZADA', 'ANULADA') NOT NULL DEFAULT 'REGISTRADA',
    total_estimado DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    observaciones TEXT DEFAULT NULL,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (filial_solicitante_id) REFERENCES sedes_filiales(id),
    FOREIGN KEY (usuario_solicitante_id) REFERENCES usuarios(id)
);

-- 4.3. Tabla: detalle_requerimiento (Líneas de Solicitud)
CREATE TABLE IF NOT EXISTS detalle_requerimiento (
    id INT AUTO_INCREMENT PRIMARY KEY,
    requerimiento_id INT NOT NULL,
    producto_id INT NOT NULL,
    cantidad_requerida DECIMAL(12,2) NOT NULL,
    cantidad_atendida DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    stock_al_momento DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    costo_estimado DECIMAL(12,4) NOT NULL DEFAULT 0.0000,
    subtotal_estimado DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    FOREIGN KEY (requerimiento_id) REFERENCES requerimientos(id) ON DELETE CASCADE,
    FOREIGN KEY (producto_id) REFERENCES productos(id)
);

-- 4.4. Tabla: cotizaciones_compra
CREATE TABLE IF NOT EXISTS cotizaciones_compra (
    id INT AUTO_INCREMENT PRIMARY KEY,
    codigo_cotizacion VARCHAR(30) NOT NULL UNIQUE,
    proveedor_id INT NOT NULL,
    fecha_cotizacion DATE NOT NULL,
    validez_dias INT NOT NULL DEFAULT 15,
    moneda VARCHAR(5) NOT NULL DEFAULT 'PEN',
    tipo_cambio DECIMAL(6,3) NOT NULL DEFAULT 3.750,
    estado ENUM('PENDIENTE', 'APROBADA', 'RECHAZADA') NOT NULL DEFAULT 'PENDIENTE',
    FOREIGN KEY (proveedor_id) REFERENCES proveedores(id)
);

-- 4.5. Tabla: detalle_cotizacion
CREATE TABLE IF NOT EXISTS detalle_cotizacion (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cotizacion_id INT NOT NULL,
    producto_id INT NOT NULL,
    cantidad DECIMAL(12,2) NOT NULL,
    precio_unitario_ofrecido DECIMAL(12,4) NOT NULL,
    FOREIGN KEY (cotizacion_id) REFERENCES cotizaciones_compra(id) ON DELETE CASCADE,
    FOREIGN KEY (producto_id) REFERENCES productos(id)
);

-- 4.6. Tabla: ordenes_compra (Cabecera OC a Proveedor) [Img 4]
CREATE TABLE IF NOT EXISTS ordenes_compra (
    id INT AUTO_INCREMENT PRIMARY KEY,
    numero_oc VARCHAR(30) NOT NULL UNIQUE,
    proveedor_id INT NOT NULL,
    filial_propietaria_id INT NOT NULL,
    almacen_destino_id INT NOT NULL,
    fecha_oc DATE NOT NULL,
    moneda VARCHAR(5) NOT NULL DEFAULT 'PEN',
    subtotal DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    igv DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    total DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    estado ENUM('EMITIDA', 'EN_TRANSITO', 'RECEPCIONADA_PARCIAL', 'RECEPCIONADA_TOTAL', 'ANULADA') NOT NULL DEFAULT 'EMITIDA',
    observaciones TEXT DEFAULT NULL,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (proveedor_id) REFERENCES proveedores(id),
    FOREIGN KEY (filial_propietaria_id) REFERENCES sedes_filiales(id),
    FOREIGN KEY (almacen_destino_id) REFERENCES almacenes(id)
);

-- 4.7. Tabla: detalle_orden_compra
CREATE TABLE IF NOT EXISTS detalle_orden_compra (
    id INT AUTO_INCREMENT PRIMARY KEY,
    orden_compra_id INT NOT NULL,
    requerimiento_id INT DEFAULT NULL,
    producto_id INT NOT NULL,
    cantidad_solicitada DECIMAL(12,2) NOT NULL,
    cantidad_recepcionada DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    precio_unitario DECIMAL(12,4) NOT NULL,
    subtotal DECIMAL(12,2) NOT NULL,
    FOREIGN KEY (orden_compra_id) REFERENCES ordenes_compra(id) ON DELETE CASCADE,
    FOREIGN KEY (requerimiento_id) REFERENCES requerimientos(id) ON DELETE SET NULL,
    FOREIGN KEY (producto_id) REFERENCES productos(id)
);

-- 4.8. Tabla: recepciones_compra (Registro de Llegada Física) [Img 3]
CREATE TABLE IF NOT EXISTS recepciones_compra (
    id INT AUTO_INCREMENT PRIMARY KEY,
    orden_compra_id INT NOT NULL,
    numero_guia_remision VARCHAR(50) NOT NULL,
    numero_factura_proveedor VARCHAR(50) DEFAULT NULL,
    fecha_recepcion DATE NOT NULL,
    almacen_id INT NOT NULL,
    usuario_receptor_id INT NOT NULL,
    observaciones TEXT DEFAULT NULL,
    FOREIGN KEY (orden_compra_id) REFERENCES ordenes_compra(id),
    FOREIGN KEY (almacen_id) REFERENCES almacenes(id),
    FOREIGN KEY (usuario_receptor_id) REFERENCES usuarios(id)
);

-- ============================================================================
-- 5. MÓDULO DE ALMACÉN, KARDEX & DESPACHOS (6 TABLAS) [Img 2, 3]
-- ============================================================================

-- 5.1. Tabla: transferencias_filiales (Cabecera de Despacho entre Sedes) [Img 2]
CREATE TABLE IF NOT EXISTS transferencias_filiales (
    id INT AUTO_INCREMENT PRIMARY KEY,
    codigo_transferencia VARCHAR(30) NOT NULL UNIQUE,
    requerimiento_origen_id INT DEFAULT NULL,
    almacen_origen_id INT NOT NULL,
    almacen_destino_id INT NOT NULL,
    filial_origen_id INT NOT NULL,
    filial_destino_id INT NOT NULL,
    punto_partida VARCHAR(255) NOT NULL,
    punto_llegada VARCHAR(255) NOT NULL,
    numero_guia_traslado VARCHAR(50) DEFAULT NULL,
    fecha_despacho DATE NOT NULL,
    fecha_recepcion DATE DEFAULT NULL,
    estado ENUM('PENDIENTE', 'DESPACHADO', 'RECEPCIONADO', 'ANULADO') NOT NULL DEFAULT 'PENDIENTE',
    observaciones TEXT DEFAULT NULL,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (requerimiento_origen_id) REFERENCES requerimientos(id) ON DELETE SET NULL,
    FOREIGN KEY (almacen_origen_id) REFERENCES almacenes(id),
    FOREIGN KEY (almacen_destino_id) REFERENCES almacenes(id),
    FOREIGN KEY (filial_origen_id) REFERENCES sedes_filiales(id),
    FOREIGN KEY (filial_destino_id) REFERENCES sedes_filiales(id)
);

-- 5.2. Tabla: detalle_transferencia (Líneas de Traslado)
CREATE TABLE IF NOT EXISTS detalle_transferencia (
    id INT AUTO_INCREMENT PRIMARY KEY,
    transferencia_id INT NOT NULL,
    producto_id INT NOT NULL,
    cantidad_despachada DECIMAL(12,2) NOT NULL,
    cantidad_recibida DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    costo_unitario DECIMAL(12,4) NOT NULL,
    FOREIGN KEY (transferencia_id) REFERENCES transferencias_filiales(id) ON DELETE CASCADE,
    FOREIGN KEY (producto_id) REFERENCES productos(id)
);

-- 5.3. Tabla: kardex_movimientos (Valuación NIC 2 / SUNAT)
CREATE TABLE IF NOT EXISTS kardex_movimientos (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    almacen_id INT NOT NULL,
    producto_id INT NOT NULL,
    tipo_operacion VARCHAR(10) NOT NULL,
    tipo_movimiento ENUM('ENTRADA', 'SALIDA') NOT NULL,
    motivo VARCHAR(150) NOT NULL,
    documento_tipo VARCHAR(20) DEFAULT NULL,
    documento_numero VARCHAR(50) DEFAULT NULL,
    cantidad_entrada DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    costo_unitario_entrada DECIMAL(12,4) NOT NULL DEFAULT 0.0000,
    total_entrada DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    cantidad_salida DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    costo_unitario_salida DECIMAL(12,4) NOT NULL DEFAULT 0.0000,
    total_salida DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    saldo_cantidad DECIMAL(12,2) NOT NULL,
    saldo_costo_ponderado DECIMAL(12,4) NOT NULL,
    saldo_total DECIMAL(12,2) NOT NULL,
    fecha_movimiento TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (almacen_id) REFERENCES almacenes(id),
    FOREIGN KEY (producto_id) REFERENCES productos(id)
);

-- 5.4. Tabla: guias_remision (Guía de Remisión Electrónica GRE SUNAT)
CREATE TABLE IF NOT EXISTS guias_remision (
    id INT AUTO_INCREMENT PRIMARY KEY,
    serie_numero VARCHAR(20) NOT NULL UNIQUE,
    fecha_emision DATE NOT NULL,
    fecha_inicio_traslado DATE NOT NULL,
    motivo_traslado ENUM('VENTA', 'TRASLADO_ENTRE_ESTABLECIMIENTOS', 'COMPRA', 'DEVOLUCION') NOT NULL,
    modalidad_transporte ENUM('TRANSPORTE_PRIVADO', 'TRANSPORTE_PUBLICO') NOT NULL,
    ruc_transportista VARCHAR(11) DEFAULT NULL,
    razon_social_transportista VARCHAR(150) DEFAULT NULL,
    placa_vehiculo VARCHAR(15) DEFAULT NULL,
    dni_chofer VARCHAR(15) DEFAULT NULL,
    peso_total_kg DECIMAL(10,2) NOT NULL DEFAULT 1.00,
    numero_bultos INT NOT NULL DEFAULT 1,
    estado_sunat ENUM('PENDIENTE', 'ENVIADO', 'ACEPTADO', 'RECHAZADO') NOT NULL DEFAULT 'PENDIENTE'
);

-- 5.5. Tabla: mermas_ajustes
CREATE TABLE IF NOT EXISTS mermas_ajustes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    almacen_id INT NOT NULL,
    producto_id INT NOT NULL,
    cantidad_merma DECIMAL(12,2) NOT NULL,
    motivo_merma ENUM('ROTURA_MANIPULACION', 'DEFECTO_FABRICA', 'MERMA_TRASLADO', 'DIFERENCIA_INVENTARIO') NOT NULL,
    usuario_id INT NOT NULL,
    costo_perdida DECIMAL(12,2) NOT NULL,
    observaciones TEXT DEFAULT NULL,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (almacen_id) REFERENCES almacenes(id),
    FOREIGN KEY (producto_id) REFERENCES productos(id),
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

-- 5.6. Tabla: tomas_inventario (Inventario Físico / Ajuste de Conteo)
CREATE TABLE IF NOT EXISTS tomas_inventario (
    id INT AUTO_INCREMENT PRIMARY KEY,
    codigo_toma VARCHAR(30) NOT NULL UNIQUE,
    almacen_id INT NOT NULL,
    fecha_programada DATE NOT NULL,
    usuario_auditor_id INT NOT NULL,
    estado ENUM('PROGRAMADA', 'EN_PROCESO', 'CONCILIADA', 'CERRADA') NOT NULL DEFAULT 'PROGRAMADA',
    FOREIGN KEY (almacen_id) REFERENCES almacenes(id),
    FOREIGN KEY (usuario_auditor_id) REFERENCES usuarios(id)
);

-- ============================================================================
-- 6. MÓDULO DE VENTAS, POS & FACTURACIÓN (6 TABLAS)
-- ============================================================================

-- 6.1. Tabla: clientes
CREATE TABLE IF NOT EXISTS clientes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tipo_documento ENUM('DNI', 'RUC', 'CE', 'PASAPORTE', 'SIN_DOC') NOT NULL DEFAULT 'DNI',
    numero_documento VARCHAR(20) NOT NULL UNIQUE,
    nombres_razon_social VARCHAR(180) NOT NULL,
    telefono VARCHAR(30) DEFAULT NULL,
    correo VARCHAR(100) DEFAULT NULL,
    direccion VARCHAR(255) DEFAULT NULL,
    tipo_cliente ENUM('MINORISTA', 'MAYORISTA', 'CORPORATIVO') NOT NULL DEFAULT 'MINORISTA',
    estado TINYINT(1) NOT NULL DEFAULT 1,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 6.2. Tabla: series_comprobantes
CREATE TABLE IF NOT EXISTS series_comprobantes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    filial_id INT NOT NULL,
    tipo_comprobante ENUM('01', '03', '07', '08', 'NV') NOT NULL,
    serie VARCHAR(5) NOT NULL,
    correlativo_actual INT NOT NULL DEFAULT 0,
    FOREIGN KEY (filial_id) REFERENCES sedes_filiales(id),
    UNIQUE KEY (filial_id, tipo_comprobante, serie)
);

-- 6.3. Tabla: ventas (Cabecera de Venta Comercial)
CREATE TABLE IF NOT EXISTS ventas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    filial_id INT NOT NULL,
    caja_id INT DEFAULT NULL,
    usuario_id INT NOT NULL,
    cliente_id INT NOT NULL,
    tipo_comprobante ENUM('BOLETA', 'FACTURA', 'NOTA_VENTA') NOT NULL DEFAULT 'BOLETA',
    serie_numero VARCHAR(30) NOT NULL UNIQUE,
    fecha_emision TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    subtotal DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    igv DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    total DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    costo_total_venta DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    estado ENUM('EMITIDA', 'ANULADA', 'NOTA_CREDITO') NOT NULL DEFAULT 'EMITIDA',
    FOREIGN KEY (filial_id) REFERENCES sedes_filiales(id),
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
    FOREIGN KEY (cliente_id) REFERENCES clientes(id)
);

-- 6.4. Tabla: detalle_venta (Líneas de Venta)
CREATE TABLE IF NOT EXISTS detalle_venta (
    id INT AUTO_INCREMENT PRIMARY KEY,
    venta_id INT NOT NULL,
    producto_id INT NOT NULL,
    cantidad INT NOT NULL,
    precio_unitario DECIMAL(12,2) NOT NULL,
    costo_unitario_momento DECIMAL(12,4) NOT NULL DEFAULT 0.0000,
    subtotal DECIMAL(12,2) NOT NULL,
    FOREIGN KEY (venta_id) REFERENCES ventas(id) ON DELETE CASCADE,
    FOREIGN KEY (producto_id) REFERENCES productos(id)
);

-- 6.5. Tabla: comprobantes_electronicos_sunat
CREATE TABLE IF NOT EXISTS comprobantes_electronicos_sunat (
    id INT AUTO_INCREMENT PRIMARY KEY,
    venta_id INT NOT NULL UNIQUE,
    codigo_hash VARCHAR(100) DEFAULT NULL,
    xml_firmado LONGTEXT DEFAULT NULL,
    cdr_sunat LONGTEXT DEFAULT NULL,
    codigo_respuesta_sunat VARCHAR(10) DEFAULT NULL,
    mensaje_sunat VARCHAR(255) DEFAULT NULL,
    estado_sunat ENUM('PENDIENTE', 'ACEPTADO', 'OBSERVADO', 'RECHAZADO') NOT NULL DEFAULT 'PENDIENTE',
    fecha_envio TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (venta_id) REFERENCES ventas(id) ON DELETE CASCADE
);

-- 6.6. Tabla: notas_credito
CREATE TABLE IF NOT EXISTS notas_credito (
    id INT AUTO_INCREMENT PRIMARY KEY,
    venta_origen_id INT NOT NULL,
    serie_numero VARCHAR(30) NOT NULL UNIQUE,
    motivo_anulacion ENUM('ANULACION_DE_OPERACION', 'DEVOLUCION_TOTAL', 'DESCUENTO_GLOBAL') NOT NULL,
    monto_total DECIMAL(12,2) NOT NULL,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (venta_origen_id) REFERENCES ventas(id)
);

-- ============================================================================
-- 7. MÓDULO DE CAJA & TESORERÍA (4 TABLAS)
-- ============================================================================

-- 7.1. Tabla: cajas
CREATE TABLE IF NOT EXISTS cajas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    filial_id INT NOT NULL,
    codigo_caja VARCHAR(20) NOT NULL UNIQUE,
    nombre_caja VARCHAR(80) NOT NULL,
    estado TINYINT(1) NOT NULL DEFAULT 1,
    FOREIGN KEY (filial_id) REFERENCES sedes_filiales(id)
);

-- 7.2. Tabla: turnos_caja (Sesiones de Apertura y Cierre)
CREATE TABLE IF NOT EXISTS turnos_caja (
    id INT AUTO_INCREMENT PRIMARY KEY,
    caja_id INT NOT NULL,
    usuario_cajero_id INT NOT NULL,
    fecha_apertura TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    monto_apertura DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    fecha_cierre TIMESTAMP NULL DEFAULT NULL,
    monto_cierre_sistema DECIMAL(10,2) DEFAULT 0.00,
    monto_cierre_real DECIMAL(10,2) DEFAULT 0.00,
    diferencia_descuadre DECIMAL(10,2) DEFAULT 0.00,
    estado ENUM('ABIERTO', 'CERRADO') NOT NULL DEFAULT 'ABIERTO',
    FOREIGN KEY (caja_id) REFERENCES cajas(id),
    FOREIGN KEY (usuario_cajero_id) REFERENCES usuarios(id)
);

-- 7.3. Tabla: metodos_pago
CREATE TABLE IF NOT EXISTS metodos_pago (
    id INT AUTO_INCREMENT PRIMARY KEY,
    codigo VARCHAR(20) NOT NULL UNIQUE,
    nombre VARCHAR(50) NOT NULL,
    requiere_referencia TINYINT(1) NOT NULL DEFAULT 0
);

-- 7.4. Tabla: pagos_ventas (Desglose Multimétodo de Pago)
CREATE TABLE IF NOT EXISTS pagos_ventas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    venta_id INT NOT NULL,
    metodo_pago_id INT NOT NULL,
    monto DECIMAL(12,2) NOT NULL,
    numero_operacion VARCHAR(50) DEFAULT NULL,
    FOREIGN KEY (venta_id) REFERENCES ventas(id) ON DELETE CASCADE,
    FOREIGN KEY (metodo_pago_id) REFERENCES metodos_pago(id)
);
