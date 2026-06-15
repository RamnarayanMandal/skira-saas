#!/bin/bash

# Skira Backend ECR Setup Script
# This script creates the ECR repository and configures Docker for pushing images

set -e

# Configuration
AWS_REGION="ap-south-1"
AWS_ACCOUNT_ID="891377146865"
ECR_REPOSITORY="skira/sass-webapp"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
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

# Function to check if AWS CLI is installed and configured
check_aws_cli() {
    print_header "Checking AWS CLI"
    
    if ! command -v aws &> /dev/null; then
        print_error "AWS CLI is not installed. Please install AWS CLI first."
        exit 1
    fi
    
    if ! aws sts get-caller-identity &> /dev/null; then
        print_error "AWS CLI is not configured. Please run 'aws configure' first."
        exit 1
    fi
    
    print_status "AWS CLI is configured and working"
}

# Function to create ECR repository
create_ecr_repository() {
    print_header "Creating ECR Repository"
    
    if aws ecr describe-repositories --repository-names $ECR_REPOSITORY --region $AWS_REGION &> /dev/null; then
        print_warning "ECR repository '$ECR_REPOSITORY' already exists"
    else
        aws ecr create-repository --repository-name $ECR_REPOSITORY --region $AWS_REGION
        print_status "ECR repository '$ECR_REPOSITORY' created successfully"
    fi
}

# Function to show ECR information
show_ecr_info() {
    print_header "ECR Repository Information"
    
    ECR_URI="${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/${ECR_REPOSITORY}"
    
    echo "Repository URI: $ECR_URI"
    echo ""
    echo "To push your Docker images:"
    echo "1. Login to ECR:"
    echo "   aws ecr get-login-password --region $AWS_REGION | docker login --username AWS --password-stdin $ECR_URI"
    echo ""
    echo "2. Build your image:"
    echo "   docker build -t $ECR_URI:latest ."
    echo ""
    echo "3. Push your image:"
    echo "   docker push $ECR_URI:latest"
    echo ""
}

# Main setup function
setup_ecr() {
    print_header "Starting Skira Backend ECR Setup"
    
    check_aws_cli
    create_ecr_repository
    show_ecr_info
    
    print_status "ECR setup completed!"
}

# Function to show help
show_help() {
    echo "Skira Backend ECR Setup Script"
    echo ""
    echo "Usage: $0 [COMMAND]"
    echo ""
    echo "Commands:"
    echo "  setup        Setup ECR repository (default)"
    echo "  ecr          Create ECR repository only"
    echo "  help         Show this help message"
    echo ""
}

# Parse command line arguments
case "${1:-setup}" in
    "setup")
        setup_ecr
        ;;
    "ecr")
        check_aws_cli
        create_ecr_repository
        show_ecr_info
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
