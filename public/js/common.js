// ==========================================================================
// D'TALLES IMPORT S.A.C. - SISTEMA DE INVENTARIO (AMARILLO & NEGRO)
// ==========================================================================

async function protegerPagina() {
    try {
        const res = await fetch('/api/auth/me');
        if (!res.ok) {
            window.location.replace('index.html');
            return null;
        }
        const usuario = await res.json();
        const pagina = window.location.pathname.split('/').pop() || 'dashboard.html';

        const esAdmin = usuario.rol === 'administrador';
        const paginasSoloAdmin = ['dashboard.html', 'despachos.html', 'usuarios.html'];

        if (!esAdmin && paginasSoloAdmin.includes(pagina)) {
            window.location.replace('inventario.html');
            return null;
        }

        renderLayout(usuario);
        return usuario;
    } catch (err) {
        window.location.replace('index.html');
        return null;
    }
}

function toggleSidebarDropdown(btn) {
    const dropdown = btn.closest('.sidebar-dropdown');
    if (dropdown) {
        dropdown.classList.toggle('open');
    }
}

let _usuarioActivoGlobal = null;

function renderLayout(usuario) {
    _usuarioActivoGlobal = usuario;
    const sidebarEl = document.getElementById('sidebar');
    const topbarEl = document.getElementById('topbar');
    const pagina = window.location.pathname.split('/').pop() || 'dashboard.html';
    const activo = (archivo) => (pagina === archivo ? 'active' : '');
    const esAdmin = usuario.rol === 'administrador';
    const permisos = Array.isArray(usuario.permisos_json) ? usuario.permisos_json : (typeof usuario.permisos_json === 'string' ? JSON.parse(usuario.permisos_json || '[]') : []);
    const tiene = (p) => esAdmin || permisos.includes(p);
    const mostrarInicio = tiene('inf_dashboard') || tiene('dist_critico') || tiene('inf_auditoria');
    const mostrarArticulos = tiene('cat_ver') || tiene('cat_crear') || tiene('cat_clasif') || tiene('dist_mermas');
    const mostrarCompras = tiene('comp_solicitar') || tiene('comp_aprobar') || tiene('comp_atender') || tiene('comp_prov');
    const mostrarVentas = tiene('vent_pos') || tiene('vent_emitir') || tiene('vent_historial') || tiene('vent_anular');
    const mostrarTraslados = tiene('dist_sedes') || tiene('dist_transfer');
    const mostrarFinanzas = tiene('alm_ajustes') || tiene('vent_historial');
    const mostrarInformes = tiene('inf_rotacion') || tiene('inf_export') || tiene('alm_kardex');
    const mostrarAjustes = tiene('conf_usuarios') || tiene('conf_roles') || tiene('conf_empresa');


    if (sidebarEl) {
        const esIniActivo = ['dashboard.html', 'alertas-stock.html'].includes(pagina);
        const esArtActivo = ['inventario.html', 'categorias.html', 'unidades.html', 'marcas.html', 'mermas.html'].includes(pagina);
        const esCompActivo = ['requerimientos.html', 'proveedores.html', 'aprobaciones.html', 'entradas.html', 'importaciones.html'].includes(pagina);
        const esCliActivo = ['clientes.html', 'habitos-clientes.html', 'cupones.html'].includes(pagina);
        const esCreActivo = ['creditos.html'].includes(pagina);
        const esVenActivo = ['salidas.html', 'ventas.html', 'historial.html', 'envios.html', 'cotizaciones.html'].includes(pagina);
        const esTraActivo = ['guias-remision.html'].includes(pagina);
        const esFinActivo = ['cajas-pagos.html', 'ajustes.html'].includes(pagina);
        const esRepActivo = ['kardex.html', 'rentabilidad.html', 'rotacion.html'].includes(pagina);
        const esAjuActivo = ['usuarios.html', 'auditoria.html'].includes(pagina);

        sidebarEl.innerHTML = `
            <!-- HEADER LOGO SLIM ZOHO -->
            <div class="sidebar-header">
                ${tiene('inf_dashboard') ? `<a href="dashboard.html" class="sidebar-logo-box" title="D'Talles Import S.A.C.">
                    <img src="img/Logo_detalles_import.png" alt="Logo D'Talles" class="sidebar-logo-img">
                </a> ` : ''}
            </div>

            <!-- NAVEGACIÓN ZOHO SLIM (8 ÍCONOS MAESTROS CON POPOVERS DEDICADOS) -->
            <nav class="sidebar-nav">
                
                ${mostrarInicio ? `<!-- 1. 🏠 INICIO -->
                <div class="zoho-nav-item ${esIniActivo ? 'active' : ''}">
                    <a href="dashboard.html" class="zoho-nav-btn ${esIniActivo ? 'active' : ''}">
                        <span class="zoho-icon">
                            <svg viewBox="0 0 24 24" class="dt-icon" data-dt-icon="house" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" /><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /></svg>
                        </span>
                        <span class="zoho-label">Inicio</span>
                    </a>
                    <div class="zoho-popover">
                        <div class="zoho-popover-title">Inicio</div>
                        <div class="zoho-popover-list">
                            <a href="dashboard.html" class="zoho-popover-item ${activo('dashboard.html')}">
                                <span class="item-text">Dashboard Ejecutivo</span>
                            </a>
                            ${tiene('dist_critico') ? `<a href="alertas-stock.html" class="zoho-popover-item ${activo('alertas-stock.html')}">
                                <span class="item-text">Alertas de Stock Mínimo</span>
                            </a> ` : ''}
                        </div>
                    </div>
                </div>

                ` : ''}${mostrarArticulos ? `<!-- 2. 📦 ARTÍCULOS -->
                <div class="zoho-nav-item ${esArtActivo ? 'active' : ''}">
                    ${tiene('cat_ver') ? `<a href="inventario.html" class="zoho-nav-btn ${esArtActivo ? 'active' : ''}">
                        <span class="zoho-icon">
                            <svg viewBox="0 0 24 24" class="dt-icon" data-dt-icon="boxes" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M2.97 12.92A2 2 0 0 0 2 14.63v3.24a2 2 0 0 0 .97 1.71l3 1.8a2 2 0 0 0 2.06 0L12 19v-5.5l-5-3-4.03 2.42Z" /><path d="m7 16.5-4.74-2.85" /><path d="m7 16.5 5-3" /><path d="M7 16.5v5.17" /><path d="M12 13.5V19l3.97 2.38a2 2 0 0 0 2.06 0l3-1.8a2 2 0 0 0 .97-1.71v-3.24a2 2 0 0 0-.97-1.71L17 10.5l-5 3Z" /><path d="m17 16.5-5-3" /><path d="m17 16.5 4.74-2.85" /><path d="M17 16.5v5.17" /><path d="M7.97 4.42A2 2 0 0 0 7 6.13v4.37l5 3 5-3V6.13a2 2 0 0 0-.97-1.71l-3-1.8a2 2 0 0 0-2.06 0l-3 1.8Z" /><path d="M12 8 7.26 5.15" /><path d="m12 8 4.74-2.85" /><path d="M12 13.5V8" /></svg>
                        </span>
                        <span class="zoho-label">Artículos</span>
                    </a> ` : ''}
                    <div class="zoho-popover">
                        <div class="zoho-popover-title">Artículos &amp; Catálogo</div>
                        <div class="zoho-popover-list">
                            <a href="inventario.html" class="zoho-popover-item ${activo('inventario.html')}">
                                <span class="item-text">Catálogo de Productos</span>
                                </a>
                            ${tiene('cat_clasif') ? `<a href="categorias.html" class="zoho-popover-item ${activo('categorias.html')} ${activo('unidades.html')}">
                                <span class="item-text">Categorías de Producto</span>
                            </a> ` : ''}
                            ${tiene('cat_clasif') ? `<a href="marcas.html" class="zoho-popover-item ${activo('marcas.html')}">
                                <span class="item-text">Marcas de Importación</span>
                            </a> ` : ''}
                            ${tiene('dist_mermas') ? `<a href="mermas.html" class="zoho-popover-item ${activo('mermas.html')}">
                                <span class="item-text">Control de Mermas y Roturas</span>
                                </a> ` : ''}
                        </div>
                    </div>
                </div>

                ` : ''}${mostrarCompras ? `<!-- 3. 🛒 COMPRAS -->
                <div class="zoho-nav-item ${esCompActivo ? 'active' : ''}">
                    <a href="proveedores.html" class="zoho-nav-btn ${esCompActivo ? 'active' : ''}">
                        <span class="zoho-icon">
                            <svg viewBox="0 0 24 24" class="dt-icon" data-dt-icon="shopping-cart" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="8" cy="21" r="1" /><circle cx="19" cy="21" r="1" /><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" /></svg>
                        </span>
                        <span class="zoho-label">Compras</span>
                    </a>
                    <div class="zoho-popover">
                        <div class="zoho-popover-title">Compras &amp; Abastecimiento</div>
                        <div class="zoho-popover-list">
                            <a href="proveedores.html" class="zoho-popover-item ${activo('proveedores.html')}">
                                <span class="item-text">Proveedores &amp; Cuentas</span>
                            </a>
                            <a href="entradas.html" class="zoho-popover-item ${activo('entradas.html')}">
                                <span class="item-text">Entradas de mercadería (Compras)</span>
                            </a>
                        </div>
                    </div>
                </div>

                ` : ''}${mostrarVentas ? `<!-- 4. 🛍️ VENTAS -->
                <div class="zoho-nav-item ${esVenActivo ? 'active' : ''}">
                    <a href="salidas.html" class="zoho-nav-btn ${esVenActivo ? 'active' : ''}">
                        <span class="zoho-icon">
                            <svg viewBox="0 0 24 24" class="dt-icon" data-dt-icon="shopping-bag" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" /></svg>
                        </span>
                        <span class="zoho-label">Ventas</span>
                    </a>
                    <div class="zoho-popover">
                        <div class="zoho-popover-title">Ventas &amp; Facturación</div>
                        <div class="zoho-popover-list">
                            <a href="cotizaciones.html" class="zoho-popover-item ${activo('cotizaciones.html')}">
                                <span class="item-text">Cotizaciones &amp; Proformas</span>
                                </a>
                            <a href="salidas.html" class="zoho-popover-item ${activo('salidas.html')}">
                                <span class="item-text">Punto de Venta (POS)</span>
                                </a>
                            <a href="historial.html" class="zoho-popover-item ${activo('historial.html')}">
                                <span class="item-text">Boletas, Facturas &amp; Créditos</span>
                            </a>
                            
                              
                              <a href="creditos.html" class="zoho-popover-item ${activo('creditos.html')}">
                                <span class="item-text">Cuentas por Cobrar (Créditos)</span>
                            </a>
                        </div>
                    </div>
                </div>
                  ` : ''}${true ? `<!-- 5. CLIENTES -->
                <div class="zoho-nav-item ${esCliActivo ? 'active' : ''}">
                    <a href="clientes.html" class="zoho-nav-btn ${esCliActivo ? 'active' : ''}">
                        <span class="zoho-icon">
                            <svg viewBox="0 0 24 24" class="dt-icon" data-dt-icon="users" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                        </span>
                        <span class="zoho-label">Clientes</span>
                    </a>
                    <div class="zoho-popover">
                        <div class="zoho-popover-title">Directorio de Clientes</div>
                        <div class="zoho-popover-list">
                            <a href="clientes.html" class="zoho-popover-item ${activo('clientes.html')}">
                                <span class="item-text">Directorio de Clientes</span>
                            </a>
                            <a href="habitos-clientes.html" class="zoho-popover-item ${activo('habitos-clientes.html')}">
                                <span class="item-text">Hábitos y Rentabilidad</span>
                            </a>
                            <a href="cupones.html" class="zoho-popover-item ${activo('cupones.html')}">
                                <span class="item-text">Cupones y Fidelización</span>
                            </a>
                        </div>
                    </div>
                </div>
                
                <!-- 6. CREDITOS OCULTO -->

                ` : ''}${mostrarTraslados ? `<!-- 6. 🚚 LOGÍSTICA -->
                <div class="zoho-nav-item ${esTraActivo ? 'active' : ''}">
                    <a href="guias-remision.html" class="zoho-nav-btn ${esTraActivo ? 'active' : ''}">
                        <span class="zoho-icon">
                            <svg viewBox="0 0 24 24" class="dt-icon" data-dt-icon="truck" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14v10Z"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>
                        </span>
                        <span class="zoho-label">Logística</span>
                    </a>
                    <div class="zoho-popover">
                        <div class="zoho-popover-title">Logística &amp; Guías SUNAT</div>
                        <div class="zoho-popover-list">
                            <a href="guias-remision.html" class="zoho-popover-item ${activo('guias-remision.html')}">
                                <span class="item-text">Guías Remitente (GRE SUNAT)</span>
                            </a>
                            <a href="envios.html" class="zoho-popover-item ${activo('envios.html')}">
                                <span class="item-text">Despachos &amp; Encomiendas Shalom</span>
                            </a>
                        </div>
                    </div>
                </div>

                ` : ''}${mostrarFinanzas ? `<!-- 6. 💵 FINANZAS -->
                <div class="zoho-nav-item ${esFinActivo ? 'active' : ''}">
                    <a href="cajas-pagos.html" class="zoho-nav-btn ${esFinActivo ? 'active' : ''}">
                        <span class="zoho-icon">
                            <svg viewBox="0 0 24 24" class="dt-icon" data-dt-icon="wallet" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" /><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" /></svg>
                        </span>
                        <span class="zoho-label">Finanzas</span>
                    </a>
                    <div class="zoho-popover">
                        <div class="zoho-popover-title">Finanzas &amp; Cajas</div>
                        <div class="zoho-popover-list">
                            <a href="cajas-pagos.html" class="zoho-popover-item ${activo('cajas-pagos.html')}">
                                <span class="item-text">Arqueo de Caja &amp; Conciliaciones</span>
                            </a>
                            <a href="ajustes.html" class="zoho-popover-item ${activo('ajustes.html')}">
                                <span class="item-text">Ajustes &amp; Conteo de Inventario</span>
                            </a>
                        </div>
                    </div>
                </div>

                ` : ''}${mostrarInformes ? `<!-- 7. 📊 INFORMES -->
                <div class="zoho-nav-item ${esRepActivo ? 'active' : ''}">
                    <a href="kardex.html" class="zoho-nav-btn ${esRepActivo ? 'active' : ''}">
                        <span class="zoho-icon">
                            <svg viewBox="0 0 24 24" class="dt-icon" data-dt-icon="chart-column" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3 3v16a2 2 0 0 0 2 2h16" /><path d="M18 17V9" /><path d="M13 17V5" /><path d="M8 17v-3" /></svg>
                        </span>
                        <span class="zoho-label">Informes</span>
                    </a>
                    <div class="zoho-popover">
                        <div class="zoho-popover-title">Informes &amp; Reportes</div>
                        <div class="zoho-popover-list">
                            <a href="kardex.html" class="zoho-popover-item ${activo('kardex.html')}">
                                <span class="item-text">Kardex NIC 2 (SUNAT 13.1)</span>
                            </a>
                            <a href="rentabilidad.html" class="zoho-popover-item ${activo('rentabilidad.html')}">
                                <span class="item-text">Ranking &amp; Rentabilidad</span>
                            </a>
                        </div>
                    </div>
                </div>

                ` : ''}${mostrarAjustes ? `<!-- 8. ⚙️ AJUSTES -->
                <div class="zoho-nav-item ${esAjuActivo ? 'active' : ''}">
                    <a href="usuarios.html" class="zoho-nav-btn ${esAjuActivo ? 'active' : ''}">
                        <span class="zoho-icon">
                            <svg viewBox="0 0 24 24" class="dt-icon" data-dt-icon="settings" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" /><circle cx="12" cy="12" r="3" /></svg>
                        </span>
                        <span class="zoho-label">Ajustes</span>
                    </a>
                    <div class="zoho-popover">
                        <div class="zoho-popover-title">Configuración</div>
                        <div class="zoho-popover-list">
                            <a href="usuarios.html" class="zoho-popover-item ${activo('usuarios.html')}">
                                <span class="item-text">Usuarios &amp; Permisos RBAC</span>
                            </a>
                            <a href="auditoria.html" class="zoho-popover-item ${activo('auditoria.html')}">
                                <span class="item-text">Bitácora de Auditoría</span>
                            </a>
                            <a href="javascript:void(0)" onclick="mostrarModalEmpresa()" class="zoho-popover-item">
                                <span class="item-text">Ajustes Generales del Sistema</span>
                            </a>
                            <a href="javascript:void(0)" onclick="mostrarModalPerfil()" class="zoho-popover-item">
                                <span class="item-text">Mi Perfil</span>
                            </a>
                        </div>
                    </div>
                </div>

            </nav>

            ` : ''}<!-- FOOTER SLIM ZOHO (GEAR + LOGOUT) -->
            <div class="sidebar-footer-zoho">
                <button type="button" class="btn-sidebar-gear" onclick="mostrarModalEmpresa()" title="Configuración de Empresa">
                    <svg viewBox="0 0 24 24" class="dt-icon" data-dt-icon="settings" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" /><circle cx="12" cy="12" r="3" /></svg>
                </button>
                <button type="button" class="btn-sidebar-logout" id="btnCerrarSesionSidebar" title="Cerrar Sesión">
                    <svg viewBox="0 0 24 24" class="dt-icon" data-dt-icon="log-out" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" x2="9" y1="12" y2="12" /></svg>
                </button>
            </div>
        `;

        document.getElementById('btnCerrarSesionSidebar').addEventListener('click', () => {
            solicitarCerrarSesion();
        });

        // Accessible group navigation is initialized by workspace.js.

    }

    if (topbarEl) {
        topbarEl.innerHTML = `
            <div class="topbar-left" style="display:flex; align-items:center;"></div>

            <div class="topbar-right" style="display:flex; align-items:center; gap:12px;">
                <!-- ALERTA STOCK CAMPANA & CENTRO DE NOTIFICACIONES INTERACTIVO -->
                <div class="topbar-alert-wrapper" id="topbarAlertWrapper">
                    <button type="button" class="topbar-alert-btn" id="btnTopbarNotifications" onclick="toggleNotificationsDropdown(event)" title="Notificaciones & Alertas del Sistema">
                        <svg viewBox="0 0 24 24" class="dt-icon" data-dt-icon="bell" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M10.268 21a2 2 0 0 0 3.464 0" /><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" /></svg>
                        <span class="topbar-alert-badge" id="topbarAlertCounter" style="display:none;">0</span>
                    </button>

                    <!-- DROPDOWN FLOTANTE DE NOTIFICACIONES -->
                    <div class="notifications-dropdown" id="notificationsDropdown" style="display:none;">
                        <div class="notif-dropdown-header">
                            <div style="display:flex; align-items:center; gap:8px;">
                                <span style="font-weight:800; font-size:13.5px; color:#0F172A;">Centro de Notificaciones</span>
                                <span class="notif-badge-pill" id="notifTotalBadge">0</span>
                            </div>
                            <button type="button" class="notif-mark-read-btn" onclick="marcarNotificacionesLeidas()">Marcar como leídas</button>
                        </div>

                        <div class="notif-tabs">
                            <button type="button" class="notif-tab active" id="tabNotifTodas" onclick="cambiarTabNotif('todas')">Todas (<span id="tabNotifTodasCount">0</span>)</button>
                            <button type="button" class="notif-tab" id="tabNotifStock" onclick="cambiarTabNotif('stock')">Stock</button>
                            <button type="button" class="notif-tab" id="tabNotifAprob" onclick="cambiarTabNotif('aprobaciones')">Aprobaciones</button>
                            <button type="button" class="notif-tab" id="tabNotifCred" onclick="cambiarTabNotif('creditos')">Cobranzas</button>
                        </div>

                        <div class="notif-dropdown-body" id="notifDropdownList">
                            <div class="notif-empty-state">
                                <div style="display:inline-block; border:2px solid #E2E8F0; border-top-color:#2563EB; border-radius:50%; width:20px; height:20px; animation:spin 1s linear infinite;"></div>
                                <div>Cargando alertas...</div>
                            </div>
                        </div>

                        <div class="notif-dropdown-footer">
                            <a href="alertas-stock.html" class="notif-footer-link">Ver Alertas de Stock &rarr;</a>
                            <a href="aprobaciones.html" class="notif-footer-link">Aprobaciones &rarr;</a>
                        </div>
                    </div>
                </div>

                <!-- BOTÓN POS RÁPIDO -->
                <a href="salidas.html?tab=nueva" class="btn-topbar-pos">
                    <svg viewBox="0 0 24 24" class="dt-icon" data-dt-icon="shopping-bag" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" /></svg>
                    <span>POS Venta</span>
                </a>

                <!-- PERFIL USUARIO -->
                <div class="user-profile-header" id="btnPerfilUsuarioTop" style="cursor:pointer;" title="Ver perfil de sesión">
                    <div class="avatar-dt">${(usuario.nombre || 'DT').slice(0, 2).toUpperCase()}</div>
                    <div class="user-header-text">
                        <div class="user-header-name">${usuario.nombre || 'Administrador'}</div>
                        <div class="user-header-role">${esAdmin ? 'Administrador General' : 'Operador'}</div>
                    </div>
                </div>
            </div>
        `;

        // Abrir Perfil de Sesión
        const btnPerfil = document.getElementById('btnPerfilUsuarioTop');
        if (btnPerfil) {
            btnPerfil.addEventListener('click', () => {
                mostrarModalPerfil();
            });
        }

        // Inicializar carga de notificaciones en tiempo real
        cargarNotificacionesSistema();
    }
    iniciarRelojTop();
    actualizarFechaGlobal();
    if (window.DTWorkspace) window.DTWorkspace.refresh();
}

