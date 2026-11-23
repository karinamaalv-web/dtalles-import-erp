/**
 * ============================================================================
 * D'TALLES IMPORT S.A.C. — SCHEDULER DE MONITOREO Y ALERTAS AUTOMÁTICAS
 * Evalúa stock mínimo y retrasos de despachos en segundo plano
 * ============================================================================
 */

const pool = require('../config/db');
const emailService = require('./email.service');

class NotificacionesScheduler {
    constructor() {
        this.intervalId = null;
        this.ultimaEjecucionStock = null;
        this.ultimaEjecucionDespachos = null;
    }

    iniciar() {
        // Ejecutar cada 30 minutos (1800000 ms)
        const INTERVALO_MS = 30 * 60 * 1000;
        
        console.log("⏰ Scheduler de Alertas Automáticas (D'Talles Import) iniciado.");
        
        // Ejecutar primera verificación a los 10 segundos del arranque
        setTimeout(() => {
            this.verificarAlertas();
        }, 10000);

        this.intervalId = setInterval(() => {
            this.verificarAlertas();
        }, INTERVALO_MS);
    }

    detener() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
    }

    async verificarAlertas() {
        const config = emailService.obtenerConfiguracion();
        if (!config.notificaciones_automaticas_activadas) {
            return;
        }

        await this.verificarStockMinimo();
        await this.verificarRetrasosDespacho();
    }

    async verificarStockMinimo() {
        try {
            let productosCriticos = [];
            
            try {
                const [rows] = await pool.query(`
                    SELECT id, codigo, descripcion AS nombre, categoria, stock_total, stock_minimo 
                    FROM productos 
                    WHERE stock_total <= stock_minimo
                    ORDER BY stock_total ASC
                `);
                if (rows && rows.length > 0) productosCriticos = rows;
            } catch (dbErr) {
                // Fallback mock si la BD local no responde
            }

            if (productosCriticos.length > 0) {
                // Prevenir duplicados en un lapso menor a 12 horas
                const ahora = Date.now();
                if (!this.ultimaEjecucionStock || (ahora - this.ultimaEjecucionStock) > 12 * 60 * 60 * 1000) {
                    console.log(`⚠️ SCHEDULER: Detectados ${productosCriticos.length} productos en stock mínimo. Enviando alerta por correo...`);
                    await emailService.enviarAlertaStockMinimo(productosCriticos);
                    this.ultimaEjecucionStock = ahora;
                }
            }
        } catch (err) {
            console.warn('Scheduler Stock:', err.message);
        }
    }

    async verificarRetrasosDespacho() {
        try {
            let enviosDemorados = [];

            try {
                const [rows] = await pool.query(`
                    SELECT id, codigo_rastreo_shalom, destinatario_nombre, ciudad_destino, 
                           agencia_destino_nombre, cantidad_bultos, fecha_emision,
                           TIMESTAMPDIFF(HOUR, fecha_emision, NOW()) AS horas_transcurridas
                    FROM envios_shalom 
                    WHERE estado_envio = 'EN_TRANSITO_NACIONAL' 
                      AND TIMESTAMPDIFF(HOUR, fecha_emision, NOW()) >= 24
                `);
                if (rows && rows.length > 0) enviosDemorados = rows;
            } catch (dbErr) {
                // Fallback
            }

            if (enviosDemorados.length > 0) {
                const ahora = Date.now();
                if (!this.ultimaEjecucionDespachos || (ahora - this.ultimaEjecucionDespachos) > 12 * 60 * 60 * 1000) {
                    console.log(`🚚 SCHEDULER: Detectadas ${enviosDemorados.length} encomiendas con retraso. Enviando alerta por correo...`);
                    await emailService.enviarAlertaRetrasosDespacho(enviosDemorados);
                    this.ultimaEjecucionDespachos = ahora;
                }
            }
        } catch (err) {
            console.warn('Scheduler Despachos:', err.message);
        }
    }
}

module.exports = new NotificacionesScheduler();
