#!/usr/bin/env node

/**
 * Unified Deployment Script
 * 
 * This script provides a single command to deploy the Skira Backend
 * to any supported platform using the unified deployment configuration.
 */

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { 
  DEPLOYMENT_CONFIG, 
  getEnvironmentConfig, 
  getDeploymentStrategy, 
  getBuildConfig,
  validateDeploymentConfig,
  generateDeploymentScript,
  generateDockerCompose,
  generateKubernetesConfig
} from '../deployment/deployment.config.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Parse command line arguments
const args = process.argv.slice(2);
const command = args[0];
const strategy = args[1] || process.env.DEPLOYMENT_STRATEGY || 'docker';
const environment = args[2] || process.env.NODE_ENV || 'production';

/**
 * Display help information
 */
function showHelp() {
  console.log(`
🚀 Skira Backend - Unified Deployment Script

Usage: bun run scripts/deploy.js <command> [strategy] [environment]

Commands:
  deploy     Deploy the application
  build      Build the application
  validate   Validate deployment configuration
  generate   Generate deployment files
  help       Show this help message

Strategies:
  docker     Docker containerization
  awsAppRunner AWS App Runner
  awsEcs     AWS ECS
  awsEc2     AWS EC2
  heroku     Heroku
  vercel     Vercel

Environments:
  development
  staging
  production

Examples:
  bun run scripts/deploy.js deploy docker production
  bun run scripts/deploy.js deploy awsAppRunner staging
  bun run scripts/deploy.js validate
  bun run scripts/deploy.js generate docker development

Environment Variables:
  DEPLOYMENT_STRATEGY  Default deployment strategy
  NODE_ENV            Default environment
  DATABASE_URL        Database connection URL
  JWT_SECRET          JWT secret key
  JWT_REFRESH_SECRET  JWT refresh secret key
`);
}

/**
 * Validate deployment configuration
 */
function validateConfig() {
  console.log('📋 Validating deployment configuration...\n');
  
  const validation = validateDeploymentConfig();
  
  if (!validation.isValid) {
    console.error('❌ Configuration validation failed:');
    validation.errors.forEach(error => console.error(`  - ${error}`));
    process.exit(1);
  }
  
  const envConfig = getEnvironmentConfig(environment);
  const strategyConfig = getDeploymentStrategy(strategy);
  
  console.log('✅ Configuration validation passed');
  console.log(`📊 Environment: ${envConfig.name}`);
  console.log(`🚀 Strategy: ${strategyConfig.name}`);
  console.log(`🔧 Port: ${envConfig.port}`);
  console.log(`🗄️ Database Pool: ${envConfig.database.pool.min}-${envConfig.database.pool.max}`);
  console.log(`📝 Logging Level: ${envConfig.logging.level}`);
}

/**
 * Build the application
 */
function buildApplication() {
  console.log('🔨 Building application...\n');
  
  const buildConfig = getBuildConfig(environment);
  
  try {
    // Run type checking
    console.log('🔍 Running type checking...');
    execSync('bun run type-check', { stdio: 'inherit' });
    
    // Run tests
    console.log('🧪 Running tests...');
    execSync('bun run test:ci', { stdio: 'inherit' });
    
    // Build application
    console.log('📦 Building application...');
    const buildCommand = `bun build ${buildConfig.target} --outdir ./dist --target=bun ${buildConfig.minify ? '--minify' : ''} ${buildConfig.sourcemap ? '--sourcemap' : ''} --external ${buildConfig.external.join(',')}`;
    execSync(buildCommand, { stdio: 'inherit' });
    
    console.log('✅ Build completed successfully');
  } catch (error) {
    console.error('❌ Build failed:', error.message);
    process.exit(1);
  }
}

/**
 * Generate deployment files
 */
function generateFiles() {
  console.log('📄 Generating deployment files...\n');
  
  const strategyConfig = getDeploymentStrategy(strategy);
  const envConfig = getEnvironmentConfig(environment);
  
  // Create deployment directory
  const deploymentDir = path.join(__dirname, '..', 'deployment', 'generated');
  if (!fs.existsSync(deploymentDir)) {
    fs.mkdirSync(deploymentDir, { recursive: true });
  }
  
  // Generate deployment script
  const deploymentScript = generateDeploymentScript(strategy, environment);
  const scriptPath = path.join(deploymentDir, 'deploy.sh');
  fs.writeFileSync(scriptPath, deploymentScript);
  fs.chmodSync(scriptPath, '755');
  console.log(`📄 Generated deployment script: ${scriptPath}`);
  
  // Generate Docker Compose if using Docker
  if (strategy === 'docker') {
    const dockerCompose = generateDockerCompose(environment);
    const composePath = path.join(deploymentDir, 'docker-compose.yml');
    fs.writeFileSync(composePath, dockerCompose);
    console.log(`📄 Generated Docker Compose: ${composePath}`);
  }
  
  // Generate Kubernetes config if requested
  if (strategy === 'kubernetes') {
    const k8sConfig = generateKubernetesConfig(environment);
    const k8sPath = path.join(deploymentDir, 'kubernetes.yaml');
    fs.writeFileSync(k8sPath, k8sConfig);
    console.log(`📄 Generated Kubernetes config: ${k8sPath}`);
  }
  
  console.log('✅ Deployment files generated successfully');
}

/**
 * Deploy the application
 */