function actualizarFechaGlobal() {
    const el = document.getElementById('currentDateFormatted');
    if (el) {
        const ahora = new Date();
        const opciones = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        let texto = ahora.toLocaleDateString('es-PE', opciones);
        texto = texto.charAt(0).toUpperCase() + texto.slice(1);
        el.textContent = texto;
    }
}
document.addEventListener('DOMContentLoaded', actualizarFechaGlobal);


// ==========================================================================
// CONTROLADOR DEL SISTEMA DE NOTIFICACIONES EN TIEMPO REAL
// ==========================================================================
let notificacionesCache = [];
let tabNotifActiva = 'todas';

function toggleNotificationsDropdown(event) {
    if (event) event.stopPropagation();
    const dropdown = document.getElementById('notificationsDropdown');
    if (!dropdown) return;

    const visible = dropdown.style.display === 'flex';
    if (visible) {
        dropdown.style.display = 'none';
    } else {
        dropdown.style.display = 'flex';
        renderNotificacionesList();
    }
}

// Cerrar el popover al hacer clic fuera
document.addEventListener('click', (e) => {
    const wrapper = document.getElementById('topbarAlertWrapper');
    const dropdown = document.getElementById('notificationsDropdown');
    if (dropdown && dropdown.style.display === 'flex') {
        if (wrapper && !wrapper.contains(e.target)) {
            dropdown.style.display = 'none';
        }
    }
});

async function cargarNotificacionesSistema() {
    try {
        const [resProds, resReqs] = await Promise.all([
            fetch('/api/productos').catch(() => ({ json: () => [] })),
            fetch('/api/requerimientos').catch(() => ({ json: () => [] }))
        ]);

        const prods = await resProds.json();
        const reqs = await resReqs.json();

        const notifs = [];

        // 1. Alertas de Stock
        if (Array.isArray(prods)) {
            const stockBajo = prods.filter(p => Number(p.stock) <= Number(p.stock_minimo));
            stockBajo.forEach(p => {
                const esCero = Number(p.stock) === 0;
                notifs.push({
                    id: `stock-${p.id}`,
                    tipo: 'stock',
                    titulo: esCero ? `Quiebre de Stock: ${p.nombre}` : `Stock Mínimo: ${p.nombre}`,
                    descripcion: `Código SKU: ${p.codigo} &middot; Stock actual: ${p.stock} und. (Mínimo: ${p.stock_minimo})`,
                    tiempo: 'Alerta Activa',
                    icono: 'stock',
                    link: `alertas-stock.html?sku=${encodeURIComponent(p.codigo)}`,
                    unread: true
                });
            });
        }

        // 2. Requerimientos Pendientes de Aprobación
        if (Array.isArray(reqs)) {
            const reqsPendientes = reqs.filter(r => r.estado === 'PENDIENTE');
            reqsPendientes.forEach(r => {
                const cod = r.codigo || r.codigo_req || `REQ-${r.id}`;
                const sede = r.filial_origen || r.sede || 'Almacén Central';
                notifs.push({
                    id: `req-${r.id}`,
                    tipo: 'aprobaciones',
                    titulo: `Requerimiento por Aprobar (${cod})`,
                    descripcion: `${sede} solicita reposición &middot; Presupuesto: ${money(r.total_estimado || 0)}`,
                    tiempo: r.creado_en ? new Date(r.creado_en).toLocaleDateString('es-PE') : 'Pendiente',
                    icono: 'aprob',
                    link: 'aprobaciones.html',
                    unread: true
                });
            });
        }

        notificacionesCache = notifs;

        // Actualizar contador del badge
        const badgeEl = document.getElementById('topbarAlertCounter');
        const badgeTotal = document.getElementById('notifTotalBadge');
        const tabTodasCount = document.getElementById('tabNotifTodasCount');

        if (badgeEl) {
            if (notifs.length > 0) {
                badgeEl.textContent = notifs.length > 99 ? '99+' : notifs.length;
                badgeEl.style.display = 'flex';
            } else {
                badgeEl.style.display = 'none';
            }
        }
        if (badgeTotal) badgeTotal.textContent = notifs.length;
        if (tabTodasCount) tabTodasCount.textContent = notifs.length;

        renderNotificacionesList();
    } catch (e) {
        console.error('Error cargando notificaciones:', e);
    }
}

