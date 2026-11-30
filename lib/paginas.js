// Pagina de documentacion de la API (ruta /). Tema "Cyber-Terminal": carbon
// profundo, glassmorphism y acentos neon. El fondo se personaliza desde el
// panel de admin (se aplica via /fondo). El beacon a /ping registra visitantes.
function paginaDocs(){
return `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ZETA-CORE API</title><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;600;700&display=swap" rel="stylesheet"><style>
:root{--bg:#07080A;--panel:rgba(17,20,26,.75);--panel2:#0E1116;--linea:rgba(255,255,255,.08);--texto:#F3F4F6;--tenue:#9CA3AF;--apagado:#6B7280;--verde:#00FFA3;--violeta:#7C3AED;--cian:#06B6D4;--mono:'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,monospace;--sans:'Inter',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;font-variant-numeric:tabular-nums}
*{box-sizing:border-box}html,body{margin:0}
body{background:var(--bg);color:var(--texto);font-family:var(--sans);min-height:100vh;overflow-x:hidden}
body::before{content:'';position:fixed;inset:0;z-index:-2;background-image:linear-gradient(rgba(255,255,255,.03) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.03) 1px,transparent 1px);background-size:24px 24px;-webkit-mask-image:radial-gradient(ellipse 95% 75% at 50% 28%,#000 25%,transparent 100%);mask-image:radial-gradient(ellipse 95% 75% at 50% 28%,#000 25%,transparent 100%)}
body::after{content:'';position:fixed;inset:0;z-index:-3;background:radial-gradient(60% 38% at 50% -5%,rgba(0,255,163,.08),transparent 70%),radial-gradient(50% 32% at 88% -2%,rgba(124,58,237,.08),transparent 70%);pointer-events:none}
#bg{position:fixed;inset:0;z-index:-1;background-size:cover;background-position:center;display:none}
#bg::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(7,8,10,.88),rgba(7,8,10,.95))}
::-webkit-scrollbar{width:10px;height:10px}::-webkit-scrollbar-track{background:#11141A}::-webkit-scrollbar-thumb{background:#262B36;border-radius:6px;border:2px solid #11141A}::-webkit-scrollbar-thumb:hover{background:#333A48}
.nav{position:sticky;top:0;z-index:50;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 20px;background:rgba(7,8,10,.78);backdrop-filter:blur(12px);border-bottom:1px solid var(--linea)}
.brand{display:flex;align-items:center;gap:10px;font-family:var(--mono);font-weight:700;font-size:15px;letter-spacing:.5px}
.brand .term{color:var(--verde);background:rgba(0,255,163,.08);border:1px solid rgba(0,255,163,.3);border-radius:8px;padding:3px 8px;font-size:13px}
.brand .ver{font-size:10px;color:var(--apagado);border:1px solid var(--linea);border-radius:999px;padding:2px 8px;font-weight:400}
.nav-r{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.sys{display:flex;align-items:center;gap:7px;font-family:var(--mono);font-size:11px;color:var(--tenue);border:1px solid var(--linea);border-radius:999px;padding:6px 12px}
.punto{width:8px;height:8px;border-radius:50%;background:#facc15;flex:none}
.punto.ok{background:var(--verde);box-shadow:0 0 10px rgba(0,255,163,.7);animation:pulsar 1.6s ease-in-out infinite}
.punto.err{background:#f87171;box-shadow:0 0 8px rgba(248,113,113,.7)}
@keyframes pulsar{0%,100%{opacity:1}50%{opacity:.35}}
#lat{color:var(--apagado)}
.btn{font-family:var(--mono);font-size:12px;font-weight:600;color:var(--texto);background:rgba(17,20,26,.75);border:1px solid var(--linea);border-radius:9px;padding:8px 14px;cursor:pointer;transition:.2s;display:inline-flex;align-items:center;gap:7px}
.btn:hover{border-color:rgba(0,255,163,.35);box-shadow:0 0 0 3px rgba(0,255,163,.06),0 0 18px rgba(0,255,163,.12);color:#fff}
.btn:active{transform:scale(.97)}
a.btn{text-decoration:none}
.wrap{max-width:1120px;margin:0 auto;padding:26px 18px 60px}
.hero{text-align:center;padding:54px 16px 30px}
.pill{display:inline-flex;align-items:center;gap:8px;font-family:var(--mono);font-size:11px;letter-spacing:1.5px;color:var(--verde);background:rgba(0,255,163,.07);border:1px solid rgba(0,255,163,.3);border-radius:999px;padding:7px 16px;margin-bottom:22px}
.hero h1{margin:0 0 14px;font-size:46px;line-height:1.08;letter-spacing:-1.5px;font-weight:800}
.hero h1 .grad{background:linear-gradient(90deg,var(--verde),var(--cian) 50%,var(--violeta));-webkit-background-clip:text;background-clip:text;color:transparent}
.hero .sub{margin:0 auto 26px;color:var(--tenue);font-size:15px;max-width:620px;line-height:1.65}
.urlbox{max-width:640px;margin:0 auto 16px;display:flex;align-items:center;background:var(--panel);border:1px solid var(--linea);border-radius:12px;overflow:hidden;backdrop-filter:blur(12px)}
.urlbox .sym{font-family:var(--mono);color:var(--verde);padding:0 4px 0 14px;font-size:14px}
.urlbox code{flex:1;font-family:var(--mono);font-size:13px;color:#E5E7EB;text-align:left;padding:13px 8px;overflow-x:auto;white-space:nowrap}
.urlbox button{border:none;border-left:1px solid var(--linea);background:rgba(0,255,163,.06);color:var(--verde);font-family:var(--mono);font-size:12px;font-weight:700;padding:13px 16px;cursor:pointer;transition:.2s;flex:none}
.urlbox button:hover{background:rgba(0,255,163,.14)}
.authbox{max-width:640px;margin:0 auto;display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
.chip2{font-family:var(--mono);font-size:11.5px;color:var(--apagado);border:1px dashed var(--linea);border-radius:9px;padding:8px 12px}
.chip2 b{color:var(--cian);font-weight:600}
.chip2 i{color:var(--violeta);font-style:normal}
.kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:36px 0 8px}
.kpi{background:var(--panel);border:1px solid var(--linea);border-radius:14px;padding:16px 18px;backdrop-filter:blur(12px);transition:.2s;position:relative;overflow:hidden}
.kpi::before{content:'';position:absolute;top:0;left:0;right:0;height:1px;background:linear-gradient(90deg,transparent,rgba(0,255,163,.4),transparent);opacity:0;transition:.2s}
.kpi:hover{border-color:rgba(0,255,163,.3);transform:translateY(-2px)}
.kpi:hover::before{opacity:1}
.kpi .k{font-family:var(--mono);font-size:10px;letter-spacing:1.5px;text-transform:uppercase;color:var(--apagado);margin-bottom:9px}
.kpi .v{font-family:var(--mono);font-size:15px;font-weight:700;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.mini-dot{width:7px;height:7px;border-radius:50%;background:#facc15;flex:none}
section{margin:42px 0}
h2{font-family:var(--mono);font-size:13px;text-transform:uppercase;letter-spacing:2px;color:var(--tenue);margin:0 0 18px;display:flex;align-items:center;gap:10px}
h2 .n{color:var(--verde)}
h2::after{content:'';flex:1;height:1px;background:linear-gradient(90deg,var(--linea),transparent)}
.eps{display:flex;flex-direction:column;gap:14px}
.grupo-t{font-family:var(--mono);font-size:11px;color:var(--apagado);letter-spacing:1.5px;text-transform:uppercase;margin:12px 0 -4px;display:flex;align-items:center;gap:8px}
.grupo-t::after{content:'';flex:1;height:1px;background:var(--linea)}
.ep{background:var(--panel);border:1px solid var(--linea);border-radius:14px;padding:18px;backdrop-filter:blur(12px);transition:.2s}
.ep:hover{border-color:rgba(124,58,237,.4);box-shadow:0 0 0 3px rgba(124,58,237,.05),0 8px 30px rgba(0,0,0,.35)}
.ep-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.met{font-family:var(--mono);font-size:10px;font-weight:700;letter-spacing:1px;color:var(--verde);background:rgba(0,255,163,.08);border:1px solid rgba(0,255,163,.3);border-radius:6px;padding:3px 9px;flex:none}
.ruta{font-family:var(--mono);font-size:13.5px;font-weight:600;color:#C4B5FD;word-break:break-all}
.copy-ruta{margin-left:auto;font-family:var(--mono);font-size:10.5px;color:var(--apagado);background:transparent;border:1px solid var(--linea);border-radius:7px;padding:5px 10px;cursor:pointer;transition:.2s;flex:none}
.copy-ruta:hover{color:var(--verde);border-color:rgba(0,255,163,.35)}
.ep p{margin:10px 0 0;color:var(--tenue);font-size:13px;line-height:1.55}
.ptable{width:100%;border-collapse:collapse;margin:12px 0 0;font-size:12px}
.ptable th{font-family:var(--mono);font-size:10px;letter-spacing:1px;text-transform:uppercase;color:var(--apagado);text-align:left;padding:7px 10px;border-bottom:1px solid var(--linea);font-weight:600}
.ptable td{padding:7px 10px;border-bottom:1px solid rgba(255,255,255,.04);color:var(--tenue);vertical-align:top}
.ptable td:first-child{font-family:var(--mono);color:var(--cian);white-space:nowrap}
.ptable .ob{color:var(--verde);font-family:var(--mono);font-size:11px}
.ptable .op{color:var(--apagado);font-family:var(--mono);font-size:11px}
.ptable tr:last-child td{border-bottom:none}
.campos{margin-top:14px;display:flex;flex-direction:column;gap:10px}
.fl{font-family:var(--mono);font-size:10px;letter-spacing:1px;text-transform:uppercase;color:var(--apagado);display:block;margin-bottom:5px}
.in{width:100%;padding:10px 13px;border-radius:10px;border:1px solid var(--linea);background:var(--panel2);color:var(--texto);font-size:13px;outline:none;transition:.2s;font-family:var(--sans)}
.in:focus{border-color:rgba(0,255,163,.45);box-shadow:0 0 0 3px rgba(0,255,163,.09)}
select.in{appearance:none;background-image:linear-gradient(45deg,transparent 50%,var(--apagado) 50%),linear-gradient(135deg,var(--apagado) 50%,transparent 50%);background-position:calc(100% - 18px) 50%,calc(100% - 13px) 50%;background-size:5px 5px;background-repeat:no-repeat}
.fila{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.run{width:100%;margin-top:14px;padding:12px;border-radius:10px;border:none;font-family:var(--mono);font-weight:700;font-size:13px;letter-spacing:.5px;color:#04110B;background:linear-gradient(90deg,var(--verde),#00D488);cursor:pointer;transition:.2s;display:flex;align-items:center;justify-content:center;gap:8px}
.run:hover{filter:brightness(1.1);box-shadow:0 4px 24px rgba(0,255,163,.25)}
.run:disabled{opacity:.6;cursor:wait}
.spin{width:14px;height:14px;border:2px solid rgba(4,17,11,.3);border-top-color:#04110B;border-radius:50%;animation:giro .7s linear infinite;display:none}
.run:disabled .spin{display:inline-block}
@keyframes giro{to{transform:rotate(360deg)}}
.st{margin-top:10px;font-family:var(--mono);font-size:12px;min-height:18px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.ok{color:var(--verde)}.err{color:#F87171}
.code-st{font-size:10.5px;border:1px solid var(--linea);border-radius:6px;padding:2px 8px}
.code-st.ok{color:var(--verde);border-color:rgba(0,255,163,.35);background:rgba(0,255,163,.06)}
.code-st.err{color:#F87171;border-color:rgba(248,113,113,.35);background:rgba(248,113,113,.06)}
.ms{color:var(--apagado)}
pre{background:#05070A;border:1px solid var(--linea);border-radius:12px;padding:16px;margin:12px 0 0;font-family:var(--mono);font-size:12px;line-height:1.55;color:#B9C4D0;text-align:left;max-height:440px;overflow:auto;white-space:pre-wrap;word-break:break-word;display:none}
pre.visible{display:block}
.tok-k{color:#7DD3FC}.tok-s{color:#A7F3D0}.tok-n{color:#C4B5FD}.tok-b{color:#F472B6}.tok-null{color:#6B7280}
.term-win{background:#05070A;border:1px solid var(--linea);border-radius:14px;overflow:hidden;backdrop-filter:blur(12px)}
.term-bar{display:flex;align-items:center;gap:8px;padding:11px 14px;border-bottom:1px solid var(--linea);background:rgba(17,20,26,.6);flex-wrap:wrap}
.term-bar .d{width:11px;height:11px;border-radius:50%;flex:none}
.term-bar .r{background:#FF5F57}.term-bar .y{background:#FEBC2E}.term-bar .g{background:#28C840}
.tabs{display:flex;gap:4px;margin-left:8px}
.tab{font-family:var(--mono);font-size:11.5px;color:var(--apagado);background:transparent;border:1px solid transparent;border-radius:8px;padding:6px 14px;cursor:pointer;transition:.2s}
.tab:hover{color:var(--texto)}
.tab.on{color:var(--verde);background:rgba(0,255,163,.07);border-color:rgba(0,255,163,.3)}
.term-win pre{display:block;margin:0;border:none;border-radius:0;max-height:380px;white-space:pre;overflow-x:auto;word-break:normal}
.copy-code{margin-left:auto;font-family:var(--mono);font-size:11px;color:var(--tenue);background:transparent;border:1px solid var(--linea);border-radius:8px;padding:6px 12px;cursor:pointer;transition:.2s;flex:none}
.copy-code:hover{color:var(--verde);border-color:rgba(0,255,163,.35)}
#toast{position:fixed;bottom:22px;left:50%;transform:translateX(-50%) translateY(80px);z-index:99;background:rgba(17,20,26,.94);border:1px solid rgba(0,255,163,.4);color:var(--texto);font-family:var(--mono);font-size:12.5px;border-radius:10px;padding:11px 18px;backdrop-filter:blur(12px);box-shadow:0 10px 40px rgba(0,0,0,.5);opacity:0;transition:.3s;pointer-events:none}
#toast.show{opacity:1;transform:translateX(-50%) translateY(0)}
#toast b{color:var(--verde)}
footer{margin-top:56px;padding-top:20px;border-top:1px solid var(--linea);display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;color:var(--apagado);font-family:var(--mono);font-size:11.5px}
footer a{color:var(--tenue);text-decoration:none}
footer a:hover{color:var(--verde)}
#player{position:fixed;top:14px;right:14px;z-index:60;display:none;align-items:center;gap:10px;background:rgba(17,20,26,.9);border:1px solid var(--linea);border-radius:999px;padding:7px 14px 7px 8px;backdrop-filter:blur(12px);box-shadow:0 6px 24px rgba(0,0,0,.5)}
#player button{width:34px;height:34px;border-radius:50%;border:none;cursor:pointer;color:#04110B;background:linear-gradient(90deg,var(--verde),#00D488);font-size:13px;display:flex;align-items:center;justify-content:center;padding:0}
#player .peq{width:110px;height:4px;border-radius:2px;background:#20262F;cursor:pointer;position:relative;flex:none}
#player .peq i{position:absolute;left:0;top:0;bottom:0;width:0;border-radius:2px;background:linear-gradient(90deg,var(--verde),var(--cian))}
#player .tt{font-size:11px;color:var(--tenue);max-width:130px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:var(--mono)}
@media(max-width:900px){.kpis{grid-template-columns:repeat(2,1fr)}}
@media(max-width:768px){.hero h1{font-size:32px}.hero{padding:38px 8px 22px}.nav{padding:10px 12px}.copy-ruta{margin-left:0}}
@media(max-width:640px){.kpis{grid-template-columns:1fr}.fila{grid-template-columns:1fr}#player{top:auto;bottom:14px;right:12px}}
</style></head><body>
<div id="bg"></div>
<nav class="nav">
<div class="brand"><span class="term">&gt;_</span><span>ZETA-CORE</span><span class="ver">v2.0</span></div>
<div class="nav-r">
<span class="sys"><i class="punto" id="cdot"></i><span id="ctxt">Verificando...</span><span id="lat"></span></span>
<button class="btn" id="copyurl">&#x29C9; Base URL</button>
<a class="btn" href="/admin">Admin</a>
</div>
</nav>
<div class="wrap">
<section class="hero">
<div class="pill">[ &#9889; HIGH-SPEED REST API &amp; BOT CORE ]</div>
<h1>Descargas multimedia<br><span class="grad">a velocidad terminal.</span></h1>
<p class="sub">API REST de descarga y scraping para bots de WhatsApp: YouTube, TikTok, X, Instagram y Facebook. Respuestas JSON rapidas, streaming binario y autenticacion por API Key.</p>
<div class="urlbox"><span class="sym">$</span><code id="baseurl">https://...</code><button id="copybase">COPIAR</button></div>
<div class="authbox">
<span class="chip2">auth query: <b>?key=TU_API_KEY</b></span>
<span class="chip2">auth header: <i>x-api-key: TU_API_KEY</i></span>
</div>
</section>
<div class="kpis">
<div class="kpi"><div class="k">Estado del servidor</div><div class="v"><i class="mini-dot" id="kpidot"></i><span id="kpist">Verificando</span></div></div>
<div class="kpi"><div class="k">Formato de respuesta</div><div class="v">JSON / Stream</div></div>
<div class="kpi"><div class="k">Endpoints disponibles</div><div class="v" id="kpicount">-</div></div>
<div class="kpi"><div class="k">Seguridad</div><div class="v">API Key Auth</div></div>
</div>
<section>
<h2><span class="n">01</span> Explorador de endpoints</h2>
<div class="eps" id="eps"></div>
</section>
<section>
<h2><span class="n">02</span> Integracion rapida</h2>
<div class="term-win">
<div class="term-bar"><span class="d r"></span><span class="d y"></span><span class="d g"></span>
<div class="tabs"><button class="tab on" data-tab="curl">cURL</button><button class="tab" data-tab="js">JavaScript</button><button class="tab" data-tab="py">Python</button></div>
<button class="copy-code" id="copycode">Copiar codigo</button>
</div>
<pre id="snip"></pre>
</div>
</section>
<footer>
<span>// Powered by ZETA-CORE &bull; Encrypted &amp; Fast</span>
<span><a href="/status">/status</a> &middot; <a href="/admin">/admin</a></span>
</footer>
</div>
<div id="toast"></div>
<script>
const $=id=>document.getElementById(id);
const BASE=location.origin;
const escHtml=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const GRUPOS=[
{n:'YouTube',items:[
{p:'/ytmp3',d:'Audio MP3 de un video de YouTube.',a:'query, quality'},
{p:'/ytmp4',d:'Video MP4 de YouTube con calidad elegida.',a:'query, quality'},
{p:'/ytsearch',d:'Busqueda de videos en YouTube.',a:'query, limit'}]},
{n:'TikTok',items:[
{p:'/tiktok',d:'Metadatos y links de un video de TikTok.',a:'query'},
{p:'/ttsearch',d:'Busqueda multi-fuente de videos de TikTok.',a:'query, limit'}]},
{n:'X / Twitter',items:[
{p:'/xvideo',d:'Videos de un tweet, con MP4 real en "best".',a:'query'}]},
{n:'Instagram',items:[
{p:'/instagram',d:'Video o carrusel de un post/reel publico.',a:'query'}]},
{n:'Facebook',items:[
{p:'/facebook',d:'Video de un post, watch, reel o fb.watch.',a:'query'}]},
{n:'Descargas y estado',items:[
{p:'/dl',d:'Descarga binaria en streaming. Requiere DL_KEY.',a:'query, kind, key'},
{p:'/status',d:'Estado del servicio y configuracion.',a:'-'}]}
];
const TOTAL=GRUPOS.reduce((n,g)=>n+g.items.length,0);
$('kpicount').textContent=TOTAL;
$('baseurl').textContent=BASE;
const PT={
'/ytmp3':[['query','string',1,'Texto de busqueda o enlace/ID de YouTube'],['quality','string',0,'best | 360p | 480p | 720p | 1080p']],
'/ytmp4':[['query','string',1,'Texto de busqueda o enlace/ID de YouTube'],['quality','string',0,'best | 360p | 480p | 720p | 1080p']],
'/ytsearch':[['query','string',1,'Texto a buscar'],['limit','number',0,'1-20']],
'/tiktok':[['query','string',1,'Enlace del video de TikTok']],
'/ttsearch':[['query','string',1,'Texto a buscar'],['limit','number',0,'1-20']],
'/xvideo':[['query','string',1,'URL del tweet']],
'/instagram':[['query','string',1,'Enlace del post/reel publico']],
'/facebook':[['query','string',1,'Enlace del post, watch o reel']],
'/dl':[['query','string',1,'URL o videoId'],['kind','string',1,'video | audio | tiktok | x | instagram | facebook'],['quality','string',0,'Solo YouTube: best | 360p | 480p | 720p | 1080p'],['key','string',0,'DL_KEY (o header x-api-key)']],
'/status':[['-','-','0','Sin parametros']]
};
function filaParams(p){const rows=PT[p]||[];return '<table class="ptable"><tr><th>param</th><th>tipo</th><th>req</th><th>descripcion</th></tr>'+rows.map(r=>'<tr><td>'+escHtml(r[0])+'</td><td>'+escHtml(r[1])+'</td><td>'+(r[2]?'<span class="ob">obligatorio</span>':'<span class="op">opcional</span>')+'</td><td>'+escHtml(r[3])+'</td></tr>').join('')+'</table>'}
const ES_BUSQUEDA={'ytsearch':1,'ttsearch':1};
const ES_YT={'ytmp3':1,'ytmp4':1,'ytsearch':1};
const ES_URL={'tiktok':1,'xvideo':1,'instagram':1,'facebook':1};
const QSEL='<option value="best">best</option><option value="360p">360p</option><option value="480p">480p</option><option value="720p" selected>720p</option><option value="1080p">1080p</option>';
const KSEL='<option value="video">Video YouTube</option><option value="audio">Audio YouTube</option><option value="tiktok">TikTok</option><option value="x">X/Twitter</option><option value="instagram">Instagram</option><option value="facebook">Facebook</option>';
$('eps').innerHTML=GRUPOS.map(g=>'<div class="grupo-t">// '+escHtml(g.n)+'</div>'+g.items.map(e=>{
const id=e.p.slice(1).replace(/\\W/g,'');
const esStatus=e.p==='/status';
const esDl=e.p==='/dl';
const esB=!!ES_BUSQUEDA[id];
const esYt=!!ES_YT[id];
const ph=esStatus?'':(esB||esYt&&!ES_URL[id]&&!esDl?'Texto a buscar':esDl?'https://... enlace del video (kind: video, audio, tiktok, x, instagram, facebook)':'https://... enlace del video');
let campos='';
if(!esStatus)campos+='<div><label class="fl">query</label><input class="in" id="in_'+id+'" placeholder="'+escHtml(ph)+'"></div>';
if(esYt)campos+='<div class="fila"><div><label class="fl">quality</label><select class="in" id="qt_'+id+'">'+QSEL+'</select></div>'+(esB?'<div><label class="fl">limit</label><input class="in" id="lim_'+id+'" type="number" min="1" max="20" value="5"></div>':'')+'</div>';
else if(esB)campos+='<div><label class="fl">limit</label><input class="in" id="lim_'+id+'" type="number" min="1" max="20" value="5"></div>';
if(esDl)campos+='<div class="fila"><div><label class="fl">kind</label><select class="in" id="kd_'+id+'">'+KSEL+'</select></div><div><label class="fl">key (DL_KEY)</label><input class="in" id="ky_'+id+'" type="password" placeholder="Tu DL_KEY"></div></div><div><label class="fl">quality (solo YouTube)</label><select class="in" id="qt_'+id+'">'+QSEL+'</select></div>';
return '<div class="ep"><div class="ep-top"><span class="met">GET</span><code class="ruta">'+escHtml(e.p)+'</code><button class="copy-ruta" data-ruta="'+escHtml(e.p)+'">copiar ruta</button></div><p>'+escHtml(e.d)+'</p>'+filaParams(e.p)+'<div class="campos">'+campos+'</div><button class="run" id="go_'+id+'" data-ep="'+id+'">Ejecutar Request &#9889; <span class="spin"></span></button><div class="st" id="st_'+id+'"></div><pre id="out_'+id+'"></pre></div>';
}).join('')).join('');
function hlJson(t){return escHtml(t).replace(/("(?:\\.|[^\\\\"])*")(:)?|\\b(?:true|false|null)\\b|-?\\d+(?:\\.\\d+)?/g,function(m){let c='tok-n';if(/^"/.test(m)){c=/:$/.test(m)?'tok-k':'tok-s'}else if(/^(true|false)$/.test(m)){c='tok-b'}else if(/^null$/.test(m)){c='tok-null'}return '<span class="'+c+'">'+m+'</span>'})}
function toast(msg){const t=$('toast');t.innerHTML='<b>&#10003;</b> '+escHtml(msg);t.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('show'),2200)}
function copiarTexto(txt,msg){
const ok=()=>{if(msg)toast(msg)};
if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(ok).catch(()=>fallback())}else fallback();
function fallback(){const ta=document.createElement('textarea');ta.value=txt;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy')}catch(e){}ta.remove();ok()}
}
$('copybase').onclick=()=>copiarTexto(BASE,'URL copiada al portapapeles');
$('copyurl').onclick=()=>copiarTexto(BASE,'URL copiada al portapapeles');
$('eps').addEventListener('click',function(ev){
const b=ev.target&&ev.target.closest?ev.target.closest('button'):null;
if(!b)return;
if(b.classList.contains('copy-ruta')){const r=b.getAttribute('data-ruta');copiarTexto(r,'Ruta copiada: '+r)}
else if(b.classList.contains('run')){probarEp(b.getAttribute('data-ep'))}
});
function probarEp(id){
const esStatus=id==='status';
const inp=$('in_'+id),st=$('st_'+id),out=$('out_'+id);
const q=inp?inp.value.trim():'';
if(!esStatus&&!q){st.innerHTML='<span class="err">Escribe una consulta o enlace.</span>';return}
let url='/'+id+(esStatus?'':'?query='+encodeURIComponent(q));
if(id==='dl'){const k=$('ky_'+id).value.trim();url+='&kind='+encodeURIComponent($('kd_'+id).value);if(['video','audio'].includes($('kd_'+id).value))url+='&quality='+encodeURIComponent($('qt_'+id).value);if(k)url+='&key='+encodeURIComponent(k);}
if(id==='ytmp3'||id==='ytmp4')url+='&quality='+encodeURIComponent($('qt_'+id).value);
if(id==='ytsearch'||id==='ttsearch')url+='&limit='+encodeURIComponent($('lim_'+id).value||'5');
const go=$('go_'+id);
go.disabled=true;
st.innerHTML='<span style="color:var(--apagado)">Procesando...</span>';out.className='';out.textContent='';
const t0=performance.now();
(async()=>{
try{
const r=await fetch(url);const ct=r.headers.get('content-type')||'';
const ms=(performance.now()-t0).toFixed(0);
let json=null,texto;
if(ct.includes('application/json')){json=await r.json();texto=JSON.stringify(json,null,2)}
else texto='Respuesta binaria: '+ct+' ('+r.status+')';
out.innerHTML=json!==null?hlJson(texto):escHtml(texto);
out.className='visible';
st.innerHTML='<span class="code-st '+(r.ok?'ok':'err')+'">HTTP '+r.status+'</span><span class="'+(r.ok?'ok':'err')+'">'+(r.ok?'OK':'ERROR')+'</span><span class="ms">'+ms+' ms</span>';
}catch(e){st.innerHTML='<span class="err">Error: '+escHtml(e)+'</span>'}
go.disabled=false;
})();
}
const SNIPS={
curl:'# --- Video MP4 de YouTube (720p) ---\ncurl -s "https://TU-DOMINIO.vercel.app/ytmp4?query=https://www.youtube.com/watch?v=dQw4w9WgXcQ&quality=720p" \\\n  -H "x-api-key: TU_API_KEY"\n\n# --- Descarga directa en streaming (binario) ---\ncurl -L "https://TU-DOMINIO.vercel.app/dl?query=dQw4w9WgXcQ&kind=video&key=TU_DL_KEY" -o video.mp4\n\n# --- Busqueda en YouTube ---\ncurl -s "https://TU-DOMINIO.vercel.app/ytsearch?query=lofi&limit=5"',
js:'// --- Node.js / navegador (fetch nativo) ---\nconst base = "https://TU-DOMINIO.vercel.app";\n\nconst res = await fetch(base + "/ytmp4?query=" +\n  encodeURIComponent("https://www.youtube.com/watch?v=dQw4w9WgXcQ") + "&quality=720p",\n  { headers: { "x-api-key": "TU_API_KEY" } });\nconst data = await res.json();\nconsole.log(data.descarga_directa);',
py:'# --- Python (requests) ---\nimport requests\n\nbase = "https://TU-DOMINIO.vercel.app"\nr = requests.get(\n    base + "/ytmp4",\n    params={\n        "query": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",\n        "quality": "720p",\n    },\n    headers={"x-api-key": "TU_API_KEY"},\n    timeout=30,\n)\ndata = r.json()\nprint(data["descarga_directa"])'
};
let snipActual='curl';
$('snip').textContent=SNIPS.curl;
const tabs=document.querySelectorAll('.tab');
for(const tb of tabs){tb.addEventListener('click',()=>{for(const x of tabs)x.classList.remove('on');tb.classList.add('on');snipActual=tb.getAttribute('data-tab');$('snip').textContent=SNIPS[snipActual]})}
$('copycode').addEventListener('click',()=>{copiarTexto(SNIPS[snipActual]);const cc=$('copycode');cc.textContent='✓ Copiado';setTimeout(()=>{cc.textContent='Copiar codigo'},1500)});
(async function estado(){
const t0=performance.now();
try{
const r=await fetch('/status');const ms=(performance.now()-t0).toFixed(0);const j=await r.json();
if(r.ok&&j.ok){$('cdot').className='punto ok';$('ctxt').textContent='SYSTEM ONLINE';$('lat').textContent='· '+ms+'ms';$('kpidot').style.background='var(--verde)';$('kpist').textContent='200 OK · Activo'}
else{$('cdot').className='punto err';$('ctxt').textContent='API DEGRADADA';$('kpidot').style.background='#f87171';$('kpist').textContent='DEGRADADO'}
}catch(e){$('cdot').className='punto err';$('ctxt').textContent='SIN RESPUESTA';$('kpidot').style.background='#f87171';$('kpist').textContent='OFFLINE'}
})();
(async function fondo(){
try{
const r=await fetch('/fondo');const j=await r.json();
if(j&&j.ok&&j.url){const b=$('bg');b.style.backgroundImage='url("'+j.url+'")';b.style.display='block'}
}catch(e){}
})();
(function beacon(){
let vid=null;try{vid=localStorage.getItem('zeta_vid')}catch(e){}
if(!vid){try{vid=(crypto.randomUUID?crypto.randomUUID():String(Math.random()).slice(2)+Date.now());localStorage.setItem('zeta_vid',vid)}catch(e){vid='anon'}}
const ping=()=>{try{fetch('/ping?v='+encodeURIComponent(vid),{keepalive:true}).catch(()=>{})}catch(e){}};
ping();setInterval(ping,15000);
})();
(async function musica(){
try{
const r=await fetch('/musica');const j=await r.json();
if(!(j&&j.ok&&j.activa&&j.url))return;
const p=document.createElement('div');p.id='player';
p.innerHTML='<button id="pbtn" title="Reproducir / pausar">▶</button><div class="peq" id="pseek"><i id="pfill"></i></div><span class="tt">'+String(j.nombre||'música').replace(/[<>&"]/g,'')+'</span>';
document.body.appendChild(p);
const audio=new Audio();audio.src=j.url;audio.volume=0.5;audio.preload='none';
const btn=p.querySelector('#pbtn'),fill=p.querySelector('#pfill'),seek=p.querySelector('#pseek');
const icono=()=>{btn.textContent=audio.paused?'▶':'⏸'};
btn.onclick=()=>{if(audio.paused){audio.play().catch(()=>{})}else{audio.pause()}};
audio.addEventListener('play',icono);audio.addEventListener('pause',icono);
audio.addEventListener('timeupdate',()=>{if(audio.duration)fill.style.width=(audio.currentTime/audio.duration*100)+'%'});
audio.addEventListener('ended',()=>{fill.style.width='0%';icono()});
seek.onclick=(e)=>{if(!audio.duration)return;const r2=seek.getBoundingClientRect();audio.currentTime=Math.max(0,Math.min(1,(e.clientX-r2.left)/r2.width))*audio.duration};
p.style.display='flex';
audio.play().catch(()=>{});
}catch(e){}
})();
</script></body></html>`;
}
module.exports={paginaDocs};
