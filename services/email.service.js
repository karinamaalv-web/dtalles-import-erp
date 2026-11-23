/**
 * ============================================================================
 * D'TALLES IMPORT S.A.C. — SERVICIO DE NOTIFICACIONES POR CORREO ELECTRÓNICO
 * Alertas automáticas de Stock Mínimo y Retrasos en Despachos
 * ============================================================================
 */

const nodemailer = require('nodemailer');

class EmailService {
    constructor() {
        // Historial de operaciones de esta ejecución; no se crean envíos de demostración.
        this.historialEnvios = [];

        this.configuracionDestinatarios = {
            compras_almacen: [
                { nombre: 'Jefe de Compras & Abastecimiento', email: 'compras@dtallesimport.com.pe', activo: true },
                { nombre: 'Almacén Central Breña', email: 'almacen.central@dtallesimport.com.pe', activo: true }
            ],
            logistica_despachos: [
                { nombre: 'Coordinador de Envíos & Provincias', email: 'logistica@dtallesimport.com.pe', activo: true },
                { nombre: 'Supervisión Gerencial', email: 'gerencia@dtallesimport.com.pe', activo: true }
            ],
            notificaciones_automaticas_activadas: true,
            frecuencia_horas: 12
        };

        this.transporter = null;
        this.inicializarTransporter();
    }

    inicializarTransporter() {
        const host = process.env.SMTP_HOST || 'smtp.gmail.com';
        const port = parseInt(process.env.SMTP_PORT) || 587;
        const user = process.env.SMTP_USER || '';
        const pass = process.env.SMTP_PASS || '';

        if (user && pass) {
            this.transporter = nodemailer.createTransport({
                host,
                port,
                secure: port === 465,
                auth: { user, pass },
                tls: { rejectUnauthorized: false }
            });
            console.log(`📧 Servicio de correo configurado con SMTP: ${host}:${port} (${user})`);
        } else {
            console.log('📧 SMTP no configurado en .env. Activando modo Simulador con Bitácora Automática.');
        }
    }

    obtenerDestinatariosActivos(categoria) {
        const lista = this.configuracionDestinatarios[categoria] || [];
        return lista.filter(d => d.activo).map(d => d.email);
    }

