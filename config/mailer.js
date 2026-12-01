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

async function enviarCorreo(destinatario, asunto, html, textoPlano = '') {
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
