FROM node:20-alpine

# Install pnpm and wget for health checks
RUN npm install -g pnpm && \
    apk add --no-cache wget

# Set working directory
WORKDIR /app

# Copy package files
COPY package.json pnpm-lock.yaml* ./

# Install dependencies
RUN pnpm install --frozen-lockfile

# Copy source code
COPY . .

# Build TypeScript
RUN pnpm run build

# Expose port
EXPOSE 3002

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --spider -q http://localhost:3002/health || exit 1

# Start the server
CMD ["pnpm", "start"]