function cambiarTabNotif(tab) {
    tabNotifActiva = tab;
    ['todas', 'stock', 'aprobaciones', 'creditos'].forEach(t => {
        const btn = document.getElementById(`tabNotif${t.charAt(0).toUpperCase() + t.slice(1, 4)}`);
        if (btn) {
            btn.classList.toggle('active', t === tab);
        }
    });
    // Fix selector for all tabs
    document.querySelectorAll('.notif-tab').forEach(b => b.classList.remove('active'));
    if (tab === 'todas') document.getElementById('tabNotifTodas')?.classList.add('active');
    if (tab === 'stock') document.getElementById('tabNotifStock')?.classList.add('active');
    if (tab === 'aprobaciones') document.getElementById('tabNotifAprob')?.classList.add('active');
    if (tab === 'creditos') document.getElementById('tabNotifCred')?.classList.add('active');

    renderNotificacionesList();
}

function marcarNotificacionesLeidas() {
    notificacionesCache.forEach(n => n.unread = false);
    const badgeEl = document.getElementById('topbarAlertCounter');
    if (badgeEl) badgeEl.style.display = 'none';
    const badgeTotal = document.getElementById('notifTotalBadge');
    if (badgeTotal) badgeTotal.textContent = '0';
    renderNotificacionesList();
    mostrarToast('Notificaciones marcadas como leídas.', 'info');
}

function renderNotificacionesList() {
    const listEl = document.getElementById('notifDropdownList');
    if (!listEl) return;

    let filtradas = notificacionesCache;
    if (tabNotifActiva !== 'todas') {
        filtradas = notificacionesCache.filter(n => n.tipo === tabNotifActiva);
    }

    if (filtradas.length === 0) {
        listEl.innerHTML = `
            <div class="notif-empty-state">
                <svg viewBox="0 0 24 24" class="dt-icon" data-dt-icon="bell" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M10.268 21a2 2 0 0 0 3.464 0" /><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" /></svg>
                <div>No tienes alertas en esta sección</div>
            </div>
        `;
        return;
    }

    listEl.innerHTML = filtradas.map(n => {
        let iconSvg = '<svg viewBox="0 0 24 24" class="dt-icon" data-dt-icon="triangle-alert" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" /><path d="M12 9v4" /><path d="M12 17h.01" /></svg>';
        if (n.icono === 'aprob') {
            iconSvg = '<svg viewBox="0 0 24 24" class="dt-icon" data-dt-icon="clipboard-check" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect width="8" height="4" x="8" y="2" rx="1" ry="1" /><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /><path d="m9 14 2 2 4-4" /></svg>';
        } else if (n.icono === 'cred') {
            iconSvg = '<svg viewBox="0 0 24 24" class="dt-icon" data-dt-icon="credit-card" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect width="20" height="14" x="2" y="5" rx="2" /><line x1="2" x2="22" y1="10" y2="10" /></svg>';
        }

        return `
            <a href="${n.link}" class="notif-item ${n.unread ? 'unread' : ''}">
                <div class="notif-item-icon ${n.icono}">
                    ${iconSvg}
                </div>
                <div class="notif-item-content">
                    <div class="notif-item-title">
                        <span>${n.titulo}</span>
                        ${n.unread ? '<span style="width:6px; height:6px; border-radius:50%; background:#2563EB;"></span>' : ''}
                    </div>
                    <div class="notif-item-desc">${n.descripcion}</div>
                    <div class="notif-item-time">${n.tiempo}</div>
                </div>
            </a>
        `;
    }).join('');
}

