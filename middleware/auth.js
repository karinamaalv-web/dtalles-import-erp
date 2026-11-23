function requireAuth(req, res, next) {
    if (req.session && req.session.usuarioId) {
        return next();
    }
    return res.status(401).json({ error: 'No has iniciado sesión.' });
}

function requireAdmin(req, res, next) {
    if (req.session && req.session.usuarioId) {
        if (req.session.usuarioRol === 'administrador') {
            return next();
        }
        return res.status(403).json({ error: 'Acceso restringido: Se requieren permisos de Administrador.' });
    }
    return res.status(401).json({ error: 'No has iniciado sesión.' });
}

requireAuth.requireAuth = requireAuth;
requireAuth.requireAdmin = requireAdmin;

module.exports = requireAuth;
