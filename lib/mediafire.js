// MediaFire: 100% scraping publico, sin API key ni cookies.
// 1. GET a la pagina /file/<clave>/<nombre>/file
// 2. Se busca el boton de descarga (id="downloadButton" href="https://download...")
// 3. Se devuelve nombre, tamano (texto) y el enlace directo del CDN de MediaFire.
// MediaFire ahora pone un reto de Cloudflare (HTTP 403 "Just a moment...") a las
// IP de datacenter: si pasa eso, se pide la misma pagina renderizada por el
// lector publico r.jina.ai (HTML ya pasado el reto) y se saca el enlace de ahi.
// Reintenta hasta 3 veces por si MediaFire responde "Preparing Download".

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

function dormir(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function decodificar(texto) {
  return String(texto || '')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .trim();
}

// Acepta links /file/KEY/NAME/file, /file/KEY y /download/KEY/NAME y los
// normaliza a la pagina publica https://www.mediafire.com/file/KEY/NAME/file
function normalizarLink(input) {
  let texto = String(input || '').trim();
  const soloUrl = texto.match(/https?:\/\/[^\s]+/i);
  if (soloUrl) texto = soloUrl[0];
  if (!/^https?:\/\//i.test(texto)) {
    if (/^(www\.)?mediafire\.com\//i.test(texto)) texto = 'https://' + texto;
    else return '';
  }
  let u;
  try {
    u = new URL(texto);
  } catch {
    return '';
  }
  if (!/(^|\.)mediafire\.com$/i.test(u.hostname)) return '';
  const partes = u.pathname.split('/').filter(Boolean);
  // /download/KEY/NOMBRE -> /file/KEY/NOMBRE/file
  if (partes[0] === 'download' && partes[1]) {
    const clave = partes[1];
    const nombre = partes.slice(2).join('/');
    return `https://www.mediafire.com/file/${clave}/${nombre ? nombre + '/' : ''}file`;
  }
  if (partes[0] === 'file' && partes[1]) {
    const clave = partes[1];
    const resto = partes.slice(2);
    if (resto.length >= 2 && resto[resto.length - 1] === 'file') {
      return `https://www.mediafire.com${u.pathname}`;
    }
    const nombre = resto.join('/');
    return `https://www.mediafire.com/file/${clave}/${nombre ? nombre + '/' : ''}file`;
  }
  return '';
}

function claveDe(pagina) {
  try {
    const u = new URL(pagina);
    const partes = u.pathname.split('/').filter(Boolean);
    return partes[0] === 'file' ? partes[1] || '' : '';
  } catch {
    return '';
  }
}

function esRetoCloudflare(status, html) {
  return status === 403 && /Just a moment|_cf_chl_opt|challenges\.cloudflare\.com/i.test(html || '');
}

async function pedirHtml(url, timeoutMs = 20000, headersExtra = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      signal: ctrl.signal,
      headers: {
        'User-Agent': UA,
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'es-ES,es;q=0.9,en;q=0.8',
        'Cache-Control': 'no-cache',
        ...headersExtra
      }
    });
    const html = await res.text();
    if (esRetoCloudflare(res.status, html)) {
      const error = new Error('MediaFire HTTP 403');
      error.retoCloudflare = true;
      throw error;
    }
    if (!res.ok && res.status !== 404) throw new Error(`MediaFire HTTP ${res.status}`);
    return { status: res.status, html };
  } finally {
    clearTimeout(timer);
  }
}

// Lector publico sin clave: devuelve la pagina ya renderizada (con el boton de
// descarga real) aunque MediaFire haya puesto el reto de Cloudflare.
async function pedirHtmlPorLector(pagina, timeoutMs = 45000) {
  // markdown.new renderiza la pagina (pasa Cloudflare) y devuelve el HTML
  // con el enlace directo de descarga. Se prueba primero; si falla,
  // se cae a r.jina.ai como antes.
  const lectores = [
    { url: `https://markdown.new/${pagina}`, headers: {} },
    { url: `https://r.jina.ai/${pagina}`, headers: { 'X-Return-Format': 'html' } }
  ];
  let ultimo = null;
  for (const lector of lectores) {
    try {
      const { html } = await pedirHtml(lector.url, timeoutMs, lector.headers);
      if (html && /download\d+\.mediafire\.com/i.test(html)) return { status: 200, html };
      ultimo = new Error('El lector no devolvio el boton de descarga de MediaFire');
    } catch (e) {
      ultimo = e;
    }
  }
  const error = ultimo || new Error('El lector no devolvio el boton de descarga de MediaFire');
  error.retoCloudflare = true;
  throw error;
}

// Metadatos publicos por la API vieja de MediaFire (sin key): nombre y peso.
async function pedirInfoApi(pagina) {
  const clave = claveDe(pagina);
  if (!clave) return null;
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 12000);
    try {
      const res = await fetch(
        `https://www.mediafire.com/api/1.5/file/get_info.php?quick_key=${encodeURIComponent(clave)}&response_format=json`,
        { headers: { 'User-Agent': UA, Accept: 'application/json' }, signal: ctrl.signal }
      );
      if (!res.ok) return null;
      const data = await res.json();
      const info = data && data.response && data.response.file_info;
      if (data && data.response && data.response.result === 'Success' && info) return info;
      return null;
    } finally {
      clearTimeout(timer);
    }
  } catch {
    return null;
  }
}

