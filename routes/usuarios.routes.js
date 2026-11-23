const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const { requireAdmin } = require('../middleware/auth');
const { registrarBitacora } = require('../config/auditoria');

const router = express.Router();
router.use(requireAdmin);

// Catálogo de Permisos Granulares por Módulo
const PERMISOS_SISTEMA = [
    {
        modulo_id: 'catalogo',
        modulo_nombre: '📦 Catálogo & Productos',
        permisos: [
            { id: 'cat_ver', nombre: 'Ver Catálogo & SKUs', desc: 'Permite consultar lista de artículos y existencias' },
            { id: 'cat_crear', nombre: 'Crear / Editar Productos', desc: 'Registrar nuevos artículos, editar nombres y fichas' },
            { id: 'cat_precios', nombre: 'Modificar Costos & Precios', desc: 'Editar costos de compra y PVP minorista/mayorista' },
            { id: 'cat_clasif', nombre: 'Gestionar Familias & Marcas', desc: 'Crear y editar categorías, unidades y marcas' }
        ]
    },
    {
        modulo_id: 'almacen',
        modulo_nombre: '🏭 Almacén & Logística',
        permisos: [
            { id: 'alm_ingreso', nombre: 'Recepción & Ingresos', desc: 'Registrar entradas por compras mayoristas o traslados' },
            { id: 'alm_salida', nombre: 'Despacho & Salidas', desc: 'Registrar notas de salida y entrega de mercadería' },
            { id: 'alm_kardex', nombre: 'Kardex Valorizado (NIC 2)', desc: 'Visualizar movimientos SUNAT 13.1 y costo promedio' },
            { id: 'alm_ajustes', nombre: 'Toma Física & Ajustes', desc: 'Ejecutar actas de recuento y calibración de stock' }
        ]
    },
    {
        modulo_id: 'compras',
        modulo_nombre: '🛒 Compras & Proveedores',
        permisos: [
            { id: 'comp_solicitar', nombre: 'Emitir Requerimientos', desc: 'Generar pedidos de mercadería desde filiales' },
            { id: 'comp_aprobar', nombre: 'Aprobación Gerencial', desc: 'Aprobar o desestimar solicitudes de compra' },
            { id: 'comp_atender', nombre: 'Atención Almacén Central', desc: 'Despachar pedidos y transferir a filiales' },
            { id: 'comp_prov', nombre: 'Directorio de Proveedores', desc: 'Registrar y gestionar fichas de proveedores' }
        ]
    },
    {
        modulo_id: 'ventas',
        modulo_nombre: '💼 Ventas & Facturación',
        permisos: [
            { id: 'vent_pos', nombre: 'Punto de Venta (POS)', desc: 'Operar caja rápida y cobro en mostrador' },
            { id: 'vent_emitir', nombre: 'Emisión de Facturas/Boletas', desc: 'Generar comprobantes electrónicos válidos' },
            { id: 'vent_anular', nombre: 'Notas de Crédito & Anulación', desc: 'Anular ventas y procesar devoluciones' },
            { id: 'vent_historial', nombre: 'Historial & Arqueo de Caja', desc: 'Consultar registro de comprobantes y cierre' }
        ]
    },
    {
        modulo_id: 'distribucion',
        modulo_nombre: '🚚 Distribución & Sedes',
        permisos: [
            { id: 'dist_sedes', nombre: 'Stock por Filiales', desc: 'Consultar inventario valorizado por sucursal' },
            { id: 'dist_critico', nombre: 'Alertas de Stock Crítico', desc: 'Monitorear niveles mínimos y reposición' },
            { id: 'dist_transfer', nombre: 'Guías de Transferencia', desc: 'Autorizar y despachar traslados intersedes' },
            { id: 'dist_mermas', nombre: 'Mermas & Averías', desc: 'Registrar roturas, desvalorización y bajas' }
        ]
    },
    {
        modulo_id: 'informes',
        modulo_nombre: '📊 Informes & BI Gerencial',
        permisos: [
            { id: 'inf_dashboard', nombre: 'Dashboard & KPIs', desc: 'Visualizar métricas ejecutivas de ventas y stock' },
            { id: 'inf_rotacion', nombre: 'Análisis de Rotación', desc: 'Reportes de rotación, quiebre y ABC' },
            { id: 'inf_export', nombre: 'Exportación Excel / PDF', desc: 'Descargar data formal corporativa' },
            { id: 'inf_auditoria', nombre: 'Bitácora Forense & 2FA', desc: 'Auditoría de ciberseguridad y eventos' }
        ]
    },
    {
        modulo_id: 'configuracion',
        modulo_nombre: '⚙️ Configuración del Sistema',
        permisos: [
            { id: 'conf_usuarios', nombre: 'Gestión de Colaboradores', desc: 'Crear, editar y dar de baja usuarios' },
            { id: 'conf_roles', nombre: 'Asignar Roles & Permisos (RBAC)', desc: 'Modificar casillas de permisos a usuarios' },
            { id: 'conf_empresa', nombre: 'Datos de Empresa & Sedes', desc: 'Actualizar RUC, razón social y configuración' }
        ]
    }
];

