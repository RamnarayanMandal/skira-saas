/**
 * Unified Deployment Configuration
 * 
 * This file consolidates all deployment strategies into a single,
 * manageable configuration system.
 */

export const DEPLOYMENT_CONFIG = {
  // Environment configurations
  environments: {
    development: {
      name: 'Development',
      port: 3000,
      database: {
        url: process.env.DATABASE_URL || 'postgresql://localhost:5432/skira_dev',
        pool: {
          min: 2,
          max: 10
        }
      },
      redis: {
        url: process.env.REDIS_URL || 'redis://localhost:6379',
        ttl: 3600
      },
      logging: {
        level: 'debug',
        format: 'pretty'
      },
      cors: {
        origin: ['http://localhost:3000', 'http://localhost:3001'],
        credentials: true
      },
      rateLimit: {
        windowMs: 15 * 60 * 1000, // 15 minutes
        max: 100 // limit each IP to 100 requests per windowMs
      }
    },
    
    staging: {
      name: 'Staging',
      port: process.env.PORT || 3000,
      database: {
        url: process.env.DATABASE_URL,
        pool: {
          min: 5,
          max: 20
        }
      },
      redis: {
        url: process.env.REDIS_URL,
        ttl: 3600
      },
      logging: {
        level: 'info',
        format: 'json'
      },
      cors: {
        origin: process.env.CORS_ORIGIN?.split(',') || ['https://staging.skira.com'],
        credentials: true
      },
      rateLimit: {
        windowMs: 15 * 60 * 1000,
        max: 200
      }
    },
    
    production: {
      name: 'Production',
      port: process.env.PORT || 3000,
      database: {
        url: process.env.DATABASE_URL,
        pool: {
          min: 10,
          max: 50
        }
      },
      redis: {
        url: process.env.REDIS_URL,
        ttl: 3600
      },
      logging: {
        level: 'warn',
        format: 'json'
      },
      cors: {
        origin: process.env.CORS_ORIGIN?.split(',') || ['https://api.skira.com'],
        credentials: true
      },
      rateLimit: {
        windowMs: 15 * 60 * 1000,
        max: 500
      }
    }
  },

  // Deployment strategies
  strategies: {
    docker: {
      name: 'Docker',
      description: 'Containerized deployment using Docker',
      files: {
        dockerfile: 'deployment/docker/Dockerfile',
        dockerCompose: 'deployment/docker/docker-compose.yml',
        dockerIgnore: '.dockerignore'
      },
      commands: {
        build: 'docker build -f deployment/docker/Dockerfile -t skira-backend .',
        run: 'docker run -p 3000:3000 --env-file .env skira-backend',
        compose: 'docker-compose -f deployment/docker/docker-compose.yml up -d'
      }
    },
    
    awsAppRunner: {
      name: 'AWS App Runner',
      description: 'Serverless container deployment on AWS App Runner',
      files: {
        appRunnerConfig: 'deployment/apprunner/apprunner.yaml',
        sourceConfig: 'deployment/apprunner/apprunner-source-config.json',
        instanceConfig: 'deployment/apprunner/apprunner-instance-config.json'
      },
      commands: {
        deploy: 'aws apprunner create-service --service-name skira-backend --region ap-south-1 --source-configuration file://deployment/apprunner/apprunner-source-config.json --instance-configuration file://deployment/apprunner/apprunner-instance-config.json',
        update: 'aws apprunner update-service --service-name skira-backend --region ap-south-1 --source-configuration file://deployment/apprunner/apprunner-source-config.json'
      }
    },
    
    awsEcs: {
      name: 'AWS ECS',
      description: 'Container orchestration using AWS ECS',
      files: {
        taskDefinition: 'deployment/ecs/task-definition.json',
        serviceDefinition: 'deployment/ecs/service-definition.json',
        clusterConfig: 'deployment/ecs/cluster-config.json'
      },
      commands: {
        registerTask: 'aws ecs register-task-definition --cli-input-json file://deployment/ecs/task-definition.json',
        createService: 'aws ecs create-service --cli-input-json file://deployment/ecs/service-definition.json',
        updateService: 'aws ecs update-service --service skira-backend --cluster skira-cluster --task-definition skira-backend'
      }
    },
    
    awsEc2: {
      name: 'AWS EC2',
      description: 'Traditional server deployment on AWS EC2',
      files: {
        userData: 'deployment/ec2/user-data.sh',
        launchTemplate: 'deployment/ec2/launch-template.json',
        securityGroup: 'deployment/ec2/security-group.json'
      },
      commands: {
        createInstance: 'aws ec2 run-instances --launch-template LaunchTemplateName=skira-backend-template --user-data file://deployment/ec2/user-data.sh',
        updateInstance: 'aws ec2 modify-instance-attribute --instance-id i-1234567890abcdef0 --user-data file://deployment/ec2/user-data.sh'
      }
    },
    
    heroku: {
      name: 'Heroku',
      description: 'Platform-as-a-Service deployment on Heroku',
      files: {
        procfile: 'Procfile',
        appJson: 'app.json',
        herokuYml: 'heroku.yml'
      },
      commands: {
        create: 'heroku create skira-backend',
        deploy: 'git push heroku main',
        scale: 'heroku ps:scale web=1'
      }
    },
    
    vercel: {
      name: 'Vercel',
      description: 'Serverless deployment on Vercel',
      files: {
        vercelJson: 'vercel.json',
        packageJson: 'package.json'
      },
      commands: {
        deploy: 'vercel --prod',
        dev: 'vercel dev'
      }
    }
  },

  // Build configurations
  builds: {
    development: {
      target: 'src/index.ts',
      output: 'dist/index.js',
      minify: false,
      sourcemap: true,
      external: ['@prisma/client']
    },
    
    staging: {
      target: 'src/index.ts',
      output: 'dist/index.js',
      minify: true,
      sourcemap: false,
      external: ['@prisma/client']
    },
    
    production: {
      target: 'src/index.ts',
      output: 'dist/index.js',
      minify: true,
      sourcemap: false,
      external: ['@prisma/client'],
      optimize: true
    }
  },

  // Health check configurations
  healthChecks: {
    endpoints: {
      health: '/health',
      ready: '/ready',
      live: '/live'
    },
    intervals: {
      check: 30000, // 30 seconds
      timeout: 5000, // 5 seconds
      retries: 3
    }
  },

  // Monitoring configurations
  monitoring: {
    metrics: {
      enabled: true,
      port: 9090,
      path: '/metrics'
    },
    logging: {
      level: 'info',
      format: 'json',
      destination: 'stdout'
    },
    tracing: {
      enabled: true,
      sampler: {
        type: 'probabilistic',
        param: 0.1
      }
    }
  }
};