function formatoTamano(bytes) {
  const n = Number(bytes) || 0;
  if (n <= 0) return '';
  const unidades = ['B', 'KB', 'MB', 'GB', 'TB'];
  let valor = n;
  let i = 0;
  while (valor >= 1024 && i < unidades.length - 1) {
    valor /= 1024;
    i += 1;
  }
  return `${valor.toFixed(valor >= 100 || i === 0 ? 0 : valor >= 10 ? 1 : 2)}${unidades[i]}`;
}

function extraerDescarga(html) {
  const boton = html.match(/id=["']downloadButton["'][^>]*?\bhref=["']([^"']+)["']/i)
    || html.match(/href=["']([^"']+)["'][^>]*?\bid=["']downloadButton["']/i);
  let enlace = boton ? boton[1] : '';
  if (!enlace) {
    const directo = html.match(/href=["']((?:https?:)?\/\/download[^"']+)["']/i);
    if (directo) enlace = directo[1];
  }
  if (!enlace) {
    const pelado = html.match(/(https?:)?\/\/download\d+\.mediafire\.com\/[^\s"'<>]+/i);
    if (pelado) enlace = pelado[0];
  }
  if (!enlace) return '';
  enlace = decodificar(enlace);
  if (enlace.startsWith('//')) enlace = 'https:' + enlace;
  return /^https?:\/\//i.test(enlace) ? enlace : '';
}

function extraerNombre(html, pagina) {
  const m = html.match(/class=["'][^"']*\bfilename\b[^"']*["'][^>]*>([^<]+)</i)
    || html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i);
  if (m && decodificar(m[1])) return decodificar(m[1]).replace(/\s*\|\s*MediaFire\s*$/i, '');
  try {
    const u = new URL(pagina);
    const partes = u.pathname.split('/').filter(Boolean);
    if (partes[0] === 'file' && partes[2] && partes[2] !== 'file') return decodeURIComponent(partes[2]);
  } catch {}
  return 'archivo_mediafire';
}

function extraerTamano(html) {
  const m = html.match(/File size:\s*(?:<[^>]+>\s*)*([^<]+)/i)
    || html.match(/tama[nñ]o[^:]*:\s*(?:<[^>]+>\s*)*([^<]+)/i);
  return m ? decodificar(m[1]).replace(/\s+/g, ' ').trim() : '';
}

async function resolverMediafire(input) {
  const pagina = normalizarLink(input);
  if (!pagina) {
    const error = new Error('Link de MediaFire invalido. Usa https://www.mediafire.com/file/...');
    error.statusCode = 400;
    throw error;
  }
  const info = await pedirInfoApi(pagina);
  let ultimoError = null;
  for (let intento = 1; intento <= 3; intento += 1) {
    try {
      let html = '';
      let paginaFinal = pagina;
      let porLector = false;
      try {
        const r = await pedirHtml(pagina);
        html = r.html;
      } catch (e) {
        if (!e || !e.retoCloudflare) throw e;
        porLector = true;
        const r = await pedirHtmlPorLector(pagina);
        html = r.html;
      }
      if (/Preparing Download|Be sure JavaScript is enabled/i.test(html) && !/download\d+\.mediafire\.com/i.test(html)) {
        throw new Error('MediaFire esta preparando la descarga');
      }
      let descarga = extraerDescarga(html);
      if (!descarga && !porLector) {
        // Algunos links responden con un redirect JS o meta refresh a la pagina final.
        const meta = html.match(/url=["']([^"']*mediafire\.com\/file\/[^"']+)["']/i);
        if (meta) {
          const pagina2 = normalizarLink(decodificar(meta[1]));
          if (pagina2 && pagina2 !== pagina) {
            const segunda = await pedirHtml(pagina2);
            descarga = extraerDescarga(segunda.html);
            if (descarga) {
              paginaFinal = pagina2;
              html = segunda.html;
            }
          }
        }
      }
      if (!descarga && !porLector) {
        porLector = true;
        const r = await pedirHtmlPorLector(pagina);
        html = r.html;
        descarga = extraerDescarga(html);
      }
      if (!descarga) throw new Error('No se encontro el boton de descarga en la pagina de MediaFire');
      const nombreApi = info && info.filename ? String(info.filename).trim() : '';
      return {
        ok: true,
        fuente: porLector ? 'mediafire-lector' : 'mediafire-scraping',
        link: paginaFinal,
        nombre: nombreApi || extraerNombre(html, paginaFinal),
        tamano_texto: (info && formatoTamano(info.size)) || extraerTamano(html),
        tamano_bytes: info && Number(info.size) ? Number(info.size) : 0,
        descarga_directa: descarga
      };
    } catch (e) {
      ultimoError = e;
      if (intento < 3) await dormir(900 * intento);
    }
  }
  const error = new Error(String(ultimoError && ultimoError.message || ultimoError || 'No se pudo resolver MediaFire').slice(0, 180));
  error.statusCode = 502;
  throw error;
}

module.exports = { resolverMediafire, normalizarLink };
