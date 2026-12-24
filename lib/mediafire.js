// MediaFire: 100% scraping publico, sin API key ni cookies.
// 1. GET a la pagina /file/<clave>/<nombre>/file
// 2. Se busca el boton de descarga (id="downloadButton" href="https://download...")
// 3. Se devuelve nombre, tamano (texto) y el enlace directo del CDN de MediaFire.
// Reintenta hasta 3 veces por si MediaFire responde la pagina "Preparing Download".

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

async function pedirHtml(url, timeoutMs = 20000) {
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
        'Cache-Control': 'no-cache'
      }
    });
    const html = await res.text();
    if (!res.ok && res.status !== 404) throw new Error(`MediaFire HTTP ${res.status}`);
    return { status: res.status, html };
  } finally {
    clearTimeout(timer);
  }
}

function extraerDescarga(html) {
  const boton = html.match(/id=["']downloadButton["'][^>]*?\bhref=["']([^"']+)["']/i)
    || html.match(/href=["']([^"']+)["'][^>]*?\bid=["']downloadButton["']/i);
  let enlace = boton ? boton[1] : '';
  if (!enlace) {
    const directo = html.match(/href=["']((?:https?:)?\/\/download[^"']+)["']/i);
    if (directo) enlace = directo[1];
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
  let ultimoError = null;
  for (let intento = 1; intento <= 3; intento += 1) {
    try {
      const { html } = await pedirHtml(pagina);
      if (/Preparing Download|Be sure JavaScript is enabled/i.test(html) && !/downloadButton/i.test(html)) {
        throw new Error('MediaFire esta preparando la descarga');
      }
      let descarga = extraerDescarga(html);
      if (!descarga) {
        // Algunos links responden con un redirect JS o meta refresh a la pagina final.
        const meta = html.match(/url=["']([^"']*mediafire\.com\/file\/[^"']+)["']/i);
        if (meta) {
          const pagina2 = normalizarLink(decodificar(meta[1]));
          if (pagina2 && pagina2 !== pagina) {
            const segunda = await pedirHtml(pagina2);
            descarga = extraerDescarga(segunda.html);
            if (descarga) {
              return {
                ok: true,
                fuente: 'mediafire-scraping',
                link: pagina2,
                nombre: extraerNombre(segunda.html, pagina2),
                tamano_texto: extraerTamano(segunda.html),
                descarga_directa: descarga
              };
            }
          }
        }
      }
      if (!descarga) throw new Error('No se encontro el boton de descarga en la pagina de MediaFire');
      return {
        ok: true,
        fuente: 'mediafire-scraping',
        link: pagina,
        nombre: extraerNombre(html, pagina),
        tamano_texto: extraerTamano(html),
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
