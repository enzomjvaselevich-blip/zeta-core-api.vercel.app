// Panel de administracion (/admin) y utilidades publicas (/ping, /fondo).
// Seguridad sin costo: contrasena por env var ADMIN_PASSWORD, comparacion
// timing-safe, token de sesion HMAC-SHA256, cookie HttpOnly/Secure/SameSite=Strict,
// rate limit de login (5 fallos/min) y validacion estricta del fondo (solo pinimg.com).
// Persistencia gratis con Upstash Redis si esta configurado; fallback en memoria.
const crypto=require('node:crypto');
const { Redis }=require('@upstash/redis');

const COOKIE_NAME='zeta_admin';
const SALSA_SESION='zeta-core-admin|v1';
const DURACION_SESION_MS=12*60*60*1000;
const TTL_VISITA_MS=90*1000;
const MAX_INTENTOS=5;
const CLAVE_FONDO='zeta:admin:fondo';
const CLAVE_FONDO_DATA='zeta:admin:fondo_data';
const CLAVE_FONDO_TIPO='zeta:admin:fondo_tipo';
const CLAVE_MUSICA='zeta:admin:musica';
const CLAVE_MUSICA_DATA='zeta:admin:musica_data';
const CLAVE_MUSICA_TIPO='zeta:admin:musica_tipo';
const CLAVE_MUSICA_NOMBRE='zeta:admin:musica_nombre';
const CLAVE_ONLINE='zeta:admin:online';
const CLAVE_TOTAL='zeta:admin:visitas_total';
const MAX_IMAGEN_BYTES=2*1024*1024;
const MAX_MUSICA_BYTES=4*1024*1024;

let redis=null;
let redisIntentado=false;
function getRedis(){
if(redisIntentado)return redis;
redisIntentado=true;
const url=process.env.KV_REST_API_URL||process.env.UPSTASH_REDIS_REST_URL;
const token=process.env.KV_REST_API_TOKEN||process.env.UPSTASH_REDIS_REST_TOKEN;
if(url&&token){
try{redis=new Redis({url,token});}catch(e){redis=null;}
}
return redis;
}

const estado={
fondo:'',
fondoCargado:false,
fondoPersistente:false,
fondoData:null,
fondoDataCargado:false,
musica:'',
musicaNombre:'',
musicaCargado:false,
musicaData:null,
musicaDataCargado:false,
musicaPersistente:false,
visitantes:new Map(),
totalMemoria:0,
intentos:new Map(),
};

// El panel funciona sin configurar nada: si no hay ADMIN_PASSWORD se usa la
// clave por defecto. Con la env var puesta, esa manda.
const CONTRASENA_POR_DEFECTO='admin';
function contrasenaPropia(){
return String(process.env.ADMIN_PASSWORD||process.env.admin_password||'').trim();
}
function contrasenaAdmin(){
return contrasenaPropia()||CONTRASENA_POR_DEFECTO;
}
function contrasenaPorDefecto(){
return !contrasenaPropia();
}

function hashTexto(texto){
return crypto.createHash('sha256').update(String(texto)).digest();
}

function comparacionSegura(a,b){
const ha=hashTexto(a);
const hb=hashTexto(b);
return ha.length===hb.length&&crypto.timingSafeEqual(ha,hb);
}

function claveSesion(){
return hashTexto(contrasenaAdmin()+'|'+SALSA_SESION);
}

function firmarToken(caducidadMs){
const payload=caducidadMs.toString(36);
const firma=crypto.createHmac('sha256',claveSesion()).update(payload).digest('base64url');
return payload+'.'+firma;
}

function verificarToken(token){
const pass=contrasenaAdmin();
if(!pass||!token||typeof token!=='string')return false;
const partes=token.split('.');
if(partes.length!==2)return false;
const [payload,firma]=partes;
if(!/^[a-z0-9]+$/.test(payload))return false;
const esperada=crypto.createHmac('sha256',claveSesion()).update(payload).digest('base64url');
const a=Buffer.from(firma);
const b=Buffer.from(esperada);
if(a.length!==b.length||!crypto.timingSafeEqual(a,b))return false;
const caducidad=parseInt(payload,36);
return Number.isFinite(caducidad)&&caducidad>Date.now();
}

function obtenerCookie(req,nombre){
const crudo=req.headers.cookie||'';
for(const parte of crudo.split(';')){
const i=parte.indexOf('=');
if(i<0)continue;
if(parte.slice(0,i).trim()===nombre)return decodeURIComponent(parte.slice(i+1).trim());
}
return '';
}

