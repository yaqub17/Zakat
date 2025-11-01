# Use official Bun image
FROM oven/bun:1.2.19

# Set working directory
WORKDIR /app

# Copy package files
COPY package.json bun.lockb ./
COPY prisma ./prisma

# Install dependencies and generate Prisma client
RUN bun install --frozen-lockfile
RUN bunx prisma generate

# Copy source code
COPY . .

# Build the application
RUN bun run build

# Copy startup script
COPY start.sh ./start.sh
RUN chmod +x ./start.sh

# Expose port
EXPOSE 3000

# Start the application with migrations
CMD ["./start.sh"]
