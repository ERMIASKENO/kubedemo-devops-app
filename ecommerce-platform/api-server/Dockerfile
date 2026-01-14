# Dependencies stage - install all dependencies
FROM node:18-alpine AS dependencies
WORKDIR /app
COPY package*.json package-lock.json ./
RUN npm ci

# Builder stage - compile TypeScript
FROM node:18-alpine AS builder
WORKDIR /app
COPY --from=dependencies /app/node_modules ./node_modules
COPY package*.json ./
COPY tsconfig.json ./
COPY src ./src
RUN npm run build

FROM node:18-alpine AS production
WORKDIR /app
ENV NODE_ENV=production

COPY package*.json package-lock.json ./
RUN npm ci --omit=dev

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/src/schema ./src/schema
# Security: run as non-root user
USER node
EXPOSE 3000
CMD ["node", "dist/index.js"]
