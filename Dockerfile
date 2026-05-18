# syntax=docker/dockerfile:1
# ---- build ----
FROM node:22-slim AS build
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm build

# ---- runtime ----
FROM node:22-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
# Nitro server output is self-contained.
COPY --from=build /app/.output ./.output
# Persistent local file storage (mounted as a Docker volume in compose).
ENV LOCAL_STORAGE_PATH=/app/triwizard/uploads
RUN mkdir -p /app/triwizard/uploads && chown -R node:node /app/triwizard/uploads
USER node
VOLUME ["/app/triwizard/uploads"]
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s \
  CMD node -e "fetch('http://localhost:3000/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", ".output/server/index.mjs"]
