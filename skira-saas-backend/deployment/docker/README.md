# Docker Configuration

This directory contains Docker-related files for containerizing the Skira Backend application.

## 📁 Files

- `Dockerfile` - Multi-stage Docker build configuration
- `.dockerignore` - Files to exclude from Docker build context

## 🐳 Docker Configuration Details

### Multi-Stage Build
The Dockerfile uses a multi-stage build approach for optimization:

1. **Build Stage**: Uses `oven/bun:1-alpine` to install dependencies and generate Prisma client
2. **Production Stage**: Creates a lightweight Alpine Linux runtime image

### Key Features
- **Base Image**: Alpine Linux with Bun runtime
- **Image Size**: ~497MB (optimized)
- **Security**: Non-root user (appuser)
- **Health Check**: Built-in HTTP health monitoring
- **Port**: 8080 (exposed)

## 🚀 Usage

### Build Locally
```bash
# From project root
docker build -f deployment/docker/Dockerfile -t skira-backend .
```

### Run Locally
```bash
# Run with environment file
docker run -p 8080:8080 --env-file .env skira-backend

# Run with inline environment variables
docker run -p 8080:8080 \
  -e NODE_ENV=production \
  -e PORT=8080 \
  skira-backend
```

### Test Container
```bash
# Check health endpoint
curl http://localhost:8080/health

# Check API documentation
curl http://localhost:8080/api-docs
```

## 📋 Package.json Commands

```bash
# Build Docker image
npm run docker:build

# Run Docker container
npm run docker:run

# Development with Docker
npm run docker:dev

# Clean Docker resources
npm run docker:clean
```

## 🔧 Environment Variables

The container expects these environment variables:

```bash
NODE_ENV=production
PORT=8080
BUN_ENV=production

# Database (if using)
DATABASE_URL=your_database_url

# Other application-specific variables
# Add your environment variables here
```

## 📊 Container Specifications

- **CPU**: Optimized for 512 CPU units
- **Memory**: Optimized for 1024 MB
- **Runtime**: Bun on Alpine Linux
- **User**: Non-root (appuser:1001)
- **Working Directory**: `/usr/src/app`

## 🛠️ Optimization Features

1. **Multi-stage Build**: Reduces final image size
2. **Production Dependencies**: Only installs production packages
3. **Alpine Linux**: Minimal base image
4. **Non-root User**: Enhanced security
5. **Health Checks**: Built-in monitoring
6. **Layer Caching**: Optimized build performance

## 🔍 Troubleshooting

### Common Issues

1. **Build Fails**
   ```bash
   # Check Docker is running
   docker --version
   
   # Clean build cache
   docker system prune
   ```

2. **Container Won't Start**
   ```bash
   # Check logs
   docker logs <container-id>
   
   # Run with interactive shell
   docker run -it skira-backend /bin/sh
   ```

3. **Port Issues**
   ```bash
   # Check if port is available
   netstat -an | grep 8080
   
   # Use different port
   docker run -p 3000:8080 skira-backend
   ```

## 📝 .dockerignore Configuration

The `.dockerignore` file excludes unnecessary files from the build context:

- `node_modules/` - Dependencies (installed in container)
- `.git/` - Git repository files
- `dist/` - Build output (created in container)
- Documentation and test files
- Environment files (for security)

## 🔗 Related Documentation

- [ECR Deployment](../ecr/README.md)
- [App Runner Deployment](../apprunner/README.md)
- [Main Deployment Guide](../README.md)
