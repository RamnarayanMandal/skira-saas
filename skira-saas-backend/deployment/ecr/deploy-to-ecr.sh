#!/bin/bash
# ECR Deployment Script for Skira Backend - App Runner
# This script builds, tags, and pushes the Docker image to ECR for App Runner deployment

set -e

# Configuration
AWS_REGION="${AWS_REGION:-ap-south-1}"
ECR_REPOSITORY="${ECR_REPOSITORY:-skira-backend}"
IMAGE_TAG="${IMAGE_TAG:-latest}"
DOCKERFILE_PATH="../docker/Dockerfile"
DOCKER_CONTEXT="../.."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Helper functions
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check prerequisites
check_prerequisites() {
    log_info "Checking prerequisites..."
    
    # Check if AWS CLI is installed
    if ! command -v aws &> /dev/null; then
        log_error "AWS CLI is not installed. Please install it first."
        exit 1
    fi
    
    # Check if Docker is installed
    if ! command -v docker &> /dev/null; then
        log_error "Docker is not installed. Please install it first."
        exit 1
    fi
    
    # Check if AWS credentials are configured
    if ! aws sts get-caller-identity &> /dev/null; then
        log_error "AWS credentials are not configured. Please run 'aws configure'."
        exit 1
    fi
    
    # Check if Dockerfile exists
    if [ ! -f "$DOCKERFILE_PATH" ]; then
        log_error "Dockerfile not found at $DOCKERFILE_PATH"
        exit 1
    fi
    
    log_success "All prerequisites satisfied"
}

# Get ECR login token and login to ECR
ecr_login() {
    log_info "Logging into ECR..."
    
    # Get account ID
    ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
    ECR_URI="${ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com"
    
    # Login to ECR
    aws ecr get-login-password --region $AWS_REGION | docker login --username AWS --password-stdin $ECR_URI
    
    if [ $? -eq 0 ]; then
        log_success "Successfully logged into ECR"
    else
        log_error "Failed to login to ECR"
        exit 1
    fi
}

# Create ECR repository if it doesn't exist
create_ecr_repository() {
    log_info "Checking if ECR repository exists..."
    
    # Check if repository exists
    if aws ecr describe-repositories --repository-names $ECR_REPOSITORY --region $AWS_REGION &> /dev/null; then
        log_info "ECR repository '$ECR_REPOSITORY' already exists"
    else
        log_info "Creating ECR repository '$ECR_REPOSITORY'..."
        aws ecr create-repository \
            --repository-name $ECR_REPOSITORY \
            --region $AWS_REGION \
            --image-scanning-configuration scanOnPush=true \
            --encryption-configuration encryptionType=AES256
        
        if [ $? -eq 0 ]; then
            log_success "ECR repository created successfully"
        else
            log_error "Failed to create ECR repository"
            exit 1
        fi
    fi
}

# Build Docker image
build_image() {
    log_info "Building Docker image..."
    
    # Build the image
    docker build -f $DOCKERFILE_PATH -t $ECR_REPOSITORY:$IMAGE_TAG $DOCKER_CONTEXT
    
    if [ $? -eq 0 ]; then
        log_success "Docker image built successfully"
    else
        log_error "Failed to build Docker image"
        exit 1
    fi
    
    # Tag for ECR
    FULL_ECR_URI="${ECR_URI}/${ECR_REPOSITORY}:${IMAGE_TAG}"
    docker tag $ECR_REPOSITORY:$IMAGE_TAG $FULL_ECR_URI
    
    log_success "Image tagged as $FULL_ECR_URI"
}

# Push image to ECR
push_image() {
    log_info "Pushing image to ECR..."
    
    docker push $FULL_ECR_URI
    
    if [ $? -eq 0 ]; then
        log_success "Image pushed successfully to ECR"
        log_success "Image URI: $FULL_ECR_URI"
    else
        log_error "Failed to push image to ECR"
        exit 1
    fi
}

# Cleanup local images (optional)
cleanup() {
    log_info "Cleaning up local images..."
    
    # Remove local images to save space
    docker rmi $ECR_REPOSITORY:$IMAGE_TAG $FULL_ECR_URI 2>/dev/null || true
    
    log_success "Cleanup completed"
}

