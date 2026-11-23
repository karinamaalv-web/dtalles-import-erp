const express = require('express');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const pool = require('../config/db');
const requireAuth = require('../middleware/auth');
const { registrarBitacora } = require('../config/auditoria');

const router = express.Router();
router.use(requireAuth);

// Configuración de almacenamiento y validación de imágenes de productos
const uploadsDir = path.join(__dirname, '..', 'public', 'uploads', 'productos');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, `prod-${uniqueSuffix}${ext}`);
    }
});

const fileFilter = (req, file, cb) => {
    const allowedExts = ['.jpg', '.jpeg', '.png', '.webp'];
    const ext = path.extname(file.originalname).toLowerCase();
    const mimeValido = ['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype);

    if (mimeValido && allowedExts.includes(ext)) {
        cb(null, true);
    } else {
        cb(new Error('FORMATO_INVALIDO'));
    }
};

const upload = multer({
    storage,
    limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB
    fileFilter
});

const handleUpload = (req, res, next) => {
    upload.single('imagen')(req, res, (err) => {
        if (err instanceof multer.MulterError) {
            if (err.code === 'LIMIT_FILE_SIZE') {
                return res.status(400).json({ error: 'La imagen supera el tamaño máximo permitido de 2 MB.' });
            }
            return res.status(400).json({ error: `Error al subir la imagen: ${err.message}` });
        } else if (err) {
            if (err.message === 'FORMATO_INVALIDO') {
                return res.status(400).json({ error: 'Formato no permitido. Solo se aceptan imágenes en JPG, PNG o WEBP.' });
            }
            return res.status(400).json({ error: err.message });
        }
        next();
    });
};

// GET /api/productos?q=&categoria=
router.get('/', async (req, res) => {
    const { q = '', categoria = '' } = req.query;
    let sql = `SELECT p.*, c.nombre AS categoria_nombre FROM productos p
               JOIN categorias c ON c.id = p.categoria_id
               WHERE p.estado = 1`;
    const params = [];

    if (q) {
        sql += ' AND (p.nombre LIKE ? OR p.codigo LIKE ? OR p.codigo_barra LIKE ?)';
        params.push(`%${q}%`, `%${q}%`, `%${q}%`);
    }
    if (categoria) {
        sql += ' AND p.categoria_id = ?';
        params.push(categoria);
    }
    sql += ' ORDER BY p.nombre ASC';

    try {
        const [rows] = await pool.query(sql, params);
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error al obtener productos.' });
    }
});

// GET /api/productos/categorias - Listar categorías con estadísticas en vivo
router.get('/categorias', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT 
                c.id, 
                c.nombre, 
                c.descripcion,
                COUNT(p.id) AS total_productos,
                COALESCE(SUM(p.stock), 0) AS stock_total,
                COALESCE(SUM(p.costo * p.stock), 0) AS valor_total
            FROM categorias c
            LEFT JOIN productos p ON p.categoria_id = c.id AND p.estado = 1
            GROUP BY c.id
            ORDER BY c.nombre ASC
        `);
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error al obtener categorías.' });
    }
});

// POST /api/productos/categorias - Crear nueva categoría
router.post('/categorias', async (req, res) => {
    const { nombre, descripcion } = req.body;
    if (!nombre || nombre.trim() === '') {
        return res.status(400).json({ error: 'El nombre de la categoría es obligatorio.' });
    }
    try {
        const [existente] = await pool.query('SELECT id FROM categorias WHERE nombre = ?', [nombre.trim()]);
        if (existente.length > 0) {
            return res.status(409).json({ error: 'Ya existe una categoría con ese nombre.' });
        }
        const [result] = await pool.query(
            'INSERT INTO categorias (nombre, descripcion) VALUES (?, ?)',
            [nombre.trim(), descripcion ? descripcion.trim() : '']
        );

        await registrarBitacora({
            req,
            usuarioId: req.session?.usuarioId,
            personaId: req.session?.personaId,
            usuarioNombre: req.session?.usuarioNombre,
            modulo: 'INVENTARIO',
            accion: 'CREACION_CATEGORIA',
            detalles: `Nueva categoría creada: "${nombre.trim()}"`
        });

        res.status(201).json({ id: result.insertId, nombre: nombre.trim() });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error al crear la categoría.' });
    }
});

// PUT /api/productos/categorias/:id - Modificar categoría
router.put('/categorias/:id', async (req, res) => {
    const { id } = req.params;
    const { nombre, descripcion } = req.body;
    if (!nombre || nombre.trim() === '') {
        return res.status(400).json({ error: 'El nombre de la categoría es obligatorio.' });
    }
    try {
        await pool.query(
            'UPDATE categorias SET nombre = ?, descripcion = ? WHERE id = ?',
            [nombre.trim(), descripcion ? descripcion.trim() : '', id]
        );

        await registrarBitacora({
            req,
            usuarioId: req.session?.usuarioId,
            personaId: req.session?.personaId,
            usuarioNombre: req.session?.usuarioNombre,
            modulo: 'INVENTARIO',
            accion: 'EDICION_CATEGORIA',
            detalles: `Categoría ID ${id} modificada a "${nombre.trim()}"`
        });

        res.json({ ok: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error al actualizar la categoría.' });
    }
});

// DELETE /api/productos/categorias/:id - Eliminar categoría si no tiene productos
router.delete('/categorias/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const [prods] = await pool.query('SELECT COUNT(*) AS total FROM productos WHERE categoria_id = ? AND estado = 1', [id]);
        if (prods[0].total > 0) {
            return res.status(400).json({ error: `No se puede eliminar la categoría porque tiene ${prods[0].total} producto(s) asociado(s).` });
        }
        await pool.query('DELETE FROM categorias WHERE id = ?', [id]);

        await registrarBitacora({
            req,
            usuarioId: req.session?.usuarioId,
            personaId: req.session?.personaId,
            usuarioNombre: req.session?.usuarioNombre,
            modulo: 'INVENTARIO',
            accion: 'ELIMINACION_CATEGORIA',
            detalles: `Categoría ID ${id} eliminada.`
        });

        res.json({ ok: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error al eliminar la categoría.' });
    }
});

// GET /api/productos/:id
router.get('/:id', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM productos WHERE id = ?', [req.params.id]);
        if (!rows[0]) return res.status(404).json({ error: 'Producto no encontrado.' });
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: 'Error al obtener el producto.' });
    }
});

// POST /api/productos
router.post('/', handleUpload, async (req, res) => {
    const { codigo, codigo_barra, nombre, categoria_id, costo, precio, stock, stock_minimo } = req.body;
    if (!codigo || !nombre || !categoria_id || precio === undefined || stock === undefined) {
        if (req.file) {
            fs.unlink(req.file.path, () => {});
        }
        return res.status(400).json({ error: 'Completa todos los campos obligatorios.' });
    }

    const codigoLimpio = codigo.trim();
    const barcodeLimpio = (codigo_barra || '').trim() || codigoLimpio;
    const nombreLimpio = nombre.trim();
    const rutaImagen = req.file ? `uploads/productos/${req.file.filename}` : (req.body.imagen ? req.body.imagen.trim() : null);

    try {
        // Validación estricta de SKU único en almacén
        const [existe] = await pool.query(
            'SELECT id, nombre, codigo FROM productos WHERE LOWER(codigo) = LOWER(?) AND estado = 1 LIMIT 1',
            [codigoLimpio]
        );

        if (existe.length > 0) {
            if (req.file) {
                fs.unlink(req.file.path, () => {});
            }
            return res.status(400).json({
                error: `Error de SKU Duplicado: El código "${codigoLimpio}" ya está registrado en el inventario para el producto "${existe[0].nombre}". Por favor asigna un código único.`
            });
        }

        const [result] = await pool.query(
            `INSERT INTO productos (codigo, codigo_barra, nombre, categoria_id, imagen, costo, precio, stock, stock_minimo)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [codigoLimpio, barcodeLimpio, nombreLimpio, categoria_id, rutaImagen, costo || 0, precio, stock, stock_minimo || 3]
        );

        await registrarBitacora({
            req,
            usuarioId: req.session?.usuarioId,
            personaId: req.session?.personaId,
            usuarioNombre: req.session?.usuarioNombre,
            modulo: 'INVENTARIO',
            accion: 'ALTA_PRODUCTO',
            detalles: `Nuevo producto creado: "${nombreLimpio}" (SKU: ${codigoLimpio}, Código de Barras: ${barcodeLimpio}, Stock: ${stock}, Precio: S/ ${Number(precio).toFixed(2)}${rutaImagen ? ', con imagen' : ''})`
        });

        res.status(201).json({ id: result.insertId, imagen: rutaImagen });
    } catch (err) {
        if (req.file) {
            fs.unlink(req.file.path, () => {});
        }
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ error: `El código SKU "${codigoLimpio}" ya se encuentra registrado en el sistema.` });
        }
        console.error(err);
        res.status(500).json({ error: 'Error al crear el producto.' });
    }
});