    /**
     * Envía Alerta de Stock Mínimo por correo electrónico
     */
    generarHtmlStockMinimo(productos) {
        const filasHtml = productos.map((p, idx) => {
            const esAgotado = Number(p.stock_total || p.stock || 0) === 0;
            const badge = esAgotado 
                ? '<span style="background:#FEE2E2; color:#991B1B; font-weight:bold; padding:2px 8px; border-radius:4px; font-size:11px;">STOCK 0 (QUIEBRE)</span>'
                : '<span style="background:#FEF3C7; color:#92400E; font-weight:bold; padding:2px 8px; border-radius:4px; font-size:11px;">STOCK BAJO</span>';
            
            return `
                <tr style="border-bottom:1px solid #E2E8F0; background:${idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC'};">
                    <td style="padding:10px 12px; font-family:monospace; font-weight:bold; color:#F59E0B;">${p.codigo || 'SKU-000'}</td>
                    <td style="padding:10px 12px; font-weight:600; color:#0F172A;">${p.nombre || p.descripcion}</td>
                    <td style="padding:10px 12px; color:#475569;">${p.categoria || p.categoria_nombre || 'Bazar'}</td>
                    <td style="padding:10px 12px; font-family:monospace; font-weight:bold; color:${esAgotado ? '#DC2626' : '#D97706'}; text-align:center;">${p.stock_total || p.stock || 0}</td>
                    <td style="padding:10px 12px; font-family:monospace; color:#64748B; text-align:center;">${p.stock_minimo || 12}</td>
                    <td style="padding:10px 12px; font-family:monospace; font-weight:bold; color:#059669; text-align:center;">+${p.sugerido_reposicion || (Number(p.stock_minimo || 12) * 2)} und</td>
                    <td style="padding:10px 12px; text-align:center;">${badge}</td>
                </tr>
            `;
        }).join('');

        return `
            <!DOCTYPE html>
            <html>
            <head><meta charset="utf-8"></head>
            <body style="margin:0; padding:20px; font-family:'Segoe UI', Arial, sans-serif; background-color:#F1F5F9; color:#0F172A;">
                <div style="max-width:680px; margin:0 auto; background:#FFFFFF; border-radius:12px; overflow:hidden; box-shadow:0 4px 14px rgba(0,0,0,0.08); border:1px solid #E2E8F0;">
                    <div style="background:#0F172A; padding:20px 24px; border-bottom:4px solid #F59E0B; display:flex; justify-content:space-between; align-items:center;">
                        <div>
                            <span style="color:#F59E0B; font-size:11px; font-weight:800; letter-spacing:1px; text-transform:uppercase;">SISTEMA INTEGRADO DE GESTIÓN</span>
                            <h2 style="color:#FFFFFF; margin:4px 0 0 0; font-size:18px;">D'TALLES IMPORT S.A.C.</h2>
                            <span style="color:#94A3B8; font-size:11px;">RUC 20602278043 &middot; Central Lima</span>
                        </div>
                    </div>
                    <div style="padding:24px;">
                        <div style="background:#FEF2F2; border-left:4px solid #DC2626; padding:14px 16px; border-radius:6px; margin-bottom:20px;">
                            <h3 style="margin:0 0 6px 0; color:#991B1B; font-size:15px;">⚠️ Alerta de Reabastecimiento Preventivo</h3>
                            <p style="margin:0; font-size:13px; color:#7F1D1D; line-height:1.4;">
                                Se han detectado <strong>${productos.length} artículos</strong> que han alcanzado o traspasado el stock de seguridad mínimo en nuestros almacenes. Se solicita al área de compras emitir las órdenes de reposición correspondientes.
                            </p>
                        </div>
                        <table style="width:100%; border-collapse:collapse; font-size:12.5px; margin-bottom:20px;">
                            <thead>
                                <tr style="background:#0F172A; color:#FFFFFF; text-align:left;">
                                    <th style="padding:10px 12px;">Código</th>
                                    <th style="padding:10px 12px;">Artículo</th>
                                    <th style="padding:10px 12px;">Categoría</th>
                                    <th style="padding:10px 12px; text-align:center;">Stock Actual</th>
                                    <th style="padding:10px 12px; text-align:center;">Mínimo</th>
                                    <th style="padding:10px 12px; text-align:center;">Reposición</th>
                                    <th style="padding:10px 12px; text-align:center;">Estado</th>
                                </tr>
                            </thead>
                            <tbody>${filasHtml}</tbody>
                        </table>
                        <div style="text-align:center; padding:16px 0; border-top:1px solid #E2E8F0;">
                            <a href="http://localhost:3000/requerimientos.html" style="background:#F59E0B; color:#0F172A; text-decoration:none; font-weight:800; padding:12px 24px; border-radius:8px; font-size:13px; display:inline-block;">
                                🛒 Generar Orden de Requerimiento &rarr;
                            </a>
                        </div>
                    </div>
                    <div style="background:#F8FAFC; padding:14px 24px; text-align:center; font-size:11px; color:#64748B; border-top:1px solid #E2E8F0;">
                        Este es un mensaje automático generado por el Sistema de Inventarios de D'Talles Import S.A.C. &middot; Lima, Perú
                    </div>
                </div>
            </body>
            </html>
        `;
    }

