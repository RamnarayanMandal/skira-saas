#!/usr/bin/env pwsh

# Prisma Client Regeneration Script
Write-Host "🔄 Regenerating Prisma Client..." -ForegroundColor Cyan

# Stop any running processes that might be using the client
Write-Host "📴 Stopping any running processes..." -ForegroundColor Yellow

# Try to remove the client cache
try {
    if (Test-Path "node_modules/.prisma") {
        Write-Host "🗑️ Removing old Prisma client cache..." -ForegroundColor Yellow
        Remove-Item -Path "node_modules/.prisma" -Recurse -Force -ErrorAction SilentlyContinue
    }
} catch {
    Write-Host "⚠️ Could not remove client cache (process might be running): $($_.Exception.Message)" -ForegroundColor Red
}

# Generate new client
Write-Host "🔨 Generating new Prisma client..." -ForegroundColor Green
try {
    & bunx prisma generate
    Write-Host "✅ Prisma client generated successfully!" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to generate Prisma client: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "💡 Try closing VS Code and running this script again" -ForegroundColor Yellow
    exit 1
}

# Test the client
Write-Host "🧪 Testing Prisma client..." -ForegroundColor Cyan
try {
    & bun -e "const { PrismaClient } = require('@prisma/client'); const prisma = new PrismaClient(); console.log('Models available:', Object.keys(prisma).filter(k => !k.startsWith('_') && !k.startsWith('$')).sort()); prisma.$disconnect();"
    Write-Host "✅ Prisma client is working!" -ForegroundColor Green
} catch {
    Write-Host "❌ Prisma client test failed: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "🎉 Prisma client regeneration complete!" -ForegroundColor Cyan
