# Dockerfile — Backend (multi-stage, production-safe)
# Stage 1: Build
FROM node:20-alpine AS builder
WORKDIR /app

# Install OpenSSL (required by Prisma engine)
RUN apk add --no-cache openssl

# Install ALL deps (devDeps needed for TypeScript compilation)
COPY package.json package-lock.json ./
RUN npm ci

# Copy prisma schema and generate client
COPY prisma ./prisma
RUN npx prisma generate

# Copy source and compile app
COPY tsconfig.json tsconfig.seed.json ./
COPY src ./src
RUN npm run build

# Compile seed script separately
RUN npx tsc -p tsconfig.seed.json

# Stage 2: Production image
FROM node:20-alpine AS runner
WORKDIR /app

# Install OpenSSL (required by Prisma engine at runtime)
RUN apk add --no-cache openssl

RUN addgroup -S finwise && adduser -S finwise -G finwise

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/dist-seed ./dist-seed
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/package.json ./package.json

RUN chown -R finwise:finwise /app
USER finwise

EXPOSE 3001

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget -qO- http://localhost:3001/health || exit 1

CMD ["node", "dist/server.js"]
