// Parte 2 del JS: ejecutar un endpoint y manejar los botones de cada tarjeta.
const guionAcciones=function(){
return String.raw`
function leer(pref,id){var el=$(pref+'_'+id);return el?el.value:''}
function probarEp(ruta){
var id=idDe(ruta),st=$('st_'+id),box=$('box_'+id),out=$('out_'+id),go=$('go_'+id);
var esStatus=ruta==='/status';
var q=leer('in',id)?leer('in',id).trim():'';
if(!esStatus&&!q){st.innerHTML='<span class="err">Escribe una consulta o enlace.</span>';return}
var url=ruta;
if(!esStatus)url+='?query='+encodeURIComponent(q);
if(ruta==='/dl'){
var kd=leer('kd',id),ky=leer('ky',id)?leer('ky',id).trim():'';
url+='&kind='+encodeURIComponent(kd);
if(kd==='video'||kd==='audio')url+='&quality='+encodeURIComponent(leer('qt',id));
if(ky)url+='&key='+encodeURIComponent(ky);
}
if(ruta==='/ytmp3'||ruta==='/ytmp4'||ruta==='/youtube')url+='&quality='+encodeURIComponent(leer('qt',id));
if(ruta==='/ytsearch'||ruta==='/ttsearch'){
var lim=parseInt(leer('lim',id)||'5',10);
if(!(lim>=1))lim=1;if(lim>20)lim=20;
url+='&limit='+lim;
}
go.disabled=true;
st.innerHTML='<span class="pensa">Procesando...</span>';
box.className='salida';out.textContent='';
var copia=box.querySelector('.copiar-json');if(copia)copia.hidden=true;
var t0=performance.now();
fetch(url).then(function(r){
return r.text().then(function(texto){return {r:r,texto:texto,ct:r.headers.get('content-type')||''}});
}).then(function(res){
var ms=Math.round(performance.now()-t0),r=res.r;
if(res.ct.indexOf('application/json')>-1){
var salida=res.texto;
try{salida=JSON.stringify(JSON.parse(res.texto),null,2)}catch(e){}
out.textContent=salida;
if(copia)copia.hidden=false;
}else{
out.textContent='Respuesta binaria: '+res.ct+' ('+r.status+')';
}
var kb=Math.max(1,Math.round(res.texto.length/1024));
st.innerHTML='<span class="code-st '+(r.ok?'ok':'err')+'">HTTP '+r.status+'</span><span class="'+(r.ok?'ok':'err')+'">'+(r.ok?'OK':'ERROR')+'</span><span class="ms">'+ms+' ms &middot; '+kb+' KB</span>';
box.className='salida visible';
}).catch(function(err){
st.innerHTML='<span class="err">Error: '+esc(err&&err.message?err.message:err)+'</span>';
}).then(function(){go.disabled=false});
}
$('eps').addEventListener('click',function(ev){
var b=ev.target.closest?ev.target.closest('button'):null;if(!b)return;
if(b.classList.contains('copy-ruta')){
var ruta=b.getAttribute('data-ruta');
copiar(BASE+ruta,'URL copiada: '+ruta);
b.classList.add('hecho');setTimeout(function(){b.classList.remove('hecho')},1200);
}else if(b.classList.contains('run')){probarEp(b.getAttribute('data-ep'))}
else if(b.classList.contains('copiar-json')){
copiar($('out_'+b.getAttribute('data-out')).textContent,'Respuesta copiada');
}
});
`;
};
module.exports={guionAcciones};
