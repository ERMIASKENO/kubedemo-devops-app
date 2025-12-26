FROM node:18-alpine AS builder
WORKDIR /app

# build deps for native modules (if needed)
RUN apk add --no-cache python3 make g++ git

# copy package files first for layer caching
COPY package*.json ./

# install deps: prefer lockfile, otherwise install
RUN if [ -f package-lock.json ]; then npm ci --no-optional --production=false; else npm install --no-optional --production=false; fi

# copy source
COPY . .

# ensure Next.js entry exists then build
RUN if [ -d "./pages" ] || [ -d "./app" ] || [ -d "./src/pages" ] || [ -d "./src/app" ]; then \
    npm run build; \
    else \
    echo "ERROR: No Next.js 'pages' or 'app' directory found in frontend." >&2; exit 1; \
    fi

# remove dev deps for runtime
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