function deployApplication() {
  console.log('🚀 Starting deployment...\n');
  
  // Validate configuration
  validateConfig();
  
  // Build application
  buildApplication();
  
  // Get strategy configuration
  const strategyConfig = getDeploymentStrategy(strategy);
  const envConfig = getEnvironmentConfig(environment);
  
  console.log(`\n🚀 Deploying using ${strategyConfig.name} to ${envConfig.name}...\n`);
  
  try {
    switch (strategy) {
      case 'docker':
        deployDocker();
        break;
      case 'awsAppRunner':
        deployAwsAppRunner();
        break;
      case 'awsEcs':
        deployAwsEcs();
        break;
      case 'awsEc2':
        deployAwsEc2();
        break;
      case 'heroku':
        deployHeroku();
        break;
      case 'vercel':
        deployVercel();
        break;
      default:
        console.error(`❌ Unsupported deployment strategy: ${strategy}`);
        process.exit(1);
    }
    
    console.log('\n✅ Deployment completed successfully!');
    console.log(`🌐 Application URL: ${process.env.APP_URL || `http://localhost:${envConfig.port}`}`);
    console.log(`📊 Health Check: ${process.env.APP_URL || `http://localhost:${envConfig.port}`}/health`);
    
  } catch (error) {
    console.error('❌ Deployment failed:', error.message);
    process.exit(1);
  }
}

/**
 * Deploy using Docker
 */
function deployDocker() {
  console.log('🐳 Deploying with Docker...');
  
  // Build Docker image
  execSync('docker build -f deployment/docker/Dockerfile -t skira-backend .', { stdio: 'inherit' });
  
  // Run container
  const envConfig = getEnvironmentConfig(environment);
  const runCommand = `docker run -d -p ${envConfig.port}:${envConfig.port} --env-file .env --name skira-backend skira-backend`;
  execSync(runCommand, { stdio: 'inherit' });
  
  console.log('✅ Docker deployment completed');
}

/**
 * Deploy using AWS App Runner
 */
function deployAwsAppRunner() {
  console.log('☁️ Deploying with AWS App Runner...');
  
  // Check if AWS CLI is configured
  try {
    execSync('aws sts get-caller-identity', { stdio: 'pipe' });
  } catch (error) {
    console.error('❌ AWS CLI not configured. Please run "aws configure" first.');
    process.exit(1);
  }
  
  // Deploy to App Runner
  const deployCommand = 'aws apprunner create-service --service-name skira-backend --region ap-south-1 --source-configuration file://deployment/apprunner/apprunner-source-config.json --instance-configuration file://deployment/apprunner/apprunner-instance-config.json';
  execSync(deployCommand, { stdio: 'inherit' });
  
  console.log('✅ AWS App Runner deployment completed');
}

/**
 * Deploy using AWS ECS
 */
function deployAwsEcs() {
  console.log('☁️ Deploying with AWS ECS...');
  
  // Check if AWS CLI is configured
  try {
    execSync('aws sts get-caller-identity', { stdio: 'pipe' });
  } catch (error) {
    console.error('❌ AWS CLI not configured. Please run "aws configure" first.');
    process.exit(1);
  }
  
  // Register task definition
  execSync('aws ecs register-task-definition --cli-input-json file://deployment/ecs/task-definition.json', { stdio: 'inherit' });
  
  // Create or update service
  execSync('aws ecs create-service --cli-input-json file://deployment/ecs/service-definition.json', { stdio: 'inherit' });
  
  console.log('✅ AWS ECS deployment completed');
}

/**
 * Deploy using AWS EC2
 */
function deployAwsEc2() {
  console.log('☁️ Deploying with AWS EC2...');
  
  // Check if AWS CLI is configured
  try {
    execSync('aws sts get-caller-identity', { stdio: 'pipe' });
  } catch (error) {
    console.error('❌ AWS CLI not configured. Please run "aws configure" first.');
    process.exit(1);
  }
  
  // Create EC2 instance
  const createCommand = 'aws ec2 run-instances --launch-template LaunchTemplateName=skira-backend-template --user-data file://deployment/ec2/user-data.sh';
  execSync(createCommand, { stdio: 'inherit' });
  
  console.log('✅ AWS EC2 deployment completed');
}

/**
 * Deploy using Heroku
 */
function deployHeroku() {
  console.log('🟣 Deploying with Heroku...');
  
  // Check if Heroku CLI is installed
  try {
    execSync('heroku --version', { stdio: 'pipe' });
  } catch (error) {
    console.error('❌ Heroku CLI not installed. Please install it first.');
    process.exit(1);
  }
  
  // Deploy to Heroku
  execSync('git push heroku main', { stdio: 'inherit' });
  
  // Scale the application
  execSync('heroku ps:scale web=1', { stdio: 'inherit' });
  
  console.log('✅ Heroku deployment completed');
}

/**
 * Deploy using Vercel
 */
function deployVercel() {
  console.log('⚡ Deploying with Vercel...');
  
  // Check if Vercel CLI is installed
  try {
    execSync('vercel --version', { stdio: 'pipe' });
  } catch (error) {
    console.error('❌ Vercel CLI not installed. Please install it first.');
    process.exit(1);
  }
  
  // Deploy to Vercel
  execSync('vercel --prod', { stdio: 'inherit' });
  
  console.log('✅ Vercel deployment completed');
}

/**
 * Main function
 */
function main() {
  console.log('🚀 Skira Backend - Unified Deployment Script\n');
  
  switch (command) {
    case 'deploy':
      deployApplication();
      break;
    case 'build':
      buildApplication();
      break;
    case 'validate':
      validateConfig();
      break;
    case 'generate':
      generateFiles();
      break;
    case 'help':
    case '--help':
    case '-h':
      showHelp();
      break;
    default:
      console.error('❌ Unknown command:', command);
      showHelp();
      process.exit(1);
  }
}

// Run the script
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}
