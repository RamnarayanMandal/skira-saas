# AWS App Runner Deployment Script for Skira Backend (PowerShell)
# Usage: .\deploy-apprunner.ps1 [service-name]

param(
    [string]$ServiceName = "skira-sass-backend-v2"
)

# Configuration
$ECR_URI = "891377146865.dkr.ecr.ap-south-1.amazonaws.com/skira/sass-webapp"
$AWS_REGION = "ap-south-1"
$ACCESS_ROLE_ARN = "arn:aws:iam::891377146865:role/service-role/AppRunnerECRAccessRole"

Write-Host "=== AWS App Runner Deployment ===" -ForegroundColor Green
Write-Host "Service Name: $ServiceName"
Write-Host "ECR URI: $ECR_URI"
Write-Host "Region: $AWS_REGION"
Write-Host ""

# Function to wait for operation completion
function Wait-ForOperation {
    param($ServiceArn, $OperationId)
    
    Write-Host "Waiting for operation $OperationId to complete..." -ForegroundColor Yellow
    do {
        $status = aws apprunner list-operations --service-arn $ServiceArn --region $AWS_REGION --query "OperationSummaryList[?Id=='$OperationId'].Status" --output text
        
        if ($status -eq "SUCCEEDED") {
            Write-Host "✓ Operation completed successfully" -ForegroundColor Green
            break
        } elseif ($status -eq "FAILED") {
            Write-Host "✗ Operation failed" -ForegroundColor Red
            exit 1
        } else {
            Write-Host "Status: $status - waiting..." -ForegroundColor Yellow
            Start-Sleep -Seconds 10
        }
    } while ($true)
}

# Check if service already exists
Write-Host "Checking if service already exists..."
$existingService = aws apprunner list-services --region $AWS_REGION --query "ServiceSummaryList[?ServiceName=='$ServiceName'].ServiceArn" --output text

if ($existingService) {
    Write-Host "Service $ServiceName already exists: $existingService" -ForegroundColor Yellow
    $response = Read-Host "Do you want to update it? (y/N)"
    if ($response -match "^[Yy]$") {
        Write-Host "Updating existing service..." -ForegroundColor Blue
        
        $updateConfig = @{
            "ImageRepository" = @{
                "ImageIdentifier" = "$ECR_URI`:latest"
                "ImageConfiguration" = @{
                    "Port" = "8080"
                    "RuntimeEnvironmentVariables" = @{
                        "NODE_ENV" = "production"
                        "PORT" = "8080"
                        "BUN_ENV" = "production"
                        "DATABASE_URL" = $env:DATABASE_URL
                        "JWT_SECRET" = $env:JWT_SECRET
                        "JWT_REFRESH_SECRET" = $env:JWT_REFRESH_SECRET
                        "MSG91_AUTH_KEY" = $env:MSG91_AUTH_KEY
                        "MSG91_TEMPLATE_ID" = $env:MSG91_TEMPLATE_ID
                        "RAZORPAY_KEY_ID" = $env:RAZORPAY_KEY_ID
                        "RAZORPAY_KEY_SECRET" = $env:RAZORPAY_KEY_SECRET
                        "CORS_ORIGIN" = if ($env:CORS_ORIGIN) { $env:CORS_ORIGIN } else { "https://devapiaas.skaira.tech" }
                    }
                }
                "ImageRepositoryType" = "ECR"
            }
            "AutoDeploymentsEnabled" = $true
            "AuthenticationConfiguration" = @{
                "AccessRoleArn" = $ACCESS_ROLE_ARN
            }
        }
        
        $configJson = $updateConfig | ConvertTo-Json -Depth 10 -Compress
        $operationId = aws apprunner update-service --service-arn $existingService --region $AWS_REGION --source-configuration $configJson --query 'OperationId' --output text
        
        Wait-ForOperation -ServiceArn $existingService -OperationId $operationId
        
        $serviceUrl = aws apprunner describe-service --service-arn $existingService --region $AWS_REGION --query 'Service.ServiceUrl' --output text
        Write-Host "✓ Service updated successfully!" -ForegroundColor Green
        Write-Host "Service URL: https://$serviceUrl" -ForegroundColor Cyan
        exit 0
    } else {
        Write-Host "Deployment cancelled." -ForegroundColor Yellow
        exit 0
    }
}

