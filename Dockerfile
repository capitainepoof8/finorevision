# Étape 1 : construction de l'application Nuxt
FROM node:22-bookworm-slim AS construction

# Outils de compilation pour better-sqlite3 (module natif), au cas où aucun binaire précompilé ne conviendrait
RUN apt-get update \
    && apt-get install -y --no-install-recommends python3 make g++ \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package.json package-lock.json ./
# --ignore-scripts : le postinstall « nuxt prepare » a besoin du code source, que `npm run build` prépare de toute façon
RUN npm ci --ignore-scripts

COPY . .
RUN npm run build

# Étape 2 : image finale, uniquement le build Nitro (.output embarque ses dépendances, dont better-sqlite3)
FROM node:22-bookworm-slim

WORKDIR /app

COPY --from=construction /app/.output ./.output

ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3000 \
    CHEMIN_BASE=/donnees/revision.sqlite

VOLUME /donnees
EXPOSE 3000

CMD ["node", ".output/server/index.mjs"]