const ROLES_PREDEFINIDOS = {
    administrador: {
        codigo: 'administrador',
        nombre: 'Administrador General',
        descripcion: 'Acceso total e irrestricto a todos los módulos y parámetros del Sistema Integrado',
        permisos: PERMISOS_SISTEMA.flatMap(m => m.permisos.map(p => p.id))
    },
    jefe_compras: {
        codigo: 'jefe_compras',
        nombre: 'Jefe de Compras & Abastecimiento',
        descripcion: 'Gestión de requerimientos, proveedores, compras y reportes',
        permisos: ['cat_ver', 'comp_solicitar', 'comp_aprobar', 'comp_prov', 'inf_rotacion', 'inf_export']
    },
    almacenero: {
        codigo: 'almacenero',
        nombre: 'Encargado de Almacén Central',
        descripcion: 'Control de existencias, ingresos, despachos, kardex y transferencias',
        permisos: ['cat_ver', 'cat_crear', 'alm_ingreso', 'alm_salida', 'alm_kardex', 'alm_ajustes', 'comp_atender', 'dist_sedes', 'dist_critico', 'dist_transfer', 'dist_mermas', 'inf_rotacion']
    },
    vendedor_pos: {
        codigo: 'vendedor_pos',
        nombre: 'Cajero / Ventas Mostrador (POS)',
        descripcion: 'Terminal POS rápido, facturación, boletas y consulta de stock',
        permisos: ['cat_ver', 'vent_pos', 'vent_emitir', 'vent_historial']
    },
    encargado_filial: {
        codigo: 'encargado_filial',
        nombre: 'Encargado de Filial / Sucursal',
        descripcion: 'Requerimientos de mercadería, recepción y venta en sede',
        permisos: ['cat_ver', 'comp_solicitar', 'dist_sedes', 'dist_critico', 'vent_pos', 'vent_emitir', 'vent_historial']
    },
    auditor: {
        codigo: 'auditor',
        nombre: 'Auditor Contable / BI',
        descripcion: 'Solo lectura de movimientos, Kardex NIC 2, bitácora y exportación',
        permisos: ['cat_ver', 'alm_kardex', 'inf_dashboard', 'inf_rotacion', 'inf_export', 'inf_auditoria']
    }
};

// GET /api/usuarios/catalogo-permisos - Retorna la matriz de permisos y roles disponibles
router.get('/catalogo-permisos', (req, res) => {
    res.json({
        modulos: PERMISOS_SISTEMA,
        rolesPredefinidos: ROLES_PREDEFINIDOS
    });
});

