# Skira Backend ECR Deployment Script (PowerShell)
# Simple script to build and push Docker images to ECR

param(
    [Parameter(Position=0)]
    [ValidateSet("deploy", "build", "push", "login", "info", "help")]
    [string]$Command = "deploy"
)

# Configuration
$AWS_REGION = "ap-south-1"
$AWS_ACCOUNT_ID = "891377146865"
$ECR_REPOSITORY = "skira/sass-webapp"
$ECR_URI = "$AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/$ECR_REPOSITORY"

# Functions for colored output
function Write-Status {
    param([string]$Message)
    Write-Host "[INFO] $Message" -ForegroundColor Green
}

function Write-Warning {
    param([string]$Message)
    Write-Host "[WARNING] $Message" -ForegroundColor Yellow
}

function Write-Error {
    param([string]$Message)
    Write-Host "[ERROR] $Message" -ForegroundColor Red
}

function Write-Header {
    param([string]$Message)
    Write-Host "=== $Message ===" -ForegroundColor Blue
}

# Function to check if AWS CLI is installed
function Test-AwsCli {
    if (-not (Get-Command aws -ErrorAction SilentlyContinue)) {
        Write-Error "AWS CLI is not installed. Please install AWS CLI first."
        exit 1
    }
}

# Function to check if Docker is running
function Test-Docker {
    try {
        docker info | Out-Null
    }
    catch {
        Write-Error "Docker is not running. Please start Docker first."
        exit 1
    }
}

# Function to login to ECR
function Connect-ECR {
    Write-Header "Logging into ECR"
    
    try {
        $loginCommand = aws ecr get-login-password --region $AWS_REGION
        $loginCommand | docker login --username AWS --password-stdin $ECR_URI
        Write-Status "Successfully logged into ECR"
    }
    catch {
        Write-Error "Failed to login to ECR"
        exit 1
    }
}

# Function to build Docker image
function Build-Image {
    Write-Header "Building Docker Image"
    
    # Get git commit for tagging
    try {
        $gitCommit = git rev-parse --short HEAD 2>$null
        $imageTag = $gitCommit
    }
    catch {
        $imageTag = "latest"
        Write-Warning "Not in a Git repository, using 'latest' tag"
    }
    
    Write-Status "Building image with tag: $imageTag"
    
    try {
        docker build -t "$ECR_URI`:$imageTag" -t "$ECR_URI`:latest" .
        Write-Status "Successfully built Docker image"
        "IMAGE_TAG=$imageTag" | Out-File -FilePath .build-info -Encoding UTF8
    }
    catch {
        Write-Error "Failed to build Docker image"
        exit 1
    }
}

# Function to push image to ECR
function Push-Image {
    Write-Header "Pushing Image to ECR"
    
    # Read image tag from build info
    $imageTag = "latest"
    if (Test-Path .build-info) {
        $buildInfo = Get-Content .build-info
        if ($buildInfo -match "IMAGE_TAG=(.+)") {
            $imageTag = $matches[1]
        }
    }
    
    Write-Status "Pushing image with tag: $imageTag"
    
    try {
        docker push "$ECR_URI`:$imageTag"
        docker push "$ECR_URI`:latest"
        Write-Status "Successfully pushed image to ECR"
        Write-Status "Image URI: $ECR_URI`:$imageTag"
        Write-Status "Latest URI: $ECR_URI`:latest"
    }
    catch {
        Write-Error "Failed to push image to ECR"
        exit 1
    }
}

# Function to show image information
function Show-ImageInfo {
    Write-Header "Image Information"
    
    docker images $ECR_URI --format "table {{.Repository}}`t{{.Tag}}`t{{.Size}}`t{{.CreatedAt}}"
}

# Main deployment function
function Start-Deploy {
    Write-Header "Starting ECR Deployment"
    
    Test-AwsCli
    Test-Docker
    Connect-ECR
    Build-Image
    Push-Image
    Show-ImageInfo
    
    Write-Status "Deployment completed successfully!"
}

# Function to show help
function Show-Help {
    Write-Host "Skira Backend ECR Deployment Script (PowerShell)" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Usage: .\deploy.ps1 [COMMAND]" -ForegroundColor White
    Write-Host ""
    Write-Host "Commands:" -ForegroundColor White
    Write-Host "  deploy       Full deployment pipeline (default)" -ForegroundColor Gray
    Write-Host "  build        Build Docker image only" -ForegroundColor Gray
    Write-Host "  push         Push image to ECR only" -ForegroundColor Gray
    Write-Host "  login        ECR login only" -ForegroundColor Gray
    Write-Host "  info         Show image information" -ForegroundColor Gray
    Write-Host "  help         Show this help message" -ForegroundColor Gray
    Write-Host ""
}

# Execute based on command
switch ($Command) {
    "deploy" {
        Start-Deploy
    }
    "build" {
        Test-Docker
        Build-Image
    }
    "push" {
        Test-AwsCli
        Test-Docker
        Connect-ECR
        Push-Image
    }
    "login" {
        Test-AwsCli
        Connect-ECR
    }
    "info" {
        Test-Docker
        Show-ImageInfo
    }
    "help" {
        Show-Help
    }
    default {
        Write-Error "Unknown command: $Command"
        Show-Help
        exit 1
    }
}
