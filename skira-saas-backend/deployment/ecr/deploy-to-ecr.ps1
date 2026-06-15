# ECR Deployment Script for Skira Backend - App Runner (PowerShell)
# This script builds, tags, and pushes the Docker image to ECR for App Runner deployment

param(
    [string]$Region = "ap-south-1",
    [string]$Repository = "skira-backend", 
    [string]$Tag = "latest",
    [switch]$NoCleanup,
    [switch]$Help
)

# Configuration
$DockerfilePath = "..\docker\Dockerfile"
$DockerContext = "..\.."

# Helper functions
function Write-Info {
    param([string]$Message)
    Write-Host "[INFO] $Message" -ForegroundColor Blue
}

function Write-Success {
    param([string]$Message)
    Write-Host "[SUCCESS] $Message" -ForegroundColor Green
}

function Write-Warning {
    param([string]$Message)
    Write-Host "[WARNING] $Message" -ForegroundColor Yellow
}

function Write-Error-Custom {
    param([string]$Message)
    Write-Host "[ERROR] $Message" -ForegroundColor Red
}

# Show help
if ($Help) {
    Write-Host "Skira Backend ECR Deployment Script"
    Write-Host ""
    Write-Host "Usage: .\deploy-to-ecr.ps1 [OPTIONS]"
    Write-Host ""
    Write-Host "Options:"
    Write-Host "  -Region REGION        AWS region (default: ap-south-1)"
    Write-Host "  -Repository NAME      ECR repository name (default: skira-backend)"
    Write-Host "  -Tag TAG              Image tag (default: latest)"
    Write-Host "  -NoCleanup           Skip cleanup of local images"
    Write-Host "  -Help                Show this help message"
    exit 0
}

# Check prerequisites
function Test-Prerequisites {
    Write-Info "Checking prerequisites..."
    
    # Check if AWS CLI is installed
    if (-not (Get-Command aws -ErrorAction SilentlyContinue)) {
        Write-Error-Custom "AWS CLI is not installed. Please install it first."
        exit 1
    }
    
    # Check if Docker is installed
    if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
        Write-Error-Custom "Docker is not installed. Please install it first."
        exit 1
    }
    
    # Check if AWS credentials are configured
    try {
        aws sts get-caller-identity | Out-Null
    } catch {
        Write-Error-Custom "AWS credentials are not configured. Please run 'aws configure'."
        exit 1
    }
    
    # Check if Dockerfile exists
    if (-not (Test-Path $DockerfilePath)) {
        Write-Error-Custom "Dockerfile not found at $DockerfilePath"
        exit 1
    }
    
    Write-Success "All prerequisites satisfied"
}

# ECR login
function Connect-ECR {
    Write-Info "Logging into ECR..."
    
    # Get account ID
    $script:AccountId = aws sts get-caller-identity --query Account --output text
    $script:EcrUri = "${AccountId}.dkr.ecr.${Region}.amazonaws.com"
    
    # Login to ECR
    $loginToken = aws ecr get-login-password --region $Region
    $loginToken | docker login --username AWS --password-stdin $EcrUri
    
    if ($LASTEXITCODE -eq 0) {
        Write-Success "Successfully logged into ECR"
    } else {
        Write-Error-Custom "Failed to login to ECR"
        exit 1
    }
}

# Create ECR repository if it doesn't exist
function New-ECRRepository {
    Write-Info "Checking if ECR repository exists..."
    
    # Check if repository exists
    try {
        aws ecr describe-repositories --repository-names $Repository --region $Region | Out-Null
        Write-Info "ECR repository '$Repository' already exists"
    } catch {
        Write-Info "Creating ECR repository '$Repository'..."
        aws ecr create-repository `
            --repository-name $Repository `
            --region $Region `
            --image-scanning-configuration scanOnPush=true `
            --encryption-configuration encryptionType=AES256
        
        if ($LASTEXITCODE -eq 0) {
            Write-Success "ECR repository created successfully"
        } else {
            Write-Error-Custom "Failed to create ECR repository"
            exit 1
        }
    }
}

# Build Docker image
function Build-DockerImage {
    Write-Info "Building Docker image..."
    
    # Build the image
    docker build -f $DockerfilePath -t "${Repository}:${Tag}" $DockerContext
    
    if ($LASTEXITCODE -eq 0) {
        Write-Success "Docker image built successfully"
    } else {
        Write-Error-Custom "Failed to build Docker image"
        exit 1
    }
    
    # Tag for ECR
    $script:FullEcrUri = "${EcrUri}/${Repository}:${Tag}"
    docker tag "${Repository}:${Tag}" $FullEcrUri
    
    Write-Success "Image tagged as $FullEcrUri"
}

