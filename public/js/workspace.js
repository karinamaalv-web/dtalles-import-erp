/* Presentation only. Existing auth, permissions, APIs and transaction handlers remain in common.js. */
(() => {
'use strict';
const q = (s, root=document) => root.querySelector(s);
const qa = (s, root=document) => [...root.querySelectorAll(s)];
const mobile = window.matchMedia('(max-width:1023px)');
const titles = {
 'dashboard.html':'Dashboard ejecutivo','auditoria.html':'Bitácora de auditoría','inventario.html':'Inventario','entradas.html':'Entradas',
 'salidas.html':'Salidas y ventas','categorias.html':'Categorías','proveedores.html':'Proveedores',
 'alertas-stock.html':'Alertas de stock','kardex.html':'Kardex','historial.html':'Historial',
 'unidades.html':'Unidades','marcas.html':'Marcas','usuarios.html':'Usuarios'
};
let queued=false, navTrigger=null, dialogSequence=0;
const modalStates=new Map();
const focusable='a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),[tabindex="0"]';
const visible = el => el.isConnected && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
function closeNav() {
 document.body.classList.remove('ui-navigation-open');
 const btn=q('#uiMenuButton'), sidebar=q('#sidebar'), main=q('.main-wrapper');
 if(btn) btn.setAttribute('aria-expanded','false');
 if(sidebar) sidebar.inert=mobile.matches;
 if(main) main.inert=false;
 if(navTrigger && visible(navTrigger)) navTrigger.focus();
}
function openNav() {
 const sidebar=q('#sidebar');
 if(!sidebar) return;
 navTrigger=document.activeElement;
 sidebar.inert=false;
 document.body.classList.add('ui-navigation-open');
 q('#uiMenuButton')?.setAttribute('aria-expanded','true');
 const main=q('.main-wrapper'); if(main) main.inert=true;
 q('.ui-nav-close',sidebar)?.focus();
}
function setupNavigation() {
 const sidebar=q('#sidebar'), topbar=q('#topbar');
 if(!sidebar || !q('.sidebar-nav',sidebar)) return;
 const header=q('.sidebar-header',sidebar);
 if(header && !q('.ui-brand-name',header)) {
  if(!q('img',header)) {
   const box=document.createElement('span');box.className='sidebar-logo-box';
   box.innerHTML='<img src="img/Logo_detalles_import.png" alt="D\'Talles Import" class="sidebar-logo-img">';
   header.append(box);
  }
  const brand=document.createElement('div');brand.className='ui-brand-name';
  brand.innerHTML="D'Talles Import<span class=\"ui-brand-caption\">Gestión de inventario</span>";
  header.append(brand);
  const close=document.createElement('button');close.className='ui-nav-close';close.type='button';
  close.setAttribute('aria-label','Cerrar navegación');close.textContent='×';close.addEventListener('click',closeNav);header.append(close);
 }
 qa('.zoho-nav-item',sidebar).forEach((item,index)=>{
  if(item.dataset.uiReady) return;
  const popover=q('.zoho-popover',item);
  if(!popover) return;
  const old=q('.zoho-nav-btn',item);
  const originalLabel=old ? q('.zoho-label',old)?.textContent.trim() : '';
  const names={Inicio:'Inicio',Artículos:'Productos',Compras:'Compras',Ventas:'Ventas',Clientes:'Clientes',Créditos:'Créditos',Finanzas:'Finanzas y ajustes',Informes:'Reportes',Ajustes:'Administración'};
  const groupTitle=q('.zoho-popover-title',item)?.textContent || '';
  const label=names[originalLabel] || (/Artículos|Catálogo/.test(groupTitle) ? 'Productos' : /Gu|Log/.test(groupTitle) ? 'Logística' : 'Módulos');
  const button=document.createElement('button');button.type='button';button.className=old?.className || 'zoho-nav-btn';
  const icon=q('.zoho-icon',item)?.cloneNode(true);
  if(icon) button.append(icon);
  else button.insertAdjacentHTML('afterbegin','<span class="zoho-icon"><svg viewBox="0 0 24 24" class="dt-icon" data-dt-icon="truck" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" /><path d="M15 18H9" /><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14" /><circle cx="17" cy="18" r="2" /><circle cx="7" cy="18" r="2" /></svg></span>');
  const text=document.createElement('span');text.className='zoho-label';text.textContent=label;button.append(text);
  button.insertAdjacentHTML('beforeend','<svg class="ui-nav-chevron dt-icon" viewBox="0 0 24 24" data-dt-icon="chevron-right" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m9 18 6-6-6-6" /></svg>');
  if(old) old.replaceWith(button);else item.prepend(button);
  popover.id='uiNavGroup'+index;button.setAttribute('aria-controls',popover.id);
  const active=!!q('.zoho-popover-item.active',item);
  // item.classList.toggle('is-open',active);
  button.setAttribute('aria-expanded',String(active));
  button.addEventListener('click',()=>{
     qa('.zoho-nav-item', sidebar).forEach(i => { if(i !== item) { i.classList.remove('is-open'); const b=q('.zoho-nav-btn',i); if(b) b.setAttribute('aria-expanded','false'); } });
     const open=!item.classList.contains('is-open');
     item.classList.toggle('is-open',open);button.setAttribute('aria-expanded',String(open));
    });
  qa('.zoho-popover-item.active',item).forEach(a=>a.setAttribute('aria-current','page'));
  qa('.zoho-popover-item',item).forEach(a=>a.addEventListener('click',()=>{if(mobile.matches)closeNav();}));
  const linkLabels={'dashboard.html':'Dashboard ejecutivo','alertas-stock.html':'Alertas de stock','auditoria.html':'Bitácora de auditoría','categorias.html':'Categorías y familias','unidades.html':'Unidades de medida','marcas.html':'Marcas','mermas.html':'Control de mermas','entradas.html':'Entradas de mercadería','proveedores.html':'Proveedores','salidas.html':'Salidas y punto de venta'};
  qa('.zoho-popover-item',item).forEach(a=>{const text=q('.item-text',a);if(text&&linkLabels[a.getAttribute('href')])text.textContent=linkLabels[a.getAttribute('href')];});
  item.dataset.uiReady='true';
 });
 const nav=q('nav',sidebar);if(nav)nav.setAttribute('aria-label','Módulos del sistema');
 [['.btn-sidebar-gear','Configuración'],['.btn-sidebar-logout','Cerrar sesión']].forEach(([selector,label])=>{
  const btn=q(selector,sidebar);if(btn&&!q('.ui-footer-label',btn)){const t=document.createElement('span');t.className='ui-footer-label';t.textContent=label;btn.append(t);}
 });
 if(topbar && q('.topbar-left',topbar) && !q('#uiMenuButton')) {
  const left=q('.topbar-left',topbar);
  left.innerHTML='<button type="button" class="ui-menu-button" id="uiMenuButton" aria-label="Abrir navegación" aria-controls="sidebar" aria-expanded="false"><svg viewBox="0 0 24 24" class="dt-icon" data-dt-icon="menu" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><line x1="4" x2="20" y1="12" y2="12" /><line x1="4" x2="20" y1="6" y2="6" /><line x1="4" x2="20" y1="18" y2="18" /></svg></button><div class="ui-context"><span>Operaciones &nbsp;/&nbsp; </span><strong></strong></div>';
  q('.ui-context strong',left).textContent=titles[location.pathname.split('/').pop()] || document.title.split('·')[0].trim();
  q('#uiMenuButton').addEventListener('click',openNav);
 }
 if(!q('#uiNavBackdrop')) {
  const backdrop=document.createElement('button');backdrop.type='button';backdrop.className='ui-nav-backdrop';
  backdrop.id='uiNavBackdrop';backdrop.setAttribute('aria-label','Cerrar navegación');
  backdrop.tabIndex=-1;backdrop.addEventListener('click',closeNav);document.body.append(backdrop);
 }
 sidebar.inert=mobile.matches&&!document.body.classList.contains('ui-navigation-open');
}
function setupTables() {
 qa('.content-area table,.modal-dialog table,.modal-overlay table').forEach(table=>{
  if(!q('thead',table)) return;
  table.classList.add('ui-data-table');
  const parent=table.parentElement;
  if(!parent.classList.contains('ui-table-scroll')) {
   if(parent.children.length===1 || parent.style.overflowX==='auto') parent.classList.add('ui-table-scroll');
   else {const scroll=document.createElement('div');scroll.className='ui-table-scroll';table.before(scroll);scroll.append(table);}
  }
  const scroll=table.parentElement;
  scroll.tabIndex=0;scroll.setAttribute('role','region');
  scroll.setAttribute('aria-label','Tabla: usa desplazamiento horizontal para consultar todas las columnas');
  const headers=qa('thead tr:last-child th',table);
  headers.forEach((th,index)=>{
   th.setAttribute('scope','col');
   const text=th.textContent.trim();
   const numeric=/^stock(?:\s|$)|^mínimo$|cantidad|unidades|costo|precio|margen|saldo|importe|monto|total|stock físico|stock actual|stock mín|sugerido|faltante|inversión/i.test(text)&&!/estado|tipo|fecha|artículo|producto/i.test(text);
   if(numeric) th.classList.add('ui-numeric-cell');
   if(/acci[oó]n(?:es)?|operaciones/i.test(text))th.classList.add('ui-actions-cell');
   qa('tbody tr',table).forEach(row=>{
    if(row.cells.length!==headers.length)return;
    const td=row.cells[index];if(numeric)td.classList.add('ui-numeric-cell');
    if(/artículo|producto|descripción/i.test(text))td.classList.add('ui-product-cell');
    if(/acci[oó]n(?:es)?|operaciones/i.test(text))td.classList.add('ui-actions-cell');
   });
  });
 });
 qa('.inv-page-btn').forEach(btn=>{
  const text=btn.textContent.trim();
  if(text==='<')btn.setAttribute('aria-label','Página anterior');
  else if(text==='>')btn.setAttribute('aria-label','Página siguiente');
  else btn.setAttribute('aria-label','Página '+text);
  btn.disabled=btn.classList.contains('disabled');
  if(btn.classList.contains('active'))btn.setAttribute('aria-current','page');
 });
 qa('#chkSelectAll,.row-chk-item').forEach(el=>{
  if(!el.hasAttribute('aria-label'))el.setAttribute('aria-label',el.id==='chkSelectAll'?'Seleccionar productos de esta página':'Seleccionar producto');
 });
 qa('.inv-view-btn').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.classList.contains('active'))));
}
function validationMessage(input) {
 const label= input.labels?.[0]?.textContent.replace('*','').trim() || 'Este campo';
 if(input.validity.valueMissing)return 'Completa '+label.toLowerCase()+'.';
 if(input.validity.typeMismatch)return input.type==='email'?'Escribe un correo electrónico válido.':'Revisa el formato de este campo.';
 if(input.validity.rangeUnderflow)return 'El valor mínimo permitido es '+input.min+'.';
 if(input.validity.rangeOverflow)return 'El valor máximo permitido es '+input.max+'.';
 if(input.validity.stepMismatch)return 'Revisa la cantidad o los decimales permitidos.';
 return input.validationMessage || 'Revisa este campo.';
}
function setupForms() {
 qa('form').forEach(form=>{
  if(form.dataset.uiReady)return;
  qa('label',form).forEach(label=>{
   if(label.htmlFor)return;
   const input=q('input:not([type=hidden]),select,textarea',label.parentElement);
   if(input?.id) label.htmlFor=input.id;
  });
  qa('[style*="grid-template-columns"]',form).forEach(el=>el.classList.add('ui-field-grid'));
  form.addEventListener('invalid',event=>{
   const input=event.target;if(!input.id)return;
   let error=document.getElementById(input.id+'UiError');
   if(!error){error=document.createElement('p');error.id=input.id+'UiError';error.className='ui-field-error';error.setAttribute('aria-live','polite');input.after(error);}
   error.textContent=validationMessage(input);input.setAttribute('aria-invalid','true');
   const ids=(input.getAttribute('aria-describedby')||'').split(' ').filter(Boolean);
   if(!ids.includes(error.id))input.setAttribute('aria-describedby',[...ids,error.id].join(' '));
  },true);
  form.addEventListener('input',event=>{
   const input=event.target;
   if(input.validity?.valid){input.removeAttribute('aria-invalid');const error=document.getElementById(input.id+'UiError');if(error)error.textContent='';}
  });
  form.addEventListener('reset',()=>qa('[aria-invalid]',form).forEach(input=>{
   input.removeAttribute('aria-invalid');const error=document.getElementById(input.id+'UiError');if(error)error.textContent='';
  }));
  form.dataset.uiReady='true';
 });
 qa('button[title],a[title]').forEach(btn=>{
  if(!btn.hasAttribute('aria-label') && !btn.textContent.trim())btn.setAttribute('aria-label',btn.title);
 });
 qa('.modal-dialog-header button,.modal-header button,.modal-overlay button').forEach(btn=>{
  if(btn.textContent.trim()==='×')btn.setAttribute('aria-label','Cerrar ventana');
 });
 qa('.toast-alert').forEach(toast=>{toast.setAttribute('role',toast.classList.contains('error')?'alert':'status');});
}
function setupModals() {
 const overlays=qa('.modal-backdrop,.modal-overlay');
 overlays.forEach(el=>{
  const open=visible(el);
  if(!modalStates.has(el)) {
   modalStates.set(el,{open:false,focus:null});
   new MutationObserver(queue).observe(el,{attributes:true,attributeFilter:['style','class']});
  }
  const state=modalStates.get(el);
  if(open&&!state.open) {
   state.focus=document.activeElement;
   const dialog=q('.modal-dialog,.modal-card,.modal-box-modern,.custom-confirm-card',el)||el;
   dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');
   const heading=q('.modal-dialog-title,.modal-title,.custom-confirm-title',el);
   if(heading) {if(!heading.id)heading.id='uiDialogTitle'+(++dialogSequence);dialog.setAttribute('aria-labelledby',heading.id);}
   else dialog.setAttribute('aria-label',q('form',el)?'Formulario de operación':'Ventana del sistema');
   requestAnimationFrame(()=>{if(visible(el)){const first=qa(focusable,el).find(visible);if(first)first.focus();}});
  }
  if(!open&&state.open&&state.focus?.isConnected)state.focus.focus();
  state.open=open;
 });
 for(const [el,state] of modalStates)if(!el.isConnected){if(state.open&&state.focus?.isConnected)state.focus.focus();modalStates.delete(el);}
}

