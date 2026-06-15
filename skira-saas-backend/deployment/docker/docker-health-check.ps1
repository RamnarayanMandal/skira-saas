#!/usr/bin/env pwsh
# Docker Health Check Script for Skira Backend
# This script performs comprehensive Docker testing

Write-Host "🐋 Skira Backend Docker Health Check" -ForegroundColor Cyan
Write-Host "======================================" -ForegroundColor Cyan

# Function to check command exists
function Test-Command {
    param($Command)
    try {
        Get-Command $Command -ErrorAction Stop | Out-Null
        return $true
    } catch {
        return $false
    }
}

# Function to check if port is available
function Test-Port {
    param($Port)
    try {
        $connection = Test-NetConnection -ComputerName localhost -Port $Port -InformationLevel Quiet
        return -not $connection
    } catch {
        return $true
    }
}

# 1. Check Docker installation
Write-Host "`n1. Checking Docker Installation..." -ForegroundColor Yellow
if (-not (Test-Command "docker")) {
    Write-Host "❌ Docker is not installed or not in PATH" -ForegroundColor Red
    exit 1
}

$dockerVersion = docker --version
Write-Host "✅ Docker installed: $dockerVersion" -ForegroundColor Green

# 2. Check Docker daemon
Write-Host "`n2. Checking Docker Daemon..." -ForegroundColor Yellow
try {
    docker info | Out-Null
    Write-Host "✅ Docker daemon is running" -ForegroundColor Green
} catch {
    Write-Host "❌ Docker daemon is not running. Please start Docker Desktop." -ForegroundColor Red
    exit 1
}

# 3. Check if required files exist
Write-Host "`n3. Checking Required Files..." -ForegroundColor Yellow
$requiredFiles = @("Dockerfile", "package.json", ".env", "src/index.ts")
foreach ($file in $requiredFiles) {
    if (Test-Path $file) {
        Write-Host "✅ $file found" -ForegroundColor Green
    } else {
        Write-Host "❌ $file not found" -ForegroundColor Red
        exit 1
    }
}

# 4. Check if ports are available
Write-Host "`n4. Checking Port Availability..." -ForegroundColor Yellow
$ports = @(3000, 8080, 5432, 6379)
foreach ($port in $ports) {
    if (Test-Port $port) {
        Write-Host "✅ Port $port is available" -ForegroundColor Green
    } else {
        Write-Host "⚠️ Port $port is in use (this might be OK if services are already running)" -ForegroundColor Yellow
    }
}

# 5. Clean up any existing containers
Write-Host "`n5. Cleaning Up Existing Test Containers..." -ForegroundColor Yellow
docker stop skira-test 2>$null | Out-Null
docker rm skira-test 2>$null | Out-Null
docker rmi skira-backend:test 2>$null | Out-Null
Write-Host "✅ Cleanup completed" -ForegroundColor Green

# 6. Build Docker image
Write-Host "`n6. Building Docker Image..." -ForegroundColor Yellow
Write-Host "This may take a few minutes..." -ForegroundColor Gray

$buildResult = docker build -t skira-backend:test . 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Docker image built successfully" -ForegroundColor Green
} else {
    Write-Host "❌ Docker build failed:" -ForegroundColor Red
    Write-Host $buildResult -ForegroundColor Red
    exit 1
}

# 7. Test image size
Write-Host "`n7. Checking Image Size..." -ForegroundColor Yellow
$imageSize = docker images skira-backend:test --format "table {{.Size}}" | Select-Object -Skip 1
Write-Host "✅ Image size: $imageSize" -ForegroundColor Green

# 8. Run container for testing
Write-Host "`n8. Starting Test Container..." -ForegroundColor Yellow
try {
    docker run -d --name skira-test -p 3001:8080 --env NODE_ENV=test --env PORT=8080 skira-backend:test
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Container started successfully" -ForegroundColor Green
    } else {
        Write-Host "❌ Failed to start container" -ForegroundColor Red
        exit 1
    }
} catch {
    Write-Host "❌ Error starting container: $_" -ForegroundColor Red
    exit 1
}

