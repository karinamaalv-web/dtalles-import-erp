const pool = require('./db');

/**
 * Obtiene la dirección IP real del cliente desde la petición HTTP
 */
function obtenerIpCliente(req) {
    if (!req) return '127.0.0.1 (Localhost)';
    const forwarded = req.headers['x-forwarded-for'];
    let ip = forwarded ? forwarded.split(',')[0].trim() : (req.socket?.remoteAddress || req.ip || '127.0.0.1');

    if (ip === '::1' || ip === '::ffff:127.0.0.1' || ip === '127.0.0.1') {
        return '127.0.0.1 (Localhost)';
    }
    // Limpiar prefijo ipv6 en ipv4
    if (ip.startsWith('::ffff:')) {
        ip = ip.replace('::ffff:', '');
    }
    return ip;
}

/**
 * Identifica el navegador y sistema operativo a partir del User-Agent
 */
function obtenerDispositivo(req) {
    if (!req) return 'Navegador Web';
    const ua = req.headers['user-agent'] || '';
    
    let so = 'Dispositivo Web';
    if (ua.includes('Windows NT 10.0') || ua.includes('Windows NT 11.0') || ua.includes('Windows')) so = 'Windows PC';
    else if (ua.includes('Android')) so = 'Android Móvil';
    else if (ua.includes('iPhone')) so = 'iPhone (iOS)';
    else if (ua.includes('iPad')) so = 'iPad (iPadOS)';
    else if (ua.includes('Macintosh') || ua.includes('Mac OS')) so = 'macOS';
    else if (ua.includes('Linux')) so = 'Linux';

    let nav = 'Navegador Web';
    // Comprobar primero navegadores basados en Chromium que agregan sus propios tokens
    if (ua.includes('OPR/') || ua.includes('Opera') || ua.includes('OPT/')) {
        nav = (ua.includes('GX') || ua.includes('Edition GX') || ua.includes('OPR/')) ? 'Opera GX' : 'Opera';
    } else if (ua.includes('Edg/') || ua.includes('Edge/')) {
        nav = 'Microsoft Edge';
    } else if (ua.includes('Vivaldi/')) {
        nav = 'Vivaldi';
    } else if (ua.includes('Brave/')) {
        nav = 'Brave';
    } else if (ua.includes('SamsungBrowser/')) {
        nav = 'Samsung Internet';
    } else if (ua.includes('Chrome/') || ua.includes('CriOS/')) {
        nav = 'Google Chrome';
    } else if (ua.includes('Firefox/') || ua.includes('FxiOS/')) {
        nav = 'Mozilla Firefox';
    } else if (ua.includes('Safari/') && !ua.includes('Chrome')) {
        nav = 'Apple Safari';
    }

    return `${so} · ${nav}`;
}

/**
 * Registra un evento en la tabla inmutable de auditoría / bitácora
 */
async function registrarBitacora({ req, usuarioId = null, personaId = null, usuarioNombre = 'Sistema', modulo = 'GENERAL', accion = 'ACCION', detalles = '' }) {
    try {
        const ipOrigen = obtenerIpCliente(req);
        const userAgent = obtenerDispositivo(req);

        await pool.query(
            `INSERT INTO bitacora_actividades 
             (usuario_id, persona_id, usuario_nombre, modulo, accion, detalles, ip_origen, user_agent) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                usuarioId || null,
                personaId || null,
                usuarioNombre || 'Sistema / Usuario Anónimo',
                modulo.toUpperCase(),
                accion.toUpperCase(),
                detalles || '',
                ipOrigen,
                userAgent
            ]
        );
    } catch (err) {
        console.error('⚠️ Error al registrar en bitácora:', err.message);
    }
}

module.exports = {
    obtenerIpCliente,
    obtenerDispositivo,
    registrarBitacora
};
