// Tests de los normalizadores de proveedores publicos (Piped + Invidious).
// SIN red: solo se testea el parseo de fixtures de las respuestas reales de
// ambas APIs, que deben salir con la MISMA forma que fetchYoutubeFormatos
// (videoOnly por altura desc, audioOnly por bitrate desc, progresivos).
const test = require('node:test');
const assert = require('node:assert');
const proveedores = require('./proveedores');

// Fixture: respuesta real de Piped GET /streams/{videoId} (forma estable).
const FIXTURE_PIPED = {
  title: 'Video de prueba',
  uploader: 'Canal Prueba',
  thumbnailUrl: 'https://pipedproxy.example/vi/vid/maxres.jpg',
  duration: 1322,
  videoStreams: [
    { url: 'https://pipedproxy.example/videoplayback?id=a&itag=137', quality: '1080p', mimeType: 'video/mp4', bitrate: 4500000, videoOnly: true, itag: 137 },
    { url: 'https://pipedproxy.example/videoplayback?id=b&itag=136', quality: '720p', mimeType: 'video/mp4', bitrate: 2500000, videoOnly: true, itag: 136 },
    { url: 'https://pipedproxy.example/videoplayback?id=c&itag=135', quality: '480p', mimeType: 'video/mp4', bitrate: 1200000, videoOnly: true, itag: 135 },
    { url: 'https://pipedproxy.example/videoplayback?id=d&itag=18', quality: '360p', mimeType: 'video/mp4', bitrate: 700000, videoOnly: false, itag: 18 },
    { url: 'https://pipedproxy.example/videoplayback?id=e&itag=140', quality: 'audio-only', mimeType: 'audio/mp4', bitrate: 130000, videoOnly: true },
  ],
  audioStreams: [
    { url: 'https://pipedproxy.example/videoplayback?id=f&itag=140', quality: 'MEDIUM', mimeType: 'audio/mp4', bitrate: 130000, itag: 140 },
    { url: 'https://pipedproxy.example/videoplayback?id=g&itag=251', quality: 'HIGH', mimeType: 'audio/webm', bitrate: 160000, itag: 251 },
  ],
};

// Fixture: respuesta real de Invidious GET /api/v1/videos/{id} (campos pedidos).
const FIXTURE_INVIDIOUS = {
  title: 'Otro video',
  author: 'Canal Dos',
  lengthSeconds: 1345,
  videoThumbnails: [{ url: 'https://inv.example/vi/vid/maxres.jpg' }],
  adaptiveFormats: [
    { itag: '137', type: 'video/mp4; codecs="avc1.640028"', url: 'https://googlevideo.com/videoplayback?itag=137' },
    { itag: '136', type: 'video/mp4; codecs="avc1.64001f"', url: 'https://googlevideo.com/videoplayback?itag=136' },
    { itag: '135', type: 'video/mp4', url: 'https://googlevideo.com/videoplayback?itag=135' },
    { itag: '134', type: 'video/mp4', url: 'https://googlevideo.com/videoplayback?itag=134' },
    { itag: '140', type: 'audio/mp4; codecs="mp4a.40.2"', url: 'https://googlevideo.com/videoplayback?itag=140' },
  ],
};

test('normalizarPiped: separa videoOnly, progresivos y audio con orden correcto', () => {
  const n = proveedores.normalizarPiped(FIXTURE_PIPED);
  assert.ok(n, 'debe normalizar el fixture');
  assert.strictEqual(n.ok, true);
  assert.strictEqual(n.fuente, 'piped');
  assert.strictEqual(n.duracion, 1322);
  assert.strictEqual(n.titulo, 'Video de prueba');
  // videoOnly: solo videoOnly===true CON altura > 0 (el 'audio-only' con
  // videoOnly:true queda fuera porque su calidad no tiene Nx p).
  assert.strictEqual(n.videoOnly.length, 3, 'el audio disfrazado de videoStream no entra');
  assert.deepStrictEqual(n.videoOnly.map((v) => v.height), [1080, 720, 480], 'alturas ordenadas desc');
  assert.ok(n.videoOnly.every((v) => /^https?:/.test(v.url)));
  // progresivos: videoOnly===false con altura.
  assert.strictEqual(n.progresivos.length, 1);
  assert.strictEqual(n.progresivos[0].height, 360);
  assert.strictEqual(n.progresivos[0].itag, 18);
  // audioOnly: bitrate desc (251 webm 160k arriba de 140 m4a 130k).
  assert.deepStrictEqual(n.audioOnly.map((a) => a.bitrate), [160000, 130000]);
  assert.strictEqual(n.conPo, false, 'los proveedores no necesitan PO token');
});

