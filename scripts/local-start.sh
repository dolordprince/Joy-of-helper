#!/usr/bin/env bash
# Local development & production launch script for Dolor3v Studio
set -e

echo "🚀 Starting Dolor3v Studio..."

if [ "$NODE_ENV" = "production" ]; then
  echo "📦 Running in production mode..."
  node dist/server.cjs
else
  echo "🛠️ Running in development mode with tsx..."
  npx tsx server.ts
fi
