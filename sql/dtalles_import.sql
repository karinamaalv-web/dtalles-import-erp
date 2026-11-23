-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: localhost:3306
-- Tiempo de generación: 15-09-2026 a las 04:53:15
-- Versión del servidor: 10.4.32-MariaDB
-- Versión de PHP: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `dtalles_import`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `almacenes`
--

CREATE TABLE `almacenes` (
  `id` int(11) NOT NULL,
  `filial_id` int(11) NOT NULL,
  `codigo_almacen` varchar(20) NOT NULL,
  `nombre_almacen` varchar(100) NOT NULL,
  `tipo_almacen` enum('MERCADERIA','MERMA_FALLAS','SUMINISTROS_EMBALAJE','TRANSITO') NOT NULL DEFAULT 'MERCADERIA',
  `estado` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `almacenes`
--

INSERT INTO `almacenes` (`id`, `filial_id`, `codigo_almacen`, `nombre_almacen`, `tipo_almacen`, `estado`) VALUES
(1, 1, 'ALM-CENTRAL', 'Almacén Central Distribución (Breña)', 'MERCADERIA', 1),
(2, 1, 'ALM-MERMA', 'Almacén de Mermas & Roturas (Cerámica/Vidrio)', 'MERMA_FALLAS', 1),
(9, 2, 'ALM-CUSCO', 'Almacén Tienda Mayorista Jr. Cusco', 'MERCADERIA', 1),
(10, 3, 'ALM-ANDAHUAYLAS', 'Almacén Tienda Jr. Andahuaylas', 'MERCADERIA', 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `bitacora_actividades`
--

CREATE TABLE `bitacora_actividades` (
  `id` int(11) NOT NULL,
  `usuario_id` int(11) DEFAULT NULL,
  `persona_id` int(11) DEFAULT NULL,
  `usuario_nombre` varchar(120) NOT NULL,
  `modulo` varchar(50) NOT NULL,
  `accion` varchar(100) NOT NULL,
  `detalles` text DEFAULT NULL,
  `ip_origen` varchar(60) NOT NULL,
  `user_agent` varchar(255) DEFAULT NULL,
  `fecha_hora` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `bitacora_actividades`
--

INSERT INTO `bitacora_actividades` (`id`, `usuario_id`, `persona_id`, `usuario_nombre`, `modulo`, `accion`, `detalles`, `ip_origen`, `user_agent`, `fecha_hora`) VALUES
(1, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_FALLIDO_CREDENCIALES', 'Credenciales incorrectas ingresadas desde IP 127.0.0.1 (Localhost) (Dispositivo Desconocido · Navegador Web)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-03 05:32:07'),
(2, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_FALLIDO_CREDENCIALES', 'Credenciales incorrectas ingresadas desde IP 127.0.0.1 (Localhost) (Dispositivo Desconocido · Navegador Web)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-03 05:32:08'),
(3, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_SOLICITADO_NUEVA_IP', 'IP no registrada (127.0.0.1 (Localhost)) · Código 2FA enviado a dtallesimportsac@gmail.com (Dispositivo Desconocido · Navegador Web)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-03 05:33:34'),
(4, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_VALIDADO_IP_REGISTRADA', 'Validación 2FA exitosa. IP (127.0.0.1 (Localhost)) registrada como confiable por 30 días · Dispositivo Desconocido · Navegador Web', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-03 05:33:34'),
(5, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Dispositivo Desconocido · Navegador Web', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-03 05:33:34'),
(6, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_FALLIDO_CREDENCIALES', 'Credenciales incorrectas ingresadas desde IP 127.0.0.1 (Localhost) (Windows PC · Google Chrome)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-03 05:35:23'),
(7, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_FALLIDO_CREDENCIALES', 'Credenciales incorrectas ingresadas desde IP 127.0.0.1 (Localhost) (Windows PC · Google Chrome)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-03 05:35:28'),
(8, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-03 05:35:39'),
(9, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-03 05:40:42'),
(10, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'CIERRE_SESION', 'Cierre de sesión manual finalizado.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-03 05:41:44'),
(11, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_SOLICITADO_NUEVA_IP', 'IP no registrada (127.0.0.1 (Localhost)) · Código 2FA enviado a dtallesimportsac@gmail.com (Windows PC · Google Chrome)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-03 05:44:34'),
(12, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_VALIDADO_IP_REGISTRADA', 'Validación 2FA exitosa. IP (127.0.0.1 (Localhost)) registrada como confiable por 30 días · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-03 05:45:14'),
(13, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_SOLICITADO_NUEVA_IP', 'IP no registrada (127.0.0.1 (Localhost)) · Código 2FA enviado a dtallesimportsac@gmail.com (Windows PC · Google Chrome)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-03 05:53:41'),
(14, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_VALIDADO_IP_REGISTRADA', 'Validación 2FA exitosa. IP (127.0.0.1 (Localhost)) registrada como confiable por 30 días · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-03 05:54:02'),
(15, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-03 06:03:01'),
(16, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-03 06:05:23'),
(17, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-03 06:11:58'),
(18, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_SOLICITADO_NUEVA_IP', 'IP no registrada (127.0.0.1 (Localhost)) · Código 2FA enviado a dtallesimportsac@gmail.com (Dispositivo Desconocido · Navegador Web)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-03 06:19:07'),
(19, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_VALIDADO_IP_REGISTRADA', 'Validación 2FA exitosa. IP (127.0.0.1 (Localhost)) registrada como confiable por 30 días · Dispositivo Desconocido · Navegador Web', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-03 06:19:07'),
(20, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-03 06:20:01'),
(21, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-03 06:25:24'),
(22, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-03 06:30:07'),
(23, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-03 06:35:19'),
(24, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-03 06:48:34'),
(25, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-03 06:57:41'),
(26, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-03 07:01:45'),
(27, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-03 07:04:52'),
(28, 1, 1, 'Administrador D\'Talles', 'USUARIOS', 'DESACTIVACION_USUARIO', 'Estado del usuario ID 2 cambiado a INACTIVO', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-03 07:05:16'),
(29, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_FALLIDO_CREDENCIALES', 'Credenciales incorrectas (Intento 1/5) desde IP 127.0.0.1 (Localhost)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-03 07:13:52'),
(30, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_FALLIDO_CREDENCIALES', 'Credenciales incorrectas (Intento 2/5) desde IP 127.0.0.1 (Localhost)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-03 07:13:56'),
(31, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_FALLIDO_CREDENCIALES', 'Credenciales incorrectas (Intento 3/5) desde IP 127.0.0.1 (Localhost)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-03 07:13:58'),
(32, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-03 07:14:24'),
(33, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-03 07:18:02'),
(34, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-03 07:25:57'),
(35, 1, 1, 'Administrador D\'Talles', 'USUARIOS', 'ACTIVACION_USUARIO', 'Estado del usuario ID 2 cambiado a ACTIVO', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-03 07:26:17'),
(36, NULL, NULL, 'Sistema', 'PROVEEDORES', 'CONSULTA_API_SUNAT_RUC', 'Consulta de RUC 20608945231 exitosa: D\'TALLES IMPORT S.A.C.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-03 07:26:57'),
(37, NULL, NULL, 'Sistema', 'PROVEEDORES', 'CONSULTA_API_SUNAT_RUC', 'Consulta de RUC 20100070970 exitosa: SUPERMERCADOS PERUANOS S.A.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-03 07:28:14'),
(38, NULL, NULL, 'Sistema', 'PROVEEDORES', 'CONSULTA_API_SUNAT_RUC', 'Consulta de RUC 20100070970 exitosa: SUPERMERCADOS PERUANOS S.A.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-03 07:28:18'),
(39, NULL, NULL, 'Sistema', 'PROVEEDORES', 'CONSULTA_API_SUNAT_RUC', 'Consulta de RUC 20554896321 exitosa: IMPORTADORA & EXPORTADORA ASIA BAZAR E.I.R.L.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-03 07:28:32'),
(40, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-03 07:30:40'),
(41, NULL, NULL, 'Sistema', 'PROVEEDORES', 'CONSULTA_API_SUNAT_RUC', 'Consulta de RUC 20608945231 exitosa: D\'TALLES IMPORT S.A.C.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-03 07:30:53'),
(42, NULL, NULL, 'Sistema', 'PROVEEDORES', 'CONSULTA_API_SUNAT_RUC', 'Consulta de RUC 20602278043 procesada ante padrón de SUNAT', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-03 07:35:22'),
(43, NULL, NULL, 'Usuario', 'AUTENTICACIÓN', 'CIERRE_SESION', 'Cierre de sesión manual finalizado.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-04 02:15:47'),
(44, NULL, NULL, 'Usuario', 'AUTENTICACIÓN', 'CIERRE_SESION', 'Cierre de sesión manual finalizado.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-04 02:15:47'),
(45, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-04 04:08:58'),
(46, NULL, NULL, 'Sistema', 'PROVEEDORES', 'CONSULTA_API_SUNAT_RUC', 'Consulta de RUC 20602278043 exitosa: D\'TALLES IMPORT S.A.C.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-04 04:09:23'),
(47, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-04 04:23:46'),
(48, 1, 1, 'Administrador D\'Talles', 'INVENTARIO', 'EDICION_PRODUCTO', 'Modificación de artículo ID 70 (\"Abridor de botellas\", SKU: PM-55, Stock: 5)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-04 04:31:40'),
(49, 1, 1, 'Administrador D\'Talles', 'INVENTARIO', 'ALTA_PRODUCTO', 'Nuevo producto creado: \"Lampara\" (SKU: PM-55\", Stock: 10, Precio: S/ 35.00)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-04 04:33:14'),
(50, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-04 04:40:04'),
(51, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-04 04:44:42'),
(52, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-04 04:50:46'),
(53, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'CIERRE_SESION', 'Cierre de sesión manual finalizado.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-04 04:54:28'),
(54, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-06 04:30:50'),
(55, NULL, NULL, 'Sistema', 'PROVEEDORES', 'CONSULTA_API_SUNAT_RUC', 'Consulta de RUC 20602278043 exitosa: D\'TALLES IMPORT S.A.C.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-06 06:31:26'),
(56, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'CIERRE_SESION', 'Cierre de sesión manual finalizado.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-06 06:46:49'),
(57, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-06 06:47:39'),
(58, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'CIERRE_SESION', 'Cierre de sesión manual finalizado.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-06 06:47:44'),
(59, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_SOLICITADO_NUEVA_IP', 'IP no registrada (127.0.0.1 (Localhost)) · Código 2FA enviado a dtallesimportsac@gmail.com (Windows PC · Google Chrome)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-06 06:49:09'),
(60, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_VALIDADO_IP_REGISTRADA', 'Validación 2FA exitosa. IP (127.0.0.1 (Localhost)) registrada como confiable por 30 días · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-06 06:49:55'),
(61, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'CIERRE_SESION', 'Cierre de sesión manual finalizado.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-06 07:00:11'),
(62, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_FALLIDO_CREDENCIALES', 'Credenciales incorrectas (Intento 1/5) desde IP 127.0.0.1 (Localhost)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-06 07:16:04'),
(63, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-06 07:16:09'),
(64, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'CIERRE_SESION', 'Cierre de sesión manual finalizado.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-06 07:16:46'),
(65, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-06 07:20:03'),
(66, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_SOLICITADO_NUEVA_IP', 'IP no registrada (127.0.0.1 (Localhost)) · Código 2FA enviado a dtallesimportsac@gmail.com (Windows PC · Google Chrome)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-06 07:20:32'),
(67, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_VALIDADO_IP_REGISTRADA', 'Validación 2FA exitosa. IP (127.0.0.1 (Localhost)) registrada como confiable por 30 días · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-06 07:21:09'),
(68, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'CIERRE_SESION', 'Cierre de sesión manual finalizado.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-06 07:21:16'),
(69, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-06 07:21:30'),
(70, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_SOLICITADO_NUEVA_IP', 'IP no registrada (127.0.0.1 (Localhost)) · Código 2FA enviado a dtallesimportsac@gmail.com (Windows PC · Google Chrome)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-06 07:22:07'),
(71, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_CODIGO_REENVIADO', 'Nuevo código 2FA solicitado y enviado a dtallesimportsac@gmail.com desde 127.0.0.1 (Localhost)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-06 07:22:23'),
(72, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_VALIDADO_IP_REGISTRADA', 'Validación 2FA exitosa. IP (127.0.0.1 (Localhost)) registrada como confiable por 30 días · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-06 07:22:44'),
(73, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'CIERRE_SESION', 'Cierre de sesión manual finalizado.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-06 07:23:03'),
(74, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-06 07:23:36'),
(75, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'CIERRE_SESION', 'Cierre de sesión manual finalizado.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-06 07:24:38'),
(76, NULL, NULL, 'detallesimportsac@gmail.com', 'AUTENTICACIÓN', 'LOGIN_FALLIDO_CREDENCIALES', 'Credenciales incorrectas (Intento 1/5) desde IP 127.0.0.1 (Localhost)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-06 07:28:16'),
(77, NULL, NULL, 'detallesimportsac@gmail.com', 'AUTENTICACIÓN', 'LOGIN_FALLIDO_CREDENCIALES', 'Credenciales incorrectas (Intento 2/5) desde IP 127.0.0.1 (Localhost)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-06 07:28:23'),
(78, NULL, NULL, 'detallesimportsac@gmail.com', 'AUTENTICACIÓN', 'LOGIN_FALLIDO_CREDENCIALES', 'Credenciales incorrectas (Intento 3/5) desde IP 127.0.0.1 (Localhost)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-06 07:28:29'),
(79, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-06 07:28:38'),
(80, NULL, NULL, 'Usuario', 'AUTENTICACIÓN', 'CIERRE_SESION', 'Cierre de sesión manual finalizado.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-07 04:57:52'),
(81, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-07 04:58:51'),
(82, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'CIERRE_SESION', 'Cierre de sesión manual finalizado.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-07 05:03:15'),
(83, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_SOLICITADO_NUEVA_IP', 'IP no registrada (127.0.0.1 (Localhost)) · Código 2FA enviado a dtallesimportsac@gmail.com (Windows PC · Google Chrome)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-07 05:04:05'),
(84, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_CODIGO_REENVIADO', 'Nuevo código 2FA solicitado y enviado a dtallesimportsac@gmail.com desde 127.0.0.1 (Localhost)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-07 05:04:11'),
(85, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_CODIGO_REENVIADO', 'Nuevo código 2FA solicitado y enviado a dtallesimportsac@gmail.com desde 127.0.0.1 (Localhost)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-07 05:06:47'),
(86, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_CODIGO_REENVIADO', 'Nuevo código 2FA solicitado y enviado a dtallesimportsac@gmail.com desde 127.0.0.1 (Localhost)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-07 05:07:20'),
(87, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_SOLICITADO_NUEVA_IP', 'IP no registrada (127.0.0.1 (Localhost)) · Código 2FA enviado a dtallesimportsac@gmail.com (Windows PC · Google Chrome)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-07 05:07:40'),
(88, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_CODIGO_REENVIADO', 'Nuevo código 2FA solicitado y enviado a dtallesimportsac@gmail.com desde 127.0.0.1 (Localhost)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-07 05:07:48'),
(89, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-07 05:32:11'),
(90, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-07 05:37:09'),
(91, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_SOLICITADO_NUEVA_IP', 'IP no registrada (127.0.0.1 (Localhost)) · Código 2FA enviado a dtallesimportsac@gmail.com (Dispositivo Desconocido · Navegador Web)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-07 05:39:39'),
(92, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-07 05:45:52'),
(93, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'CIERRE_SESION', 'Cierre de sesión manual finalizado.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-07 05:46:19'),
(94, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_CODIGO_REENVIADO', 'Nuevo código 2FA solicitado y enviado a dtallesimportsac@gmail.com desde 127.0.0.1 (Localhost)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-07 05:46:34'),
(95, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'ENLACE_RECUPERACION_ENVIADO', 'Enlace de restablecimiento generado y enviado a dtallesimportsac@gmail.com', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-07 05:47:10'),
(96, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_SOLICITADO_NUEVA_IP', 'IP no registrada (127.0.0.1 (Localhost)) · Código 2FA enviado a dtallesimportsac@gmail.com (Windows PC · Google Chrome)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-07 05:47:57'),
(97, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-07 05:48:51'),
(98, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'CIERRE_SESION', 'Cierre de sesión manual finalizado.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-07 06:00:50'),
(99, 2, 2, 'Karina Mamani Alvarez', 'AUTENTICACIÓN', 'ENLACE_RECUPERACION_ENVIADO', 'Enlace de restablecimiento generado y enviado a karina.maalv@gmail.com', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-07 06:01:03'),
(100, 2, 2, 'Karina Mamani Alvarez', 'AUTENTICACIÓN', 'CAMBIO_CLAVE_EXITOSO', 'Contraseña actualizada mediante enlace de recuperación.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-07 06:01:47'),
(101, 2, 2, 'Karina Mamani Alvarez', 'AUTENTICACIÓN', '2FA_SOLICITADO_NUEVA_IP', 'IP no registrada (127.0.0.1 (Localhost)) · Código 2FA enviado a karina.maalv@gmail.com (Windows PC · Google Chrome)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-07 06:01:59'),
(102, 2, 2, 'Karina Mamani Alvarez', 'AUTENTICACIÓN', '2FA_VALIDADO_IP_REGISTRADA', 'Validación 2FA exitosa. IP (127.0.0.1 (Localhost)) registrada como confiable por 30 días · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-07 06:02:22'),
(103, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_SOLICITADO_NUEVA_IP', 'IP no registrada (127.0.0.1 (Localhost)) · Código 2FA enviado a dtallesimportsac@gmail.com (Windows PC · Google Chrome)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-07 06:03:02'),
(104, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_VALIDADO_IP_REGISTRADA', 'Validación 2FA exitosa. IP (127.0.0.1 (Localhost)) registrada como confiable por 30 días · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-07 06:03:28'),
(105, 2, 2, 'Karina Mamani Alvarez', 'AUTENTICACIÓN', 'CIERRE_SESION', 'Cierre de sesión manual finalizado.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-07 06:18:10'),
(106, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'CIERRE_SESION', 'Cierre de sesión manual finalizado.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-07 06:58:55'),
(107, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-07 07:10:12'),
(108, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_SOLICITADO_NUEVA_IP', 'IP no registrada (127.0.0.1 (Localhost)) · Código 2FA enviado a dtallesimportsac@gmail.com (Windows PC · Google Chrome)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-07 22:23:46'),
(109, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_SOLICITADO_NUEVA_IP', 'IP no registrada (127.0.0.1 (Localhost)) · Código 2FA enviado a dtallesimportsac@gmail.com (Windows PC · Google Chrome)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-07 22:27:31'),
(110, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_VALIDADO_IP_REGISTRADA', 'Validación 2FA exitosa. IP (127.0.0.1 (Localhost)) registrada como confiable por 30 días · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-07 22:28:07'),
(111, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'CIERRE_SESION', 'Cierre de sesión manual finalizado.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-07 22:28:23'),
(112, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-07 22:28:34'),
(113, 1, 1, 'Administrador D\'Talles', 'INVENTARIO', 'AJUSTE_FISICO_STOCK', 'Ajuste en \"Abridor de botellas\" (PM-53): Stock anterior 75 -> Nuevo stock 2 (-73 und.). Motivo: reposicion faltante', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-07 22:33:18'),
(114, 1, 1, 'Administrador D\'Talles', 'INVENTARIO', 'AJUSTE_FISICO_STOCK', 'Ajuste en \"Botella de vidrio con funda de cuero 500ml\" (PM-69): Stock anterior 50 -> Nuevo stock 2 (-48 und.). Motivo: Merma por Rotura de Mercadería', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 00:27:41'),
(115, 1, 1, 'Administrador D\'Talles', 'INVENTARIO', 'AJUSTE_FISICO_STOCK', 'Ajuste en \"Botella de vidrio con funda de cuero 500ml\" (PM-69): Stock anterior 2 -> Nuevo stock 50 (+48 und.). Motivo: Merma por Rotura de Mercadería', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 00:27:55'),
(116, 1, 1, 'Administrador D\'Talles', 'INVENTARIO', 'AJUSTE_FISICO_STOCK', 'Ajuste en \"Botella de vidrio con funda de cuero 500ml\" (PM-69): Stock anterior 50 -> Nuevo stock 2 (-48 und.). Motivo: Merma por Rotura de Mercadería', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 00:27:59'),
(117, 1, 1, 'Administrador D\'Talles', 'INVENTARIO', 'AJUSTE_FISICO_STOCK', 'Ajuste en \"Botella de vidrio con funda de cuero 500ml\" (PM-69): Stock anterior 2 -> Nuevo stock 50 (+48 und.). Motivo: Merma por Rotura de Mercadería', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 00:28:11'),
(118, 1, 1, 'Administrador D\'Talles', 'INVENTARIO', 'AJUSTE_FISICO_STOCK', 'Ajuste en \"Abridor de botellas\" (PM-53): Stock anterior 2 -> Nuevo stock 1 (-1 und.). Motivo: Merma por Rotura de Mercadería', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 00:28:18'),
(119, 1, 1, 'Administrador D\'Talles', 'INVENTARIO', 'AJUSTE_FISICO_STOCK', 'Ajuste en \"Abridor de botellas\" (PM-53): Stock anterior 1 -> Nuevo stock 20 (+19 und.). Motivo: Merma por Rotura de Mercadería', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 00:28:23'),
(120, 1, 1, 'Administrador D\'Talles', 'INVENTARIO', 'AJUSTE_FISICO_STOCK', 'Ajuste en \"Abridor de botellas\" (PM-53): Stock anterior 20 -> Nuevo stock 18 (-2 und.). Motivo: Merma por Rotura de Mercadería', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 00:33:27'),
(121, 1, 1, 'Administrador D\'Talles', 'INVENTARIO', 'AJUSTE_FISICO_STOCK', 'Ajuste en \"Abridor de botellas\" (PM-53): Stock anterior 18 -> Nuevo stock 20 (+2 und.). Motivo: Merma por Rotura de Mercadería', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 00:33:35'),
(122, 1, 1, 'Administrador D\'Talles', 'INVENTARIO', 'AJUSTE_FISICO_STOCK', 'Ajuste en \"Abridor de botellas\" (PM-53): Stock anterior 20 -> Nuevo stock 18 (-2 und.). Motivo: Merma por Rotura de Mercadería', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 00:33:57'),
(123, 1, 1, 'Administrador D\'Talles', 'INVENTARIO', 'AJUSTE_FISICO_STOCK', 'Ajuste en \"Abridor de botellas\" (PM-53): Stock anterior 18 -> Nuevo stock 20 (+2 und.). Motivo: Merma por Rotura de Mercadería', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 00:34:04'),
(124, 1, 1, 'Administrador D\'Talles', 'INVENTARIO', 'AJUSTE_FISICO_STOCK', 'Ajuste en \"Abridor de botellas\" (PM-53): Stock anterior 20 -> Nuevo stock 18 (-2 und.). Motivo: Merma por Rotura de Mercadería', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 00:36:24'),
(125, 1, 1, 'Administrador D\'Talles', 'INVENTARIO', 'AJUSTE_FISICO_STOCK', 'Ajuste en \"Abridor de botellas\" (PM-53): Stock anterior 18 -> Nuevo stock 20 (+2 und.). Motivo: Merma por Rotura de Mercadería', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 00:36:29'),
(126, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'CIERRE_SESION', 'Cierre de sesión manual finalizado.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 00:36:59'),
(127, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_SOLICITADO_NUEVA_IP', 'IP no registrada (127.0.0.1 (Localhost)) · Código 2FA enviado a dtallesimportsac@gmail.com (Windows PC · Google Chrome)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 00:38:09'),
(128, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_VALIDADO_IP_REGISTRADA', 'Validación 2FA exitosa. IP (127.0.0.1 (Localhost)) registrada como confiable por 30 días · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 00:38:37'),
(129, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'CIERRE_SESION', 'Cierre de sesión manual finalizado.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 00:38:43'),
(130, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 00:38:54'),
(131, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'CIERRE_SESION', 'Cierre de sesión manual finalizado.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 00:38:59'),
(132, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'ENLACE_RECUPERACION_ENVIADO', 'Enlace de restablecimiento generado y enviado a dtallesimportsac@gmail.com', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 00:39:14'),
(133, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 00:39:36'),
(134, 1, 1, 'Administrador D\'Talles', 'INVENTARIO', 'EDICION_PRODUCTO', 'Modificación de artículo ID 70 (\"Abridor de botellas\", SKU: PM-55, Stock: 2)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 00:41:41'),
(135, 1, 1, 'Administrador D\'Talles', 'INVENTARIO', 'EDICION_PRODUCTO', 'Modificación de artículo ID 64 (\"Abridor de botellas doble\", SKU: PM-47, Stock: 37)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 00:41:58'),
(136, 1, 1, 'Administrador D\'Talles', 'INVENTARIO', 'EDICION_PRODUCTO', 'Modificación de artículo ID 94 (\"Figura decorativa, resina\", SKU: PM-81, Stock: 5)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 00:42:15'),
(137, 1, 1, 'Administrador D\'Talles', 'INVENTARIO', 'EDICION_PRODUCTO', 'Modificación de artículo ID 64 (\"Abridor de botellas doble\", SKU: PM-47, Stock: 5)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 00:42:31'),
(138, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_SOLICITADO_NUEVA_IP', 'IP no registrada (127.0.0.1 (Localhost)) · Código 2FA enviado a dtallesimportsac@gmail.com (Windows PC · Google Chrome)', '127.0.0.1 (Localhost)', 'Windows PC · Opera GX', '2026-09-08 01:04:58'),
(139, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_SOLICITADO_NUEVA_IP', 'IP no registrada (127.0.0.1 (Localhost)) · Código 2FA enviado a dtallesimportsac@gmail.com (Windows PC · Google Chrome)', '127.0.0.1 (Localhost)', 'Windows PC · Opera GX', '2026-09-08 01:04:59'),
(140, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_SOLICITADO_NUEVA_IP', 'IP no registrada (127.0.0.1 (Localhost)) · Código 2FA enviado a dtallesimportsac@gmail.com (Windows PC · Google Chrome)', '127.0.0.1 (Localhost)', 'Windows PC · Opera GX', '2026-09-08 01:08:12'),
(141, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_VALIDADO_IP_REGISTRADA', 'Validación 2FA exitosa. IP (127.0.0.1 (Localhost)) registrada como confiable por 30 días · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Opera GX', '2026-09-08 01:08:19'),
(142, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Opera GX', '127.0.0.1 (Localhost)', 'Windows PC · Opera GX', '2026-09-08 01:17:53'),
(143, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 01:28:27'),
(144, NULL, NULL, 'Carlos Mendoza', 'AUTENTICACIÓN', 'REGISTRO_SOLICITADO_CODIGO_ENVIADO', 'Solicitud de registro enviada con código de verificación para admin@dtallesimport.com (DNI: 72481923)', '127.0.0.1 (Localhost)', 'Dispositivo Web · Navegador Web', '2026-09-08 01:48:48'),
(145, NULL, NULL, 'karina Mamani Alvarez', 'AUTENTICACIÓN', 'REGISTRO_SOLICITADO_CODIGO_ENVIADO', 'Solicitud de registro enviada con código de verificación para karina.cma29@gmail.com (DNI: 72316835)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 01:50:50'),
(146, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 02:29:27'),
(147, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 02:29:36'),
(148, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 02:30:05'),
(149, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 02:30:55'),
(150, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 02:34:48'),
(151, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 02:37:17'),
(152, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 02:38:08'),
(153, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 02:38:33'),
(154, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 02:39:14'),
(155, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'ENLACE_RECUPERACION_ENVIADO', 'Enlace de restablecimiento generado y enviado a dtallesimportsac@gmail.com', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 02:41:22'),
(156, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'CAMBIO_CLAVE_EXITOSO', 'Contraseña actualizada mediante enlace de recuperación.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 02:41:43'),
(157, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 02:41:51'),
(158, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 02:42:01'),
(159, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 02:42:09'),
(160, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_FALLIDO_CREDENCIALES', 'Credenciales incorrectas (Intento 1/5) desde IP 127.0.0.1 (Localhost)', '127.0.0.1 (Localhost)', 'Dispositivo Web · Navegador Web', '2026-09-08 02:48:51'),
(161, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 02:52:05'),
(162, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_SOLICITADO_NUEVA_IP', 'IP no registrada (127.0.0.1 (Localhost)) · Código 2FA enviado a dtallesimportsac@gmail.com (Dispositivo Web · Navegador Web)', '127.0.0.1 (Localhost)', 'Dispositivo Web · Navegador Web', '2026-09-08 02:54:01'),
(163, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 02:54:02'),
(164, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_VALIDADO_IP_REGISTRADA', 'Validación 2FA exitosa. IP (127.0.0.1 (Localhost)) registrada como confiable por 30 días · Dispositivo Web · Navegador Web', '127.0.0.1 (Localhost)', 'Dispositivo Web · Navegador Web', '2026-09-08 02:54:23'),
(165, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_SOLICITADO_NUEVA_IP', 'IP no registrada (127.0.0.1 (Localhost)) · Código 2FA enviado a dtallesimportsac@gmail.com (Dispositivo Web · Navegador Web)', '127.0.0.1 (Localhost)', 'Dispositivo Web · Navegador Web', '2026-09-08 02:55:22'),
(166, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_VALIDADO_IP_REGISTRADA', 'Validación 2FA exitosa. IP (127.0.0.1 (Localhost)) registrada como confiable por 30 días · Dispositivo Web · Navegador Web', '127.0.0.1 (Localhost)', 'Dispositivo Web · Navegador Web', '2026-09-08 02:55:23'),
(167, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'CIERRE_SESION', 'Cierre de sesión manual finalizado.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 02:55:38'),
(168, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_FALLIDO_CREDENCIALES', 'Credenciales incorrectas (Intento 1/5) desde IP 127.0.0.1 (Localhost)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 02:55:43'),
(169, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 02:55:48'),
(170, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 02:56:28'),
(171, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_SOLICITADO_NUEVA_IP', 'IP no registrada (127.0.0.1 (Localhost)) · Código 2FA enviado a dtallesimportsac@gmail.com (Windows PC · Google Chrome)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 03:00:53'),
(172, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_VALIDADO_IP_REGISTRADA', 'Validación 2FA exitosa. IP (127.0.0.1 (Localhost)) registrada como confiable por 30 días · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 03:01:26'),
(173, 1, 1, 'Administrador D\'Talles', 'INVENTARIO', 'EDICION_PRODUCTO', 'Modificación de artículo ID 68 (\"Abridor de botellas\", SKU: PM-53, Stock: 20)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 03:03:30'),
(174, 1, 1, 'Administrador D\'Talles', 'ENTRADAS', 'ENTRADA_STOCK_COMPRA', 'Ingreso de 60 und. de \"Abridor de botellas\" (PM-53) - Factura: F025-406 - Total: S/ 1257.60', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 03:04:23'),
(175, 1, 1, 'Administrador D\'Talles', 'SALIDAS', 'SALIDA_STOCK_DESPACHO', 'Nota de Salida #15 generada para \"Pablo\" (Despacho por Venta Mostrador) - Total: S/ 138.75 (3 artículos despachados)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 03:05:36'),
(176, 1, 1, 'Administrador D\'Talles', 'INVENTARIO', 'AJUSTE_FISICO_STOCK', 'Ajuste en \"Abridor de botellas\" (PM-53): Stock anterior 78 -> Nuevo stock 20 (-58 und.). Motivo: Merma por Rotura de Mercadería', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 03:07:07'),
(177, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'CIERRE_SESION', 'Cierre de sesión manual finalizado.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 03:09:12'),
(178, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 03:09:25'),
(179, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'CIERRE_SESION', 'Cierre de sesión manual finalizado.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 03:25:04'),
(180, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 04:10:56'),
(181, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'CIERRE_SESION', 'Cierre de sesión manual finalizado.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 04:15:35'),
(182, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 04:15:48'),
(183, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_SOLICITADO_NUEVA_IP', 'IP no registrada (127.0.0.1 (Localhost)) · Código 2FA enviado a dtallesimportsac@gmail.com (Windows PC · Google Chrome)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 04:17:51'),
(184, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_SOLICITADO_NUEVA_IP', 'IP no registrada (127.0.0.1 (Localhost)) · Código 2FA enviado a dtallesimportsac@gmail.com (Windows PC · Google Chrome)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 04:18:47'),
(185, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_CODIGO_REENVIADO', 'Nuevo código 2FA solicitado y enviado a dtallesimportsac@gmail.com desde 127.0.0.1 (Localhost)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-08 04:18:56'),
(186, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-10 05:21:22'),
(187, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-10 05:37:01'),
(188, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_SOLICITADO_NUEVA_IP', 'IP no registrada (127.0.0.1 (Localhost)) · Código 2FA enviado a dtallesimportsac@gmail.com (Dispositivo Web · Navegador Web)', '127.0.0.1 (Localhost)', 'Dispositivo Web · Navegador Web', '2026-09-10 05:38:31'),
(189, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_VALIDADO_IP_REGISTRADA', 'Validación 2FA exitosa. IP (127.0.0.1 (Localhost)) registrada como confiable por 30 días · Dispositivo Web · Navegador Web', '127.0.0.1 (Localhost)', 'Dispositivo Web · Navegador Web', '2026-09-10 05:38:31'),
(190, 1, 1, 'Administrador D\'Talles', 'COMPRAS_REQUERIMIENTOS', 'REQUERIMIENTO_CREADO', 'Requerimiento REQ-2026-0001 creado con 2 materiales solicitados (REPOSICIÓN POR STOCK CRÍTICO / ROP - Motivo: QUIEBRE DE STOCK INMINENTE) · Total Est: S/ 361.92', '127.0.0.1 (Localhost)', 'Dispositivo Web · Navegador Web', '2026-09-10 05:38:31'),
(191, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'CIERRE_SESION', 'Cierre de sesión manual finalizado.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-10 05:55:32');
INSERT INTO `bitacora_actividades` (`id`, `usuario_id`, `persona_id`, `usuario_nombre`, `modulo`, `accion`, `detalles`, `ip_origen`, `user_agent`, `fecha_hora`) VALUES
(192, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_FALLIDO_CREDENCIALES', 'Credenciales incorrectas (Intento 1/5) desde IP 127.0.0.1 (Localhost)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-11 04:35:36'),
(193, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-11 04:35:41'),
(194, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'CIERRE_SESION', 'Cierre de sesión manual finalizado.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-11 04:51:10'),
(195, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-11 06:02:40'),
(196, NULL, NULL, 'admin@dtalles.com', 'AUTENTICACIÓN', 'LOGIN_FALLIDO_CREDENCIALES', 'Credenciales incorrectas (Intento 1/5) desde IP 127.0.0.1 (Localhost)', '127.0.0.1 (Localhost)', 'Dispositivo Web · Navegador Web', '2026-09-11 06:33:25'),
(197, NULL, NULL, 'admin@dtalles.com', 'AUTENTICACIÓN', 'LOGIN_FALLIDO_CREDENCIALES', 'Credenciales incorrectas (Intento 1/5) desde IP 127.0.0.1 (Localhost)', '127.0.0.1 (Localhost)', 'Dispositivo Web · Navegador Web', '2026-09-11 06:33:48'),
(198, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-11 06:34:23'),
(199, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'CIERRE_SESION', 'Cierre de sesión manual finalizado.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-11 06:39:19'),
(200, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-11 06:41:29'),
(201, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'CIERRE_SESION', 'Cierre de sesión manual finalizado.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-11 06:58:05'),
(202, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-11 06:58:15'),
(203, NULL, NULL, 'Usuario', 'AUTENTICACIÓN', 'CIERRE_SESION', 'Cierre de sesión manual finalizado.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-12 04:23:06'),
(204, NULL, NULL, 'Usuario', 'AUTENTICACIÓN', 'CIERRE_SESION', 'Cierre de sesión manual finalizado.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-12 04:23:06'),
(205, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-12 05:58:15'),
(206, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-12 06:04:27'),
(207, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-12 06:59:12'),
(208, 1, 1, 'Administrador D\'Talles', 'COMPRAS_REQUERIMIENTOS', 'REQUERIMIENTO_CREADO', 'Requerimiento REQ-2026-0002 creado con 1 materiales solicitados (MERCADERÍA PARA VENTA & BAZAR - Motivo: REPOSICIÓN POR PUNTO DE REORDEN (ROP)) · Total Est: S/ 20.96', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-12 07:07:46'),
(209, 1, 1, 'Administrador D\'Talles', 'COMPRAS_REQUERIMIENTOS', 'REQUERIMIENTO_APROBADO', 'Requerimiento REQ-2026-0001 marcado como APROBADO por Administrador D\'Talles', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-12 07:07:52'),
(210, 1, 1, 'Administrador D\'Talles', 'COMPRAS_REQUERIMIENTOS', 'REQUERIMIENTO_ATENDIDO_INGRESO', 'Requerimiento REQ-2026-0001 atendido exitosamente. 2 productos ingresados al almacén bajo Doc: TR-REQ-2026-0001', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-12 07:08:05'),
(211, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'CIERRE_SESION', 'Cierre de sesión manual finalizado.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-12 07:08:25'),
(212, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-13 05:47:35'),
(213, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-13 06:13:24'),
(214, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_FALLIDO_CREDENCIALES', 'Credenciales incorrectas (Intento 1/5) desde IP 127.0.0.1 (Localhost)', '127.0.0.1 (Localhost)', 'Dispositivo Web · Navegador Web', '2026-09-13 06:15:09'),
(215, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_SOLICITADO_NUEVA_IP', 'IP no registrada (127.0.0.1 (Localhost)) · Código 2FA enviado a dtallesimportsac@gmail.com (Dispositivo Web · Navegador Web)', '127.0.0.1 (Localhost)', 'Dispositivo Web · Navegador Web', '2026-09-13 06:15:29'),
(216, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_IP_CONFIABLE', 'Acceso directo concedido: Dispositivo/IP previamente verificado (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-13 06:16:19'),
(217, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_SOLICITADO_NUEVA_IP', 'IP no registrada (127.0.0.1 (Localhost)) · Código 2FA enviado a dtallesimportsac@gmail.com (Dispositivo Web · Navegador Web)', '127.0.0.1 (Localhost)', 'Dispositivo Web · Navegador Web', '2026-09-13 06:17:19'),
(218, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', '2FA_SOLICITADO_NUEVA_IP', 'IP no registrada (127.0.0.1 (Localhost)) · Código 2FA enviado a dtallesimportsac@gmail.com (Dispositivo Web · Navegador Web)', '127.0.0.1 (Localhost)', 'Dispositivo Web · Navegador Web', '2026-09-13 06:19:15'),
(219, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_ACCESO', 'Acceso concedido exitosamente (127.0.0.1 (Localhost)) · Dispositivo Web · Navegador Web', '127.0.0.1 (Localhost)', 'Dispositivo Web · Navegador Web', '2026-09-13 06:19:37'),
(220, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_ACCESO', 'Acceso concedido exitosamente (127.0.0.1 (Localhost)) · Dispositivo Web · Navegador Web', '127.0.0.1 (Localhost)', 'Dispositivo Web · Navegador Web', '2026-09-13 06:21:07'),
(221, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_ACCESO', 'Acceso concedido exitosamente (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-13 06:23:41'),
(222, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_ACCESO', 'Acceso concedido exitosamente (127.0.0.1 (Localhost)) · Dispositivo Web · Navegador Web', '127.0.0.1 (Localhost)', 'Dispositivo Web · Navegador Web', '2026-09-13 06:33:46'),
(223, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'CIERRE_SESION', 'Cierre de sesión manual finalizado.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-13 07:04:49'),
(224, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_ACCESO', 'Acceso concedido exitosamente (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-13 07:06:02'),
(225, NULL, NULL, 'Sistema', 'PROVEEDORES', 'CONSULTA_API_SUNAT_RUC', 'Consulta de RUC 20119407738 procesada ante padrón de SUNAT', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-13 07:07:38'),
(226, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_ACCESO', 'Acceso concedido exitosamente (127.0.0.1 (Localhost)) · Dispositivo Web · Navegador Web', '127.0.0.1 (Localhost)', 'Dispositivo Web · Navegador Web', '2026-09-13 07:16:30'),
(227, NULL, NULL, 'Sistema', 'PROVEEDORES', 'CONSULTA_API_SUNAT_RUC', 'Consulta en vivo SUNAT RUC 20119407738 exitosa: \"EMP. DE TRANS. FLORES HNOS. SRL.\" (Estado: ACTIVO - HABIDO)', '127.0.0.1 (Localhost)', 'Dispositivo Web · Navegador Web', '2026-09-13 07:16:30'),
(228, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_ACCESO', 'Acceso concedido exitosamente (127.0.0.1 (Localhost)) · Dispositivo Web · Navegador Web', '127.0.0.1 (Localhost)', 'Dispositivo Web · Navegador Web', '2026-09-13 07:16:59'),
(229, NULL, NULL, 'Sistema', 'PROVEEDORES', 'CONSULTA_API_SUNAT_RUC', 'Consulta en vivo SUNAT RUC 20600140281 exitosa: \"MINING & CONSTRUCTION CONCAS E.I.R.L.\" (Estado: BAJA DE OFICIO - HABIDO)', '127.0.0.1 (Localhost)', 'Dispositivo Web · Navegador Web', '2026-09-13 07:17:00'),
(230, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_ACCESO', 'Acceso concedido exitosamente (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-13 07:18:11'),
(231, NULL, NULL, 'Sistema', 'PROVEEDORES', 'CONSULTA_API_SUNAT_RUC', 'Consulta de RUC 20119407738 desde caché: EMP. DE TRANS. FLORES HNOS. SRL.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-13 07:18:55'),
(232, NULL, NULL, 'Sistema', 'PROVEEDORES', 'CONSULTA_API_SUNAT_RUC', 'Consulta en vivo SUNAT RUC 20291973851 exitosa: \"OFICINA NACIONAL DE PROCESOS ELECTORALES\" (Estado: ACTIVO - HABIDO)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-13 07:19:15'),
(233, NULL, NULL, 'Sistema', 'PROVEEDORES', 'CONSULTA_API_SUNAT_RUC', 'Consulta de RUC 20291973851 desde caché: OFICINA NACIONAL DE PROCESOS ELECTORALES', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-13 07:19:25'),
(234, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'CIERRE_SESION', 'Cierre de sesión manual finalizado.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-13 07:21:49'),
(235, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_ACCESO', 'Acceso concedido exitosamente (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-13 07:33:57'),
(236, 1, 1, 'Administrador D\'Talles', 'SALIDAS', 'SALIDA_STOCK_DESPACHO', 'Nota de Salida #16 generada para \"2525\" (Despacho por Venta Mostrador) - Total: S/ 66.56 (2 artículos despachados)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-13 07:35:09'),
(237, NULL, NULL, 'Usuario', 'AUTENTICACIÓN', 'CIERRE_SESION', 'Cierre de sesión manual finalizado.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-13 23:27:38'),
(238, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_ACCESO', 'Acceso concedido exitosamente (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-14 04:32:21'),
(239, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_ACCESO', 'Acceso concedido exitosamente (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-14 05:44:59'),
(240, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_ACCESO', 'Acceso concedido exitosamente (127.0.0.1 (Localhost)) · Dispositivo Web · Navegador Web', '127.0.0.1 (Localhost)', 'Dispositivo Web · Navegador Web', '2026-09-14 06:24:58'),
(241, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_ACCESO', 'Acceso concedido exitosamente (127.0.0.1 (Localhost)) · Dispositivo Web · Navegador Web', '127.0.0.1 (Localhost)', 'Dispositivo Web · Navegador Web', '2026-09-14 06:25:40'),
(242, 1, 1, 'Administrador D\'Talles', 'TRANSFERENCIAS_INTERSEDES', 'TRANSFERENCIA_REQUERIMIENTO_ATENDIDO', 'Requerimiento REQ-2026-0005 atendido. Transferencia TRF-2026-00001 emitida con 2 productos hacia Tienda Mayorista Jr. Cusco (Mesa Redonda)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-14 06:27:20'),
(243, 1, 1, 'Administrador D\'Talles', 'ENTRADAS', 'ENTRADA_STOCK_COMPRA', 'Ingreso de 100 und. de \"Abridor de botellas doble\" (PM-47) - Factura: F001-3300 - Total: S/ 2158.00', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-14 06:49:55'),
(244, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_ACCESO', 'Acceso concedido exitosamente (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-14 07:02:50'),
(245, 1, 1, 'Administrador D\'Talles', 'COMPRAS_REQUERIMIENTOS', 'REQUERIMIENTO_CREADO', 'Requerimiento REQ-2026-0004 creado con 1 materiales solicitados (MERCADERÍA PARA VENTA & BAZAR - Motivo: CONSUMO MENSUAL) · Total Est: S/ 432.60', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-14 07:22:54'),
(246, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'CIERRE_SESION', 'Cierre de sesión manual finalizado.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-14 07:41:09'),
(247, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_ACCESO', 'Acceso concedido exitosamente (127.0.0.1 (Localhost)) · Dispositivo Web · Navegador Web', '127.0.0.1 (Localhost)', 'Dispositivo Web · Navegador Web', '2026-09-14 07:41:35'),
(248, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_ACCESO', 'Acceso concedido exitosamente (127.0.0.1 (Localhost)) · Dispositivo Web · Navegador Web', '127.0.0.1 (Localhost)', 'Dispositivo Web · Navegador Web', '2026-09-14 07:44:08'),
(249, 1, 1, 'Administrador D\'Talles', 'COMPRAS_REQUERIMIENTOS', 'REQUERIMIENTO_CREADO', 'Requerimiento REQ-2026-0006 creado con 1 materiales solicitados (MERCADERÍA PARA VENTA & BAZAR - Motivo: CONSUMO MENSUAL) · Total Est: S/ 98.80', '127.0.0.1 (Localhost)', 'Dispositivo Web · Navegador Web', '2026-09-14 07:44:08'),
(250, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_ACCESO', 'Acceso concedido exitosamente (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-14 07:46:04'),
(251, 1, 1, 'Administrador D\'Talles', 'COMPRAS_REQUERIMIENTOS', 'REQUERIMIENTO_CREADO', 'Requerimiento REQ-2026-0007 creado con 1 materiales solicitados (MERCADERÍA PARA VENTA & BAZAR - Motivo: CONSUMO MENSUAL) · Total Est: S/ 216.30', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-14 07:47:26'),
(252, 1, 1, 'Administrador D\'Talles', 'COMPRAS_REQUERIMIENTOS', 'REQUERIMIENTO_APROBADO', 'Requerimiento REQ-2026-0007 marcado como APROBADO por Administrador D\'Talles', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-14 07:47:51'),
(253, 1, 1, 'Administrador D\'Talles', 'COMPRAS_REQUERIMIENTOS', 'REQUERIMIENTO_RECHAZADO', 'Requerimiento REQ-2026-0007 marcado como RECHAZADO por Administrador D\'Talles', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-14 07:47:55'),
(254, 1, 1, 'Administrador D\'Talles', 'COMPRAS_REQUERIMIENTOS', 'REQUERIMIENTO_CREADO', 'Requerimiento REQ-2026-0008 creado con 1 materiales solicitados (MERCADERÍA PARA VENTA & BAZAR - Motivo: REPOSICIÓN POR PUNTO DE REORDEN (ROP)) · Total Est: S/ 208.00', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-14 08:24:46'),
(255, 1, 1, 'Administrador D\'Talles', 'COMPRAS_REQUERIMIENTOS', 'REQUERIMIENTO_RECHAZADO', 'Requerimiento REQ-2026-0007 marcado como RECHAZADO por Administrador D\'Talles', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-14 08:25:16'),
(256, 1, 1, 'Administrador D\'Talles', 'COMPRAS_REQUERIMIENTOS', 'REQUERIMIENTO_APROBADO', 'Requerimiento REQ-2026-0006 marcado como APROBADO por Administrador D\'Talles', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-14 08:25:27'),
(257, 1, 1, 'Administrador D\'Talles', 'COMPRAS_REQUERIMIENTOS', 'REQUERIMIENTO_APROBADO', 'Requerimiento REQ-2026-0004 marcado como APROBADO por Administrador D\'Talles', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-14 08:25:39'),
(258, 1, 1, 'Administrador D\'Talles', 'COMPRAS_REQUERIMIENTOS', 'REQUERIMIENTO_APROBADO', 'Requerimiento REQ-2026-0008 marcado como APROBADO por Administrador D\'Talles', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-14 08:26:48'),
(259, 1, 1, 'Administrador D\'Talles', 'TRANSFERENCIAS_INTERSEDES', 'TRANSFERENCIA_REQUERIMIENTO_ATENDIDO', 'Requerimiento REQ-2026-0008 atendido. Transferencia TRF-2026-00002 emitida con 1 productos hacia Sede Central - Almacén Principal', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-14 08:26:51'),
(260, NULL, NULL, 'Usuario', 'AUTENTICACIÓN', 'CIERRE_SESION', 'Cierre de sesión manual finalizado.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-14 08:47:33'),
(261, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_ACCESO', 'Acceso concedido exitosamente (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-14 17:09:53'),
(262, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'CIERRE_SESION', 'Cierre de sesión manual finalizado.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-14 17:28:38'),
(263, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_ACCESO', 'Acceso concedido exitosamente (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-14 17:50:45'),
(264, NULL, NULL, 'Usuario', 'AUTENTICACIÓN', 'CIERRE_SESION', 'Cierre de sesión manual finalizado.', '127.0.0.1 (Localhost)', 'Windows PC · Opera GX', '2026-09-14 18:14:16'),
(265, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'CIERRE_SESION', 'Cierre de sesión manual finalizado.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-14 21:07:54'),
(266, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_FALLIDO_CREDENCIALES', 'Credenciales incorrectas (Intento 1/5) desde IP 127.0.0.1 (Localhost)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-14 21:08:56'),
(267, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_FALLIDO_CREDENCIALES', 'Credenciales incorrectas (Intento 2/5) desde IP 127.0.0.1 (Localhost)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-14 21:08:59'),
(268, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_ACCESO', 'Acceso concedido exitosamente (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-14 21:09:09'),
(269, 1, 1, 'Administrador D\'Talles', 'INVENTARIO', 'AJUSTE_FISICO_STOCK', 'Ajuste en \"Abridor de botellas doble\" (PM-47): Stock anterior 105 -> Nuevo stock 104 (-1 und.). Motivo: reposicion faltante', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-14 21:25:36'),
(270, 1, 1, 'Administrador D\'Talles', 'INVENTARIO', 'CREACION_CATEGORIA', 'Nueva categoría creada: \"Cristalería & Menaje Fino\"', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-14 21:28:08'),
(271, NULL, NULL, 'Sistema', 'PROVEEDORES', 'CONSULTA_API_SUNAT_RUC', 'Consulta de RUC 20602278043 desde caché: D\'TALLES IMPORT S.A.C.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-14 21:45:56'),
(272, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_ACCESO', 'Acceso concedido exitosamente (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-14 21:52:30'),
(273, NULL, NULL, 'Sistema', 'PROVEEDORES', 'CONSULTA_API_SUNAT_RUC', 'Consulta de RUC 20556677881 desde caché: PERU CUSTOMS ADVISER S.A.C.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-14 21:52:54'),
(274, 1, 1, 'Administrador D\'Talles', 'COMPRAS_REQUERIMIENTOS', 'REQUERIMIENTO_CREADO', 'Requerimiento REQ-2026-0009 creado con 1 materiales solicitados (MERCADERÍA PARA VENTA & BAZAR - Motivo: CONSUMO MENSUAL) · Total Est: S/ 78.00', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-14 22:01:43'),
(275, 1, 1, 'Administrador D\'Talles', 'COMPRAS_REQUERIMIENTOS', 'REQUERIMIENTO_APROBADO', 'Requerimiento REQ-2026-0009 marcado como APROBADO por Administrador D\'Talles', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-14 22:03:40'),
(276, 1, 1, 'Administrador D\'Talles', 'TRANSFERENCIAS_INTERSEDES', 'TRANSFERENCIA_REQUERIMIENTO_ATENDIDO', 'Requerimiento REQ-2026-0009 atendido. Transferencia TRF-2026-00003 emitida con 1 productos hacia Filial Tienda Miraflores', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-14 22:05:38'),
(277, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'CIERRE_SESION', 'Cierre de sesión manual finalizado.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-14 22:42:35'),
(278, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_ACCESO', 'Acceso concedido exitosamente (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-14 22:44:22'),
(279, 1, 1, 'Administrador D\'Talles', 'INVENTARIO', 'AJUSTE_FISICO_STOCK', 'Ajuste en \"Abridor de botellas\" (PM-53): Stock anterior 20 -> Nuevo stock 18 (-2 und.). Motivo: reposicion faltante', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-14 22:51:48'),
(280, NULL, NULL, 'Sistema', 'PROVEEDORES', 'CONSULTA_API_SUNAT_RUC', 'Consulta de RUC 20556677881 desde caché: PERU CUSTOMS ADVISER S.A.C.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-14 22:55:29'),
(281, 1, 1, 'Administrador D\'Talles', 'COMPRAS_REQUERIMIENTOS', 'REQUERIMIENTO_CREADO', 'Requerimiento REQ-2026-0010 creado con 1 materiales solicitados (MERCADERÍA PARA VENTA & BAZAR - Motivo: CONSUMO MENSUAL) · Total Est: S/ 78.00', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-14 22:56:43'),
(282, 1, 1, 'Administrador D\'Talles', 'COMPRAS_REQUERIMIENTOS', 'REQUERIMIENTO_APROBADO', 'Requerimiento REQ-2026-0010 marcado como APROBADO por Administrador D\'Talles', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-14 22:56:55'),
(283, 1, 1, 'Administrador D\'Talles', 'TRANSFERENCIAS_INTERSEDES', 'TRANSFERENCIA_REQUERIMIENTO_ATENDIDO', 'Requerimiento REQ-2026-0010 atendido. Transferencia TRF-2026-00004 emitida con 1 productos hacia Filial Tienda Miraflores', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-14 22:58:06'),
(284, 1, 1, 'Administrador D\'Talles', 'TRANSFERENCIAS_INTERSEDES', 'TRANSFERENCIA_MANUAL_CREADA', 'Transferencia manual TRF-2026-00005: 100 und. de \"Bolso de cuero\" de Sede Central - Almacén Breña a Sede Central - Almacén Breña', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-14 23:05:39'),
(285, 1, 1, 'Administrador D\'Talles', 'USUARIOS', 'ACTUALIZACION_PERMISOS_RBAC', 'Actualización de matriz de permisos para Karina Mamani Alvarez (Rol: almacenero, Permisos: 12 casillas asignadas)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-14 23:14:41'),
(286, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_ACCESO', 'Acceso concedido exitosamente (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-15 00:53:04'),
(287, 1, 1, 'Administrador D\'Talles', 'INVENTARIO', 'EDICION_PRODUCTO', 'Modificación de artículo ID 70 (\"Abridor de botellas\", SKU: PM-55, Código de Barras: 7750000000708, Stock: 1)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-15 01:03:16'),
(288, NULL, NULL, 'Sistema', 'PROVEEDORES', 'CONSULTA_API_SUNAT_RUC', 'Consulta de RUC 20556677881 desde caché: PERU CUSTOMS ADVISER S.A.C.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-15 01:09:56'),
(289, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_ACCESO', 'Acceso concedido exitosamente (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-15 01:24:17'),
(290, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'CIERRE_SESION', 'Cierre de sesión manual finalizado.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-15 02:14:32'),
(291, 1, 1, 'Administrador D\'Talles', 'AUTENTICACIÓN', 'LOGIN_DIRECTO_ACCESO', 'Acceso concedido exitosamente (127.0.0.1 (Localhost)) · Windows PC · Google Chrome', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-15 02:34:26'),
(292, 1, 1, 'Administrador D\'Talles', 'ENTRADAS', 'ENTRADA_STOCK_COMPRA', 'Ingreso de 1000 und. de \"Abridor de botellas\" (PM-55) - Factura: F00-1 - Total: S/ 21640.00', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-15 02:36:38'),
(293, 1, 1, 'Administrador D\'Talles', 'INVENTARIO', 'AJUSTE_FISICO_STOCK', 'Ajuste en \"Taza de cerámica\" (PM-07): Stock anterior 32 -> Nuevo stock 31 (-1 und.). Motivo: reposicion faltante', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-15 02:39:43'),
(294, NULL, NULL, 'Sistema', 'PROVEEDORES', 'CONSULTA_API_SUNAT_RUC', 'Consulta de RUC 20556677881 desde caché: PERU CUSTOMS ADVISER S.A.C.', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-15 02:42:45'),
(295, 1, 1, 'Administrador D\'Talles', 'COMPRAS_REQUERIMIENTOS', 'REQUERIMIENTO_CREADO', 'Requerimiento REQ-2026-0011 creado con 1 materiales solicitados (MERCADERÍA PARA VENTA & BAZAR - Motivo: CONSUMO MENSUAL) · Total Est: S/ 215.80', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-15 02:43:49'),
(296, 1, 1, 'Administrador D\'Talles', 'COMPRAS_REQUERIMIENTOS', 'REQUERIMIENTO_APROBADO', 'Requerimiento REQ-2026-0011 marcado como APROBADO por Administrador D\'Talles', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-15 02:44:05'),
(297, 1, 1, 'Administrador D\'Talles', 'TRANSFERENCIAS_INTERSEDES', 'TRANSFERENCIA_REQUERIMIENTO_ATENDIDO', 'Requerimiento REQ-2026-0011 atendido. Transferencia TRF-2026-00006 emitida con 1 productos hacia Filial Tienda Miraflores', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-15 02:44:22'),
(298, 1, 1, 'Administrador D\'Talles', 'COMPRAS_REQUERIMIENTOS', 'REQUERIMIENTO_APROBADO', 'Requerimiento REQ-2026-0007 marcado como APROBADO por Administrador D\'Talles', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-15 02:44:54'),
(299, 1, 1, 'Administrador D\'Talles', 'SALIDAS', 'SALIDA_STOCK_DESPACHO', 'Nota de Salida #17 generada para \"client2\" (Despacho por Venta Mostrador) - Total: S/ 143.40 (3 artículos despachados)', '127.0.0.1 (Localhost)', 'Windows PC · Google Chrome', '2026-09-15 02:46:00');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `categorias`
--

CREATE TABLE `categorias` (
  `id` int(11) NOT NULL,
  `nombre` varchar(80) NOT NULL,
  `descripcion` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `categorias`
--

INSERT INTO `categorias` (`id`, `nombre`, `descripcion`) VALUES
(1, 'Vasos y Tazas', NULL),
(2, 'Termos y Botellas', NULL),
(3, 'Decoración y Regalos', NULL),
(4, 'Accesorios de Bar', NULL),
(5, 'Bolsos y Accesorios', NULL),
(6, 'Organizadores del Hogar', NULL),
(7, 'Otros', NULL),
(8, 'Cristalería & Menaje Fino', 'copas de cristal, loza y vajillas importadas');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `clientes`
--

CREATE TABLE `clientes` (
  `id` int(11) NOT NULL,
  `tipo_documento` enum('DNI','RUC','CE','PASAPORTE','SIN_DOC') NOT NULL DEFAULT 'DNI',
  `numero_documento` varchar(20) NOT NULL,
  `nombres_razon_social` varchar(180) NOT NULL,
  `telefono` varchar(30) DEFAULT NULL,
  `correo` varchar(100) DEFAULT NULL,
  `direccion` varchar(255) DEFAULT NULL,
  `tipo_cliente` enum('MINORISTA','MAYORISTA','CORPORATIVO') NOT NULL DEFAULT 'MINORISTA',
  `estado` tinyint(1) NOT NULL DEFAULT 1,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `clientes`
--

INSERT INTO `clientes` (`id`, `tipo_documento`, `numero_documento`, `nombres_razon_social`, `telefono`, `correo`, `direccion`, `tipo_cliente`, `estado`, `creado_en`) VALUES
(1, 'RUC', '20119407738', 'EMP. DE TRANSP. FLORES HNOS. S.R.L.', '01-480-0800', 'contacto@florescorp.pe', 'Av. Paseo de la República 619, La Victoria', 'CORPORATIVO', 1, '2026-09-14 04:29:37'),
(2, 'RUC', '20512345678', 'COMERCIAL SANTA ROSA S.A.C.', '01-428-9900', 'ventas@santarosaperu.com', 'Jr. Andahuaylas 540, Mesa Redonda', 'MAYORISTA', 1, '2026-09-14 04:29:37'),
(3, 'DNI', '45892134', 'JUAN CARLOS PÉREZ MENDOZA', '994821034', 'jperez@gmail.com', 'Av. Arequipa 1420', 'MINORISTA', 1, '2026-09-14 04:29:37'),
(4, 'DNI', '09876543', 'MARÍA ELENA ROJAS TORRES', '987654321', 'mrojas@hotmail.com', 'Jr. Cusco 320', 'MINORISTA', 1, '2026-09-14 04:29:37');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `detalle_orden_compra`
--

CREATE TABLE `detalle_orden_compra` (
  `id` int(11) NOT NULL,
  `orden_compra_id` int(11) NOT NULL,
  `requerimiento_id` int(11) DEFAULT NULL,
  `producto_id` int(11) NOT NULL,
  `cantidad_solicitada` decimal(12,2) NOT NULL,
  `cantidad_recepcionada` decimal(12,2) NOT NULL DEFAULT 0.00,
  `precio_unitario` decimal(12,4) NOT NULL,
  `subtotal` decimal(12,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `detalle_requerimiento`
--

CREATE TABLE `detalle_requerimiento` (
  `id` int(11) NOT NULL,
  `requerimiento_id` int(11) NOT NULL,
  `producto_id` int(11) NOT NULL,
  `cantidad_requerida` int(11) NOT NULL,
  `stock_al_momento` int(11) NOT NULL DEFAULT 0,
  `costo_estimado` decimal(10,2) DEFAULT 0.00,
  `subtotal_estimado` decimal(10,2) DEFAULT 0.00
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `detalle_requerimiento`
--

INSERT INTO `detalle_requerimiento` (`id`, `requerimiento_id`, `producto_id`, `cantidad_requerida`, `stock_al_momento`, `costo_estimado`, `subtotal_estimado`) VALUES
(1, 1, 1, 24, 40, 9.88, 237.12),
(2, 1, 2, 12, 60, 10.40, 124.80),
(3, 2, 68, 1, 20, 20.96, 20.96),
(4, 3, 1, 12, 100, 9.88, 118.56),
(5, 3, 2, 12, 100, 10.40, 124.80),
(6, 4, 70, 20, 1, 21.63, 432.60),
(7, 9, 1, 10, 64, 9.88, 98.80),
(8, 10, 70, 10, 1, 21.63, 216.30),
(9, 11, 26, 10, 48, 20.80, 208.00),
(10, 12, 69, 10, 131, 7.80, 78.00),
(11, 13, 69, 10, 131, 7.80, 78.00),
(12, 14, 64, 10, 104, 21.58, 215.80);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `detalle_transferencia`
--

CREATE TABLE `detalle_transferencia` (
  `id` int(11) NOT NULL,
  `transferencia_id` int(11) NOT NULL,
  `producto_id` int(11) NOT NULL,
  `cantidad_despachada` decimal(12,2) NOT NULL,
  `cantidad_recibida` decimal(12,2) NOT NULL DEFAULT 0.00,
  `costo_unitario` decimal(12,4) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `detalle_transferencia`
--

INSERT INTO `detalle_transferencia` (`id`, `transferencia_id`, `producto_id`, `cantidad_despachada`, `cantidad_recibida`, `costo_unitario`) VALUES
(1, 1, 1, 12.00, 12.00, 9.8800),
(2, 1, 2, 12.00, 12.00, 10.4000),
(3, 2, 26, 10.00, 10.00, 20.8000),
(4, 3, 69, 10.00, 10.00, 7.8000),
(5, 4, 69, 10.00, 10.00, 7.8000),
(6, 5, 26, 100.00, 100.00, 20.8000),
(7, 6, 64, 10.00, 10.00, 21.5800);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `detalle_venta`
--

CREATE TABLE `detalle_venta` (
  `id` int(11) NOT NULL,
  `venta_id` int(11) NOT NULL,
  `producto_id` int(11) NOT NULL,
  `cantidad` int(11) NOT NULL,
  `precio_unitario` decimal(10,2) NOT NULL,
  `subtotal` decimal(10,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `detalle_venta`
--

INSERT INTO `detalle_venta` (`id`, `venta_id`, `producto_id`, `cantidad`, `precio_unitario`, `subtotal`) VALUES
(5, 1, 1, 4, 38.20, 152.80),
(6, 2, 5, 2, 44.95, 89.90),
(7, 3, 8, 5, 42.90, 214.50),
(8, 4, 1, 2, 38.20, 76.40),
(9, 5, 6, 1, 45.00, 45.00),
(10, 6, 24, 5, 23.82, 119.10),
(11, 7, 88, 1, 24.22, 24.22),
(12, 8, 26, 1, 42.34, 42.34),
(13, 9, 88, 1, 24.22, 24.22),
(14, 10, 88, 2, 24.22, 48.44),
(15, 11, 23, 1, 11.45, 11.45),
(16, 12, 88, 1, 24.22, 24.22),
(17, 13, 11, 1, 12.19, 12.19),
(18, 14, 88, 3, 24.22, 72.66),
(19, 15, 68, 2, 40.00, 80.00),
(20, 15, 69, 1, 15.76, 15.76),
(21, 15, 70, 1, 42.99, 42.99),
(22, 16, 26, 1, 42.34, 42.34),
(23, 16, 88, 1, 24.22, 24.22),
(24, 17, 24, 2, 23.82, 47.64),
(25, 17, 68, 2, 40.00, 80.00),
(26, 17, 69, 1, 15.76, 15.76);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `empresas`
--

CREATE TABLE `empresas` (
  `id` int(11) NOT NULL,
  `ruc` varchar(11) NOT NULL,
  `razon_social` varchar(150) NOT NULL,
  `nombre_comercial` varchar(150) NOT NULL,
  `direccion_fiscal` varchar(255) NOT NULL,
  `telefono` varchar(20) DEFAULT NULL,
  `correo` varchar(100) DEFAULT NULL,
  `web` varchar(100) DEFAULT NULL,
  `logo_url` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `empresas`
--

INSERT INTO `empresas` (`id`, `ruc`, `razon_social`, `nombre_comercial`, `direccion_fiscal`, `telefono`, `correo`, `web`, `logo_url`) VALUES
(1, '20602278043', 'D\'TALLES IMPORT SOCIEDAD ANONIMA CERRADA - D\'TALLES IMPORT S.A.C', 'D\'TALLES IMPORT S.A.C.', 'Av. España Nro. 782 Dpto. 701 Int. 701B Res. Fuerte España, Breña, Lima', '(01) 424-8890', 'contacto@dtallesimport.pe', 'www.dtallesimport.pe', NULL);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `grupos_materiales`
--

CREATE TABLE `grupos_materiales` (
  `id` int(11) NOT NULL,
  `codigo_grupo` varchar(20) NOT NULL,
  `nombre_grupo` varchar(100) NOT NULL,
  `descripcion` varchar(255) DEFAULT NULL,
  `estado` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `grupos_materiales`
--

INSERT INTO `grupos_materiales` (`id`, `codigo_grupo`, `nombre_grupo`, `descripcion`, `estado`) VALUES
(1, '001', 'CERÁMICA, VAJILLAS & TAZAS (Partida 69)', 'Tazas de cerámica sublimables, vajillas, platos de porcelana y adornos', 1),
(2, '002', 'PLÁSTICOS & HOGAR (Partida 39)', 'Organizadores, recipientes herméticos, tápers, botellas y polímeros', 1),
(3, '003', 'LÁMPARAS & DECORACIÓN (Partida 94)', 'Lámparas led decorativas, mobiliario auxiliar y letreros luminosos', 1),
(4, '004', 'BAZAR, NOVEDADES & FIESTA (Partidas 96 / 95)', 'Artículos de fiesta, encendedores, bolígrafos, peluches y novedades', 1),
(5, '005', 'VIDRIO & CRISTALERÍA (Partida 70)', 'Copas de cristal, vasos decorativos, frascos herméticos y jarras', 1),
(6, '006', 'CAJAS DE SEGURIDAD & METÁLICOS (Partida 83)', 'Mini cajas de seguridad, candados, campanas y herrajes decorativos', 1),
(13, '007', 'BOLSOS, ESTUCHES & BILLETERAS (Partida 42)', 'Neceseres, estuches de regalo, billeteras y bolsos', 1),
(14, '008', 'PACKAGING & SUMINISTROS EMBALAJE', 'Cajas de regalo troqueladas, cinta embalaje, papel kraft y viruta', 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `guias_remision`
--

CREATE TABLE `guias_remision` (
  `id` int(11) NOT NULL,
  `serie_numero` varchar(20) NOT NULL,
  `fecha_emision` date NOT NULL,
  `fecha_inicio_traslado` date NOT NULL,
  `motivo_traslado` enum('VENTA','TRASLADO_ENTRE_ESTABLECIMIENTOS','COMPRA','DEVOLUCION') NOT NULL,
  `modalidad_transporte` enum('TRANSPORTE_PRIVADO','TRANSPORTE_PUBLICO') NOT NULL,
  `ruc_transportista` varchar(11) DEFAULT NULL,
  `razon_social_transportista` varchar(150) DEFAULT NULL,
  `placa_vehiculo` varchar(15) DEFAULT NULL,
  `dni_chofer` varchar(15) DEFAULT NULL,
  `peso_total_kg` decimal(10,2) NOT NULL DEFAULT 1.00,
  `numero_bultos` int(11) NOT NULL DEFAULT 1,
  `estado_sunat` enum('PENDIENTE','ENVIADO','ACEPTADO','RECHAZADO') NOT NULL DEFAULT 'PENDIENTE'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `marcas`
--

CREATE TABLE `marcas` (
  `id` int(11) NOT NULL,
  `nombre_marca` varchar(80) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `marcas`
--

INSERT INTO `marcas` (`id`, `nombre_marca`) VALUES
(4, 'Bazar Gourmet'),
(7, 'Ceramics & Co.'),
(6, 'D\'Talles Home'),
(9, 'Deco Art'),
(11, 'Direct Import China'),
(1, 'DTalles Home'),
(5, 'Import Direct China'),
(3, 'Luminarc'),
(8, 'Luminarc Import'),
(10, 'Plast Home'),
(2, 'Thermos Pro');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `movimientos_inventario`
--

CREATE TABLE `movimientos_inventario` (
  `id` int(11) NOT NULL,
  `producto_id` int(11) NOT NULL,
  `usuario_id` int(11) DEFAULT NULL,
  `proveedor_id` int(11) DEFAULT NULL,
  `tipo` enum('Entrada','Salida','Ajuste') NOT NULL,
  `motivo` varchar(150) DEFAULT NULL,
  `cantidad` int(11) NOT NULL,
  `monto` decimal(10,2) DEFAULT 0.00,
  `fecha` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `movimientos_inventario`
--

INSERT INTO `movimientos_inventario` (`id`, `producto_id`, `usuario_id`, `proveedor_id`, `tipo`, `motivo`, `cantidad`, `monto`, `fecha`) VALUES
(3, 1, NULL, NULL, 'Entrada', 'Ingreso de Importación Lote #IMP-2026-08 (Asia S.A.C.)', 50, 1910.00, '2026-08-30 06:11:24'),
(4, 5, NULL, NULL, 'Entrada', 'Abastecimiento de Menaje & Hogar (El Trébol S.A.)', 40, 1798.00, '2026-08-30 10:11:24'),
(5, 8, NULL, NULL, 'Entrada', 'Lote de Tazas & Termos Importados (Yiwu Import)', 60, 2574.00, '2026-08-30 16:11:24'),
(6, 1, NULL, NULL, 'Salida', 'Despacho Factura #F001-0042 (Boutique D\'Luz S.A.C.)', 4, 152.80, '2026-08-31 02:11:24'),
(7, 5, NULL, NULL, 'Salida', 'Despacho Boleta #B001-0189 (Bazar San Isidro)', 2, 89.90, '2026-08-31 04:11:24'),
(8, 8, NULL, NULL, 'Salida', 'Despacho Orden #ORD-085 (Novedades Ica Centro)', 5, 214.50, '2026-08-31 05:11:24'),
(9, 1, NULL, NULL, 'Salida', 'Despacho Nota de Salida #NS-091 (Bazar Los Ángeles)', 2, 76.40, '2026-08-31 05:46:24'),
(10, 6, NULL, NULL, 'Salida', 'Venta Directa de Mostrador #NS-092', 1, 45.00, '2026-08-31 06:06:24'),
(11, 24, NULL, NULL, 'Salida', 'Venta POS #V-6 (Lucia)', 5, 119.10, '2026-08-31 08:08:12'),
(12, 88, NULL, NULL, 'Salida', 'Venta POS #V-7 (xxxxxx)', 1, 24.22, '2026-08-31 08:09:56'),
(13, 25, NULL, NULL, 'Entrada', 'FDF-002', 100, 1820.00, '2026-08-31 21:29:59'),
(14, 26, NULL, NULL, 'Salida', 'Venta POS #V-8 (Lucas)', 1, 42.34, '2026-08-31 21:32:01'),
(15, 88, NULL, NULL, 'Salida', 'Venta POS #V-9 (Lucas)', 1, 24.22, '2026-08-31 21:32:41'),
(16, 24, NULL, NULL, 'Entrada', 'FDF-008', 100, 1248.00, '2026-08-31 22:24:42'),
(17, 88, NULL, NULL, 'Salida', 'Venta POS #V-10 (Paul)', 2, 48.44, '2026-08-31 22:26:39'),
(18, 23, NULL, NULL, 'Salida', 'Venta POS #V-11 (Gabriela)', 1, 11.45, '2026-08-31 22:28:12'),
(19, 89, NULL, NULL, 'Entrada', 'FDF-027', 10, 117.00, '2026-08-31 22:47:24'),
(20, 64, NULL, NULL, 'Entrada', 'Ingreso de mercadería / Compra', 1, 21.58, '2026-08-31 22:50:52'),
(21, 75, NULL, NULL, 'Entrada', 'FDF-330', 50, 936.00, '2026-08-31 23:24:22'),
(22, 88, NULL, NULL, 'Salida', 'Venta POS #V-12 (Pool)', 1, 24.22, '2026-08-31 23:25:49'),
(23, 85, NULL, NULL, 'Entrada', 'FDF-202', 50, 658.00, '2026-08-31 23:34:15'),
(24, 11, NULL, NULL, 'Salida', 'Venta POS #V-13 (Despacho de Almacén)', 1, 12.19, '2026-08-31 23:36:07'),
(25, 88, NULL, NULL, 'Salida', 'Venta POS #V-14 (Ruth)', 3, 72.66, '2026-09-01 03:33:24'),
(26, 68, NULL, NULL, 'Ajuste', 'Ajuste de Inventario: reposicion faltante (De 75 a 2)', 2, 1530.08, '2026-09-07 22:33:18'),
(27, 83, NULL, NULL, 'Ajuste', 'Ajuste de Inventario: Merma por Rotura de Mercadería (De 50 a 2)', 2, 444.48, '2026-09-08 00:27:41'),
(28, 83, NULL, NULL, 'Ajuste', 'Ajuste de Inventario: Merma por Rotura de Mercadería (De 2 a 50)', 50, 444.48, '2026-09-08 00:27:55'),
(29, 83, NULL, NULL, 'Ajuste', 'Ajuste de Inventario: Merma por Rotura de Mercadería (De 50 a 2)', 2, 444.48, '2026-09-08 00:27:59'),
(30, 83, NULL, NULL, 'Ajuste', 'Ajuste de Inventario: Merma por Rotura de Mercadería (De 2 a 50)', 50, 444.48, '2026-09-08 00:28:11'),
(31, 68, NULL, NULL, 'Ajuste', 'Ajuste de Inventario: Merma por Rotura de Mercadería (De 2 a 1)', 1, 20.96, '2026-09-08 00:28:18'),
(32, 68, NULL, NULL, 'Ajuste', 'Ajuste de Inventario: Merma por Rotura de Mercadería (De 1 a 20)', 20, 398.24, '2026-09-08 00:28:23'),
(33, 68, NULL, NULL, 'Ajuste', 'Ajuste de Inventario: Merma por Rotura de Mercadería (De 20 a 18)', 18, 41.92, '2026-09-08 00:33:27'),
(34, 68, NULL, NULL, 'Ajuste', 'Ajuste de Inventario: Merma por Rotura de Mercadería (De 18 a 20)', 20, 41.92, '2026-09-08 00:33:35'),
(35, 68, NULL, NULL, 'Ajuste', 'Ajuste de Inventario: Merma por Rotura de Mercadería (De 20 a 18)', 18, 41.92, '2026-09-08 00:33:57'),
(36, 68, NULL, NULL, 'Ajuste', 'Ajuste de Inventario: Merma por Rotura de Mercadería (De 18 a 20)', 20, 41.92, '2026-09-08 00:34:04'),
(37, 68, NULL, NULL, 'Ajuste', 'Ajuste de Inventario: Merma por Rotura de Mercadería (De 20 a 18)', 18, 41.92, '2026-09-08 00:36:24'),
(38, 68, NULL, NULL, 'Ajuste', 'Ajuste de Inventario: Merma por Rotura de Mercadería (De 18 a 20)', 20, 41.92, '2026-09-08 00:36:29'),
(39, 68, NULL, NULL, 'Entrada', 'Factura F025-406 · [RUC: 20601894235] Consorcio Bazar & Hogar Perú E.I.R.L.', 60, 1257.60, '2026-09-08 03:04:23'),
(40, 68, NULL, NULL, 'Salida', 'Nota de Salida #15 - Pablo', 2, 80.00, '2026-09-08 03:05:36'),
(41, 69, NULL, NULL, 'Salida', 'Nota de Salida #15 - Pablo', 1, 15.76, '2026-09-08 03:05:36'),
(42, 70, NULL, NULL, 'Salida', 'Nota de Salida #15 - Pablo', 1, 42.99, '2026-09-08 03:05:36'),
(43, 68, NULL, NULL, 'Ajuste', 'Ajuste de Inventario: Merma por Rotura de Mercadería (De 78 a 20)', 20, 1215.68, '2026-09-08 03:07:07'),
(44, 1, NULL, NULL, 'Entrada', 'Atención Requerimiento REQ-2026-0001 (Doc: TR-REQ-2026-0001)', 24, 237.12, '2026-09-12 07:08:05'),
(45, 2, NULL, NULL, 'Entrada', 'Atención Requerimiento REQ-2026-0001 (Doc: TR-REQ-2026-0001)', 12, 124.80, '2026-09-12 07:08:05'),
(46, 26, NULL, NULL, 'Salida', 'Nota de Salida #16 - 2525', 1, 42.34, '2026-09-13 07:35:09'),
(47, 88, NULL, NULL, 'Salida', 'Nota de Salida #16 - 2525', 1, 24.22, '2026-09-13 07:35:09'),
(48, 1, NULL, NULL, 'Salida', 'Transferencia Inter-Sedes TRF-2026-00001 -> Tienda Mayorista Jr. Cusco (Mesa Redonda) (Req: REQ-2026-0005)', 12, 118.56, '2026-09-14 06:27:20'),
(49, 2, NULL, NULL, 'Salida', 'Transferencia Inter-Sedes TRF-2026-00001 -> Tienda Mayorista Jr. Cusco (Mesa Redonda) (Req: REQ-2026-0005)', 12, 124.80, '2026-09-14 06:27:20'),
(50, 64, NULL, NULL, 'Entrada', 'Factura F001-3300 · [RUC: 20608912344] Comercializadora Yiwu Import S.A.C.', 100, 2158.00, '2026-09-14 06:49:55'),
(51, 26, NULL, NULL, 'Salida', 'Transferencia Inter-Sedes TRF-2026-00002 -> Sede Central - Almacén Principal (Req: REQ-2026-0008)', 10, 208.00, '2026-09-14 08:26:51'),
(52, 64, NULL, NULL, 'Ajuste', 'Ajuste de Inventario: reposicion faltante (De 105 a 104)', 104, 21.58, '2026-09-14 21:25:36'),
(53, 69, NULL, NULL, 'Salida', 'Transferencia Inter-Sedes TRF-2026-00003 -> Filial Tienda Miraflores (Req: REQ-2026-0009)', 10, 78.00, '2026-09-14 22:05:38'),
(54, 68, NULL, NULL, 'Ajuste', 'Ajuste de Inventario: reposicion faltante (De 20 a 18)', 18, 41.92, '2026-09-14 22:51:48'),
(55, 69, NULL, NULL, 'Salida', 'Transferencia Inter-Sedes TRF-2026-00004 -> Filial Tienda Miraflores (Req: REQ-2026-0010)', 10, 78.00, '2026-09-14 22:58:06'),
(56, 26, NULL, NULL, 'Salida', 'Transferencia Inter-Sedes TRF-2026-00005 (Sede Central - Almacén Breña -> Sede Central - Almacén Breña)', 100, 2080.00, '2026-09-14 23:05:39'),
(57, 70, NULL, NULL, 'Entrada', 'Factura F00-1 · [RUC: 20492837192] AGENCIA DE ADUANA RABANAL S.A.C.', 1000, 21640.00, '2026-09-15 02:36:38'),
(58, 9, NULL, NULL, 'Ajuste', 'Ajuste de Inventario: reposicion faltante (De 32 a 31)', 31, 9.36, '2026-09-15 02:39:43'),
(59, 64, NULL, NULL, 'Salida', 'Transferencia Inter-Sedes TRF-2026-00006 -> Filial Tienda Miraflores (Req: REQ-2026-0011)', 10, 215.80, '2026-09-15 02:44:22'),
(60, 24, NULL, NULL, 'Salida', 'Nota de Salida #17 - client2', 2, 47.64, '2026-09-15 02:46:00'),
(61, 68, NULL, NULL, 'Salida', 'Nota de Salida #17 - client2', 2, 80.00, '2026-09-15 02:46:00'),
(62, 69, NULL, NULL, 'Salida', 'Nota de Salida #17 - client2', 1, 15.76, '2026-09-15 02:46:00');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `ordenes_compra`
--

CREATE TABLE `ordenes_compra` (
  `id` int(11) NOT NULL,
  `numero_oc` varchar(30) NOT NULL,
  `proveedor_id` int(11) NOT NULL,
  `filial_propietaria_id` int(11) NOT NULL,
  `almacen_destino_id` int(11) NOT NULL,
  `fecha_oc` date NOT NULL,
  `moneda` varchar(5) NOT NULL DEFAULT 'PEN',
  `subtotal` decimal(12,2) NOT NULL DEFAULT 0.00,
  `igv` decimal(12,2) NOT NULL DEFAULT 0.00,
  `total` decimal(12,2) NOT NULL DEFAULT 0.00,
  `estado` enum('EMITIDA','EN_TRANSITO','RECEPCIONADA_PARCIAL','RECEPCIONADA_TOTAL','ANULADA') NOT NULL DEFAULT 'EMITIDA',
  `observaciones` text DEFAULT NULL,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `permisos`
--

CREATE TABLE `permisos` (
  `id` int(11) NOT NULL,
  `modulo` varchar(50) NOT NULL,
  `clave_permiso` varchar(80) NOT NULL,
  `descripcion` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `permisos`
--

INSERT INTO `permisos` (`id`, `modulo`, `clave_permiso`, `descripcion`) VALUES
(1, 'INVENTARIO', 'INVENTARIO_VER', 'Consulta de catálogo y existencias'),
(2, 'INVENTARIO', 'INVENTARIO_EDITAR', 'Crear y actualizar artículos'),
(3, 'KARDEX', 'KARDEX_VER', 'Consulta de movimientos y valuación'),
(4, 'VENTAS', 'VENTAS_CREAR', 'Cobro y despacho en POS'),
(5, 'COMPRAS', 'REQUERIMIENTOS_CREAR', 'Solicitud de materiales'),
(6, 'COMPRAS', 'REQUERIMIENTOS_APROBAR', 'Autorización gerencial de pedidos'),
(7, 'LOGISTICA', 'TRASLADOS_CREAR', 'Despacho de stock entre filiales'),
(8, 'SEGURIDAD', 'AUDITORIA_VER', 'Consulta de bitácora y accesos');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `personas`
--

CREATE TABLE `personas` (
  `id` int(11) NOT NULL,
  `dni` varchar(15) NOT NULL,
  `nombres` varchar(80) NOT NULL,
  `apellidos` varchar(80) NOT NULL,
  `telefono` varchar(20) DEFAULT NULL,
  `correo` varchar(100) DEFAULT NULL,
  `direccion` varchar(150) DEFAULT NULL,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `personas`
--

INSERT INTO `personas` (`id`, `dni`, `nombres`, `apellidos`, `telefono`, `correo`, `direccion`, `creado_en`) VALUES
(1, '20608945', 'Administrador', 'D\'Talles Import', '987654321', 'dtallesimportsac@gmail.com', 'Ica, Perú', '2026-09-03 05:25:33'),
(2, '72481923', 'Karina', 'Mamani Alvarez', '956123456', 'karina.maalv@gmail.com', 'Ica, Perú', '2026-09-03 05:25:33');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `productos`
--

CREATE TABLE `productos` (
  `id` int(11) NOT NULL,
  `codigo` varchar(30) NOT NULL,
  `codigo_barra` varchar(100) DEFAULT NULL,
  `nombre` varchar(150) NOT NULL,
  `categoria_id` int(11) NOT NULL,
  `costo` decimal(10,2) NOT NULL DEFAULT 0.00,
  `precio` decimal(10,2) NOT NULL DEFAULT 0.00,
  `stock` int(11) NOT NULL DEFAULT 0,
  `stock_minimo` int(11) NOT NULL DEFAULT 3,
  `estado` tinyint(1) NOT NULL DEFAULT 1,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `productos`
--

INSERT INTO `productos` (`id`, `codigo`, `codigo_barra`, `nombre`, `categoria_id`, `costo`, `precio`, `stock`, `stock_minimo`, `estado`, `creado_en`) VALUES
(1, 'KT22-322', '7750000000018', 'Vaso de plástico', 1, 9.88, 22.21, 64, 6, 1, '2026-08-27 06:28:52'),
(2, 'KT22-323', '7750000000028', 'Vaso de plástico', 1, 10.40, 18.90, 72, 9, 1, '2026-08-27 06:28:52'),
(3, 'PM-01', '7750000000038', 'Taza de cerámica', 1, 9.10, 18.13, 32, 5, 1, '2026-08-27 06:28:52'),
(4, 'PM-02', '7750000000048', 'Taza de cerámica', 1, 9.36, 18.31, 32, 5, 1, '2026-08-27 06:28:52'),
(5, 'PM-03', '7750000000058', 'Taza de cerámica', 1, 8.32, 19.27, 32, 5, 1, '2026-08-27 06:28:52'),
(6, 'PM-04', '7750000000068', 'Taza de cerámica', 1, 9.10, 20.69, 32, 5, 1, '2026-08-27 06:28:52'),
(7, 'PM-05', '7750000000078', 'Taza de cerámica', 1, 8.32, 20.17, 32, 5, 1, '2026-08-27 06:28:52'),
(8, 'PM-06', '7750000000088', 'Taza de cerámica', 1, 9.62, 17.90, 32, 5, 1, '2026-08-27 06:28:52'),
(9, 'PM-07', '7750000000098', 'Taza de cerámica', 1, 9.36, 19.61, 31, 5, 1, '2026-08-27 06:28:52'),
(10, 'PM-08', '7750000000108', 'Taza de cerámica', 1, 9.36, 17.04, 32, 5, 1, '2026-08-27 06:28:52'),
(11, 'PM-09', '7750000000118', 'Taza de cerámica', 1, 6.24, 12.19, 47, 7, 1, '2026-08-27 06:28:52'),
(12, 'PM-10', '7750000000128', 'Taza de cerámica', 1, 9.10, 19.60, 32, 5, 1, '2026-08-27 06:28:52'),
(13, 'PM-101', '7750000000138', 'Vaso resina y acero inoxidable', 1, 7.54, 13.71, 36, 5, 1, '2026-08-27 06:28:52'),
(14, 'PM-102', '7750000000148', 'Vaso resina y acero inoxidable', 1, 12.58, 24.39, 36, 5, 1, '2026-08-27 06:28:52'),
(15, 'PM-103', '7750000000158', 'Vaso resina y acero inoxidable', 1, 13.16, 29.67, 36, 5, 1, '2026-08-27 06:28:52'),
(16, 'PM-104', '7750000000168', 'Vaso de plástico', 1, 12.48, 27.22, 60, 9, 1, '2026-08-27 06:28:52'),
(17, 'PM-105', '7750000000178', 'Vaso de plástico', 1, 14.04, 27.44, 60, 9, 1, '2026-08-27 06:28:52'),
(18, 'PM-106', '7750000000188', 'Vaso de plástico', 1, 13.00, 28.76, 60, 9, 1, '2026-08-27 06:28:52'),
(19, 'PM-107', '7750000000198', 'Vaso de plástico', 1, 9.83, 23.26, 80, 12, 1, '2026-08-27 06:28:52'),
(20, 'PM-108', '7750000000208', 'Vaso de plástico', 1, 11.18, 20.17, 50, 7, 1, '2026-08-27 06:28:52'),
(21, 'PM-109', '7750000000218', 'Vaso de plástico', 1, 8.32, 19.67, 80, 12, 1, '2026-08-27 06:28:52'),
(22, 'PM-11', '7750000000228', 'Taza de cerámica', 1, 9.10, 20.83, 48, 7, 1, '2026-08-27 06:28:52'),
(23, 'PM-110', '7750000000238', 'Taza de cerámica', 1, 5.62, 11.45, 47, 7, 1, '2026-08-27 06:28:52'),
(24, 'PM-111', '7750000000248', 'Bolso de cuero', 5, 12.48, 23.82, 123, 5, 1, '2026-08-27 06:28:52'),
(25, 'PM-112', '7750000000258', 'Bolso de cuero', 5, 18.20, 44.95, 160, 9, 1, '2026-08-27 06:28:52'),
(26, 'PM-113', '7750000000268', 'Bolso de cuero', 5, 20.80, 42.34, 48, 1, 1, '2026-08-27 06:28:52'),
(27, 'PM-114', '7750000000278', 'Mochila plástico y ABS', 5, 311.48, 580.89, 13, 5, 1, '2026-08-27 06:28:52'),
(28, 'PM-115', '7750000000288', 'Mochila de tela nylon', 5, 21.84, 40.79, 25, 5, 1, '2026-08-27 06:28:52'),
(29, 'PM-116', '7750000000298', 'Mochila de tela nylon', 5, 23.92, 57.25, 27, 5, 1, '2026-08-27 06:28:52'),
(30, 'PM-117', '7750000000308', 'Medias de poliéster y algodón', 7, 1.09, 2.42, 300, 45, 1, '2026-08-27 06:28:52'),
(31, 'PM-12', '7750000000318', 'Taza de cerámica', 1, 8.32, 19.68, 32, 5, 1, '2026-08-27 06:28:52'),
(32, 'PM-13', '7750000000328', 'Taza de cerámica', 1, 9.36, 21.63, 32, 5, 1, '2026-08-27 06:28:52'),
(33, 'PM-14', '7750000000338', 'Taza de cerámica', 1, 9.10, 19.80, 24, 5, 1, '2026-08-27 06:28:52'),
(34, 'PM-15', '7750000000348', 'Taza de cerámica', 1, 9.62, 23.87, 24, 5, 1, '2026-08-27 06:28:52'),
(35, 'PM-16', '7750000000358', 'Botella de agua acero inoxidable y plástico', 2, 14.46, 29.86, 20, 5, 1, '2026-08-27 06:28:52'),
(36, 'PM-17', '7750000000368', 'Vaso de plástico', 1, 8.22, 17.97, 60, 9, 1, '2026-08-27 06:28:52'),
(37, 'PM-18', '7750000000378', 'Vaso de plástico', 1, 10.24, 24.38, 90, 13, 1, '2026-08-27 06:28:52'),
(38, 'PM-19', '7750000000388', 'Vaso de plástico', 1, 9.46, 21.12, 72, 10, 1, '2026-08-27 06:28:52'),
(39, 'PM-20', '7750000000398', 'Vaso de vidrio', 1, 7.80, 18.74, 60, 9, 1, '2026-08-27 06:28:52'),
(40, 'PM-21', '7750000000408', 'Vaso con compartimento para galletas, plástico', 1, 11.08, 24.42, 60, 9, 1, '2026-08-27 06:28:52'),
(41, 'PM-22', '7750000000418', 'Vaso de plástico', 1, 9.72, 22.29, 60, 9, 1, '2026-08-27 06:28:52'),
(42, 'PM-23', '7750000000428', 'Vaso de vidrio', 1, 6.76, 12.38, 60, 9, 1, '2026-08-27 06:28:52'),
(43, 'PM-24', '7750000000438', 'Vaso de vidrio', 1, 7.80, 15.28, 60, 9, 1, '2026-08-27 06:28:52'),
(44, 'PM-25', '7750000000448', 'Vaso de vidrio', 1, 7.80, 15.62, 60, 9, 1, '2026-08-27 06:28:52'),
(45, 'PM-26', '7750000000458', 'Vaso de vidrio', 1, 7.80, 14.48, 60, 9, 1, '2026-08-27 06:28:52'),
(46, 'PM-27', '7750000000468', 'Vaso de vidrio', 1, 7.80, 15.31, 60, 9, 1, '2026-08-27 06:28:52'),
(47, 'PM-28', '7750000000478', 'Termo diseño mascota', 2, 11.80, 22.07, 60, 9, 1, '2026-08-27 06:28:52'),
(48, 'PM-29', '7750000000488', 'Termo oso con indicador de temperatura', 2, 5.10, 10.17, 50, 7, 1, '2026-08-27 06:28:52'),
(49, 'PM-30', '7750000000498', 'Termo con indicador de temperatura', 2, 4.58, 10.28, 50, 7, 1, '2026-08-27 06:28:52'),
(50, 'PM-32', '7750000000508', 'Termo diseño mascota espacial', 2, 14.30, 29.39, 40, 6, 1, '2026-08-27 06:28:52'),
(51, 'PM-33', '7750000000518', 'Termo diseño osito', 2, 12.64, 26.03, 60, 9, 1, '2026-08-27 06:28:52'),
(52, 'PM-35', '7750000000528', 'Vaso de plástico', 1, 4.94, 9.62, 100, 15, 1, '2026-08-27 06:28:52'),
(53, 'PM-36', '7750000000538', 'Vaso de plástico', 1, 6.71, 13.33, 60, 9, 1, '2026-08-27 06:28:52'),
(54, 'PM-37', '7750000000548', 'Taza de cerámica', 1, 7.23, 17.75, 48, 7, 1, '2026-08-27 06:28:52'),
(55, 'PM-38', '7750000000558', 'Taza de cerámica', 1, 7.80, 17.58, 48, 7, 1, '2026-08-27 06:28:52'),
(56, 'PM-39', '7750000000568', 'Lámpara de globo terráqueo levitación magnética, plástico', 3, 26.78, 59.62, 20, 5, 1, '2026-08-27 06:28:52'),
(57, 'PM-40', '7750000000578', 'Lámpara astronauta lunar (sentado), resina', 3, 46.28, 88.85, 10, 5, 1, '2026-08-27 06:28:52'),
(58, 'PM-41', '7750000000588', 'Lámpara astronauta lunar (de pie), resina', 3, 46.28, 106.92, 10, 5, 1, '2026-08-27 06:28:52'),
(59, 'PM-42', '7750000000598', 'Lámpara astronauta lunar (pared), resina', 3, 46.28, 88.60, 10, 5, 1, '2026-08-27 06:28:52'),
(60, 'PM-43', '7750000000608', 'Vaso plástico y acero inoxidable', 1, 5.72, 11.82, 60, 9, 1, '2026-08-27 06:28:52'),
(61, 'PM-44', '7750000000618', 'Vaso de plástico', 1, 13.10, 32.65, 60, 9, 1, '2026-08-27 06:28:52'),
(62, 'PM-45', '7750000000628', 'Botella de licor, vidrio', 4, 8.84, 19.87, 30, 5, 1, '2026-08-27 06:28:52'),
(63, 'PM-46', '7750000000638', 'Vaso doble de vidrio para llevar', 1, 2.70, 5.91, 50, 7, 1, '2026-08-27 06:28:52'),
(64, 'PM-47', '7750000000648', 'Abridor de botellas doble', 4, 21.58, 49.19, 104, 5, 1, '2026-08-27 06:28:52'),
(65, 'PM-48', '7750000000658', 'Vaso de vidrio', 1, 2.44, 5.83, 36, 5, 1, '2026-08-27 06:28:52'),
(66, 'PM-51', '7750000000668', 'Taza de cerámica', 1, 6.97, 16.33, 30, 5, 1, '2026-08-27 06:28:52'),
(67, 'PM-52', '7750000000678', 'Vaso de vidrio', 1, 8.32, 16.31, 60, 9, 1, '2026-08-27 06:28:52'),
(68, 'PM-53', '7750000000688', 'Abridor de botellas', 4, 20.96, 40.00, 16, 11, 1, '2026-08-27 06:28:52'),
(69, 'PM-54', '7750000000698', 'Abridor de botellas', 4, 7.80, 15.76, 130, 1, 1, '2026-08-27 06:28:52'),
(70, 'PM-55', '7750000000708', 'Abridor de botellas', 4, 21.64, 50.00, 1001, 11, 1, '2026-08-27 06:28:52'),
(71, 'PM-56', '7750000000718', 'Taza de cerámica', 1, 6.45, 12.56, 48, 7, 1, '2026-08-27 06:28:52'),
(72, 'PM-57', '7750000000728', 'Porta papel toalla, resina', 6, 13.26, 32.62, 12, 5, 1, '2026-08-27 06:28:52'),
(73, 'PM-58', '7750000000738', 'Termo acero inoxidable forrado peluche', 2, 12.06, 29.11, 60, 9, 1, '2026-08-27 06:28:52'),
(74, 'PM-59', '7750000000748', 'Vaso de plástico', 1, 9.88, 19.96, 48, 7, 1, '2026-08-27 06:28:52'),
(75, 'PM-60', '7750000000758', 'Termo', 2, 18.72, 42.28, 80, 5, 1, '2026-08-27 06:28:52'),
(76, 'PM-61', '7750000000768', 'Termo doble pared acero inoxidable', 2, 13.10, 27.21, 30, 5, 1, '2026-08-27 06:28:52'),
(77, 'PM-63', '7750000000778', 'Taza de cerámica', 1, 5.98, 14.59, 48, 7, 1, '2026-08-27 06:28:52'),
(78, 'PM-64', '7750000000788', 'Pistola lanza-espuma para champán/cerveza, plástico', 4, 10.14, 21.51, 52, 7, 1, '2026-08-27 06:28:52'),
(79, 'PM-65', '7750000000798', 'Pistola lanza-espuma diseño grafiti, plástico', 4, 12.38, 24.58, 120, 18, 1, '2026-08-27 06:28:52'),
(80, 'PM-66', '7750000000808', 'Termo diseño corona 350ml', 2, 9.72, 19.17, 60, 9, 1, '2026-08-27 06:28:52'),
(81, 'PM-67', '7750000000818', 'Vaso de plástico', 1, 9.57, 20.99, 60, 9, 1, '2026-08-27 06:28:52'),
(82, 'PM-68', '7750000000828', 'Vaso de vidrio borosilicato con tapa de bambú', 1, 5.67, 11.25, 50, 7, 1, '2026-08-27 06:28:52'),
(83, 'PM-69', '7750000000838', 'Botella de vidrio con funda de cuero 500ml', 2, 9.26, 20.46, 50, 7, 1, '2026-08-27 06:28:52'),
(84, 'PM-70', '7750000000848', 'Vaso de plástico', 1, 3.54, 8.60, 60, 9, 1, '2026-08-27 06:28:52'),
(85, 'PM-71', '7750000000858', 'Termo', 2, 13.16, 27.37, 90, 6, 1, '2026-08-27 06:28:52'),
(86, 'PM-72', '7750000000868', 'Termo acero inoxidable 304, 500ml', 2, 8.22, 16.06, 50, 7, 1, '2026-08-27 06:28:52'),
(87, 'PM-74', '7750000000878', 'Vaso de vidrio con infusor de té, base delgada', 1, 8.32, 20.79, 50, 7, 1, '2026-08-27 06:28:52'),
(88, 'PM-75', '7750000000888', 'Alcancía, ABS y plástico', 3, 11.23, 24.22, 39, 3, 1, '2026-08-27 06:28:52'),
(89, 'PM-76', '7750000000898', 'Caja organizadora de llaves, MDF', 6, 11.70, 21.80, 42, 5, 1, '2026-08-27 06:28:52'),
(90, 'PM-77', '7750000000908', 'Caja organizadora de llaves, MDF', 6, 11.70, 21.45, 32, 5, 1, '2026-08-27 06:28:52'),
(91, 'PM-78', '7750000000918', 'Caja organizadora de llaves, MDF', 6, 11.70, 21.96, 32, 5, 1, '2026-08-27 06:28:52'),
(92, 'PM-79', '7750000000928', 'Caja organizadora de llaves, MDF', 6, 11.18, 25.03, 32, 5, 1, '2026-08-27 06:28:52'),
(93, 'PM-80', '7750000000938', 'Figura decorativa, resina', 3, 15.60, 36.73, 25, 5, 1, '2026-08-27 06:28:52'),
(94, 'PM-81', '7750000000948', 'Figura decorativa, resina', 3, 19.76, 41.41, 5, 5, 1, '2026-08-27 06:28:52'),
(95, 'PM-82', '7750000000958', 'Figura decorativa, resina', 3, 21.84, 40.28, 12, 5, 1, '2026-08-27 06:28:52'),
(96, 'PM-84', '7750000000968', 'Figura decorativa, resina', 3, 7.02, 14.51, 36, 5, 1, '2026-08-27 06:28:52'),
(97, 'PM-85', '7750000000978', 'Figura decorativa, resina', 3, 11.44, 28.57, 24, 5, 1, '2026-08-27 06:28:52'),
(98, 'PM-86', '7750000000988', 'Figura decorativa, resina', 3, 7.02, 15.24, 48, 7, 1, '2026-08-27 06:28:52'),
(99, 'PM-88', '7750000000998', 'Figura decorativa, resina', 3, 17.68, 43.84, 12, 5, 1, '2026-08-27 06:28:52'),
(100, 'PM-91', '7750000001008', 'Vaso resina y acero inoxidable', 1, 7.28, 17.49, 36, 5, 1, '2026-08-27 06:28:52'),
(101, 'PM-92', '7750000001018', 'Vaso resina y acero inoxidable', 1, 7.44, 13.45, 36, 5, 1, '2026-08-27 06:28:52'),
(102, 'PM-94', '7750000001028', 'Vaso resina y acero inoxidable', 1, 9.46, 21.80, 36, 5, 1, '2026-08-27 06:28:52'),
(103, 'PM-95', '7750000001038', 'Vaso resina y acero inoxidable', 1, 13.00, 29.60, 36, 5, 1, '2026-08-27 06:28:52'),
(104, 'PM-96', '7750000001048', 'Vaso resina y acero inoxidable', 1, 11.44, 24.89, 36, 5, 1, '2026-08-27 06:28:52'),
(105, 'PM-97', '7750000001058', 'Vaso resina y acero inoxidable', 1, 13.00, 25.83, 36, 5, 1, '2026-08-27 06:28:52'),
(106, 'PM-98', '7750000001068', 'Vaso resina y acero inoxidable', 1, 13.00, 29.23, 36, 5, 1, '2026-08-27 06:28:52'),
(107, 'PM -250', '7750000001078', 'Porta retratos', 3, 15.00, 25.00, 50, 5, 1, '2026-08-31 08:02:04'),
(108, 'PM-650', '7750000001088', 'Lampara', 3, 15.00, 25.00, 100, 3, 1, '2026-08-31 21:21:57');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `proveedores`
--

CREATE TABLE `proveedores` (
  `id` int(11) NOT NULL,
  `razon_social` varchar(150) NOT NULL,
  `ruc` varchar(11) DEFAULT NULL,
  `contacto` varchar(100) DEFAULT NULL,
  `telefono` varchar(20) DEFAULT NULL,
  `correo` varchar(100) DEFAULT NULL,
  `direccion` varchar(200) DEFAULT NULL,
  `estado` tinyint(1) NOT NULL DEFAULT 1,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `proveedores`
--

INSERT INTO `proveedores` (`id`, `razon_social`, `ruc`, `contacto`, `telefono`, `correo`, `direccion`, `estado`, `creado_en`) VALUES
(1, 'Importaciones & Novedades Asia S.A.C.', '20604512891', 'Lic. Carlos Mendoza Ramos', '987456123', 'ventas@asiasac.pe', 'Av. Argentina 2150, Cercado de Lima', 1, '2026-08-31 06:11:24'),
(2, 'Distribuidora Mayorista El Trébol S.A.', '20519842103', 'Ing. Roberto Solís Vega', '945128763', 'pedidos@eltrebol.com.pe', 'Av. Colonial 1420, Callao', 1, '2026-08-31 06:11:24'),
(3, 'Consorcio Bazar & Hogar Perú E.I.R.L.', '20601894235', 'Sra. Patricia Benavides', '971234589', 'contacto@bazarhogar.pe', 'Jr. Andahuaylas 840, Mesa Redonda, Lima', 1, '2026-08-31 06:11:24'),
(4, 'Comercializadora Yiwu Import S.A.C.', '20608912344', 'Sr. Felipe Zhang', '998231456', 'ventas@yiwuimport.pe', 'Av. Nicolás de Piérola 1280, Lima', 1, '2026-08-31 06:11:24'),
(5, 'PERU CUSTOMS ADVISER S.A.C.', '20556677881', 'Dr. Carlos Rabanal (Agente Aduana)', '994821034', 'operaciones@perucustoms.pe', 'Av. Elmer Faucett 2823, Callao (Of. Aduanas)', 0, '2026-09-14 17:29:31'),
(6, 'AGENCIA DE ADUANA RABANAL S.A.C.', '20492837192', 'Lic. Elena Morales (Despachos)', '981293847', 'despachos@aduanarabanal.com', 'Av. Guardia Chalaca 1450, Callao', 1, '2026-09-14 17:29:31'),
(7, 'Ningbo Yiwu Glassware & Tableware Co.', '99990001001', 'Chen Wei (Export Manager)', '+86 574 87654321', 'sales@ningboglassware.cn', 'Port Industrial Zone, Ningbo, Zhejiang, China', 1, '2026-09-14 17:29:31'),
(8, 'Taiwan Polymer & Leather Goods Corp.', '99990001002', 'Lin Mei-Ling (Trade Dept)', '+886 7 3344556', 'contact@taiwanpolymer.tw', 'Cianjhen District, Kaohsiung City, Taiwán', 1, '2026-09-14 17:29:31'),
(9, 'PERU CUSTOMS ADVISER S.A.C.', '20556677881', '666', '9068726236', '66666@ffff', 'Av. Elmer Faucett 2823, Callao (Oficina Aduanas)', 0, '2026-09-14 21:53:26'),
(10, 'PERU CUSTOMS ADVISER S.A.C.', '20556677881', NULL, NULL, NULL, 'Av. Elmer Faucett 2823, Callao (Oficina Aduanas)', 1, '2026-09-15 01:10:01'),
(11, 'PERU CUSTOMS ADVISER S.A.C.', '20556677881', 'Carlos', '906679916', 'ventas@gmail.com', '22', 1, '2026-09-15 02:43:06');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `requerimientos`
--

CREATE TABLE `requerimientos` (
  `id` int(11) NOT NULL,
  `codigo_req` varchar(30) NOT NULL,
  `usuario_id` int(11) NOT NULL,
  `sede` varchar(100) DEFAULT 'Almacén Central',
  `tipo_requerimiento` varchar(100) DEFAULT 'Consumo Mensual / Reposición',
  `motivo` varchar(255) DEFAULT 'Consumo Mensual',
  `estado` enum('PENDIENTE','APROBADO','ATENDIDO','RECHAZADO') DEFAULT 'PENDIENTE',
  `total_estimado` decimal(10,2) DEFAULT 0.00,
  `observaciones` text DEFAULT NULL,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp(),
  `actualizado_en` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `requerimientos`
--

INSERT INTO `requerimientos` (`id`, `codigo_req`, `usuario_id`, `sede`, `tipo_requerimiento`, `motivo`, `estado`, `total_estimado`, `observaciones`, `creado_en`, `actualizado_en`) VALUES
(1, 'REQ-2026-0001', 1, 'Almacén Central', 'REPOSICIÓN POR STOCK CRÍTICO / ROP', 'QUIEBRE DE STOCK INMINENTE', 'ATENDIDO', 361.92, '', '2026-09-10 05:38:31', '2026-09-12 07:08:05'),
(2, 'REQ-2026-0002', 1, 'Filial San Juan de Lurigancho', 'MERCADERÍA PARA VENTA & BAZAR', 'REPOSICIÓN POR PUNTO DE REORDEN (ROP)', 'PENDIENTE', 20.96, '', '2026-09-12 07:07:46', '2026-09-12 07:07:46'),
(3, 'REQ-2026-0005', 1, 'Tienda Mayorista Jr. Cusco (Mesa Redonda)', 'MERCADERÍA', 'CONSUMO MENSUAL', 'ATENDIDO', 480.00, NULL, '2026-09-13 07:33:07', '2026-09-14 06:27:20'),
(4, 'REQ-2026-0004', 1, 'Sede Central - Almacén Principal', 'MERCADERÍA PARA VENTA & BAZAR', 'CONSUMO MENSUAL', 'APROBADO', 432.60, '', '2026-09-14 07:22:54', '2026-09-14 08:25:39'),
(9, 'REQ-2026-0006', 1, 'Filial Tienda Miraflores', 'MERCADERÍA PARA VENTA & BAZAR', 'CONSUMO MENSUAL', 'APROBADO', 98.80, '', '2026-09-14 07:44:08', '2026-09-14 08:25:27'),
(10, 'REQ-2026-0007', 1, 'Sede Central - Almacén Principal', 'MERCADERÍA PARA VENTA & BAZAR', 'CONSUMO MENSUAL', 'APROBADO', 216.30, '', '2026-09-14 07:47:26', '2026-09-15 02:44:54'),
(11, 'REQ-2026-0008', 1, 'Sede Central - Almacén Principal', 'MERCADERÍA PARA VENTA & BAZAR', 'REPOSICIÓN POR PUNTO DE REORDEN (ROP)', 'ATENDIDO', 208.00, '', '2026-09-14 08:24:46', '2026-09-14 08:26:51'),
(12, 'REQ-2026-0009', 1, 'Filial Tienda Miraflores', 'MERCADERÍA PARA VENTA & BAZAR', 'CONSUMO MENSUAL', 'ATENDIDO', 78.00, '', '2026-09-14 22:01:43', '2026-09-14 22:05:38'),
(13, 'REQ-2026-0010', 1, 'Filial Tienda Miraflores', 'MERCADERÍA PARA VENTA & BAZAR', 'CONSUMO MENSUAL', 'ATENDIDO', 78.00, '', '2026-09-14 22:56:43', '2026-09-14 22:58:06'),
(14, 'REQ-2026-0011', 1, 'Filial Tienda Miraflores', 'MERCADERÍA PARA VENTA & BAZAR', 'CONSUMO MENSUAL', 'ATENDIDO', 215.80, '', '2026-09-15 02:43:49', '2026-09-15 02:44:22');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `roles`
--

CREATE TABLE `roles` (
  `id` int(11) NOT NULL,
  `codigo_rol` varchar(30) NOT NULL,
  `nombre_rol` varchar(80) NOT NULL,
  `descripcion` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `roles`
--

INSERT INTO `roles` (`id`, `codigo_rol`, `nombre_rol`, `descripcion`) VALUES
(1, 'ADMIN', 'Administrador General', 'Acceso total y control gerencial del sistema'),
(2, 'ALMACEN', 'Jefe de Almacén', 'Gestión de inventarios, despachos y kardex'),
(3, 'CAJERO', 'Cajero / Ventas', 'Punto de venta y emisión de comprobantes'),
(4, 'SUPERVISOR', 'Supervisor Logístico', 'Aprobación de requerimientos y transferencias');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `roles_permisos`
--

CREATE TABLE `roles_permisos` (
  `id` int(11) NOT NULL,
  `rol_id` int(11) NOT NULL,
  `permiso_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `roles_permisos`
--

INSERT INTO `roles_permisos` (`id`, `rol_id`, `permiso_id`) VALUES
(1, 1, 1),
(2, 1, 2),
(3, 1, 3),
(4, 1, 4),
(5, 1, 5),
(6, 1, 6),
(7, 1, 7),
(8, 1, 8),
(9, 2, 1),
(10, 2, 2),
(11, 2, 3),
(12, 2, 7),
(13, 3, 1),
(14, 3, 4),
(15, 4, 1),
(16, 4, 3),
(17, 4, 5),
(18, 4, 6),
(19, 4, 7);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `sedes_filiales`
--

CREATE TABLE `sedes_filiales` (
  `id` int(11) NOT NULL,
  `codigo_filial` varchar(20) NOT NULL,
  `nombre_filial` varchar(100) NOT NULL,
  `tipo` enum('CENTRAL','TIENDA_FILIAL','SHOWROOM','TALLER') NOT NULL DEFAULT 'TIENDA_FILIAL',
  `direccion` varchar(255) NOT NULL,
  `departamento` varchar(50) NOT NULL DEFAULT 'LIMA',
  `provincia` varchar(50) NOT NULL DEFAULT 'LIMA',
  `distrito` varchar(50) NOT NULL DEFAULT 'MIRAFLORES',
  `encargado_id` int(11) DEFAULT NULL,
  `estado` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `sedes_filiales`
--

INSERT INTO `sedes_filiales` (`id`, `codigo_filial`, `nombre_filial`, `tipo`, `direccion`, `departamento`, `provincia`, `distrito`, `encargado_id`, `estado`) VALUES
(1, 'FIL-001', 'Sede Central - Almacén & Fiscal (Breña)', 'CENTRAL', 'Av. España Nro. 782 Dpto. 701, Res. Fuerte España', 'LIMA', 'LIMA', 'BREÑA', NULL, 1),
(2, 'FIL-002', 'Tienda Mayorista Jr. Cusco (Mesa Redonda)', 'TIENDA_FILIAL', 'Jr. Cusco Nro. 626 Int. E38, Barrios Altos / Mesa Redonda', 'LIMA', 'LIMA', 'LIMA', NULL, 1),
(3, 'FIL-003', 'Tienda Jr. Andahuaylas (Mesa Redonda)', 'TIENDA_FILIAL', 'Jr. Andahuaylas Nro. 284, Barrios Altos', 'LIMA', 'LIMA', 'LIMA', NULL, 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `stock_por_almacen`
--

CREATE TABLE `stock_por_almacen` (
  `id` int(11) NOT NULL,
  `almacen_id` int(11) NOT NULL,
  `producto_id` int(11) NOT NULL,
  `ubicacion_id` int(11) DEFAULT NULL,
  `stock_actual` decimal(12,2) NOT NULL DEFAULT 0.00,
  `stock_comprometido` decimal(12,2) NOT NULL DEFAULT 0.00
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `stock_por_almacen`
--

INSERT INTO `stock_por_almacen` (`id`, `almacen_id`, `producto_id`, `ubicacion_id`, `stock_actual`, `stock_comprometido`) VALUES
(1, 1, 1, NULL, 44.00, 0.00),
(2, 9, 1, NULL, 12.00, 0.00),
(3, 10, 1, NULL, 8.00, 0.00),
(4, 1, 2, NULL, 50.00, 0.00),
(5, 9, 2, NULL, 14.00, 0.00),
(6, 10, 2, NULL, 8.00, 0.00),
(7, 1, 3, NULL, 22.00, 0.00),
(8, 9, 3, NULL, 6.00, 0.00),
(9, 10, 3, NULL, 4.00, 0.00),
(10, 1, 4, NULL, 22.00, 0.00),
(11, 9, 4, NULL, 6.00, 0.00),
(12, 10, 4, NULL, 4.00, 0.00),
(13, 1, 5, NULL, 22.00, 0.00),
(14, 9, 5, NULL, 6.00, 0.00),
(15, 10, 5, NULL, 4.00, 0.00),
(16, 1, 6, NULL, 22.00, 0.00),
(17, 9, 6, NULL, 6.00, 0.00),
(18, 10, 6, NULL, 4.00, 0.00),
(19, 1, 7, NULL, 22.00, 0.00),
(20, 9, 7, NULL, 6.00, 0.00),
(21, 10, 7, NULL, 4.00, 0.00),
(22, 1, 8, NULL, 22.00, 0.00),
(23, 9, 8, NULL, 6.00, 0.00),
(24, 10, 8, NULL, 4.00, 0.00),
(25, 1, 9, NULL, 22.00, 0.00),
(26, 9, 9, NULL, 6.00, 0.00),
(27, 10, 9, NULL, 4.00, 0.00),
(28, 1, 10, NULL, 22.00, 0.00),
(29, 9, 10, NULL, 6.00, 0.00),
(30, 10, 10, NULL, 4.00, 0.00),
(31, 1, 11, NULL, 32.00, 0.00),
(32, 9, 11, NULL, 9.00, 0.00),
(33, 10, 11, NULL, 6.00, 0.00),
(34, 1, 12, NULL, 22.00, 0.00),
(35, 9, 12, NULL, 6.00, 0.00),
(36, 10, 12, NULL, 4.00, 0.00),
(37, 1, 13, NULL, 25.00, 0.00),
(38, 9, 13, NULL, 7.00, 0.00),
(39, 10, 13, NULL, 4.00, 0.00),
(40, 1, 14, NULL, 25.00, 0.00),
(41, 9, 14, NULL, 7.00, 0.00),
(42, 10, 14, NULL, 4.00, 0.00),
(43, 1, 15, NULL, 25.00, 0.00),
(44, 9, 15, NULL, 7.00, 0.00),
(45, 10, 15, NULL, 4.00, 0.00),
(46, 1, 16, NULL, 42.00, 0.00),
(47, 9, 16, NULL, 12.00, 0.00),
(48, 10, 16, NULL, 6.00, 0.00),
(49, 1, 17, NULL, 42.00, 0.00),
(50, 9, 17, NULL, 12.00, 0.00),
(51, 10, 17, NULL, 6.00, 0.00),
(52, 1, 18, NULL, 42.00, 0.00),
(53, 9, 18, NULL, 12.00, 0.00),
(54, 10, 18, NULL, 6.00, 0.00),
(55, 1, 19, NULL, 56.00, 0.00),
(56, 9, 19, NULL, 16.00, 0.00),
(57, 10, 19, NULL, 8.00, 0.00),
(58, 1, 20, NULL, 35.00, 0.00),
(59, 9, 20, NULL, 10.00, 0.00),
(60, 10, 20, NULL, 5.00, 0.00),
(61, 1, 21, NULL, 56.00, 0.00),
(62, 9, 21, NULL, 16.00, 0.00),
(63, 10, 21, NULL, 8.00, 0.00),
(64, 1, 22, NULL, 33.00, 0.00),
(65, 9, 22, NULL, 9.00, 0.00),
(66, 10, 22, NULL, 6.00, 0.00),
(67, 1, 23, NULL, 32.00, 0.00),
(68, 9, 23, NULL, 9.00, 0.00),
(69, 10, 23, NULL, 6.00, 0.00),
(70, 1, 24, NULL, 87.00, 0.00),
(71, 9, 24, NULL, 25.00, 0.00),
(72, 10, 24, NULL, 13.00, 0.00),
(73, 1, 25, NULL, 112.00, 0.00),
(74, 9, 25, NULL, 32.00, 0.00),
(75, 10, 25, NULL, 16.00, 0.00),
(76, 1, 26, NULL, 33.00, 0.00),
(77, 9, 26, NULL, 9.00, 0.00),
(78, 10, 26, NULL, 6.00, 0.00),
(79, 1, 27, NULL, 9.00, 0.00),
(80, 9, 27, NULL, 2.00, 0.00),
(81, 10, 27, NULL, 2.00, 0.00),
(82, 1, 28, NULL, 17.00, 0.00),
(83, 9, 28, NULL, 5.00, 0.00),
(84, 10, 28, NULL, 3.00, 0.00),
(85, 1, 29, NULL, 18.00, 0.00),
(86, 9, 29, NULL, 5.00, 0.00),
(87, 10, 29, NULL, 4.00, 0.00),
(88, 1, 30, NULL, 210.00, 0.00),
(89, 9, 30, NULL, 60.00, 0.00),
(90, 10, 30, NULL, 30.00, 0.00),
(91, 1, 31, NULL, 22.00, 0.00),
(92, 9, 31, NULL, 6.00, 0.00),
(93, 10, 31, NULL, 4.00, 0.00),
(94, 1, 32, NULL, 22.00, 0.00),
(95, 9, 32, NULL, 6.00, 0.00),
(96, 10, 32, NULL, 4.00, 0.00),
(97, 1, 33, NULL, 16.00, 0.00),
(98, 9, 33, NULL, 4.00, 0.00),
(99, 10, 33, NULL, 4.00, 0.00),
(100, 1, 34, NULL, 16.00, 0.00),
(101, 9, 34, NULL, 4.00, 0.00),
(102, 10, 34, NULL, 4.00, 0.00),
(103, 1, 35, NULL, 14.00, 0.00),
(104, 9, 35, NULL, 4.00, 0.00),
(105, 10, 35, NULL, 2.00, 0.00),
(106, 1, 36, NULL, 42.00, 0.00),
(107, 9, 36, NULL, 12.00, 0.00),
(108, 10, 36, NULL, 6.00, 0.00),
(109, 1, 37, NULL, 62.00, 0.00),
(110, 9, 37, NULL, 18.00, 0.00),
(111, 10, 37, NULL, 10.00, 0.00),
(112, 1, 38, NULL, 50.00, 0.00),
(113, 9, 38, NULL, 14.00, 0.00),
(114, 10, 38, NULL, 8.00, 0.00),
(115, 1, 39, NULL, 42.00, 0.00),
(116, 9, 39, NULL, 12.00, 0.00),
(117, 10, 39, NULL, 6.00, 0.00),
(118, 1, 40, NULL, 42.00, 0.00),
(119, 9, 40, NULL, 12.00, 0.00),
(120, 10, 40, NULL, 6.00, 0.00),
(121, 1, 41, NULL, 42.00, 0.00),
(122, 9, 41, NULL, 12.00, 0.00),
(123, 10, 41, NULL, 6.00, 0.00),
(124, 1, 42, NULL, 42.00, 0.00),
(125, 9, 42, NULL, 12.00, 0.00),
(126, 10, 42, NULL, 6.00, 0.00),
(127, 1, 43, NULL, 42.00, 0.00),
(128, 9, 43, NULL, 12.00, 0.00),
(129, 10, 43, NULL, 6.00, 0.00),
(130, 1, 44, NULL, 42.00, 0.00),
(131, 9, 44, NULL, 12.00, 0.00),
(132, 10, 44, NULL, 6.00, 0.00),
(133, 1, 45, NULL, 42.00, 0.00),
(134, 9, 45, NULL, 12.00, 0.00),
(135, 10, 45, NULL, 6.00, 0.00),
(136, 1, 46, NULL, 42.00, 0.00),
(137, 9, 46, NULL, 12.00, 0.00),
(138, 10, 46, NULL, 6.00, 0.00),
(139, 1, 47, NULL, 42.00, 0.00),
(140, 9, 47, NULL, 12.00, 0.00),
(141, 10, 47, NULL, 6.00, 0.00),
(142, 1, 48, NULL, 35.00, 0.00),
(143, 9, 48, NULL, 10.00, 0.00),
(144, 10, 48, NULL, 5.00, 0.00),
(145, 1, 49, NULL, 35.00, 0.00),
(146, 9, 49, NULL, 10.00, 0.00),
(147, 10, 49, NULL, 5.00, 0.00),
(148, 1, 50, NULL, 28.00, 0.00),
(149, 9, 50, NULL, 8.00, 0.00),
(150, 10, 50, NULL, 4.00, 0.00),
(151, 1, 51, NULL, 42.00, 0.00),
(152, 9, 51, NULL, 12.00, 0.00),
(153, 10, 51, NULL, 6.00, 0.00),
(154, 1, 52, NULL, 70.00, 0.00),
(155, 9, 52, NULL, 20.00, 0.00),
(156, 10, 52, NULL, 10.00, 0.00),
(157, 1, 53, NULL, 42.00, 0.00),
(158, 9, 53, NULL, 12.00, 0.00),
(159, 10, 53, NULL, 6.00, 0.00),
(160, 1, 54, NULL, 33.00, 0.00),
(161, 9, 54, NULL, 9.00, 0.00),
(162, 10, 54, NULL, 6.00, 0.00),
(163, 1, 55, NULL, 33.00, 0.00),
(164, 9, 55, NULL, 9.00, 0.00),
(165, 10, 55, NULL, 6.00, 0.00),
(166, 1, 56, NULL, 14.00, 0.00),
(167, 9, 56, NULL, 4.00, 0.00),
(168, 10, 56, NULL, 2.00, 0.00),
(169, 1, 57, NULL, 7.00, 0.00),
(170, 9, 57, NULL, 2.00, 0.00),
(171, 10, 57, NULL, 1.00, 0.00),
(172, 1, 58, NULL, 7.00, 0.00),
(173, 9, 58, NULL, 2.00, 0.00),
(174, 10, 58, NULL, 1.00, 0.00),
(175, 1, 59, NULL, 7.00, 0.00),
(176, 9, 59, NULL, 2.00, 0.00),
(177, 10, 59, NULL, 1.00, 0.00),
(178, 1, 60, NULL, 42.00, 0.00),
(179, 9, 60, NULL, 12.00, 0.00),
(180, 10, 60, NULL, 6.00, 0.00),
(181, 1, 61, NULL, 42.00, 0.00),
(182, 9, 61, NULL, 12.00, 0.00),
(183, 10, 61, NULL, 6.00, 0.00),
(184, 1, 62, NULL, 21.00, 0.00),
(185, 9, 62, NULL, 6.00, 0.00),
(186, 10, 62, NULL, 3.00, 0.00),
(187, 1, 63, NULL, 35.00, 0.00),
(188, 9, 63, NULL, 10.00, 0.00),
(189, 10, 63, NULL, 5.00, 0.00),
(190, 1, 64, NULL, 3.00, 0.00),
(191, 9, 64, NULL, 1.00, 0.00),
(192, 10, 64, NULL, 1.00, 0.00),
(193, 1, 65, NULL, 25.00, 0.00),
(194, 9, 65, NULL, 7.00, 0.00),
(195, 10, 65, NULL, 4.00, 0.00),
(196, 1, 66, NULL, 21.00, 0.00),
(197, 9, 66, NULL, 6.00, 0.00),
(198, 10, 66, NULL, 3.00, 0.00),
(199, 1, 67, NULL, 42.00, 0.00),
(200, 9, 67, NULL, 12.00, 0.00),
(201, 10, 67, NULL, 6.00, 0.00),
(202, 1, 68, NULL, 14.00, 0.00),
(203, 9, 68, NULL, 4.00, 0.00),
(204, 10, 68, NULL, 2.00, 0.00),
(205, 1, 69, NULL, 91.00, 0.00),
(206, 9, 69, NULL, 26.00, 0.00),
(207, 10, 69, NULL, 14.00, 0.00),
(208, 1, 70, NULL, 0.00, 0.00),
(209, 9, 70, NULL, 0.00, 0.00),
(210, 10, 70, NULL, 1.00, 0.00),
(211, 1, 71, NULL, 33.00, 0.00),
(212, 9, 71, NULL, 9.00, 0.00),
(213, 10, 71, NULL, 6.00, 0.00),
(214, 1, 72, NULL, 8.00, 0.00),
(215, 9, 72, NULL, 2.00, 0.00),
(216, 10, 72, NULL, 2.00, 0.00),
(217, 1, 73, NULL, 42.00, 0.00),
(218, 9, 73, NULL, 12.00, 0.00),
(219, 10, 73, NULL, 6.00, 0.00),
(220, 1, 74, NULL, 33.00, 0.00),
(221, 9, 74, NULL, 9.00, 0.00),
(222, 10, 74, NULL, 6.00, 0.00),
(223, 1, 75, NULL, 56.00, 0.00),
(224, 9, 75, NULL, 16.00, 0.00),
(225, 10, 75, NULL, 8.00, 0.00),
(226, 1, 76, NULL, 21.00, 0.00),
(227, 9, 76, NULL, 6.00, 0.00),
(228, 10, 76, NULL, 3.00, 0.00),
(229, 1, 77, NULL, 33.00, 0.00),
(230, 9, 77, NULL, 9.00, 0.00),
(231, 10, 77, NULL, 6.00, 0.00),
(232, 1, 78, NULL, 36.00, 0.00),
(233, 9, 78, NULL, 10.00, 0.00),
(234, 10, 78, NULL, 6.00, 0.00),
(235, 1, 79, NULL, 84.00, 0.00),
(236, 9, 79, NULL, 24.00, 0.00),
(237, 10, 79, NULL, 12.00, 0.00),
(238, 1, 80, NULL, 42.00, 0.00),
(239, 9, 80, NULL, 12.00, 0.00),
(240, 10, 80, NULL, 6.00, 0.00),
(241, 1, 81, NULL, 42.00, 0.00),
(242, 9, 81, NULL, 12.00, 0.00),
(243, 10, 81, NULL, 6.00, 0.00),
(244, 1, 82, NULL, 35.00, 0.00),
(245, 9, 82, NULL, 10.00, 0.00),
(246, 10, 82, NULL, 5.00, 0.00),
(247, 1, 83, NULL, 35.00, 0.00),
(248, 9, 83, NULL, 10.00, 0.00),
(249, 10, 83, NULL, 5.00, 0.00),
(250, 1, 84, NULL, 42.00, 0.00),
(251, 9, 84, NULL, 12.00, 0.00),
(252, 10, 84, NULL, 6.00, 0.00),
(253, 1, 85, NULL, 62.00, 0.00),
(254, 9, 85, NULL, 18.00, 0.00),
(255, 10, 85, NULL, 10.00, 0.00),
(256, 1, 86, NULL, 35.00, 0.00),
(257, 9, 86, NULL, 10.00, 0.00),
(258, 10, 86, NULL, 5.00, 0.00),
(259, 1, 87, NULL, 35.00, 0.00),
(260, 9, 87, NULL, 10.00, 0.00),
(261, 10, 87, NULL, 5.00, 0.00),
(262, 1, 88, NULL, 27.00, 0.00),
(263, 9, 88, NULL, 7.00, 0.00),
(264, 10, 88, NULL, 5.00, 0.00),
(265, 1, 89, NULL, 29.00, 0.00),
(266, 9, 89, NULL, 8.00, 0.00),
(267, 10, 89, NULL, 5.00, 0.00),
(268, 1, 90, NULL, 22.00, 0.00),
(269, 9, 90, NULL, 6.00, 0.00),
(270, 10, 90, NULL, 4.00, 0.00),
(271, 1, 91, NULL, 22.00, 0.00),
(272, 9, 91, NULL, 6.00, 0.00),
(273, 10, 91, NULL, 4.00, 0.00),
(274, 1, 92, NULL, 22.00, 0.00),
(275, 9, 92, NULL, 6.00, 0.00),
(276, 10, 92, NULL, 4.00, 0.00),
(277, 1, 93, NULL, 17.00, 0.00),
(278, 9, 93, NULL, 5.00, 0.00),
(279, 10, 93, NULL, 3.00, 0.00),
(280, 1, 94, NULL, 3.00, 0.00),
(281, 9, 94, NULL, 1.00, 0.00),
(282, 10, 94, NULL, 1.00, 0.00),
(283, 1, 95, NULL, 8.00, 0.00),
(284, 9, 95, NULL, 2.00, 0.00),
(285, 10, 95, NULL, 2.00, 0.00),
(286, 1, 96, NULL, 25.00, 0.00),
(287, 9, 96, NULL, 7.00, 0.00),
(288, 10, 96, NULL, 4.00, 0.00),
(289, 1, 97, NULL, 16.00, 0.00),
(290, 9, 97, NULL, 4.00, 0.00),
(291, 10, 97, NULL, 4.00, 0.00),
(292, 1, 98, NULL, 33.00, 0.00),
(293, 9, 98, NULL, 9.00, 0.00),
(294, 10, 98, NULL, 6.00, 0.00),
(295, 1, 99, NULL, 8.00, 0.00),
(296, 9, 99, NULL, 2.00, 0.00),
(297, 10, 99, NULL, 2.00, 0.00),
(298, 1, 100, NULL, 25.00, 0.00),
(299, 9, 100, NULL, 7.00, 0.00),
(300, 10, 100, NULL, 4.00, 0.00),
(301, 1, 101, NULL, 25.00, 0.00),
(302, 9, 101, NULL, 7.00, 0.00),
(303, 10, 101, NULL, 4.00, 0.00),
(304, 1, 102, NULL, 25.00, 0.00),
(305, 9, 102, NULL, 7.00, 0.00),
(306, 10, 102, NULL, 4.00, 0.00),
(307, 1, 103, NULL, 25.00, 0.00),
(308, 9, 103, NULL, 7.00, 0.00),
(309, 10, 103, NULL, 4.00, 0.00),
(310, 1, 104, NULL, 25.00, 0.00),
(311, 9, 104, NULL, 7.00, 0.00),
(312, 10, 104, NULL, 4.00, 0.00),
(313, 1, 105, NULL, 25.00, 0.00),
(314, 9, 105, NULL, 7.00, 0.00),
(315, 10, 105, NULL, 4.00, 0.00),
(316, 1, 106, NULL, 25.00, 0.00),
(317, 9, 106, NULL, 7.00, 0.00),
(318, 10, 106, NULL, 4.00, 0.00),
(319, 1, 107, NULL, 35.00, 0.00),
(320, 9, 107, NULL, 10.00, 0.00),
(321, 10, 107, NULL, 5.00, 0.00),
(322, 1, 108, NULL, 70.00, 0.00),
(323, 9, 108, NULL, 20.00, 0.00),
(324, 10, 108, NULL, 10.00, 0.00);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `transferencias_filiales`
--

CREATE TABLE `transferencias_filiales` (
  `id` int(11) NOT NULL,
  `codigo_transferencia` varchar(30) NOT NULL,
  `requerimiento_origen_id` int(11) DEFAULT NULL,
  `almacen_origen_id` int(11) NOT NULL,
  `almacen_destino_id` int(11) NOT NULL,
  `filial_origen_id` int(11) NOT NULL,
  `filial_destino_id` int(11) NOT NULL,
  `punto_partida` varchar(255) NOT NULL,
  `punto_llegada` varchar(255) NOT NULL,
  `numero_guia_traslado` varchar(50) DEFAULT NULL,
  `fecha_despacho` date NOT NULL,
  `fecha_recepcion` date DEFAULT NULL,
  `estado` enum('PENDIENTE','DESPACHADO','RECEPCIONADO','ANULADO') NOT NULL DEFAULT 'PENDIENTE',
  `observaciones` text DEFAULT NULL,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `transferencias_filiales`
--

INSERT INTO `transferencias_filiales` (`id`, `codigo_transferencia`, `requerimiento_origen_id`, `almacen_origen_id`, `almacen_destino_id`, `filial_origen_id`, `filial_destino_id`, `punto_partida`, `punto_llegada`, `numero_guia_traslado`, `fecha_despacho`, `fecha_recepcion`, `estado`, `observaciones`, `creado_en`) VALUES
(1, 'TRF-2026-00001', 3, 1, 9, 1, 2, 'Av. España Nro. 782, Breña (Almacén Central)', 'Jr. Cusco Nro. 626 Int. E38, Barrios Altos (Mesa Redonda)', 'GRT-001-00001', '2026-09-14', '2026-09-14', 'RECEPCIONADO', 'Atención Requerimiento REQ-2026-0005 - Chofer: Movilidad Interna D\'Talles SAC', '2026-09-14 06:27:20'),
(2, 'TRF-2026-00002', 11, 1, 9, 1, 2, 'Av. España Nro. 782, Breña (Almacén Central)', 'Jr. Cusco Nro. 626 Int. E38, Barrios Altos (Mesa Redonda)', 'GRT-001-00002', '2026-09-14', '2026-09-14', 'RECEPCIONADO', 'Atención Requerimiento REQ-2026-0008 - Chofer: Movilidad Interna D\'Talles SAC', '2026-09-14 08:26:51'),
(3, 'TRF-2026-00003', 12, 1, 9, 1, 2, 'Av. España Nro. 782, Breña (Almacén Central)', 'Jr. Cusco Nro. 626 Int. E38, Barrios Altos (Mesa Redonda)', 'GRT-001-00003', '2026-09-14', '2026-09-14', 'RECEPCIONADO', 'Atención directa desde Almacén Breña a Filial Tienda Miraflores', '2026-09-14 22:05:38'),
(4, 'TRF-2026-00004', 13, 1, 9, 1, 2, 'Av. España Nro. 782, Breña (Almacén Central)', 'Jr. Cusco Nro. 626 Int. E38, Barrios Altos (Mesa Redonda)', 'GRT-001-00004', '2026-09-14', '2026-09-14', 'RECEPCIONADO', 'Atención directa desde Almacén Breña a Filial Tienda Miraflores', '2026-09-14 22:58:06'),
(5, 'TRF-2026-00005', NULL, 1, 9, 1, 2, 'Sede Central - Almacén Breña', 'Sede Central - Almacén Breña', 'GRT-001-00005', '2026-09-14', '2026-09-14', 'RECEPCIONADO', 'Transferencia Manual - Chofer: Movilidad Interna D\'Talles', '2026-09-14 23:05:38'),
(6, 'TRF-2026-00006', 14, 1, 9, 1, 2, 'Av. España Nro. 782, Breña (Almacén Central)', 'Jr. Cusco Nro. 626 Int. E38, Barrios Altos (Mesa Redonda)', 'GRT-001-00006', '2026-09-14', '2026-09-14', 'RECEPCIONADO', 'Atención Requerimiento REQ-2026-0011 - Chofer: Movilidad Interna D\'Talles', '2026-09-15 02:44:22');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `unidades_medida`
--

CREATE TABLE `unidades_medida` (
  `id` int(11) NOT NULL,
  `codigo_sunat` varchar(10) NOT NULL,
  `nombre_unidad` varchar(50) NOT NULL,
  `abreviatura` varchar(10) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `unidades_medida`
--

INSERT INTO `unidades_medida` (`id`, `codigo_sunat`, `nombre_unidad`, `abreviatura`) VALUES
(1, 'NIU', 'Unidad', 'UND'),
(2, 'BX', 'Caja Master', 'CJA'),
(3, 'DZN', 'Docena', 'DOC'),
(4, 'SET', 'Juego / Set', 'SET'),
(5, 'PK', 'Paquete', 'PAQ'),
(6, 'MTR', 'Metro Lineal', 'M');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuarios`
--

CREATE TABLE `usuarios` (
  `id` int(11) NOT NULL,
  `persona_id` int(11) DEFAULT NULL,
  `nombre_completo` varchar(100) NOT NULL,
  `correo` varchar(100) NOT NULL,
  `clave` varchar(255) NOT NULL,
  `rol` enum('administrador','vendedor') NOT NULL DEFAULT 'vendedor',
  `estado` tinyint(1) NOT NULL DEFAULT 1,
  `ultimo_login_ip` varchar(60) DEFAULT NULL,
  `ultimo_login_fecha` datetime DEFAULT NULL,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp(),
  `codigo_2fa` varchar(6) DEFAULT NULL,
  `codigo_2fa_expira` datetime DEFAULT NULL,
  `token_recuperacion` varchar(100) DEFAULT NULL,
  `token_recuperacion_expira` datetime DEFAULT NULL,
  `permisos_json` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `usuarios`
--

INSERT INTO `usuarios` (`id`, `persona_id`, `nombre_completo`, `correo`, `clave`, `rol`, `estado`, `ultimo_login_ip`, `ultimo_login_fecha`, `creado_en`, `codigo_2fa`, `codigo_2fa_expira`, `token_recuperacion`, `token_recuperacion_expira`, `permisos_json`) VALUES
(1, 1, 'Administrador D\'Talles', 'dtallesimportsac@gmail.com', '$2a$10$XOcuA6eBXHErDdF6MAifuuZoZIeSVzUo.foZNi98OpkjO./Ix1Kvi', 'administrador', 1, '127.0.0.1 (Localhost)', '2026-09-14 21:34:26', '2026-08-27 06:37:43', '879684', '2026-09-13 01:24:11', NULL, NULL, NULL),
(2, 2, 'Karina Mamani Alvarez', 'karina.maalv@gmail.com', '$2a$10$XOcuA6eBXHErDdF6MAifuuZoZIeSVzUo.foZNi98OpkjO./Ix1Kvi', '', 1, '127.0.0.1 (Localhost)', '2026-09-07 01:02:22', '2026-08-30 06:37:45', NULL, NULL, NULL, NULL, '[\"cat_ver\",\"cat_crear\",\"alm_ingreso\",\"alm_salida\",\"alm_kardex\",\"alm_ajustes\",\"comp_atender\",\"dist_sedes\",\"dist_critico\",\"dist_transfer\",\"dist_mermas\",\"inf_rotacion\"]');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuarios_ips_confiables`
--

CREATE TABLE `usuarios_ips_confiables` (
  `id` int(11) NOT NULL,
  `usuario_id` int(11) NOT NULL,
  `ip_origen` varchar(60) NOT NULL,
  `dispositivo_token` varchar(100) DEFAULT NULL,
  `dispositivo` varchar(255) DEFAULT NULL,
  `verificado_en` timestamp NOT NULL DEFAULT current_timestamp(),
  `expira_en` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `usuarios_ips_confiables`
--

INSERT INTO `usuarios_ips_confiables` (`id`, `usuario_id`, `ip_origen`, `dispositivo_token`, `dispositivo`, `verificado_en`, `expira_en`) VALUES
(1, 1, '127.0.0.1 (Localhost)', '39bc982f2b7703fbf572ab7fd9f77cf4a843edb05df312de', 'Windows PC · Google Chrome', '2026-09-03 05:45:14', '2026-10-03 00:45:14'),
(2, 1, '127.0.0.1 (Localhost)', 'd9078359bdb69020ec9ef30b5de1954c184bf502c394b0df', 'Windows PC · Google Chrome', '2026-09-03 05:54:02', '2026-10-03 00:54:02'),
(3, 1, '127.0.0.1 (Localhost)', '5e4d7becda8b5b4cd2e94164b24ff8e260f48a35b34d13f9', 'Dispositivo Desconocido · Navegador Web', '2026-09-03 06:19:07', '2026-10-03 01:19:07'),
(4, 1, '127.0.0.1 (Localhost)', '47bc49e872da844684a651b5c222ee51f9e9dd9add27e937', 'Windows PC · Google Chrome', '2026-09-06 06:49:55', '2026-10-06 01:49:55'),
(5, 1, '127.0.0.1 (Localhost)', '4a46a2251330bc9d7143662122f2fc524cdfe56a0aaca406', 'Windows PC · Google Chrome', '2026-09-06 07:21:09', '2026-10-06 02:21:09'),
(6, 1, '127.0.0.1 (Localhost)', '193ad6c8a1b0fb47e2c80ae26cdb9a0b2e32ce2da2d546a1', 'Windows PC · Google Chrome', '2026-09-06 07:22:44', '2026-10-06 02:22:44'),
(7, 2, '127.0.0.1 (Localhost)', '10003cbfa87636ec9f37742388eef53eee679aacee25dd8c', 'Windows PC · Google Chrome', '2026-09-07 06:02:22', '2026-10-07 01:02:22'),
(8, 1, '127.0.0.1 (Localhost)', '38ec2aebee0ade0c3ec433d2c3a254bf034ee2be7ac4b21a', 'Windows PC · Google Chrome', '2026-09-07 06:03:28', '2026-10-07 01:03:28'),
(9, 1, '127.0.0.1 (Localhost)', 'e3c77c9366bfaab57ae639c5e3251c091532d4556105d140', 'Windows PC · Google Chrome', '2026-09-07 22:28:07', '2026-10-07 17:28:07'),
(10, 1, '127.0.0.1 (Localhost)', 'bd04b8ca368da58a4b5c552f5a6198fd8e0145d6b05af41f', 'Windows PC · Google Chrome', '2026-09-08 00:38:37', '2026-10-07 19:38:37'),
(11, 1, '127.0.0.1 (Localhost)', 'b8f60fed789560cc2624e8788a62d4008a48a472733ae29b', 'Windows PC · Google Chrome', '2026-09-08 01:08:19', '2026-10-07 20:08:19'),
(12, 1, '127.0.0.1 (Localhost)', '675e4f358011561b7ae2a9e986e60d01a8ba13be3e968b2f', 'Dispositivo Web · Navegador Web', '2026-09-08 02:54:23', '2026-10-07 21:54:23'),
(13, 1, '127.0.0.1 (Localhost)', '46d3b4c66dd4a3ed0d7e20a1fd394f433040a18414239f35', 'Dispositivo Web · Navegador Web', '2026-09-08 02:55:23', '2026-10-07 21:55:23'),
(14, 1, '127.0.0.1 (Localhost)', '25279da7f8772a444b342f9cc162b89123c8da39d04b4852', 'Windows PC · Google Chrome', '2026-09-08 03:01:26', '2026-10-07 22:01:26'),
(15, 1, '127.0.0.1 (Localhost)', 'bfd40aaa6ace48abcd614cfce75bba43b1148fb5587a6005', 'Dispositivo Web · Navegador Web', '2026-09-10 05:38:31', '2026-10-10 00:38:31');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `ventas`
--

CREATE TABLE `ventas` (
  `id` int(11) NOT NULL,
  `usuario_id` int(11) NOT NULL,
  `cliente` varchar(120) DEFAULT 'Cliente Mostrador',
  `metodo_pago` enum('Efectivo','Yape/Plin','Tarjeta','Transferencia') DEFAULT 'Efectivo',
  `total` decimal(10,2) NOT NULL DEFAULT 0.00,
  `fecha` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `ventas`
--

INSERT INTO `ventas` (`id`, `usuario_id`, `cliente`, `metodo_pago`, `total`, `fecha`) VALUES
(1, 1, 'Boutique D\'Luz & Estilo S.A.C.', '', 152.80, '2026-08-31 02:11:24'),
(2, 2, 'Comercializadora Bazar San Isidro', '', 89.90, '2026-08-31 04:11:24'),
(3, 1, 'Novedades & Regalos Ica Centro', 'Efectivo', 214.50, '2026-08-31 05:11:24'),
(4, 2, 'Bazar Los Ángeles E.I.R.L.', '', 76.40, '2026-08-31 05:46:24'),
(5, 1, 'Cliente Mostrador (Venta Contado)', 'Efectivo', 45.00, '2026-08-31 06:06:24'),
(6, 1, 'Lucia', '', 119.10, '2026-08-31 08:08:12'),
(7, 1, 'xxxxxx', '', 24.22, '2026-08-31 08:09:56'),
(8, 1, 'Lucas', '', 42.34, '2026-08-31 21:32:01'),
(9, 1, 'Lucas', '', 24.22, '2026-08-31 21:32:41'),
(10, 1, 'Paul', '', 48.44, '2026-08-31 22:26:39'),
(11, 1, 'Gabriela', '', 11.45, '2026-08-31 22:28:12'),
(12, 1, 'Pool', '', 24.22, '2026-08-31 23:25:49'),
(13, 1, 'Despacho de Almacén', '', 12.19, '2026-08-31 23:36:07'),
(14, 1, 'Ruth', '', 72.66, '2026-09-01 03:33:24'),
(15, 1, 'Pablo', '', 138.75, '2026-09-08 03:05:36'),
(16, 1, '2525', '', 66.56, '2026-09-13 07:35:09'),
(17, 1, 'client2', '', 143.40, '2026-09-15 02:46:00');

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `almacenes`
--
ALTER TABLE `almacenes`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `codigo_almacen` (`codigo_almacen`),
  ADD KEY `filial_id` (`filial_id`);

--
-- Indices de la tabla `bitacora_actividades`
--
ALTER TABLE `bitacora_actividades`
  ADD PRIMARY KEY (`id`),
  ADD KEY `usuario_id` (`usuario_id`),
  ADD KEY `modulo` (`modulo`),
  ADD KEY `fecha_hora` (`fecha_hora`);

--
-- Indices de la tabla `categorias`
--
ALTER TABLE `categorias`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `nombre` (`nombre`);

--
-- Indices de la tabla `clientes`
--
ALTER TABLE `clientes`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `numero_documento` (`numero_documento`);

--
-- Indices de la tabla `detalle_orden_compra`
--
ALTER TABLE `detalle_orden_compra`
  ADD PRIMARY KEY (`id`),
  ADD KEY `orden_compra_id` (`orden_compra_id`),
  ADD KEY `requerimiento_id` (`requerimiento_id`),
  ADD KEY `producto_id` (`producto_id`);

--
-- Indices de la tabla `detalle_requerimiento`
--
ALTER TABLE `detalle_requerimiento`
  ADD PRIMARY KEY (`id`),
  ADD KEY `requerimiento_id` (`requerimiento_id`),
  ADD KEY `producto_id` (`producto_id`);

--
-- Indices de la tabla `detalle_transferencia`
--
ALTER TABLE `detalle_transferencia`
  ADD PRIMARY KEY (`id`),
  ADD KEY `transferencia_id` (`transferencia_id`),
  ADD KEY `producto_id` (`producto_id`);

--
-- Indices de la tabla `detalle_venta`
--
ALTER TABLE `detalle_venta`
  ADD PRIMARY KEY (`id`),
  ADD KEY `venta_id` (`venta_id`),
  ADD KEY `producto_id` (`producto_id`);

--
-- Indices de la tabla `empresas`
--
ALTER TABLE `empresas`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `ruc` (`ruc`);

--
-- Indices de la tabla `grupos_materiales`
--
ALTER TABLE `grupos_materiales`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `codigo_grupo` (`codigo_grupo`);

--
-- Indices de la tabla `guias_remision`
--
ALTER TABLE `guias_remision`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `serie_numero` (`serie_numero`);

--
-- Indices de la tabla `marcas`
--
ALTER TABLE `marcas`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `nombre_marca` (`nombre_marca`);

--
-- Indices de la tabla `movimientos_inventario`
--
ALTER TABLE `movimientos_inventario`
  ADD PRIMARY KEY (`id`),
  ADD KEY `producto_id` (`producto_id`);

--
-- Indices de la tabla `ordenes_compra`
--
ALTER TABLE `ordenes_compra`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `numero_oc` (`numero_oc`),
  ADD KEY `proveedor_id` (`proveedor_id`),
  ADD KEY `filial_propietaria_id` (`filial_propietaria_id`),
  ADD KEY `almacen_destino_id` (`almacen_destino_id`);

--
-- Indices de la tabla `permisos`
--
ALTER TABLE `permisos`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `clave_permiso` (`clave_permiso`);

--
-- Indices de la tabla `personas`
--
ALTER TABLE `personas`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `dni` (`dni`);

--
-- Indices de la tabla `productos`
--
ALTER TABLE `productos`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `codigo` (`codigo`),
  ADD UNIQUE KEY `uq_productos_codigo` (`codigo`),
  ADD KEY `categoria_id` (`categoria_id`);

--
-- Indices de la tabla `proveedores`
--
ALTER TABLE `proveedores`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `requerimientos`
--
ALTER TABLE `requerimientos`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `codigo_req` (`codigo_req`),
  ADD KEY `usuario_id` (`usuario_id`);

--
-- Indices de la tabla `roles`
--
ALTER TABLE `roles`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `codigo_rol` (`codigo_rol`);

--
-- Indices de la tabla `roles_permisos`
--
ALTER TABLE `roles_permisos`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `rol_id` (`rol_id`,`permiso_id`),
  ADD KEY `permiso_id` (`permiso_id`);

--
-- Indices de la tabla `sedes_filiales`
--
ALTER TABLE `sedes_filiales`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `codigo_filial` (`codigo_filial`),
  ADD KEY `encargado_id` (`encargado_id`);

--
-- Indices de la tabla `stock_por_almacen`
--
ALTER TABLE `stock_por_almacen`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `almacen_id` (`almacen_id`,`producto_id`),
  ADD KEY `producto_id` (`producto_id`),
  ADD KEY `ubicacion_id` (`ubicacion_id`);

--
-- Indices de la tabla `transferencias_filiales`
--
ALTER TABLE `transferencias_filiales`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `codigo_transferencia` (`codigo_transferencia`),
  ADD KEY `requerimiento_origen_id` (`requerimiento_origen_id`),
  ADD KEY `almacen_origen_id` (`almacen_origen_id`),
  ADD KEY `almacen_destino_id` (`almacen_destino_id`),
  ADD KEY `filial_origen_id` (`filial_origen_id`),
  ADD KEY `filial_destino_id` (`filial_destino_id`);

--
-- Indices de la tabla `unidades_medida`
--
ALTER TABLE `unidades_medida`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `codigo_sunat` (`codigo_sunat`);

--
-- Indices de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `correo` (`correo`);

--
-- Indices de la tabla `usuarios_ips_confiables`
--
ALTER TABLE `usuarios_ips_confiables`
  ADD PRIMARY KEY (`id`),
  ADD KEY `usuario_id` (`usuario_id`),
  ADD KEY `ip_origen` (`ip_origen`);

--
-- Indices de la tabla `ventas`
--
ALTER TABLE `ventas`
  ADD PRIMARY KEY (`id`),
  ADD KEY `usuario_id` (`usuario_id`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `almacenes`
--
ALTER TABLE `almacenes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT de la tabla `bitacora_actividades`
--
ALTER TABLE `bitacora_actividades`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=300;

--
-- AUTO_INCREMENT de la tabla `categorias`
--
ALTER TABLE `categorias`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT de la tabla `clientes`
--
ALTER TABLE `clientes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT de la tabla `detalle_orden_compra`
--
ALTER TABLE `detalle_orden_compra`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `detalle_requerimiento`
--
ALTER TABLE `detalle_requerimiento`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT de la tabla `detalle_transferencia`
--
ALTER TABLE `detalle_transferencia`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT de la tabla `detalle_venta`
--
ALTER TABLE `detalle_venta`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=27;

--
-- AUTO_INCREMENT de la tabla `empresas`
--
ALTER TABLE `empresas`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de la tabla `grupos_materiales`
--
ALTER TABLE `grupos_materiales`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

--
-- AUTO_INCREMENT de la tabla `guias_remision`
--
ALTER TABLE `guias_remision`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `marcas`
--
ALTER TABLE `marcas`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT de la tabla `movimientos_inventario`
--
ALTER TABLE `movimientos_inventario`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=63;

--
-- AUTO_INCREMENT de la tabla `ordenes_compra`
--
ALTER TABLE `ordenes_compra`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `permisos`
--
ALTER TABLE `permisos`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT de la tabla `personas`
--
ALTER TABLE `personas`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT de la tabla `productos`
--
ALTER TABLE `productos`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=110;

--
-- AUTO_INCREMENT de la tabla `proveedores`
--
ALTER TABLE `proveedores`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT de la tabla `requerimientos`
--
ALTER TABLE `requerimientos`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=15;

--
-- AUTO_INCREMENT de la tabla `roles`
--
ALTER TABLE `roles`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT de la tabla `roles_permisos`
--
ALTER TABLE `roles_permisos`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=20;

--
-- AUTO_INCREMENT de la tabla `sedes_filiales`
--
ALTER TABLE `sedes_filiales`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- AUTO_INCREMENT de la tabla `stock_por_almacen`
--
ALTER TABLE `stock_por_almacen`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=325;

--
-- AUTO_INCREMENT de la tabla `transferencias_filiales`
--
ALTER TABLE `transferencias_filiales`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT de la tabla `unidades_medida`
--
ALTER TABLE `unidades_medida`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=19;

--
-- AUTO_INCREMENT de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT de la tabla `usuarios_ips_confiables`
--
ALTER TABLE `usuarios_ips_confiables`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

--
-- AUTO_INCREMENT de la tabla `ventas`
--
ALTER TABLE `ventas`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=18;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `almacenes`
--
ALTER TABLE `almacenes`
  ADD CONSTRAINT `almacenes_ibfk_1` FOREIGN KEY (`filial_id`) REFERENCES `sedes_filiales` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `detalle_orden_compra`
--
ALTER TABLE `detalle_orden_compra`
  ADD CONSTRAINT `detalle_orden_compra_ibfk_1` FOREIGN KEY (`orden_compra_id`) REFERENCES `ordenes_compra` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `detalle_orden_compra_ibfk_2` FOREIGN KEY (`requerimiento_id`) REFERENCES `requerimientos` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `detalle_orden_compra_ibfk_3` FOREIGN KEY (`producto_id`) REFERENCES `productos` (`id`);

--
-- Filtros para la tabla `detalle_requerimiento`
--
ALTER TABLE `detalle_requerimiento`
  ADD CONSTRAINT `detalle_requerimiento_ibfk_1` FOREIGN KEY (`requerimiento_id`) REFERENCES `requerimientos` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `detalle_requerimiento_ibfk_2` FOREIGN KEY (`producto_id`) REFERENCES `productos` (`id`);

--
-- Filtros para la tabla `detalle_transferencia`
--
ALTER TABLE `detalle_transferencia`
  ADD CONSTRAINT `detalle_transferencia_ibfk_1` FOREIGN KEY (`transferencia_id`) REFERENCES `transferencias_filiales` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `detalle_transferencia_ibfk_2` FOREIGN KEY (`producto_id`) REFERENCES `productos` (`id`);

--
-- Filtros para la tabla `detalle_venta`
--
ALTER TABLE `detalle_venta`
  ADD CONSTRAINT `detalle_venta_ibfk_1` FOREIGN KEY (`venta_id`) REFERENCES `ventas` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `detalle_venta_ibfk_2` FOREIGN KEY (`producto_id`) REFERENCES `productos` (`id`);

--
-- Filtros para la tabla `movimientos_inventario`
--
ALTER TABLE `movimientos_inventario`
  ADD CONSTRAINT `movimientos_inventario_ibfk_1` FOREIGN KEY (`producto_id`) REFERENCES `productos` (`id`);

--
-- Filtros para la tabla `ordenes_compra`
--
ALTER TABLE `ordenes_compra`
  ADD CONSTRAINT `ordenes_compra_ibfk_1` FOREIGN KEY (`proveedor_id`) REFERENCES `proveedores` (`id`),
  ADD CONSTRAINT `ordenes_compra_ibfk_2` FOREIGN KEY (`filial_propietaria_id`) REFERENCES `sedes_filiales` (`id`),
  ADD CONSTRAINT `ordenes_compra_ibfk_3` FOREIGN KEY (`almacen_destino_id`) REFERENCES `almacenes` (`id`);

--
-- Filtros para la tabla `productos`
--
ALTER TABLE `productos`
  ADD CONSTRAINT `productos_ibfk_1` FOREIGN KEY (`categoria_id`) REFERENCES `categorias` (`id`);

--
-- Filtros para la tabla `requerimientos`
--
ALTER TABLE `requerimientos`
  ADD CONSTRAINT `requerimientos_ibfk_1` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`);

--
-- Filtros para la tabla `roles_permisos`
--
ALTER TABLE `roles_permisos`
  ADD CONSTRAINT `roles_permisos_ibfk_1` FOREIGN KEY (`rol_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `roles_permisos_ibfk_2` FOREIGN KEY (`permiso_id`) REFERENCES `permisos` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `sedes_filiales`
--
ALTER TABLE `sedes_filiales`
  ADD CONSTRAINT `sedes_filiales_ibfk_1` FOREIGN KEY (`encargado_id`) REFERENCES `usuarios` (`id`) ON DELETE SET NULL;

--
-- Filtros para la tabla `stock_por_almacen`
--
ALTER TABLE `stock_por_almacen`
  ADD CONSTRAINT `stock_por_almacen_ibfk_1` FOREIGN KEY (`almacen_id`) REFERENCES `almacenes` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `stock_por_almacen_ibfk_2` FOREIGN KEY (`producto_id`) REFERENCES `productos` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `transferencias_filiales`
--
ALTER TABLE `transferencias_filiales`
  ADD CONSTRAINT `transferencias_filiales_ibfk_1` FOREIGN KEY (`requerimiento_origen_id`) REFERENCES `requerimientos` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `transferencias_filiales_ibfk_2` FOREIGN KEY (`almacen_origen_id`) REFERENCES `almacenes` (`id`),
  ADD CONSTRAINT `transferencias_filiales_ibfk_3` FOREIGN KEY (`almacen_destino_id`) REFERENCES `almacenes` (`id`),
  ADD CONSTRAINT `transferencias_filiales_ibfk_4` FOREIGN KEY (`filial_origen_id`) REFERENCES `sedes_filiales` (`id`),
  ADD CONSTRAINT `transferencias_filiales_ibfk_5` FOREIGN KEY (`filial_destino_id`) REFERENCES `sedes_filiales` (`id`);

--
-- Filtros para la tabla `ventas`
--
ALTER TABLE `ventas`
  ADD CONSTRAINT `ventas_ibfk_1` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
