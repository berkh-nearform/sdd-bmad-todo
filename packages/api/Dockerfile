# packages/api/Dockerfile
# Stage 1: build TypeScript and generate Prisma client
FROM node:22-alpine AS builder
WORKDIR /app

COPY package*.json prisma.config.ts ./
COPY prisma ./prisma
RUN npm ci

COPY tsconfig.json ./
COPY src ./src
RUN npm run build:ts && npx prisma generate

# Stage 2: lean runtime image
FROM node:22-alpine
WORKDIR /app

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY package.json prisma.config.ts ./
COPY prisma ./prisma

EXPOSE 3000
ENV NODE_ENV=production
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/server.js"]
