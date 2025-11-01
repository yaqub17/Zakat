#!/usr/bin/env bash
set -e

echo "🔧 Running startup script..."

# Run database migrations
echo "📊 Running Prisma migrations..."
bunx prisma migrate deploy

# Generate Prisma client (in case it's not generated)
echo "🔨 Generating Prisma client..."
bunx prisma generate

echo "✅ Startup complete! Starting server..."

# Start the application
exec bun run dist/index.js
