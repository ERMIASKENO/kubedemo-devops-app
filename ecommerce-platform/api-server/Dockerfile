FROM node:18-alpine AS dependencies
WORKDIR /app
COPY package*.json ./
RUN npm ci

FROM node:18-alpine AS builder
WORKDIR /app
COPY --from=dependencies /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:18-alpine AS production
WORKDIR /app
ENV NODE_ENV=production

# install only necessary Alpine packages (remove libvips-dev)
RUN apk add --no-cache \
    python3 \
    make \
    g++

COPY package*.json ./
RUN npm ci --omit=dev

COPY --from=builder /app/dist ./dist

# copy schema only if it exists
COPY --from=builder /app/src/schema ./src/schema 2>/dev/null || mkdir -p ./src/schema || true

EXPOSE 3000
CMD ["node", "dist/index.js"]