    async enviarAlertaStockMinimo(productos, emailsPersonalizados = null) {
        const destinatarios = emailsPersonalizados || this.obtenerDestinatariosActivos('compras_almacen');
        if (destinatarios.length === 0) {
            destinatarios.push('compras@dtallesimport.com.pe', 'almacen@dtallesimport.com.pe');
        }

        const asunto = `⚠️ ALERTA: ${productos.length} producto(s) en Nivel Crítico / Stock Mínimo — D'Talles Import`;
        
        // Generar filas de la tabla HTML
        const filasHtml = productos.map((p, idx) => {
            const esAgotado = Number(p.stock_total || p.stock || 0) === 0;
            const badge = esAgotado 
                ? '<span style="background:#FEE2E2; color:#991B1B; font-weight:bold; padding:2px 8px; border-radius:4px; font-size:11px;">STOCK 0 (QUIEBRE)</span>'
                : '<span style="background:#FEF3C7; color:#92400E; font-weight:bold; padding:2px 8px; border-radius:4px; font-size:11px;">STOCK BAJO</span>';
            
            return `
                <tr style="border-bottom:1px solid #E2E8F0; background:${idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC'};">
                    <td style="padding:10px 12px; font-family:monospace; font-weight:bold; color:#2563EB;">${p.codigo || 'SKU-000'}</td>
                    <td style="padding:10px 12px; font-weight:600; color:#0F172A;">${p.nombre || p.descripcion}</td>
                    <td style="padding:10px 12px; color:#475569;">${p.categoria || 'Menaje'}</td>
                    <td style="padding:10px 12px; font-family:monospace; font-weight:bold; color:${esAgotado ? '#DC2626' : '#D97706'}; text-align:center;">${p.stock_total || p.stock || 0}</td>
                    <td style="padding:10px 12px; font-family:monospace; color:#64748B; text-align:center;">${p.stock_minimo || 12}</td>
                    <td style="padding:10px 12px; font-family:monospace; font-weight:bold; color:#059669; text-align:center;">+${p.sugerido_reposicion || (Number(p.stock_minimo || 12) * 2)} und</td>
                    <td style="padding:10px 12px; text-align:center;">${badge}</td>
                </tr>
            `;
        }).join('');

        const htmlTemplate = `
            <!DOCTYPE html>
            <html>
            <head><meta charset="utf-8"></head>
            <body style="margin:0; padding:20px; font-family:'Segoe UI', Arial, sans-serif; background-color:#F1F5F9; color:#0F172A;">
                <div style="max-width:680px; margin:0 auto; background:#FFFFFF; border-radius:12px; overflow:hidden; box-shadow:0 4px 14px rgba(0,0,0,0.08); border:1px solid #E2E8F0;">
                    
                    <!-- HEADER CORPORATIVO -->
                    <div style="background:#0F172A; padding:20px 24px; border-bottom:4px solid #F59E0B; display:flex; justify-content:space-between; align-items:center;">
                        <div>
                            <span style="color:#F59E0B; font-size:11px; font-weight:800; letter-spacing:1px; text-transform:uppercase;">SISTEMA INTEGRADO DE GESTIÓN</span>
                            <h2 style="color:#FFFFFF; margin:4px 0 0 0; font-size:18px;">D'TALLES IMPORT S.A.C.</h2>
                            <span style="color:#94A3B8; font-size:11px;">RUC 20602278043 &middot; Central Lima</span>
                        </div>
                    </div>

                    <!-- CUERPO DEL CORREO -->
                    <div style="padding:24px;">
                        <div style="background:#FEF2F2; border-left:4px solid #DC2626; padding:14px 16px; border-radius:6px; margin-bottom:20px;">
                            <h3 style="margin:0 0 6px 0; color:#991B1B; font-size:15px;">⚠️ Alerta de Reabastecimiento Preventivo</h3>
                            <p style="margin:0; font-size:13px; color:#7F1D1D; line-height:1.4;">
                                Se han detectado <strong>${productos.length} artículos</strong> que han alcanzado o traspasado el stock de seguridad mínimo en nuestros almacenes. Se solicita al área de compras emitir las órdenes de reposición correspondientes.
                            </p>
                        </div>

                        <!-- TABLA DE ARTÍCULOS -->
                        <table style="width:100%; border-collapse:collapse; font-size:12.5px; margin-bottom:20px;">
                            <thead>
                                <tr style="background:#0F172A; color:#FFFFFF; text-align:left;">
                                    <th style="padding:10px 12px;">Código</th>
                                    <th style="padding:10px 12px;">Artículo</th>
                                    <th style="padding:10px 12px;">Categoría</th>
                                    <th style="padding:10px 12px; text-align:center;">Stock Actual</th>
                                    <th style="padding:10px 12px; text-align:center;">Mínimo</th>
                                    <th style="padding:10px 12px; text-align:center;">Reposición</th>
                                    <th style="padding:10px 12px; text-align:center;">Estado</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${filasHtml}
                            </tbody>
                        </table>

                        <!-- ACCIÓN DIRECTA -->
                        <div style="text-align:center; padding:16px 0; border-top:1px solid #E2E8F0;">
                            <a href="http://localhost:3000/requerimientos.html" style="background:#F59E0B; color:#0F172A; text-decoration:none; font-weight:800; padding:12px 24px; border-radius:8px; font-size:13px; display:inline-block;">
                                🛒 Generar Orden de Requerimiento &rarr;
                            </a>
                        </div>
                    </div>

                    <!-- FOOTER -->
                    <div style="background:#F8FAFC; padding:14px 24px; text-align:center; font-size:11px; color:#64748B; border-top:1px solid #E2E8F0;">
                        Este es un mensaje automático generado por el Sistema de Inventarios de D'Talles Import S.A.C. &middot; Lima, Perú
                    </div>
                </div>
            </body>
            </html>
        `;

        const resultado = await this.ejecutarEnvio({
            to: destinatarios.join(', '),
            subject: asunto,
            html: htmlTemplate,
            tipo: 'STOCK_MINIMO',
            resumen: `${productos.length} artículos críticos alertados a: ${destinatarios.join(', ')}`
        });

        return resultado;
    }

