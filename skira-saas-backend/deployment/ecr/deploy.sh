#!/bin/bash

# Skira Backend ECR Deployment Script
# Simple script to build and push Docker images to ECR

set -e

# Configuration
AWS_REGION="ap-south-1"
AWS_ACCOUNT_ID="891377146865"
ECR_REPOSITORY="skira/sass-webapp"
ECR_URI="${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/${ECR_REPOSITORY}"

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_header() {
    echo -e "${BLUE}=== $1 ===${NC}"
}

# Function to check if AWS CLI is installed
check_aws_cli() {
    if ! command -v aws &> /dev/null; then
        print_error "AWS CLI is not installed. Please install AWS CLI first."
        exit 1
    fi
}

# Function to check if Docker is running
check_docker() {
    if ! docker info &> /dev/null; then
        print_error "Docker is not running. Please start Docker first."
        exit 1
    fi
}

# Function to login to ECR
ecr_login() {
    print_header "Logging into ECR"
    
    aws ecr get-login-password --region ${AWS_REGION} | docker login --username AWS --password-stdin ${ECR_URI}
    
    if [ $? -eq 0 ]; then
        print_status "Successfully logged into ECR"
    else
        print_error "Failed to login to ECR"
        exit 1
    fi
}

# Function to build Docker image
build_image() {
    print_header "Building Docker Image"
    
    # Get git commit for tagging
    if git rev-parse --git-dir > /dev/null 2>&1; then
        GIT_COMMIT=$(git rev-parse --short HEAD)
        IMAGE_TAG="${GIT_COMMIT}"
    else
        IMAGE_TAG="latest"
        print_warning "Not in a Git repository, using 'latest' tag"
    fi
    
    print_status "Building image with tag: ${IMAGE_TAG}"
    
    # Build with multiple tags
    docker build -t ${ECR_URI}:${IMAGE_TAG} -t ${ECR_URI}:latest .
    
    if [ $? -eq 0 ]; then
        print_status "Successfully built Docker image"
        echo "IMAGE_TAG=${IMAGE_TAG}" > .build-info
    else
        print_error "Failed to build Docker image"
        exit 1
    fi
}

# Function to push image to ECR
push_image() {
    print_header "Pushing Image to ECR"
    
    # Read image tag from build info
    if [ -f .build-info ]; then
        source .build-info
    else
        IMAGE_TAG="latest"
    fi
    
    print_status "Pushing image with tag: ${IMAGE_TAG}"
    
    docker push ${ECR_URI}:${IMAGE_TAG}
    docker push ${ECR_URI}:latest
    
    if [ $? -eq 0 ]; then
        print_status "Successfully pushed image to ECR"
        print_status "Image URI: ${ECR_URI}:${IMAGE_TAG}"
        print_status "Latest URI: ${ECR_URI}:latest"
    else
        print_error "Failed to push image to ECR"
        exit 1
    fi
}

# Function to show image size
show_image_info() {
    print_header "Image Information"
    
    docker images ${ECR_URI} --format "table {{.Repository}}\t{{.Tag}}\t{{.Size}}\t{{.CreatedAt}}"
}

# Main deployment function
deploy() {
    print_header "Starting ECR Deployment"
    
    check_aws_cli
    check_docker
    ecr_login
    build_image
    push_image
    show_image_info
    
    print_status "Deployment completed successfully!"
}

# Function to show help
show_help() {
    echo "Skira Backend ECR Deployment Script"
    echo ""
    echo "Usage: $0 [COMMAND]"
    echo ""
    echo "Commands:"
    echo "  deploy       Full deployment pipeline (default)"
    echo "  build        Build Docker image only"
    echo "  push         Push image to ECR only"
    echo "  login        ECR login only"
    echo "  info         Show image information"
    echo "  help         Show this help message"
    echo ""
}

# Parse command line arguments
case "${1:-deploy}" in
    "deploy")
        deploy
        ;;
    "build")
        check_docker
        build_image
        ;;
    "push")
        check_aws_cli
        check_docker
        ecr_login
        push_image
        ;;
    "login")
        check_aws_cli
        ecr_login
        ;;
    "info")
        check_docker
        show_image_info
        ;;
    "help"|"-h"|"--help")
        show_help
        ;;
    *)
        print_error "Unknown command: $1"
        show_help
        exit 1
        ;;
esac
