// Vistas HTML del panel (/admin): estilos comunes, login y panel.
// El HTML es el mismo de antes; solo vive en su propio modulo.
function estiloComun(){
return `@property --ang{syntax:'<angle>';initial-value:0deg;inherits:false}
:root{--bg:#05070d;--panel:rgba(13,17,28,.88);--panel2:#0d1119;--borde:#1d2536;--texto:#e8ecf6;--tenue:#8b93a7;--a1:#7c3aed;--a2:#06b6d4;--a3:#f472b6}
*{box-sizing:border-box}html,body{margin:0}
body{background:var(--bg);color:var(--texto);font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;min-height:100vh}
#aurora{position:fixed;inset:-20%;z-index:-3;background:radial-gradient(42% 42% at 18% 18%,rgba(124,58,237,.16),transparent 62%),radial-gradient(38% 38% at 82% 26%,rgba(6,182,212,.13),transparent 62%),radial-gradient(32% 32% at 50% 88%,rgba(244,114,182,.10),transparent 62%);animation:deriva 26s ease-in-out infinite alternate}
@keyframes deriva{from{transform:translate3d(0,0,0) scale(1)}to{transform:translate3d(2%,3%,0) scale(1.06)}}
.rgb{border:1px solid transparent;border-radius:18px;background:linear-gradient(var(--panel),var(--panel)) padding-box,conic-gradient(from var(--ang),var(--a1),var(--a2),var(--a3),var(--a1)) border-box;animation:girar 9s linear infinite}
@keyframes girar{to{--ang:360deg}}
@supports not (background:conic-gradient(from var(--ang),red,blue)){.rgb{border-color:var(--borde);background:var(--panel)}}
.wrap{max-width:900px;margin:0 auto;padding:24px 18px 60px}
.logo{font-size:20px;font-weight:800;letter-spacing:.5px}
.logo b{background:linear-gradient(90deg,#a78bfa,#22d3ee,#f472b6,#a78bfa);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:brillo 7s linear infinite}
@keyframes brillo{to{background-position:300% 0}}
h1{font-size:26px;margin:0 0 6px}
h2{font-size:13px;text-transform:uppercase;letter-spacing:2px;color:var(--tenue);margin:0 0 14px}
.card{background:var(--panel);border:1px solid var(--borde);border-radius:18px;padding:24px;margin-bottom:18px}
.tenue{color:var(--tenue);font-size:13px;line-height:1.6}
label{display:block;font-size:11px;color:var(--tenue);margin:12px 0 5px;text-transform:uppercase;letter-spacing:1px}
input{width:100%;padding:11px 13px;border-radius:11px;border:1px solid var(--borde);background:var(--panel2);color:#fff;font-size:14px;outline:none;transition:.2s}
input:focus{border-color:#7c3aed;box-shadow:0 0 0 3px rgba(124,58,237,.18)}
button{padding:12px 18px;border-radius:11px;border:none;font-weight:800;font-size:14px;cursor:pointer;color:#fff;background:linear-gradient(90deg,var(--a1),var(--a2));box-shadow:0 4px 18px rgba(124,58,237,.30);transition:.2s}
button:hover{filter:brightness(1.12)}
button:disabled{opacity:.55;cursor:wait}
button.gris{background:var(--panel2);border:1px solid var(--borde);box-shadow:none;color:var(--tenue)}
.msg{margin-top:12px;font-size:13px;min-height:18px}
.ok{color:#4ade80}.err{color:#f87171}
.chips{display:flex;gap:8px;flex-wrap:wrap}
.chip{font-size:12px;color:#c7d0e6;background:var(--panel2);border:1px solid var(--borde);border-radius:999px;padding:6px 12px}
.chip b{color:#fff}
.chip.v{border-color:rgba(74,222,128,.4);background:rgba(74,222,128,.08)}
.chip.r{border-color:rgba(248,113,113,.4);background:rgba(248,113,113,.08)}
.numeros{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin-bottom:14px}
.num{background:var(--panel2);border:1px solid var(--borde);border-radius:14px;padding:16px;text-align:center}
.num .v{font-size:30px;font-weight:800;background:linear-gradient(90deg,#a78bfa,#22d3ee);-webkit-background-clip:text;background-clip:text;color:transparent}
.num .l{font-size:11px;color:var(--tenue);text-transform:uppercase;letter-spacing:1px;margin-top:4px}
table{width:100%;border-collapse:collapse;font-size:13px}
td,th{padding:8px 10px;border-bottom:1px solid var(--borde);text-align:left;color:var(--tenue)}
th{font-size:11px;text-transform:uppercase;letter-spacing:1px}
td{color:#c7d0e6}
header.pb{display:flex;justify-content:space-between;align-items:center;margin-bottom:22px;gap:10px;flex-wrap:wrap}
#prev{max-width:100%;max-height:180px;border-radius:12px;border:1px solid var(--borde);margin-top:12px;display:none}`;
}

