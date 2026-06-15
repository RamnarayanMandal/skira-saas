# ECR (Elastic Container Registry) Deployment

This directory contains AWS ECR deployment scripts and configurations for the Skira Backend application.

## 📁 Files

- `deploy.sh` - Bash deployment script
- `deploy.ps1` - PowerShell deployment script  
- `setup.sh` - ECR repository setup script
- `README.md` - This documentation

## 🎯 ECR Repository Details

- **Repository**: `891377146865.dkr.ecr.ap-south-1.amazonaws.com/skira/sass-webapp`
- **Region**: `ap-south-1` (Asia Pacific - Mumbai)
- **Account ID**: `891377146865`

## 🚀 Quick Deployment

### One-Command Deployment
```bash
# From project root
npm run quick:ecr
```

### Step-by-Step Deployment
```bash
# 1. Login to ECR
npm run ecr:login

# 2. Build Docker image
npm run ecr:build

# 3. Push to ECR
npm run ecr:push

# 4. Get repository info
npm run ecr:info
```

## 📋 Available Commands

### NPM Scripts
```bash
npm run ecr:login     # Login to AWS ECR
npm run ecr:setup     # Setup ECR repository
npm run ecr:deploy    # Complete deployment (build + push)
npm run ecr:build     # Build and tag image
npm run ecr:push      # Push image to ECR
npm run ecr:info      # Get repository information
```

## 🚀 Quick Start

### 1. Setup ECR Repository

```bash
# Create ECR repository (if not exists)
npm run ecr:setup
```

### 2. Deploy to ECR

```bash
# Complete deployment (login + build + push)
npm run ecr:deploy

# Or use the quick command
npm run quick:ecr
```

## 📦 Available Commands

### Setup Commands
```bash
npm run ecr:setup          # Create ECR repository
npm run ecr:login           # Login to ECR
```

### Build & Deploy Commands
```bash
npm run ecr:deploy          # Full deployment pipeline
npm run ecr:build           # Build Docker image only
npm run ecr:push            # Push image to ECR only
npm run ecr:info            # Show image information
```

### Direct Docker Commands
```bash
npm run docker:build:ecr    # Build image with ECR tag
npm run docker:push:ecr     # Push image to ECR
npm run docker:tag          # Tag local image for ECR
```

## 🔧 Manual Commands

### Login to ECR
```bash
aws ecr get-login-password --region ap-south-1 | docker login --username AWS --password-stdin 891377146865.dkr.ecr.ap-south-1.amazonaws.com
```

### Build Image
```bash
docker build -t 891377146865.dkr.ecr.ap-south-1.amazonaws.com/skira/sass-webapp:latest .
```

### Push Image
```bash
docker push 891377146865.dkr.ecr.ap-south-1.amazonaws.com/skira/sass-webapp:latest
```

## 🎯 Optimized Dockerfile Features

- **Alpine Linux base** - Minimal size (~50MB smaller than Debian)
- **Multi-stage build** - Separates build and runtime dependencies
- **Production-only dependencies** - No dev dependencies in final image
- **Non-root user** - Security best practice
- **Health check** - Container health monitoring
- **Minimal packages** - Only curl for health checks

## 📊 Expected Image Size

- **Development image**: ~200-300MB
- **Production image**: ~100-150MB (optimized)

## 🛠️ Deployment Scripts

### Bash Script (Linux/macOS)
```bash
./docker-ecr/deploy.sh deploy
```

### PowerShell Script (Windows)
```powershell
.\docker-ecr\deploy.ps1 deploy
```

## 🔍 Troubleshooting

### ECR Login Issues
```bash
# Check AWS credentials
aws sts get-caller-identity

# Verify ECR repository exists
aws ecr describe-repositories --region ap-south-1
```

### Docker Build Issues
```bash
# Check Docker is running
docker info

# Check image size
npm run ecr:info
```

### Memory Optimization Tips

1. **Remove unused dependencies**
2. **Use .dockerignore** to exclude unnecessary files
3. **Multi-stage builds** to separate build and runtime
4. **Alpine base images** for smaller footprint
5. **Production-only npm install**

## 📚 Repository Information

- **Repository**: `skira/sass-webapp`
- **Registry**: `891377146865.dkr.ecr.ap-south-1.amazonaws.com`
- **Region**: `ap-south-1`
- **Account**: `891377146865`

---

**Ready to deploy? Run `npm run ecr:deploy` 🚀**