// GET /api/usuarios - Listar todos los empleados con datos de persona
router.get('/', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT 
                u.id, 
                u.persona_id,
                COALESCE(p.dni, 'Sin DNI') AS dni,
                COALESCE(p.nombres, '') AS nombres,
                COALESCE(p.apellidos, '') AS apellidos,
                COALESCE(p.telefono, '-') AS telefono,
                COALESCE(p.direccion, '-') AS direccion,
                u.nombre_completo, 
                u.correo, 
                u.rol, 
                u.estado, 
                u.permisos_json,
                u.ultimo_login_ip,
                u.ultimo_login_fecha,
                u.creado_en 
            FROM usuarios u
            LEFT JOIN personas p ON p.id = u.persona_id
            ORDER BY u.id DESC
        `);
        res.json(rows);
    } catch (err) {
        console.error('Error al consultar usuarios:', err);
        res.status(500).json({ error: 'Error al consultar lista de empleados y personas.' });
    }
});

// POST /api/usuarios - Registrar nueva persona y crear su usuario
router.post('/', async (req, res) => {
    const { dni, nombres, apellidos, telefono, direccion, correo, clave, rol, permisos_json } = req.body;

    if (!dni || !nombres || !apellidos || !correo || !clave) {
        return res.status(400).json({ error: 'DNI, nombres, apellidos, correo y contraseña son obligatorios.' });
    }

    const dniLimpio = dni.trim();
    const correoLimpio = correo.trim().toLowerCase();
    const nombresLimpios = nombres.trim();
    const apellidosLimpios = apellidos.trim();
    const nombreCompleto = `${nombresLimpios} ${apellidosLimpios}`;

    try {
        // 1. Verificar si el correo o DNI ya existen
        const [correoExistente] = await pool.query('SELECT id FROM usuarios WHERE correo = ?', [correoLimpio]);
        if (correoExistente.length > 0) {
            return res.status(409).json({ error: 'Ya existe una cuenta con este correo institucional.' });
        }

        const [dniExistente] = await pool.query('SELECT id FROM personas WHERE dni = ?', [dniLimpio]);
        let personaId;

        if (dniExistente.length > 0) {
            personaId = dniExistente[0].id;
            // Actualizar datos de la persona existente
            await pool.query(
                'UPDATE personas SET nombres = ?, apellidos = ?, telefono = ?, correo = ?, direccion = ? WHERE id = ?',
                [nombresLimpios, apellidosLimpios, telefono || null, correoLimpio, direccion || null, personaId]
            );
        } else {
            // Insertar nueva persona
            const [pRes] = await pool.query(
                'INSERT INTO personas (dni, nombres, apellidos, telefono, correo, direccion) VALUES (?, ?, ?, ?, ?, ?)',
                [dniLimpio, nombresLimpios, apellidosLimpios, telefono || null, correoLimpio, direccion || null]
            );
            personaId = pRes.insertId;
        }

        // 2. Hashear contraseña con BCrypt
        const claveHash = bcrypt.hashSync(clave, 10);
        const rolUsuario = rol === 'administrador' ? 'administrador' : 'vendedor';
        const permisosString = typeof permisos_json === 'object' ? JSON.stringify(permisos_json) : (permisos_json || null);

        // 3. Crear usuario vinculado a la persona
        const [uRes] = await pool.query(
            'INSERT INTO usuarios (persona_id, nombre_completo, correo, clave, rol, permisos_json, estado) VALUES (?, ?, ?, ?, ?, ?, 1)',
            [personaId, nombreCompleto, correoLimpio, claveHash, rolUsuario, permisosString]
        );

        // 4. Registrar en Bitácora de Auditoría
        await registrarBitacora({
            req,
            usuarioId: req.session?.usuarioId,
            personaId: req.session?.personaId,
            usuarioNombre: req.session?.usuarioNombre,
            modulo: 'USUARIOS',
            accion: 'CREACION_EMPLEADO_PERSONA',
            detalles: `Nuevo empleado registrado: ${nombreCompleto} (DNI: ${dniLimpio}, Rol: ${rolUsuario}, Correo: ${correoLimpio})`
        });

        res.status(201).json({
            id: uRes.insertId,
            persona_id: personaId,
            dni: dniLimpio,
            nombres: nombresLimpios,
            apellidos: apellidosLimpios,
            nombre_completo: nombreCompleto,
            correo: correoLimpio,
            rol: rolUsuario,
            permisos_json: permisosString,
            estado: 1
        });

    } catch (err) {
        console.error('Error al registrar persona y usuario:', err);
        res.status(500).json({ error: 'Error al registrar persona y usuario en la base de datos.' });
    }
});

// PUT /api/usuarios/:id - Modificar datos de persona y usuario
router.put('/:id', async (req, res) => {
    const { id } = req.params;
    const { dni, nombres, apellidos, telefono, direccion, correo, clave, rol, estado, permisos_json } = req.body;

    try {
        const [uRows] = await pool.query('SELECT * FROM usuarios WHERE id = ?', [id]);
        if (!uRows[0]) {
            return res.status(404).json({ error: 'Usuario no encontrado.' });
        }
        const usuarioActual = uRows[0];

        // Actualizar datos de Persona
        if (usuarioActual.persona_id) {
            await pool.query(
                `UPDATE personas SET 
                    dni = COALESCE(?, dni),
                    nombres = COALESCE(?, nombres),
                    apellidos = COALESCE(?, apellidos),
                    telefono = COALESCE(?, telefono),
                    correo = COALESCE(?, correo),
                    direccion = COALESCE(?, direccion)
                 WHERE id = ?`,
                [
                    dni ? dni.trim() : null,
                    nombres ? nombres.trim() : null,
                    apellidos ? apellidos.trim() : null,
                    telefono || null,
                    correo ? correo.trim().toLowerCase() : null,
                    direccion || null,
                    usuarioActual.persona_id
                ]
            );
        }

        const nombreCompleto = (nombres && apellidos) ? `${nombres.trim()} ${apellidos.trim()}` : usuarioActual.nombre_completo;

        let sql = 'UPDATE usuarios SET nombre_completo = ?, correo = ?, rol = ?, estado = ?';
        const params = [
            nombreCompleto,
            correo ? correo.trim().toLowerCase() : usuarioActual.correo,
            rol || usuarioActual.rol,
            estado !== undefined ? estado : usuarioActual.estado
        ];

        if (permisos_json !== undefined) {
            sql += ', permisos_json = ?';
            params.push(typeof permisos_json === 'object' ? JSON.stringify(permisos_json) : (permisos_json || null));
        }

        if (clave && clave.trim() !== '') {
            sql += ', clave = ?';
            params.push(bcrypt.hashSync(clave, 10));
        }

        sql += ' WHERE id = ?';
        params.push(id);

        await pool.query(sql, params);

        // Registrar en Bitácora
        await registrarBitacora({
            req,
            usuarioId: req.session?.usuarioId,
            personaId: req.session?.personaId,
            usuarioNombre: req.session?.usuarioNombre,
            modulo: 'USUARIOS',
            accion: 'MODIFICACION_EMPLEADO',
            detalles: `Modificación de datos del empleado ID ${id} (${nombreCompleto})`
        });

        res.json({ ok: true });

    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ error: 'El DNI o correo ya está registrado por otro empleado.' });
        }
        console.error('Error al actualizar empleado:', err);
        res.status(500).json({ error: 'Error al actualizar datos del empleado.' });
    }
});

// PUT /api/usuarios/:id/permisos - Actualizar específicamente la matriz de permisos RBAC
router.put('/:id/permisos', async (req, res) => {
    const { id } = req.params;
    const { rol, permisos } = req.body;

    try {
        const [u] = await pool.query('SELECT id, nombre_completo, rol FROM usuarios WHERE id = ?', [id]);
        if (!u[0]) return res.status(404).json({ error: 'Usuario no encontrado.' });

        const permisosStr = Array.isArray(permisos) ? JSON.stringify(permisos) : (typeof permisos === 'string' ? permisos : null);
        const nuevoRol = rol || u[0].rol;

        await pool.query('UPDATE usuarios SET rol = ?, permisos_json = ? WHERE id = ?', [nuevoRol, permisosStr, id]);

        await registrarBitacora({
            req,
            usuarioId: req.session?.usuarioId,
            personaId: req.session?.personaId,
            usuarioNombre: req.session?.usuarioNombre,
            modulo: 'USUARIOS',
            accion: 'ACTUALIZACION_PERMISOS_RBAC',
            detalles: `Actualización de matriz de permisos para ${u[0].nombre_completo} (Rol: ${nuevoRol}, Permisos: ${Array.isArray(permisos) ? permisos.length : 0} casillas asignadas)`
        });

        res.json({ ok: true, mensaje: 'Matriz de permisos actualizada exitosamente.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error al actualizar permisos del usuario.' });
    }
});

// PUT /api/usuarios/:id/estado - Activar / Desactivar acceso
router.put('/:id/estado', async (req, res) => {
    const { id } = req.params;
    const { estado } = req.body;

    if (Number(id) === Number(req.session.usuarioId)) {
        return res.status(400).json({ error: 'No puedes desactivar tu propia cuenta activa.' });
    }

    try {
        await pool.query('UPDATE usuarios SET estado = ? WHERE id = ?', [estado ? 1 : 0, id]);

        await registrarBitacora({
            req,
            usuarioId: req.session?.usuarioId,
            personaId: req.session?.personaId,
            usuarioNombre: req.session?.usuarioNombre,
            modulo: 'USUARIOS',
            accion: estado ? 'ACTIVACION_USUARIO' : 'DESACTIVACION_USUARIO',
            detalles: `Estado del usuario ID ${id} cambiado a ${estado ? 'ACTIVO' : 'INACTIVO'}`
        });

        res.json({ ok: true, nuevoEstado: estado ? 1 : 0 });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error al cambiar estado del usuario.' });
    }
});

// DELETE /api/usuarios/:id - Eliminar usuario
router.delete('/:id', async (req, res) => {
    const { id } = req.params;

    if (Number(id) === Number(req.session.usuarioId)) {
        return res.status(400).json({ error: 'No puedes eliminar tu propia cuenta.' });
    }

    try {
        const [u] = await pool.query('SELECT nombre_completo, persona_id FROM usuarios WHERE id = ?', [id]);
        const nombre = u[0]?.nombre_completo || `ID ${id}`;

        await pool.query('DELETE FROM usuarios WHERE id = ?', [id]);

        await registrarBitacora({
            req,
            usuarioId: req.session?.usuarioId,
            personaId: req.session?.personaId,
            usuarioNombre: req.session?.usuarioNombre,
            modulo: 'USUARIOS',
            accion: 'ELIMINACION_USUARIO',
            detalles: `Eliminación de la cuenta de acceso de ${nombre}`
        });

        res.json({ ok: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'No se puede eliminar el usuario porque tiene movimientos asociados en almacén.' });
    }
});

module.exports = router;