function sesionValida(req){
return verificarToken(obtenerCookie(req,COOKIE_NAME));
}

function ipDe(req){
const fwd=req.headers['x-vercel-forwarded-for']||req.headers['x-forwarded-for'];
const candidato=Array.isArray(fwd)?fwd[0]:String(fwd||'').split(',')[0];
const ip=(candidato||'').trim()||req.socket?.remoteAddress||'desconocida';
return ip.replace(/[^a-zA-Z0-9:.]/g,'').slice(0,64)||'desconocida';
}

function origenValido(req){
const origen=req.headers.origin;
if(!origen)return true;
try{
return new URL(origen).host===(req.headers.host||'');
}catch(e){return false;}
}

function leerCuerpo(req,maxBytes=10240){
return new Promise((resolver)=>{
let datos='';
let excedido=false;
req.on('data',(chunk)=>{
datos+=chunk;
if(datos.length>maxBytes){excedido=true;try{req.destroy();}catch(e){}}
});
req.on('end',()=>resolver(excedido?null:datos));
req.on('error',()=>resolver(null));
});
}

function parsearJson(crudo){
try{return JSON.parse(crudo||'{}');}catch(e){return null;}
}

function leerCuerpoBinario(req,maxBytes){
return new Promise((resolver)=>{
const partes=[];
let total=0;
let excedido=false;
req.on('data',(chunk)=>{
total+=chunk.length;
if(total>maxBytes){excedido=true;try{req.destroy();}catch(e){}return;}
partes.push(chunk);
});
req.on('end',()=>resolver(excedido?null:Buffer.concat(partes)));
req.on('error',()=>resolver(null));
});
}

function detectarTipoImagen(buf){
if(!buf||buf.length<12)return null;
if(buf[0]===0xFF&&buf[1]===0xD8&&buf[2]===0xFF)return 'image/jpeg';
if(buf[0]===0x89&&buf[1]===0x50&&buf[2]===0x4E&&buf[3]===0x47)return 'image/png';
if(buf[0]===0x47&&buf[1]===0x49&&buf[2]===0x46)return 'image/gif';
if(buf.slice(0,4).toString('ascii')==='RIFF'&&buf.slice(8,12).toString('ascii')==='WEBP')return 'image/webp';
return null;
}

function detectarTipoAudio(buf){
if(!buf||buf.length<16)return null;
const ascii=(desde,n)=>buf.slice(desde,desde+n).toString('latin1');
if(ascii(0,3)==='ID3')return 'audio/mpeg';
if(buf[0]===0xFF&&(buf[1]&0xE0)===0xE0)return 'audio/mpeg';
if(ascii(0,4)==='RIFF'&&ascii(8,4)==='WAVE')return 'audio/wav';
if(ascii(0,4)==='OggS')return 'audio/ogg';
if(ascii(4,4)==='ftyp')return 'audio/mp4';
if(ascii(0,4)==='fLaC')return 'audio/flac';
return null;
}

function registrarIntentoLocal(ip){
const ahora=Date.now();
const lista=(estado.intentos.get(ip)||[]).filter(t=>ahora-t<60000);
lista.push(ahora);
estado.intentos.set(ip,lista);
if(estado.intentos.size>500){
for(const [k,v] of estado.intentos){if(v.every(t=>ahora-t>=60000))estado.intentos.delete(k);}
}
}

function intentosLocales(ip){
const ahora=Date.now();
return (estado.intentos.get(ip)||[]).filter(t=>ahora-t<60000).length;
}

async function intentosFallidos(ip){
let total=intentosLocales(ip);
const r=getRedis();
if(r){
try{
const n=await r.get('zeta:admin:intentos:'+ip);
total=Math.max(total,Number(n)||0);
}catch(e){}
}
return total;
}

async function anotarIntentoFallido(ip){
registrarIntentoLocal(ip);
const r=getRedis();
if(r){
try{
const n=await r.incr('zeta:admin:intentos:'+ip);
if(n===1)await r.expire('zeta:admin:intentos:'+ip,60);
}catch(e){}
}
}

async function limpiarIntentos(ip){
estado.intentos.delete(ip);
const r=getRedis();
if(r){try{await r.del('zeta:admin:intentos:'+ip);}catch(e){}}
}

