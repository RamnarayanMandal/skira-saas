# App Runner Deployment

This directory contains AWS App Runner deployment configurations and scripts for the Skira Backend application.

## 📁 Files

- `deploy-apprunner.sh` - Bash deployment script
- `deploy-apprunner.ps1` - PowerShell deployment script
- `apprunner.yaml` - App Runner service configuration
- `apprunner-source-config.json` - Source configuration for AWS CLI
- `apprunner-instance-config.json` - Instance configuration for AWS CLI
- `README.md` - This documentation

## 🎯 App Runner Service Details

- **Service Name**: `skira-backend-simple` (current running service)
- **Region**: `ap-south-1` (Asia Pacific - Mumbai)
- **Source**: ECR Repository `891377146865.dkr.ecr.ap-south-1.amazonaws.com/skira/sass-webapp`
- **Port**: `8080`
- **Instance**: 512 CPU, 1024 MB Memory

## 🚀 Quick Deployment

### Complete ECR + App Runner Deployment

```bash
# Build, push to ECR, and deploy to App Runner
npm run quick:apprunner
```

### App Runner Only (after ECR deployment)

```bash
# Deploy to App Runner using simple configuration
npm run apprunner:deploy-simple

# Or deploy with custom service name
npm run apprunner:deploy-new
```

## 📋 Available Commands

### NPM Scripts

```bash
npm run apprunner:deploy-simple    # Deploy with simple configuration
npm run apprunner:deploy-new      # Deploy with custom service name
npm run apprunner:status          # Check service status
npm run apprunner:logs            # View CloudWatch logs
```

### Direct Script Usage

#### Using PowerShell (Windows)

```powershell
# Deploy with default name
.\deployment\apprunner\deploy-apprunner.ps1

# Deploy with custom name
.\deployment\apprunner\deploy-apprunner.ps1 "my-service-name"
```

#### Using Bash (Linux/macOS/WSL)

```bash
# Deploy with default name
./deployment/apprunner/deploy-apprunner.sh

# Deploy with custom name  
./deployment/apprunner/deploy-apprunner.sh "my-service-name"
```

## 🔧 Configuration Files

### apprunner.yaml

App Runner service configuration for source-based deployments:

```yaml
version: 1.0
runtime: docker
build:
  commands:
    build:
      - echo "Using pre-built ECR image"
run:
  runtime-version: latest
  command: bun run src/index.ts
  network:
    port: 8080
    env: PORT
  env:
    - name: NODE_ENV
      value: production
    - name: PORT
      value: "8080"
    - name: BUN_ENV
      value: production
```

### Source Configuration

The `apprunner-source-config.json` defines the container source:

```json
{
  "ImageRepository": {
    "ImageIdentifier": "891377146865.dkr.ecr.ap-south-1.amazonaws.com/skira/sass-webapp:latest",
    "ImageConfiguration": {
      "Port": "8080",
      "RuntimeEnvironmentVariables": {
        "NODE_ENV": "production",
        "PORT": "8080"
      }
    },
    "ImageRepositoryType": "ECR"
  },
  "AutoDeploymentsEnabled": false,
  "AuthenticationConfiguration": {
    "AccessRoleArn": "arn:aws:iam::891377146865:role/service-role/AppRunnerECRAccessRole"
  }
}
```

### Instance Configuration

The `apprunner-instance-config.json` defines compute resources:

```json
{
  "Cpu": "512",
  "Memory": "1024"
}
```

## 🛠️ Prerequisites

### Required Tools

1. **AWS CLI v2+** - For App Runner management
2. **ECR Image** - Container must be available in ECR
3. **IAM Role** - App Runner ECR access role

### AWS Configuration

```bash
# Configure AWS credentials
aws configure

# Or set environment variables
export AWS_ACCESS_KEY_ID=your_access_key
export AWS_SECRET_ACCESS_KEY=your_secret_key
export AWS_DEFAULT_REGION=ap-south-1
```

### Required Permissions

Your AWS user/role needs these App Runner permissions:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "apprunner:CreateService",
        "apprunner:UpdateService",
        "apprunner:DeleteService",
        "apprunner:DescribeService",
        "apprunner:ListServices",
        "apprunner:ListOperations",
        "iam:PassRole"
      ],
      "Resource": "*"
    }
  ]
}
```

## 📊 Deployment Process

### 1. Service Creation

```bash
# Create service using configuration files
aws apprunner create-service \
  --service-name "skira-backend-simple" \
  --region ap-south-1 \
  --source-configuration file://apprunner-source-config.json \
  --instance-configuration file://apprunner-instance-config.json
```

### 2. Monitor Deployment

```bash
# Check service status
aws apprunner describe-service \
  --service-arn "your-service-arn" \
  --region ap-south-1 \
  --query "Service.{Status:Status,ServiceUrl:ServiceUrl}"
```

### 3. Access Service

Once deployed, your service will be available at:
- **Health Check**: `https://your-service-url.ap-south-1.awsapprunner.com/health`
- **API Docs**: `https://your-service-url.ap-south-1.awsapprunner.com/api-docs`

## 🔍 Troubleshooting

### Common Issues

#### 1. ECR Access Issues

```bash
# Verify ECR repository exists
aws ecr describe-repositories --repository-names skira/sass-webapp --region ap-south-1

# Check IAM role permissions
aws iam get-role --role-name AppRunnerECRAccessRole
```

#### 2. Service Creation Failures

```bash
# Check operation status
aws apprunner list-operations --service-arn "your-service-arn" --region ap-south-1

# View service logs
aws logs describe-log-groups --region ap-south-1 --log-group-name-prefix "/aws/apprunner/"
```

#### 3. Container Issues

```bash
# Test container locally first
docker run -p 8080:8080 891377146865.dkr.ecr.ap-south-1.amazonaws.com/skira/sass-webapp:latest

# Check health endpoint
curl http://localhost:8080/health
```

#### 4. Auto-Deployment Issues

If auto-deployments are enabled, App Runner will automatically deploy when ECR images are updated. To disable:

```bash
# Update service to disable auto-deployments
aws apprunner update-service \
  --service-arn "your-service-arn" \
  --source-configuration '{"AutoDeploymentsEnabled": false}'
```

## 📈 Service Information

### Current Configuration

- **CPU**: 512 units (0.5 vCPU)
- **Memory**: 1024 MB (1 GB)
- **Concurrency**: Up to 100 concurrent requests per instance
- **Auto Scaling**: 1-10 instances based on load
- **Health Check**: TCP on port 8080

### Scaling Behavior

App Runner automatically scales based on:
- **Request Volume**: Scales up with increased traffic
- **Response Time**: Scales up if requests take longer
- **CPU/Memory**: Scales up based on resource utilization

## 🔗 Service URLs

After successful deployment, you'll have access to:

- **Main Application**: `https://service-url.ap-south-1.awsapprunner.com`
- **Health Check**: `https://service-url.ap-south-1.awsapprunner.com/health`
- **API Documentation**: `https://service-url.ap-south-1.awsapprunner.com/api-docs`

## 📝 Related Documentation

- [Docker Configuration](../docker/README.md)
- [ECR Deployment](../ecr/README.md)
- [Main Deployment Guide](../README.md)

## 🎯 Next Steps

After successful App Runner deployment:

1. **Configure Custom Domain** (optional)
2. **Set up Monitoring** with CloudWatch
3. **Configure Environment Variables** for production
4. **Set up CI/CD Pipeline** for automated deployments