/**
 * Get environment configuration
 */
export function getEnvironmentConfig(env = process.env.NODE_ENV || 'development') {
  return DEPLOYMENT_CONFIG.environments[env] || DEPLOYMENT_CONFIG.environments.development;
}

/**
 * Get deployment strategy configuration
 */
export function getDeploymentStrategy(strategy = process.env.DEPLOYMENT_STRATEGY || 'docker') {
  return DEPLOYMENT_CONFIG.strategies[strategy];
}

/**
 * Get build configuration
 */
export function getBuildConfig(env = process.env.NODE_ENV || 'development') {
  return DEPLOYMENT_CONFIG.builds[env] || DEPLOYMENT_CONFIG.builds.development;
}

/**
 * Validate deployment configuration
 */
export function validateDeploymentConfig() {
  const errors = [];
  
  // Validate environment variables
  const requiredEnvVars = [
    'DATABASE_URL',
    'JWT_SECRET',
    'JWT_REFRESH_SECRET'
  ];
  
  for (const envVar of requiredEnvVars) {
    if (!process.env[envVar]) {
      errors.push(`Missing required environment variable: ${envVar}`);
    }
  }
  
  // Validate database connection
  if (process.env.DATABASE_URL) {
    try {
      new URL(process.env.DATABASE_URL);
    } catch (error) {
      errors.push('Invalid DATABASE_URL format');
    }
  }
  
  // Validate port
  const port = parseInt(process.env.PORT || '3000');
  if (isNaN(port) || port < 1 || port > 65535) {
    errors.push('Invalid PORT configuration');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Generate deployment script
 */
export function generateDeploymentScript(strategy = 'docker', environment = 'production') {
  const strategyConfig = getDeploymentStrategy(strategy);
  const envConfig = getEnvironmentConfig(environment);
  const buildConfig = getBuildConfig(environment);
  
  const script = `#!/bin/bash

# Skira Backend Deployment Script
# Strategy: ${strategyConfig.name}
# Environment: ${envConfig.name}

set -e

echo "🚀 Starting deployment..."

# Validate configuration
echo "📋 Validating configuration..."
node -e "
import { validateDeploymentConfig } from './deployment/deployment.config.js';
const validation = validateDeploymentConfig();
if (!validation.isValid) {
  console.error('❌ Configuration validation failed:');
  validation.errors.forEach(error => console.error('  - ' + error));
  process.exit(1);
}
console.log('✅ Configuration validation passed');
"

# Build application
echo "🔨 Building application..."
bun run build

# Run tests
echo "🧪 Running tests..."
bun run test:ci

# Deploy using selected strategy
echo "🚀 Deploying using ${strategyConfig.name}..."
${strategyConfig.commands.deploy || 'echo "No deployment command configured"'}
${strategyConfig.commands.run || ''}

echo "✅ Deployment completed successfully!"
echo "🌐 Application URL: ${process.env.APP_URL || 'http://localhost:3000'}"
echo "📊 Health Check: ${process.env.APP_URL || 'http://localhost:3000'}/health"
`;

  return script;
}

/**
 * Generate Docker Compose configuration
 */
export function generateDockerCompose(environment = 'development') {
  const envConfig = getEnvironmentConfig(environment);
  
  return `version: '3.8'

services:
  app:
    build:
      context: .
      dockerfile: deployment/docker/Dockerfile
    ports:
      - "${envConfig.port}:${envConfig.port}"
    environment:
      - NODE_ENV=${environment}
      - PORT=${envConfig.port}
      - DATABASE_URL=\${DATABASE_URL}
      - REDIS_URL=\${REDIS_URL}
      - JWT_SECRET=\${JWT_SECRET}
      - JWT_REFRESH_SECRET=\${JWT_REFRESH_SECRET}
    depends_on:
      - postgres
      - redis
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:${envConfig.port}/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  postgres:
    image: postgres:15-alpine
    environment:
      - POSTGRES_DB=skira_${environment}
      - POSTGRES_USER=\${DB_USER:-postgres}
      - POSTGRES_PASSWORD=\${DB_PASSWORD:-password}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    restart: unless-stopped

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    restart: unless-stopped

volumes:
  postgres_data:
  redis_data:
`;
}

/**
 * Generate Kubernetes configuration
 */
export function generateKubernetesConfig(environment = 'production') {
  const envConfig = getEnvironmentConfig(environment);
  
  return `apiVersion: v1
kind: Namespace
metadata:
  name: skira-backend

---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: skira-backend
  namespace: skira-backend
spec:
  replicas: 3
  selector:
    matchLabels:
      app: skira-backend
  template:
    metadata:
      labels:
        app: skira-backend
    spec:
      containers:
      - name: skira-backend
        image: skira-backend:latest
        ports:
        - containerPort: ${envConfig.port}
        env:
        - name: NODE_ENV
          value: "${environment}"
        - name: PORT
          value: "${envConfig.port}"
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: skira-secrets
              key: database-url
        - name: JWT_SECRET
          valueFrom:
            secretKeyRef:
              name: skira-secrets
              key: jwt-secret
        livenessProbe:
          httpGet:
            path: /health
            port: ${envConfig.port}
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /ready
            port: ${envConfig.port}
          initialDelaySeconds: 5
          periodSeconds: 5

---
apiVersion: v1
kind: Service
metadata:
  name: skira-backend-service
  namespace: skira-backend
spec:
  selector:
    app: skira-backend
  ports:
  - protocol: TCP
    port: 80
    targetPort: ${envConfig.port}
  type: LoadBalancer

---
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: skira-backend-ingress
  namespace: skira-backend
  annotations:
    nginx.ingress.kubernetes.io/rewrite-target: /
spec:
  rules:
  - host: api.skira.com
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: skira-backend-service
            port:
              number: 80
`;
}

export default DEPLOYMENT_CONFIG;
