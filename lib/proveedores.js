// ============================================================================
// PROVEEDORES PUBLICOS DE SCRAPING (TAREA del dueno: cero configuracion, sin
// cookies ni API keys). Los dos mas usados y recomendables del ecosistema:
//   1) Piped  — API JSON publica de instancias comunitarias; devuelve URLs ya
//      proxeadas por su proxy (pipedproxy), que NO estan amarradas a la IP que
//      las pidio (a diferencia de googlevideo, que exige PO token + ip=).
//   2) Invidious — /api/v1/videos para metadata y /latest_version?local=true
//      para streamear a traves del proxy de la instancia.
// Ambos son fetch puro: sirven de capa de respaldo cuando YouTube bloquea la
// IP del hosting (anti-bot) y para rellenar duracion/calidad sin cookies.
// Normalizan a la MISMA forma que fetchYoutubeFormatos (videoOnly por altura,
// audioOnly, progresivos) para que el mux de /dl los consuma sin cambios.
// ============================================================================
const { URL } = require('url');

const INSTANCIAS_PIPED = [
  'pipedapi.kavin.rocks',
  'api.piped.private.coffee',
  'pipedapi.ducks.party',
];

const INSTANCIAS_INVIDIOUS = [
  'inv.nadeko.net',
  'invidious.nerdvpn.de',
  'invidious.tiekoetter.com',
  'yt.chocolatemoo53.com',
];

// Las listas FIJAS de instancias se pudren rapido (evidencia del 13/12: Piped
// anuncio su cierre y varias instancias devuelven "Piped has shutdown"), asi
// que cada hora se consultan los DIRECTORIOS publicos de ambos proyectos y se
// barre la lista viva primero; las fijas quedan como red de seguridad.
const VIDA_LISTAS_MS = 60 * 60 * 1000;
const cacheListasVivas = { piped: { expiresAt: 0, nombres: null }, invidious: { expiresAt: 0, nombres: null } };

