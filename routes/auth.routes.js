const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const { enviarCorreo } = require('../config/mailer');
const { obtenerIpCliente, obtenerDispositivo, registrarBitacora } = require('../config/auditoria');

const router = express.Router();

// PLANTILLA DE CORREO MINIMALISTA CORPORATIVO (ESTILO TRANSACTIONAL LIMPIO)
function generarHtmlPlantilla2fa({ codigo, nombreUsuario, esReenvio = false, fechaHora, ipActual, dispositivo }) {
    return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Código de Verificación</title>
</head>
<body style="margin:0;padding:40px 16px;background-color:#121212;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;margin:0 auto;background-color:#1A1A1A;border-radius:12px;border:1px solid #2A2A2A;">
    
    <!-- HEADER CON LOGO Y MARCA -->
    <tr>
      <td style="padding:32px 32px 24px;border-bottom:1px solid #262626;text-align:left;">
        <table role="presentation" cellpadding="0" cellspacing="0">
          <tr>
            <td style="vertical-align:middle;padding-right:12px;">
              <img src="cid:logoDtalles" width="44" height="44" alt="D'Talles Import" style="border-radius:50%;display:block;">
            </td>
            <td style="vertical-align:middle;">
              <div style="font-size:16px;font-weight:700;color:#FFFFFF;letter-spacing:0.3px;font-family:Georgia,serif;">D'Talles Import S.A.C.</div>
              <div style="font-size:11px;color:#A3A3A3;margin-top:2px;">Sistema de Gestión de Inventario</div>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- CUERPO PRINCIPAL -->
    <tr>
      <td style="padding:32px 32px 24px;">
        <div style="font-size:12px;font-weight:600;color:#F2C230;text-transform:uppercase;letter-spacing:1px;margin-bottom:8px;">
          ${esReenvio ? 'Código de Verificación Reenviado' : 'Verificación de Seguridad'}
        </div>
        
        <h1 style="margin:0 0 12px;font-size:22px;color:#FFFFFF;font-weight:700;letter-spacing:-0.3px;">
          ${esReenvio ? 'Tu nuevo código de acceso' : 'Confirma tu identidad'}
        </h1>
        
        <p style="margin:0 0 24px;font-size:14px;color:#A3A3A3;line-height:1.5;">
          Hola <strong style="color:#FFFFFF;">${nombreUsuario || 'Usuario'}</strong>, ingresa el siguiente código para autorizar el inicio de sesión en tu cuenta:
        </p>

        <!-- CAJA DEL CÓDIGO OTP (SÓLIDA, SIN BORDES PUNTEADOS NI EMOJIS) -->
        <div style="background-color:#141414;border:1px solid #333333;border-radius:8px;padding:24px;text-align:center;margin-bottom:24px;">
          <div style="font-size:11px;font-weight:600;letter-spacing:1.5px;color:#737373;text-transform:uppercase;margin-bottom:6px;">Código de Acceso</div>
          <div style="font-size:36px;font-weight:700;letter-spacing:8px;color:#F2C230;font-family:-apple-system,BlinkMacSystemFont,monospace;padding-left:8px;">
            ${codigo}
          </div>
          <div style="margin-top:8px;font-size:12px;color:#737373;">
            Válido durante los próximos 5 minutos
          </div>
        </div>

        <!-- DETALLES DE LA SOLICITUD EN LISTA LIMPIA -->
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;border-top:1px solid #262626;padding-top:16px;">
          <tr>
            <td style="padding:4px 0;font-size:12px;color:#737373;width:110px;">Fecha y hora:</td>
            <td style="padding:4px 0;font-size:12px;color:#D4D4D4;">${fechaHora}</td>
          </tr>
          <tr>
            <td style="padding:4px 0;font-size:12px;color:#737373;">Dirección IP:</td>
            <td style="padding:4px 0;font-size:12px;color:#D4D4D4;font-family:monospace;">${ipActual}</td>
          </tr>
          <tr>
            <td style="padding:4px 0;font-size:12px;color:#737373;">Dispositivo:</td>
            <td style="padding:4px 0;font-size:12px;color:#D4D4D4;">${dispositivo}</td>
          </tr>
        </table>

        <!-- AVISO DE SEGURIDAD DISCRETO -->
        <p style="margin:0;font-size:12px;color:#737373;line-height:1.5;">
          Si no solicitaste este código, te sugerimos cambiar tu contraseña de inmediato desde el formulario de inicio de sesión.
        </p>

      </td>
    </tr>

    <!-- PIE DE PÁGINA -->
    <tr>
      <td style="background-color:#141414;border-top:1px solid #262626;padding:20px 32px;text-align:left;border-radius:0 0 12px 12px;">
        <div style="font-size:11.5px;color:#737373;">
          D'Talles Import S.A.C. &middot; RUC 20602278043<br>
          Mensaje automático de seguridad. No es necesario responder a este correo.
        </div>
      </td>
    </tr>

  </table>
</body>
</html>`;
}

// POST /api/auth/olvide-clave y /api/auth/recuperar-clave
const manejarRecuperacionClave = async (req, res) => {
    const { correo } = req.body;
    if (!correo) {
        return res.status(400).json({ error: 'Ingresa tu correo electrónico.' });
    }

    try {
        const [rows] = await pool.query(
            `SELECT u.*, p.dni, p.nombres, p.apellidos 
             FROM usuarios u 
             LEFT JOIN personas p ON p.id = u.persona_id 
             WHERE u.correo = ? AND u.estado = 1`,
            [correo.trim()]
        );
        const usuario = rows[0];

        if (!usuario) {
            await registrarBitacora({
                req,
                modulo: 'AUTENTICACIÓN',
                accion: 'RECUPERACION_CORREO_NO_EXISTE',
                detalles: `Intento de recuperación con correo no registrado: ${correo}`
            });
            return res.json({ ok: true, mensaje: 'Si el correo está registrado, recibirás un enlace de restablecimiento.' });
        }

        const token = require('crypto').randomBytes(24).toString('hex');
        const expira = new Date(Date.now() + 15 * 60 * 1000); // 15 minutos

        await pool.query(
            'UPDATE usuarios SET token_recuperacion = ?, token_recuperacion_expira = ? WHERE id = ?',
            [token, expira, usuario.id]
        );

        const link = `http://localhost:3000/reset-clave.html?token=${token}`;

        await enviarCorreo(
            usuario.correo,
            'Restablece tu contraseña - D\'Talles Import S.A.C.',
            `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Recuperación de Contraseña</title>
</head>
<body style="margin:0;padding:40px 16px;background-color:#121212;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;margin:0 auto;background-color:#1A1A1A;border-radius:12px;border:1px solid #2A2A2A;">
    
    <!-- HEADER CON LOGO -->
    <tr>
      <td style="padding:32px 32px 24px;border-bottom:1px solid #262626;text-align:left;">
        <table role="presentation" cellpadding="0" cellspacing="0">
          <tr>
            <td style="vertical-align:middle;padding-right:12px;">
              <img src="cid:logoDtalles" width="44" height="44" alt="D'Talles Import" style="border-radius:50%;display:block;">
            </td>
            <td style="vertical-align:middle;">
              <div style="font-size:16px;font-weight:700;color:#FFFFFF;letter-spacing:0.3px;font-family:Georgia,serif;">D'Talles Import S.A.C.</div>
              <div style="font-size:11px;color:#A3A3A3;margin-top:2px;">Sistema de Gestión de Inventario</div>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- CUERPO DEL MENSAJE -->
    <tr>
      <td style="padding:32px 32px 24px;">
        <div style="font-size:12px;font-weight:600;color:#F2C230;text-transform:uppercase;letter-spacing:1px;margin-bottom:8px;">
          Recuperación de Cuenta
        </div>
        <h1 style="margin:0 0 12px;font-size:22px;color:#FFFFFF;font-weight:700;letter-spacing:-0.3px;">Restablece tu Contraseña</h1>
        <p style="margin:0 0 24px;font-size:14px;color:#A3A3A3;line-height:1.5;">
          Hola <strong style="color:#FFFFFF;">${usuario.nombres || usuario.nombre_completo || 'Usuario'}</strong>, recibimos una solicitud para restablecer la contraseña de tu cuenta.
        </p>

        <!-- BOTÓN CTA DORADO LIMPIO -->
        <div style="text-align:center;margin:28px 0;">
          <a href="${link}" target="_blank" style="display:inline-block;background-color:#F2C230;color:#141414;font-size:14px;font-weight:700;padding:12px 28px;border-radius:6px;text-decoration:none;letter-spacing:0.2px;">
            Restablecer Contraseña
          </a>
        </div>

        <p style="margin:0 0 16px;font-size:12px;color:#737373;line-height:1.5;">
          Este enlace es de un solo uso y expirará en 15 minutos. Si el botón no funciona, copia y pega este enlace en tu navegador:<br>
          <a href="${link}" style="color:#F2C230;word-break:break-all;font-size:11.5px;text-decoration:none;">${link}</a>
        </p>

        <p style="margin:0;font-size:12px;color:#737373;line-height:1.5;">
          Si tú no realizaste esta solicitud, puedes ignorar este mensaje; tu contraseña actual continuará siendo la misma.
        </p>
      </td>
    </tr>

    <!-- PIE DE PÁGINA -->
    <tr>
      <td style="background-color:#141414;border-top:1px solid #262626;padding:20px 32px;text-align:left;border-radius:0 0 12px 12px;">
        <div style="font-size:11.5px;color:#737373;">
          D'Talles Import S.A.C. &middot; RUC 20602278043<br>
          Mensaje automático de seguridad. No es necesario responder a este correo.
        </div>
      </td>
    </tr>
  </table>
</body>
</html>`
        );

        await registrarBitacora({
            req,
            usuarioId: usuario.id,
            personaId: usuario.persona_id,
            usuarioNombre: usuario.nombre_completo,
            modulo: 'AUTENTICACIÓN',
            accion: 'ENLACE_RECUPERACION_ENVIADO',
            detalles: `Enlace de restablecimiento generado y enviado a ${usuario.correo}`
        });

        res.json({ ok: true, mensaje: 'Te enviamos un enlace seguro a tu correo para restablecer tu contraseña.' });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error del servidor al procesar la recuperación.' });
    }
};

