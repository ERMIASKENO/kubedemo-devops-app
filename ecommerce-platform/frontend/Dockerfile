FROM node:18-alpine AS builder
WORKDIR /app

RUN apk add --no-cache python3 make g++ git

# dependency layer
COPY package*.json ./

# debug: show package files and contents before install
RUN ls -la && cat package.json || true

# install deps (use lockfile if present) with verbose logging
RUN if [ -f package-lock.json ]; then npm ci --verbose; else npm install --verbose; fi

# copy sources and build (ensure Next.js pages/app exist)
COPY . .
RUN if [ -d "./pages" ] || [ -d "./app" ] || [ -d "./src/pages" ] || [ -d "./src/app" ]; then npm run build; else echo "ERROR: no Next.js pages/app dir" >&2; exit 1; fi

RUN npm prune --production || true

FROM node:18-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production

COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/next.config.js ./next.config.js

EXPOSE 3000
CMD ["npm", "start"]