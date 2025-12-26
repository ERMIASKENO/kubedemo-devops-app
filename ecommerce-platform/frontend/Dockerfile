FROM node:18-alpine AS dependencies
WORKDIR /app
COPY package*.json ./
RUN npm ci

FROM node:18-alpine AS builder
WORKDIR /app

RUN apk add --no-cache python3 make g++ git

COPY package*.json ./
RUN if [ -f package-lock.json ]; then npm ci --no-optional --production=false; else npm install --no-optional --production=false; fi

COPY . .

RUN if [ -d "./pages" ] || [ -d "./app" ] || [ -d "./src/pages" ] || [ -d "./src/app" ]; then \
    npm run build; \
    else \
    echo "ERROR: No Next.js 'pages' or 'app' directory found in frontend." >&2; exit 1; \
    fi

RUN npm prune --production || true

FROM node:18-alpine AS production
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

COPY package*.json ./
RUN npm ci --only=production

COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/next.config.js ./

EXPOSE 3000
CMD ["npm", "start"]