router.post('/recuperar-clave', manejarRecuperacionClave);
router.post('/olvide-clave', manejarRecuperacionClave);

// POST /api/auth/resetear-clave
router.post('/resetear-clave', async (req, res) => {
    const { token, claveNueva } = req.body;
    if (!token || !claveNueva) {
        return res.status(400).json({ error: 'Faltan datos obligatorios.' });
    }

    try {
        const [rows] = await pool.query(
            `SELECT u.*, p.dni, p.nombres, p.apellidos 
             FROM usuarios u 
             LEFT JOIN personas p ON p.id = u.persona_id 
             WHERE u.token_recuperacion = ?`,
            [token]
        );
        const usuario = rows[0];

        if (!usuario) {
            return res.status(400).json({ error: 'Enlace de recuperación inválido.' });
        }

        if (new Date() > new Date(usuario.token_recuperacion_expira)) {
            return res.status(400).json({ error: 'El enlace ha expirado. Por favor solicita uno nuevo.' });
        }

        const claveHasheada = bcrypt.hashSync(claveNueva, 10);

        await pool.query(
            'UPDATE usuarios SET clave = ?, token_recuperacion = NULL, token_recuperacion_expira = NULL WHERE id = ?',
            [claveHasheada, usuario.id]
        );

        await registrarBitacora({
            req,
            usuarioId: usuario.id,
            personaId: usuario.persona_id,
            usuarioNombre: usuario.nombre_completo,
            modulo: 'AUTENTICACIÓN',
            accion: 'CAMBIO_CLAVE_EXITOSO',
            detalles: 'Contraseña actualizada mediante enlace de recuperación.'
        });

        res.json({ ok: true });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error del servidor al restablecer contraseña.' });
    }
});