test('normalizarPiped: 1080p60 parsea como 1080', () => {
  const n = proveedores.normalizarPiped({
    duration: 10,
    videoStreams: [{ url: 'https://x.example/v', quality: '1080p60', mimeType: 'video/mp4', bitrate: 1, videoOnly: true }],
    audioStreams: [],
  });
  assert.strictEqual(n.videoOnly[0].height, 1080);
});

test('normalizarPiped: devuelve null con data vacia o sin streams utiles', () => {
  assert.strictEqual(proveedores.normalizarPiped(null), null);
  assert.strictEqual(proveedores.normalizarPiped({}), null);
  assert.strictEqual(proveedores.normalizarPiped({ videoStreams: [], audioStreams: [] }), null);
  // URLs no http no cuentan.
  assert.strictEqual(proveedores.normalizarPiped({ videoStreams: [{ url: 'javascript:mal', quality: '720p', videoOnly: true }], audioStreams: [] }), null);
});

test('normalizarInvidious: construye URLs latest_version local=true por itag', () => {
  const n = proveedores.normalizarInvidious({ ...FIXTURE_INVIDIOUS, videoId: 'iJRO0l9CV2c', instancia: 'inv.nadeko.net' });
  assert.ok(n, 'debe normalizar el fixture');
  assert.strictEqual(n.ok, true);
  assert.strictEqual(n.fuente, 'invidious');
  assert.strictEqual(n.duracion, 1345);
  // videoOnly: itags conocidos ordenados por altura desc (137->1080, 136->720,
  // 135->480, 134->360).
  assert.deepStrictEqual(n.videoOnly.map((v) => v.height), [1080, 720, 480, 360]);
  assert.deepStrictEqual(n.videoOnly.map((v) => v.itag), [137, 136, 135, 134]);
  for (const v of n.videoOnly) {
    assert.ok(v.url.startsWith('https://inv.nadeko.net/latest_version?id=iJRO0l9CV2c&local=true&itag='), 'url proxeda por la instancia');
    assert.ok(v.url.endsWith('&itag=' + v.itag));
  }
  // audio itag 140.
  assert.strictEqual(n.audioOnly.length, 1);
  assert.strictEqual(n.audioOnly[0].itag, 140);
  assert.ok(n.audioOnly[0].url.includes('&itag=140'));
  // progresivo itag 18 siempre disponible como red de seguridad.
  assert.strictEqual(n.progresivos.length, 1);
  assert.strictEqual(n.progresivos[0].itag, 18);
});

test('normalizarInvidious: devuelve null sin datos o sin itags de video conocidos', () => {
  assert.strictEqual(proveedores.normalizarInvidious(null), null);
  // itags desconocidos y sin audio: nada util.
  const vacio = proveedores.normalizarInvidious({ videoId: 'x', instancia: 'inv.example', adaptiveFormats: [{ itag: '999', type: 'video/mp4' }] });
  assert.strictEqual(vacio, null);
  // con itag de video desconocido PERO audio mp4 presente: sale el lote con
  // videoOnly vacio, audio y progresivo 18 (el mux puede degradar).
  const soloAudio = proveedores.normalizarInvidious({ videoId: 'x', instancia: 'inv.example', adaptiveFormats: [{ itag: '140', type: 'audio/mp4' }] });
  assert.ok(soloAudio, 'audio solo tambien es un lote util');
  assert.strictEqual(soloAudio.videoOnly.length, 0);
  assert.strictEqual(soloAudio.audioOnly[0].itag, 140);
  assert.strictEqual(soloAudio.progresivos[0].itag, 18);
});
