# ZETA-CORE API — contenedor con Node 22 + ffmpeg (paridad total con el
# runtime de Vercel: mismo handler api/index.js via server.js, PERO sin el
# limite de 60s y con /tmp persistente mientras el contenedor este vivo,
# lo que hace el mux de videos largos mucho mas confiable).
FROM node:22-bookworm-slim

# ffmpeg del sistema (apt): binFfmpeg() lo detecta solo; ffmpeg-static de
# node_modules queda como primer candidato si el postinstall lo baja.
RUN apt-get update \
  && apt-get install -y --no-install-recommends ffmpeg ca-certificates \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app
ENV NODE_ENV=production

# Dependencias primero (capa cacheable de Docker). No hay package-lock.json
# (el repo usa pnpm-lock): npm resuelve los rangos de package.json.
COPY package.json ./
RUN npm install --omit=dev

COPY api ./api
COPY lib ./lib
COPY server.js ./

EXPOSE 3000
CMD ["node", "server.js"]