function obtenerCookie(req, nombre) {
    const list = {};
    const rc = req.headers.cookie;
    if (rc) {
        rc.split(';').forEach(cookie => {
            const parts = cookie.split('=');
            if (parts.length >= 2) {
                list[parts[0].trim()] = decodeURI(parts.slice(1).join('=').trim());
            }
        });
    }
    return list[nombre];
}

// MAPA EN MEMORIA PARA CONTROL DE INTENTOS FALLIDOS (PROTECCIÓN CONTRA FUERZA BRUTA - OWASP)
const intentosFallidos = new Map(); // key: `${ip}_${correo}` -> { intentos: Number, bloqueadoHasta: Number }

function verificarBloqueoFuerzaBruta(ip, correo) {
    const key = `${ip}_${(correo || '').toLowerCase().trim()}`;
    const reg = intentosFallidos.get(key);
    if (!reg) return null;

    if (reg.bloqueadoHasta && Date.now() < reg.bloqueadoHasta) {
        const segRestantes = Math.ceil((reg.bloqueadoHasta - Date.now()) / 1000);
        const minRestantes = Math.ceil(segRestantes / 60);
        return { bloqueado: true, segRestantes, minRestantes };
    }

    if (reg.bloqueadoHasta && Date.now() >= reg.bloqueadoHasta) {
        // Bloqueo vencido, reiniciar contador
        intentosFallidos.delete(key);
    }
    return null;
}

function registrarIntentoFallido(ip, correo) {
    const key = `${ip}_${(correo || '').toLowerCase().trim()}`;
    const reg = intentosFallidos.get(key) || { intentos: 0, bloqueadoHasta: null };
    reg.intentos += 1;

    if (reg.intentos >= 5) {
        reg.bloqueadoHasta = Date.now() + 5 * 60 * 1000; // 5 minutos de bloqueo
    }
    intentosFallidos.set(key, reg);
    return reg;
}

function limpiarIntentosFallidos(ip, correo) {
    const key = `${ip}_${(correo || '').toLowerCase().trim()}`;
    intentosFallidos.delete(key);
}