# Push image to ECR
function Push-DockerImage {
    Write-Info "Pushing image to ECR..."
    
    docker push $FullEcrUri
    
    if ($LASTEXITCODE -eq 0) {
        Write-Success "Image pushed successfully to ECR"
        Write-Success "Image URI: $FullEcrUri"
    } else {
        Write-Error-Custom "Failed to push image to ECR"
        exit 1
    }
}

# Cleanup local images
function Remove-LocalImages {
    Write-Info "Cleaning up local images..."
    
    # Remove local images to save space
    docker rmi "${Repository}:${Tag}" $FullEcrUri 2>$null
    
    Write-Success "Cleanup completed"
}

# Get image details
function Get-ImageInfo {
    Write-Info "Getting image information..."
    
    # Get image details from ECR
    try {
        $imageDetails = aws ecr describe-images `
            --repository-name $Repository `
            --image-ids imageTag=$Tag `
            --region $Region `
            --query 'imageDetails[0]' `
            --output json | ConvertFrom-Json
        
        if ($imageDetails) {
            $imageSize = [math]::Round($imageDetails.imageSizeInBytes / 1MB, 2)
            
            Write-Success "Image Details:"
            Write-Host "  Repository: $Repository" -ForegroundColor White
            Write-Host "  Tag: $Tag" -ForegroundColor White
            Write-Host "  Size: ${imageSize} MB" -ForegroundColor White
            Write-Host "  Pushed: $($imageDetails.imagePushedAt)" -ForegroundColor White
            Write-Host "  URI: $FullEcrUri" -ForegroundColor White
        }
    } catch {
        Write-Warning "Could not retrieve image details"
    }
}

# Generate App Runner configuration
function New-AppRunnerConfig {
    Write-Info "Generating App Runner configuration..."
    
    # Ensure apprunner directory exists
    $apprunnerDir = "deployment\apprunner"
    if (-not (Test-Path $apprunnerDir)) {
        New-Item -ItemType Directory -Path $apprunnerDir -Force | Out-Null
    }
    
    $apprunnerConfig = @"
version: 1.0
runtime: docker
build:
  commands:
    build:
      - echo "Using pre-built image from ECR"
run:
  runtime-version: latest
  command: bun run src/index.ts
  network:
    port: 3000
    env: PORT
  env:
    - name: NODE_ENV
      value: production
    - name: PORT
      value: "3000"
    - name: DATABASE_URL
      value: `${{secrets.DATABASE_URL}}
    - name: JWT_SECRET
      value: `${{secrets.JWT_SECRET}}
    - name: MSG91_AUTH_KEY
      value: `${{secrets.MSG91_AUTH_KEY}}
    - name: MSG91_TEMPLATE_ID
      value: `${{secrets.MSG91_TEMPLATE_ID}}
    - name: RAZORPAY_KEY_ID
      value: `${{secrets.RAZORPAY_KEY_ID}}
    - name: RAZORPAY_KEY_SECRET
      value: `${{secrets.RAZORPAY_KEY_SECRET}}
    - name: CORS_ORIGIN
      value: https://your-frontend-domain.com
"@

    $apprunnerConfig | Out-File -FilePath "$apprunnerDir\apprunner.yaml" -Encoding UTF8
    
    Write-Success "App Runner configuration generated at $apprunnerDir\apprunner.yaml"
}

# Main execution
function Main {
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host "🚀 Skira Backend ECR Deployment Script" -ForegroundColor Cyan
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host ""
    
    Write-Info "Configuration:"
    Write-Host "  AWS Region: $Region" -ForegroundColor White
    Write-Host "  ECR Repository: $Repository" -ForegroundColor White
    Write-Host "  Image Tag: $Tag" -ForegroundColor White
    Write-Host "  Dockerfile: $DockerfilePath" -ForegroundColor White
    Write-Host ""
    
    # Execute deployment steps
    Test-Prerequisites
    Connect-ECR
    New-ECRRepository
    Build-DockerImage
    Push-DockerImage
    Get-ImageInfo
    New-AppRunnerConfig
    
    if (-not $NoCleanup) {
        Remove-LocalImages
    }
    
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Success "🎉 ECR Deployment Completed Successfully!"
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host ""
    Write-Info "Next Steps for App Runner:"
    Write-Host "1. Go to AWS App Runner console" -ForegroundColor White
    Write-Host "2. Create a new service" -ForegroundColor White
    Write-Host "3. Choose 'Container registry' as source" -ForegroundColor White
    Write-Host "4. Use image URI: $FullEcrUri" -ForegroundColor Yellow
    Write-Host "5. Configure environment variables from deployment/apprunner/apprunner.yaml" -ForegroundColor White
    Write-Host "6. Deploy the service" -ForegroundColor White
    Write-Host ""
    Write-Info "Image is ready for App Runner deployment! 🚀"
}

# Run main function
try {
    Main
} catch {
    Write-Error-Custom "Deployment failed: $($_.Exception.Message)"
    exit 1
}