function money(n) {
    const num = Number(n) || 0;
    return 'S/ ' + num.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function iniciarRelojTop() {
    const el = document.getElementById('liveClockDisplay');
    if (!el) return;

    function actualizar() {
        const ahora = new Date();
        const dia = ahora.toLocaleDateString('es-PE', { weekday: 'short', day: '2-digit', month: 'short' });
        
        let horas = ahora.getHours();
        const ampm = horas >= 12 ? 'PM' : 'AM';
        horas = horas % 12;
        horas = horas ? horas : 12;
        const horasStr = String(horas).padStart(2, '0');
        const minStr = String(ahora.getMinutes()).padStart(2, '0');
        const segStr = String(ahora.getSeconds()).padStart(2, '0');

        el.innerHTML = `
            <span class="live-clock-indicator" title="Almacén Conectado &middot; Tiempo Real">
                <span class="live-clock-ping"></span>
                <span class="live-clock-dot"></span>
            </span>
            <span class="clock-date-text">${dia}</span>
            <span class="clock-divider-line"></span>
            <span class="clock-time-text">
                <span>${horasStr}</span><span class="clock-sec-blink">:</span><span>${minStr}</span><span class="clock-sec-blink">:</span><span>${segStr}</span>
                <span class="clock-ampm-tag">${ampm}</span>
            </span>
        `;
    }
    actualizar();
    setInterval(actualizar, 1000);
}

// Modal Emergente de Confirmación con Diseño Elegante
function mostrarConfirmacion({ titulo, mensaje, textoConfirmar = 'Aceptar', tipo = 'danger', onConfirm }) {
    let backdrop = document.getElementById('customConfirmBackdrop');
    if (backdrop) backdrop.remove();

    backdrop = document.createElement('div');
    backdrop.id = 'customConfirmBackdrop';
    backdrop.className = 'modal-backdrop';

    const iconSvg = tipo === 'danger'
        ? `<svg viewBox="0 0 24 24" class="dt-icon" data-dt-icon="circle-alert" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10" /><line x1="12" x2="12" y1="8" y2="12" /><line x1="12" x2="12.01" y1="16" y2="16" /></svg>`
        : `<svg viewBox="0 0 24 24" class="dt-icon" data-dt-icon="circle-help" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10" /><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" /><path d="M12 17h.01" /></svg>`;

    backdrop.innerHTML = `
        <div class="custom-confirm-card">
            <div class="custom-confirm-icon-box">
                ${iconSvg}
            </div>
            <div class="custom-confirm-title">${titulo}</div>
            <div class="custom-confirm-message">${mensaje}</div>
            <div class="custom-confirm-actions">
                <button type="button" class="btn btn-outline" style="flex:1;" id="btnCustomConfirmCancel">Cancelar</button>
                <button type="button" class="btn btn-gold" style="flex:1;" id="btnCustomConfirmOk">${textoConfirmar}</button>
            </div>
        </div>
    `;

    document.body.appendChild(backdrop);

    const btnCancel = document.getElementById('btnCustomConfirmCancel');
    const btnOk = document.getElementById('btnCustomConfirmOk');

    const cerrar = () => {
        backdrop.style.opacity = '0';
        setTimeout(() => backdrop.remove(), 200);
    };

    btnCancel.addEventListener('click', cerrar);
    btnOk.addEventListener('click', async () => {
        cerrar();
        if (typeof onConfirm === 'function') {
            await onConfirm();
        }
    });
}

// Modal Emergente de Alerta / Error con Diseño Corporativo (Reemplaza el alert nativo)
function mostrarAlerta({ titulo = 'Aviso de Almacén', mensaje = '', tipo = 'warning', onOk } = {}) {
    let backdrop = document.getElementById('customAlertBackdrop');
    if (backdrop) backdrop.remove();

    backdrop = document.createElement('div');
    backdrop.id = 'customAlertBackdrop';
    backdrop.className = 'modal-backdrop';

    let iconoBox = 'background: #FEF3C7; color: #B45309;';
    let btnClass = 'btn-gold';
    let iconSvg = `<svg viewBox="0 0 24 24" class="dt-icon" data-dt-icon="circle-alert" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10" /><line x1="12" x2="12" y1="8" y2="12" /><line x1="12" x2="12.01" y1="16" y2="16" /></svg>`;

    if (tipo === 'error' || (typeof mensaje === 'string' && (mensaje.includes('Error') || mensaje.includes('Duplicado')))) {
        iconoBox = 'background: #FEE2E2; color: #DC2626; border: 1px solid #FECDD3;';
        btnClass = 'btn-gold';
        iconSvg = `<svg viewBox="0 0 24 24" class="dt-icon" data-dt-icon="circle-x" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10" /><path d="m15 9-6 6" /><path d="m9 9 6 6" /></svg>`;
        if (titulo === 'Aviso de Almacén') titulo = 'Control de Validación';
    } else if (tipo === 'success') {
        iconoBox = 'background: #DCFCE7; color: #15803D; border: 1px solid #BBF7D0;';
        btnClass = 'btn-gold';
        iconSvg = `<svg viewBox="0 0 24 24" class="dt-icon" data-dt-icon="circle-check" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10" /><path d="m9 12 2 2 4-4" /></svg>`;
        if (titulo === 'Aviso de Almacén') titulo = 'Operación Exitosa';
    }

    backdrop.innerHTML = `
        <div class="custom-confirm-card" style="border: 1px solid var(--border-card); box-shadow: var(--shadow-lg); max-width: 440px;">
            <div class="custom-confirm-icon-box" style="${iconoBox}">
                ${iconSvg}
            </div>
            <div class="custom-confirm-title" style="font-size: 17.5px; font-weight: 700; color: var(--text-heading); margin-bottom: 8px;">
                ${titulo}
            </div>
            <div class="custom-confirm-message" style="font-size: 13.5px; color: var(--text-muted); line-height: 1.55; margin-bottom: 22px;">
                ${mensaje}
            </div>
            <button type="button" class="btn ${btnClass}" style="width: 100%; padding: 10px 0; font-size: 13px; font-weight: 700; border-radius: var(--radius-sm); cursor: pointer;" id="btnCustomAlertOk">
                Entendido
            </button>
        </div>
    `;

    document.body.appendChild(backdrop);

    const btnOk = document.getElementById('btnCustomAlertOk');
    btnOk.addEventListener('click', () => {
        backdrop.style.opacity = '0';
        setTimeout(() => backdrop.remove(), 200);
        if (typeof onOk === 'function') onOk();
    });
}

// Reemplazo global del alert nativo del navegador
window.alert = function(msg) {
    if (!msg) return;
    mostrarAlerta({ mensaje: String(msg) });
};

function solicitarCerrarSesion() {
    mostrarConfirmacion({
        titulo: 'Cerrar Sesión Activa',
        mensaje: '¿Estás seguro de que deseas salir del sistema de inventario?',
        tipo: 'danger',
        textoConfirmar: 'Sí, Salir',
        onConfirm: async () => {
            try {
                await fetch('/api/auth/logout', { method: 'POST' });
            } catch (e) {}
            window.location.href = 'index.html';
        }
    });
}

// Modal de Perfil de Usuario con Datos de Seguridad
function mostrarModalPerfil(u) {
    u = u || _usuarioActivoGlobal || { nombre: 'Administrador General', rol: 'administrador', dni: '20602278043' };
    let backdrop = document.getElementById('perfilModalBackdrop');
    if (backdrop) backdrop.remove();

    backdrop = document.createElement('div');
    backdrop.id = 'perfilModalBackdrop';
    backdrop.className = 'modal-backdrop';

    const esAdmin = u.rol === 'administrador';

    backdrop.innerHTML = `
        <div class="custom-confirm-card" style="max-width: 440px; padding: 26px 24px; text-align: left; background:#FFFFFF; border-radius:12px; box-shadow:0 25px 50px -12px rgba(0,0,0,0.35);">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 18px;">
                <div style="display: flex; align-items: center; gap: 14px;">
                    <div style="width: 48px; height: 48px; border-radius: 50%; background: #1E293B; color: #FFFFFF; display: flex; align-items: center; justify-content: center; font-size: 18px; font-weight: 800; border: 2px solid #2563EB;">
                        ${(u.nombre || 'U').charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <div style="font-size: 16px; font-weight: 700; color: var(--text-heading);">${u.nombre || 'Usuario'}</div>
                        <div style="font-size: 12px; color: var(--text-muted); font-weight: 500; margin-top: 2px;">${esAdmin ? 'Administrador General' : 'Operador de Almacén'}</div>
                    </div>
                </div>
                <button type="button" id="btnCerrarPerfilModal" style="background: none; border: none; font-size: 20px; color: var(--text-muted); cursor: pointer; padding: 0 4px;">&times;</button>
            </div>

            <div style="background: var(--bg-surface); border: 1px solid var(--border-card); border-radius: var(--radius-sm); padding: 14px 16px; margin-bottom: 18px; font-size: 12.5px;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 8px; border-bottom: 1px solid var(--border-divider); padding-bottom: 6px;">
                    <span style="color: var(--text-muted);">Documento de Identidad:</span>
                    <strong style="color: var(--text-heading); font-family: var(--font-mono);">${u.dni || '72481923'}</strong>
                </div>
                <div style="display: flex; justify-content: space-between; margin-bottom: 8px; border-bottom: 1px solid var(--border-divider); padding-bottom: 6px;">
                    <span style="color: var(--text-muted);">Nivel de Permisos:</span>
                    <strong style="color: var(--text-heading);">${esAdmin ? 'Control Total & Auditoría' : 'Kardex & Despachos'}</strong>
                </div>
                <div style="display: flex; justify-content: space-between; margin-bottom: 8px; border-bottom: 1px solid var(--border-divider); padding-bottom: 6px;">
                    <span style="color: var(--text-muted);">Autenticación 2FA:</span>
                    <span class="status-indicator ok"><span class="dot ok"></span> Protegido (Gmail OTP)</span>
                </div>
                <div style="display: flex; justify-content: space-between;">
                    <span style="color: var(--text-muted);">Sesión por Inactividad:</span>
                    <span class="status-indicator ok"><span class="dot ok"></span> 15 min (Activo)</span>
                </div>
            </div>

            <button type="button" class="btn btn-outline" style="width: 100%;" id="btnCerrarPerfilModal2">Cerrar</button>
        </div>
    `;

    document.body.appendChild(backdrop);
    const cerrar = () => { backdrop.style.opacity = '0'; setTimeout(() => backdrop.remove(), 180); };
    document.getElementById('btnCerrarPerfilModal').addEventListener('click', cerrar);
    document.getElementById('btnCerrarPerfilModal2').addEventListener('click', cerrar);
}

function mostrarModalEmpresa() {
    let backdrop = document.getElementById('empresaModalBackdrop');
    if (backdrop) backdrop.remove();

    backdrop = document.createElement('div');
    backdrop.id = 'empresaModalBackdrop';
    backdrop.className = 'modal-backdrop';

    backdrop.innerHTML = `
        <div class="custom-confirm-card" style="max-width: 580px; width: 92%; padding: 24px; text-align: left; border-radius: 14px; box-shadow: 0 20px 40px rgba(0,0,0,0.25);">
            <!-- HEADER CON LOGO Y CIERRE -->
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; border-bottom: 1px solid var(--border-divider); padding-bottom: 12px;">
                <div style="display: flex; align-items: center; gap: 12px;">
                    <img src="img/Logo_detalles_import.png" alt="Logo D'Talles" style="width: 42px; height: 42px; border-radius: 50%; border: 2px solid var(--brand-gold); object-fit: cover;">
                    <div>
                        <div style="font-family: var(--font-brand); font-size: 16px; font-weight: 700; color: var(--text-heading); line-height: 1.2;">Configuración General &middot; D'Talles Import</div>
                        <div style="font-size: 11.5px; color: var(--text-muted); margin-top: 2px;">RUC 20602278043 &middot; Mesa Redonda, Lima</div>
                    </div>
                </div>
                <button type="button" id="btnCerrarEmpresaModal" style="background: none; border: none; font-size: 22px; color: var(--text-muted); cursor: pointer; padding: 0 4px; line-height: 1;">&times;</button>
            </div>

            <!-- PESTAÑAS DE CONFIGURACIÓN -->
            <div style="display: flex; gap: 6px; margin-bottom: 18px; border-bottom: 1px solid var(--border-card); padding-bottom: 8px;">
                <button type="button" class="tab-config-btn active" id="tabCfgEmpresa" onclick="cambiarTabConfig('empresa')" style="background: #0F172A; color: #FFF; border: none; border-radius: 6px; padding: 6px 14px; font-size: 12px; font-weight: 700; cursor: pointer;">Empresa & Sede</button>
                <button type="button" class="tab-config-btn" id="tabCfgTickets" onclick="cambiarTabConfig('tickets')" style="background: transparent; color: var(--text-muted); border: 1px solid var(--border-card); border-radius: 6px; padding: 6px 14px; font-size: 12px; font-weight: 600; cursor: pointer;">Ventas & Tickets</button>
                <button type="button" class="tab-config-btn" id="tabCfgSeguridad" onclick="cambiarTabConfig('seguridad')" style="background: transparent; color: var(--text-muted); border: 1px solid var(--border-card); border-radius: 6px; padding: 6px 14px; font-size: 12px; font-weight: 600; cursor: pointer;">Seguridad & Bitácora</button>
            </div>

            <!-- CONTENIDO TAB 1: EMPRESA -->
            <div id="cfgPanelEmpresa" style="display: block;">
                <div style="background: var(--bg-surface); border: 1px solid var(--border-card); border-radius: var(--radius-sm); padding: 14px 16px; margin-bottom: 16px; font-size: 12.5px;">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 8px; border-bottom: 1px solid var(--border-divider); padding-bottom: 6px;">
                        <span style="color: var(--text-muted);">Razón Social:</span>
                        <strong style="color: var(--text-heading);">D'TALLES IMPORT S.A.C.</strong>
                    </div>
                    <div style="display: flex; justify-content: space-between; margin-bottom: 8px; border-bottom: 1px solid var(--border-divider); padding-bottom: 6px;">
                        <span style="color: var(--text-muted);">Número de R.U.C.:</span>
                        <strong style="color: var(--text-heading); font-family: var(--font-mono);">20602278043</strong>
                    </div>
                    <div style="display: flex; justify-content: space-between; margin-bottom: 8px; border-bottom: 1px solid var(--border-divider); padding-bottom: 6px;">
                        <span style="color: var(--text-muted);">Dirección Fiscal:</span>
                        <span style="color: var(--text-heading); font-weight: 600;">Jr. Cusco 626, Mesa Redonda, Cercado de Lima</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; margin-bottom: 8px; border-bottom: 1px solid var(--border-divider); padding-bottom: 6px;">
                        <span style="color: var(--text-muted);">Giro Comercial:</span>
                        <span style="color: var(--text-heading); font-weight: 600;">Bazar, Menaje, Regalos y Novedades</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; margin-bottom: 8px; border-bottom: 1px solid var(--border-divider); padding-bottom: 6px;">
                        <span style="color: var(--text-muted);">Régimen Tributario:</span>
                        <span class="status-indicator ok"><span class="dot ok"></span> Régimen MYPE Tributario</span>
                    </div>
                    <div style="display: flex; justify-content: space-between;">
                        <span style="color: var(--text-muted);">Almacén Central:</span>
                        <strong style="color: var(--text-heading);">Almacén Central (Único)</strong>
                    </div>
                </div>
            </div>

            <!-- CONTENIDO TAB 2: VENTAS & TICKETS -->
            <div id="cfgPanelTickets" style="display: none;">
                <div style="background: var(--bg-surface); border: 1px solid var(--border-card); border-radius: var(--radius-sm); padding: 14px 16px; margin-bottom: 16px; font-size: 12.5px;">
                    <div style="margin-bottom: 12px;">
                        <label style="display: block; font-weight: 700; color: var(--text-heading); margin-bottom: 4px;">Formato de Impresión Predeterminado:</label>
                        <select id="cfgFormatoTicket" style="width: 100%; padding: 7px 10px; border: 1px solid var(--border-card); border-radius: 6px; font-size: 12.5px; background: #FFF;">
                            <option value="80mm" selected>Ticket Térmico 80mm (Estándar Punto de Venta)</option>
                            <option value="A4">Hoja Completa A4 (Facturación Corporativa)</option>
                        </select>
                    </div>
                    <div style="margin-bottom: 12px;">
                        <label style="display: block; font-weight: 700; color: var(--text-heading); margin-bottom: 4px;">Mensaje de Garantía al Pie del Ticket:</label>
                        <input type="text" id="cfgMensajeTicket" value="Cambios de mercadería solo con ticket físico dentro de 7 días. No se devuelve dinero." style="width: 100%; padding: 7px 10px; border: 1px solid var(--border-card); border-radius: 6px; font-size: 12px; outline: none;">
                    </div>
                    <div style="display: flex; gap: 10px;">
                        <div style="flex: 1;">
                            <label style="display: block; font-weight: 700; color: var(--text-heading); margin-bottom: 4px;">Tipo de Cambio SUNAT (USD):</label>
                            <input type="text" id="cfgTipoCambio" value="S/ 3.75" style="width: 100%; padding: 7px 10px; border: 1px solid var(--border-card); border-radius: 6px; font-size: 12px; font-family: var(--font-mono);">
                        </div>
                        <div style="flex: 1;">
                            <label style="display: block; font-weight: 700; color: var(--text-heading); margin-bottom: 4px;">Tasa IGV Oficial:</label>
                            <input type="text" value="18%" disabled style="width: 100%; padding: 7px 10px; border: 1px solid var(--border-card); border-radius: 6px; font-size: 12px; background: #F1F5F9; color: #64748B;">
                        </div>
                    </div>
                </div>
                <div style="text-align: right; margin-bottom: 12px;">
                    <button type="button" class="btn btn-primary" onclick="mostrarToast('Preferencias de ventas y tickets actualizadas correctamente.', 'success')" style="font-size: 12px; padding: 6px 14px;">Guardar Preferencias</button>
                </div>
            </div>

            <!-- CONTENIDO TAB 3: SEGURIDAD & BITÁCORA -->
            <div id="cfgPanelSeguridad" style="display: none;">
                <div style="background: var(--bg-surface); border: 1px solid var(--border-card); border-radius: var(--radius-sm); padding: 14px 16px; margin-bottom: 16px; font-size: 12.5px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                        <div>
                            <strong style="color: var(--text-heading); font-size: 13px;">Bitácora de Auditoría del Sistema</strong>
                            <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">Supervisión de operaciones de cajeros y administradores</div>
                        </div>
                        <a href="auditoria.html" class="btn btn-outline" style="font-size: 11.5px; padding: 5px 10px; text-decoration: none; display: inline-flex; align-items: center; gap: 4px;">
                            <span>Abrir Bitácora Completa</span> &rarr;
                        </a>
                    </div>
                    <div style="background: #FFF; border: 1px solid var(--border-card); border-radius: 6px; padding: 10px 12px; font-size: 11.5px; line-height: 1.6;">
                        <div style="color: #059669; font-weight: 600;">&bull; Apertura de Turno TUR-2026-0007 registrado (Fondo S/ 100.00)</div>
                        <div style="color: #0284C7; font-weight: 600;">&bull; Venta mostrador #NS-0042 confirmada por S/ 89.41</div>
                        <div style="color: #D97706; font-weight: 600;">&bull; Generación de Rótulo de Encomienda Shalom a Ica (Karina Mamani)</div>
                    </div>
                </div>
            </div>

            <!-- FOOTER -->
            <div style="display: flex; justify-content: flex-end; gap: 8px;">
                <button type="button" class="btn btn-gold" id="btnCerrarEmpresaModal2" style="padding: 8px 24px; font-size: 13px;">Cerrar</button>
            </div>
        </div>
    `;

    document.body.appendChild(backdrop);

    const cerrarModal = () => {
        backdrop.style.opacity = '0';
        setTimeout(() => backdrop.remove(), 180);
    };

    document.getElementById('btnCerrarEmpresaModal').addEventListener('click', cerrarModal);
    document.getElementById('btnCerrarEmpresaModal2').addEventListener('click', cerrarModal);
}

// Función para alternar pestañas del modal de configuración
window.cambiarTabConfig = function(tab) {
    const tabs = ['empresa', 'tickets', 'seguridad'];
    tabs.forEach(t => {
        const panel = document.getElementById('cfgPanel' + t.charAt(0).toUpperCase() + t.slice(1));
        const btn = document.getElementById('tabCfg' + t.charAt(0).toUpperCase() + t.slice(1));
        if (panel) panel.style.display = (t === tab) ? 'block' : 'none';
        if (btn) {
            if (t === tab) {
                btn.style.background = '#0F172A';
                btn.style.color = '#FFFFFF';
                btn.style.borderColor = 'transparent';
            } else {
                btn.style.background = 'transparent';
                btn.style.color = 'var(--text-muted)';
                btn.style.borderColor = 'var(--border-card)';
            }
        }
    });
};


// Toast flotante
function mostrarToast(mensaje, tipo = 'success') {
    let cont = document.getElementById('toastContainer');
    if (!cont) {
        cont = document.createElement('div');
        cont.id = 'toastContainer';
        cont.className = 'toast-container';
        document.body.appendChild(cont);
    }

    const toastClass = (tipo === 'danger' || tipo === 'error') ? 'error' : (tipo === 'warning' ? 'warning' : (tipo === 'info' ? 'info' : 'success'));
    const toast = document.createElement('div');
    toast.className = 'toast-alert ' + toastClass;
    toast.setAttribute('role', toastClass === 'error' ? 'alert' : 'status');
    let iconSvg = '';
    if (toastClass === 'success') {
        iconSvg = '<svg viewBox="0 0 24 24" class="dt-icon" data-dt-icon="check" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M20 6 9 17l-5-5" /></svg>';
    } else if (toastClass === 'warning') {
        iconSvg = '<svg viewBox="0 0 24 24" class="dt-icon" data-dt-icon="triangle-alert" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" /><path d="M12 9v4" /><path d="M12 17h.01" /></svg>';
    } else if (toastClass === 'info') {
        iconSvg = '<svg viewBox="0 0 24 24" class="dt-icon" data-dt-icon="info" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10" /><path d="M12 16v-4" /><path d="M12 8h.01" /></svg>';
    } else {
        iconSvg = '<svg viewBox="0 0 24 24" class="dt-icon" data-dt-icon="circle-alert" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10" /><line x1="12" x2="12" y1="8" y2="12" /><line x1="12" x2="12.01" y1="16" y2="16" /></svg>';
    }
    toast.innerHTML = '<span style="display:inline-flex;align-items:center;">' + iconSvg + '</span> <span>' + mensaje + '</span>';
    cont.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(10px)';
        setTimeout(() => toast.remove(), 300);
    }, 3200);
}

