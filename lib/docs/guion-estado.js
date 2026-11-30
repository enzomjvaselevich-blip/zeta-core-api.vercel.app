// Parte 4 del JS: estado del servidor, fondo, ping y musica.
const guionEstado=function(){
return String.raw`
function pintarEstado(ok,texto,lat){
var c=document.getElementById('cdot');
if(c)c.className='punto '+(ok?'ok':'err');
document.getElementById('ctxt').textContent=texto;
document.getElementById('lat').textContent=lat?'· '+lat+'ms':'';
document.getElementById('kpidot').style.background=ok?'var(--vd)':'var(--rj)';
document.getElementById('kpist').textContent=ok?'200 OK · Activo':'DEGRADADO';
}
function chequearEstado(){
var t0=performance.now();
fetch('/status',{cache:'no-store'}).then(function(r){return r.json()}).then(function(j){
var ms=Math.round(performance.now()-t0);
if(j&&j.ok)pintarEstado(true,'SYSTEM ONLINE',ms);
else pintarEstado(false,'API DEGRADADA','');
}).catch(function(){
pintarEstado(false,'SIN RESPUESTA','');
document.getElementById('kpist').textContent='OFFLINE';
});
}
chequearEstado();
setInterval(function(){if(!document.hidden)chequearEstado()},30000);
fetch('/fondo').then(function(r){return r.json()}).then(function(j){
if(!(j&&j.ok&&j.url))return;
var b=document.getElementById('bg');
b.style.backgroundImage='url('+JSON.stringify(String(j.url))+')';
b.style.display='block';
}).catch(function(){});
(function(){
var vid=null;
try{vid=localStorage.getItem('zeta_vid')}catch(e){}
if(!vid){
try{vid=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():String(Math.random()).slice(2);localStorage.setItem('zeta_vid',vid)}catch(e){vid='anon'}
}
function ping(){try{fetch('/ping?v='+encodeURIComponent(vid),{keepalive:true}).catch(function(){})}catch(e){}}
ping();setInterval(ping,15000);
})();
fetch('/musica').then(function(r){return r.json()}).then(function(j){
if(!(j&&j.ok&&j.activa&&j.url))return;
var p=document.createElement('div');
p.id='player';
p.innerHTML='<button id="pbtn" aria-label="Reproducir o pausar musica">play</button><button class="peq" id="pseek" aria-label="Buscar en la pista"><i id="pfill"></i></button><span class="tt"></span>';
document.body.appendChild(p);
p.querySelector('.tt').textContent=String(j.nombre||'musica');
var audio=new Audio();
audio.src=j.url;audio.volume=0.5;audio.preload='none';
var btn=p.querySelector('#pbtn'),fill=p.querySelector('#pfill'),seek=p.querySelector('#pseek');
function icono(){btn.textContent=audio.paused?'play':'stop'}
btn.addEventListener('click',function(){if(audio.paused){audio.play().catch(function(){})}else{audio.pause()}});
audio.addEventListener('play',icono);
audio.addEventListener('pause',icono);
audio.addEventListener('timeupdate',function(){if(audio.duration)fill.style.width=(audio.currentTime/audio.duration*100)+'%'});
audio.addEventListener('ended',function(){fill.style.width='0%';icono()});
seek.addEventListener('click',function(ev){
if(!audio.duration)return;
var r2=seek.getBoundingClientRect();
var pos=Math.max(0,Math.min(1,(ev.clientX-r2.left)/r2.width));
audio.currentTime=pos*audio.duration;
});
p.style.display='flex';
}).catch(function(){});
})();
`;
};
module.exports={guionEstado};
