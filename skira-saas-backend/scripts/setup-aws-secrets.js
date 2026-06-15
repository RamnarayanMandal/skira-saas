#!/usr/bin/env node
/**
 * AWS Secrets Manager Environment Setup Script
 * Helps set up environment configurations in AWS Secrets Manager
 */

import { AWSSecretsManager } from '../src/config/aws-secrets-manager.ts';

const environments = ['development', 'staging', 'production'];

function showHelp() {
  console.log(`
🔐 AWS Secrets Manager Environment Setup

Usage: node scripts/setup-aws-secrets.js <command> [environment]

Commands:
  init                    - Initialize all environment secrets
  validate               - Validate all environment secrets
  list                   - List all secrets
  update <environment>   - Update configuration for specific environment
  help                   - Show this help

Environments:
  development  - Local development environment
  staging      - Staging environment
  production   - Production environment

Examples:
  node scripts/setup-aws-secrets.js init
  node scripts/setup-aws-secrets.js validate
  node scripts/setup-aws-secrets.js list
  node scripts/setup-aws-secrets.js update development

Prerequisites:
  - AWS credentials configured (AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY)
  - AWS region set (AWS_REGION)
  - Appropriate AWS permissions for Secrets Manager
`);
}

async function initializeSecrets() {
  try {
    console.log('🔐 Initializing AWS Secrets Manager...');
    
    const secretsManager = new AWSSecretsManager({
      region: process.env.AWS_REGION || 'ap-south-1',
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      sessionToken: process.env.AWS_SESSION_TOKEN,
    });
    
    await secretsManager.initializeSecrets();
    
    console.log('✅ Successfully initialized all environment secrets');
    console.log('\n📋 Next steps:');
    console.log('1. Update the secrets in AWS Secrets Manager console');
    console.log('2. Set your AWS credentials in environment variables');
    console.log('3. Start the server: bun run dev');
    
  } catch (error) {
    console.error('❌ Failed to initialize secrets:', error.message);
    process.exit(1);
  }
}

async function validateSecrets() {
  try {
    console.log('🔍 Validating AWS Secrets Manager configuration...');
    
    const secretsManager = new AWSSecretsManager({
      region: process.env.AWS_REGION || 'ap-south-1',
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      sessionToken: process.env.AWS_SESSION_TOKEN,
    });
    
    const validation = await secretsManager.validateSecrets();
    
    if (validation.valid) {
      console.log('✅ All environment secrets are valid');
    } else {
      console.log('❌ Some secrets are missing:');
      validation.missing.forEach(env => {
        console.log(`   - ${env}`);
      });
      console.log('\nErrors:');
      validation.errors.forEach(error => {
        console.log(`   - ${error}`);
      });
    }
    
  } catch (error) {
    console.error('❌ Failed to validate secrets:', error.message);
    process.exit(1);
  }
}

async function listSecrets() {
  try {
    console.log('📋 Listing AWS Secrets Manager secrets...');
    
    const secretsManager = new AWSSecretsManager({
      region: process.env.AWS_REGION || 'ap-south-1',
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      sessionToken: process.env.AWS_SESSION_TOKEN,
    });
    
    const secrets = await secretsManager.listSecrets();
    
    if (secrets.length === 0) {
      console.log('No secrets found for skira-backend');
    } else {
      console.log('Found secrets:');
      secrets.forEach(secret => {
        console.log(`   - ${secret}`);
      });
    }
    
  } catch (error) {
    console.error('❌ Failed to list secrets:', error.message);
    process.exit(1);
  }
}

async function updateEnvironment(environment) {
  if (!environments.includes(environment)) {
    console.error(`❌ Unknown environment: ${environment}`);
    showHelp();
    process.exit(1);
  }
  
  try {
    console.log(`🔄 Updating configuration for ${environment} environment...`);
    
    const secretsManager = new AWSSecretsManager({
      region: process.env.AWS_REGION || 'ap-south-1',
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      sessionToken: process.env.AWS_SESSION_TOKEN,
    });
    
          // Get default config from the secrets manager
      const defaultConfig = await secretsManager.getEnvironmentConfig(environment);
    
    await secretsManager.updateSecret({
      name: `skira-backend/${environment}`,
      environment,
      description: `Skira Backend configuration for ${environment} environment`,
      values: defaultConfig,
    });
    
    console.log(`✅ Successfully updated ${environment} environment configuration`);
    console.log('\n📋 Next steps:');
    console.log('1. Update the secret values in AWS Secrets Manager console');
    console.log('2. Test the configuration: bun run config:validate');
    
  } catch (error) {
    console.error(`❌ Failed to update ${environment} environment:`, error.message);
    process.exit(1);
  }
}

async function main() {
  const args = process.argv.slice(2);
  const command = args[0];
  const environment = args[1];

  if (!command || command === 'help' || command === '--help' || command === '-h') {
    showHelp();
    return;
  }

  switch (command) {
    case 'init':
      await initializeSecrets();
      break;
    case 'validate':
      await validateSecrets();
      break;
    case 'list':
      await listSecrets();
      break;
    case 'update':
      if (!environment) {
        console.error('❌ Environment is required for update command');
        showHelp();
        process.exit(1);
      }
      await updateEnvironment(environment);
      break;
    default:
      console.error(`❌ Unknown command: ${command}`);
      showHelp();
      process.exit(1);
  }
}

main().catch(error => {
  console.error('❌ Unexpected error:', error);
  process.exit(1);
});
