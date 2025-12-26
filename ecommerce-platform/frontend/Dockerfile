FROM node:18-alpine AS builder
WORKDIR /app

# optional build deps for native modules
RUN apk add --no-cache python3 make g++ git

# copy package files first for dependency layer caching
COPY package*.json ./

# install deps (use lockfile if present)
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi

# copy source and build
COPY . .
RUN npm run build

# remove dev deps to keep node_modules small
RUN npm prune --production || true

FROM node:18-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production

# copy runtime artifacts and production deps
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/next.config.js ./next.config.js

EXPOSE 3000
# use your start script (next start) defined in package.json
CMD ["npm", "start"]