# Environment Variables Setup Script for App Runner
# This script helps you set up environment variables before deployment

param(
    [string]$EnvFile = ".env.production"
)

Write-Host "=== Environment Variables Setup for App Runner ===" -ForegroundColor Green
Write-Host ""

# Check if .env file exists
if (-not (Test-Path $EnvFile)) {
    Write-Host "Environment file '$EnvFile' not found. Creating a template..." -ForegroundColor Yellow
    
    $envTemplate = @"
# Database Configuration
DATABASE_URL="postgresql://username:password@hostname:5432/database_name"

# JWT Configuration
JWT_SECRET="your-super-secret-jwt-key-here"
JWT_REFRESH_SECRET="your-super-secret-refresh-key-here"
JWT_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"

# MSG91 SMS Configuration
MSG91_AUTH_KEY="your-msg91-auth-key"
MSG91_TEMPLATE_ID="your-msg91-template-id"

# Razorpay Payment Configuration
RAZORPAY_KEY_ID="your-razorpay-key-id"
RAZORPAY_KEY_SECRET="your-razorpay-key-secret"

# Application Configuration
CORS_ORIGIN="https://your-frontend-domain.com"
NODE_ENV="production"
PORT="3000"
"@
    
    $envTemplate | Out-File -FilePath $EnvFile -Encoding UTF8
    Write-Host "✓ Template environment file created: $EnvFile" -ForegroundColor Green
    Write-Host "Please edit this file with your actual values before deployment." -ForegroundColor Yellow
    Write-Host ""
}

# Read environment file and set variables
Write-Host "Loading environment variables from: $EnvFile" -ForegroundColor Blue
Get-Content $EnvFile | ForEach-Object {
    if ($_ -match "^([^=]+)=(.*)$") {
        $key = $matches[1].Trim()
        $value = $matches[2].Trim().Trim('"')
        [Environment]::SetEnvironmentVariable($key, $value, "Process")
        Write-Host "✓ Set $key" -ForegroundColor Green
    }
}

Write-Host ""
Write-Host "Environment variables loaded successfully!" -ForegroundColor Green
Write-Host "You can now run the deployment script." -ForegroundColor Cyan
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. .\deploy-apprunner.ps1" -ForegroundColor White
Write-Host "   OR" -ForegroundColor Yellow
Write-Host "2. npm run apprunner:deploy-new" -ForegroundColor White
