FROM node:18-alpine AS dependencies
WORKDIR /app
COPY package*.json ./
RUN npm ci

FROM node:18-alpine AS builder
WORKDIR /app
COPY --from=dependencies /app/node_modules ./node_modules
COPY package*.json ./
COPY tsconfig.json ./tsconfig.json

COPY . .
RUN npm run build

FROM node:18-alpine AS production
WORKDIR /app
ENV NODE_ENV=production

# Minimal runtime: serve static dist via serve
RUN npm install -g serve

COPY --from=builder /app/dist ./dist
# Security: run as non-root user
USER node
EXPOSE 3000
CMD ["serve", "-s", "dist", "-l", "3000"]
