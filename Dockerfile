FROM oven/bun:1.4.3 AS dependencies
# bunfig carries the @infra registry; the token is a build-time secret.
WORKDIR /src
COPY package.json bun.lock bunfig.toml ./
RUN --mount=type=cache,target=/root/.bun/install/cache \
    --mount=type=secret,id=npm_gitea_read_token,env=NPM_GITEA_READ_TOKEN \
    bun install --frozen-lockfile
COPY tsconfig.json waku.config.ts ./

FROM dependencies AS build
# waku build executes page modules and their envalid imports; placeholders
# satisfy build-time validation only and never reach the final stage.
ARG SU_AUTH_TOKEN=ci
ARG COOKIE_SECURE=false
ARG MAIL_PRODUCER_URL=ci
ARG MAIL_PRODUCER_BEARER_AUTH_TOKEN=ci
ARG PG_DSN=ci
ARG APP_VALKEY_DSN=ci
ARG RUNTIME_CONFIG_VALKEY_DSN=ci
ARG RUNTIME_CONFIG_BACKEND=file
ARG RUNTIME_CONFIG_FILE=./runtime.config.json
ARG RUNTIME_CONFIG_NAMESPACE=chaisot-web
ARG EMAIL_EVENTS_BEARER_AUTH_TOKEN=ci
ARG OTEL_EXPORTER_OTLP_ENDPOINT=ci
ARG ASSET_BASE_URL
ARG VITE_SITE_ORIGIN=http://localhost:3000
ARG BUILD_SOURCEMAPS=false
COPY src ./src
COPY public ./public
ENV NODE_ENV=production
RUN BUILD_SOURCEMAPS=$BUILD_SOURCEMAPS bun run build

FROM oven/bun:1.4.3-slim
ARG BUILD_VERSION=development
WORKDIR /app
COPY package.json bun.lock bunfig.toml ./
RUN --mount=type=cache,target=/root/.bun/install/cache \
    --mount=type=secret,id=npm_gitea_read_token,env=NPM_GITEA_READ_TOKEN \
    bun install --frozen-lockfile --production
COPY --from=build /src/dist ./dist
# The OTel preload runs from source, outside the bundle.
COPY src/instrument.ts ./src/instrument.ts
COPY src/profile-inspector.ts ./src/profile-inspector.ts
COPY src/lib ./src/lib
COPY src/globals.css ./src/globals.css
COPY src/assets/icons ./src/assets/icons
COPY src/middleware ./src/middleware
COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod 0755 /usr/local/bin/docker-entrypoint.sh
USER bun
EXPOSE 8080
ENV NODE_ENV=production PORT=8080 BUILD_VERSION=$BUILD_VERSION
CMD ["docker-entrypoint.sh"]
