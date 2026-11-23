
let listaCriticosCache = [];
let _productosAlertas = [];
let _alertasEstado = 'loading';
let _alertasSolicitud = 0;
let _historialAlertas = [];
let _historialEstado = 'loading';
const alertaTexto = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const alertaNumero = value => Number(value).toLocaleString('es-PE');
const categoriaAlerta = p => String(p.categoria_id ?? p.categoria_nombre ?? 'sin-categoria');
const iconoAlerta = name => DTIcons.svg(name);

function estadoResumenAlertas(estado){
    const loading = estado === 'loading';
    ['kpiCriticos','kpiAgotados','kpiInversionRepo'].forEach(id => document.getElementById(id).textContent = '—');
    const el = document.getElementById('kpiEstadoRepo');
    el.textContent = loading ? 'Consultando' : '—';
    el.dataset.state = loading ? 'loading' : 'error';
    ['notaStockBajo','notaAgotados','notaEstadoRepo'].forEach(id => document.getElementById(id).textContent = loading ? 'Actualizando información' : 'Datos no disponibles');
    ['countTodasAlertas','countBajasAlertas'].forEach(id => document.getElementById(id).textContent = '(—)');
    document.getElementById('contadorRegistros').textContent = loading ? 'Consultando productos…' : 'Datos no disponibles';
    document.getElementById('rangoAlertas').textContent = '—';
}
async function cargarAlertas(){
    const solicitud = ++_alertasSolicitud;
    _alertasEstado = 'loading';
    estadoResumenAlertas('loading');
    const btn = document.getElementById('btnActualizarAlertas');
    btn.disabled = true;
    document.getElementById('tablaDatos').innerHTML = '<tr><td colspan="6" class="table-state" role="status">Consultando existencias…</td></tr>';
    try{
        const res = await fetch('/api/productos');
        if(!res.ok)throw new Error('No se pudieron consultar las alertas.');
        const productos = await res.json();
        if(!Array.isArray(productos))throw new Error('Respuesta de productos inválida.');
        if(solicitud !== _alertasSolicitud)return;
        // Keep the configured threshold, suggested lot and estimate used by this module.
        listaCriticosCache = productos.filter(p => Number(p.stock) <= Number(p.stock_minimo));
        _productosAlertas = listaCriticosCache;
        const agotados = listaCriticosCache.filter(p => Number(p.stock) === 0).length;
        const bajos = listaCriticosCache.length - agotados;
        const inversion = listaCriticosCache.reduce((acc,p) => acc + (24 * Number(p.costo || 10)),0);
        document.getElementById('kpiCriticos').textContent = String(bajos).padStart(2,'0');
        document.getElementById('kpiAgotados').textContent = String(agotados).padStart(2,'0');
        document.getElementById('kpiInversionRepo').textContent = money(inversion);
        document.getElementById('notaStockBajo').textContent = bajos ? (bajos === 1 ? 'Producto por revisar' : 'Productos por revisar') : 'Sin productos con stock bajo';
        document.getElementById('notaAgotados').textContent = agotados ? (agotados === 1 ? '1 quiebre de stock' : agotados + ' quiebres de stock') : 'Sin quiebres de stock';
        const estado = document.getElementById('kpiEstadoRepo'), total = listaCriticosCache.length;
        estado.textContent = total > 5 ? 'Requiere acción' : total ? 'Requiere atención' : 'Bajo control';
        estado.dataset.state = total > 5 ? 'danger' : total ? 'warning' : 'ok';
        document.getElementById('notaEstadoRepo').textContent = total ? total + (total === 1 ? ' producto en seguimiento' : ' productos en seguimiento') : 'Existencias por encima del mínimo';
        document.getElementById('countTodasAlertas').textContent = '(' + total + ')';
        document.getElementById('countBajasAlertas').textContent = '(' + bajos + ')';
        const select = document.getElementById('filtroCategoriaAlertas'), selected = select.value;
        select.replaceChildren(new Option('Todas las categorías',''));
        const categorias = new Map(listaCriticosCache.map(p => [categoriaAlerta(p), p.categoria_nombre || 'Sin categoría']));
        [...categorias].sort((a,b) => a[1].localeCompare(b[1],'es')).forEach(([id,nombre]) => select.add(new Option(nombre,id)));
        if(categorias.has(selected))select.value = selected;
        _alertasEstado = 'ready';
        filtrarAlertas();
    }catch(e){
        if(solicitud !== _alertasSolicitud)return;
        _alertasEstado = 'error';
        listaCriticosCache = [];
        _productosAlertas = [];
        estadoResumenAlertas('error');
        document.getElementById('tablaDatos').innerHTML = '<tr><td colspan="6" class="table-state state-error" role="alert">No se pudieron cargar las alertas. <button type="button" class="btn btn-outline" onclick="cargarAlertas()">Reintentar</button></td></tr>';
    }finally{
        if(solicitud === _alertasSolicitud)btn.disabled = false;
    }
}
function cambiarTabAlertas(estado){
    document.getElementById('filtroEstadoAlertas').value = estado;
    filtrarAlertas();
}
function alternarFiltrosAlertas(){
    const panel = document.getElementById('panelFiltrosAlertas'), btn = document.getElementById('btnFiltrosAlertas');
    panel.hidden = !panel.hidden;
    btn.setAttribute('aria-expanded',String(!panel.hidden));
    if(!panel.hidden)document.getElementById('filtroEstadoAlertas').focus();
}
function limpiarFiltrosAlertas(){
    document.getElementById('busquedaAlertas').value = '';
    document.getElementById('filtroEstadoAlertas').value = 'todos';
    document.getElementById('filtroCategoriaAlertas').value = '';
    filtrarAlertas();
}
function filtrarAlertas(){
    const estado = document.getElementById('filtroEstadoAlertas').value;
    for(const [id,value] of [['tabTodasAlertas','todos'],['tabBajasAlertas','bajo']]){
        const btn = document.getElementById(id);
        btn.classList.toggle('is-active',estado === value);
        btn.setAttribute('aria-pressed',String(estado === value));
    }
    if(_alertasEstado !== 'ready')return;
    const q = document.getElementById('busquedaAlertas').value.toLowerCase().trim();
    const categoria = document.getElementById('filtroCategoriaAlertas').value;
    const filtrados = listaCriticosCache.filter(p => {
        const coincide = !q || [p.nombre,p.codigo,p.categoria_nombre].some(value => String(value || '').toLowerCase().includes(q));
        return coincide && (!categoria || categoriaAlerta(p) === categoria) &&
            (estado === 'todos' || (estado === 'agotado' ? Number(p.stock) === 0 : Number(p.stock) !== 0));
    });
    const total = listaCriticosCache.length, cantidad = filtrados.length;
    document.getElementById('contadorRegistros').textContent = total + (total === 1 ? ' producto requiere reposición' : ' productos requieren reposición');
    document.getElementById('rangoAlertas').textContent = 'Mostrando ' + cantidad + ' de ' + total;
    const tbody = document.getElementById('tablaDatos');
    if(!cantidad){
        tbody.innerHTML = '<tr><td colspan="6" class="table-state">' + (total ? 'No hay productos que coincidan con los filtros.' : iconoAlerta('circle-check') + ' No hay productos que requieran reposición.') + '</td></tr>';
        return;
    }
    tbody.innerHTML = filtrados.map(p => {
        const agotado = Number(p.stock) === 0, clase = agotado ? ' is-empty' : '';
        const sugerido = Math.max(24,Number(p.stock_minimo) * 3);
        const href = 'entradas.html?accion=nuevo&prod=' + encodeURIComponent(String(p.id));
        return `<tr>
<td><strong class="alerts-product-name">${alertaTexto(p.nombre)}</strong><span class="alerts-product-category">${alertaTexto(p.categoria_nombre || 'Sin categoría')}</span></td>
<td><span class="alerts-sku">${alertaTexto(p.codigo)}</span></td>
<td><strong class="alerts-stock-number${clase}">${alertaNumero(p.stock)} und.</strong><span class="alerts-stock-label${clase}"><span class="alerts-status-dot" aria-hidden="true"></span>${agotado ? 'Agotado' : 'Stock bajo'}</span></td>
<td><span class="alerts-quantity">${alertaNumero(p.stock_minimo)} und.</span></td>
<td><span class="alerts-quantity">${alertaNumero(sugerido)} und.</span></td>
<td><a class="btn btn-outline" href="${alertaTexto(href)}">${iconoAlerta('plus')} Registrar ingreso</a></td>
</tr>`;
    }).join('');
}
function fechaAlerta(fecha){
    const value = new Date(fecha);
    if(!Number.isFinite(value.getTime()))return 'Fecha no disponible';
    const date = value.toLocaleDateString('es-PE',{timeZone:'America/Lima',day:'2-digit',month:'short',year:'numeric'});
    const time = value.toLocaleTimeString('es-PE',{timeZone:'America/Lima',hour:'2-digit',minute:'2-digit',hour12:true});
    return date + ' · ' + time;
}
function nombreTipoAlerta(tipo){
    return ({STOCK_MINIMO:'Stock mínimo',RETRASO_DESPACHO:'Retraso de despacho'})[tipo] || String(tipo || 'Notificación').replaceAll('_',' ');
}
function estadoNotificacionAlerta(log){
    if(log.modo === 'SIMULADOR_BITACORA' || log.estado === 'REGISTRADO_SIN_ENVIO')return {label:'Registrado, sin envío',clase:'is-neutral'};
    if(['ENVIADO_EXITOSO','ENVIADO'].includes(log.estado))return {label:'Enviado',clase:''};
    if(/ERROR|FALL|NO_ENVIADO/.test(log.estado || ''))return {label:'Error de envío',clase:'is-error'};
    return {label:log.estado ? String(log.estado).replaceAll('_',' ') : 'Sin estado',clase:'is-neutral'};
}
function mensajeResultadoNotificacionAlerta(data){
    const log = data && data.log || {};
    if(log.modo === 'SIMULADOR_BITACORA' || log.estado === 'REGISTRADO_SIN_ENVIO'){
        return 'Alerta registrada en la bitácora. El correo no se envió: SMTP no está disponible o el envío falló.';
    }
    if(log.modo === 'SMTP_REAL' && ['ENVIADO_EXITOSO','ENVIADO'].includes(log.estado)){
        return 'Correo entregado al servidor SMTP para los destinatarios seleccionados.';
    }
    return 'Solicitud procesada. No se pudo confirmar el envío del correo; revisa el historial de notificaciones.';
}
function destinatariosAlerta(log,completo=false){
    const lista = Array.isArray(log.destinatarios) ? log.destinatarios : [];
    if(completo)return lista.join(', ') || 'Sin destinatarios registrados';
    const areas = {'compras@dtallesimport.com.pe':'Equipo de compras','almacen@dtallesimport.com.pe':'Almacén','almacen.central@dtallesimport.com.pe':'Almacén central','gerencia@dtallesimport.com.pe':'Gerencia','logistica@dtallesimport.com.pe':'Logística'};
    return lista.map(email => areas[email] || email).join(', ') || 'Sin destinatarios registrados';
}
function filasHistorialAlertas(logs,completo=false){
    return logs.map(log => {
        const estado = estadoNotificacionAlerta(log);
        return `<tr><td>${alertaTexto(fechaAlerta(log.fecha))}</td><td>${alertaTexto(nombreTipoAlerta(log.tipo))}</td>${completo ? '<td><strong>' + alertaTexto(log.asunto) + '</strong><small>' + alertaTexto(log.resumen) + '</small></td>' : ''}<td title="${alertaTexto(destinatariosAlerta(log,true))}">${alertaTexto(destinatariosAlerta(log,completo))}</td><td><span class="alerts-notification-state ${estado.clase}"><span class="alerts-status-dot" aria-hidden="true"></span>${alertaTexto(estado.label)}</span></td></tr>`;
    }).join('');
}
function renderHistorialAlertas(){
    for(const [id,completo] of [['tablaHistorialEmailsBody',false],['tablaHistorialCompleto',true]]){
        const tbody = document.getElementById(id),cols = completo ? 5 : 4;
        if(!tbody) continue;
        if(_historialEstado === 'loading')tbody.innerHTML = '<tr><td colspan="' + cols + '" class="table-state" role="status">Consultando notificaciones…</td></tr>';
        else if(_historialEstado === 'error')tbody.innerHTML = '<tr><td colspan="' + cols + '" class="table-state state-error" role="alert">No se pudo cargar el historial. <button type="button" class="btn btn-outline" onclick="cargarHistorialEmails()">Reintentar</button></td></tr>';
        else if(!_historialAlertas.length)tbody.innerHTML = '<tr><td colspan="' + cols + '" class="table-state">No hay notificaciones registradas.</td></tr>';
        else tbody.innerHTML = filasHistorialAlertas(completo ? _historialAlertas : _historialAlertas.slice(0,3),completo);
    }
}
async function cargarHistorialEmails(){
    _historialEstado = 'loading';
    renderHistorialAlertas();
    try{
        const res = await fetch('/api/notificaciones/historial');
        if(!res.ok)throw new Error('Historial no disponible.');
        const logs = await res.json();
        if(!Array.isArray(logs))throw new Error('Historial inválido.');
        _historialAlertas = [...logs].sort((a,b) => (new Date(b.fecha).getTime() || 0) - (new Date(a.fecha).getTime() || 0));
        _historialEstado = 'ready';
    }catch(e){
        _historialEstado = 'error';
        _historialAlertas = [];
    }
    renderHistorialAlertas();
}
function abrirHistorialAlertas(){
    document.getElementById('modalHistorialAlertas').style.display = 'flex';
    renderHistorialAlertas();
}
function cerrarHistorialAlertas(){
    document.getElementById('modalHistorialAlertas').style.display = 'none';
}
