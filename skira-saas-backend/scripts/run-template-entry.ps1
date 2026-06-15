#!/usr/bin/env pwsh

# Template Entry Manager Runner
# Easy script to add new SMS and Email templates

Write-Host "🔧 Template Entry Manager" -ForegroundColor Cyan
Write-Host "=========================" -ForegroundColor Cyan
Write-Host ""

# Check if Node.js is available
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Node.js is required but not found in PATH" -ForegroundColor Red
    Write-Host "Please install Node.js from https://nodejs.org/" -ForegroundColor Yellow
    exit 1
}

# Check if TypeScript is available globally or locally
$hasGlobalTS = Get-Command tsc -ErrorAction SilentlyContinue
$hasLocalTS = Test-Path "node_modules\.bin\tsc"

if (-not $hasGlobalTS -and -not $hasLocalTS) {
    Write-Host "⚠️  TypeScript not found. Installing dependencies..." -ForegroundColor Yellow
    npm install
}

# Run the template entry script
try {
    Write-Host "🚀 Starting Template Entry Manager..." -ForegroundColor Green
    Write-Host ""
    
    if (Test-Path "node_modules\.bin\ts-node") {
        # Use local ts-node if available
        & "node_modules\.bin\ts-node" "scripts\template-entry.ts"
    } elseif (Get-Command ts-node -ErrorAction SilentlyContinue) {
        # Use global ts-node
        ts-node scripts\template-entry.ts
    } else {
        # Compile and run with node
        Write-Host "📝 Compiling TypeScript..." -ForegroundColor Blue
        
        if ($hasLocalTS) {
            & "node_modules\.bin\tsc" scripts\template-entry.ts --target ES2020 --module commonjs --outDir dist\scripts
        } else {
            tsc scripts\template-entry.ts --target ES2020 --module commonjs --outDir dist\scripts
        }
        
        node dist\scripts\template-entry.js
    }
} catch {
    Write-Host "❌ Error running template entry manager: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "✅ Template Entry Manager completed!" -ForegroundColor Green
