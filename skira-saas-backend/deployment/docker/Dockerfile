# Stage 1: Build Stage
FROM oven/bun:1-alpine AS build

WORKDIR /usr/src/app

# Copy package files
COPY package.json bun.lockb* ./

# Install dependencies with --ignore-scripts to skip husky in Docker
RUN bun install --frozen-lockfile --production --ignore-scripts

# Copy source code
COPY src ./src
COPY prisma ./prisma
COPY tsconfig.json ./

# Generate Prisma Client
RUN bunx prisma generate

# Stage 2: Production Stage - Ultra lightweight
FROM oven/bun:1-alpine AS production

# Install only essential packages
RUN apk add --no-cache curl

WORKDIR /usr/src/app

# Create non-root user
RUN addgroup -g 1001 -S appuser && \
    adduser -S appuser -u 1001

# Copy only necessary files from build stage
COPY --from=build --chown=appuser:appuser /usr/src/app/node_modules ./node_modules
COPY --from=build --chown=appuser:appuser /usr/src/app/src ./src
COPY --from=build --chown=appuser:appuser /usr/src/app/prisma ./prisma
COPY --from=build --chown=appuser:appuser /usr/src/app/package.json ./

# Switch to non-root user
USER appuser

# Environment variables for production
ENV NODE_ENV=production
ENV PORT=3000
ENV BUN_ENV=production

# Note: Sensitive environment variables should be set at runtime
# via App Runner configuration, not in the Docker image

# Expose port
EXPOSE 3000

# Health check endpoint
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD curl -f http://localhost:3000/health || exit 1

# Start the application
CMD ["bun", "run", "src/index.ts"]
