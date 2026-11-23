/* Isolated UI review: mock API by default; DT_REVIEW_REAL=1 reads SELECT-only MySQL snapshots. No server.js, scheduler, emails or API writes. */
const fs=require('fs'),path=require('path'),os=require('os'),{spawn}=require('child_process'),express=require('express');
const WebSocket=require('C:/Users/HP/AppData/Roaming/npm/node_modules/firebase-tools/node_modules/ws');
const realMode=process.env.DT_REVIEW_REAL==='1',honestMode=process.env.DT_REVIEW_HONEST==='1';
const publicDir=path.resolve('public'),outputDir=path.resolve('.design-review',realMode?'real':honestMode?'honesty':'');
fs.mkdirSync(outputDir,{recursive:true});
const profileDir=fs.mkdtempSync(path.join(os.tmpdir(),'dtalles-browser-'));
const report={checks:[],exceptions:[],requests:[],unknownApis:[],limitations:realMode?['Preview authentication; operational data read with SELECT only. No real transactions or emails.','Notification history is held in the live email service memory and unavailable to this isolated preview.']:['API/auth mocked; no MySQL, emails or real transactions.'],designFindings:[]};
const liveCdn=realMode||process.env.DT_REVIEW_CDN==='1';
let realData={},mockCreditData=[];
let mode='normal',browser,socket,server,sequence=0;
const pending=new Map(),delay=ms=>new Promise(r=>setTimeout(r,ms));
const check=(ok,name,detail)=>{report.checks.push({ok:!!ok,name,detail});console.log((ok?'PASS ':'FAIL ')+name);};
const products=Array.from({length:24},(_,i)=>({id:i+1,codigo:`PREVIEW-${String(i+1).padStart(3,'0')}`,codigo_barra:`775000000${String(i+1).padStart(4,'0')}`,nombre:`Producto de prueba ${String(i+1).padStart(2,'0')}`,categoria_id:i%2+1,categoria_nombre:i%2?'Decoración':'Hogar',costo:i+2,precio:i+5,stock:[0,2,5,1][i]??20+i,stock_minimo:[3,3,5,0][i]??3,estado:1}));
const categories=[1,2].map(id=>{const ps=products.filter(p=>p.categoria_id===id);return{id,nombre:id===1?'Hogar':'Decoración',descripcion:'Prueba',total_productos:ps.length,stock_total:ps.reduce((s,p)=>s+p.stock,0),valor_total:ps.reduce((s,p)=>s+p.stock*p.costo,0)};});
const suppliers=[{id:1,razon_social:'Proveedor de prueba SAC',ruc:'20100000001',contacto:'Contacto de prueba',telefono:'900000001',correo:'prueba@example.invalid',direccion:'Dirección de prueba',estado:1}];
const date=new Date().toISOString();
const movements=[{id:1,producto_id:2,producto_nombre:products[1].nombre,producto_codigo:products[1].codigo,tipo:'Entrada',motivo:'Factura PRUEBA-001 · Proveedor de prueba SAC',cantidad:4,monto:12,fecha:date},{id:2,producto_id:3,producto_nombre:products[2].nombre,producto_codigo:products[2].codigo,tipo:'Salida',motivo:'Venta de prueba',cantidad:2,monto:14,fecha:date}];
const sales=[{id:1,fecha:date,total:14,cliente:'Cliente de prueba',metodo_pago:'Efectivo',usuario_nombre:'Usuario de prueba',estado:'Completada'}];
const chartStub='window.Chart=class{constructor(){this.data={};this.options={}}destroy(){}update(){}resize(){}static register(){}};';
const alertsHistoryFixtures=[{"id":21,"fecha":"2026-10-03T17:34:00Z","tipo":"STOCK_MINIMO","asunto":"Prueba <b data-review-injection>literal</b>","resumen":"A & B < C","destinatarios":["compras@dtallesimport.com.pe"],"estado":"ENVIADO_EXITOSO","modo":"SMTP_REAL"},{"id":22,"fecha":"2026-10-03T16:34:00Z","tipo":"STOCK_MINIMO","asunto":"Simulación","destinatarios":["almacen@example.invalid"],"estado":"ENVIADO_EXITOSO","modo":"SIMULADOR_BITACORA"},{"id":23,"fecha":"2026-10-03T15:34:00Z","tipo":"RETRASO_DESPACHO","asunto":"Entrega fallida","destinatarios":["logistica@example.invalid"],"estado":"ERROR"}];
const alertsReferenceProduct={id:81,codigo:"PM-81",nombre:"Figura decorativa, resina",categoria_id:2,categoria_nombre:"Decoración y regalos",stock:5,stock_minimo:5,costo:19.76};

