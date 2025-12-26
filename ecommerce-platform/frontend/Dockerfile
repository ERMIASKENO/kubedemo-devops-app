FROM node:18-alpine AS base
WORKDIR /app
COPY package*.json ./

# Use npm ci if lockfile exists, otherwise fallback to npm install
RUN if [ -f package-lock.json ]; then npm ci --production; else npm install --production; fi

COPY . .
EXPOSE 3000
CMD ["npm", "start"]