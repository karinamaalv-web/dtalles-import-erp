require('dotenv').config();
const nodemailer = require('nodemailer');
const path = require('path');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
});

async function enviarCorreo(destinatario, asunto, html, textoPlano = '') {
    return await transporter.sendMail({
        from: `"D'Talles Import S.A.C." <${process.env.SMTP_USER}>`,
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