const quoteFixture={id:91,codigo:'COT-PRUEBA-91',cliente_nombre:'Cliente fixture',cliente_documento:'00000001',fecha_emision:'2026-10-03',fecha_vencimiento:'2026-11-03',subtotal:90,igv:0,total:90,estado:'PENDIENTE',usuario_nombre:'Operador fixture',total_items:1,items:[{producto_id:1,cantidad:1,precio_unitario:90,subtotal:90,nombre:'Producto fixture',codigo:'PREVIEW-001'}]};
const creditFixture={id:91,codigo_credito:'CRE-PRUEBA-91',cliente_nombre:'Cliente fixture',cliente_documento:'00000001',cliente_telefono:'900000001',monto_total:150,monto_pagado:0,saldo_pendiente:150,fecha_emision:'2026-10-03',fecha_vencimiento:'2026-11-03',estado:'PENDIENTE',notas:'Credito de fixture',pagos:[]};
const auditFixtures=[
{id:51,usuario_id:7,persona_id:9,usuario_nombre:'Operador de prueba',dni:'87654321',modulo:'INVENTARIO',accion:'REGISTRO_ENTRADA',detalles:'Ingreso A & B <b data-review-injection>literal</b> de prueba',ip_origen:'192.0.2.4',user_agent:'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0.0.0 Safari/537.36',fecha_hora:'2026-10-03T17:34:00Z'},
{id:50,usuario_id:8,persona_id:10,usuario_nombre:'Compras prueba',dni:'Sin DNI',modulo:'VENTAS',accion:'REGISTRO_VENTA',detalles:'Salida de prueba sin incidencia',ip_origen:'192.0.2.5',user_agent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1',fecha_hora:'2026-10-02T17:34:00Z'}
];
function filterAudit(rows,q){let result=rows;const term=String(q.search||'').toLowerCase();if(term)result=result.filter(r=>[r.usuario_nombre,r.dni,r.detalles,r.ip_origen].some(v=>String(v).toLowerCase().includes(term)));if(q.modulo&&q.modulo!=='TODOS')result=result.filter(r=>r.modulo===q.modulo);if(q.fecha_inicio)result=result.filter(r=>String(r.fecha_hora).slice(0,10)>=q.fecha_inicio);if(q.fecha_fin)result=result.filter(r=>String(r.fecha_hora).slice(0,10)<=q.fecha_fin);return result;}
async function loadRealData(){
 const pool=require('../config/db');
 try{
  const [ps]=await pool.query('SELECT p.*, c.nombre AS categoria_nombre FROM productos p JOIN categorias c ON c.id=p.categoria_id WHERE p.estado=1 ORDER BY p.nombre ASC');
  const [cs]=await pool.query('SELECT c.id,c.nombre,c.descripcion,COUNT(p.id) AS total_productos,COALESCE(SUM(p.stock),0) AS stock_total,COALESCE(SUM(p.costo*p.stock),0) AS valor_total FROM categorias c LEFT JOIN productos p ON p.categoria_id=c.id AND p.estado=1 GROUP BY c.id ORDER BY c.nombre ASC');
  const [ms]=await pool.query('SELECT m.*,p.nombre AS producto_nombre,p.codigo AS producto_codigo FROM movimientos_inventario m JOIN productos p ON p.id=m.producto_id ORDER BY m.fecha DESC LIMIT 200');
  const [ss]=await pool.query('SELECT v.*,u.nombre_completo AS vendedor FROM ventas v JOIN usuarios u ON u.id=v.usuario_id ORDER BY v.fecha DESC LIMIT 250');
  const [audit]=await pool.query("SELECT b.id,b.usuario_id,b.persona_id,b.usuario_nombre,COALESCE(p.dni,'Sin DNI') AS dni,b.modulo,b.accion,b.detalles,b.ip_origen,b.user_agent,b.fecha_hora FROM bitacora_actividades b LEFT JOIN personas p ON p.id=b.persona_id ORDER BY b.id DESC LIMIT 150");
  const [rs]=await pool.query('SELECT r.*,r.codigo_req AS codigo,r.sede AS filial_origen,u.nombre_completo AS usuario_nombre,u.nombre_completo AS solicitante,(SELECT COUNT(*) FROM detalle_requerimiento dr WHERE dr.requerimiento_id=r.id) AS total_items,(SELECT COALESCE(SUM(dr.cantidad_requerida),0) FROM detalle_requerimiento dr WHERE dr.requerimiento_id=r.id) AS total_unidades FROM requerimientos r JOIN usuarios u ON u.id=r.usuario_id ORDER BY r.creado_en DESC');
  const [[stats]]=await pool.query("SELECT COUNT(*) AS totalEventos,SUM(DATE(fecha_hora)=CURDATE()) AS eventosHoy,SUM(accion LIKE '%2FA_VALIDADO%') AS logins2fa,COUNT(DISTINCT ip_origen) AS ipsUnicas FROM bitacora_actividades");
  realData=JSON.parse(JSON.stringify({products:ps,categories:cs,movements:ms,sales:ss,audit,stats,requirements:rs}));
  report.realDataCounts={products:ps.length,categories:cs.length,movements:ms.length,sales:ss.length,audit:audit.length};
  console.log('Real SELECT snapshot: '+JSON.stringify(report.realDataCounts));
 }finally{await pool.end();}
}

const app=express();
app.use('/api',(req,res)=>{
 report.requests.push({method:req.method,path:req.originalUrl,mode});
 if(honestMode&&req.method==='POST'&&['write-success','write-refresh-error'].includes(mode)){
  if(req.path==='/creditos'){mockCreditData=[creditFixture,{...creditFixture,id:92,codigo_credito:'CRE-SERVIDOR-92',cliente_nombre:'Nuevo fixture',monto_total:70,saldo_pendiente:70}];return res.json({id:92,codigo:'CRE-SERVIDOR-92',mensaje:'Credito confirmado por fixture de servidor'});}
  if(req.path==='/creditos/91/abono'){mockCreditData=[{...creditFixture,monto_pagado:25,saldo_pendiente:125,estado:'PARCIAL',pagos:[{id:333,recibo_numero:'REC-SERVIDOR-333',fecha_pago:date,metodo_pago:'Efectivo',monto_abono:25}]}];return res.json({mensaje:'Abono confirmado por fixture de servidor'});}
 }
 if(req.method!=='GET'&&mode==='network-error'){req.socket.destroy();return;}
 if(req.method!=='GET')return res.status(405).json({error:'Mutations blocked in preview.'});
 if(realMode){
  if(req.path==='/auth/me')return res.json({id:999,nombre:'Administrador D\u2019Talles',nombre_completo:'Administrador D\u2019Talles',rol:'administrador',permisos_json:[]});
  if(req.path==='/productos')return res.json(realData.products);
  if(req.path==='/productos/categorias')return res.json(realData.categories);
  if(req.path==='/inventario/movimientos')return res.json(realData.movements);
  if(req.path==='/ventas')return res.json(realData.sales);
  if(req.path==='/auditoria')return res.json(filterAudit(realData.audit,req.query));
  if(req.path==='/auditoria/estadisticas')return res.json(realData.stats);
  if(req.path==='/requerimientos')return res.json(realData.requirements);
  if(req.path==='/notificaciones/historial')return res.status(503).json({error:'Runtime notification history unavailable in read-only preview.'});
  if(req.path==='/notificaciones')return res.json([]);
  report.unknownApis.push(req.path);return res.status(503).json({error:'Read-only preview endpoint unavailable.'});
 }
 if(req.path==='/auth/me')return res.json({id:999,nombre:'Usuario de prueba',nombre_completo:'Usuario de prueba',rol:['operator','classifier'].includes(mode)?'operador':'administrador',permisos_json:mode==='operator'?['cat_ver']:mode==='classifier'?['cat_clasif']:[],correo:'prueba@example.invalid'});
 if(mode==='error')return res.status(500).json({error:'Simulated connection error.'});
 const empty=mode==='empty';
 if(req.path==='/productos/categorias')return res.json(empty?[]:categories);
 if(req.path==='/productos'){let ps=mode==='reference'?[alertsReferenceProduct]:empty?[]:products;const q=String(req.query.q||req.query.buscar||'').toLowerCase();if(q)ps=ps.filter(p=>(p.nombre+' '+p.codigo+' '+p.codigo_barra).toLowerCase().includes(q));if(req.query.categoria)ps=ps.filter(p=>String(p.categoria_id)===req.query.categoria);return res.json(ps);}
 if(req.path==='/proveedores')return res.json(empty?[]:suppliers);
 if(req.path==='/inventario/movimientos')return res.json(empty?[]:movements);
 if(req.path.startsWith('/inventario/kardex/')){const p=products.find(p=>p.id===Number(req.path.split('/').at(-1)))||products[0];return res.json({producto:p,movimientos:[],resumen:{stockActual:p.stock,costoUnitario:p.costo,valorTotalInventario:p.stock*p.costo,totalMovimientos:0}});}
 if(req.path==='/ventas')return res.json(empty?[]:sales);
 if(req.path==='/notificaciones/historial')return res.json(mode==='reference'?alertsHistoryFixtures.slice(0,1):mode==='alerts-history'?alertsHistoryFixtures:[]);
 if(req.path==='/cajas/sesion-activa')return res.json(mode==='cash-zero'?{activa:true,sesion:{id:91,codigo_turno:'TUR-PRUEBA-91',estado:'ABIERTA',sede_nombre:'Sede fixture',fecha_apertura:date,monto_inicial_efectivo:0},ventas:{total_efectivo:0,total_yape_plin:0,total_tarjeta:0,total_transferencia:0},resumen:{efectivo_esperado:0,egresos_caja:0}}:{activa:false});
 if(req.path==='/cajas/historial'&&mode==='cash-zero')return res.json([{id:91,codigo_turno:'TUR-PRUEBA-91',fecha_apertura:date,fecha_cierre:date,usuario_nombre:'Cajero fixture',sede_nombre:'Sede fixture',total_efectivo_sistema:0,total_yape_plin:0,total_tarjeta:0,total_transferencia:0,total_ventas:0,diferencia:0,estado:'CERRADA'}]);
 if(req.path==='/cotizaciones')return res.json(mode==='records'?[quoteFixture]:[]);
 if(req.path==='/creditos')return mode==='write-refresh-error'?res.status(500).json({error:'List refresh fixture unavailable'}):res.json(mode==='write-success'?mockCreditData:mode==='records'?[creditFixture]:[]);
 if(req.path==='/creditos/91')return mode==='detail-error'?res.status(500).json({error:'Detail fixture unavailable'}):res.json(mode==='write-success'?mockCreditData.find(c=>c.id===91)||creditFixture:creditFixture);
 if(req.path==='/cotizaciones/91')return mode==='detail-error'?res.status(500).json({error:'Detail fixture unavailable'}):res.json(mode==='quote-empty-detail'?{...quoteFixture,detalles:[],items:[]}:quoteFixture);
 if(['/requerimientos','/notificaciones','/cajas/historial','/envios/shalom'].includes(req.path))return res.json([]);

 if(req.path==='/categorias')return res.json(empty?[]:categories);
 if(req.path==='/requerimientos/siguiente-codigo')return res.json({codigo:'REQ-PRUEBA-001'});
 if(req.path==='/usuarios/catalogo-permisos')return res.json({modulos:[],rolesPredefinidos:{}});
 if(req.path==='/usuarios')return res.json(empty?[]:[{id:1,nombre_completo:'Operador de prueba',nombres:'Operador',apellidos:'Prueba',dni:'00000001',correo:'operador@example.invalid',telefono:'900000002',rol:'operador',estado:1,permisos_json:['cat_ver']}]);
 if(req.path==='/auditoria/estadisticas')return res.json({totalEventos:empty?0:auditFixtures.length,eventosHoy:empty?0:1,logins2fa:0,ipsUnicas:empty?0:2});
 if(req.path==='/auditoria')return res.json(empty?[]:filterAudit(auditFixtures,req.query));
 if(req.path==='/tablas')return res.json({ok:true,total_tablas:0,modulos:[]});
 if(req.path==='/tablas/marcas')return res.json({datos:[{id:1,nombre:'Marca de prueba',pais:'Perú',descripcion:'Prueba'}]});
 if(req.path==='/tablas/unidades_medida')return res.json({datos:[{id:1,codigo_sunat:'NIU',nombre:'Unidad',abreviatura:'UND'}]});
 if(['/requerimientos/traslados/lista','/envios/shalom/agencias','/importaciones-dua','/cotizaciones'].includes(req.path))return res.json([]);

 report.unknownApis.push(req.path);return res.json([]);
});
app.get('/*.html',(req,res,next)=>{
 const file=path.join(publicDir,path.basename(req.path));if(!fs.existsSync(file))return next();
 let html=fs.readFileSync(file,'utf8');
 if(!liveCdn){
  html=html.replace(/<script\b[^>]*src=["']https?:[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<link\b[^>]*href=["']https?:[^>]*>/gi,'');
  html=html.replace(/<head([^>]*)>/i,`<head$1><script>${chartStub}</script>`);
 }
 res.type('html').send(html);
});
app.get('/css/:file',(req,res,next)=>{const file=path.join(publicDir,'css',path.basename(req.params.file));if(!fs.existsSync(file))return next();res.type('css').send((liveCdn?fs.readFileSync(file,'utf8'):fs.readFileSync(file,'utf8').replace(/@import\s+url\([^;]+\);/gi,'')));});
app.use(express.static(publicDir));
function cdp(method,params={}){return new Promise((resolve,reject)=>{const id=++sequence,timer=setTimeout(()=>{pending.delete(id);reject(new Error('CDP timeout: '+method));},10000);pending.set(id,{resolve,reject,timer});socket.send(JSON.stringify({id,method,params}));});}
async function evaluate(expression){const r=await cdp('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw new Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;}
async function until(expression,timeout=liveCdn?20000:5000){const start=Date.now();while(Date.now()-start<timeout){try{if(await evaluate(expression))return;}catch(e){if(!/context|navigate/i.test(e.message))throw e;}await delay(80);}throw new Error('Condition timed out: '+expression);}
async function go(file,caseMode='normal'){mode=caseMode;await cdp('Page.navigate',{url:`http://127.0.0.1:${server.address().port}/${file}.html?preview=${caseMode}`});await until("document.readyState==='complete' && !!document.querySelector('#sidebar nav')");await delay(250);}
async function screenshot(name){const r=await cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(outputDir,name+'.png'),Buffer.from(r.data,'base64'));}

async function auditIcons(label){
 const result=await evaluate(`(()=>{const ignore='[data-dt-keep],#ticketTermico80mm,#printableRotuloArea,#proformaPaperPrint,.receipt-paper,.spinner,.loader';const icons=[...document.querySelectorAll('.app-container svg,.modal-overlay svg,.modal-dialog svg')].filter(el=>!el.closest(ignore));const raw=icons.filter(el=>!el.hasAttribute('data-dt-icon')).map(el=>({id:el.id,cls:el.getAttribute('class'),parent:el.parentElement.className}));const branded=icons.filter(el=>el.hasAttribute('data-dt-icon'));const strokes=[...new Set(branded.map(el=>el.getAttribute('stroke-width')||getComputedStyle(el).strokeWidth))];const sizes=branded.filter(el=>el.getClientRects().length).map(el=>{const r=el.getBoundingClientRect();return {name:el.dataset.dtIcon,w:r.width,h:r.height};});const glyphs=[];const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);while(walker.nextNode()){const node=walker.currentNode,p=node.parentElement;if(!p||p.closest('script,style,textarea,input,select,pre,code,svg,'+ignore)||!p.closest('.app-container,.modal-overlay,.modal-dialog'))continue;const plain=node.nodeValue.replace(/\\p{Regional_Indicator}{2}/gu,'');if(/[\\u{1F000}-\\u{1FAFF}\\u2600-\\u26FF\\u2700-\\u27BF]/u.test(plain))glyphs.push(node.nodeValue.trim().slice(0,100));}return {count:branded.length,raw,strokes,badSizes:sizes.filter(r=>Math.abs(r.w-r.h)>1||r.w<12||r.w>36),glyphs};})()`);
 check(result.count>0&&result.raw.length===0,label+': module icons use Lucide',result);
 check(result.strokes.length===1&&result.badSizes.length===0,label+': consistent icon stroke and proportions',result);
 check(result.glyphs.length===0,label+': UI function icons are SVG',result.glyphs);
}
async function auditWelcome(size){
 await evaluate('document.fonts.ready');
 const art=await evaluate(`(()=>{const im=document.querySelector('.evohus-welcome-card img.evohus-character-img'),card=im?.closest('.evohus-welcome-card');if(!im||!card)return null;const r=im.getBoundingClientRect(),c=card.getBoundingClientRect(),s=getComputedStyle(im);return {src:im.getAttribute('src'),width:im.naturalWidth,height:im.naturalHeight,visible:r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none',contained:r.left>=c.left-1&&r.top>=c.top-1&&r.right<=c.right+1&&r.bottom<=c.bottom+1,fit:s.objectFit,ratio:r.width/r.height};})()`);
 check(art?.src==='img/dashboard_character_upper.png'&&art?.width===800&&art?.height===607&&art.visible&&art.contained,'Original welcome artwork is visible inside card: '+size,art);
 check(art&&Math.abs(art.ratio-800/607)<0.015,'Welcome artwork preserves original proportions: '+size,art);
 const fonts=await evaluate(`({body:getComputedStyle(document.body).fontFamily,heading:getComputedStyle(document.querySelector('#saludoUsuario')).fontFamily,loaded:[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family.replaceAll('"',''))})`);
 check(/Source Sans 3/i.test(fonts.body)&&/Source Sans 3/i.test(fonts.heading)&&fonts.loaded.some(f=>/Source Sans 3/i.test(f)),'Local body and title fonts loaded: '+size,fonts);
}


async function auditVisual(page,size){
 const result=await evaluate(`(()=>{
 const visible=e=>{const r=e.getBoundingClientRect(),st=getComputedStyle(e);return r.width>0&&r.height>0&&st.visibility!=='hidden'&&st.display!=='none';};
 const ignore='script,style,svg,canvas,[hidden],#ticketTermico80mm,#printableRotuloArea,#proformaPaperPrint,.receipt-paper';
 const textNodes=[...document.querySelectorAll('.app-container *')].filter(e=>!e.closest(ignore)&&visible(e)&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()));
 const tiny=textNodes.filter(e=>parseFloat(getComputedStyle(e).fontSize)<13).map(e=>({tag:e.tagName,id:e.id,cls:e.className,size:getComputedStyle(e).fontSize,text:e.textContent.trim().slice(0,70)}));
 const otherFonts=textNodes.filter(e=>!getComputedStyle(e).fontFamily.includes('Source Sans 3')).map(e=>({tag:e.tagName,id:e.id,font:getComputedStyle(e).fontFamily,text:e.textContent.trim().slice(0,40)}));
 const unnamed=[...document.querySelectorAll('button,[role=button]')].filter(visible).filter(e=>!e.textContent.trim()&&!e.getAttribute('aria-label')&&!e.getAttribute('aria-labelledby')&&!e.title).map(e=>({id:e.id,cls:e.className}));
 const icons=[...document.querySelectorAll('.dt-icon')].filter(visible);
 const iconBoxes=icons.filter(e=>{const p=e.parentElement,s=getComputedStyle(p),r=p.getBoundingClientRect();return !p.matches('button,a')&&p.childElementCount===1&&!p.textContent.trim()&&s.backgroundColor!=='rgba(0, 0, 0, 0)'&&s.backgroundColor!=='rgb(255, 255, 255)'&&r.width<85&&r.height<85;}).map(e=>({icon:e.dataset.dtIcon,cls:e.parentElement.className,bg:getComputedStyle(e.parentElement).backgroundColor}));
 const overflow=[...document.querySelectorAll('main *')].filter(e=>visible(e)&&e.getBoundingClientRect().right>innerWidth+2&&!e.closest('.ui-table-scroll,.table-responsive')).slice(0,12).map(e=>({tag:e.tagName,id:e.id,cls:e.className,right:e.getBoundingClientRect().right}));
 return {width:innerWidth,scroll:document.documentElement.scrollWidth,tiny,otherFonts,unnamed,iconBoxes,overflow};
 })()`);
 report.designFindings.push({page,size,...result});
 check(result.scroll<=result.width+2,page+': '+size+' document fits at100% zoom',result.scroll);
 check(result.tiny.length===0&&result.otherFonts.length===0,page+': '+size+' readable single-family typography',{tiny:result.tiny,otherFonts:result.otherFonts});
 check(result.unnamed.length===0,page+': '+size+' visible action buttons have names',result.unnamed);
 check(result.iconBoxes.length===0,page+': '+size+' function icons have no colored boxes',result.iconBoxes);
}
async function verifyAudit(){
 await cdp('Emulation.setDeviceMetricsOverride',{width:1440,height:960,deviceScaleFactor:1,mobile:false});
 await go('auditoria');await until("document.querySelectorAll('#bitacoraTbody tr').length===2");
 check(await evaluate("document.querySelectorAll('#bitacoraTbody tr:first-child td').length<=6"),'Audit groups related columns');
 check(await evaluate("!document.querySelector('[data-review-injection]') && document.querySelector('#bitacoraTbody').textContent.includes('<b data-review-injection>literal</b>')"),'Audit renders original details as literal text');
 await evaluate('verDetalleAuditoria(51)');
 const preserved=await evaluate("['forenseId','forenseUsuario','forenseDni','forenseFecha','forenseModulo','forenseAccion','forenseDetalle','forenseIp','forenseAgent','forenseFechaOriginal','forenseReferencias'].map(id=>document.getElementById(id).textContent)");
 check(preserved[0]==='51'&&preserved[1]===auditFixtures[0].usuario_nombre&&preserved[2].includes(auditFixtures[0].dni)&&preserved[4].includes(auditFixtures[0].modulo)&&preserved[5]===auditFixtures[0].accion&&preserved[6]===auditFixtures[0].detalles&&preserved[7]===auditFixtures[0].ip_origen&&preserved[8]===auditFixtures[0].user_agent&&preserved[9].includes(auditFixtures[0].fecha_hora)&&preserved[10].includes('7')&&preserved[10].includes('9'),'Audit detail preserves original record fields',preserved);
 await auditIcons('Audit record detail');await screenshot('auditoria-detail-desktop');
 await cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
 check(await evaluate("getComputedStyle(document.querySelector('#modalDetalleAuditoria')).display==='none'"),'Audit detail closes with Escape');
 await evaluate("document.querySelector('#filtroSearch').value='192.0.2.4';document.querySelector('#filtroModulo').value='INVENTARIO';document.querySelector('#filtroFechaInicio').value='2026-10-03';document.querySelector('#filtroFechaFin').value='2026-10-03';cargarBitacora()");
 await until("document.querySelectorAll('#bitacoraTbody tr').length===1&&document.querySelector('#bitacoraTbody').textContent.includes('Operador de prueba')");
 const request=report.requests.filter(r=>r.path.startsWith('/api/auditoria?')).at(-1)?.path||'';
 check(['search=192.0.2.4','modulo=INVENTARIO','fecha_inicio=2026-10-03','fecha_fin=2026-10-03'].every(v=>request.includes(v)),'Audit search, module and date filters reach existing API',request);
 await evaluate("window.__exportReview=null;window.exportarTablaExcel=options=>window.__exportReview=options;exportarExcelAuditoria()");
 const exported=await evaluate('window.__exportReview');
 check(exported?.encabezados.length>=9&&exported?.filas.length===1&&exported.filas[0].includes(auditFixtures[0].detalles)&&exported.filas[0].includes(auditFixtures[0].user_agent),'Audit export retains original detailed columns');
 await evaluate('limpiarFiltrosAuditoria()');await until("document.querySelectorAll('#bitacoraTbody tr').length===2");
 check(await evaluate("document.querySelector('#filtroSearch').value===''&&document.querySelector('#filtroModulo').value==='TODOS'&&document.querySelector('#filtroFechaInicio').value===''&&document.querySelector('#filtroFechaFin').value===''"),'Audit clear resets every filter');
 await screenshot('auditoria-desktop');
 await cdp('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});
 await go('auditoria');await screenshot('auditoria-mobile');await evaluate('verDetalleAuditoria(51)');
 check(await evaluate("document.documentElement.scrollWidth<=innerWidth+2 && document.querySelector('#modalDetalleAuditoria .audit-dialog').getBoundingClientRect().right<=innerWidth"),'Audit detail fits mobile');
 await screenshot('auditoria-detail-mobile');await evaluate('cerrarModalAuditoria()');
 await go('auditoria','error');
 check(await evaluate("document.querySelector('#bitacoraTbody').textContent.includes('Error')||document.querySelector('#bitacoraTbody').textContent.includes('No se pudieron')"),'Audit API error remains visible');
}


async function verifyReal(){
 for(const [size,width,height] of [['desktop',1536,1024],['desktop1280',1280,960],['tablet',820,1180],['mobile',390,844],['mobile320',320,780]]){
  await cdp('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
  for(const page of ['dashboard','alertas-stock','auditoria']){
   await go(page);await evaluate('document.fonts.ready');await auditVisual(page,size);await auditIcons(page+' real '+size);
   if(page==='dashboard'){
    await auditWelcome(size);
    check(await evaluate("Number(document.querySelector('#heroTotalSkus').textContent)==="+realData.products.length),'Real catalog total matches SELECT: '+size);
    const stocks={total:realData.products.length,low:realData.products.filter(p=>Number(p.stock)>0&&Number(p.stock)<=Number(p.stock_minimo??0)).length,out:realData.products.filter(p=>Number(p.stock)<=0).length};
    check(await evaluate("Number(document.querySelector('#breakdownBajo').textContent)==="+stocks.low+" && Number(document.querySelector('#breakdownAgotado').textContent)==="+stocks.out),"Real stock indicators match rows: "+size,stocks);
    check(await evaluate("typeof Chart==='function'&&!!Chart.version&&!!chartFlujoInstancia&&!!chartDonutInstancia"),'Real Chart.js renders both existing charts: '+size);
    const amounts=await evaluate("['kpiTotalDespachos','kpiTotalCompras'].map(id=>{const el=document.getElementById(id),range=document.createRange();range.setStart(el.firstChild,el.textContent.search(/[0-9]/));range.setEnd(el.firstChild,el.textContent.length);return{id,text:el.textContent,lines:range.getClientRects().length};})");
    check(amounts.every(a=>a.lines===1),'Monetary figures stay on one line: '+size,amounts);
    if(size==='desktop'){
     await evaluate("document.querySelector('[data-period=todo]').click()");
     const actual=await evaluate("({sales:document.querySelector('#kpiTotalDespachos').textContent,entries:document.querySelector('#kpiTotalCompras').textContent,expectedSales:money(globalVentas.reduce((a,v)=>a+Number(v.total||0),0)),expectedEntries:money(globalMovimientos.filter(m=>m.tipo==='Entrada').reduce((a,m)=>a+Number(m.monto||0),0)),note:document.querySelector('main').textContent})");
     check(actual.sales===actual.expectedSales&&actual.entries===actual.expectedEntries,'Real available-period monetary totals match fetched rows',{sales:actual.sales,entries:actual.entries});
     check(actual.note.includes('200')&&actual.note.includes('250'),'Partial-source limits remain visible');
     await evaluate("document.querySelector('[data-period=\"7d\"]').click()");
    }
   }
   if(page==='alertas-stock')check(await evaluate("listaCriticosCache.length==="+realData.products.filter(p=>Number(p.stock)<=0||Number(p.stock)<=Number(p.stock_minimo??0)).length),'Real restock list matches product thresholds: '+size);
   if(page==='auditoria'){
    check(await evaluate("eventosData.length==="+realData.audit.length),'Real audit row count matches SELECT: '+size);
    if(realData.audit.length&&size==='desktop'){
     await evaluate('verDetalleAuditoria('+Number(realData.audit[0].id)+')');
     check(await evaluate("document.querySelector('#forenseDetalle').textContent")===(realData.audit[0].detalles||'Sin detalles adicionales'),'Real audit detail preserves stored description');
     await screenshot('auditoria-detail-real');await evaluate('cerrarModalAuditoria()');
    }
   }
   await screenshot(page+'-'+size);
   if(page==='dashboard'&&size==='desktop'){const metrics=await cdp('Page.getLayoutMetrics');const shot=await cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height:Math.min(metrics.cssContentSize.height,6000),scale:1}});fs.writeFileSync(path.join(outputDir,'dashboard-desktop-full.png'),Buffer.from(shot.data,'base64'));}
  }
 }
}


async function captureNotices(){await evaluate("window.__reviewNotices=[];window.mostrarNotificacion=(text,type='success')=>window.__reviewNotices.push({text,type});window.mostrarToast=(text,type='success')=>window.__reviewNotices.push({text,type});window.alert=text=>window.__reviewNotices.push({text,type:'alert'});window.confirm=()=>true;");}
async function assertFailureNotice(label){const notices=await evaluate('window.__reviewNotices');check(notices.length>0&&!notices.some(n=>n.type==='success'),label+': reports failure without success',notices);}
async function verifyHonest(){
 await cdp('Emulation.setDeviceMetricsOverride',{width:1440,height:960,deviceScaleFactor:1,mobile:false});
 await go('cotizaciones','empty');
 check(await evaluate("_cotizacionesList.length===0&&document.querySelector('#tablaCotizacionesBody').textContent.includes('No hay')||_cotizacionesList.length===0&&document.querySelector('#tablaCotizacionesBody').textContent.includes('No se encontraron')"),'Empty quote API renders no invented quotes');
 check(await evaluate("['kpiPendientesCount','kpiMontoCotizado','kpiFacturadasCount','kpiVencidasCount'].every(id=>!/[1-9]/.test(document.getElementById(id).textContent))"),'Empty quotes have zero indicators');
 await go('cotizaciones','error');
 check(await evaluate("_cotizacionesList.length===0&&/cargar|consultar|obtener|error/i.test(document.querySelector('#tablaCotizacionesBody').textContent)&&!/[0-9]/.test(document.querySelector('#kpiMontoCotizado').textContent)"),'Quote API failure shows error and unknown amounts');
 await go('cotizaciones','records');await captureNotices();
 for(const failure of ['records','network-error']){
  mode=failure;
  const before=await evaluate('JSON.stringify(_cotizacionesList)');
  await evaluate("solicitarConversionVenta(91,'COT-PRUEBA-91','Cliente fixture',90);procesarConversionVenta(91)");
  check(await evaluate('JSON.stringify(_cotizacionesList)')===before,'Failed quote conversion does not change status: '+failure);
  check(await evaluate("getComputedStyle(document.querySelector('#modalConfirmarVenta')).display!=='none'&&!document.querySelector('#btnEjecutarConversionVenta').disabled"),'Failed quote conversion preserves retry controls: '+failure);
  await assertFailureNotice('Quote conversion '+failure);await evaluate("cerrarModalConfirmarVenta();window.__reviewNotices=[]");
 }
 mode='records';
 await evaluate("abrirModalNuevaCotizacion();document.querySelector('#nuevoCotizCliente').value='Cliente fixture';document.querySelector('#selectProductoCotiz').value='1';document.querySelector('#inputCantCotiz').value='1';document.querySelector('#inputPrecioCotiz').value='90';agregarItemCotizacion()");
 const beforeSave=await evaluate('JSON.stringify(_cotizacionesList)');
 await evaluate('guardarCotizacion()');
 check(await evaluate('JSON.stringify(_cotizacionesList)')===beforeSave&&await evaluate("getComputedStyle(document.querySelector('#modalNuevaCotizacion')).display!=='none'&&document.querySelector('#nuevoCotizCliente').value==='Cliente fixture'"),'Failed quote save keeps entered form and existing list');
 await assertFailureNotice('Quote save');
 await evaluate('cerrarModalNuevaCotizacion()');mode='detail-error';await evaluate('verDetalleCotizacion(91)');
 check(await evaluate("_cotizacionSeleccionada===null&&getComputedStyle(document.querySelector('#modalVerCotizacion')).display==='none'"),'Failed quote detail does not fabricate a proforma');
 mode='quote-empty-detail';await evaluate('verDetalleCotizacion(91)');
 check(await evaluate("document.querySelector('#btnImprimirCotizacion').disabled&&!document.querySelector('#verAccionConvertirWrap button')&&document.querySelector('#verItemsDocBody').textContent.toLowerCase().includes('partidas')"),'Quote without recorded lines cannot print or convert fabricated items');
 await go('historial','empty');await evaluate("cambiarPestanaHistorial('creditos');cargarCreditos()");
 check(await evaluate("creditosList.length===0&&document.querySelector('#tablaCreditosBody').textContent.includes('No hay')"),'Empty credit API renders no invented credit accounts');
 check(await evaluate("['kpiCreditoSaldoPendiente','kpiCreditoTotalPagado','kpiCreditosVigentesCount','kpiCreditosVencidosCount'].every(id=>!/[1-9]/.test(document.getElementById(id).textContent))"),'Empty credit accounts have zero indicators');
 await go('historial','error');await evaluate("cambiarPestanaHistorial('creditos');cargarCreditos()");
 check(await evaluate("creditosList.length===0&&/cargar|consultar|obtener|error/i.test(document.querySelector('#tablaCreditosBody').textContent)&&!/[0-9]/.test(document.querySelector('#kpiCreditoSaldoPendiente').textContent)"),'Credit API failure shows error and unknown amounts');
 await go('historial','records');await evaluate("cambiarPestanaHistorial('creditos');cargarCreditos()");await captureNotices();
 for(const failure of ['records','network-error']){
  mode=failure;
  const before=await evaluate('JSON.stringify(creditosList)');
  await evaluate("abrirModalRegistrarAbono(91);document.querySelector('#abonoMonto').value='25';guardarAbono()");
  check(await evaluate('JSON.stringify(creditosList)')===before,'Failed payment does not fabricate balances or receipts: '+failure);
  check(await evaluate("getComputedStyle(document.querySelector('#modalRegistrarAbono')).display!=='none'&&document.querySelector('#abonoMonto').value==='25'"),'Failed payment keeps form for retry: '+failure);
  await assertFailureNotice('Credit payment '+failure);await evaluate("cerrarModalRegistrarAbono();window.__reviewNotices=[]");
  await evaluate("abrirModalNuevoCredito();document.querySelector('#nuevoCreditoCliente').value='Nuevo fixture';document.querySelector('#nuevoCreditoMonto').value='70';document.querySelector('#nuevoCreditoVence').value='2026-11-03';guardarNuevoCredito()");
  check(await evaluate('JSON.stringify(creditosList)')===before&&await evaluate("getComputedStyle(document.querySelector('#modalNuevoCredito')).display!=='none'"),'Failed new credit creates no local account and keeps form: '+failure);
  await assertFailureNotice('New credit '+failure);await evaluate("cerrarModalNuevoCredito();window.__reviewNotices=[]");
 }
 mode='detail-error';await evaluate('verHistorialPagosCredito(91)');
 check(await evaluate("getComputedStyle(document.querySelector('#modalVerPagosCredito')).display==='none'"),'Failed payment detail does not fabricate a statement');
 await assertFailureNotice('Credit detail');
 await go('historial','records');await evaluate("cambiarPestanaHistorial('creditos');cargarCreditos()");await captureNotices();mode='write-success';
 await evaluate("abrirModalNuevoCredito();document.querySelector('#nuevoCreditoCliente').value='Nuevo fixture';document.querySelector('#nuevoCreditoMonto').value='70';document.querySelector('#nuevoCreditoVence').value='2026-11-03';guardarNuevoCredito()");
 check(await evaluate("creditosList.length===2&&creditosList.some(c=>c.id===92&&c.codigo_credito==='CRE-SERVIDOR-92')&&getComputedStyle(document.querySelector('#modalNuevoCredito')).display==='none'"),'Successful credit creation uses server identifiers from list refresh');
 check(await evaluate("window.__reviewNotices.some(n=>n.type==='success')"),'Confirmed credit creation reports success');
 await evaluate("window.__reviewNotices=[];abrirModalRegistrarAbono(91);document.querySelector('#abonoMonto').value='25';guardarAbono()");
 check(await evaluate("creditosList.length===1&&creditosList[0].monto_pagado===25&&creditosList[0].saldo_pendiente===125&&creditosList[0].estado==='PARCIAL'&&getComputedStyle(document.querySelector('#modalRegistrarAbono')).display==='none'"),'Successful payment refreshes balance from server response');
 await evaluate('verHistorialPagosCredito(91)');
 check(await evaluate("document.querySelector('#tbodyHistorialPagosCredito').textContent.includes('REC-SERVIDOR-333')&&!document.querySelector('#tbodyHistorialPagosCredito').textContent.includes('REC-ABO-')"),'Payment statement uses receipt supplied by server');
 await evaluate('cerrarModalVerPagosCredito()');
 await go('historial','records');await evaluate("cambiarPestanaHistorial('creditos');cargarCreditos()");await captureNotices();mode='write-refresh-error';
 const priorPosts=report.requests.filter(r=>r.method==='POST').length;
 await evaluate("abrirModalNuevoCredito();document.querySelector('#nuevoCreditoCliente').value='Nuevo fixture';document.querySelector('#nuevoCreditoMonto').value='70';document.querySelector('#nuevoCreditoVence').value='2026-11-03';guardarNuevoCredito()");
 check(await evaluate("estadoCreditos==='error'&&getComputedStyle(document.querySelector('#modalNuevoCredito')).display==='none'&&window.__reviewNotices.some(n=>n.type==='warning')"),'Confirmed write with failed refresh shows warning and closes confirmed form');
 check(report.requests.filter(r=>r.method==='POST').length===priorPosts+1,'Failed refresh does not duplicate confirmed POST');
 await verifyCashHonest();
 await go('tablas-maestras','empty');
 check(await evaluate("document.querySelector('#txtTotalTablasSub').textContent.includes('0')&&document.querySelector('#txtBadgeTablasCount').textContent.includes('0')&&!document.querySelector('#txtBadgeTablasCount').textContent.includes('36')"),'Database table count preserves API zero');
 check(report.requests.filter(r=>r.method!=='GET').length>=7,'Failed mutation scenarios hit isolated mock API');
 for(const [size,width,height] of [['desktop',1440,960],['mobile',390,844]]){await cdp('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});for(const page of ['cotizaciones','historial','cajas-pagos','tablas-maestras']){await go(page);await auditVisual(page,size);await screenshot(page+'-'+size);}}
}
async function verifyCashHonest(){
 await go('cajas-pagos','empty');
 check(await evaluate("conciliacionesData.length===0&&document.querySelector('#tablaConciliacionesTbody').textContent.includes('No se encontraron')"),'Fresh reconciliation storage has no seeded operations');
 await evaluate('cargarHistorialSupervision()');
 check(await evaluate("document.querySelector('#tablaHistorialSupervisionBody').textContent.includes('No hay')||document.querySelector('#tablaHistorialSupervisionBody').textContent.includes('No se encontraron')"),'Empty cash sessions show no sample shifts');
 await evaluate('cargarEstadoArqueoFinanzas()');
 check(await evaluate("!document.querySelector('#kpiArqueoCodigoTurno').textContent.includes('TUR-2026')&&!/[1-9]/.test(document.querySelector('#kpiArqueoEfecEsperado').textContent)"),'Inactive cash session shows no invented opening balance');
 await go('cajas-pagos','error');await evaluate('cargarHistorialSupervision();cargarEstadoArqueoFinanzas()');await delay(200);
 check(await evaluate("/cargar|consultar|obtener|error/i.test(document.querySelector('#tablaHistorialSupervisionBody').textContent)&&!/[0-9]/.test(document.querySelector('#kpiArqueoEfecEsperado').textContent)"),'Cash API errors show unknown totals and no sample shifts');
 await go('cajas-pagos','cash-zero');await evaluate('cargarEstadoArqueoFinanzas();cargarHistorialSupervision()');await delay(200);
 check(await evaluate("document.querySelector('#kpiArqueoEfecEsperado').textContent==='S/ 0.00'&&document.querySelector('#formArqueoEfecEsperado').textContent==='S/ 0.00'&&!document.querySelector('#tablaHistorialSupervisionBody').textContent.includes('8450')&&document.querySelector('#tablaHistorialSupervisionBody').textContent.includes('S/ 0.00')"),'Cash zero amounts stay zero in active shift and history');
 const stored={id:91,fecha:'2026-10-03',banco:'Banco fixture',operacion:'OP-FIXTURE-91',glosa:'Registro fixture existente',extracto:20,sistema:20,diferencia:0,estado:'CONCILIADO',extra:'preservado'};
 await evaluate('localStorage.setItem(STORAGE_KEY_CONCILIACIONES,'+JSON.stringify(JSON.stringify([stored]))+')');
 check(await evaluate('JSON.stringify(cargarConciliacionesStorage())')===JSON.stringify([stored]),'Existing reconciliation storage entries remain intact');
 await evaluate('localStorage.removeItem(STORAGE_KEY_CONCILIACIONES)');
}

async function main(){
 if(realMode)await loadRealData();
 const vm=require('vm');let blocks=0;
 for(const file of fs.readdirSync(publicDir).filter(f=>f.endsWith('.html'))){for(const m of fs.readFileSync(path.join(publicDir,file),'utf8').matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){if(/src\s*=/.test(m[1])||!m[2].trim())continue;new vm.Script(m[2],{filename:file});blocks++;}}
 for(const file of ['common.js','workspace.js','icons.js','alerts-stock.js','auditoria.js'])new vm.Script(fs.readFileSync(path.join(publicDir,'js',file),'utf8'),{filename:file});
 check(true,'JavaScript syntax: '+blocks+' inline scripts and shared modules');
 server=await new Promise(resolve=>{const instance=app.listen(0,'127.0.0.1',()=>resolve(instance));});
 browser=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--remote-debugging-port=0','--user-data-dir='+profileDir,'--no-first-run','--no-default-browser-check','--disable-background-networking','about:blank'],{windowsHide:true,stdio:'ignore'});
 const portFile=path.join(profileDir,'DevToolsActivePort');
 for(let i=0;i<160&&!fs.existsSync(portFile);i++)await delay(50);
 if(!fs.existsSync(portFile))throw new Error('Chrome DevTools startup failed.');
 const port=fs.readFileSync(portFile,'utf8').split(/\r?\n/)[0];
 const targets=await fetch('http://127.0.0.1:'+port+'/json/list').then(r=>r.json());
 socket=new WebSocket(targets.find(t=>t.type==='page').webSocketDebuggerUrl);
 await new Promise((resolve,reject)=>{socket.once('open',resolve);socket.once('error',reject);});
 socket.on('message',buffer=>{const m=JSON.parse(buffer);if(m.method==='Runtime.exceptionThrown')report.exceptions.push(m.params.exceptionDetails);const r=pending.get(m.id);if(r){clearTimeout(r.timer);pending.delete(m.id);m.error?r.reject(new Error(m.error.message)):r.resolve(m.result);}});
 await cdp('Page.enable');await cdp('Runtime.enable');
 await cdp('Emulation.setTimezoneOverride',{timezoneId:'America/Lima'});
 if(process.env.DT_REVIEW_MODULES){for(const page of process.env.DT_REVIEW_MODULES.split(',')){await cdp('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});await go(page);await auditVisual(page,'mobile');await screenshot(page+'-mobile');}return;}
 if(honestMode){await verifyHonest();check(report.exceptions.length===0,'Honesty checks: no runtime exceptions',report.exceptions);return;}
 if(realMode){await verifyReal();check(!report.requests.some(r=>r.method!=='GET'),'Real preview sends no mutations');check(report.exceptions.length===0,'Real preview has no JavaScript exceptions',report.exceptions);return;}
 for(const [size,width,height] of [['desktop',1440,960],['tablet',820,1180],['mobile',390,844]]){
  await cdp('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
  for(const page of ['inventario','entradas','dashboard','categorias','salidas','proveedores','alertas-stock']){
   await go(page);
   const layout=await evaluate("({width:innerWidth,scroll:document.documentElement.scrollWidth,title:document.title,rows:document.querySelectorAll('main tbody tr').length,overflow:[...document.querySelectorAll('main *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.right>innerWidth+2&&getComputedStyle(e).position!=='fixed'}).slice(0,8).map(e=>e.id||e.className||e.tagName)})");
   check(layout.scroll<=width+2,page+': '+size+' fits viewport',layout);
   if(page==='dashboard')await auditWelcome(size);
   if(size!=='tablet'&&['inventario','dashboard','salidas'].includes(page))await screenshot(page+'-'+size);
  }
  if(size==='mobile'){
   await go('inventario');await evaluate("document.querySelector('#uiMenuButton').click()");
   check(await evaluate("document.body.classList.contains('ui-navigation-open')"),'Mobile navigation opens');
   await screenshot('navigation-mobile');
   await evaluate("document.querySelector('#uiNavBackdrop').click()");
   check(await evaluate("!document.body.classList.contains('ui-navigation-open')"),'Backdrop closes navigation');
   await evaluate("document.querySelector('#uiMenuButton').click()");
   await cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
   check(await evaluate("!document.body.classList.contains('ui-navigation-open')"),'Escape closes navigation');
  }
 }
 await go('inventario');
 await evaluate("document.querySelector('#filtroEstado').value='bajo';document.querySelector('#filtroEstado').dispatchEvent(new Event('change'))");
 check(await evaluate("document.querySelectorAll('#tablaProductos tr').length===2"),'Low stock includes configured minimum equality');
 await evaluate("document.querySelector('#filtroEstado').value='agotado';document.querySelector('#filtroEstado').dispatchEvent(new Event('change'))");
 check(await evaluate("document.querySelectorAll('#tablaProductos tr').length===1"),'Exhausted stock filtered separately');
 await evaluate("document.querySelector('#filtroEstado').value='todos';document.querySelector('#filtroEstado').dispatchEvent(new Event('change'));irAPagina(2)");
 check(await evaluate("paginaActual===2"),'Existing pagination');
 await evaluate("cambiarModoVista('tarjetas')");
 check(await evaluate("getComputedStyle(document.querySelector('#contenedorVistaTarjetas')).display!=='none'"),'Product card view');
 await delay(150);await auditIcons('Inventory card view');
 await evaluate("cambiarModoVista('tabla');document.querySelector('#busqueda').value='PREVIEW-004';document.querySelector('#busqueda').dispatchEvent(new Event('input'))");
 await until("document.querySelector('#tablaProductos').textContent.includes('PREVIEW-004')");
 check(await evaluate("document.querySelectorAll('#tablaProductos tr').length===1"),'SKU search and minimum zero');
 await evaluate("abrirModal();document.querySelector('#formProducto').requestSubmit()");
 check(await evaluate("!document.querySelector('#formProducto').checkValidity()"),'Product form required field validation');
 await delay(150);await auditIcons('Product form');await screenshot('product-form-mobile');
 check(await evaluate("document.querySelector('#codigo').getAttribute('aria-invalid')==='true'"),'Visible accessible field errors');
 await evaluate("cerrarModal()");
 await go('entradas');
 await evaluate("abrirModalEntrada();document.querySelector('#productoIdEntrada').value='2';alSeleccionarProductoEntrada();document.querySelector('#cantidadEntrada').value='4';calcularTotalIngreso()");
 check(await evaluate("document.querySelector('#totalCompraDisplay').textContent.includes('12.00')"),'Entry amount uses quantity times cost');
 await delay(150);await auditIcons('Entry form');await screenshot('entry-form-mobile');await evaluate("cerrarModalEntrada()");
 await go('inventario','empty');
 check(await evaluate("document.querySelector('#kpiVentasMesVal').textContent.includes('0.00')"),'Empty inventory value is zero');
 await go('inventario','error');
 check(await evaluate("document.querySelector('#tablaProductos').dataset.loadState==='error'"),'Inventory error and retry state');
 await go('dashboard','empty');
 const zeros=await evaluate("['heroTotalSkus','breakdownTotalSkus','breakdownOptimo','breakdownBajo','breakdownAgotado','kpiTotalCompras','kpiTotalDespachos'].map(id=>({id,value:document.getElementById(id)?.textContent.trim()})).filter(x=>x.value!==undefined)");
 check(zeros.length>0&&zeros.every(x=>!/[1-9]/.test(x.value)),'Empty dashboard has real zeros',zeros);await screenshot('dashboard-empty');
 await go('dashboard','error');
 check(await evaluate("document.querySelector('#dashboardStatus')?.classList.contains('is-error')"),'Dashboard reports data error');await screenshot('dashboard-error');
 await go('entradas','error');
 check(await evaluate("document.querySelector('#tablaEntradas').textContent.includes('No se pudieron cargar')"),'Entry loading error state');
 await go('dashboard','error');
 await evaluate("document.querySelector('[data-period=\"hoy\"]').click()");
 check(await evaluate("document.querySelector('#kpiTotalDespachos').textContent.trim()==='—'"),'Dashboard period cannot fabricate zero on error');
 await go('categorias','classifier');
 check(await evaluate("document.querySelector('.zoho-nav-btn .zoho-label').textContent==='Productos'"),'Partial permissions preserve correct group labels');
 await go('alertas-stock');
 check(await evaluate("listaCriticosCache.length===3 && !listaCriticosCache.some(p=>p.id===4)"),'Stock alerts respect configured zero minimum');
 await go('inventario','operator');
 check(await evaluate("!document.querySelector('#sidebar a[href=\"usuarios.html\"],#sidebar a[href=\"despachos.html\"],#sidebar a[href=\"dashboard.html\"]')"),'Existing permission based navigation');
 await go('dashboard','operator');
 check(await evaluate("location.pathname.endsWith('/inventario.html')"),'Dashboard access protection retained');


 // Stock alerts: reference layout and functional filters.
 await go('alertas-stock');
 check(await evaluate("document.querySelector('#kpiCriticos').textContent==='02' && document.querySelector('#kpiAgotados').textContent==='01' && document.querySelector('#kpiInversionRepo').textContent.includes('216.00')"),'Alerts separate low stock and exhausted counts; estimate retained');
 await evaluate("document.querySelector('#tabBajasAlertas').click()");
 check(await evaluate("document.querySelectorAll('#tablaDatos tr').length===2 && !document.querySelector('#tablaDatos').textContent.includes('PREVIEW-001')"),'Low stock tab filters products');
 await evaluate("document.querySelector('#busquedaAlertas').value='PREVIEW-003';filtrarAlertas()");
 check(await evaluate("document.querySelectorAll('#tablaDatos tr').length===1 && document.querySelector('#tablaDatos').textContent.includes('PREVIEW-003')"),'Alerts search includes equality with minimum');
 await evaluate("limpiarFiltrosAlertas();document.querySelector('#btnFiltrosAlertas').click();document.querySelector('#filtroEstadoAlertas').value='agotado';filtrarAlertas()");
 check(await evaluate("!document.querySelector('#panelFiltrosAlertas').hidden && document.querySelectorAll('#tablaDatos tr').length===1 && document.querySelector('#tablaDatos').textContent.includes('PREVIEW-001')"),'Filter panel and exhausted filter work');
 await evaluate("document.querySelector('#filtroCategoriaAlertas').value='2';filtrarAlertas()");
 check(await evaluate("document.querySelector('#tablaDatos').textContent.includes('No hay productos que coincidan') && document.querySelector('#kpiCriticos').textContent==='02'"),'Combined filters show honest empty results and preserve totals');
 await evaluate("document.querySelector('#filtroEstadoAlertas').value='todos';filtrarAlertas()");
 check(await evaluate("document.querySelectorAll('#tablaDatos tr').length===1 && document.querySelector('#tablaDatos').textContent.includes('PREVIEW-002')"),'Category filter uses real category');
 await evaluate("limpiarFiltrosAlertas()");
 const incomingHref=await evaluate("document.querySelector('#tablaDatos a').getAttribute('href')");
 check(incomingHref==='entradas.html?accion=nuevo&prod=1','Restock action carries product identifier');
 await evaluate("location.href='entradas.html?accion=nuevo&prod=3'");
 await until("document.querySelector('#productoIdEntrada')?.value==='3' && getComputedStyle(document.querySelector('#modalEntrada')).display!=='none'");
 check(await evaluate("document.querySelector('#costoEntrada').value==='4.00'"),'Restock link opens product with its recorded cost');
 await evaluate("cerrarModalEntrada()");
 await go('alertas-stock','alerts-history');
 check(await evaluate("mensajeResultadoNotificacionAlerta({log:{modo:'SIMULADOR_BITACORA',estado:'ENVIADO_EXITOSO'}}).includes('El correo no se envi') && mensajeResultadoNotificacionAlerta({log:{modo:'SMTP_REAL',estado:'ENVIADO_EXITOSO'}}).includes('servidor SMTP')"),'Notification feedback distinguishes real delivery from simulation');
 await evaluate("abrirHistorialAlertas()");
 await delay(150);
 check(await evaluate("document.querySelectorAll('#tablaHistorialCompleto tr').length===3 && document.querySelector('#tablaHistorialCompleto').textContent.includes('Prueba <b data-review-injection>literal</b>') && !document.querySelector('[data-review-injection]')"),'History details preserve text and escape HTML');
 check(await evaluate("document.querySelector('#tablaHistorialCompleto').textContent.includes('Registrado, sin env') && document.querySelector('#tablaHistorialCompleto').textContent.includes('Error de envío')"),'Notification history distinguishes simulation and failure');
 await cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
 check(await evaluate("getComputedStyle(document.querySelector('#modalHistorialAlertas')).display==='none'"),'Notification history closes with Escape');
 await go('alertas-stock','empty');
 check(await evaluate("document.querySelector('#kpiCriticos').textContent==='00' && document.querySelector('#kpiAgotados').textContent==='00' && document.querySelector('#kpiInversionRepo').textContent.includes('0.00') && document.querySelector('#tablaDatos').textContent.includes('No hay productos que requieran')"),'Empty alerts contain zero totals and no sample rows');
 await go('alertas-stock','error');
 await evaluate("document.querySelector('#busquedaAlertas').value='producto';filtrarAlertas()");
 check(await evaluate("document.querySelector('#kpiCriticos').textContent==='—' && document.querySelector('#tablaDatos').textContent.includes('Reintentar') && document.querySelector('#tablaHistorialEmailsBody').textContent.includes('No se pudo cargar')"),'Alert and history failures retain retry state while searching');
 for(const [size,width,height] of [['desktop',1586,992],['tablet',820,1180],['mobile',390,844]]){
  await cdp('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
  await go('alertas-stock','reference');await evaluate('document.fonts.ready');
  check(await evaluate("document.documentElement.scrollWidth<=innerWidth+2"),'Reference alerts layout fits '+size);
  if(size==='desktop')check(await evaluate("document.querySelector('.alerts-products-table').getBoundingClientRect().width<=document.querySelector('.alerts-products-table').parentElement.clientWidth+2"),'Alert table fits desktop panel');
  await screenshot('alertas-stock-'+size);
 }

 await verifyAudit();
 const operationalModules=fs.readdirSync(publicDir).filter(f=>f.endsWith('.html')&&/js\/workspace\.js/.test(fs.readFileSync(path.join(publicDir,f),'utf8'))).map(f=>f.slice(0,-5));
 await cdp('Emulation.setDeviceMetricsOverride',{width:1440,height:960,deviceScaleFactor:1,mobile:false});
 for(const page of operationalModules){
  check(/js\/icons\.js/.test(fs.readFileSync(path.join(publicDir,page+'.html'),'utf8')),page+': professional icon layer linked');
  await go(page);await auditIcons(page);await auditVisual(page,'desktop');
  if(['requerimientos','usuarios','proveedores','cajas-pagos','guias-remision','envios'].includes(page))await screenshot(page+'-icons-desktop');
 }
 await cdp('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});
 for(const page of operationalModules){await go(page);await auditVisual(page,'mobile');if(['requerimientos','tablas-maestras'].includes(page))await screenshot(page+'-mobile');}
 await go('inventario');await evaluate("abrirSpotlightSearch()");await delay(200);await auditIcons('Global module search');
 await evaluate("document.getElementById('modalSpotlightSearch')?.remove()");

 await go('dashboard');
 if(liveCdn)check(await evaluate("typeof Chart==='function' && !!Chart.version"),'Existing Chart.js CDN loads');
 check(!report.requests.some(r=>r.method!=='GET'),'Zero mutation requests');
 check(report.exceptions.length===0,'No JavaScript runtime exceptions',report.exceptions);
}
main().catch(error=>{report.fatal=error.stack;process.exitCode=1;}).finally(async()=>{
 if(socket?.readyState===WebSocket.OPEN){await cdp('Browser.close').catch(()=>{});socket.close();}
 browser?.kill();server?.close();
 if(report.checks.some(c=>!c.ok))process.exitCode=1;
 fs.writeFileSync(path.join(outputDir,'report.json'),JSON.stringify(report,null,2));
 console.log(JSON.stringify({outputDir,fatal:report.fatal,failed:report.checks.filter(c=>!c.ok),exceptions:report.exceptions.length,unknownApis:[...new Set(report.unknownApis)]},null,2));
});
