# syntax=docker/dockerfile:1.7

# -----------------------------------------------------------------------------
# Etapa 1: build de Vue 3 con Vite y pnpm (version fijada en package.json)
# -----------------------------------------------------------------------------
FROM docker.io/library/node:26-alpine@sha256:6bd9ab43c0ec0190ca7b2d193906cb8b7edf6e7f4afa43ddeccd6452710bffb5 AS build
WORKDIR /app

# corepack instala la version exacta de pnpm declarada en packageManager.
RUN corepack enable

# Copiar primero los manifiestos para que la capa de dependencias se cachee
# mientras no cambien package.json / pnpm-lock.yaml.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
RUN pnpm install --frozen-lockfile

COPY . .
# Vite compila en modo production: constants.ts hornea la URL publica de la API.
RUN pnpm run build

# -----------------------------------------------------------------------------
# Etapa 2: runtime estatico con nginx no privilegiado
# -----------------------------------------------------------------------------
FROM docker.io/nginxinc/nginx-unprivileged:1.30-alpine@sha256:f5116ed4606f3eb015dd4a8e28cb9b351476dc0ad4bc6e9f93b19cec130cdf03 AS runtime

ARG VERSION=0.0.0
LABEL org.opencontainers.image.title="TFG UNIR Vue 3 frontend"
LABEL org.opencontainers.image.version="${VERSION}"
LABEL org.opencontainers.image.description="Frontend Vue 3 del TFG UNIR"
LABEL org.opencontainers.image.vendor="TFG UNIR"
LABEL org.opencontainers.image.licenses="MIT"

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

# La imagen base nginx-unprivileged ya corre como nginx (uid 101); se declara
# explicitamente para que el runtime nunca sea root.
USER nginx

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -q --spider http://localhost:8080/ || exit 1

# La imagen base ya arranca nginx en foreground con el usuario nginx.
