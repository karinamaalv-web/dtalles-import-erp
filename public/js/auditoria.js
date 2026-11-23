/* Same audit endpoints and administrator permission; presentation and record inspection. */
let eventosData = [];
let timeoutSearch = null;
let auditoriaRequest = 0;
const auditQueryLimit = 150;

async function init() {
    const usuario = await protegerPagina();
    if (!usuario) return;
    if (usuario.rol !== 'administrador') {
        alert('Acceso restringido: Solo el Administrador puede consultar la Bitácora de Auditoría.');
        window.location.href = 'inventario.html';
        return;
    }
    renderLayout(usuario);
    document.getElementById('auditFilterForm').addEventListener('submit', event => {
        event.preventDefault();
        clearTimeout(timeoutSearch);
        cargarBitacora();
    });
    document.getElementById('modalDetalleAuditoria').addEventListener('click', event => {
        if (event.target.id === 'modalDetalleAuditoria') cerrarModalAuditoria();
    });
    actualizarAuditoria();
    setInterval(() => {
        cargarEstadisticas();
        cargarBitacora(true);
    }, 30000);
}

function auditEscape(value) {
    return String(value).replace(/[&<>"']/g, character => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[character]));
}

function auditMetric(value) {
    return value !== null && value !== undefined && value !== '' && Number.isFinite(Number(value))
        ? Number(value).toLocaleString('es-PE') : '—';
}

async function cargarEstadisticas() {
    const note = document.getElementById('auditSummaryNote');
    const fields = { kpiTotalEventos:'totalEventos', kpiEventosHoy:'eventosHoy', kpiLogins2fa:'logins2fa', kpiIpsUnicas:'ipsUnicas' };
    try {
        const res = await fetch('/api/auditoria/estadisticas');
        if (!res.ok) throw new Error('No se pudo obtener el resumen de auditoría.');
        const data = await res.json();
        let incompleto = false;
        Object.entries(fields).forEach(([id, key]) => {
            const value = auditMetric(data[key]);
            if (value === '—') incompleto = true;
            document.getElementById(id).textContent = value;
        });
        note.textContent = incompleto
            ? 'Algunos indicadores no están disponibles. El resumen corresponde al historial completo, sin los filtros de la tabla.'
            : 'Los indicadores corresponden al historial completo y no cambian con los filtros.';
    } catch (err) {
        Object.keys(fields).forEach(id => { document.getElementById(id).textContent = '—'; });
        note.textContent = 'No se pudo cargar el resumen de auditoría. Pulsa Actualizar para reintentar.';
        console.error(err);
    }
}

function actualizarAuditoria() {
    cargarEstadisticas();
    return cargarBitacora();
}

function limpiarFiltrosAuditoria() {
    clearTimeout(timeoutSearch);
    document.getElementById('filtroSearch').value = '';
    document.getElementById('filtroModulo').value = 'TODOS';
    document.getElementById('filtroFechaInicio').value = '';
    document.getElementById('filtroFechaFin').value = '';
    cargarBitacora();
}

async function cargarBitacora(silencioso = false) {
    const request = ++auditoriaRequest;
    const search = document.getElementById('filtroSearch').value;
    const modulo = document.getElementById('filtroModulo').value;
    const fechaInicio = document.getElementById('filtroFechaInicio').value;
    const fechaFin = document.getElementById('filtroFechaFin').value;
    const filterMessage = document.getElementById('auditFilterMessage');
    const invalidRange = Boolean(fechaInicio && fechaFin && fechaInicio > fechaFin);
    filterMessage.hidden = !invalidRange;
    filterMessage.textContent = invalidRange ? 'La fecha Desde debe ser anterior o igual a la fecha Hasta. Corrige el período para consultar los registros.' : '';
    document.getElementById('filtroFechaFin').setAttribute('aria-invalid', String(invalidRange));
    if (invalidRange) {
        document.getElementById('tablaBitacora').setAttribute('aria-busy', 'false');
        document.getElementById('exportarAuditoria').disabled = true;
        renderTablaBitacora(eventosData);
        document.getElementById('auditTableNote').textContent = eventosData.length
            ? 'El período no es válido. Se conservan los últimos registros recibidos hasta corregir las fechas.'
            : 'Corrige el período para consultar registros.';
        return;
    }

    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (modulo && modulo !== 'TODOS') params.append('modulo', modulo);
    if (fechaInicio) params.append('fecha_inicio', fechaInicio);
    if (fechaFin) params.append('fecha_fin', fechaFin);
    const tbody = document.getElementById('bitacoraTbody');
    const table = document.getElementById('tablaBitacora');
    table.setAttribute('aria-busy', 'true');
    document.getElementById('exportarAuditoria').disabled = true;
    if (!silencioso) {
        tbody.innerHTML = '<tr><td colspan="6" class="table-state">Cargando bitácora…</td></tr>';
        document.getElementById('auditResultCount').textContent = 'Cargando registros…';
    }
    try {
        const res = await fetch(`/api/auditoria?${params.toString()}`);
        if (!res.ok) throw new Error('Error al obtener registros');
        const data = await res.json();
        if (request !== auditoriaRequest) return;
        if (!Array.isArray(data)) throw new Error('La respuesta de auditoría no contiene una lista de registros.');
        eventosData = data;
        renderTablaBitacora(eventosData);
        document.getElementById('auditTableNote').textContent = data.length >= auditQueryLimit
            ? 'Se muestran los 150 eventos más recientes de esta consulta. Ajusta los filtros para consultar registros anteriores.'
            : 'La consulta muestra hasta 150 eventos. Usa los filtros para consultar otros períodos.';
        document.getElementById('exportarAuditoria').disabled = eventosData.length === 0;
    } catch (err) {
        if (request !== auditoriaRequest) return;
        if (!silencioso || !eventosData.length) {
            eventosData = [];
            tbody.innerHTML = '<tr><td colspan="6" class="table-state">No se pudieron cargar los registros de auditoría. Pulsa Actualizar para reintentar.</td></tr>';
            document.getElementById('auditResultCount').textContent = 'Consulta no disponible';
        }
        document.getElementById('auditTableNote').textContent = silencioso && eventosData.length
            ? 'No se pudo actualizar la consulta. Se conservan los últimos registros recibidos; pulsa Actualizar para reintentar.'
            : 'La consulta no está disponible en este momento.';
        document.getElementById('exportarAuditoria').disabled = eventosData.length === 0;
    } finally {
        if (request === auditoriaRequest) table.setAttribute('aria-busy', 'false');
    }
}

function renderTablaBitacora(lista) {
    const tbody = document.getElementById('bitacoraTbody');
    document.getElementById('auditResultCount').textContent = `${lista.length.toLocaleString('es-PE')} ${lista.length === 1 ? 'registro' : 'registros'}`;
    if (!lista.length) {
        tbody.innerHTML = '<tr><td colspan="6" class="table-state">No se encontraron eventos con los filtros seleccionados.</td></tr>';
        return;
    }
    tbody.innerHTML = lista.map(ev => {
        const usrNombre = safeText(ev.usuario_nombre, 'Usuario no registrado');
        const modNombre = safeText(ev.modulo, 'No registrado');
        const accNombre = safeText(ev.accion, 'Evento no registrado');
        const dni = ev.dni && ev.dni !== 'Sin DNI' ? `DNI: ${ev.dni}` : 'Sin documento asociado';
        const agent = safeText(ev.user_agent, 'Dispositivo no registrado');
        return `<tr>
            <td><span class="audit-primary audit-time">${auditEscape(safeDateTime(ev.fecha_hora))}</span><span class="audit-secondary">Registro #${auditEscape(ev.id)}</span></td>
            <td><span class="audit-primary">${auditEscape(usrNombre)}</span><span class="audit-secondary">${auditEscape(dni)}</span></td>
            <td><span class="audit-primary">${auditEscape(formatearAccion(accNombre))}</span><span class="audit-secondary">${auditEscape(modNombre)}</span></td>
            <td><span class="audit-description">${auditEscape(safeText(ev.detalles, 'Sin detalles adicionales'))}</span></td>
            <td><span class="audit-primary audit-ip">${auditEscape(safeText(ev.ip_origen, 'IP no registrada'))}</span><span class="audit-secondary audit-device">${auditEscape(agent)}</span></td>
            <td class="ui-actions-cell"><button type="button" class="btn btn-outline" data-audit-id="${auditEscape(ev.id)}" aria-label="Ver detalle del registro ${auditEscape(ev.id)}">${window.DTIcons.svg('eye')}Ver detalle</button></td>
        </tr>`;
    }).join('');
    tbody.querySelectorAll('[data-audit-id]').forEach(button => {
        button.addEventListener('click', () => verDetalleAuditoria(button.dataset.auditId));
    });
}

function verDetalleAuditoria(id) {
    const ev = eventosData.find(evento => String(evento.id) === String(id));
    if (!ev) return;
    document.getElementById('forenseId').textContent = ev.id;
    document.getElementById('forenseUsuario').textContent = safeText(ev.usuario_nombre, 'Usuario no registrado');
    document.getElementById('forenseDni').textContent = ev.dni && ev.dni !== 'Sin DNI' ? `DNI / documento: ${ev.dni}` : 'Sin documento asociado';
    document.getElementById('forenseFecha').textContent = safeDateTime(ev.fecha_hora);
    document.getElementById('forenseFechaOriginal').textContent = `Valor registrado: ${safeText(ev.fecha_hora, 'No disponible')}`;
    document.getElementById('forenseModulo').textContent = safeText(ev.modulo, 'No registrado');
    document.getElementById('forenseAccion').textContent = safeText(ev.accion, 'No registrada');
    document.getElementById('forenseDetalle').textContent = safeText(ev.detalles, 'Sin detalles adicionales');
    document.getElementById('forenseIp').textContent = safeText(ev.ip_origen, 'No registrada');
    document.getElementById('forenseAgent').textContent = safeText(ev.user_agent, 'No registrado');
    document.getElementById('forenseReferencias').textContent = `Usuario: ${safeText(ev.usuario_id, 'No registrado')} · Persona: ${safeText(ev.persona_id, 'No registrada')}`;
    document.getElementById('modalDetalleAuditoria').style.display = 'flex';
}

function cerrarModalAuditoria() {
    document.getElementById('modalDetalleAuditoria').style.display = 'none';
}

function formatearAccion(acc) {
    return acc ? acc.replace(/_/g, ' ') : 'Acción no registrada';
}

function aplicarFiltrosDebounce() {
    clearTimeout(timeoutSearch);
    timeoutSearch = setTimeout(() => cargarBitacora(), 300);
}

function exportarExcelAuditoria() {
    if (!eventosData.length) {
        mostrarToast('No hay registros de auditoría para exportar.', 'error');
        return;
    }
    const encabezados = ['ID', 'Fecha & Hora', 'Usuario Responsable', 'DNI / Doc', 'Módulo', 'Acción Operativa', 'Detalles / Parámetros', 'IP Origen', 'Terminal / Navegador'];
    const filas = eventosData.map(ev => [
        ev.id, safeDateTime(ev.fecha_hora), safeText(ev.usuario_nombre, 'Desconocido'), safeText(ev.dni, '-'),
        safeText(ev.modulo, 'SISTEMA'), safeText(ev.accion, '-'), safeText(ev.detalles, '-'),
        safeText(ev.ip_origen, '-'), safeText(ev.user_agent, '-')
    ]);
    exportarTablaExcel({
        nombreArchivo: 'Bitacora_Auditoria_Dtalles_Import',
        titulo: 'BITÁCORA OFICIAL DE SEGURIDAD & AUDITORÍA FORENSE WMS',
        subtitulo: "D'Talles Import S.A.C. · RUC 20602278043 · Trazabilidad de accesos y operaciones",
        encabezados, filas
    });
    mostrarToast('Bitácora de auditoría exportada a Excel formal exitosamente.');
}

document.addEventListener('DOMContentLoaded', init);