# Create new service
Write-Host "Creating new App Runner service..." -ForegroundColor Blue

$sourceConfig = @{
    "ImageRepository" = @{
        "ImageIdentifier" = "$ECR_URI`:latest"
        "ImageConfiguration" = @{
            "Port" = "8080"
            "RuntimeEnvironmentVariables" = @{
                "NODE_ENV" = "production"
                "PORT" = "8080"
                "BUN_ENV" = "production"
                "DATABASE_URL" = $env:DATABASE_URL
                "JWT_SECRET" = $env:JWT_SECRET
                "JWT_REFRESH_SECRET" = $env:JWT_REFRESH_SECRET
                "MSG91_AUTH_KEY" = $env:MSG91_AUTH_KEY
                "MSG91_TEMPLATE_ID" = $env:MSG91_TEMPLATE_ID
                "RAZORPAY_KEY_ID" = $env:RAZORPAY_KEY_ID
                "RAZORPAY_KEY_SECRET" = $env:RAZORPAY_KEY_SECRET
                "CORS_ORIGIN" = if ($env:CORS_ORIGIN) { $env:CORS_ORIGIN } else { "https://devapiaas.skaira.tech" }
            }
        }
        "ImageRepositoryType" = "ECR"
    }
    "AutoDeploymentsEnabled" = $true
    "AuthenticationConfiguration" = @{
        "AccessRoleArn" = $ACCESS_ROLE_ARN
    }
}

$instanceConfig = @{
    "Cpu" = "512"
    "Memory" = "1024"
}

$healthConfig = @{
    "Protocol" = "HTTP"
    "Path" = "/health"
    "Interval" = 10
    "Timeout" = 5
    "HealthyThreshold" = 1
    "UnhealthyThreshold" = 5
}

$sourceConfigJson = $sourceConfig | ConvertTo-Json -Depth 10 -Compress
$instanceConfigJson = $instanceConfig | ConvertTo-Json -Depth 10 -Compress
$healthConfigJson = $healthConfig | ConvertTo-Json -Depth 10 -Compress

$result = aws apprunner create-service `
    --service-name $ServiceName `
    --region $AWS_REGION `
    --source-configuration $sourceConfigJson `
    --instance-configuration $instanceConfigJson `
    --health-check-configuration $healthConfigJson `
    --auto-scaling-configuration-arn "arn:aws:apprunner:$AWS_REGION`:891377146865:autoscalingconfiguration/DefaultConfiguration/1/00000000000000000000000000000001"

$resultObj = $result | ConvertFrom-Json
$serviceArn = $resultObj.Service.ServiceArn
$operationId = $resultObj.OperationId

Write-Host "Service ARN: $serviceArn" -ForegroundColor Cyan
Write-Host "Operation ID: $operationId" -ForegroundColor Cyan

# Wait for service creation
Wait-ForOperation -ServiceArn $serviceArn -OperationId $operationId

# Get service URL
$serviceUrl = aws apprunner describe-service --service-arn $serviceArn --region $AWS_REGION --query 'Service.ServiceUrl' --output text

Write-Host ""
Write-Host "🎉 App Runner Deployment Successful!" -ForegroundColor Green
Write-Host "Service Name: $ServiceName" -ForegroundColor Cyan
Write-Host "Service ARN: $serviceArn" -ForegroundColor Cyan
Write-Host "Service URL: https://$serviceUrl" -ForegroundColor Cyan
Write-Host ""
Write-Host "You can access your API at: https://$serviceUrl" -ForegroundColor Yellow
Write-Host "Health check: https://$serviceUrl/health" -ForegroundColor Yellow
Write-Host "API docs: https://$serviceUrl/api-docs" -ForegroundColor Yellow
Write-Host ""
Write-Host "To monitor the service:" -ForegroundColor Gray
Write-Host "aws apprunner describe-service --service-arn `"$serviceArn`" --region $AWS_REGION" -ForegroundColor Gray
