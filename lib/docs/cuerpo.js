// Markup de la pagina de documentacion (lo envuelve lib/paginas.js).
const cuerpoDocs=function(){
return String.raw`
<div id="bg" aria-hidden="true"></div>
<header class="nav">
<div class="brand"><span class="term">&gt;_</span><span class="wm">ZETA<i>·</i>CORE</span><span class="ver">v2.0</span></div>
<div class="nav-r">
<span class="sys"><i class="punto" id="cdot" aria-hidden="true"></i><span id="ctxt">Verificando...</span><span id="lat"></span></span>
<button class="btn" id="copyurl">Base URL</button>
<a class="btn" href="/admin">Admin</a>
</div>
</header>
<main class="wrap">
<section class="hero">
<div class="pill"><span class="sy" aria-hidden="true">✦</span>HIGH-SPEED REST API &amp; BOT CORE<span class="sy" aria-hidden="true">✦</span></div>
<h1>Descargas multimedia<br><span class="grad">a velocidad terminal.</span></h1>
<p class="sub">API REST de descarga y scraping para bots de WhatsApp: YouTube, TikTok, X, Instagram y Facebook. Respuestas JSON rápidas, streaming binario y autenticación por API Key.</p>
<div class="orn" aria-hidden="true"><span></span>✦<span></span></div>
<div class="urlbox"><span class="sym" aria-hidden="true">$</span><code id="baseurl">https://...</code><button id="copybase">COPIAR</button></div>
<div class="authbox">
<span class="chip2"><span class="sy" aria-hidden="true">⊹</span>auth query: <b>?key=TU_API_KEY</b></span>
<span class="chip2"><span class="sy" aria-hidden="true">⊹</span>auth header: <i>x-api-key: TU_API_KEY</i></span>
</div>
</section>
<div class="kpis">
<div class="kpi"><span class="k">Estado del servidor</span><div class="v"><i class="mini-dot" id="kpidot" aria-hidden="true"></i><span id="kpist">Verificando</span></div></div>
<div class="kpi"><span class="k">Formato de respuesta</span><div class="v">JSON / Stream</div></div>
<div class="kpi"><span class="k">Endpoints disponibles</span><div class="v" id="kpicount">-</div></div>
<div class="kpi"><span class="k">Seguridad</span><div class="v">API Key Auth</div></div>
</div>
<section id="explorador">
<h2><span class="n">01</span> Explorador de endpoints</h2>
<div class="eps" id="eps"></div>
</section>
<section id="integracion">
<h2><span class="n">02</span> Integración rápida</h2>
<div class="term-win">
<div class="term-bar"><span class="d r" aria-hidden="true"></span><span class="d y" aria-hidden="true"></span><span class="d g" aria-hidden="true"></span>
<div class="tabs" role="tablist" aria-label="Lenguaje de ejemplo">
<button class="tab" role="tab" id="tab-curl" aria-selected="true" aria-controls="snip-curl" data-tab="curl">cURL</button>
<button class="tab" role="tab" id="tab-js" aria-selected="false" aria-controls="snip-js" tabindex="-1" data-tab="js">JavaScript</button>
</div>
<button class="copy-code" id="copycode">Copiar codigo</button>
</div>
<pre class="snip" id="snip-curl" role="tabpanel" aria-labelledby="tab-curl" tabindex="0"># Video MP4 de YouTube (720p)
curl -s "$BASE/ytmp4?query=$VIDEO&amp;quality=720p"

# Busqueda en YouTube
curl -s "$BASE/ytsearch?query=lofi&amp;limit=5"</pre>
<pre class="snip" id="snip-js" role="tabpanel" aria-labelledby="tab-js" tabindex="0" style="display:none">// Node.js / navegador (fetch nativo)
const base = "https://tu-dominio";
const url = base + "/ytmp4?query=" + encodeURIComponent(video) + "&amp;quality=720p";
const data = await (await fetch(url)).json();
console.log(data.descarga_directa);</pre>
</div>
</section>
<footer>
<div class="orn" aria-hidden="true"><span></span>✦<span></span></div>
<span class="ft"><span class="sy" aria-hidden="true">✦</span>Powered by ZETA-CORE<span class="sy" aria-hidden="true">·</span>Encrypted &amp; Fast<span class="sy" aria-hidden="true">✦</span></span>
<span class="fl2"><a href="/status">/status</a><span class="sy" aria-hidden="true">·</span><a href="/admin">/admin</a></span>
</footer>
</main>
<div id="toast" role="status" aria-live="polite"></div>
`;
};
module.exports={cuerpoDocs};
