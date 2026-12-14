# syntax=docker/dockerfile:1

# ---------- Stage 1: install dependencies ----------
FROM node:22-alpine AS deps
WORKDIR /app

# Only the dependency list, so this layer is reused until you add or update a package
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci


# ---------- Stage 2: build the app ----------
FROM node:22-alpine AS builder
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# With output: "standalone" (next.config.ts), this also creates .next/standalone:
# a minimal server.js plus only the node_modules it actually needs
RUN --mount=type=cache,target=/app/.next/cache npm run build


# ---------- Stage 3: the image that runs ----------
# Starts again from a clean base. Nothing from the stages above is kept
# except what is copied in below (no source code, no build tools).
FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
# Listen on all interfaces. Docker sets HOSTNAME to the container ID,
# which the Next.js server would otherwise bind to.
ENV HOSTNAME=0.0.0.0

# --chown: the files belong to the non-root "node" user that comes with the Node image
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
COPY --from=builder --chown=node:node /app/public ./public
# Seed JSON files; also what a new named volume on /app/data starts with
COPY --from=builder --chown=node:node /app/data ./data

# Run as a normal user instead of root
USER node

# The commit this image was built from. CI passes it in with --build-arg GIT_SHA=...;
# a local "docker build" without it shows "dev". Declared late so the layers above stay cached.
ARG GIT_SHA=dev
# A standard label: readable with "docker inspect" without starting the app
LABEL org.opencontainers.image.revision=$GIT_SHA
# An environment variable: readable by the app, which shows it on the page
ENV APP_VERSION=$GIT_SHA

EXPOSE 3000

# Docker checks the app every 30s; after 3 failures the container is marked unhealthy
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO /dev/null http://127.0.0.1:3000/ || exit 1

# node runs directly (not via npm), so "docker stop" signals reach the app and it stops at once
CMD ["node", "server.js"]