async function instanciasVivas(proveedor) {
  const c = cacheListasVivas[proveedor];
  if (c.nombres && c.expiresAt > Date.now()) return c.nombres;
  let vivas = [];
  try {
    if (proveedor === 'piped') {
      const r = await fetch('https://piped-instances.kavin.rocks/', { headers: { 'User-Agent': 'Mozilla/5.0', Accept: 'application/json' }, signal: AbortSignal.timeout(5000) });
      if (r.ok) {
        const j = await r.json();
        vivas = (Array.isArray(j) ? j : []).map((x) => String((x && (x.api_url || x.apiUrl)) || '').replace(/^https?:\/\//, '').replace(/\/$/, '')).filter((d) => /^[a-z0-9.\-]+$/.test(d));
      }
    } else {
      const r = await fetch('https://api.invidious.io/instances.json?sort_by=health', { headers: { 'User-Agent': 'Mozilla/5.0', Accept: 'application/json' }, signal: AbortSignal.timeout(5000) });
      if (r.ok) {
        const j = await r.json();
        vivas = (Array.isArray(j) ? j : []).filter((x) => x && x[1] && x[1].type === 'https').map((x) => String(x[0])).filter((d) => /^[a-z0-9.\-]+$/.test(d));
      }
    }
  } catch (e) { /* directorio caido: quedan las fijas */ }
  if (vivas.length) {
    c.nombres = vivas;
    c.expiresAt = Date.now() + VIDA_LISTAS_MS;
  }
  return vivas;
}

// Lista final a barrer: vivas primero (descubiertas hace <=1h), fijas detras,
// sin duplicados.
async function listaInstancias(proveedor, fijas) {
  const vivas = await instanciasVivas(proveedor);
  return [...new Set([...vivas, ...fijas])];
}

// itags de video-only de googlevideo -> altura (los esquemas de YouTube son
// estables hace anos: 137/136/135/134/133 son el escalon 1080->240 de mp4).
const ITAG_ALTURA_INVIDIOUS = { 137: 1080, 136: 720, 135: 480, 134: 360, 133: 240, 160: 144 };

async function pedirJson(instancia, ruta, timeoutMs) {
  try {
    const r = await fetch('https://' + instancia + ruta, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36', Accept: 'application/json' },
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!r.ok) return null;
    return await r.json();
  } catch (e) {
    return null;
  }
}

// Altura desde el string de calidad de Piped ('720p', '1080p60', 'audio-only').
function alturaDeCalidad(calidad) {
  const m = String(calidad || '').match(/(\d{3,4})p/);
  return m ? Number(m[1]) : 0;
}

// Normaliza la respuesta de Piped /streams al formato de fetchYoutubeFormatos.
// Exportada para tests (sin red).
function normalizarPiped(data) {
  if (!data || typeof data !== 'object') return null;
  const ok = (u) => typeof u === 'string' && /^https?:/.test(u);
  const videoOnly = (data.videoStreams || [])
    .filter((v) => v && v.videoOnly === true && ok(v.url) && alturaDeCalidad(v.quality) > 0)
    .map((v) => ({ url: v.url, itag: null, height: alturaDeCalidad(v.quality), bitrate: Number(v.bitrate) || 0, mime: String(v.mimeType || '') }))
    .sort((a, b) => b.height - a.height || b.bitrate - a.bitrate);
  const progresivos = (data.videoStreams || [])
    .filter((v) => v && v.videoOnly === false && ok(v.url) && alturaDeCalidad(v.quality) > 0)
    .map((v) => ({ url: v.url, itag: Number(v.itag) || null, height: alturaDeCalidad(v.quality), bitrate: Number(v.bitrate) || 0, mime: String(v.mimeType || '') }))
    .sort((a, b) => b.height - a.height || b.bitrate - a.bitrate);
  const audioOnly = (data.audioStreams || [])
    .filter((a) => a && ok(a.url))
    .map((a) => ({ url: a.url, itag: Number(a.itag) || null, height: 0, bitrate: Number(a.bitrate) || 0, mime: String(a.mimeType || '') }))
    .sort((a, b) => b.bitrate - a.bitrate);
  if (!videoOnly.length && !progresivos.length && !audioOnly.length) return null;
  return {
    ok: true,
    duracion: Number(data.duration) > 0 ? Number(data.duration) : 0,
    titulo: String(data.title || ''),
    canal: String(data.uploader || ''),
    miniatura: String(data.thumbnailUrl || ''),
    videoOnly,
    progresivos,
    audioOnly,
    conPo: false,
    fuente: 'piped',
  };
}

// Consulta las instancias de Piped dentro del presupuesto total.
async function pipedStreams(videoId, opciones = {}) {
  const presupuesto = Math.max(3000, Number(opciones.presupuestoMs) || 12000);
  const inicio = Date.now();
  for (const instancia of await listaInstancias('piped', INSTANCIAS_PIPED)) {
    if (Date.now() - inicio > presupuesto) return null;
    const data = await pedirJson(instancia, '/streams/' + videoId, 6000);
    const normalizado = normalizarPiped(data);
    if (normalizado) {
      normalizado.instancia = instancia;
      return normalizado;
    }
  }
  return null;
}

// Normaliza la metadata de Invidious /api/v1/videos (exportada para tests).
function normalizarInvidious(data) {
  if (!data || typeof data !== 'object') return null;
  const ok = (u) => typeof u === 'string' && /^https?:/.test(u);
  // Invidious entrega URLs de googlevideo amarradas a la IP de la INSTANCIA:
  // no sirven fuera de ella. La forma util es /latest_version con local=true
  // (proxy de la instancia), construida a partir de los itags visibles.
  const alturas = [];
  for (const f of data.adaptiveFormats || []) {
    if (!f || f.type === undefined) continue;
    const itag = Number(f.itag);
    const altura = ITAG_ALTURA_INVIDIOUS[itag];
    if (altura) alturas.push({ itag, height: altura });
  }
  const hayAudio = (data.adaptiveFormats || []).some((f) => String(f.type || '').startsWith('audio/mp4'));
  if (!alturas.length && !hayAudio) return null;
  const base = 'https://' + (data.instancia || INSTANCIAS_INVIDIOUS[0]) + '/latest_version?id=' + encodeURIComponent(data.videoId) + '&local=true';
  const videoOnly = alturas.sort((a, b) => b.height - a.height)
    .map((a) => ({ url: base + '&itag=' + a.itag, itag: a.itag, height: a.height, bitrate: 0, mime: 'video/mp4' }));
  const audioOnly = hayAudio ? [{ url: base + '&itag=140', itag: 140, height: 0, bitrate: 128000, mime: 'audio/mp4' }] : [];
  const progresivos = [{ url: base + '&itag=18', itag: 18, height: 360, bitrate: 0, mime: 'video/mp4' }];
  return {
    ok: true,
    duracion: Number(data.lengthSeconds) > 0 ? Number(data.lengthSeconds) : 0,
    titulo: String(data.title || ''),
    canal: String(data.author || ''),
    miniatura: String(data.videoThumbnails && data.videoThumbnails[0] ? data.videoThumbnails[0].url : ''),
    videoOnly,
    progresivos,
    audioOnly,
    conPo: false,
    fuente: 'invidious',
  };
}

// Consulta Invidious: metadata desde la instancia, streams via /latest_version.
async function invidiousStreams(videoId, opciones = {}) {
  const presupuesto = Math.max(3000, Number(opciones.presupuestoMs) || 12000);
  const inicio = Date.now();
  for (const instancia of await listaInstancias('invidious', INSTANCIAS_INVIDIOUS)) {
    if (Date.now() - inicio > presupuesto) return null;
    const data = await pedirJson(instancia, '/api/v1/videos/' + videoId + '?fields=title,author,lengthSeconds,adaptiveFormats,videoThumbnails', 7000);
    if (!data) continue;
    const normalizado = normalizarInvidious({ ...data, videoId, instancia });
    if (normalizado) {
      normalizado.instancia = instancia;
      return normalizado;
    }
  }
  return null;
}

// Entrada unica para /dl y ytmp: Piped primero (URLs mas estables), Invidious
// de respaldo. Devuelve el lote normalizado o null.
async function resolverFormatosProveedores(videoId, opciones = {}) {
  const presupuesto = Math.max(6000, Number(opciones.presupuestoMs) || 24000);
  const inicio = Date.now();
  const porPiped = await pipedStreams(videoId, { presupuestoMs: Math.min(14000, presupuesto - 6000) });
  if (porPiped) return porPiped;
  return invidiousStreams(videoId, { presupuestoMs: presupuesto - (Date.now() - inicio) });
}

// Duracion liviana con cache 1h (para rellenar duracion_segundos cuando el
// scrape de la watch page cae por bloqueo de IP y el extractor gano sin ella).
const duracionProveedoresCache = new Map();
async function obtenerDuracionProveedores(videoId) {
  const cacheada = duracionProveedoresCache.get(videoId);
  if (cacheada && cacheada.expiresAt > Date.now()) return cacheada.segundos;
  const lote = await resolverFormatosProveedores(videoId, { presupuestoMs: 15000 });
  const segundos = lote && lote.duracion > 0 ? lote.duracion : 0;
  if (segundos > 0) duracionProveedoresCache.set(videoId, { segundos, expiresAt: Date.now() + 60 * 60 * 1000 });
  return segundos;
}

module.exports = {
  INSTANCIAS_PIPED,
  INSTANCIAS_INVIDIOUS,
  normalizarPiped,
  normalizarInvidious,
  pipedStreams,
  invidiousStreams,
  resolverFormatosProveedores,
  obtenerDuracionProveedores,
};