function urlFondoValida(crudo){
const u=(crudo||'').trim();
if(!u)return {ok:false,motivo:'Falta el enlace de la imagen.'};
if(u.length>600)return {ok:false,motivo:'El enlace es demasiado largo.'};
let url;
try{url=new URL(u);}catch(e){return {ok:false,motivo:'El enlace no es una URL valida.'};}
if(url.protocol!=='https:')return {ok:false,motivo:'El enlace debe empezar con https://'};
const host=url.hostname.toLowerCase();
const esPin=host==='i.pinimg.com'||host==='pinimg.com'||host.endsWith('.pinimg.com');
if(!esPin)return {ok:false,motivo:'Solo se aceptan imagenes de Pinterest (pinimg.com).'};
if(!/\.(jpe?g|png|webp|gif)(\?|$)/i.test(url.pathname))return {ok:false,motivo:'El enlace debe apuntar a una imagen (.jpg, .png, .webp o .gif).'};
return {ok:true,url:url.href};
}

async function resolverEnlaceFondo(crudo){
const u=(crudo||'').trim();
if(/^https:\/\/(i\.)?pin\.it\//i.test(u)){
// Los links cortos pin.it redirigen a la imagen real de i.pinimg.com.
try{
const r=await fetch(u,{redirect:'follow',signal:AbortSignal.timeout(8000),headers:{'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124.0.0.0 Safari/537.36'}});
try{await r.body?.cancel();}catch(e){}
if(r.url)return urlFondoValida(r.url);
}catch(e){}
return {ok:false,motivo:'No se pudo resolver el link corto de pin.it. Pega el enlace directo de i.pinimg.com.'};
}
return urlFondoValida(u);
}

async function cargarFondo(){
if(estado.fondoCargado)return estado.fondo;
estado.fondoCargado=true;
const r=getRedis();
if(r){
try{
const v=await r.get(CLAVE_FONDO);
if(typeof v==='string'&&v.startsWith('https://')){
estado.fondo=v;
estado.fondoPersistente=true;
}
}catch(e){}
}
return estado.fondo;
}

async function guardarFondo(url){
estado.fondo=url;
estado.fondoPersistente=!!getRedis();
const r=getRedis();
if(r){
try{
if(url){
await r.set(CLAVE_FONDO,url);
if(url!=='/fondo-archivo'){
estado.fondoData=null;
estado.fondoDataCargado=true;
await r.del(CLAVE_FONDO_DATA);
await r.del(CLAVE_FONDO_TIPO);
}
}else{
estado.fondoData=null;
estado.fondoDataCargado=true;
await r.del(CLAVE_FONDO);
await r.del(CLAVE_FONDO_DATA);
await r.del(CLAVE_FONDO_TIPO);
}
}catch(e){}
}
return estado.fondoPersistente;
}

async function cargarFondoData(){
if(estado.fondoDataCargado)return estado.fondoData;
estado.fondoDataCargado=true;
const r=getRedis();
if(r){
try{
const tipo=await r.get(CLAVE_FONDO_TIPO);
const datos=await r.get(CLAVE_FONDO_DATA);
if(typeof tipo==='string'&&typeof datos==='string'&&datos){
estado.fondoData={tipo,datos};
}
}catch(e){}
}
return estado.fondoData;
}

async function cargarMusica(){
if(estado.musicaCargado)return estado.musica;
estado.musicaCargado=true;
const r=getRedis();
if(r){
try{
const url=await r.get(CLAVE_MUSICA);
const nombre=await r.get(CLAVE_MUSICA_NOMBRE);
if(typeof url==='string'&&url){
estado.musica=url;
estado.musicaNombre=typeof nombre==='string'?nombre:'';
estado.musicaPersistente=true;
}
}catch(e){}
}
return estado.musica;
}

async function cargarMusicaData(){
if(estado.musicaDataCargado)return estado.musicaData;
estado.musicaDataCargado=true;
const r=getRedis();
if(r){
try{
const tipo=await r.get(CLAVE_MUSICA_TIPO);
const datos=await r.get(CLAVE_MUSICA_DATA);
const nombre=await r.get(CLAVE_MUSICA_NOMBRE);
if(typeof tipo==='string'&&typeof datos==='string'&&datos){
estado.musicaData={tipo,datos,nombre:typeof nombre==='string'?nombre:''};
}
}catch(e){}
}
return estado.musicaData;
}

async function guardarMusicaArchivo(tipo,buffer,nombre){
estado.musicaData={tipo,datos:buffer.toString('base64'),nombre};
estado.musicaDataCargado=true;
estado.musica='/musica-archivo';
estado.musicaNombre=nombre;
estado.musicaCargado=true;
estado.musicaPersistente=!!getRedis();
const r=getRedis();
if(r){
try{
await r.set(CLAVE_MUSICA_DATA,estado.musicaData.datos);
await r.set(CLAVE_MUSICA_TIPO,tipo);
await r.set(CLAVE_MUSICA_NOMBRE,nombre);
await r.set(CLAVE_MUSICA,'/musica-archivo');
}catch(e){}
}
return estado.musicaPersistente;
}

