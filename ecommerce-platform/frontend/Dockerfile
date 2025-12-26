FROM node:18-alpine AS builder
WORKDIR /app

RUN apk add --no-cache python3 make g++ git

# dependency layer
COPY package*.json ./
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi

# copy sources
COPY . .

# ensure Next.js entry exists before building
RUN if [ -d "./pages" ] || [ -d "./app" ] || [ -d "./src/pages" ] || [ -d "./src/app" ]; then \
      npm run build; \
    else \
      echo "ERROR: No Next.js 'pages' or 'app' directory found in frontend. Create pages/ or app/ (or place them under src/) and retry." >&2; \
      exit 1; \
    fi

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