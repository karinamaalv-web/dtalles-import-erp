// Ejecuta esto UNA VEZ desde la terminal: npm run seed
const bcrypt = require('bcryptjs');
const pool = require('../config/db');

async function main() {
    const correo = 'admin@dtallesimport.com';
    const clave = 'Dtalles2026*';
    const nombre = "Administrador D'Talles";

    const [rows] = await pool.query('SELECT id FROM usuarios WHERE correo = ?', [correo]);

    if (rows.length > 0) {
        console.log('El usuario administrador ya existe. No se creó de nuevo.');
    } else {
        const hash = bcrypt.hashSync(clave, 10);
        await pool.query(
            "INSERT INTO usuarios (nombre_completo, correo, clave, rol) VALUES (?, ?, ?, 'administrador')",
            [nombre, correo, hash]
        );
        console.log('✅ Usuario administrador creado correctamente.');
        console.log(`Correo: ${correo}`);
        console.log(`Clave: ${clave}`);
    }
    process.exit(0);
}

main().catch(err => {
    console.error('Error creando el usuario:', err.message);
    process.exit(1);
});
