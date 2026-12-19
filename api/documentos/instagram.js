// /instagram — Extractor de posts y reels de Instagram por scraping casero.
// Sin APIs externas: usa el HTML publico del embed oficial de Instagram
// (instagram.com/p/<code>/embed/captioned) y la pagina directa del post.
// Instagram solo sirve el HTML con datos a crawlers (Googlebot, etc.); con un
// User-Agent comun de navegador responde un shell JS sin datos de media.
const secureApi = require('../secure-api');

const BOT_UA = 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)';
const NAVEGADOR_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

// Con IG_COOKIE configurada (cookie de navegador logueado, misma mecanica que
// YOUTUBE_COOKIE) se pide con sesion: desbloquea el mp4 de posts que sin ella
// solo devuelven metadatos.
function headersDePeticion() {
  const cookie = String(process.env.IG_COOKIE || process.env.ig_cookie || '').trim();
  if (!cookie) return { 'User-Agent': BOT_UA, 'Accept-Language': 'es-ES,es;q=0.9' };
  return { 'User-Agent': NAVEGADOR_UA, 'Accept-Language': 'es-ES,es;q=0.9', Cookie: cookie };
}

function extraerShortcode(inputUrl) {
  const m = String(inputUrl || '').match(/instagram\.com\/(?:[^/?#]+\/)?(?:p|reel|reels|tv)\/([A-Za-z0-9_-]+)/);
  return m ? m[1] : null;
}

function desescaparJson(texto) {
  return String(texto || '').replace(/\\\\/g, '\\').replace(/\\"/g, '"').replace(/\\u0025/g, '%').replace(/\\u0026/g, '&');
}

function extraerObjetoBalanceado(texto, desde) {
  const inicio = texto.indexOf('{', Math.max(0, desde));
  if (inicio < 0) return null;
  let depth = 0;
  let enCadena = false;
  let esc = false;
  for (let i = inicio; i < texto.length; i += 1) {
    const c = texto[i];
    if (esc) { esc = false; continue; }
    if (c === '\\') { esc = true; continue; }
    if (c === '"') enCadena = !enCadena;
    if (enCadena) continue;
    if (c === '{') depth += 1;
    else if (c === '}') {
      depth -= 1;
      if (depth === 0) return texto.slice(inicio, i + 1);
    }
  }
  return null;
}

// Las URLs de video/imagen llegan con escapes JSON residuales (\/, \u0026);
// el parser de URLs las tolera pero deja el path con barras dobles y el CDN
// responde 403. Hay que desescaparlas ANTES de usarlas.
function desescaparUrl(url) {
  return String(url || '')
    .replace(/\\\//g, '/')
    .replace(/\\u0026/gi, '&')
    .replace(/\\u0025/gi, '%')
    .replace(/&amp;/g, '&');
}

function decodificarEntidades(texto) {
  return String(texto || '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => {
      try { return String.fromCodePoint(Number(n)); } catch { return ''; }
    })
    .replace(/&#x([0-9a-fA-F]+);/g, (_, n) => {
      try { return String.fromCodePoint(parseInt(n, 16)); } catch { return ''; }
    });
}

async function pedir(url, parentSignal, timeoutMs = 10000) {
  const senal = parentSignal ? AbortSignal.any([parentSignal, AbortSignal.timeout(timeoutMs)]) : AbortSignal.timeout(timeoutMs);
  const r = await fetch(url, {
    headers: headersDePeticion(),
    redirect: 'follow',
    signal: senal,
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.text();
}

function tituloDeShortcodeMedia(sm) {
  const caption = sm?.edge_media_to_caption?.edges?.[0]?.node?.text || sm?.title || '';
  return decodificarEntidades(String(caption)).slice(0, 300) || null;
}

// El id de un post de Instagram guarda la fecha de publicacion en sus primeros
// bits (milisegundos desde la epoca propia de Instagram, 1314220021721).
function fechaDeId(id) {
  try {
    const ms = Number(BigInt(String(id)) >> 23n) + 1314220021721;
    if (!Number.isFinite(ms) || ms < 1420000000000 || ms > Date.now() + 86400000) return null;
    return new Date(ms).toISOString();
  } catch { return null; }
}

// Metadatos extra del post (autor, fecha, duracion, vistas, likes, comentarios,
// audio y descripcion) para que el bot los muestre en el caption.
function metadatosDe(sm) {
  const meta = {};
  if (!sm || typeof sm !== 'object') return meta;
  const username = sm.owner?.username;
  if (username) meta.autor = String(username);
  if (typeof sm.owner?.is_verified === 'boolean') meta.autor_verificado = sm.owner.is_verified;
  const fecha = fechaDeId(sm.id);
  if (fecha) meta.fecha = fecha;
  if (sm.video_duration != null && Number.isFinite(Number(sm.video_duration))) meta.duracion = Number(sm.video_duration);
  if (sm.video_view_count != null && Number.isFinite(Number(sm.video_view_count))) meta.vistas = Number(sm.video_view_count);
  const likes = sm.edge_liked_by?.count ?? sm.edge_media_preview_like?.count;
  if (likes != null && Number.isFinite(Number(likes))) meta.likes = Number(likes);
  const comentarios = sm.edge_media_to_comment?.count ?? sm.edge_media_to_parent_comment?.count;
  if (comentarios != null && Number.isFinite(Number(comentarios))) meta.comentarios = Number(comentarios);
  const mus = sm.clips_music_attribution_info;
  if (mus) {
    const artista = String(mus.artist_name || '').trim();
    const cancion = String(mus.song_name || '').trim();
    if (mus.uses_original_audio) meta.audio = artista ? `Original - ${artista}` : 'Audio original';
    else if (cancion || artista) meta.audio = [cancion, artista].filter(Boolean).join(' - ');
  }
  const caption = sm.edge_media_to_caption?.edges?.[0]?.node?.text || sm.title || '';
  if (caption) meta.descripcion = decodificarEntidades(String(caption)).slice(0, 1200);
  return meta;
}

function mediaDesdeShortcodeMedia(sm) {
  if (!sm || typeof sm !== 'object') return null;
  const titulo = tituloDeShortcodeMedia(sm);
  const meta = metadatosDe(sm);
  if (sm.video_url) {
    return { ok: true, tipo: 'video', titulo: titulo || 'video de Instagram', descarga_directa: desescaparUrl(sm.video_url), miniatura: sm.display_url ? desescaparUrl(sm.display_url) : null, ...meta };
  }
  const hijos = sm.edge_sidecar_to_children?.edges || [];
  if (hijos.length) {
    const links = hijos.map((e) => e?.node?.video_url || e?.node?.display_url).filter(Boolean).map(desescaparUrl);
    if (links.length) {
      const primerVideo = hijos.find((e) => e?.node?.video_url);
      if (primerVideo) {
        return { ok: true, tipo: 'video', titulo: titulo || 'video de Instagram', descarga_directa: desescaparUrl(primerVideo.node.video_url), links, miniatura: sm.display_url ? desescaparUrl(sm.display_url) : null, ...meta };
      }
      return { ok: true, tipo: 'image', titulo: titulo || 'post de Instagram', links, ...meta };
    }
    return null;
  }
  if (sm.display_url && (sm.__typename === 'GraphImage' || sm.__typename === 'GraphSidecar')) {
    return { ok: true, tipo: 'image', titulo: titulo || 'post de Instagram', links: [desescaparUrl(sm.display_url)], ...meta };
  }
  return null;
}

async function fetchInstagramVideo(inputUrl, parentSignal) {
  const shortcode = extraerShortcode(inputUrl);
  if (!shortcode) {
    throw secureApi.apiError(404, 'No se reconoce el enlace de Instagram. Acepta posts (instagram.com/p/...) y reels (instagram.com/reel/...).');
  }
  let esVideo = false;
  let metaParcial = {};

  // Estrategia 1: embed oficial con UA de crawler (expone gql_data.shortcode_media).
  try {
    const html = await pedir(`https://www.instagram.com/p/${shortcode}/embed/captioned/`, parentSignal);
    const bruto = desescaparJson(html);
    const i = bruto.indexOf('gql_data');
    if (i >= 0) {
      const objeto = extraerObjetoBalanceado(bruto, i);
      if (objeto) {
        const gql = JSON.parse(objeto);
        const sm = gql.shortcode_media || gql.data?.shortcode_media;
        esVideo = Boolean(sm && (sm.video_url || sm.is_video || sm.__typename === 'GraphVideo'));
        if (sm) metaParcial = metadatosDe(sm);
        const media = mediaDesdeShortcodeMedia(sm);
        if (media) return media;
      }
    }
  } catch (error) {
    if (parentSignal?.aborted) throw error;
  }

  // Estrategia 2: pagina directa con UA de crawler. Algunos reels no traen
  // video_url en el embed, pero la pagina directa si trae el mp4 en
  // video_versions (JSON escapado) o en los meta tags og:video / og:image.
  try {
    const html = await pedir(`https://www.instagram.com/p/${shortcode}/`, parentSignal);
    const ogVideo = (html.match(/<meta[^>]+property="og:video(?::secure_url)?"[^>]+content="([^"]+)"/) || [])[1];
    const ogTitle = decodificarEntidades((html.match(/<meta[^>]+property="og:title"[^>]+content="([^"]*)"/) || [])[1] || '');
    const ogImage = (html.match(/<meta[^>]+property="og:image"[^>]+content="([^"]+)"/) || [])[1];
    const miniatura = ogImage ? desescaparUrl(ogImage).replace(/&amp;/g, '&') : null;
    let urlVideo = ogVideo ? desescaparUrl(ogVideo) : null;
    if (!urlVideo) {
      const versiones = html.match(/video_versions.{0,160}?"url"\s*:\s*"((?:[^"\\]|\\.)*)"/s);
      if (versiones) {
        const crudo = versiones[1].replace(/\\\//g, '/').replace(/\\u0026/gi, '&').replace(/&amp;/g, '&');
        if (/^https?:\/\//i.test(crudo)) urlVideo = crudo;
      }
    }
    if (urlVideo) {
      return { ok: true, tipo: 'video', titulo: ogTitle || metaParcial.descripcion || 'video de Instagram', descarga_directa: urlVideo, miniatura, ...metaParcial };
    }
    if (!esVideo) {
      if (ogImage) {
        return { ok: true, tipo: 'image', titulo: ogTitle || 'post de Instagram', links: [desescaparUrl(ogImage)], ...metaParcial };
      }
    }
  } catch (error) {
    if (parentSignal?.aborted) throw error;
  }

  throw secureApi.apiError(404, esVideo
    ? 'El post es un video/reel pero Instagram no expone el archivo mp4 sin sesion iniciada (solo ofrece metadatos y miniatura a crawlers).'
    : 'Instagram no expuso el contenido del post: el post no existe o es privado.');
}

module.exports = { fetchInstagramVideo, headersDePeticion };