function mostrarNotificacion(mensaje, tipo = 'success') {
    mostrarToast(mensaje, tipo);
}

// ==========================================================================
// CATÁLOGO FOTOGRÁFICO REAL EXACTO PARA CADA PRODUCTO DE D'TALLES IMPORT
// ==========================================================================
const FOTOS_EXACTAS_PRODUCTOS = {
    // =========================================================================
    // FOTOS 100% REALES EXTRAÍDAS DIRECTAMENTE DEL EXCEL DE D'TALLES IMPORT
    // =========================================================================
    'KT22-322': 'img/productos/image77.jpeg',
    'KT22-323': 'img/productos/image76.jpeg',
    'PM-01': 'img/productos/image106.png',
    'PM-02': 'img/productos/image2.png',
    'PM-04': 'img/productos/image3.png',
    'PM-05': 'img/productos/image4.png',
    'PM-06': 'img/productos/image5.png',
    'PM-07': 'img/productos/image6.png',
    'PM-08': 'img/productos/image7.png',
    'PM-09': 'img/productos/image104.png',
    'PM-10': 'img/productos/image8.png',
    'PM-101': 'img/productos/image89.png',
    'PM-102': 'img/productos/image90.png',
    'PM-103': 'img/productos/image91.png',
    'PM-104': 'img/productos/image92.png',
    'PM-105': 'img/productos/image93.png',
    'PM-106': 'img/productos/image94.png',
    'PM-107': 'img/productos/image95.png',
    'PM-108': 'img/productos/image96.png',
    'PM-109': 'img/productos/image97.png',
    'PM-11': 'img/productos/image9.png',
    'PM-110': 'img/productos/image98.png',
    'PM-111': 'img/productos/image107.png',
    'PM-112': 'img/productos/image108.png',
    'PM-113': 'img/productos/image113.png',
    'PM-114': 'img/productos/image117.png',
    'PM-115': 'img/productos/image118.png',
    'PM-116': 'img/productos/image119.png',
    'PM-117': 'img/productos/image114.png',
    'PM-12': 'img/productos/image11.png',
    'PM-14': 'img/productos/image105.png',
    'PM-15': 'img/productos/image12.png',
    'PM-16': 'img/productos/image13.png',
    'PM-17': 'img/productos/image14.png',
    'PM-18': 'img/productos/image115.png',
    'PM-19': 'img/productos/image15.png',
    'PM-20': 'img/productos/image18.png',
    'PM-21': 'img/productos/image16.png',
    'PM-22': 'img/productos/image17.png',
    'PM-23': 'img/productos/image19.png',
    'PM-24': 'img/productos/image20.png',
    'PM-25': 'img/productos/image21.png',
    'PM-26': 'img/productos/image23.png',
    'PM-27': 'img/productos/image27.png',
    'PM-28': 'img/productos/image24.png',
    'PM-29': 'img/productos/image25.png',
    'PM-30': 'img/productos/image26.png',
    'PM-32': 'img/productos/image29.png',
    'PM-35': 'img/productos/image30.png',
    'PM-36': 'img/productos/image31.png',
    'PM-37': 'img/productos/image100.png',
    'PM-38': 'img/productos/image32.png',
    'PM-39': 'img/productos/image33.png',
    'PM-40': 'img/productos/image34.jpeg',
    'PM-41': 'img/productos/image63.jpeg',
    'PM-42': 'img/productos/image35.jpeg',
    'PM-43': 'img/productos/image36.jpeg',
    'PM-44': 'img/productos/image37.png',
    'PM-45': 'img/productos/image38.jpeg',
    'PM-46': 'img/productos/image39.jpeg',
    'PM-47': 'img/productos/image40.jpeg',
    'PM-48': 'img/productos/image41.jpeg',
    'PM-51': 'img/productos/image42.png',
    'PM-52': 'img/productos/image43.jpeg',
    'PM-53': 'img/productos/image44.jpeg',
    'PM-54': 'img/productos/image45.jpeg',
    'PM-55': 'img/productos/image46.jpeg',
    'PM-56': 'img/productos/image47.jpeg',
    'PM-57': 'img/productos/image48.jpeg',
    'PM-58': 'img/productos/image49.jpeg',
    'PM-59': 'img/productos/image50.jpeg',
    'PM-60': 'img/productos/image51.png',
    'PM-61': 'img/productos/image52.jpeg',
    'PM-63': 'img/productos/image102.png',
    'PM-64': 'img/productos/image53.jpeg',
    'PM-65': 'img/productos/image54.jpeg',
    'PM-66': 'img/productos/image55.jpeg',
    'PM-67': 'img/productos/image56.jpeg',
    'PM-68': 'img/productos/image57.jpeg',
    'PM-69': 'img/productos/image58.jpeg',
    'PM-70': 'img/productos/image59.jpeg',
    'PM-71': 'img/productos/image60.jpeg',
    'PM-72': 'img/productos/image61.jpeg',
    'PM-74': 'img/productos/image62.jpeg',
    'PM-75': 'img/productos/image116.png',
    'PM-76': 'img/productos/image65.png',
    'PM-77': 'img/productos/image66.png',
    'PM-78': 'img/productos/image67.png',
    'PM-79': 'img/productos/image68.png',
    'PM-80': 'img/productos/image69.png',
    'PM-81': 'img/productos/image71.png',
    'PM-82': 'img/productos/image72.png',
    'PM-84': 'img/productos/image73.png',
    'PM-85': 'img/productos/image74.png',
    'PM-86': 'img/productos/image75.png',
    'PM-88': 'img/productos/image70.png',
    'PM-91': 'img/productos/image80.png',
    'PM-92': 'img/productos/image81.png',
    'PM-94': 'img/productos/image82.png',
    'PM-95': 'img/productos/image83.png',
    'PM-96': 'img/productos/image84.png',
    'PM-97': 'img/productos/image85.png',
    'PM-98': 'img/productos/image86.png',
    'PM-120': 'img/productos/PM-120.png',
    'PM-121': 'img/productos/PM-121.png',
    'PM-122': 'img/productos/PM-122.png',
    'PM-123': 'img/productos/PM-123.png',
    'PM-124': 'img/productos/PM-124.png',
};

function obtenerFotoProductoURL(nombre = '', categoria = '', codigo = '') {
    const cod = (codigo || '').trim().toUpperCase();
    const n = (nombre || '').toLowerCase();
    const c = (categoria || '').toLowerCase();

    // 1. Coincidencia exacta por Código SKU
    if (cod && FOTOS_EXACTAS_PRODUCTOS[cod]) {
        return FOTOS_EXACTAS_PRODUCTOS[cod];
    }

    // 2. Coincidencia por Palabras Clave
    for (const [clave, url] of Object.entries(FOTOS_EXACTAS_PRODUCTOS)) {
        if (n.includes(clave.toLowerCase())) {
            return url;
        }
    }

    // 3. Coincidencia por Categoría
    if (c.includes('termo') || c.includes('botella')) {
        return 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=350&q=80';
    }
    if (c.includes('decoración') || c.includes('regalo')) {
        return 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=350&q=80';
    }
    if (c.includes('bar')) {
        return 'https://images.unsplash.com/photo-1541544741938-0af808871cc0?auto=format&fit=crop&w=350&q=80';
    }
    if (c.includes('bolso')) {
        return 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=350&q=80';
    }
    if (c.includes('organizador')) {
        return 'https://images.unsplash.com/photo-1584727638096-042c45049ebe?auto=format&fit=crop&w=350&q=80';
    }

    return 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=350&q=80';
}

function obtenerFotoProducto(codigo = '', categoria = '', nombre = '') {
    return obtenerFotoProductoURL(nombre, categoria, codigo);
}

// ==========================================================================
// FUNCIÓN UTILITARIA: CONVERSIÓN DE NÚMEROS A PALABRAS (ESTILO SUNAT / FACTURA)
// ==========================================================================
function convertirNumeroALetras(monto) {
    if (isNaN(monto) || monto === null || monto === undefined) return '';
    const num = Number(monto).toFixed(2);
    const [enteroStr, centavosStr] = num.split('.');
    let entero = parseInt(enteroStr, 10);

    const unidades = ['', 'UN', 'DOS', 'TRES', 'CUATRO', 'CINCO', 'SEIS', 'SIETE', 'OCHO', 'NUEVE'];
    const decenas10_19 = ['DIEZ', 'ONCE', 'DOCE', 'TRECE', 'CATORCE', 'QUINCE', 'DIECISÉIS', 'DIECISIETE', 'DIECIOCHO', 'DIECINUEVE'];
    const decenas = ['', '', 'VEINTE', 'TREINTA', 'CUARENTA', 'CINCUENTA', 'SESENTA', 'SETENTA', 'OCHENTA', 'NOVENTA'];
    const centenas = ['', 'CIENTO', 'DOSCIENTOS', 'TRESCIENTOS', 'CUATROCIENTOS', 'QUINIENTOS', 'SEISCIENTOS', 'SETECIENTOS', 'OCHOCIENTOS', 'NOVECIENTOS'];

    function convertirGrupo(n) {
        if (n === 0) return '';
        if (n === 100) return 'CIEN';
        let str = '';
        let c = Math.floor(n / 100);
        let d = Math.floor((n % 100) / 10);
        let u = n % 10;

        if (c > 0) str += centenas[c] + ' ';

        let resto = n % 100;
        if (resto >= 10 && resto <= 19) {
            str += decenas10_19[resto - 10] + ' ';
        } else if (resto >= 21 && resto <= 29) {
            str += 'VEINTI' + unidades[u] + ' ';
        } else {
            if (d > 0) str += decenas[d] + (u > 0 ? ' Y ' : ' ');
            if (u > 0) str += unidades[u] + ' ';
        }
        return str.trim();
    }

    if (entero === 0) {
        return `SON: CERO CON ${centavosStr}/100 SOLES`;
    }

    let resultado = '';
    let miles = Math.floor(entero / 1000);
    let restoMiles = entero % 1000;

    if (miles > 0) {
        if (miles === 1) resultado += 'MIL ';
        else resultado += convertirGrupo(miles) + ' MIL ';
    }
    if (restoMiles > 0) {
        resultado += convertirGrupo(restoMiles) + ' ';
    }

    return `SON: ${resultado.trim()} CON ${centavosStr}/100 SOLES`;
}