/* Normalize legacy inline presentation without changing data or event handlers. */
const presentationSeen=new WeakSet();
function setupPresentation(){
 qa('.app-container *, .modal-overlay *, .modal-backdrop *').forEach(el=>{
  if(presentationSeen.has(el)||el.namespaceURI!=='http://www.w3.org/1999/xhtml'||el.matches('script,style,link,canvas,iframe')||el.closest('#ticketTermico80mm,#printableRotuloArea,#proformaPaperPrint,.receipt-paper,[data-dt-keep]'))return;
  presentationSeen.add(el);
  const hasText=[...el.childNodes].some(node=>node.nodeType===Node.TEXT_NODE&&node.textContent.trim());
  const isSurface=el.matches('[class*="card"],[class*="panel"],[class*="kpi"],[class*="toolbar"],[class*="filter"],[style*="gradient"]');
  if(!hasText&&!isSurface)return;
  const style=getComputedStyle(el);
  if(hasText&&parseFloat(style.fontSize)<13)el.classList.add('dt-small-text');
  if(isSurface&&/gradient/.test(style.backgroundImage)){
   el.classList.add('dt-flat-surface');
   const rgb=style.color.match(/\d+/g)||[];
   el.classList.add(Number(rgb[0])>210&&Number(rgb[1])>210&&Number(rgb[2])>210?'dt-dark-surface':'dt-light-surface');
  }else if(isSurface&&(parseFloat(style.borderRadius)>8||style.boxShadow!=='none')){
   el.classList.add('dt-flat-surface');
  }
 });
}

