-- =========================================================
-- Base de datos: Sistema de Gestión de Inventario y Ventas
-- Empresa: D'Talles Import S.A.C.
-- =========================================================

CREATE DATABASE IF NOT EXISTS dtalles_import CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE dtalles_import;

-- ---------------------------------------------------------
-- Tabla: usuarios (login del sistema)
-- ---------------------------------------------------------
CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre_completo VARCHAR(100) NOT NULL,
    correo VARCHAR(100) NOT NULL UNIQUE,
    clave VARCHAR(255) NOT NULL,          -- se guarda con password_hash()
    rol ENUM('administrador', 'vendedor') NOT NULL DEFAULT 'vendedor',
    estado TINYINT(1) NOT NULL DEFAULT 1,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ---------------------------------------------------------
-- Tabla: categorias
-- ---------------------------------------------------------
CREATE TABLE categorias (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(80) NOT NULL UNIQUE
);

-- ---------------------------------------------------------
-- Tabla: productos
-- ---------------------------------------------------------
CREATE TABLE productos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    codigo VARCHAR(30) NOT NULL UNIQUE,
    nombre VARCHAR(150) NOT NULL,
    categoria_id INT NOT NULL,
    costo DECIMAL(10,2) NOT NULL DEFAULT 0,
    precio DECIMAL(10,2) NOT NULL DEFAULT 0,
    stock INT NOT NULL DEFAULT 0,
    stock_minimo INT NOT NULL DEFAULT 3,
    estado TINYINT(1) NOT NULL DEFAULT 1,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (categoria_id) REFERENCES categorias(id)
);

-- ---------------------------------------------------------
-- Tabla: ventas (cabecera)
-- ---------------------------------------------------------
CREATE TABLE ventas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    cliente VARCHAR(120) DEFAULT 'Cliente Mostrador',
    metodo_pago ENUM('Efectivo', 'Yape/Plin', 'Tarjeta', 'Transferencia') DEFAULT 'Efectivo',
    total DECIMAL(10,2) NOT NULL DEFAULT 0,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

-- ---------------------------------------------------------
-- Tabla: detalle_venta (líneas de cada venta)
-- ---------------------------------------------------------
CREATE TABLE detalle_venta (
    id INT AUTO_INCREMENT PRIMARY KEY,
    venta_id INT NOT NULL,
    producto_id INT NOT NULL,
    cantidad INT NOT NULL,
    precio_unitario DECIMAL(10,2) NOT NULL,
    subtotal DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (venta_id) REFERENCES ventas(id) ON DELETE CASCADE,
    FOREIGN KEY (producto_id) REFERENCES productos(id)
);

-- ---------------------------------------------------------
-- Tabla: movimientos_inventario (entradas/salidas manuales,
-- por ejemplo compras/reposición, ajustes o mermas)
-- ---------------------------------------------------------
CREATE TABLE movimientos_inventario (
    id INT AUTO_INCREMENT PRIMARY KEY,
    producto_id INT NOT NULL,
    tipo ENUM('Entrada', 'Salida') NOT NULL,
    motivo VARCHAR(150) DEFAULT NULL,
    cantidad INT NOT NULL,
    monto DECIMAL(10,2) DEFAULT 0,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (producto_id) REFERENCES productos(id)
);

-- ---------------------------------------------------------
-- Usuario administrador inicial
-- Correo: admin@dtallesimport.com | Clave: admin123
-- (la clave real hasheada se genera con: npm run seed)
-- ---------------------------------------------------------
