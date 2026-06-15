#!/usr/bin/env node

/**
 * Environment Setup Script
 * Interactive script to help developers configure their environment
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const ENV_FILES = {
  development: '.env.development',
  production: '.env.production',
  local: '.env.local',
};

const ENVIRONMENT_CONFIGS = {
  development: {
    VITE_APP_ENV: 'development',
    VITE_API_BASE_URL: '/api',
    VITE_WS_URL: '/ws',
    VITE_LOG_LEVEL: 'debug',
    VITE_ENABLE_DEVTOOLS: 'true',
    VITE_HOT_RELOAD: 'true',
    VITE_SOURCE_MAPS: 'true',
    VITE_BUNDLE_ANALYZER: 'false',
    VITE_API_TIMEOUT: '30000',
    VITE_API_RETRY_ATTEMPTS: '1',
    VITE_FEATURE_DASHBOARD: 'true',
    VITE_FEATURE_ANALYTICS: 'true',
    VITE_FEATURE_WEBHOOKS: 'true',
    VITE_FEATURE_API_KEYS: 'true',
  },
  production: {
    VITE_APP_ENV: 'production',
    VITE_API_BASE_URL: 'https://api.yourapp.com/v1',
    VITE_WS_URL: 'wss://api.yourapp.com/ws',
    VITE_LOG_LEVEL: 'error',
    VITE_ENABLE_DEVTOOLS: 'false',
    VITE_HOT_RELOAD: 'false',
    VITE_SOURCE_MAPS: 'false',
    VITE_BUNDLE_ANALYZER: 'false',
    VITE_API_TIMEOUT: '15000',
    VITE_API_RETRY_ATTEMPTS: '3',
    VITE_FEATURE_DASHBOARD: 'true',
    VITE_FEATURE_ANALYTICS: 'true',
    VITE_FEATURE_WEBHOOKS: 'true',
    VITE_FEATURE_API_KEYS: 'true',
  },
  local: {
    VITE_APP_ENV: 'local',
    VITE_API_BASE_URL: '/api',
    VITE_WS_URL: '/ws',
    VITE_LOG_LEVEL: 'debug',
    VITE_ENABLE_DEVTOOLS: 'true',
  },
};

function question(prompt) {
  return new Promise(resolve => {
    rl.question(prompt, answer => {
      resolve(answer.trim());
    });
  });
}

function writeEnvFile(filePath, config) {
  const content = Object.entries(config)
    .map(([key, value]) => `${key}=${value}`)
    .join('\n');

  fs.writeFileSync(filePath, content + '\n');
  console.log(`✅ Created ${filePath}`);
}

function fileExists(filePath) {
  return fs.existsSync(filePath);
}

async function getEnvironmentChoice() {
  const environment = await question(
    'Which environment would you like to set up?\n' +
      '1. Development (local development)\n' +
      '2. Production (deployment)\n' +
      '3. Local (personal overrides)\n' +
      '4. All environments\n' +
      'Enter your choice (1-4): '
  );

  return {
    1: 'development',
    2: 'production',
    3: 'local',
    4: 'all',
  }[environment];
}

async function setupAllEnvironments() {
  for (const [env, fileName] of Object.entries(ENV_FILES)) {
    const filePath = path.join(process.cwd(), fileName);

    if (fileExists(filePath)) {
      const overwrite = await question(`${fileName} already exists. Overwrite? (y/N): `);
      if (overwrite.toLowerCase() !== 'y') {
        console.log(`⏭️  Skipped ${fileName}`);
        continue;
      }
    }

    writeEnvFile(filePath, ENVIRONMENT_CONFIGS[env]);
  }
}

async function setupSingleEnvironment(envChoice) {
  const fileName = ENV_FILES[envChoice];
  const filePath = path.join(process.cwd(), fileName);

  if (fileExists(filePath)) {
    const overwrite = await question(`${fileName} already exists. Overwrite? (y/N): `);
    if (overwrite.toLowerCase() !== 'y') {
      console.log('⏭️  Setup cancelled.');
      return;
    }
  }

  let config = { ...ENVIRONMENT_CONFIGS[envChoice] };

  if (envChoice === 'production') {
    config = await getProductionConfig(config);
  }

  writeEnvFile(filePath, config);
}

async function getProductionConfig(config) {
  const apiUrl = await question(`API Base URL (${config.VITE_API_BASE_URL}): `);
  if (apiUrl) config.VITE_API_BASE_URL = apiUrl;

  const wsUrl = await question(`WebSocket URL (${config.VITE_WS_URL}): `);
  if (wsUrl) config.VITE_WS_URL = wsUrl;

  return config;
}

function printCompletionMessage() {
  console.log('\n✨ Environment setup complete!');
  console.log('\nNext steps:');
  console.log('1. Review and customize your .env files');
  console.log('2. Add any additional environment variables you need');
  console.log('3. Run `npm run dev` to start development');
  console.log('4. Check the .env.example file for all available options');
}

async function setupEnvironment() {
  console.log('🚀 Environment Setup Wizard');
  console.log('=====================================\n');

  const envChoice = await getEnvironmentChoice();

  if (!envChoice) {
    console.log('❌ Invalid choice. Please run the script again.');
    rl.close();
    return;
  }

  if (envChoice === 'all') {
    await setupAllEnvironments();
  } else {
    await setupSingleEnvironment(envChoice);
  }

  printCompletionMessage();
  rl.close();
}

// Run the setup
setupEnvironment().catch(error => {
  console.error('❌ Setup failed:', error);
  rl.close();
  process.exit(1);
});
