#!/usr/bin/env pwsh
# App Runner Deployment Script for Skira Backend

param(
    [string]$ServiceName = "skira-backend-production",
    [string]$Region = "ap-south-1"
)

Write-Host "🚀 Deploying Skira Backend to AWS App Runner" -ForegroundColor Blue
Write-Host "========================================" -ForegroundColor Blue

$ImageUri = "891377146865.dkr.ecr.ap-south-1.amazonaws.com/skira-backend:latest"

Write-Host "[INFO] Image URI: $ImageUri" -ForegroundColor Green

Write-Host @"

📋 Manual App Runner Deployment Steps:

1. Go to AWS App Runner Console:
   https://ap-south-1.console.aws.amazon.com/apprunner/home?region=ap-south-1#/services

2. Click 'Create an App Runner service'

3. Configure Source:
   - Source: Container registry
   - Container image URI: $ImageUri
   - Deployment trigger: Manual

4. Configure Service:
   - Service name: $ServiceName
   - Virtual CPU: 0.25 vCPU
   - Memory: 0.5 GB

5. Configure Environment Variables:
   - NODE_ENV = production
   - PORT = 3000
   
   Optional (set via secrets or environment):
   - DATABASE_URL (your database connection string)
   - JWT_SECRET (your JWT secret)
   - MSG91_AUTH_KEY (SMS service key)
   - MSG91_TEMPLATE_ID (SMS template ID)
   - RAZORPAY_KEY_ID (payment gateway key)
   - RAZORPAY_KEY_SECRET (payment gateway secret)
   - CORS_ORIGIN (your frontend domain)

6. Configure Health Check:
   - Health check path: /health
   - Health check protocol: HTTP

7. Click 'Create & Deploy'

"@ -ForegroundColor Yellow

Write-Host "✅ ECR Image is ready for deployment!" -ForegroundColor Green
Write-Host "✅ Image URI: $ImageUri" -ForegroundColor Green
Write-Host ""
Write-Host "📝 The service will be available at a URL like: https://xxxxxxxx.ap-south-1.awsapprunner.com" -ForegroundColor Cyan