// PUT /api/productos/:id
router.put('/:id', handleUpload, async (req, res) => {
    const { codigo, codigo_barra, nombre, categoria_id, costo, precio, stock, stock_minimo, eliminar_imagen } = req.body;
    if (!codigo || !nombre || !categoria_id || precio === undefined || stock === undefined) {
        if (req.file) {
            fs.unlink(req.file.path, () => {});
        }
        return res.status(400).json({ error: 'Completa todos los campos obligatorios.' });
    }

    const codigoLimpio = codigo.trim();
    const barcodeLimpio = (codigo_barra || '').trim() || codigoLimpio;
    const nombreLimpio = nombre.trim();

    try {
        // Validación de no duplicar código con otros productos
        const [existe] = await pool.query(
            'SELECT id, nombre, codigo FROM productos WHERE LOWER(codigo) = LOWER(?) AND id != ? AND estado = 1 LIMIT 1',
            [codigoLimpio, req.params.id]
        );

        if (existe.length > 0) {
            if (req.file) {
                fs.unlink(req.file.path, () => {});
            }
            return res.status(400).json({
                error: `Error de SKU Duplicado: El código "${codigoLimpio}" ya pertenece a otro producto ("${existe[0].nombre}"). Ingresa un código único.`
            });
        }

        let setImagenSql = '';
        const params = [codigoLimpio, barcodeLimpio, nombreLimpio, categoria_id, costo || 0, precio, stock, stock_minimo || 3];

        if (req.file) {
            const nuevaRuta = `uploads/productos/${req.file.filename}`;
            setImagenSql = ', imagen = ?';
            params.push(nuevaRuta);
        } else if (eliminar_imagen === '1' || eliminar_imagen === 'true') {
            setImagenSql = ', imagen = NULL';
        } else if (req.body.imagen !== undefined) {
            setImagenSql = ', imagen = ?';
            params.push(req.body.imagen ? req.body.imagen.trim() : null);
        }

        params.push(req.params.id);

        await pool.query(
            `UPDATE productos SET codigo=?, codigo_barra=?, nombre=?, categoria_id=?, costo=?, precio=?, stock=?, stock_minimo=? ${setImagenSql}
             WHERE id=?`,
            params
        );

        await registrarBitacora({
            req,
            usuarioId: req.session?.usuarioId,
            personaId: req.session?.personaId,
            usuarioNombre: req.session?.usuarioNombre,
            modulo: 'INVENTARIO',
            accion: 'EDICION_PRODUCTO',
            detalles: `Modificación de artículo ID ${req.params.id} ("${nombreLimpio}", SKU: ${codigoLimpio}, Código de Barras: ${barcodeLimpio}, Stock: ${stock})`
        });

        res.json({ ok: true });
    } catch (err) {
        if (req.file) {
            fs.unlink(req.file.path, () => {});
        }
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ error: `El código SKU "${codigoLimpio}" ya está registrado en otro producto.` });
        }
        console.error(err);
        res.status(500).json({ error: 'Error al actualizar el producto.' });
    }
});

// DELETE /api/productos/:id  (baja lógica)
router.delete('/:id', async (req, res) => {
    try {
        const [prod] = await pool.query('SELECT nombre, codigo FROM productos WHERE id = ?', [req.params.id]);
        const nombre = prod[0]?.nombre || `ID ${req.params.id}`;

        await pool.query('UPDATE productos SET estado = 0 WHERE id = ?', [req.params.id]);

        await registrarBitacora({
            req,
            usuarioId: req.session?.usuarioId,
            personaId: req.session?.personaId,
            usuarioNombre: req.session?.usuarioNombre,
            modulo: 'INVENTARIO',
            accion: 'BAJA_PRODUCTO',
            detalles: `Baja lógica de producto: "${nombre}"`
        });

        res.json({ ok: true });
    } catch (err) {
        res.status(500).json({ error: 'Error al eliminar el producto.' });
    }
});

module.exports = router;
