// /spotify — Descarga de audio de Spotify por scraping casero.
// Sin API oficial de Spotify ni claves: scrapea el embed publico de Spotify
// (open.spotify.com/embed/track/<id>) para obtener metadata completa (titulo,
// artista, album, duracion, fecha de lanzamiento, cover art en alta resolucion
// y preview MP3 de ~30s). Para el audio completo intenta proveedores de
// scraping (servicios publicos que resuelven el MP3 completo); si ninguno
// responde, cae al preview de 30s de Spotify (siempre disponible).
const secureApi = require('../secure-api');
const { searchYoutube } = require('./ytsearch');
const { getYoutubeAudio } = require('./ytmp3');

const BOT_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

// Cache del token anonimo de Spotify (extraido del embed).
let tokenCache = { token: null, expiresAt: 0 };

async function obtenerTokenAnonimo(parentSignal) {
  if (tokenCache.token && tokenCache.expiresAt > Date.now() + 60000) return tokenCache.token;
  try {
    const html = await pedirTexto('https://open.spotify.com/embed/track/4uLU6hMCjMI75M1A2tKUQC', parentSignal, 15000);
    const m = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
    if (!m) return null;
    const d = JSON.parse(m[1]);
    const session = d?.props?.pageProps?.state?.settings?.session;
    if (session?.accessToken) {
      tokenCache.token = session.accessToken;
      tokenCache.expiresAt = Number(session.accessTokenExpirationTimestampMs) || (Date.now() + 30 * 60 * 1000);
      return tokenCache.token;
    }
  } catch (e) {}
  return null;
}

async function buscarTrackSpotify(query, parentSignal) {
  const token = await obtenerTokenAnonimo(parentSignal);
  if (!token) return null;
  try {
    const r = await fetch('https://api.spotify.com/v1/search?q=' + encodeURIComponent(query) + '&type=track&limit=5', {
      headers: { 'Authorization': 'Bearer ' + token, 'Accept': 'application/json' },
      signal: parentSignal ? AbortSignal.any([parentSignal, AbortSignal.timeout(10000)]) : AbortSignal.timeout(10000),
    });
    if (!r.ok) return null;
    const j = await r.json();
    const items = j?.tracks?.items;
    if (Array.isArray(items) && items.length) {
      const t = items[0];
      return 'https://open.spotify.com/track/' + t.id;
    }
  } catch (e) {}
  return null;
}

function extraerTrackId(input) {
  const s = String(input || '').trim();
  let m = s.match(/spotify\.com\/(?:embed\/)?track\/([A-Za-z0-9]+)/i);
  if (m) return m[1];
  m = s.match(/spotify:track:([A-Za-z0-9]+)/i);
  if (m) return m[1];
  if (/^[A-Za-z0-9]{22}$/.test(s)) return s;
  return null;
}

