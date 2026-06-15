# Docker & ECR Deployment Documentation

This directory contains all Docker-related files and deployment configurations organized for ECR deployment to AWS App Runner.

## 📁 Deployment Structure

All Docker-related files have been organized in the `deployment/` folder structure:

```
deployment/
├── docker/
│   ├── Dockerfile              # Production-ready multi-stage build
│   ├── .dockerignore          # Files to exclude from Docker context
│   ├── docker-compose.yml     # Local development orchestration
│   └── docker-health-check.ps1 # Container health validation script
├── ecr/
│   ├── deploy-to-ecr.sh       # ECR deployment script (Bash)
│   └── deploy-to-ecr.ps1      # ECR deployment script (PowerShell)
├── apprunner/
│   └── apprunner.yaml         # AWS App Runner configuration
└── README.md                  # This documentation
```

## � Docker Configuration

### Key Features
- **Base Image**: `oven/bun:1.2.20-alpine`
- **Security**: Non-root user (bun:bun)
- **Size**: ~567MB optimized production image
- **Port**: 3000 (standardized across all configs)
- **Health Check**: Built-in endpoint monitoring

### Local Development
```bash
# Navigate to docker directory
cd deployment/docker/

# Start all services (backend + Redis)
docker-compose up -d

# Check container health
.\docker-health-check.ps1

# View logs
docker-compose logs -f backend

# Stop services
docker-compose down
```

## 🚀 ECR Deployment (No GitHub Actions)

### Prerequisites
```bash
# Install AWS CLI v2 and configure credentials
aws configure

# Verify Docker is running
docker --version
```

### Deployment Options

#### Option 1: Bash Script (Linux/macOS/WSL)
```bash
# Make executable and run
chmod +x deployment/ecr/deploy-to-ecr.sh
./deployment/ecr/deploy-to-ecr.sh

# With custom parameters
./deployment/ecr/deploy-to-ecr.sh my-repo-name us-west-2
```

#### Option 2: PowerShell Script (Windows)
```powershell
# Run deployment
.\deployment\ecr\deploy-to-ecr.ps1

# With custom parameters
.\deployment\ecr\deploy-to-ecr.ps1 -RepositoryName "my-repo-name" -Region "us-west-2"
```

### Deployment Features
- ✅ **Automated ECR Login**: Handles AWS authentication
- ✅ **Repository Management**: Creates ECR repo if doesn't exist
- ✅ **Multi-stage Build**: Optimized Docker image building
- ✅ **Image Tagging**: Proper versioning with latest and timestamp tags
- ✅ **Push to ECR**: Automated image upload
- ✅ **Cleanup**: Removes local images after successful push
- ✅ **Error Handling**: Comprehensive validation and error checking
- ✅ **Cross-Platform**: Both Bash and PowerShell versions

## 🏃 AWS App Runner Integration

### Configuration
The `deployment/apprunner/apprunner.yaml` is configured for:
- **Port**: 3000 (matches Docker setup)
- **Runtime**: Bun with production settings
- **Environment**: Production environment variables
- **Secrets**: Integration with AWS Secrets Manager

### Required Environment Variables
Set these in AWS App Runner service:
- `DATABASE_URL`: PostgreSQL connection string
- `JWT_SECRET`: JWT signing secret
- `MSG91_AUTH_KEY`: SMS service authentication key
- `MSG91_TEMPLATE_ID`: SMS template identifier
- `RAZORPAY_KEY_ID`: Payment gateway key ID
- `RAZORPAY_KEY_SECRET`: Payment gateway secret

### App Runner Deployment Process
1. **Deploy to ECR**: Use the ECR deployment scripts above
2. **Create App Runner Service**: Use the ECR image URI output
3. **Configure Environment**: Set all required environment variables
4. **Deploy**: App Runner will pull and deploy the container

## 🔍 Health Monitoring

### Local Health Check
```powershell
# Comprehensive Docker health validation
.\deployment\docker\docker-health-check.ps1
```

### Available Health Endpoints
- `GET /health` - Basic health check
- `GET /api/health` - Detailed health status  
- `GET /api/v1/health` - Versioned health endpoint

### Health Check Features
- ✅ Docker installation verification
- ✅ Container status monitoring
- ✅ Health endpoint testing
- ✅ API functionality validation
- ✅ Port accessibility checks
- ✅ Automatic cleanup options

## 📊 Performance Metrics

### Current Optimizations
- **Image Size**: ~567MB (Alpine-based)
- **Build Time**: ~55 seconds
- **Security**: Non-root user execution
- **Resource**: 0.25 vCPU minimum, 512MB RAM recommended

## 🔧 Troubleshooting

### Common Issues
1. **Port Conflicts**: Ensure port 3000 is available locally
2. **Docker Issues**: Verify Docker daemon is running
3. **AWS Access**: Check AWS credentials and ECR permissions
4. **Build Failures**: Ensure sufficient disk space and internet connectivity

### Debug Commands
```bash
# Check running containers
docker ps -a

# View specific container logs
docker logs <container-name>

# Test ECR access
aws ecr describe-repositories

# Manual image test
docker run -p 3000:3000 <ecr-image-uri>
```

## 🔐 Security

### Container Security
- Non-root user execution
- Minimal Alpine Linux base
- No secrets embedded in images
- Environment-based configuration

### ECR Security
- Private repository storage
- IAM-based access control
- Automatic vulnerability scanning (configurable)
- Image lifecycle management

## 📞 Support

For deployment issues:
1. Run the health check script first
2. Check Docker and ECR logs
3. Verify AWS credentials and permissions
4. Ensure all environment variables are configured

---

**Note**: All Docker-related files have been moved from the root directory to `deployment/docker/` for better organization and maintainability. The ECR deployment scripts handle the proper file paths automatically.