    /**
     * Envía Alerta de Retrasos en Despachos & Agencias por correo
     */
    async enviarAlertaRetrasosDespacho(enviosDemorados, emailsPersonalizados = null) {
        const destinatarios = emailsPersonalizados || this.obtenerDestinatariosActivos('logistica_despachos');
        if (destinatarios.length === 0) {
            destinatarios.push('logistica@dtallesimport.com.pe', 'gerencia@dtallesimport.com.pe');
        }

        const asunto = `🚚 ALERTA LOGÍSTICA: ${enviosDemorados.length} despacho(s) interprovinciales con posible demora — D'Talles Import`;

        const filasHtml = enviosDemorados.map((e, idx) => `
            <tr style="border-bottom:1px solid #E2E8F0; background:${idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC'};">
                <td style="padding:10px 12px; font-family:monospace; font-weight:bold; color:#2563EB;">${e.codigo_rastreo_shalom}</td>
                <td style="padding:10px 12px; font-weight:600; color:#0F172A;">${e.destinatario_nombre}</td>
                <td style="padding:10px 12px; color:#475569;"><strong>${e.ciudad_destino}</strong><br><span style="font-size:10.5px; color:#64748B;">${e.agencia_destino_nombre || 'Shalom'}</span></td>
                <td style="padding:10px 12px; font-family:monospace; text-align:center;">${e.cantidad_bultos || 1} bultos</td>
                <td style="padding:10px 12px; font-family:monospace; font-weight:bold; color:#DC2626; text-align:center;">${e.horas_transcurridas || 28}h en ruta</td>
                <td style="padding:10px 12px; text-align:center;"><span style="background:#EFF6FF; color:#1D4ED8; font-weight:bold; padding:2px 6px; border-radius:4px; font-size:10.5px;">EN TRÁNSITO</span></td>
            </tr>
        `).join('');

        const htmlTemplate = `
            <!DOCTYPE html>
            <html>
            <head><meta charset="utf-8"></head>
            <body style="margin:0; padding:20px; font-family:'Segoe UI', Arial, sans-serif; background-color:#F1F5F9; color:#0F172A;">
                <div style="max-width:680px; margin:0 auto; background:#FFFFFF; border-radius:12px; overflow:hidden; box-shadow:0 4px 14px rgba(0,0,0,0.08); border:1px solid #E2E8F0;">
                    
                    <!-- HEADER -->
                    <div style="background:#0F172A; padding:20px 24px; border-bottom:4px solid #2563EB;">
                        <span style="color:#60A5FA; font-size:11px; font-weight:800; letter-spacing:1px; text-transform:uppercase;">MONITOREO DE DESPACHOS A PROVINCIAS</span>
                        <h2 style="color:#FFFFFF; margin:4px 0 0 0; font-size:18px;">D'TALLES IMPORT S.A.C. &middot; LOGÍSTICA</h2>
                    </div>

                    <!-- CUERPO -->
                    <div style="padding:24px;">
                        <div style="background:#EFF6FF; border-left:4px solid #2563EB; padding:14px 16px; border-radius:6px; margin-bottom:20px;">
                            <h3 style="margin:0 0 6px 0; color:#1E40AF; font-size:15px;">🚚 Encomiendas con Tiempo de Entrega Excedido</h3>
                            <p style="margin:0; font-size:13px; color:#1E3A8A; line-height:1.4;">
                                Se han identificado <strong>${enviosDemorados.length} encomienda(s)</strong> enviadas por agencia de transporte (Shalom / Marvisur) cuyo tiempo estimado de arribo ha sido superado. Se recomienda coordinar seguimiento con la agencia.
                            </p>
                        </div>

                        <!-- TABLA DE DESPACHOS -->
                        <table style="width:100%; border-collapse:collapse; font-size:12px; margin-bottom:20px;">
                            <thead>
                                <tr style="background:#0F172A; color:#FFFFFF; text-align:left;">
                                    <th style="padding:10px 12px;">Código Tracking</th>
                                    <th style="padding:10px 12px;">Consignatario</th>
                                    <th style="padding:10px 12px;">Destino</th>
                                    <th style="padding:10px 12px; text-align:center;">Bultos</th>
                                    <th style="padding:10px 12px; text-align:center;">Tiempo Transcurrido</th>
                                    <th style="padding:10px 12px; text-align:center;">Estado</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${filasHtml}
                            </tbody>
                        </table>

                        <div style="text-align:center; padding:16px 0; border-top:1px solid #E2E8F0;">
                            <a href="http://localhost:3000/envios.html" style="background:#0F172A; color:#FFFFFF; text-decoration:none; font-weight:700; padding:12px 24px; border-radius:8px; font-size:13px; display:inline-block;">
                                🔍 Ver Módulo de Tracking en Vivo &rarr;
                            </a>
                        </div>
                    </div>

                    <div style="background:#F8FAFC; padding:14px 24px; text-align:center; font-size:11px; color:#64748B; border-top:1px solid #E2E8F0;">
                        D'Talles Import S.A.C. &middot; Mesa Redonda &middot; Almacén Central Breña &middot; RUC 20602278043
                    </div>
                </div>
            </body>
            </html>
        `;

        const resultado = await this.ejecutarEnvio({
            to: destinatarios.join(', '),
            subject: asunto,
            html: htmlTemplate,
            tipo: 'RETRASO_DESPACHO',
            resumen: `${enviosDemorados.length} encomiendas demoradas alertadas a: ${destinatarios.join(', ')}`
        });

        return resultado;
    }

