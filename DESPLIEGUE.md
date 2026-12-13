# ZETA-CORE API — Despliegue fuera de Vercel (Node completo + ffmpeg)

La API es Node puro (`server.js` envuelve el MISMO handler `api/index.js` que
usa Vercel). En un servidor propio corre **sin cambios de lógica** y sin el
límite de 60s: el mux de videos largos (1080p incluido) tiene todo el tiempo
que haga falta via `DL_TIEMPO_LIMITE_MS`.

## Qué gana al salir de Vercel

| | Vercel (hoy) | Servidor propio |
|---|---|---|
| Límite por descarga | 60s forzados (`maxDuration`) | configurable (`DL_TIEMPO_LIMITE_MS`, ej. 3 min) |
| Mux de películas largas | al límite, a veces 502 `reintentar` | sobra tiempo: menos 502 |
| `/tmp` | solo mientras la lambda está tibia | persistente mientras el contenedor viva (caché de mux más útil) |
| IP de salida | pool de Vercel, bloqueos anti-bot a ráfagas | IP del host (más estable; menos "Sign in to confirm you're not a bot") |
| Costo | free | Render free / Fly ~USD 2/mes / Railway ~USD 5/mes |

## Variables de entorno

| Variable | Obligatoria | Para qué |
|---|---|---|
| `DL_KEY` | SÍ (para `/dl`, `/ytmp3`, `/ytmp4`) | clave del dueño (`enzo-flext-2026` hoy) |
| `DL_TIEMPO_LIMITE_MS` | no | presupuesto por descarga. Default: 45000/48000 (como Vercel). Recomendado en servidor propio: `180000` |
| `YOUTUBE_COOKIE` | no | cookie de YouTube (la API auto-gestiona sesión anónima sin ella) |
| `YOUTUBE_VISITOR_DATA` | no | visitor data de YouTube |
| `ADMIN_PASSWORD` | no | panel admin |
| `PORT` | no | puerto HTTP (cada plataforma lo inyecta; default 3000) |

## Opción A — Render (recomendada: plan FREE con Docker)

1. Push de este repo a GitHub (ya está).
2. En render.com: **New + → Blueprint** → elegir el repo → Render lee
   `render.yaml` (runtime docker, health-check `/`, plan free).
3. Cargar el valor de `DL_KEY` cuando lo pida (y opcionalmente las demás).
4. Deploy. URL tipo `https://zeta-core-api.onrender.com`.

Notas del plan free: el servicio se duerme tras ~15 min sin tráfico y el
primer pedido después del sleep tarda ~30-60s (el bot de WhatsApp reintentando
lo resuelve). El build tarda más que Vercel (~3-5 min).

## Opción B — Fly.io

```bash
fly launch                 # detecta Dockerfile y fly.toml (region eze)
fly secrets set DL_KEY=enzo-flext-2026
fly deploy
```

## Opción C — Railway

Railway auto-detecta el `Dockerfile` al conectar el repo (New Project →
Deploy from GitHub). Configurar `DL_KEY` en Variables. Requiere plan pago
(~USD 5/mes, incluye crédito).

## Verificación post-deploy

```bash
curl "https://TU-DOMINIO/status"          # 200, build actual, sesion ok
curl "https://TU-DOMINIO/dl?query=jNQXAC9IVRw&kind=video&key=TU_DL_KEY" -o v.mp4
curl "https://TU-DOMINIO/ytmp3?query=dQw4w9WgXcQ&key=TU_DL_KEY"
```

## Cloudflare por delante (opcional)

Si querés conservar el dominio/dns en Cloudflare: apuntá un registro
proxied (naranja) a la URL del hosting. **No** uses Cloudflare Workers para
esta API: su runtime no puede ejecutar ffmpeg ni montar `/tmp`, y su límite
de CPU (10ms free / 30s pago) no alcanza para youtubei.js + BotGuard —
por eso el deploy va en contenedor Node completo.