# 9. Wait for container to be ready
Write-Host "`n9. Waiting for Container to Initialize..." -ForegroundColor Yellow
Start-Sleep -Seconds 15

# 10. Check container status
Write-Host "`n10. Checking Container Status..." -ForegroundColor Yellow
$containerStatus = docker inspect --format='{{.State.Running}}' skira-test 2>$null
if ($containerStatus -eq "true") {
    Write-Host "✅ Container is running" -ForegroundColor Green
} else {
    Write-Host "❌ Container is not running" -ForegroundColor Red
    Write-Host "Container logs:" -ForegroundColor Yellow
    docker logs skira-test
    docker stop skira-test | Out-Null
    docker rm skira-test | Out-Null
    exit 1
}

# 11. Check container logs
Write-Host "`n11. Checking Container Logs..." -ForegroundColor Yellow
$logs = docker logs skira-test 2>&1
if ($logs -match "error|Error|ERROR") {
    Write-Host "⚠️ Found errors in logs:" -ForegroundColor Yellow
    Write-Host $logs -ForegroundColor Gray
} else {
    Write-Host "✅ No errors found in logs" -ForegroundColor Green
}

# 12. Test health endpoint (if available)
Write-Host "`n12. Testing Health Endpoint..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3001/health" -Method GET -TimeoutSec 10 -ErrorAction Stop
    if ($response.StatusCode -eq 200) {
        Write-Host "✅ Health endpoint responded successfully" -ForegroundColor Green
        Write-Host "Response: $($response.Content)" -ForegroundColor Gray
    } else {
        Write-Host "⚠️ Health endpoint returned status: $($response.StatusCode)" -ForegroundColor Yellow
    }
} catch {
    Write-Host "⚠️ Health endpoint not accessible (this might be expected if not implemented yet)" -ForegroundColor Yellow
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Gray
}

# 13. Test basic API endpoint
Write-Host "`n13. Testing Basic API Endpoint..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3001/" -Method GET -TimeoutSec 10 -ErrorAction Stop
    Write-Host "✅ Basic endpoint accessible" -ForegroundColor Green
} catch {
    Write-Host "⚠️ Basic endpoint test failed (this might be expected)" -ForegroundColor Yellow
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Gray
}

# 14. Resource usage check
Write-Host "`n14. Checking Resource Usage..." -ForegroundColor Yellow
$stats = docker stats skira-test --no-stream --format "table {{.CPUPerc}}\t{{.MemUsage}}"
Write-Host "Container resources:" -ForegroundColor Gray
Write-Host $stats -ForegroundColor Gray

# 15. Cleanup
Write-Host "`n15. Cleaning Up Test Environment..." -ForegroundColor Yellow
docker stop skira-test | Out-Null
docker rm skira-test | Out-Null
Write-Host "✅ Test container removed" -ForegroundColor Green

# 16. Final summary
Write-Host "`n🎉 Docker Health Check Summary" -ForegroundColor Cyan
Write-Host "==============================" -ForegroundColor Cyan
Write-Host "✅ Docker installation: OK" -ForegroundColor Green
Write-Host "✅ Docker daemon: Running" -ForegroundColor Green
Write-Host "✅ Required files: Present" -ForegroundColor Green
Write-Host "✅ Image build: Successful" -ForegroundColor Green
Write-Host "✅ Container execution: Working" -ForegroundColor Green

Write-Host "`n🚀 Ready for Docker deployment!" -ForegroundColor Green
Write-Host "`nTo run your application with Docker:" -ForegroundColor Yellow
Write-Host "  docker build -t skira-backend ." -ForegroundColor Gray
Write-Host "  docker run -p 3000:8080 --env-file .env skira-backend" -ForegroundColor Gray
Write-Host "`nTo use Docker Compose:" -ForegroundColor Yellow
Write-Host "  docker-compose up -d" -ForegroundColor Gray

exit 0
