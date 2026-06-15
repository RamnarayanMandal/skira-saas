#!/usr/bin/env node
/**
 * Environment Setup Script
 * Helps set up environment configurations for different environments
 */

import fs from 'fs';
import path from 'path';

const environments = {
  development: 'config/environments/development.env',
  staging: 'config/environments/staging.env',
  production: 'config/environments/production.env'
};

function showHelp() {
  console.log(`
🌍 Skira Backend Environment Setup

Usage: node scripts/setup-env.js <environment>

Available environments:
  development  - Local development environment
  staging      - Staging environment
  production   - Production environment

Examples:
  node scripts/setup-env.js development
  node scripts/setup-env.js staging
  node scripts/setup-env.js production

This script will copy the appropriate environment file to .env
`);
}

function setupEnvironment(env) {
  if (!environments[env]) {
    console.error(`❌ Unknown environment: ${env}`);
    showHelp();
    process.exit(1);
  }

  const sourceFile = environments[env];
  const targetFile = '.env';

  // Check if source file exists
  if (!fs.existsSync(sourceFile)) {
    console.error(`❌ Environment file not found: ${sourceFile}`);
    console.log('Available environment files:');
    Object.entries(environments).forEach(([name, file]) => {
      const exists = fs.existsSync(file) ? '✅' : '❌';
      console.log(`  ${exists} ${name}: ${file}`);
    });
    process.exit(1);
  }

  try {
    // Read source file
    const content = fs.readFileSync(sourceFile, 'utf8');
    
    // Write to .env
    fs.writeFileSync(targetFile, content);
    
    console.log(`✅ Environment setup complete!`);
    console.log(`📁 Copied ${sourceFile} to ${targetFile}`);
    console.log(`🌍 Environment: ${env.toUpperCase()}`);
    console.log(`🚀 You can now run: bun run dev`);
    
    // Show next steps
    console.log(`\n📋 Next steps:`);
    console.log(`1. Update the .env file with your actual values`);
    console.log(`2. Start the database: docker-compose up -d postgres redis`);
    console.log(`3. Run migrations: bun run db:migrate`);
    console.log(`4. Seed the database: bun run seed`);
    console.log(`5. Start the server: bun run dev`);
    
  } catch (error) {
    console.error(`❌ Error setting up environment:`, error.message);
    process.exit(1);
  }
}

function main() {
  const args = process.argv.slice(2);
  const env = args[0];

  if (!env || env === 'help' || env === '--help' || env === '-h') {
    showHelp();
    return;
  }

  setupEnvironment(env);
}

main();