function desescaparUrl(url) {
  return String(url || '')
    .replace(/\\\\\//g, '/')
    .replace(/\\\\u0026/gi, '&')
    .replace(/&amp;/g, '&');
}

async function pedirTexto(url, parentSignal, timeoutMs = 15000) {
  const senal = parentSignal ? AbortSignal.any([parentSignal, AbortSignal.timeout(timeoutMs)]) : AbortSignal.timeout(timeoutMs);
  const r = await fetch(url, {
    headers: { 'User-Agent': BOT_UA, 'Accept-Language': 'es-ES,es;q=0.9', Accept: 'text/html,application/json' },
    redirect: 'follow',
    signal: senal,
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.text();
}

// Scrapea el embed publico de Spotify y devuelve metadata completa.
// Enriquece el album (y otros datos) usando la API publica de iTunes.
async function enriquecerItunes(titulo, artista) {
  const salida = { album: null, genero: null };
  try {
    const q = encodeURIComponent((artista || '') + ' ' + (titulo || ''));
    const r = await fetch('https://itunes.apple.com/search?term=' + q + '&media=music&limit=1', {
      headers: { 'User-Agent': BOT_UA, Accept: 'application/json' },
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) return salida;
    const j = await r.json();
    const it = Array.isArray(j && j.results) && j.results[0];
    if (it) {
      if (it.collectionName) salida.album = String(it.collectionName);
      if (it.primaryGenreName) salida.genero = String(it.primaryGenreName);
    }
  } catch (e) {}
  return salida;
}

async function metadataDeSpotify(trackId, parentSignal) {
  const html = await pedirTexto(`https://open.spotify.com/embed/track/${trackId}`, parentSignal, 15000);
  const m = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  if (!m) throw new Error('Spotify no expuso __NEXT_DATA__');
  const data = JSON.parse(m[1]);
  const entity = data?.props?.pageProps?.state?.data?.entity;
  if (!entity || entity.type !== 'track') throw new Error('Spotify no devolvio una track valida');

  const titulo = String(entity.title || entity.name || '').trim() || 'track de Spotify';
  const artistas = Array.isArray(entity.artists) ? entity.artists.map((a) => a?.name).filter(Boolean) : [];
  const artista = artistas.join(', ') || null;
  const itunes = await enriquecerItunes(titulo, artista);
  const album = itunes.album;
  const fechaIso = entity.releaseDate?.isoString || null;
  const duracionSeg = Number.isFinite(Number(entity.duration)) ? Math.round(Number(entity.duration) / 1000) : null;
  const previewUrl = entity.audioPreview?.url || null;
  const imagenes = Array.isArray(entity.visualIdentity?.image) ? entity.visualIdentity.image : [];
  // Elegir la imagen de mayor resolucion disponible.
  const cover = imagenes.reduce((acc, img) => {
    if (!img?.url) return acc;
    if (!acc || (img.maxWidth || 0) > (acc.maxWidth || 0)) return img;
    return acc;
  }, null);
  const miniatura = cover?.url ? desescaparUrl(cover.url) : null;

  return {
    titulo,
    artista,
    album,
    genero: itunes.genero,
    fecha: fechaIso,
    duracion: duracionSeg,
    miniatura,
    preview: previewUrl,
    explicito: Boolean(entity.isExplicit),
  };
}

// Proveedores de scraping publicos que resuelven el MP3 completo.
// Cada uno devuelve { url } o null. Se prueban en orden; el primero que
// responda con un enlace valido gana.
const PROVEEDORES = [
  {
    nombre: 'knightbot',
    async resolver(trackId, urlSpotify) {
      try {
        const r = await fetch(`https://knightbotapi.stream/api/spotify?apikey=knight&url=${encodeURIComponent(urlSpotify)}`, {
          headers: { 'User-Agent': BOT_UA, Accept: 'application/json' },
          signal: AbortSignal.timeout(5000),
        });
        if (!r.ok) return null;
        const j = await r.json();
        const link = j?.result?.download || j?.result?.dl_url || j?.result?.dl;
        if (typeof link === 'string' && /^https?:\/\//i.test(link)) return link;
        return null;
      } catch { return null; }
    },
  },
];

async function resolverAudioCompleto(trackId, urlSpotify) {
  for (const prov of PROVEEDORES) {
    try {
      const link = await prov.resolver(trackId, urlSpotify);
      if (link) return { proveedor: prov.nombre, url: link };
    } catch {}
  }
  return null;
}

// Resuelve audio completo via YouTube scraping (PO token + proveedores).
// Busca el tema en YouTube y devuelve una URL /dl de la propia API.
async function resolverYoutubeCompleto(titulo, artista, req, parsedUrl) {
  try {
    const query = String((artista ? artista + ' ' : '') + (titulo || '')).trim();
    if (!query) return null;
    const yt = await getYoutubeAudio(query);
    const videoId = yt?.videoId;
    if (!videoId) return null;
    // Construir URL /dl (proxy de la API) para que la descarga salga por la
    // misma IP que el scraping (evita el bloqueo por IP de googlevideo).
    const hostCab = (req && req.headers && typeof req.headers.host === 'string') ? req.headers.host.trim() : '';
    const dlKey = process.env.DL_KEY || process.env.dl_key || '';
    if (hostCab && !hostCab.includes(' ')) {
      const proto = (req.headers['x-forwarded-proto'] || '').toString().split(',')[0].trim() === 'http' ? 'http' : 'https';
      return { proveedor: 'youtube-scraping', url: proto + '://' + hostCab + '/dl?query=' + encodeURIComponent(videoId) + '&kind=audio&key=' + encodeURIComponent(dlKey) };
    }
    // Fallback: URL directa de googlevideo (puede estar amarrada a la IP).
    if (yt?.media?.url) return { proveedor: 'youtube-scraping', url: yt.media.url };
    return null;
  } catch (e) { return null; }
}

// (legacy) samplecut deshabilitado por rate-limit; se mantiene por compatibilidad.
async function resolverSamplecut(titulo, artista) { return null; }

async function buscarItunes(query, parentSignal) {
  try {
    const q = encodeURIComponent(String(query || '').trim());
    const r = await fetch('https://itunes.apple.com/search?term=' + q + '&media=music&limit=1', {
      headers: { 'User-Agent': BOT_UA, Accept: 'application/json' },
      signal: parentSignal ? AbortSignal.any([parentSignal, AbortSignal.timeout(8000)]) : AbortSignal.timeout(8000),
    });
    if (!r.ok) return null;
    const j = await r.json();
    const it = Array.isArray(j && j.results) && j.results[0];
    if (!it) return null;
    const cover = it.artworkUrl100 ? it.artworkUrl100.replace('100x100', '600x600') : null;
    return {
      titulo: it.trackName || it.collectionName || 'track',
      artista: it.artistName || null,
      album: it.collectionName || null,
      genero: it.primaryGenreName || null,
      fecha: it.releaseDate || null,
      duracion: it.trackTimeMillis ? Math.round(it.trackTimeMillis / 1000) : null,
      miniatura: cover,
      preview: it.previewUrl || null,
    };
  } catch (e) { return null; }
}

async function fetchSpotifyAudio(inputUrl, parentSignal, req, parsedUrl) {
  let trackId = extraerTrackId(inputUrl);
  if (!trackId) {
    // Tratar como busqueda por nombre.
    const encontrado = await buscarTrackSpotify(inputUrl, parentSignal);
    if (encontrado) {
      trackId = extraerTrackId(encontrado);
    }
  }
  if (!trackId) {
    // Busqueda por nombre: fallback a iTunes (Spotify search esta rate-limited).
    const it = await buscarItunes(inputUrl, parentSignal);
    if (it) {
      // Intentar audio completo via samplecut (YouTube) antes de caer al preview.
      const completo = await resolverYoutubeCompleto(it.titulo, it.artista, req, parsedUrl);
      if (completo) {
        return {
          ok: true,
          tipo: 'audio',
          titulo: it.titulo,
          artista: it.artista,
          album: it.album,
          genero: it.genero,
          fecha: it.fecha,
          duracion: it.duracion,
          miniatura: it.miniatura,
          descarga_directa: completo.url,
          preview: it.preview,
          proveedor: completo.proveedor,
          explicito: false,
          spotify_url: null,
        };
      }
      if (it.preview) {
        return {
          ok: true,
          tipo: 'preview',
          titulo: it.titulo,
          artista: it.artista,
          album: it.album,
          genero: it.genero,
          fecha: it.fecha,
          duracion: it.duracion,
          miniatura: it.miniatura,
          descarga_directa: it.preview,
          preview: it.preview,
          proveedor: 'itunes-preview',
          explicito: false,
          spotify_url: null,
          aviso: 'Busqueda por nombre: audio preview de iTunes (Spotify search no disponible).',
        };
      }
    }
    throw secureApi.apiError(400, 'No se reconoce el enlace o no se encontro la cancion. Pasa un link de Spotify o un nombre de cancion.');
  }
  const urlSpotify = `https://open.spotify.com/track/${trackId}`;

  const meta = await metadataDeSpotify(trackId, parentSignal);

  // Intentar proveedores de audio completo (knightbot + samplecut/YouTube).
  let completo = await resolverAudioCompleto(trackId, urlSpotify);
  if (!completo) completo = await resolverYoutubeCompleto(meta.titulo, meta.artista, req, parsedUrl);
  if (completo) {
    return {
      ok: true,
      tipo: 'audio',
      titulo: meta.titulo,
      artista: meta.artista,
      album: meta.album,
      genero: meta.genero,
      fecha: meta.fecha,
      duracion: meta.duracion,
      miniatura: meta.miniatura,
      descarga_directa: completo.url,
      preview: meta.preview,
      proveedor: completo.proveedor,
      explicito: meta.explicito,
      spotify_url: urlSpotify,
    };
  }

  // Respaldo: preview de 30s de Spotify (siempre disponible).
  if (meta.preview) {
    return {
      ok: true,
      tipo: 'preview',
      titulo: meta.titulo,
      artista: meta.artista,
      album: meta.album,
      genero: meta.genero,
      fecha: meta.fecha,
      duracion: meta.duracion,
      miniatura: meta.miniatura,
      descarga_directa: meta.preview,
      preview: meta.preview,
      proveedor: 'spotify-preview',
      explicito: meta.explicito,
      spotify_url: urlSpotify,
      aviso: 'Solo se obtuvo el preview de 30s de Spotify (los proveedores de audio completo no respondieron).',
    };
  }

  throw secureApi.apiError(404, 'Spotify no expuso audio para esta track (sin preview ni proveedor disponible).');
}

module.exports = { fetchSpotifyAudio, extraerTrackId, resolverYoutubeCompleto };
