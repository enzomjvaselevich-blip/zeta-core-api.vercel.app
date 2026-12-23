// Primera parte del JS de la pagina: datos, render de endpoints y copiar.
// Se concatena con lib/docs/guion-acciones.js dentro del mismo <script>.
const guionBase=function(){
return String.raw`
(function(){
'use strict';
var $=function(i){return document.getElementById(i)};
var BASE=location.origin;
var NL=String.fromCharCode(10);
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
var GRUPOS=[
{n:'YouTube',c:'#FF5F57',items:[
{p:'/ytmp3',d:'Audio MP3 de un video de YouTube.'},
{p:'/ytmp4',d:'Video MP4 de YouTube con la calidad elegida.'},
{p:'/youtube',d:'Video o audio de YouTube (type=video|audio, format=mp4|mp3).'},
{p:'/ytsearch',d:'Busqueda de videos en YouTube.'}]},
{n:'TikTok',c:'#22D3EE',items:[
{p:'/tiktok',d:'Metadatos y links de un video de TikTok.'},
{p:'/ttsearch',d:'Busqueda multi-fuente de videos de TikTok.'}]},
{n:'X / Twitter',c:'#E5E7EB',items:[
{p:'/xvideo',d:'Videos de un tweet, con MP4 real en "best".'}]},
{n:'Instagram',c:'#F472B6',items:[
{p:'/instagram',d:'Video o carrusel de un post o reel publico.'}]},
{n:'Facebook',c:'#60A5FA',items:[
{p:'/facebook',d:'Video de un post, watch, reel o fb.watch.'}]},
{n:'Spotify',c:'#1DB954',items:[
{p:'/spotify',d:'Audio de un track de Spotify (link o nombre).'}]},
{n:'Descargas y estado',c:'#00FFA3',items:[
{p:'/dl',d:'Descarga binaria en streaming. Requiere DL_KEY.'},
{p:'/status',d:'Estado del servicio y configuracion.'}]}
];
var TOTAL=0;
for(var gi=0;gi<GRUPOS.length;gi++)TOTAL+=GRUPOS[gi].items.length;
var PT={
'/ytmp3':[['query','string',1,'Texto de busqueda o enlace/ID de YouTube'],['quality','string',0,'best | 360p | 480p | 720p | 1080p']],
'/ytmp4':[['query','string',1,'Texto de busqueda o enlace/ID de YouTube'],['quality','string',0,'best | 360p | 480p | 720p | 1080p']],
'/youtube':[['query','string',1,'Texto de busqueda o enlace/ID de YouTube'],['type','string',0,'video | audio'],['format','string',0,'mp4 | mp3'],['quality','string',0,'best | 360p | 480p | 720p | 1080p']],
'/ytsearch':[['query','string',1,'Texto a buscar'],['limit','number',0,'1-20']],
'/tiktok':[['query','string',1,'Enlace del video de TikTok']],
'/ttsearch':[['query','string',1,'Texto a buscar'],['limit','number',0,'1-20']],
'/xvideo':[['query','string',1,'URL del tweet']],
'/instagram':[['query','string',1,'Enlace del post o reel publico']],
'/facebook':[['query','string',1,'Enlace del post, watch o reel']],
'/spotify':[['query','string',1,'Enlace del track o nombre de cancion']],
'/dl':[['query','string',1,'URL o videoId'],['kind','string',1,'video | audio | tiktok | x | instagram | facebook'],['quality','string',0,'Solo YouTube: best | 360p | 480p | 720p | 1080p'],['key','string',0,'DL_KEY (o header x-api-key)']],
'/status':[['-','-','0','Sin parametros']]
};
var UI={
'/ytmp3':[['texto','query','https://... enlace o texto a buscar'],['calidad']],
'/ytmp4':[['texto','query','https://... enlace o texto a buscar'],['calidad']],
'/youtube':[['texto','query','https://... enlace o texto a buscar'],['calidad']],
'/ytsearch':[['texto','query','Texto a buscar'],['limite']],
'/tiktok':[['texto','query','https://... enlace del video']],
'/ttsearch':[['texto','query','Texto a buscar'],['limite']],
'/xvideo':[['texto','query','https://x.com/.../status/...']],
'/instagram':[['texto','query','https://instagram.com/p/...']],
'/facebook':[['texto','query','https://facebook.com/... o fb.watch/...']],
'/spotify':[['texto','query','https://open.spotify.com/track/... o nombre de cancion']],
'/dl':[['texto','query','https://... enlace del video'],['kind'],['llave','key','Tu DL_KEY']],
'/status':[]
};
var QSEL='<option value="best">best</option><option value="360p">360p</option><option value="480p">480p</option><option value="720p" selected>720p</option><option value="1080p">1080p</option>';
var KSEL='<option value="video">Video YouTube</option><option value="audio">Audio YouTube</option><option value="tiktok">TikTok</option><option value="x">X/Twitter</option><option value="instagram">Instagram</option><option value="facebook">Facebook</option>';
function idDe(p){return p.slice(1).replace(/\W/g,'')}
function tablaParams(p){
var rows=PT[p]||[];var h='<div class="tabla-wrap"><table class="ptable"><thead><tr><th scope="col">param</th><th scope="col">tipo</th><th scope="col">req</th><th scope="col">descripcion</th></tr></thead><tbody>';
for(var i=0;i<rows.length;i++){var r=rows[i];h+='<tr><td>'+esc(r[0])+'</td><td>'+esc(r[1])+'</td><td>'+(r[2]?'<span class="ob">obligatorio</span>':'<span class="op">opcional</span>')+'</td><td>'+esc(r[3])+'</td></tr>'}
return h+'</tbody></table></div>';
}
function campos(p,id){
var ui=UI[p]||[];if(!ui.length)return '';var h='';
for(var i=0;i<ui.length;i++){
var u=ui[i],t=u[0];
if(t==='texto')h+='<div><label class="fl" for="in_'+id+'">query</label><input class="in" id="in_'+id+'" type="text" placeholder="'+esc(u[2])+'" autocomplete="off" spellcheck="false"></div>';
else if(t==='calidad')h+='<div><label class="fl" for="qt_'+id+'">quality</label><select class="in" id="qt_'+id+'">'+QSEL+'</select></div>';
else if(t==='limite')h+='<div><label class="fl" for="lim_'+id+'">limit</label><input class="in" id="lim_'+id+'" type="number" min="1" max="20" value="5" inputmode="numeric"></div>';
else if(t==='kind')h+='<div class="fila"><div><label class="fl" for="kd_'+id+'">kind</label><select class="in" id="kd_'+id+'">'+KSEL+'</select></div><div><label class="fl" for="qt_'+id+'">quality (solo YouTube)</label><select class="in" id="qt_'+id+'">'+QSEL+'</select></div></div>';
else if(t==='llave')h+='<div><label class="fl" for="ky_'+id+'">key (DL_KEY)</label><input class="in" id="ky_'+id+'" type="password" placeholder="'+esc(u[2])+'" autocomplete="off"></div>';
}
return h?'<div class="campos">'+h+'</div>':'';
}
var html='';
for(var g=0;g<GRUPOS.length;g++){
var G=GRUPOS[g];
html+='<div class="grupo-t">// '+esc(G.n)+'</div>';
for(var j=0;j<G.items.length;j++){
var e=G.items[j],id=idDe(e.p);
html+='<article class="ep" style="--acc:'+G.c+'"><div class="ep-top"><span class="met">GET</span><code class="ruta">'+esc(e.p)+'</code><button class="copy-ruta" data-ruta="'+esc(e.p)+'" aria-label="Copiar la URL de '+esc(e.p)+'">copiar</button></div><p>'+esc(e.d)+'</p>'+tablaParams(e.p)+campos(e.p,id)+'<button class="run" id="go_'+id+'" data-ep="'+esc(e.p)+'">Ejecutar Request <span class="spin" aria-hidden="true"></span></button><div class="st" id="st_'+id+'" aria-live="polite"></div><div class="salida" id="box_'+id+'"><div class="salida-bar"><span class="tt">respuesta</span><span class="esp"></span><button class="copiar-json" data-out="'+id+'" hidden>copiar JSON</button></div><pre id="out_'+id+'" tabindex="0" aria-label="Cuerpo de la respuesta"></pre></div></article>';
}
}
$('eps').innerHTML=html;
$('kpicount').textContent=TOTAL;
$('baseurl').textContent=BASE;
function toast(msg){
var t=$('toast');t.innerHTML='<b>&#10003;</b> '+esc(msg);t.className='show';
clearTimeout(toast.t);toast.t=setTimeout(function(){t.className=''},2200);
}
function copiar(txt,msg){
function listo(){if(msg)toast(msg)}
if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(listo).catch(function(){respaldo()})}else{respaldo()}
function respaldo(){
var ta=document.createElement('textarea');ta.value=txt;ta.style.position='fixed';ta.style.opacity='0';ta.style.top='0';
document.body.appendChild(ta);ta.select();try{document.execCommand('copy')}catch(e){}ta.remove();listo();
}
}
$('copybase').addEventListener('click',function(){copiar(BASE,'URL base copiada')});
$('copyurl').addEventListener('click',function(){copiar(BASE,'URL base copiada')});
`;
};
module.exports={guionBase};