function refresh() {
 queued=false;
 if(!q('.app-container'))return;
 setupNavigation();setupTables();setupForms();setupModals();setupPresentation();
}
function queue(){if(!queued){queued=true;requestAnimationFrame(refresh);}}
function init() {
 if(!q('.app-container'))return;
 const main=q('.content-area');
 if(main&&!main.id)main.id='mainContent';
 if(main){main.tabIndex=-1;const skip=document.createElement('a');skip.className='ui-skip-link';skip.href='#'+main.id;skip.textContent='Ir al contenido';document.body.prepend(skip);}
 new MutationObserver(queue).observe(document.body,{childList:true,subtree:true});
 refresh();
}
document.addEventListener('keydown',event=>{
 const openModals=[...modalStates].filter(([el,state])=>state.open&&visible(el)).sort((a,b)=>(Number(getComputedStyle(a[0]).zIndex)||0)-(Number(getComputedStyle(b[0]).zIndex)||0));
 const overlay=openModals.at(-1)?.[0];
 const navOpen=mobile.matches&&document.body.classList.contains('ui-navigation-open');
 if(event.key==='Escape') {
  if(overlay) {
   const close=qa('button',overlay).find(btn=>visible(btn)&&(/cerrar/i.test(btn.getAttribute('onclick')||'')||/Cerrar ventana|cancelar/i.test((btn.getAttribute('aria-label')||'')+' '+btn.textContent)));
   if(close){event.preventDefault();close.click();}
  }else if(navOpen){event.preventDefault();closeNav();}
 }
 if(event.key==='Tab'&&(overlay||navOpen)) {
  const container=overlay||q('#sidebar'), items=qa(focusable,container).filter(visible);
  if(!items.length)return;
  const first=items[0],last=items.at(-1);
  if(event.shiftKey&&(document.activeElement===first||!container.contains(document.activeElement))){event.preventDefault();last.focus();}
  else if(!event.shiftKey&&(document.activeElement===last||!container.contains(document.activeElement))){event.preventDefault();first.focus();}
 }
});
mobile.addEventListener('change',closeNav);
window.DTWorkspace={refresh:queue};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