    /**
     * Envía correo de prueba
     */
    async enviarCorreoTest(emailDestino) {
        const asunto = "✅ Correo de Prueba Exitoso — Sistema D'Talles Import S.A.C.";
        const html = `
            <div style="font-family:Arial, sans-serif; padding:20px; background:#F8FAFC; color:#0F172A;">
                <div style="background:#FFFFFF; border-radius:10px; padding:24px; max-width:500px; margin:0 auto; border:1px solid #E2E8F0;">
                    <h2 style="color:#059669; margin-top:0;">✅ Conexión SMTP Exitosa</h2>
                    <p>El sistema de notificaciones por correo de <strong>D'Talles Import S.A.C.</strong> está correctamente configurado y listo para emitir alertas automáticas.</p>
                    <p style="font-size:12px; color:#64748B;">Fecha de prueba: ${new Date().toLocaleString('es-PE')}</p>
                </div>
            </div>
        `;

        return await this.ejecutarEnvio({
            to: emailDestino,
            subject: asunto,
            html,
            tipo: 'PRUEBA_SISTEMA',
            resumen: `Correo de prueba enviado a ${emailDestino}`
        });
    }

    /**
     * Ejecuta el envío real vía nodemailer o simula el envío registrándolo en la bitácora
     */
    async ejecutarEnvio({ to, subject, html, tipo, resumen }) {
        let enviadoReal = false;
        let mensajeDetalle = 'Alerta procesada y registrada en bitácora del sistema';

        if (this.transporter && process.env.SMTP_USER) {
            try {
                const info = await this.transporter.sendMail({
                    from: `"D'Talles Import S.A.C. - Alertas" <${process.env.SMTP_USER}>`,
                    to,
                    subject,
                    html
                });
                enviadoReal = true;
                mensajeDetalle = `Correo entregado exitosamente al servidor SMTP (ID: ${info.messageId})`;
            } catch (err) {
                console.warn('Fallo SMTP, registrando en bitácora interna:', err.message);
                mensajeDetalle = `Simulado/Fallback (Error SMTP: ${err.message})`;
            }
        }

        const logEntry = {
            id: this.historialEnvios.length + 1,
            tipo,
            asunto: subject,
            destinatarios: to.split(',').map(s => s.trim()),
            fecha: new Date().toISOString(),
            estado: enviadoReal ? 'ENVIADO_EXITOSO' : 'REGISTRADO_SIN_ENVIO',
            modo: enviadoReal ? 'SMTP_REAL' : 'SIMULADOR_BITACORA',
            resumen,
            detalle: mensajeDetalle
        };

        this.historialEnvios.unshift(logEntry);

        return {
            ok: true,
            mensaje: enviadoReal ? 'Correo entregado al servidor SMTP para su envío.' : 'Alerta registrada en la bitácora. El correo no se envió: SMTP no está disponible o el envío falló.',
            log: logEntry
        };
    }

    obtenerHistorial() {
        return this.historialEnvios;
    }

    obtenerConfiguracion() {
        return this.configuracionDestinatarios;
    }

    guardarConfiguracion(nuevaConfig) {
        if (nuevaConfig.compras_almacen) this.configuracionDestinatarios.compras_almacen = nuevaConfig.compras_almacen;
        if (nuevaConfig.logistica_despachos) this.configuracionDestinatarios.logistica_despachos = nuevaConfig.logistica_despachos;
        if (nuevaConfig.notificaciones_automaticas_activadas !== undefined) {
            this.configuracionDestinatarios.notificaciones_automaticas_activadas = nuevaConfig.notificaciones_automaticas_activadas;
        }
        return this.configuracionDestinatarios;
    }
}

module.exports = new EmailService();