function urlMusicaValida(crudo){
const u=(crudo||'').trim();
if(!u)return {ok:true,vacia:true};
if(u.length>600)return {ok:false,motivo:'El enlace es demasiado largo.'};
let url;
try{url=new URL(u);}catch(e){return {ok:false,motivo:'El enlace no es una URL valida.'};}
if(url.protocol!=='https:')return {ok:false,motivo:'El enlace debe empezar con https://'};
if(!/\.(mp3|ogg|wav|m4a|aac|flac)(\?|$)/i.test(url.pathname))return {ok:false,motivo:'El enlace debe apuntar a un audio (.mp3, .ogg, .wav, .m4a, .aac o .flac).'};
return {ok:true,url:url.href,nombre:decodeURIComponent(url.pathname.split('/').pop()||'musica').slice(0,80)};
}

async function guardarMusicaUrl(url,nombre){
estado.musica=url;
estado.musicaNombre=nombre;
estado.musicaData=null;
estado.musicaDataCargado=true;
estado.musicaCargado=true;
estado.musicaPersistente=!!getRedis();
const r=getRedis();
if(r){
try{
if(url){
await r.set(CLAVE_MUSICA,url);
await r.set(CLAVE_MUSICA_NOMBRE,nombre);
await r.del(CLAVE_MUSICA_DATA);
await r.del(CLAVE_MUSICA_TIPO);
}else{
await r.del(CLAVE_MUSICA);
await r.del(CLAVE_MUSICA_NOMBRE);
await r.del(CLAVE_MUSICA_DATA);
await r.del(CLAVE_MUSICA_TIPO);
}
}catch(e){}
}
return estado.musicaPersistente;
}

async function guardarFondoArchivo(tipo,buffer){
estado.fondoData={tipo,datos:buffer.toString('base64')};
estado.fondoDataCargado=true;
estado.fondo='/fondo-archivo';
estado.fondoCargado=true;
estado.fondoPersistente=!!getRedis();
const r=getRedis();
if(r){
try{
await r.set(CLAVE_FONDO_DATA,estado.fondoData.datos);
await r.set(CLAVE_FONDO_TIPO,tipo);
await r.set(CLAVE_FONDO,'/fondo-archivo');
}catch(e){}
}
return estado.fondoPersistente;
}

function hashVisitante(crudo){
return crypto.createHash('sha256').update(String(crudo||'').slice(0,128)+'|zeta-v1').digest('hex').slice(0,10);
}

async function registrarVisita(idHash){
const ahora=Date.now();
estado.visitantes.set(idHash,ahora);
estado.totalMemoria+=1;
if(estado.visitantes.size>1000){
for(const [k,t] of estado.visitantes){if(ahora-t>TTL_VISITA_MS)estado.visitantes.delete(k);}
}
const r=getRedis();
if(r){
try{
await r.zadd(CLAVE_ONLINE,{score:ahora,member:idHash});
await r.incr(CLAVE_TOTAL);
}catch(e){}
}
}

async function instantaneaVisitas(){
const ahora=Date.now();
const r=getRedis();
if(r){
try{
await r.zremrangebyscore(CLAVE_ONLINE,'-inf',ahora-TTL_VISITA_MS);
const miembros=await r.zrange(CLAVE_ONLINE,ahora-TTL_VISITA_MS,'+inf',{byScore:true});
const total=await r.get(CLAVE_TOTAL);
const lista=(Array.isArray(miembros)?miembros:[]).slice(-50).reverse();
return {online:(Array.isArray(miembros)?miembros:[]).length,lista,total:Number(total)||0,fuente:'redis'};
}catch(e){}
}
const lista=[];
for(const [id,t] of estado.visitantes){
if(ahora-t<=TTL_VISITA_MS)lista.push({id,hace:Math.round((ahora-t)/1000)});
else estado.visitantes.delete(id);
}
lista.sort((a,b)=>a.hace-b.hace);
return {online:lista.length,lista:lista.slice(0,50),total:estado.totalMemoria,fuente:'memoria'};
}

function enviarHtml(res,status,html,extraHeaders={}){
res.statusCode=status;
res.setHeader('Content-Type','text/html; charset=utf-8');
res.setHeader('Cache-Control','no-store');
res.setHeader('X-Robots-Tag','noindex, nofollow');
for(const [k,v] of Object.entries(extraHeaders))res.setHeader(k,v);
return res.end(html);
}