# Get image details
get_image_info() {
    log_info "Getting image information..."
    
    # Get image details from ECR
    IMAGE_DETAILS=$(aws ecr describe-images \
        --repository-name $ECR_REPOSITORY \
        --image-ids imageTag=$IMAGE_TAG \
        --region $AWS_REGION \
        --query 'imageDetails[0]' \
        --output json 2>/dev/null)
    
    if [ $? -eq 0 ] && [ "$IMAGE_DETAILS" != "null" ]; then
        IMAGE_SIZE=$(echo $IMAGE_DETAILS | jq -r '.imageSizeInBytes')
        PUSH_DATE=$(echo $IMAGE_DETAILS | jq -r '.imagePushedAt')
        
        log_success "Image Details:"
        echo "  Repository: $ECR_REPOSITORY"
        echo "  Tag: $IMAGE_TAG"
        echo "  Size: $(numfmt --to=iec $IMAGE_SIZE)"
        echo "  Pushed: $PUSH_DATE"
        echo "  URI: $FULL_ECR_URI"
    fi
}

# Generate App Runner configuration
generate_apprunner_config() {
    log_info "Generating App Runner configuration..."
    
    cat > deployment/apprunner/apprunner.yaml << EOF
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
      value: \${{secrets.DATABASE_URL}}
    - name: JWT_SECRET
      value: \${{secrets.JWT_SECRET}}
    - name: MSG91_AUTH_KEY
      value: \${{secrets.MSG91_AUTH_KEY}}
    - name: MSG91_TEMPLATE_ID
      value: \${{secrets.MSG91_TEMPLATE_ID}}
    - name: RAZORPAY_KEY_ID
      value: \${{secrets.RAZORPAY_KEY_ID}}
    - name: RAZORPAY_KEY_SECRET
      value: \${{secrets.RAZORPAY_KEY_SECRET}}
    - name: CORS_ORIGIN
      value: https://your-frontend-domain.com
EOF

    log_success "App Runner configuration generated at deployment/apprunner/apprunner.yaml"
}

# Main execution
main() {
    echo "========================================"
    echo "🚀 Skira Backend ECR Deployment Script"
    echo "========================================"
    echo
    
    # Parse command line arguments
    while [[ $# -gt 0 ]]; do
        case $1 in
            --region)
                AWS_REGION="$2"
                shift 2
                ;;
            --repository)
                ECR_REPOSITORY="$2"
                shift 2
                ;;
            --tag)
                IMAGE_TAG="$2"
                shift 2
                ;;
            --no-cleanup)
                CLEANUP=false
                shift
                ;;
            --help)
                echo "Usage: $0 [OPTIONS]"
                echo "Options:"
                echo "  --region REGION        AWS region (default: ap-south-1)"
                echo "  --repository NAME      ECR repository name (default: skira-backend)"
                echo "  --tag TAG              Image tag (default: latest)"
                echo "  --no-cleanup           Skip cleanup of local images"
                echo "  --help                 Show this help message"
                exit 0
                ;;
            *)
                log_error "Unknown option: $1"
                exit 1
                ;;
        esac
    done
    
    log_info "Configuration:"
    echo "  AWS Region: $AWS_REGION"
    echo "  ECR Repository: $ECR_REPOSITORY"
    echo "  Image Tag: $IMAGE_TAG"
    echo "  Dockerfile: $DOCKERFILE_PATH"
    echo
    
    # Execute deployment steps
    check_prerequisites
    ecr_login
    create_ecr_repository
    build_image
    push_image
    get_image_info
    generate_apprunner_config
    
    if [ "${CLEANUP:-true}" = "true" ]; then
        cleanup
    fi
    
    echo
    echo "========================================"
    log_success "🎉 ECR Deployment Completed Successfully!"
    echo "========================================"
    echo
    log_info "Next Steps for App Runner:"
    echo "1. Go to AWS App Runner console"
    echo "2. Create a new service"
    echo "3. Choose 'Container registry' as source"
    echo "4. Use image URI: $FULL_ECR_URI"
    echo "5. Configure environment variables from deployment/apprunner/apprunner.yaml"
    echo "6. Deploy the service"
    echo
    log_info "Image is ready for App Runner deployment! 🚀"
}

# Run main function
main "$@"
