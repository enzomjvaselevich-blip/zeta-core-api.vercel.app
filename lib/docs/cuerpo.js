// Markup de la pagina de documentacion (lo envuelve lib/paginas.js).
const cuerpoDocs=function(){
return String.raw`
<a class="salta" href="#explorador">Saltar al explorador</a>
<div id="bg" aria-hidden="true"></div>
<header class="nav">
<div class="brand"><span class="term">&gt;_</span><span>ZETA-CORE</span><span class="ver">v2.0</span></div>
<div class="nav-r">
<span class="sys"><i class="punto" id="cdot" aria-hidden="true"></i><span id="ctxt">Verificando...</span><span id="lat"></span></span>
<button class="btn" id="copyurl">Base URL</button>
<a class="btn" href="/admin">Admin</a>
</div>
</header>
<main class="wrap">
<section class="hero">
<div class="pill">[ HIGH-SPEED REST API &amp; BOT CORE ]</div>
<h1>Descargas multimedia<br><span class="grad">a velocidad terminal.</span></h1>
<p class="sub">API REST de descarga y scraping para bots de WhatsApp: YouTube, TikTok, X, Instagram y Facebook. Respuestas JSON rapidas, streaming binario y autenticacion por API Key.</p>
<div class="urlbox"><span class="sym" aria-hidden="true">$</span><code id="baseurl">https://...</code><button id="copybase">COPIAR</button></div>
<div class="authbox">
<span class="chip2">auth query: <b>?key=TU_API_KEY</b></span>
<span class="chip2">auth header: <i>x-api-key: TU_API_KEY</i></span>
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
<h2><span class="n">02</span> Integracion rapida</h2>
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
<span>// Powered by ZETA-CORE &bull; Encrypted &amp; Fast</span>
<span><a href="/status">/status</a> &middot; <a href="/admin">/admin</a></span>
</footer>
</main>
<div id="toast" role="status" aria-live="polite"></div>
`;
};
module.exports={cuerpoDocs};
