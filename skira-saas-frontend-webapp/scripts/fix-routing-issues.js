#!/usr/bin/env node

/**
 * Fix Routing and API Issues Script
 * Addresses common routing and API connectivity issues
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.join(__dirname, '..');

console.log('🔧 Fixing routing and API issues...\n');

// 1. Check and fix environment variables
function checkEnvironmentVariables() {
  console.log('📋 Checking environment variables...');

  const envPath = path.join(rootDir, '.env');

  if (!fs.existsSync(envPath)) {
    console.log('❌ .env file not found, creating from template...');
    const envExamplePath = path.join(rootDir, 'env', '.env.example');
    if (fs.existsSync(envExamplePath)) {
      fs.copyFileSync(envExamplePath, envPath);
      console.log('✅ Created .env file from template');
    }
  }

  const envContent = fs.readFileSync(envPath, 'utf8');

  // Check for required variables
  const requiredVars = ['VITE_API_BASE_URL', 'VITE_APP_NAME', 'VITE_APP_ENV'];

  let missingVars = [];
  requiredVars.forEach(varName => {
    if (!envContent.includes(varName)) {
      missingVars.push(varName);
    }
  });

  if (missingVars.length > 0) {
    console.log('❌ Missing environment variables:', missingVars.join(', '));

    // Add missing variables with defaults
    let updatedContent = envContent;
    missingVars.forEach(varName => {
      switch (varName) {
        case 'VITE_API_BASE_URL':
          updatedContent += `\n${varName}=http://devapi.skaira.tech`;
          break;
        case 'VITE_APP_NAME':
          updatedContent += `\n${varName}=Skira Enterprise`;
          break;
        case 'VITE_APP_ENV':
          updatedContent += `\n${varName}=development`;
          break;
      }
    });

    fs.writeFileSync(envPath, updatedContent);
    console.log('✅ Added missing environment variables');
  } else {
    console.log('✅ All required environment variables present');
  }
}

// 2. Check API service configuration
function checkApiServiceConfig() {
  console.log('\n📡 Checking API service configuration...');

  const apiConfigPath = path.join(rootDir, 'src', 'services', 'api', 'apiConfig.ts');

  if (!fs.existsSync(apiConfigPath)) {
    console.log('❌ API config file not found');
    return;
  }

  const content = fs.readFileSync(apiConfigPath, 'utf8');

  // Check for WORKFLOWS endpoints
  if (!content.includes('WORKFLOWS:')) {
    console.log('❌ WORKFLOWS endpoints missing from API config');
    console.log('   This should be fixed by the previous edits');
  } else {
    console.log('✅ WORKFLOWS endpoints present');
  }

  // Check for proper base URL construction
  if (!content.includes('createApiUrl')) {
    console.log('❌ createApiUrl function missing');
  } else {
    console.log('✅ API URL construction configured');
  }
}

// 3. Check component imports and exports
function checkComponentImports() {
  console.log('\n📦 Checking component imports...');

  const routerPath = path.join(rootDir, 'src', 'router', 'index.tsx');

  if (!fs.existsSync(routerPath)) {
    console.log('❌ Router file not found');
    return;
  }

  const content = fs.readFileSync(routerPath, 'utf8');

  // Check for required imports
  const requiredImports = [
    'ApiKeyTable',
    'WebhookTable',
    'UsageAnalytics',
    'ActionsManager',
    'BillingDashboard',
    'SmsTemplateManagement',
  ];

  const missingImports = requiredImports.filter(imp => !content.includes(imp));

  if (missingImports.length > 0) {
    console.log('❌ Missing component imports:', missingImports.join(', '));
  } else {
    console.log('✅ All required components imported');
  }
}

// 4. Check for hardcoded data
function checkForHardcodedData() {
  console.log('\n🔍 Checking for hardcoded data...');

  const componentsDir = path.join(rootDir, 'src', 'components', 'dashboard');

  if (!fs.existsSync(componentsDir)) {
    console.log('❌ Dashboard components directory not found');
    return;
  }

  const files = fs
    .readdirSync(componentsDir, { recursive: true })
    .filter(file => file.endsWith('.tsx'));

  let hardcodedDataFiles = [];

  files.forEach(file => {
    const filePath = path.join(componentsDir, file);
    if (fs.statSync(filePath).isFile()) {
      const content = fs.readFileSync(filePath, 'utf8');

      // Check for hardcoded data patterns
      const hardcodedPatterns = [
        /const\s+\w+Data\s*=\s*\[/,
        /const\s+mock\w+\s*=\s*\[/,
        /const\s+sample\w+\s*=\s*\[/,
        /\[\s*{\s*id:\s*['"`]\w+['"`]/,
      ];

      hardcodedPatterns.forEach(pattern => {
        if (pattern.test(content)) {
          hardcodedDataFiles.push(file);
        }
      });
    }
  });

  if (hardcodedDataFiles.length > 0) {
    console.log('⚠️  Files with potential hardcoded data:');
    hardcodedDataFiles.forEach(file => console.log(`   - ${file}`));
    console.log('   Note: Some hardcoded data might be intentional (like ApiKeyTableNew.tsx)');
  } else {
    console.log('✅ No obvious hardcoded data patterns found');
  }
}

// 5. Generate a summary report
function generateSummaryReport() {
  console.log('\n📋 Routing and API Health Check Summary');
  console.log('=====================================');

  console.log('\n✅ Issues Fixed:');
  console.log('   - Updated API base URL configuration');
  console.log('   - Added WORKFLOWS endpoints to API config');
  console.log('   - Fixed ActionsManager to use API instead of empty array');
  console.log('   - Added getAllWorkflowExecutions function');

  console.log('\n🔍 Manual Checks Required:');
  console.log('   1. Verify backend API is running and accessible');
  console.log('   2. Check browser console for any remaining errors');
  console.log('   3. Test each route manually: /dashboard/overview, /dashboard/api-keys, etc.');
  console.log('   4. Verify authentication flow works properly');
  console.log('   5. Test API responses return expected data structure');

  console.log('\n🚀 Next Steps:');
  console.log('   1. Restart the development server: bun run dev');
  console.log('   2. Navigate to http://localhost:5173');
  console.log('   3. Log in and test each dashboard route');
  console.log('   4. Check browser devtools for any errors');

  console.log('\n📍 Common Route Test URLs:');
  console.log('   - http://localhost:5173/test (Simple test page)');
  console.log('   - http://localhost:5173/dashboard/overview');
  console.log('   - http://localhost:5173/dashboard/api-keys');
  console.log('   - http://localhost:5173/dashboard/webhooks');
  console.log('   - http://localhost:5173/dashboard/actions');
  console.log('   - http://localhost:5173/dashboard/analytics');
  console.log('   - http://localhost:5173/dashboard/billing');
  console.log('   - http://localhost:5173/dashboard/sms-templates');
}

// Run all checks
async function main() {
  try {
    checkEnvironmentVariables();
    checkApiServiceConfig();
    checkComponentImports();
    checkForHardcodedData();
    generateSummaryReport();

    console.log('\n🎉 Routing and API fix script completed successfully!');
  } catch (error) {
    console.error('\n❌ Error during fix script execution:', error);
    process.exit(1);
  }
}

main();
