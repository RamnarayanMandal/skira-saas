# AWS App Runner Update Script with Environment Variables
# Usage: .\update-apprunner-env.ps1 -ServiceName "your-service-name"

param(
    [Parameter(Mandatory=$true)]
    [string]$ServiceName,
    [string]$EnvFile = ".env.production"
)

# Configuration
$AWS_REGION = "ap-south-1"

Write-Host "=== AWS App Runner Environment Update ===" -ForegroundColor Green
Write-Host "Service Name: $ServiceName"
Write-Host "Region: $AWS_REGION"
Write-Host "Environment File: $EnvFile"
Write-Host ""

# Check if service exists
Write-Host "Checking if service exists..." -ForegroundColor Blue
$serviceArn = aws apprunner list-services --region $AWS_REGION --query "ServiceSummaryList[?ServiceName=='$ServiceName'].ServiceArn" --output text

if (-not $serviceArn) {
    Write-Host "✗ Service '$ServiceName' not found" -ForegroundColor Red
    Write-Host "Available services:" -ForegroundColor Yellow
    aws apprunner list-services --region $AWS_REGION --query "ServiceSummaryList[].ServiceName" --output table
    exit 1
}

Write-Host "✓ Service found: $serviceArn" -ForegroundColor Green

# Load environment variables
Write-Host "Loading environment variables..." -ForegroundColor Blue
$envVars = @{}

if (Test-Path $EnvFile) {
    Get-Content $EnvFile | ForEach-Object {
        if ($_ -match "^([^=]+)=(.*)$") {
            $key = $matches[1].Trim()
            $value = $matches[2].Trim().Trim('"')
            $envVars[$key] = $value
            Write-Host "✓ Loaded $key" -ForegroundColor Green
        }
    }
} else {
    Write-Host "✗ Environment file not found: $EnvFile" -ForegroundColor Red
    exit 1
}

# Validate required environment variables
$requiredVars = @("DATABASE_URL", "JWT_SECRET", "JWT_REFRESH_SECRET")
foreach ($var in $requiredVars) {
    if (-not $envVars.ContainsKey($var)) {
        Write-Host "✗ Missing required environment variable: $var" -ForegroundColor Red
        exit 1
    }
}

Write-Host "✓ All required environment variables present" -ForegroundColor Green

# Get current service configuration
Write-Host "Getting current service configuration..." -ForegroundColor Blue
$currentConfig = aws apprunner describe-service --service-arn $serviceArn --region $AWS_REGION --query 'Service.SourceConfiguration' --output json | ConvertFrom-Json

# Update with new environment variables
$currentConfig.ImageRepository.ImageConfiguration.RuntimeEnvironmentVariables = @{
    "NODE_ENV" = "production"
    "PORT" = "3000"
    "BUN_ENV" = "production"
}

# Add environment variables from file
foreach ($key in $envVars.Keys) {
    $currentConfig.ImageRepository.ImageConfiguration.RuntimeEnvironmentVariables[$key] = $envVars[$key]
}

# Convert to JSON
$configJson = $currentConfig | ConvertTo-Json -Depth 10 -Compress

Write-Host "Updating service with new environment variables..." -ForegroundColor Blue
$operationId = aws apprunner update-service --service-arn $serviceArn --region $AWS_REGION --source-configuration $configJson --query 'OperationId' --output text

if (-not $operationId) {
    Write-Host "✗ Failed to update service" -ForegroundColor Red
    exit 1
}

Write-Host "✓ Update operation started: $operationId" -ForegroundColor Green

# Wait for operation to complete
Write-Host "Waiting for operation to complete..." -ForegroundColor Yellow
do {
    Start-Sleep -Seconds 10
    $status = aws apprunner list-operations --service-arn $serviceArn --region $AWS_REGION --query "OperationSummaryList[?Id=='$operationId'].Status" --output text
    Write-Host "Operation status: $status" -ForegroundColor Yellow
    
    if ($status -eq "SUCCEEDED") {
        Write-Host "✓ Service updated successfully!" -ForegroundColor Green
        break
    } elseif ($status -eq "FAILED") {
        Write-Host "✗ Operation failed" -ForegroundColor Red
        exit 1
    }
} while ($true)

# Get service URL
$serviceUrl = aws apprunner describe-service --service-arn $serviceArn --region $AWS_REGION --query 'Service.ServiceUrl' --output text
Write-Host "Service URL: https://$serviceUrl" -ForegroundColor Cyan

Write-Host ""
Write-Host "✓ Deployment completed successfully!" -ForegroundColor Green