function paginaLogin(porDefecto){
return `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Admin · ZETA-CORE API</title><style>${estiloComun()}
.centro{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:18px}
.login{max-width:400px;width:100%;padding:30px}</style></head><body>
<div id="aurora"></div>
<div class="centro"><div class="login rgb">
<div class="logo" style="margin-bottom:14px">ZETA<b>-CORE</b> <span style="color:var(--tenue);font-weight:600;font-size:14px">· Admin</span></div>
<h1>Panel privado</h1>
<p class="tenue">Acceso exclusivo del administrador. Sesión protegida con cookie firmada.</p>
${porDefecto?`<div class="msg ok">Sin configuración: la contraseña por defecto es <b>admin</b>. Podés cambiarla con la variable ADMIN_PASSWORD en Vercel.</div>`:''}
<label>Contraseña de administrador</label>
<input id="pw" type="password" placeholder="Tu contraseña" autocomplete="current-password">
<button id="go" style="width:100%;margin-top:16px">Entrar</button>
<div class="msg" id="m"></div>
<script>
const $=id=>document.getElementById(id);
async function entrar(){
$('go').disabled=true;$('m').className='msg';$('m').textContent='Verificando...';
try{
const r=await fetch('/admin/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password:$('pw').value})});
const j=await r.json().catch(()=>({}));
if(r.ok&&j.ok){location.reload();return}
$('m').className='msg err';$('m').textContent=j.message||('Error HTTP '+r.status);
}catch(e){$('m').className='msg err';$('m').textContent='Error de red: '+e}
$('go').disabled=false;
}
$('go').onclick=entrar;
$('pw').addEventListener('keydown',e=>{if(e.key==='Enter')entrar()});
</script>
</div></div></body></html>`;
}

