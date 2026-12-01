require('dotenv').config();
const nodemailer = require('nodemailer');
const path = require('path');

const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: {
        user: process.env.SMTP_USER || 'dtallesimportsac@gmail.com',
        pass: process.env.SMTP_PASS || 'gljcsalnrxkzcvda',
    },
    tls: {
        rejectUnauthorized: false
    },
    connectionTimeout: 6000,
    greetingTimeout: 6000,
    socketTimeout: 6000
});

const GMAIL_WEBHOOK_URL = process.env.GMAIL_WEBHOOK_URL || 'https://script.google.com/macros/s/AKfycbyx060ZT7SPqn8pO5qqSu1zG8oxI9_6A-YpgBaHIinaY--ce2CMYqtjtjOB-Xpbwkv6Xw/exec';

async function enviarCorreo(destinatario, asunto, html, textoPlano = '') {
    // 1. Vía HTTPS (Google Apps Script) - Funciona en Render Free Tier sin bloqueo SMTP
    if (GMAIL_WEBHOOK_URL) {
        try {
            const htmlWeb = (html || '').replace(/cid:logoDtalles/g, 'https://dtalles-import-erp.onrender.com/img/Logo_detalles_import.png');
            const res = await fetch(GMAIL_WEBHOOK_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    to: destinatario,
                    subject: asunto,
                    html: htmlWeb
                }),
                signal: AbortSignal.timeout(10000)
            });

            if (res.ok) {
                const data = await res.json().catch(() => ({ ok: true }));
                if (data && data.ok !== false) {
                    return { messageId: 'apps-script-https', ok: true };
                }
            }
            console.warn('⚠️ Webhook Gmail devolvió estado:', res.status);
        } catch (err) {
            console.warn('⚠️ Fallo webhook HTTPS, intentando SMTP local:', err.message);
        }
    }

    // 2. Respaldo SMTP tradicional (funciona en localhost)
    const remitente = process.env.SMTP_USER || 'dtallesimportsac@gmail.com';
    return await transporter.sendMail({
        from: `"D'Talles Import S.A.C." <${remitente}>`,
        to: destinatario,
        subject: asunto,
        text: textoPlano || 'Código de seguridad para acceso al Sistema de Inventario de D\'Talles Import S.A.C.',
        html: html,
        priority: 'high',
        headers: {
            'X-Priority': '1',
            'X-MSMail-Priority': 'High',
            'Importance': 'high'
        },
        attachments: [
            {
                filename: 'logo.png',
                path: path.join(__dirname, '..', 'public', 'img', 'Logo_detalles_import.png'),
                cid: 'logoDtalles',
            },
        ],
    });
}

module.exports = { enviarCorreo };
