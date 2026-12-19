// /spotify — Descarga de audio de Spotify por scraping casero.
// Sin API oficial de Spotify ni claves: scrapea el embed publico de Spotify
// (open.spotify.com/embed/track/<id>) para obtener metadata completa (titulo,
// artista, album, duracion, fecha de lanzamiento, cover art en alta resolucion
// y preview MP3 de ~30s). Para el audio completo intenta proveedores de
// scraping (servicios publicos que resuelven el MP3 completo); si ninguno
// responde, cae al preview de 30s de Spotify (siempre disponible).
const secureApi = require('../secure-api');

const BOT_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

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
          signal: AbortSignal.timeout(20000),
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

async function fetchSpotifyAudio(inputUrl, parentSignal) {
  const trackId = extraerTrackId(inputUrl);
  if (!trackId) {
    throw secureApi.apiError(400, 'No se reconoce el enlace de Spotify. Acepta open.spotify.com/track/<id> o spotify:track:<id>.');
  }
  const urlSpotify = `https://open.spotify.com/track/${trackId}`;

  const meta = await metadataDeSpotify(trackId, parentSignal);

  // Intentar proveedores de audio completo.
  const completo = await resolverAudioCompleto(trackId, urlSpotify);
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

module.exports = { fetchSpotifyAudio, extraerTrackId };