function paginaPanel(){
return `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Admin · ZETA-CORE API</title><style>${estiloComun()}</style></head><body>
<div id="aurora"></div>
<div class="wrap">
<header class="pb">
<div class="logo">ZETA<b>-CORE</b> <span style="color:var(--tenue);font-weight:600;font-size:14px">· Panel de Admin</span></div>
<div style="display:flex;gap:8px">
<a class="chip" href="/" style="text-decoration:none">Ver web</a>
<button class="gris" id="salir">Cerrar sesión</button>
</div>
</header>
<section class="card rgb">
<h2>Estado del servicio</h2>
<div class="chips" id="chips"><span class="chip">Cargando...</span></div>
</section>
<section class="card">
<h2>Usuarios y visitas</h2>
<div class="numeros">
<div class="num"><div class="v" id="nOnline">—</div><div class="l">Navegando ahora</div></div>
<div class="num"><div class="v" id="nTotal">—</div><div class="l">Visitas totales</div></div>
<div class="num"><div class="v" id="nFuente">—</div><div class="l">Almacenamiento</div></div>
</div>
<table><thead><tr><th>Visitante</th><th>Visto hace</th></tr></thead><tbody id="vis"><tr><td colspan="2">Sin visitantes registrados todavía.</td></tr></tbody></table>
</section>
<section class="card">
<h2>Fondo de la web</h2>
<p class="tenue">Subí una imagen desde tu PC o celular, o pega un enlace de Pinterest (i.pinimg.com / pin.it). Se aplica a toda la web con un velo oscuro para que el texto se siga leyendo.</p>
<label>Imagen desde tu dispositivo (max 2 MB)</label>
<input type="file" id="fimg" accept="image/jpeg,image/png,image/webp,image/gif" style="display:none">
<button id="bf" style="width:100%;padding:22px;font-size:16px;border:2px dashed #3b4a6b;background:rgba(124,58,237,.06);box-shadow:none">🖼️ Imagen aqui — abrir carpeta</button>
<label>Enlace de Pinterest (alternativa)</label>
<input id="furl" placeholder="https://i.pinimg.com/originals/...">
<img id="prev" alt="Vista previa del fondo">
<div style="display:flex;gap:10px;margin-top:14px;flex-wrap:wrap">
<button id="gf">Guardar enlace</button>
<button class="gris" id="qf">Quitar fondo</button>
</div>
<div class="msg" id="mf"></div>
</section>
<section class="card">
<h2>Música de fondo</h2>
<p class="tenue">Subí un audio desde tu dispositivo (MP3, máx 4 MB) o pega un enlace directo .mp3. En la web aparece un reproductor arriba a la derecha: los visitantes pueden pausarlo, adelantar con la barra y ajustar el volumen.</p>
<label>Audio desde tu dispositivo (máx 4 MB)</label>
<input type="file" id="maud" accept="audio/mpeg,audio/mp3,audio/ogg,audio/wav,audio/mp4,audio/flac" style="display:none">
<button id="mb" style="width:100%;padding:18px;font-size:15px;border:2px dashed #3b4a6b;background:rgba(6,182,212,.06);box-shadow:none">🎵 Subir música — abrir carpeta</button>
<label>Enlace directo de audio (alternativa)</label>
<input id="murl" placeholder="https://.../cancion.mp3">
<div style="display:flex;gap:10px;margin-top:14px;flex-wrap:wrap">
<button id="mg">Guardar enlace</button>
<button class="gris" id="mq">Quitar música</button>
</div>
<div class="msg" id="mm"></div>
</section>
<section class="card">
<h2>Seguridad</h2>
<p class="tenue">· Funciona sin variables de entorno ni servicios de pago: la contraseña por defecto es <b>admin</b> (cambiala con ADMIN_PASSWORD si querés otra).<br>· Contraseña protegida con comparación timing-safe.<br>· Sesión firmada con HMAC-SHA256 y cookie HttpOnly + Secure + SameSite=Strict (12 h).<br>· Máximo 5 intentos de login fallidos por minuto por IP.<br>· El fondo solo acepta imágenes de pinimg.com.<br>· Los datos del panel (visitas, fondo) nadie más los puede leer ni cambiar.</p>
</section>
</div>
<script>
const $=id=>document.getElementById(id);
function chip(texto,clase){return '<span class="chip '+(clase||'')+'">'+texto+'</span>'}
async function cargarEstado(){
try{
const [rs,ra]=await Promise.all([fetch('/status'),fetch('/admin/stats')]);
const js=await rs.json().catch(()=>({}));
if(ra.status===401){location.reload();return}
const ja=await ra.json().catch(()=>({}));
const c=[];
c.push(chip('API '+(rs.ok&&js.ok?'en línea':'caída'),rs.ok&&js.ok?'v':'r'));
if(js.secureApi_cargada!==undefined)c.push(chip('Módulo secure-api: '+(js.secureApi_cargada?'OK':'ERROR'),js.secureApi_cargada?'v':'r'));
if(js.youtube_cookie_configurada!==undefined)c.push(chip('YOUTUBE_COOKIE: '+(js.youtube_cookie_configurada?'sí':'no'),js.youtube_cookie_configurada?'v':'r'));
if(js.dl_key_configurada!==undefined)c.push(chip('DL_KEY: '+(js.dl_key_configurada?'sí':'no'),js.dl_key_configurada?'v':'r'));
if(ja&&ja.ok){
$('nOnline').textContent=ja.visitas.online;
$('nTotal').textContent=ja.visitas.total;
$('nFuente').textContent=ja.visitas.fuente==='redis'?'Redis':'Memoria';
const filas=(ja.visitas.lista||[]).map(v=>'<tr><td>'+v.id+'</td><td>hace '+v.hace+' s</td></tr>').join('');
$('vis').innerHTML=filas||'<tr><td colspan="2">Sin visitantes activos en los últimos 90 s.</td></tr>';
if(ja.fondo&&ja.fondo.url){
if(ja.fondo.url!=='/fondo-archivo')$('furl').value=ja.fondo.url;
mostrarPrev(ja.fondo.url,true);
}
if(ja.musica&&ja.musica.activa){
if(ja.musica.url!=='/musica-archivo')$('murl').value=ja.musica.url;
if(!$('mm').textContent)$('mm').className='msg ok',$('mm').textContent='Música actual: "'+(ja.musica.nombre||'enlace')+'"';
}
}
if(ja&&ja.admin_password_por_defecto)c.push(chip('Contraseña por defecto: admin','r'));
$('chips').innerHTML=c.join('');
}catch(e){$('chips').innerHTML=chip('Error cargando estado','r')}
}
function mostrarPrev(url,forzar){
const p=$('prev');
if(url&&(forzar||url.startsWith('/')||/pinimg\\.com/i.test(url))){p.src=url;p.style.display='block'}
else{p.style.display='none';p.removeAttribute('src')}
}
$('bf').onclick=()=>$('fimg').click();
$('fimg').addEventListener('change',async()=>{
const f=$('fimg').files[0];
if(!f)return;
if(f.size>2*1024*1024){$('mf').className='msg err';$('mf').textContent='La imagen pesa '+(f.size/1048576).toFixed(1)+' MB. Maximo 2 MB: comprimila antes de subirla.';return}
$('bf').disabled=true;$('gf').disabled=true;$('qf').disabled=true;
$('mf').className='msg';$('mf').textContent='Subiendo imagen ('+(f.size/1024).toFixed(0)+' KB)...';
try{
const r=await fetch('/admin/fondo-archivo',{method:'POST',body:f});
const j=await r.json().catch(()=>({}));
if(r.ok&&j.ok){
$('mf').className='msg ok';
$('mf').textContent='Imagen aplicada como fondo'+(j.persistente?' (guardada en Redis, persistente).':' (guardada solo en memoria: configura Upstash Redis para conservarla entre despliegues).');
$('furl').value='';
mostrarPrev('/fondo-archivo',true);
}else{$('mf').className='msg err';$('mf').textContent=j.motivo||j.message||('Error HTTP '+r.status)}
}catch(e){$('mf').className='msg err';$('mf').textContent='Error de red: '+e}
$('bf').disabled=false;$('gf').disabled=false;$('qf').disabled=false;
$('fimg').value='';
});
$('furl').addEventListener('input',()=>mostrarPrev($('furl').value.trim()));
async function guardarFondo(quitar){
$('gf').disabled=true;$('qf').disabled=true;
$('mf').className='msg';$('mf').textContent='Guardando...';
try{
const r=await fetch('/admin/fondo',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url:quitar?'':$('furl').value.trim()})});
const j=await r.json().catch(()=>({}));
if(r.ok&&j.ok){
$('mf').className='msg ok';
$('mf').textContent=quitar?'Fondo quitado.':'Fondo guardado'+(j.persistente?' (persistente en Redis).':' (solo en memoria: configura Upstash Redis para que sobreviva entre despliegues).');
if(!quitar)mostrarPrev(j.url||'');
else{$('furl').value='';mostrarPrev('')}
}else{$('mf').className='msg err';$('mf').textContent=j.motivo||j.message||('Error HTTP '+r.status)}
}catch(e){$('mf').className='msg err';$('mf').textContent='Error de red: '+e}
$('gf').disabled=false;$('qf').disabled=false;
}
$('gf').onclick=()=>guardarFondo(false);
$('qf').onclick=()=>guardarFondo(true);
$('mb').onclick=()=>$('maud').click();
$('maud').addEventListener('change',async()=>{
const f=$('maud').files[0];
if(!f)return;
if(f.size>4*1024*1024){$('mm').className='msg err';$('mm').textContent='El audio pesa '+(f.size/1048576).toFixed(1)+' MB. Máximo 4 MB: usá una versión comprimida del MP3.';return}
$('mb').disabled=true;$('mg').disabled=true;$('mq').disabled=true;
$('mm').className='msg';$('mm').textContent='Subiendo música ('+(f.size/1024).toFixed(0)+' KB)...';
try{
const r=await fetch('/admin/musica-archivo',{method:'POST',headers:{'x-zeta-nombre':f.name},body:f});
const j=await r.json().catch(()=>({}));
if(r.ok&&j.ok){
$('mm').className='msg ok';
$('mm').textContent='Música activada: "'+j.nombre+'"'+(j.persistente?' (guardada en Redis).':' (solo en memoria: configura Upstash Redis para conservarla).');
$('murl').value='';
}else{$('mm').className='msg err';$('mm').textContent=j.motivo||j.message||('Error HTTP '+r.status)}
}catch(e){$('mm').className='msg err';$('mm').textContent='Error de red: '+e}
$('mb').disabled=false;$('mg').disabled=false;$('mq').disabled=false;
$('maud').value='';
});
async function guardarMusica(quitar){
$('mg').disabled=true;$('mq').disabled=true;$('mb').disabled=true;
$('mm').className='msg';$('mm').textContent='Guardando...';
try{
const r=await fetch('/admin/musica',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url:quitar?'':$('murl').value.trim()})});
const j=await r.json().catch(()=>({}));
if(r.ok&&j.ok){
$('mm').className='msg ok';
$('mm').textContent=quitar?'Música quitada.':'Música activada: "'+(j.nombre||'enlace')+'"'+(j.persistente?' (guardada en Redis).':' (solo en memoria).');
if(!quitar)$('murl').value=j.url||'';
else $('murl').value='';
}else{$('mm').className='msg err';$('mm').textContent=j.motivo||j.message||('Error HTTP '+r.status)}
}catch(e){$('mm').className='msg err';$('mm').textContent='Error de red: '+e}
$('mg').disabled=false;$('mq').disabled=false;$('mb').disabled=false;
}
$('mg').onclick=()=>guardarMusica(false);
$('mq').onclick=()=>guardarMusica(true);
$('salir').onclick=async()=>{try{await fetch('/admin/logout',{method:'POST'})}catch(e){}location.reload()};
cargarEstado();setInterval(cargarEstado,10000);
</script></body></html>`;
}

module.exports={estiloComun,paginaLogin,paginaPanel};
