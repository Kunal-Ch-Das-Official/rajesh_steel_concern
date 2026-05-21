# Stage 1: Build
FROM node:22-bookworm-slim AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npx prisma generate
RUN npm run build

# Stage 2: Runtime
FROM node:22-bookworm-slim AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV RUNTIME_ENVIRONMENT=docker-container
ENV PLAYWRIGHT_BROWSERS_PATH=/app/pw-browsers

# 1. Install ESSENTIAL system dependencies + Playwright system deps
RUN apt-get update && apt-get install -y \
    wget \
    gnupg \
    ca-certificates \
    # Chromium specific missing libs
    libglib2.0-0 \
    libnss3 \
    libnspr4 \
    libatk1.0-0 \
    libatk-bridge2.0-0 \
    libcups2 \
    libdrm2 \
    libdbus-1-3 \
    libxcb1 \
    libxkbcommon0 \
    libx11-6 \
    libxcomposite1 \
    libxdamage1 \
    libxext6 \
    libxfixes3 \
    libxrandr2 \
    libgbm1 \
    libasound2 \
    libpango-1.0-0 \
    libcairo2 \
    fonts-liberation \
    --no-install-recommends && \
    rm -rf /var/lib/apt/lists/*

# 2. Copy application files
COPY package*.json ./
COPY prisma ./prisma/
COPY --from=builder /app/dist ./dist

# 3. Setup User and Permissions
RUN groupadd -r appgroup && useradd -r -g appgroup -m -d /home/appuser appuser
RUN mkdir -p /app/pw-browsers && chown -R appuser:appgroup /app /home/appuser

# 4. Install production dependencies, Playwright, and Prisma
# We run this as root to ensure install-deps works, then switch
RUN npm install --omit=dev && \
    npx playwright install chromium && \
    # This command ensures all OS dependencies for the browser are met
    npx playwright install-deps chromium && \
    npx prisma generate && \
    chown -R appuser:appgroup /app/node_modules

# 5. FINAL SWITCH to non-root user
USER appuser

EXPOSE 8000

CMD ["node", "dist/index.js"]