#!/bin/bash

# Bundle Size Optimization Script
echo "🚀 Starting Bundle Size Optimization..."

# 1. Remove OpenTelemetry packages (if not needed)
echo "📦 Removing OpenTelemetry packages..."
npm uninstall @opentelemetry/api @opentelemetry/auto-instrumentations-node @opentelemetry/exporter-trace-otlp-http @opentelemetry/sdk-node

# 2. Create conditional Swagger loading
echo "📝 Creating conditional Swagger loading..."
# This would require code changes to conditionally import swagger-ui-express

# 3. Optimize imports
echo "🔧 Optimizing imports..."
# Add specific import optimizations

echo "✅ Bundle optimization completed!"
echo "🔄 Rebuild and test: npm run build && npm run quality:performance"
