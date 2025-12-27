
# --- Dependencies stage: install all deps (including dev) for building ---
FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json package-lock.json ./
RUN npm ci

# --- Builder stage: compile TypeScript to dist ---
FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY package*.json ./
COPY tsconfig.json ./tsconfig.json
COPY src ./src
RUN npm run build

# --- Production stage: only runtime deps + compiled JS ---
FROM node:20-alpine AS production
WORKDIR /app
ENV NODE_ENV=production

# Install only production dependencies
COPY package*.json package-lock.json ./
RUN npm ci --omit=dev

# Copy compiled output
COPY --from=builder /app/dist ./dist

# Security: run as non-root user
USER node

# No ports to expose for a worker
CMD ["node", "dist/index.js"]