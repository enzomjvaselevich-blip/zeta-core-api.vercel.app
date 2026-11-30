// Pagina de documentacion de la API (ruta /). Arma el HTML con las piezas de
// lib/docs: estilos, markup y guiones. Mismos endpoints y parametros de antes.
const {estilosDocs}=require("./docs/estilos");
const {componentesDocs}=require("./docs/componentes");
const {controlesDocs}=require("./docs/controles");
const {temaDocs}=require("./docs/tema");
const {cuerpoDocs}=require("./docs/cuerpo");
const {guionBase}=require("./docs/guion-base");
const {guionAcciones}=require("./docs/guion-acciones");
const {guionEstado}=require("./docs/guion-estado");

function paginaDocs(){
return String.raw`<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>ZETA-CORE API · Documentación</title>
<meta name="description" content="API REST de descarga y scraping para bots de WhatsApp: YouTube, TikTok, X, Instagram y Facebook. JSON rapido, streaming binario y autenticacion por API Key.">
<meta name="theme-color" content="#07080A">
<meta name="color-scheme" content="dark">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%2307080A'/%3E%3Cpath d='M9 10l6 6-6 6' stroke='%2300FFA3' stroke-width='2.5' fill='none' stroke-linecap='round' stroke-linejoin='round'/%3E%3Cpath d='M18 23h6' stroke='%2300FFA3' stroke-width='2.5' stroke-linecap='round'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,600;0,9..144,700;1,9..144,600;1,9..144,700&family=Manrope:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>`+estilosDocs()+componentesDocs()+controlesDocs()+temaDocs()+String.raw`</style>
</head>
<body>`+cuerpoDocs()+String.raw`
<script>`+guionBase()+guionAcciones()+String.raw`
var tabs=document.querySelectorAll('.tab');
var langActual='curl';
function activarTab(tb){
var lang=tb.getAttribute('data-tab');
for(var i=0;i<tabs.length;i++){var on=tabs[i]===tb;tabs[i].setAttribute('aria-selected',on?'true':'false');tabs[i].tabIndex=on?0:-1}
var bloques=document.querySelectorAll('pre.snip');
for(var j=0;j<bloques.length;j++){bloques[j].style.display=bloques[j].id==='snip-'+lang?'block':'none'}
langActual=lang;
}
for(var t=0;t<tabs.length;t++){tabs[t].addEventListener('click',function(){activarTab(this)})}
document.getElementById('copycode').addEventListener('click',function(){
copiar(document.getElementById('snip-'+langActual).textContent,'Codigo copiado');
var cc=document.getElementById('copycode');cc.textContent='Copiado';
setTimeout(function(){cc.textContent='Copiar codigo'},1500);
});
`+guionEstado()+String.raw`</script>
</body>
</html>`;
}
module.exports={paginaDocs};
