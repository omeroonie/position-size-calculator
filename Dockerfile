FROM node:22-alpine

WORKDIR /app

# 1. Only the dependency list. This layer changes only when you add or update a package.
COPY package.json package-lock.json ./

# 2. Install. Reused from cache unless step 1 changed.
#    The cache mount keeps npm's download cache between builds, even when this step must rerun.
RUN --mount=type=cache,target=/root/.npm npm ci

# 3. Now your source code. Editing a component only rebuilds from here down.
COPY . .

# 4. Build. The cache mount keeps Next.js's own build cache between builds.
RUN --mount=type=cache,target=/app/.next/cache npm run build

ENV PORT=3000
EXPOSE 3000
CMD ["npm", "start"]