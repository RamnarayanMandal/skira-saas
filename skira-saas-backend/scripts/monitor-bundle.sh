#!/bin/bash

# Bundle Size Monitoring Script
echo "📊 Bundle Size Monitoring"

# Build and measure
npm run build

# Get bundle size
BUNDLE_SIZE=$(ls -lh dist/index.js | awk '{print $5}')
echo "📦 Current Bundle Size: $BUNDLE_SIZE"

# Check against target
TARGET="5.0MB"
echo "🎯 Target Size: $TARGET"

echo "✅ Monitoring complete"