// ==========================================================================
// MOTOR DE EXPORTACIÓN A EXCEL CORPORATIVO (.XLS / ESTILO EJECUTIVO PROFESIONAL)
// ==========================================================================
function exportarTablaExcel(opciones = {}) {
    let nombreArchivo = 'Reporte_Dtalles_Import';
    let titulo = 'REPORTE CORPORATIVO DE GESTIÓN';
    let subtitulo = 'D\'Talles Import S.A.C. · RUC: 20602278043 · Almacén Central';
    let encabezados = [];
    let filas = [];
    let totales = null;

    if (typeof opciones === 'string') {
        nombreArchivo = arguments[0];
        encabezados = arguments[1] || [];
        filas = arguments[2] || [];
        titulo = String(nombreArchivo).replace(/_/g, ' ').toUpperCase();
    } else {
        nombreArchivo = opciones.nombreArchivo || nombreArchivo;
        titulo = opciones.titulo || titulo;
        subtitulo = opciones.subtitulo || subtitulo;
        encabezados = opciones.encabezados || [];
        filas = opciones.filas || [];
        totales = opciones.totales || null;
    }

    const fechaHoy = new Date();
    const fechaStr = fechaHoy.toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' }) + ' ' + fechaHoy.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', hour12: true });
    const colCount = Math.max(encabezados.length, 1);

    const html = `
        <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
        <head>
            <meta http-equiv="Content-Type" content="text/html; charset=utf-8">
            <!--[if gte mso 9]>
            <xml>
            <x:ExcelWorkbook>
                <x:ExcelWorksheets>
                    <x:ExcelWorksheet>
                        <x:Name>Reporte Oficial</x:Name>
                        <x:WorksheetOptions>
                            <x:DisplayGridlines/>
                        </x:WorksheetOptions>
                    </x:ExcelWorksheet>
                </x:ExcelWorksheets>
            </x:ExcelWorkbook>
            </xml>
            <![endif]-->
            <style>
                body { font-family: 'Segoe UI', Calibri, Arial, sans-serif; font-size: 10pt; color: #1E293B; }
                table { border-collapse: collapse; width: 100%; }
                .corp-brand { background-color: #1E293B; color: #FFFFFF; font-size: 13pt; font-weight: bold; padding: 10px 12px; border-bottom: 2px solid #2563EB; }
                .corp-info { background-color: #F8FAFC; color: #475569; font-size: 8.5pt; padding: 5px 12px; border-bottom: 1px solid #E2E8F0; }
                .doc-title { background-color: #F1F5F9; color: #0F172A; font-size: 10.5pt; font-weight: bold; padding: 8px 12px; border-bottom: 2px solid #CBD5E1; }
                .th-col { background-color: #1E293B; color: #FFFFFF; font-size: 9pt; font-weight: bold; text-align: center; border: 1px solid #334155; padding: 8px 10px; }
                .td-cell { border: 1px solid #CBD5E1; padding: 6px 10px; font-size: 9pt; vertical-align: middle; }
                .td-text { text-align: left; mso-number-format:"\\@"; }
                .td-center { text-align: center; mso-number-format:"\\@"; }
                .td-sku { text-align: center; font-weight: bold; mso-number-format:"\\@"; background-color: #F8FAFC; color: #1E293B; }
                .td-num { text-align: center; mso-number-format:"\\#\\,\\#\\#0"; }
                .td-currency { text-align: right; font-weight: 600; mso-number-format:"\"S/\"\\ #\\,\\#\\#0\\.00"; }
                .td-percent { text-align: right; font-weight: bold; color: #059669; }
                .tr-even { background-color: #F8FAFC; }
                .tr-total { background-color: #E2E8F0; font-weight: bold; font-size: 9.5pt; border-top: 2px solid #1E293B; border-bottom: 3px double #1E293B; }
                .footer-meta { font-size: 7.5pt; color: #64748B; font-style: italic; padding: 8px 0; }
            </style>
        </head>
        <body>
            <table>
                <!-- CABECERA CORPORATIVA FORMAL -->
                <tr>
                    <td colspan="${colCount}" class="corp-brand">D'TALLES IMPORT S.A.C. — SISTEMA DE GESTIÓN DE INVENTARIOS</td>
                </tr>
                <tr>
                    <td colspan="${colCount}" class="corp-info">R.U.C. 20602278043 &middot; Almacén Central &amp; Distribución &middot; Emisión: ${fechaStr}</td>
                </tr>
                <tr>
                    <td colspan="${colCount}" class="doc-title">${titulo}</td>
                </tr>
                <tr><td colspan="${colCount}" style="height: 6px;"></td></tr>

                <!-- ENCABEZADOS DE COLUMNAS -->
                <tr>
                    ${encabezados.map(h => `<th class="th-col">${h}</th>`).join('')}
                </tr>

                <!-- FILAS DE DATOS -->
                ${filas.map((fila, idx) => {
                    const rowClass = idx % 2 === 1 ? ' class="tr-even"' : '';
                    const cellsHtml = fila.map((celda, cIdx) => {
                        let cClass = 'td-cell td-text';
                        let valStr = String(celda === null || celda === undefined ? '' : celda);
                        
                        const colName = (encabezados[cIdx] || '').toLowerCase();
                        if (cIdx === 0 && (valStr.startsWith('PM-') || valStr.startsWith('KT') || valStr.startsWith('#'))) {
                            cClass = 'td-cell td-sku';
                        } else if (/^S\/\s?[\d,.]+$/.test(valStr) || (typeof celda === 'number' && (colName.includes('costo') || colName.includes('precio') || colName.includes('valor') || colName.includes('total') || colName.includes('utilidad') || colName.includes('monto') || colName.includes('impacto')))) {
                            cClass = 'td-cell td-currency';
                            if (typeof celda === 'number') valStr = `S/ ${celda.toFixed(2)}`;
                        } else if (/^\+?\d+(\.\d+)?%$/.test(valStr)) {
                            cClass = 'td-cell td-percent';
                        } else if (/^\d+\s?und\.?$/i.test(valStr) || (/^\d+$/.test(valStr) && (colName.includes('stock') || colName.includes('cant') || colName.includes('unid') || colName.includes('modelos') || colName.includes('skus')))) {
                            cClass = 'td-cell td-num';
                        } else if (valStr.includes('/') && valStr.includes(':')) {
                            cClass = 'td-cell td-center';
                        }
                        
                        return `<td class="${cClass}">${valStr}</td>`;
                    }).join('');

                    return `<tr${rowClass}>${cellsHtml}</tr>`;
                }).join('')}

                <!-- FILA DE TOTALES SI APLICA -->
                ${totales && totales.length > 0 ? `
                    <tr class="tr-total">
                        ${totales.map(t => `<td class="td-cell" style="font-weight: bold;">${t}</td>`).join('')}
                    </tr>
                ` : ''}

                <tr><td colspan="${colCount}" style="height: 10px;"></td></tr>
                <tr>
                    <td colspan="${colCount}" class="footer-meta">Reporte oficial generado automáticamente por el Sistema de Inventarios D'Talles Import S.A.C. Información protegida para control interno y auditoría contable.</td>
                </tr>
            </table>
        </body>
        </html>
    `;

    const blob = new Blob(['\uFEFF' + html], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${nombreArchivo}_${new Date().toISOString().slice(0,10)}.xls`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function exportarTablaCSV(nombreArchivo, encabezados, filas) {
    exportarTablaExcel({
        nombreArchivo: nombreArchivo,
        titulo: String(nombreArchivo).replace(/_/g, ' ').toUpperCase(),
        encabezados: encabezados,
        filas: filas
    });
}

// ==========================================================================
// MOTOR DE IMPRESIÓN Y GENERACIÓN DE DOCUMENTOS CORPORATIVOS (ESTILO SUNAT / FACTURACIÓN FORMAL)
// ==========================================================================
function imprimirDocumentoCorporativo(opciones = {}) {
    const {
        titulo = 'COMPROBANTE OFICIAL DE GESTIÓN',
        subtitulo = 'D\'Talles Import S.A.C. · Almacén Central',
        tipoDocumento = 'FACTURA ELECTRÓNICA',
        codigoDoc = 'F001-' + String(Math.floor(1000 + Math.random() * 9000)),
        usuarioEmisor = 'Administrador General',
        kpis = [],
        columnas = [],
        filas = [],
        notaPie = 'Representación impresa del Comprobante Electrónico emitido por el Sistema de Inventarios D\'Talles Import S.A.C. Validez para control contable, fiscal y auditoría tributaria.',
        mostrarFirmas = true,
        firmas = [
            { cargo: 'Emisor / Encargado de Despacho', nombre: 'Administrador D\'Talles' },
            { cargo: 'Receptor / Destinatario', nombre: 'Cliente / Filial Destino' },
            { cargo: 'V°B° Almacén Central & Control', nombre: 'Dirección de Operaciones' }
        ],
        contenidoExtraHtml = ''
    } = opciones;

    const fechaHoy = new Date();
    const fechaEmision = fechaHoy.toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const horaEmision = fechaHoy.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', hour12: true });

    // Extraer datos principales si vienen en KPIs
    let clienteVal = 'CLIENTES VARIOS / VENTA LOCAL';
    let rucDniVal = '00000000';
    let metodoPagoVal = 'CONTADO / EFECTIVO';
    let totalDocVal = 'S/ 0.00';
    let totalNum = 0;

    if (kpis && kpis.length > 0) {
        kpis.forEach(k => {
            const lbl = (k.label || '').toLowerCase();
            if (lbl.includes('cliente') || lbl.includes('solicitante') || lbl.includes('proveedor')) {
                clienteVal = k.val || clienteVal;
            } else if (lbl.includes('pago') || lbl.includes('modalidad')) {
                metodoPagoVal = k.val || metodoPagoVal;
            } else if (lbl.includes('total') || lbl.includes('monto')) {
                totalDocVal = k.val || totalDocVal;
                const matchNum = String(k.val).replace(/[^\d.]/g, '');
                if (matchNum) totalNum = parseFloat(matchNum) || 0;
            } else if (lbl.includes('ruc') || lbl.includes('dni')) {
                rucDniVal = k.val || rucDniVal;
            }
        });
    }

    // Calcular desglose IGV 18% para comprobantes de venta
    const subtotalGravado = totalNum > 0 ? (totalNum / 1.18) : 0;
    const igvMonto = totalNum > 0 ? (totalNum - subtotalGravado) : 0;
    const montoEnLetras = totalNum > 0 ? convertirNumeroALetras(totalNum) : 'SON: CERO CON 00/100 SOLES';

    // Generar tabla de items
    let tablaHtml = '';
    if (columnas && columnas.length > 0) {
        tablaHtml = `
            <table class="items-table">
                <thead>
                    <tr>
                        ${columnas.map((col, idx) => {
                            return `<th>${col}</th>`;
                        }).join('')}
                    </tr>
                </thead>
                <tbody>
                    ${filas.length > 0 ? filas.map((fila, idx) => `
                        <tr>
                            ${fila.map((celda, cIdx) => {
                                const colName = columnas[cIdx] || '';
                                const isRight = colName.includes('(S/)') || colName.includes('PRECIO') || colName.includes('SUBTOTAL') || colName.includes('TOTAL');
                                const isCenter = colName === 'SKU' || colName === 'ITEM' || colName === 'CANTIDAD' || colName === 'UNIDAD' || colName === 'U.M.';
                                const align = isRight ? 'right' : (isCenter ? 'center' : 'left');
                                return `<td style="text-align: ${align};">${celda}</td>`;
                            }).join('')}
                        </tr>
                    `).join('') : `
                        <tr><td colspan="${columnas.length}" style="text-align: center;">Sin registros para mostrar.</td></tr>
                    `}
                </tbody>
            </table>
        `;
    }
    
    // Bloque de Firmas
    let firmasHtml = '';
    if (mostrarFirmas && firmas.length > 0) {
        firmasHtml = `
            <div style="margin-top: 36px; margin-bottom: 14px; page-break-inside: avoid;">
                <div style="display: flex; justify-content: space-between; gap: 24px;">
                    ${firmas.map(f => `
                        <div style="flex: 1; text-align: center; border-top: 1.2px solid #64748B; padding-top: 6px;">
                            <div style="font-size: 8pt; font-weight: 700; color: #0F172A;">${f.nombre}</div>
                            <div style="font-size: 7pt; color: #64748B; text-transform: uppercase; margin-top: 1px;">${f.cargo}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    const docHtml = `
        <!DOCTYPE html>
        <html lang="es">
        <head>
            <meta charset="UTF-8">
            <title>${tipoDocumento} ${codigoDoc} - D'Talles</title>
            <style>
                @page { size: A4 portrait; margin: 15mm; }
                *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; color-adjust: exact !important; }
                body { font-family: Arial, Helvetica, sans-serif; background: #FFFFFF; color: #000000; font-size: 11px; line-height: 1.3; }
                .grid-header { display: grid; grid-template-columns: 1fr 280px; gap: 20px; margin-bottom: 20px; align-items: start; }
                .company-name { font-size: 16px; font-weight: bold; margin-bottom: 8px; }
                .company-info { font-size: 11px; margin-bottom: 3px; }
                .ruc-box { border: 1.5px solid #000; padding: 12px; text-align: center; }
                .ruc-box-ruc { font-size: 16px; font-weight: bold; margin-bottom: 8px; }
                .ruc-box-type { font-size: 14px; font-weight: bold; margin-bottom: 8px; }
                .ruc-box-num { font-size: 14px; }
                .info-table { width: 100%; margin-bottom: 15px; border-collapse: collapse; }
                .info-table td { padding: 2px 5px; vertical-align: top; }
                .info-lbl { width: 140px; font-weight: normal; }
                .items-table { width: 100%; border-collapse: collapse; margin-bottom: 15px; border: 1px solid #000; }
                .items-table th, .items-table td { border: 1px solid #000; padding: 5px; }
                .items-table th { background: #FFFFFF; font-weight: bold; text-align: center; font-size: 10px; }
                .totals-container { margin-left: auto; width: 300px; }
                .totals-row { display: flex; justify-content: space-between; padding: 2px 0; }
                .totals-lbl { text-align: left; }
                .totals-val { text-align: right; }
                .footer { margin-top: 30px; text-align: center; font-size: 10px; border-top: 1px solid #000; padding-top: 10px; }
            </style>
        </head>
        <body>
            <div class="grid-header">
                <div>
                    <div class="company-name">D'TALLES IMPORT S.A.C.</div>
                    <div class="company-info">Av. Principal N° 124 - Urb. San José, Ica - Perú</div>
                    <div class="company-info">LIMA - LIMA</div>
                </div>
                <div class="ruc-box">
                    <div class="ruc-box-ruc">RUC: 20602278043</div>
                    <div class="ruc-box-type">${tipoDocumento}</div>
                    <div class="ruc-box-num">${codigoDoc}</div>
                </div>
            </div>

            <table class="info-table">
                <tr><td class="info-lbl">Fecha de Emisión</td><td>: ${fechaEmision}</td></tr>
                <tr><td class="info-lbl">Señor(es)</td><td>: ${clienteVal}</td></tr>
                <tr><td class="info-lbl">RUC / DNI</td><td>: ${rucDniVal}</td></tr>
                <tr><td class="info-lbl">Dirección del Cliente</td><td>: ${rucDniVal.length === 11 ? 'LIMA - PERÚ' : '-'}</td></tr>
                <tr><td class="info-lbl">Tipo de Moneda</td><td>: SOLES</td></tr>
                <tr><td class="info-lbl">Observación</td><td>: Forma de pago: ${metodoPagoVal}</td></tr>
            </table>

            ${tablaHtml}
            
            <div style="margin-bottom: 15px; font-weight: normal;">
                Valor de Venta de Operaciones Gratuitas : S/ 0.00
            </div>

            <div style="margin-bottom: 15px; font-weight: normal;">
                SON: ${montoEnLetras}
            </div>

            <div class="totals-container">
                ${totalNum > 0 ? `
                <div class="totals-row"><span class="totals-lbl">Sub Total Ventas :</span><span class="totals-val">S/ ${subtotalGravado.toFixed(2)}</span></div>
                <div class="totals-row"><span class="totals-lbl">Anticipos :</span><span class="totals-val">S/ 0.00</span></div>
                <div class="totals-row"><span class="totals-lbl">Descuentos :</span><span class="totals-val">S/ 0.00</span></div>
                <div class="totals-row"><span class="totals-lbl">Valor Venta :</span><span class="totals-val">S/ ${subtotalGravado.toFixed(2)}</span></div>
                <div class="totals-row"><span class="totals-lbl">ISC :</span><span class="totals-val">S/ 0.00</span></div>
                <div class="totals-row"><span class="totals-lbl">IGV :</span><span class="totals-val">S/ ${igvMonto.toFixed(2)}</span></div>
                <div class="totals-row"><span class="totals-lbl">Otros Cargos :</span><span class="totals-val">S/ 0.00</span></div>
                <div class="totals-row"><span class="totals-lbl">Otros Tributos :</span><span class="totals-val">S/ 0.00</span></div>
                <div class="totals-row"><span class="totals-lbl">Monto de redondeo :</span><span class="totals-val">S/ 0.00</span></div>
                ` : ''}
                <div class="totals-row" style="font-weight: bold;"><span class="totals-lbl">Importe Total :</span><span class="totals-val">${totalDocVal}</span></div>
            </div>

            <div class="footer">
                Esta es una representación impresa de la ${tipoDocumento.toLowerCase()}, generada en el Sistema de SUNAT. Puede verificarla utilizando su clave SOL.
            </div>
        </body>
        </html>
    `;
    // Crear iframe invisible para impresión limpia y aislada
    let iframe = document.getElementById('iframeImpresionCorporativa');
    if (iframe) iframe.remove();

    iframe = document.createElement('iframe');
    iframe.id = 'iframeImpresionCorporativa';
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow.document;
    doc.open();
    doc.write(docHtml);
    doc.close();

    iframe.onload = () => {
        setTimeout(() => {
            iframe.contentWindow.focus();
            iframe.contentWindow.print();
        }, 250);
    };
}

// ==========================================================================
// SEGURIDAD: CIERRE AUTOMÁTICO DE SESIÓN POR INACTIVIDAD (15 MINUTOS)
// ==========================================================================
let temporizadorInactividad = null;
const TIEMPO_LIMITE_INACTIVIDAD = 15 * 60 * 1000; // 15 minutos

function reiniciarTemporizadorInactividad() {
    const path = window.location.pathname;
    if (path.endsWith('index.html') || path === '/' || path === '') {
        return;
    }
    clearTimeout(temporizadorInactividad);
    temporizadorInactividad = setTimeout(async () => {
        try {
            await fetch('/api/auth/logout', { method: 'POST' });
        } catch (e) {}
        mostrarAlerta({
            titulo: 'Sesión Expirada por Inactividad',
            mensaje: 'Por políticas de seguridad y protección de datos, tu sesión se ha cerrado automáticamente tras 15 minutos de inactividad.',
            tipo: 'warning',
            onOk: () => {
                window.location.href = 'index.html';
            }
        });
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 4000);
    }, TIEMPO_LIMITE_INACTIVIDAD);
}

['mousemove', 'keydown', 'mousedown', 'touchstart', 'scroll', 'click'].forEach(evento => {
    window.addEventListener(evento, reiniciarTemporizadorInactividad, { passive: true });
});
reiniciarTemporizadorInactividad();

// ==========================================================================
// BUSCADOR SPOTLIGHT GLOBAL (ESTILO ZOHO INVENTORY - ATAJO '/')
// ==========================================================================
function abrirSpotlightSearch() {
    let modal = document.getElementById('modalSpotlightSearch');
    if (modal) {
        modal.classList.add('active');
        const input = document.getElementById('inputSpotlight');
        if (input) {
            input.value = '';
            input.focus();
            renderSpotlightResultados('');
        }
        return;
    }

    modal = document.createElement('div');
    modal.id = 'modalSpotlightSearch';
    modal.className = 'modal-backdrop active';
    modal.style.zIndex = '9999';
    modal.innerHTML = `
        <div class="modal-card" style="max-width: 580px; padding: 0; overflow: hidden; border-radius: 14px; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.5);">
            <div style="display:flex; align-items:center; gap:12px; padding:14px 18px; border-bottom:1px solid #E2E8F0; background:#F8FAFC;">
                <svg viewBox="0 0 24 24" class="dt-icon" data-dt-icon="search" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
                <input type="text" id="inputSpotlight" placeholder="Buscar módulos, productos, clientes o acciones..." 
                    style="flex:1; border:none; background:transparent; font-size:15px; font-weight:500; color:#1E293B; outline:none;"
                    autocomplete="off">
                <kbd style="background:#E2E8F0; border:1px solid #CBD5E1; border-radius:4px; padding:2px 6px; font-size:11px; font-family:var(--font-mono); color:#64748B;">ESC</kbd>
            </div>
            <div id="spotlightResultados" style="max-height: 380px; overflow-y: auto; padding: 10px;">
                <!-- Resultados renderizados dinámicamente -->
            </div>
            <div style="display:flex; justify-content:space-between; align-items:center; padding:8px 16px; background:#F1F5F9; border-top:1px solid #E2E8F0; font-size:11px; color:#64748B;">
                <span>Navegar con <kbd style="background:#FFFFFF; border:1px solid #CBD5E1; padding:1px 4px; border-radius:3px;">&uarr;</kbd> <kbd style="background:#FFFFFF; border:1px solid #CBD5E1; padding:1px 4px; border-radius:3px;">&darr;</kbd></span>
                <span>Seleccionar con <kbd style="background:#FFFFFF; border:1px solid #CBD5E1; padding:1px 4px; border-radius:3px;">ENTER</kbd></span>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('active');
        }
    });

    const input = document.getElementById('inputSpotlight');
    input.addEventListener('input', (e) => {
        renderSpotlightResultados(e.target.value);
    });

    input.focus();
    renderSpotlightResultados('');
}

const RUTAS_SISTEMA_SPOTLIGHT = [
    { titulo: 'Dashboard Ejecutivo & KPIs', modulo: 'Inicio', url: 'dashboard.html', icono: 'layout-dashboard' },
    { titulo: 'Catálogo de Productos & SKUs', modulo: 'Artículos', url: 'inventario.html', icono: 'boxes' },
    { titulo: 'Familias & Categorías de Importación', modulo: 'Artículos', url: 'categorias.html?tab=categorias', icono: 'folder-tree' },
    { titulo: 'Control de Mermas & Roturas', modulo: 'Artículos', url: 'despachos.html?tab=mermas', icono: 'package-x' },
    { titulo: 'Requerimientos de Tiendas (SCORD)', modulo: 'Compras', url: 'requerimientos.html?vista=ingreso', icono: 'clipboard-list' },
    { titulo: 'Aprobación Gerencial de Pedidos', modulo: 'Compras', url: 'requerimientos.html?vista=revision', icono: 'clipboard-check' },
    { titulo: 'Directorio Proveedores & Multi-Bancos', modulo: 'Compras', url: 'proveedores.html', icono: 'truck' },
    { titulo: 'Recepción de Mercadería a Almacén', modulo: 'Compras', url: 'entradas.html', icono: 'package-plus' },
    { titulo: 'Punto de Venta Rápido (POS)', modulo: 'Ventas', url: 'salidas.html?tab=nueva', icono: 'shopping-bag' },
    { titulo: 'Facturas & Boletas Electrónicas SUNAT', modulo: 'Ventas', url: 'historial.html', icono: 'receipt-text' },
    
    
    { titulo: 'Kardex Valorizado NIC 2 (SUNAT 13.1)', modulo: 'Reportes', url: 'kardex.html', icono: 'notebook-tabs' },
    { titulo: 'Ranking de Más Vendidos & Rentabilidad', modulo: 'Reportes', url: 'rentabilidad.html', icono: 'chart-column' },
    { titulo: 'Alertas de Stock Mínimo & Quiebre', modulo: 'Reportes', url: 'despachos.html?tab=critico', icono: 'triangle-alert' },
    { titulo: 'Usuarios & Roles RBAC (27 Permisos)', modulo: 'Ajustes', url: 'usuarios.html', icono: 'shield-check' },
    { titulo: 'Configuración General', modulo: 'Ajustes', url: 'tablas-maestras.html', icono: 'settings' }
];

async function renderSpotlightResultados(query) {
    const contenedor = document.getElementById('spotlightResultados');
    if (!contenedor) return;

    const q = (query || '').toLowerCase().trim();
    const modulosFiltrados = RUTAS_SISTEMA_SPOTLIGHT.filter(r => 
        r.titulo.toLowerCase().includes(q) || r.modulo.toLowerCase().includes(q)
    );

    let html = '';

    if (modulosFiltrados.length > 0) {
        html += `<div style="font-size:11px; font-weight:700; color:#64748B; text-transform:uppercase; padding:6px 8px; letter-spacing:0.5px;">Módulos &amp; Herramientas</div>`;
        modulosFiltrados.slice(0, 6).forEach(r => {
            html += `
                <a href="${r.url}" class="spotlight-item" style="display:flex; align-items:center; justify-content:space-between; padding:9px 12px; border-radius:8px; text-decoration:none; color:#1E293B; transition:all 0.15s; margin-bottom:2px;"
                    onmouseover="this.style.background='#F1F5F9'" onmouseout="this.style.background='transparent'">
                    <div style="display:flex; align-items:center; gap:10px;">
                        <span class="dt-search-icon">${DTIcons.svg(r.icono,{size:20})}</span>
                        <div>
                            <div style="font-size:13px; font-weight:600; color:#0F172A;">${r.titulo}</div>
                            <div style="font-size:11px; color:#64748B;">Módulo ${r.modulo}</div>
                        </div>
                    </div>
                    <span style="font-size:11px; color:#0284C7; font-weight:600;">Ir &rarr;</span>
                </a>
            `;
        });
    }

    if (q.length >= 2) {
        try {
            const res = await fetch(`/api/productos?buscar=${encodeURIComponent(q)}&limite=4`);
            if (res.ok) {
                const prods = await res.json();
                const listaProds = Array.isArray(prods) ? prods : (prods.productos || []);
                if (listaProds.length > 0) {
                    html += `<div style="font-size:11px; font-weight:700; color:#64748B; text-transform:uppercase; padding:10px 8px 6px 8px; letter-spacing:0.5px;">Productos en Catálogo</div>`;
                    listaProds.forEach(p => {
                        html += `
                            <a href="inventario.html?buscar=${encodeURIComponent(p.codigo || p.nombre)}" class="spotlight-item" style="display:flex; align-items:center; justify-content:space-between; padding:8px 12px; border-radius:8px; text-decoration:none; color:#1E293B; transition:all 0.15s; margin-bottom:2px;"
                                onmouseover="this.style.background='#F1F5F9'" onmouseout="this.style.background='transparent'">
                                <div style="display:flex; align-items:center; gap:10px;">
                                    <span style="font-size:14px; font-family:var(--font-mono); font-weight:700; color:#0284C7; background:#E0F2FE; padding:2px 6px; border-radius:4px;">${p.codigo || 'SKU'}</span>
                                    <div>
                                        <div style="font-size:12.5px; font-weight:600; color:#0F172A;">${p.nombre}</div>
                                        <div style="font-size:11px; color:#64748B;">Stock: <strong>${p.stock || 0}</strong> &middot; Precio: S/ ${Number(p.precio_venta_general || p.precio_venta || 0).toFixed(2)}</div>
                                    </div>
                                </div>
                                <span style="font-size:11px; color:#0284C7; font-weight:600;">Ver &rarr;</span>
                            </a>
                        `;
                    });
                }
            }
        } catch (e) {}
    }

    if (!html) {
        html = `<div style="padding:24px; text-align:center; color:#94A3B8; font-size:13px;">No se encontraron resultados para "${q}"</div>`;
    }

    contenedor.innerHTML = html;
}

// Atajo global de teclado: Presionar 'Ctrl+K' o '/' para abrir Spotlight, o 'ESC' para cerrar
window.addEventListener('keydown', (e) => {
    if ((e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) ||
        ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault();
        abrirSpotlightSearch();
    } else if (e.key === 'Escape') {
        const modal = document.getElementById('modalSpotlightSearch');
        if (modal && modal.classList.contains('active')) {
            modal.classList.remove('active');
        }
    }
});

// ==========================================================================
// UTILIDADES SEGURAS ANTI-UNDEFINED & FORMATEO PROFESIONAL
// ==========================================================================
function safeText(val, fallback = '-') {
    if (val === undefined || val === null || val === 'undefined' || val === 'null' || val === 'NaN') {
        return fallback;
    }
    const str = String(val).trim();
    return str.length > 0 ? str : fallback;
}

function safeNumber(val, fallback = 0) {
    if (val === undefined || val === null || val === '') return fallback;
    const num = Number(val);
    return isNaN(num) ? fallback : num;
}

function safeMoney(val, fallback = 'S/ 0.00') {
    if (val === undefined || val === null || val === '') return fallback;
    const num = Number(val);
    if (isNaN(num)) return fallback;
    return 'S/ ' + num.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function safeDate(val, fallback = '-') {
    if (!val || val === 'undefined' || val === 'null') return fallback;
    try {
        const d = new Date(val);
        if (isNaN(d.getTime())) return fallback;
        return d.toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' });
    } catch (e) {
        return fallback;
    }
}

function safeDateTime(val, fallback = '-') {
    if (!val || val === 'undefined' || val === 'null') return fallback;
    try {
        const d = new Date(val);
        if (isNaN(d.getTime())) return fallback;
        return d.toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' }) + ' ' +
               d.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', hour12: true });
    } catch (e) {
        return fallback;
    }
}

// ==========================================================================
// GENERADOR NATIVO DE CÓDIGO DE BARRAS CODE-128 EN SVG (100% VECTORIAL)
// ==========================================================================
const _CODE128_PATTERNS = [
    '212222','222122','222221','121223','121322','131222','122213','122312','132212','221213',
    '221312','231212','112232','122132','122231','113222','123122','123221','223211','221132',
    '221231','213212','223112','312131','311222','321122','321221','312212','322112','322211',
    '212123','212321','232121','111323','131123','131321','112313','132113','132311','211313',
    '231113','231311','112133','112331','132131','113123','113321','133121','313121','211331',
    '231131','213113','213311','213131','311123','311321','331121','312113','312311','332111',
    '314111','221411','431111','111224','111422','121124','121421','141122','141221','112214',
    '112412','122114','122411','142112','142211','241211','221114','413111','241112','134111',
    '111242','121142','121241','114212','124112','124211','411212','421112','421211','212141',
    '214121','412121','111143','111341','131141','114113','114311','411113','411311','113141',
    '114131','311141','411131','211412','211214','211232','2331112'
];

function generarSvgCodigoBarras(textoOriginal, opciones = {}) {
    const texto = String(textoOriginal || '00000').trim();
    const alto = opciones.alto || 46;
    const anchoModulo = opciones.anchoModulo || 1.6;
    const incluirTexto = opciones.incluirTexto !== false;
    const colorBarras = opciones.colorBarras || '#0F172A';

    // Start Code B = 104
    const codigos = [104];
    let sumaCheck = 104;

    for (let i = 0; i < texto.length; i++) {
        const codeVal = texto.charCodeAt(i) - 32;
        const val = (codeVal >= 0 && codeVal <= 94) ? codeVal : 0;
        codigos.push(val);
        sumaCheck += val * (i + 1);
    }

    const checkDigit = sumaCheck % 103;
    codigos.push(checkDigit);
    codigos.push(106); // Stop Code

    // Convertir a secuencia de barras y espacios
    let patternTotal = '';
    codigos.forEach(c => {
        patternTotal += _CODE128_PATTERNS[c] || '212222';
    });

    let x = 10; // Margen izquierdo
    let rects = '';

    for (let i = 0; i < patternTotal.length; i++) {
        const width = parseInt(patternTotal[i], 10) * anchoModulo;
        const isBar = (i % 2 === 0);
        if (isBar) {
            rects += `<rect x="${x.toFixed(2)}" y="2" width="${width.toFixed(2)}" height="${alto}" fill="${colorBarras}" />`;
        }
        x += width;
    }

    const totalWidth = x + 10;
    const totalHeight = incluirTexto ? (alto + 18) : (alto + 4);

    const svg = `
        <svg data-dt-keep="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalWidth.toFixed(0)} ${totalHeight}" style="max-width:100%; height:auto; display:block; margin:0 auto;">
            <rect width="100%" height="100%" fill="#FFFFFF" rx="4"/>
            ${rects}
            ${incluirTexto ? `<text x="${(totalWidth / 2).toFixed(0)}" y="${alto + 14}" font-family="monospace" font-size="11" font-weight="700" fill="#1E293B" text-anchor="middle" letter-spacing="1.5">${texto}</text>` : ''}
        </svg>
    `;

    return svg;
}

// ==========================================================================
// IMPRESIÓN CORPORATIVA DE ETIQUETAS Y STICKERS CON CÓDIGO DE BARRAS
// ==========================================================================
function imprimirEtiquetasCodigoBarras(productos, opciones = {}) {
    const lista = Array.isArray(productos) ? productos : [productos];
    if (lista.length === 0) {
        mostrarToast('No hay productos seleccionados para imprimir etiquetas.', 'error');
        return;
    }

    const copiasPorItem = opciones.copias || 1;
    const formato = opciones.formato || 'A4_GRID'; // 'A4_GRID' (3x8 = 24 etiquetas) o 'INDIVIDUAL'

    let stickersHtml = '';
    lista.forEach(prod => {
        const codigo = prod.codigo_barra || prod.codigo || 'PROD-000';
        const nombre = (prod.nombre || 'Artículo de Bazar').slice(0, 32);
        const precio = Number(prod.precio_venta_general || prod.precio || 0).toFixed(2);
        const svgBarcode = generarSvgCodigoBarras(codigo, { alto: 34, anchoModulo: 1.25, incluirTexto: true });

        for (let c = 0; c < copiasPorItem; c++) {
            stickersHtml += `
                <div class="barcode-sticker-card">
                    <div class="sticker-brand">
                        <img src="img/Logo_detalles_import.png" alt="D'Talles" style="height:14px; object-fit:contain;" onerror="this.style.display='none'">
                        <span>D'TALLES IMPORT</span>
                    </div>
                    <div class="sticker-prod-name" title="${prod.nombre}">${nombre}</div>
                    <div class="sticker-barcode-box">
                        ${svgBarcode}
                    </div>
                    <div class="sticker-footer-row">
                        <span class="sticker-sku">${prod.codigo || codigo}</span>
                        <span class="sticker-price">S/ ${precio}</span>
                    </div>
                </div>
            `;
        }
    });

    const printDoc = `
        <!DOCTYPE html>
        <html lang="es">
        <head>
            <meta charset="UTF-8">
            <title>Impresión de Etiquetas con Código de Barras &middot; D'Talles Import</title>
            <style>
                * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
                body { background: #F8FAFC; padding: 15px; color: #0F172A; }
                .sticker-sheet-grid {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 8px;
                    width: 100%;
                    max-width: 210mm;
                    margin: 0 auto;
                }
                .barcode-sticker-card {
                    background: #FFFFFF;
                    border: 1px dashed #CBD5E1;
                    border-radius: 6px;
                    padding: 8px 10px;
                    text-align: center;
                    page-break-inside: avoid;
                    display: flex;
                    flex-direction: column;
                    justify-content: space-between;
                    min-height: 105px;
                }
                .sticker-brand {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 5px;
                    font-size: 8pt;
                    font-weight: 800;
                    color: #1E293B;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                    border-bottom: 1px solid #F1F5F9;
                    padding-bottom: 3px;
                    margin-bottom: 4px;
                }
                .sticker-prod-name {
                    font-size: 8.5pt;
                    font-weight: 700;
                    color: #0F172A;
                    line-height: 1.15;
                    height: 22px;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                    margin-bottom: 3px;
                }
                .sticker-barcode-box {
                    margin: 2px 0;
                    display: flex;
                    justify-content: center;
                }
                .sticker-barcode-box svg {
                    max-height: 48px;
                    width: 100%;
                }
                .sticker-footer-row {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-top: 4px;
                    padding-top: 3px;
                    border-top: 1px solid #F1F5F9;
                }
                .sticker-sku {
                    font-size: 7.5pt;
                    font-family: monospace;
                    font-weight: 700;
                    color: #475569;
                    background: #F1F5F9;
                    padding: 1px 4px;
                    border-radius: 3px;
                }
                .sticker-price {
                    font-size: 10pt;
                    font-family: monospace;
                    font-weight: 800;
                    color: #0F172A;
                }
                @media print {
                    body { background: #FFFFFF; padding: 0; }
                    .sticker-sheet-grid { max-width: 100%; gap: 4mm; }
                    .barcode-sticker-card { border: 1px dashed #94A3B8; box-shadow: none; }
                    @page { size: A4 portrait; margin: 10mm; }
                }
            </style>
        </head>
        <body>
            <div class="sticker-sheet-grid">
                ${stickersHtml}
            </div>
        </body>
        </html>
    `;

    let iframe = document.getElementById('iframeBarcodePrint');
    if (iframe) iframe.remove();

    iframe = document.createElement('iframe');
    iframe.id = 'iframeBarcodePrint';
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow.document;
    doc.open();
    doc.write(printDoc);
    doc.close();

    iframe.onload = () => {
        setTimeout(() => {
            iframe.contentWindow.focus();
            iframe.contentWindow.print();
        }, 300);
    };
}