// POST /api/auth/login (Con 2FA Inteligente por IP Confiable y Protección Anti-Fuerza Bruta)
router.post('/login', async (req, res) => {
    const { correo, clave } = req.body;
    if (!correo || !clave) {
        return res.status(400).json({ error: 'Ingresa tu correo y contraseña.' });
    }

    const ipActual = obtenerIpCliente(req);
    const dispositivo = obtenerDispositivo(req);
    const correoBuscado = (correo || '').trim();

    // 1. Verificación de Bloqueo por Fuerza Bruta (OWASP)
    const estadoBloqueo = verificarBloqueoFuerzaBruta(ipActual, correoBuscado);
    if (estadoBloqueo && estadoBloqueo.bloqueado) {
        await registrarBitacora({
            req,
            usuarioNombre: correoBuscado,
            modulo: 'AUTENTICACIÓN',
            accion: 'INTENTO_DURANTE_BLOQUEO',
            detalles: `Intento de acceso rechazado por bloqueo temporal anti-fuerza bruta (${estadoBloqueo.minRestantes} min restantes)`
        });
        return res.status(429).json({
            error: `Demasiados intentos fallidos consecutivos. Por seguridad de la empresa, el acceso se ha bloqueado temporalmente por ${estadoBloqueo.minRestantes} minuto(s).`
        });
    }

    try {
        const [rows] = await pool.query(
            `SELECT u.*, p.dni, p.nombres, p.apellidos, p.telefono 
             FROM usuarios u
             LEFT JOIN personas p ON p.id = u.persona_id
             WHERE (u.correo = ? OR (u.correo = 'dtallesimportsac@gmail.com' AND ? = 'admin@dtallesimport.com') OR (u.correo = 'admin@dtallesimport.com' AND ? = 'dtallesimportsac@gmail.com')) 
               AND u.estado = 1 LIMIT 1`,
            [correoBuscado, correoBuscado, correoBuscado]
        );
        const usuario = rows[0];

        if (!usuario || !bcrypt.compareSync(clave, usuario.clave)) {
            const estado = registrarIntentoFallido(ipActual, correoBuscado);
            const restantes = 5 - estado.intentos;

            await registrarBitacora({
                req,
                usuarioId: usuario ? usuario.id : null,
                personaId: usuario ? usuario.persona_id : null,
                usuarioNombre: usuario ? usuario.nombre_completo : correoBuscado,
                modulo: 'AUTENTICACIÓN',
                accion: estado.intentos >= 5 ? 'BLOQUEO_SEGURIDAD_FUERZA_BRUTA' : 'LOGIN_FALLIDO_CREDENCIALES',
                detalles: estado.intentos >= 5 
                    ? `Bloqueo temporal de 5 min activado tras 5 intentos fallidos desde ${ipActual}`
                    : `Credenciales incorrectas (Intento ${estado.intentos}/5) desde IP ${ipActual}`
            });

            if (estado.intentos >= 5) {
                return res.status(429).json({
                    error: 'Has superado el límite de 5 intentos fallidos. Tu acceso se ha bloqueado temporalmente por 5 minutos por seguridad.'
                });
            }

            return res.status(401).json({
                error: `Correo o contraseña incorrectos. Te quedan ${restantes} intento(s) antes del bloqueo temporal.`
            });
        }

        // Login exitoso: limpiar historial de intentos fallidos
        limpiarIntentosFallidos(ipActual, correoBuscado);

        // =========================================================================
        // COMPROBACIÓN DE IP / DISPOSITIVO CONFIABLE O ENTORNO LOCAL
        // =========================================================================
        const tokenDispositivo = obtenerCookie(req, 'dt_device_token');
        let ipConfiable = [];

        if (tokenDispositivo) {
            [ipConfiable] = await pool.query(
                `SELECT id FROM usuarios_ips_confiables 
                 WHERE usuario_id = ? AND ip_origen = ? AND dispositivo_token = ? AND expira_en > NOW() 
                 LIMIT 1`,
                [usuario.id, ipActual, tokenDispositivo]
            );
        }

        const esLocal = false; // Forzado a false para probar 2FA

        if (esLocal || ipConfiable.length > 0) {
            // ACCESO DIRECTO INMEDIATO (Localhost o Dispositivo de Confianza)
            req.session.usuarioId = usuario.id;
            req.session.personaId = usuario.persona_id;
            req.session.usuarioNombre = usuario.nombre_completo;
            req.session.usuarioRol = usuario.rol;
            req.session.usuarioDni = usuario.dni;

            await pool.query(
                'UPDATE usuarios SET ultimo_login_ip = ?, ultimo_login_fecha = NOW() WHERE id = ?',
                [ipActual, usuario.id]
            );

            await registrarBitacora({
                req,
                usuarioId: usuario.id,
                personaId: usuario.persona_id,
                usuarioNombre: usuario.nombre_completo,
                modulo: 'AUTENTICACIÓN',
                accion: 'LOGIN_DIRECTO_ACCESO',
                detalles: `Acceso concedido exitosamente (${ipActual}) · ${dispositivo}`
            });

            return res.json({
                ok: true,
                directo: true,
                mensaje: '¡Acceso concedido correctamente!',
                usuario: {
                    id: usuario.id,
                    persona_id: usuario.persona_id,
                    dni: usuario.dni,
                    nombre: usuario.nombre_completo,
                    rol: usuario.rol,
            permisos_json: usuario.permisos_json,
                    ip: ipActual
                }
            });
        }

        // NUEVA IP EXTERNA / REMOTA: Generar y solicitar código 2FA
        const codigo = Math.floor(100000 + Math.random() * 900000).toString();
        const expira = new Date(Date.now() + 5 * 60 * 1000); // 5 minutos

        await pool.query(
            'UPDATE usuarios SET codigo_2fa = ?, codigo_2fa_expira = ? WHERE id = ?',
            [codigo, expira, usuario.id]
        );

        const fechaHora = new Date().toLocaleString('es-PE', {
            dateStyle: 'medium',
            timeStyle: 'short',
            timeZone: 'America/Lima'
        });

        // ENVÍO DE CORREO DE VERIFICACIÓN CON DISEÑO PROFESIONAL
        const htmlCorreo2fa = generarHtmlPlantilla2fa({
            codigo,
            nombreUsuario: usuario.nombres || usuario.nombre_completo,
            esReenvio: false,
            fechaHora,
            ipActual,
            dispositivo
        });

        try {
            await Promise.race([
                enviarCorreo(
                    usuario.correo,
                    `${codigo} es tu código de verificación - D'Talles Import`,
                    htmlCorreo2fa,
                    `D'Talles Import S.A.C. - Tu código de verificación 2FA es: ${codigo}. Válido por 5 minutos.`
                ),
                new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout de correo 2FA')), 10000))
            ]);
            console.log(`✅ Correo 2FA entregado a ${usuario.correo}`);
        } catch (mailErr) {
            console.error('⚠️ Aviso en envío de correo 2FA:', mailErr.message);
        }

        await registrarBitacora({
            req,
            usuarioId: usuario.id,
            personaId: usuario.persona_id,
            usuarioNombre: usuario.nombre_completo,
            modulo: 'AUTENTICACIÓN',
            accion: '2FA_SOLICITADO_NUEVA_IP',
            detalles: `IP no registrada (${ipActual}) · Código 2FA enviado a ${usuario.correo} (${dispositivo})`
        });

        res.json({
            ok: true,
            requiere2fa: true,
            usuarioId: usuario.id,
            ip: ipActual
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error del servidor al procesar el inicio de sesión.' });
    }
});

// POST /api/auth/verificar-2fa
router.post('/verificar-2fa', async (req, res) => {
    const { usuarioId, codigo, recordarDispositivo = true } = req.body;
    if (!usuarioId || !codigo) {
        return res.status(400).json({ error: 'Falta ingresar el código de verificación.' });
    }

    try {
        const [rows] = await pool.query(
            `SELECT u.*, p.dni, p.nombres, p.apellidos 
             FROM usuarios u
             LEFT JOIN personas p ON p.id = u.persona_id
             WHERE u.id = ?`,
            [usuarioId]
        );
        const usuario = rows[0];

        const ipActual = obtenerIpCliente(req);
        const dispositivo = obtenerDispositivo(req);

        if (!usuario || usuario.codigo_2fa !== codigo) {
            await registrarBitacora({
                req,
                usuarioId: usuario ? usuario.id : usuarioId,
                personaId: usuario ? usuario.persona_id : null,
                usuarioNombre: usuario ? usuario.nombre_completo : 'Usuario',
                modulo: 'AUTENTICACIÓN',
                accion: '2FA_CODIGO_INCORRECTO',
                detalles: `Intento de validación fallido con código erróneo desde IP ${ipActual}`
            });
            return res.status(401).json({ error: 'El código de verificación es incorrecto.' });
        }

        if (new Date() > new Date(usuario.codigo_2fa_expira)) {
            await registrarBitacora({
                req,
                usuarioId: usuario.id,
                personaId: usuario.persona_id,
                usuarioNombre: usuario.nombre_completo,
                modulo: 'AUTENTICACIÓN',
                accion: '2FA_CODIGO_EXPIRADO',
                detalles: `El código 2FA ingresado ya había expirado desde IP ${ipActual}`
            });
            return res.status(401).json({ error: 'El código ha expirado. Por favor inicia sesión nuevamente.' });
        }

        // Limpiar código 2FA y registrar último login
        await pool.query(
            'UPDATE usuarios SET codigo_2fa = NULL, codigo_2fa_expira = NULL, ultimo_login_ip = ?, ultimo_login_fecha = NOW() WHERE id = ?',
            [ipActual, usuario.id]
        );

        // Generar token único para este dispositivo y navegador
        const nuevoTokenDispositivo = require('crypto').randomBytes(24).toString('hex');

        // Guardar IP / Dispositivo como Confiable por 30 días
        if (recordarDispositivo) {
            await pool.query(
                `INSERT INTO usuarios_ips_confiables (usuario_id, ip_origen, dispositivo_token, dispositivo, expira_en) 
                 VALUES (?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL 30 DAY))`,
                [usuario.id, ipActual, nuevoTokenDispositivo, dispositivo]
            );
            res.setHeader('Set-Cookie', `dt_device_token=${nuevoTokenDispositivo}; Max-Age=${30 * 24 * 60 * 60}; Path=/; SameSite=Lax; HttpOnly`);
        }

        req.session.usuarioId = usuario.id;
        req.session.personaId = usuario.persona_id;
        req.session.usuarioNombre = usuario.nombre_completo;
        req.session.usuarioRol = usuario.rol;
        req.session.usuarioDni = usuario.dni;

        await registrarBitacora({
            req,
            usuarioId: usuario.id,
            personaId: usuario.persona_id,
            usuarioNombre: usuario.nombre_completo,
            modulo: 'AUTENTICACIÓN',
            accion: '2FA_VALIDADO_IP_REGISTRADA',
            detalles: `Validación 2FA exitosa. IP (${ipActual}) registrada como confiable por 30 días · ${dispositivo}`
        });

        res.json({
            ok: true,
            id: usuario.id,
            persona_id: usuario.persona_id,
            dni: usuario.dni,
            nombre: usuario.nombre_completo,
            rol: usuario.rol,
            ip: ipActual
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error del servidor al verificar el código.' });
    }
});

// POST /api/auth/reenviar-2fa (Reenvío seguro con nuevo código OTP)
router.post('/reenviar-2fa', async (req, res) => {
    const { usuarioId } = req.body;
    if (!usuarioId) {
        return res.status(400).json({ error: 'Identificador de usuario no proporcionado.' });
    }

    try {
        const [rows] = await pool.query(
            `SELECT u.*, p.dni, p.nombres, p.apellidos 
             FROM usuarios u 
             LEFT JOIN personas p ON p.id = u.persona_id 
             WHERE u.id = ? AND u.estado = 1`,
            [usuarioId]
        );
        const usuario = rows[0];
        if (!usuario) {
            return res.status(404).json({ error: 'Usuario no encontrado.' });
        }

        const ipActual = obtenerIpCliente(req);
        const nuevoCodigo = Math.floor(100000 + Math.random() * 900000).toString();
        const expira = new Date(Date.now() + 5 * 60 * 1000); // 5 minutos

        await pool.query(
            'UPDATE usuarios SET codigo_2fa = ?, codigo_2fa_expira = ? WHERE id = ?',
            [nuevoCodigo, expira, usuario.id]
        );

        const dispositivo = obtenerDispositivo(req);
        const fechaHora = new Date().toLocaleString('es-PE', {
            dateStyle: 'medium',
            timeStyle: 'short',
            timeZone: 'America/Lima'
        });

        const htmlCorreo2fa = generarHtmlPlantilla2fa({
            codigo: nuevoCodigo,
            nombreUsuario: usuario.nombres || usuario.nombre_completo,
            esReenvio: true,
            fechaHora,
            ipActual,
            dispositivo
        });

        try {
            await Promise.race([
                enviarCorreo(
                    usuario.correo,
                    `${nuevoCodigo} es tu código de verificación (Reenvío) - D'Talles Import`,
                    htmlCorreo2fa,
                    `D'Talles Import S.A.C. - Tu código de verificación 2FA es: ${nuevoCodigo}. Válido por 5 minutos.`
                ),
                new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout de correo 2FA')), 10000))
            ]);
            console.log(`✅ Correo 2FA (Reenvío) entregado a ${usuario.correo}`);
        } catch (mailErr) {
            console.error('⚠️ Aviso en reenvío de correo 2FA:', mailErr.message);
        }

        await registrarBitacora({
            req,
            usuarioId: usuario.id,
            personaId: usuario.persona_id,
            usuarioNombre: usuario.nombre_completo,
            modulo: 'AUTENTICACIÓN',
            accion: '2FA_CODIGO_REENVIADO',
            detalles: `Nuevo código 2FA solicitado y enviado a ${usuario.correo} desde ${ipActual}`
        });

        res.json({ ok: true, mensaje: 'Nuevo código de verificación enviado a tu correo.' });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error al reenviar el código de seguridad.' });
    }
});

// GET /api/auth/me (Validación de sesión activa y carga de perfil)
router.get('/me', async (req, res) => {
    if (!req.session || !req.session.usuarioId) {
        return res.status(401).json({ error: 'No autenticado.' });
    }

    try {
        const [rows] = await pool.query(
            `SELECT u.id, u.persona_id, u.nombre_completo, u.correo, u.rol, u.estado, u.permisos_json, p.dni, p.nombres, p.apellidos, p.telefono 
             FROM usuarios u 
             LEFT JOIN personas p ON p.id = u.persona_id 
             WHERE u.id = ? AND u.estado = 1`,
            [req.session.usuarioId]
        );

        if (rows.length === 0) {
            req.session.destroy();
            return res.status(401).json({ error: 'Usuario no encontrado o inactivo.' });
        }

        const usuario = rows[0];
        res.json({
            id: usuario.id,
            persona_id: usuario.persona_id,
            dni: usuario.dni || req.session.usuarioDni || '',
            nombre: usuario.nombre_completo || `${usuario.nombres || ''} ${usuario.apellidos || ''}`.trim() || req.session.usuarioNombre,
            correo: usuario.correo,
            rol: usuario.rol || req.session.usuarioRol,
            permisos_json: usuario.permisos_json,
            telefono: usuario.telefono || ''
        });
    } catch (err) {
        console.error('Error al obtener usuario /me:', err);
        res.status(500).json({ error: 'Error del servidor al obtener la sesión.' });
    }
});

// POST /api/auth/logout
router.post('/logout', async (req, res) => {
    const uId = req.session?.usuarioId;
    const pId = req.session?.personaId;
    const uNombre = req.session?.usuarioNombre || 'Usuario';

    await registrarBitacora({
        req,
        usuarioId: uId,
        personaId: pId,
        usuarioNombre: uNombre,
        modulo: 'AUTENTICACIÓN',
        accion: 'CIERRE_SESION',
        detalles: 'Cierre de sesión manual finalizado.'
    });

    req.session.destroy(() => {
        res.json({ ok: true });
    });
});

// =========================================================================
// REGISTRO DE NUEVA CUENTA CON VERIFICACIÓN DE CÓDIGO POR CORREO (OTP)
// =========================================================================
const registrosPendientes = new Map();

// POST /api/auth/registro-solicitar
router.post('/registro-solicitar', async (req, res) => {
    const { dni, nombres, apellidos, correo, clave } = req.body;

    if (!correo || !clave || !nombres || !dni) {
        return res.status(400).json({ error: 'Todos los campos marcados con (*) son obligatorios.' });
    }

    const correoLimpio = correo.trim().toLowerCase();
    const dniLimpio = dni.trim();
    const nombreCompleto = `${nombres.trim()} ${apellidos ? apellidos.trim() : ''}`.trim();

    if (dniLimpio.length < 8) {
        return res.status(400).json({ error: 'El DNI debe tener al menos 8 dígitos.' });
    }

    if (clave.length < 6) {
        return res.status(400).json({ error: 'La contraseña debe tener mínimo 6 caracteres.' });
    }

    try {
        // 1. Verificar si el correo ya existe
        const [existeCorreo] = await pool.query('SELECT id FROM usuarios WHERE LOWER(correo) = ?', [correoLimpio]);
        if (existeCorreo.length > 0) {
            return res.status(400).json({ error: 'Ya existe una cuenta registrada con este correo electrónico.' });
        }

        // 2. Generar código OTP de 6 dígitos
        const codigoOtp = String(Math.floor(100000 + Math.random() * 900000));
        const expira = Date.now() + 10 * 60 * 1000; // 10 minutos
        const ipActual = obtenerIpCliente(req);
        const dispositivo = obtenerDispositivo(req);

        registrosPendientes.set(correoLimpio, {
            codigo: codigoOtp,
            expira,
            dni: dniLimpio,
            nombres: nombres.trim(),
            apellidos: (apellidos || '').trim(),
            nombreCompleto,
            correo: correoLimpio,
            claveHash: bcrypt.hashSync(clave, 10),
            rol: 'vendedor'
        });

        // 3. Enviar correo electrónico con el código de activación
        const fechaHora = new Date().toLocaleString('es-PE', { timeZone: 'America/Lima' });
        const htmlCorreo = generarHtmlPlantilla2fa({
            codigo: codigoOtp,
            nombreUsuario: nombreCompleto,
            esReenvio: false,
            fechaHora,
            ipActual,
            dispositivo
        });

        await enviarCorreo(
            correoLimpio,
            `${codigoOtp} es tu código de activación de cuenta - D'Talles Import`,
            htmlCorreo,
            `D'Talles Import S.A.C. - Tu código de activación de cuenta es: ${codigoOtp}. Válido por 10 minutos.`
        );

        await registrarBitacora({
            req,
            usuarioNombre: nombreCompleto,
            modulo: 'AUTENTICACIÓN',
            accion: 'REGISTRO_SOLICITADO_CODIGO_ENVIADO',
            detalles: `Solicitud de registro enviada con código de verificación para ${correoLimpio} (DNI: ${dniLimpio})`
        });

        res.json({
            ok: true,
            mensaje: `Hemos enviado un código de verificación de 6 dígitos a ${correoLimpio}.`,
            correo: correoLimpio
        });

    } catch (err) {
        console.error('Error en registro-solicitar:', err);
        res.status(500).json({ error: 'Error al procesar la solicitud de registro.' });
    }
});

// POST /api/auth/registro-verificar
router.post('/registro-verificar', async (req, res) => {
    const { correo, codigo } = req.body;

    if (!correo || !codigo) {
        return res.status(400).json({ error: 'Ingresa el código de verificación.' });
    }

    const correoLimpio = correo.trim().toLowerCase();
    const codigoLimpio = String(codigo).trim();
    const reg = registrosPendientes.get(correoLimpio);

    if (!reg) {
        return res.status(400).json({ error: 'No hay una solicitud de registro pendiente para este correo o ha expirado. Inicia el registro nuevamente.' });
    }

    if (Date.now() > reg.expira) {
        registrosPendientes.delete(correoLimpio);
        return res.status(400).json({ error: 'El código de activación ha expirado. Solicita un nuevo código.' });
    }

    if (reg.codigo !== codigoLimpio) {
        return res.status(400).json({ error: 'El código de activación ingresado es incorrecto.' });
    }

    try {
        // 1. Insertar o buscar persona por DNI
        let personaId = null;
        const [personaExistente] = await pool.query('SELECT id FROM personas WHERE dni = ?', [reg.dni]);
        if (personaExistente.length > 0) {
            personaId = personaExistente[0].id;
        } else {
            const [nuevaPersona] = await pool.query(
                `INSERT INTO personas (dni, nombres, apellidos, correo) VALUES (?, ?, ?, ?)`,
                [reg.dni, reg.nombres, reg.apellidos, reg.correo]
            );
            personaId = nuevaPersona.insertId;
        }

        // 2. Insertar usuario en base de datos
        const ipActual = obtenerIpCliente(req);
        const [nuevoUsuario] = await pool.query(
            `INSERT INTO usuarios (persona_id, nombre_completo, correo, clave, rol, estado, ultimo_login_ip, ultimo_login_fecha)
             VALUES (?, ?, ?, ?, ?, 1, ?, NOW())`,
            [personaId, reg.nombreCompleto, reg.correo, reg.claveHash, reg.rol, ipActual]
        );

        const usuarioId = nuevoUsuario.insertId;

        // 3. Registrar en bitácora de auditoría
        await registrarBitacora({
            req,
            usuarioId,
            personaId,
            usuarioNombre: reg.nombreCompleto,
            modulo: 'AUTENTICACIÓN',
            accion: 'REGISTRO_CUENTA_ACTIVADA',
            detalles: `Nueva cuenta creada y verificada exitosamente vía código de correo (${reg.correo})`
        });

        // 4. Iniciar sesión automáticamente
        req.session.usuarioId = usuarioId;
        req.session.personaId = personaId;
        req.session.usuarioNombre = reg.nombreCompleto;
        req.session.usuarioRol = reg.rol;
        req.session.usuarioDni = reg.dni;

        // Limpiar registro pendiente
        registrosPendientes.delete(correoLimpio);

        res.json({
            ok: true,
            mensaje: '¡Tu cuenta ha sido creada y verificada exitosamente!',
            usuario: {
                id: usuarioId,
                persona_id: personaId,
                dni: reg.dni,
                nombre: reg.nombreCompleto,
                rol: reg.rol,
                correo: reg.correo
            }
        });

    } catch (err) {
        console.error('Error al verificar registro:', err);
        res.status(500).json({ error: 'Error al activar tu cuenta en la base de datos.' });
    }
});

// POST /api/auth/registro-reenviar
router.post('/registro-reenviar', async (req, res) => {
    const { correo } = req.body;
    if (!correo) return res.status(400).json({ error: 'Correo obligatorio.' });

    const correoLimpio = correo.trim().toLowerCase();
    const reg = registrosPendientes.get(correoLimpio);

    if (!reg) {
        return res.status(400).json({ error: 'No hay registro pendiente para este correo. Regístrate nuevamente.' });
    }

    const nuevoCodigo = String(Math.floor(100000 + Math.random() * 900000));
    reg.codigo = nuevoCodigo;
    reg.expira = Date.now() + 10 * 60 * 1000;
    registrosPendientes.set(correoLimpio, reg);

    const ipActual = obtenerIpCliente(req);
    const dispositivo = obtenerDispositivo(req);
    const fechaHora = new Date().toLocaleString('es-PE', { timeZone: 'America/Lima' });

    const html = generarHtmlPlantilla2fa({
        codigo: nuevoCodigo,
        nombreUsuario: reg.nombreCompleto,
        esReenvio: true,
        fechaHora,
        ipActual,
        dispositivo
    });

    await enviarCorreo(
        correoLimpio,
        `${nuevoCodigo} es tu nuevo código de activación - D'Talles Import`,
        html,
        `D'Talles Import S.A.C. - Tu nuevo código de activación es: ${nuevoCodigo}`
    );

    res.json({ ok: true, mensaje: 'Nuevo código enviado a tu correo.' });
});

module.exports = router;
