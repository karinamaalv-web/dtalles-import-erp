require('dotenv').config();
const express = require('express');
const session = require('express-session');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares globales
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
    secret: process.env.SESSION_SECRET || 'dtalles_import_secret_key_2026',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false, // true solo en HTTPS
        maxAge: 24 * 60 * 60 * 1000 // 24 horas
    }
}));

// Servir archivos estáticos del frontend
app.use(express.static(path.join(__dirname, 'public')));

// Registro de Rutas API
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/productos', require('./routes/productos.routes'));
app.use('/api/inventario', require('./routes/inventario.routes'));
app.use('/api/ventas', require('./routes/ventas.routes'));
app.use('/api/requerimientos', require('./routes/requerimientos.routes'));
app.use('/api/proveedores', require('./routes/proveedores.routes'));
app.use('/api/usuarios', require('./routes/usuarios.routes'));
app.use('/api/dashboard', require('./routes/dashboard.routes'));
app.use('/api/tablas', require('./routes/tablas.routes'));
app.use('/api/auditoria', require('./routes/auditoria.routes'));
app.use('/api/consultas', require('./routes/consultas.routes'));

// NUEVAS RUTAS EMPRESARIALES (36 TABLAS)
app.use('/api/cotizaciones', require('./routes/cotizaciones.routes'));
app.use('/api/cajas', require('./routes/cajas.routes'));
app.use('/api/creditos', require('./routes/creditos.routes'));
app.use('/api/clientes', require('./routes/clientes.routes'));
app.use('/api/importaciones-dua', require('./routes/importaciones_dua.routes'));
app.use('/api/envios/shalom', require('./routes/envios_shalom.routes'));
app.use('/api/notificaciones', require('./routes/notificaciones.routes'));

// Ruta por defecto
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Manejador de errores no capturados
app.use((err, req, res, next) => {
    console.error('Error no controlado en el servidor:', err);
    res.status(500).json({ error: 'Ocurrió un error interno en el servidor.' });
});

// Iniciar Servidor & Scheduler
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`========================================================`);
        console.log(`🚀 D'TALLES IMPORT S.A.C. — SERVIDOR ACTIVO EN PUERTO ${PORT}`);
        console.log(`🌐 Acceso local: http://localhost:${PORT}`);
        console.log(`📊 Base de datos: MySQL 36 tablas activas`);
        console.log(`========================================================`);
        
        // Iniciar motor de alertas automáticas
        try {
            const notificacionesScheduler = require('./services/notificaciones_scheduler.service');
            notificacionesScheduler.iniciar();
        } catch (err) {
            console.warn('Nota sobre Scheduler:', err.message);
        }
    });
}

module.exports = app;
