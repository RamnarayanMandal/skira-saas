#!/usr/bin/env bun
/**
 * @fileoverview Configuration CLI Tool
 * @description Command-line tool for managing and validating configurations
 */

import { configManager } from './config-manager';

interface CLICommand {
  name: string;
  description: string;
  action: () => void | Promise<void>;
}

/**
 * CLI Commands
 */
const commands: CLICommand[] = [
  {
    name: 'validate',
    description: 'Validate current configuration',
    action: () => {
      console.log('🔍 Validating Configuration...\n');
      const validation = configManager.validateConfiguration();

      if (validation.isValid) {
        console.log('✅ Configuration is valid!');
      } else {
        console.log('❌ Configuration has errors:');
        validation.errors.forEach(error => console.log(`  - ${error}`));
      }

      if (validation.warnings.length > 0) {
        console.log('\n⚠️  Warnings:');
        validation.warnings.forEach(warning => console.log(`  - ${warning}`));
      }

      if (validation.missingRequired.length > 0) {
        console.log('\n❌ Missing Required Configurations:');
        validation.missingRequired.forEach(config => console.log(`  - ${config}`));
      }

      if (validation.missingOptional.length > 0) {
        console.log('\n⚠️  Missing Optional Configurations:');
        validation.missingOptional.forEach(config => console.log(`  - ${config}`));
      }
    },
  },

  {
    name: 'summary',
    description: 'Show configuration summary',
    action: () => {
      console.log('📊 Configuration Summary\n');
      configManager.printSummary();
    },
  },

  {
    name: 'services',
    description: 'Check service configurations',
    action: () => {
      console.log('🔧 Service Configuration Status\n');

      const services = [
        { name: 'Database', key: 'database' },
        { name: 'JWT Authentication', key: 'jwt' },
        { name: 'MSG91 SMS', key: 'msg91' },
        { name: 'SMTP Email', key: 'smtp' },
        { name: 'Razorpay Payments', key: 'razorpay' },
        { name: 'Google OAuth', key: 'googleOAuth' },
      ];

      services.forEach(service => {
        const isConfigured = configManager.isServiceConfigured(service.key as any);
        console.log(
          `${isConfigured ? '✅' : '❌'} ${service.name}: ${isConfigured ? 'Configured' : 'Not Configured'}`,
        );
      });
    },
  },

  {
    name: 'features',
    description: 'Show enabled features',
    action: () => {
      console.log('🚀 Feature Status\n');

      const summary = configManager.getConfigSummary();

      console.log('📱 Integrations:');
      console.log(`  SMS Integration: ${summary.features.smsIntegration ? '✅' : '❌'}`);
      console.log(`  Email Integration: ${summary.features.emailIntegration ? '✅' : '❌'}`);
      console.log(`  Razorpay Integration: ${summary.features.razorpayIntegration ? '✅' : '❌'}`);

      console.log('\n🔧 System Features:');
      console.log(`  API Documentation: ${summary.features.apiDocumentation ? '✅' : '❌'}`);
      console.log(`  Health Checks: ${summary.features.healthChecks ? '✅' : '❌'}`);
      console.log(`  Metrics: ${summary.features.metrics ? '✅' : '❌'}`);
      console.log(`  Debug Endpoints: ${summary.features.debugEndpoints ? '✅' : '❌'}`);

      console.log('\n🛡️ Security:');
      console.log(`  HTTPS Enforcement: ${summary.security.httpsEnforced ? '✅' : '❌'}`);
      console.log(`  Rate Limiting: ${summary.security.rateLimiting ? '✅' : '❌'}`);
      console.log(`  IP Filtering: ${summary.security.ipFiltering ? '✅' : '❌'}`);
      console.log(`  Content Security Policy: ${summary.security.csp ? '✅' : '❌'}`);
    },
  },

  {
    name: 'recommendations',
    description: 'Get configuration recommendations',
    action: () => {
      console.log('💡 Configuration Recommendations\n');

      const recommendations = configManager.getRecommendations();

      if (recommendations.length === 0) {
        console.log('✅ No recommendations at this time. Configuration looks good!');
      } else {
        recommendations.forEach((rec, index) => {
          console.log(`${index + 1}. ${rec}`);
        });
      }
    },
  },

  {
    name: 'production-ready',
    description: 'Check if configuration is production ready',
    action: () => {
      console.log('🚀 Production Readiness Check\n');

      const isReady = configManager.isProductionReady();
      const validation = configManager.validateConfiguration();
      const summary = configManager.getConfigSummary();

      console.log(`Environment: ${summary.environment.toUpperCase()}`);
      console.log(`Configuration Valid: ${validation.isValid ? '✅' : '❌'}`);
      console.log(`Database Configured: ${summary.database.configured ? '✅' : '❌'}`);
      console.log(`JWT Configured: ${summary.services.jwt ? '✅' : '❌'}`);

      if (isReady) {
        console.log('\n✅ Configuration is production ready!');
      } else {
        console.log('\n❌ Configuration is not production ready.');

        if (!validation.isValid) {
          console.log('  - Fix configuration errors first');
        }

        if (!summary.database.configured) {
          console.log('  - Configure database connection');
        }

        if (!summary.services.jwt) {
          console.log('  - Configure JWT secrets');
        }

        if (summary.environment !== 'production') {
          console.log('  - Set NODE_ENV to production');
        }
      }
    },
  },

  {
    name: 'env',
    description: 'Show current environment variables',
    action: () => {
      console.log('🌍 Environment Variables\n');

      const envVars = [
        'NODE_ENV',
        'PORT',
        'DATABASE_URL',
        'JWT_SECRET',
        'JWT_REFRESH_SECRET',
        'MSG91_AUTH_KEY',
        'MSG91_TEMPLATE_ID',
        'SMTP_USER',
        'SMTP_PASS',
        'RAZORPAY_KEY_ID',
        'RAZORPAY_KEY_SECRET',
        'GOOGLE_CLIENT_ID',
      ];

      envVars.forEach(key => {
        const value = process.env[key];
        if (value) {
          // Mask sensitive values
          const displayValue =
            key.includes('SECRET') || key.includes('PASS') || key.includes('KEY')
              ? `${value.substring(0, 8)}...`
              : value;
          console.log(`${key}: ${displayValue}`);
        } else {
          console.log(`${key}: ❌ Not Set`);
        }
      });
    },
  },

  {
    name: 'help',
    description: 'Show available commands',
    action: () => {
      console.log('📖 Configuration CLI Help\n');
      console.log('Available commands:\n');

      commands.forEach(cmd => {
        console.log(`  ${cmd.name.padEnd(20)} - ${cmd.description}`);
      });

      console.log('\nUsage: bun run config <command>');
      console.log('Example: bun run config validate');
    },
  },
];

/**
 * Main CLI function
 */
async function main() {
  const args = process.argv.slice(2);
  const command = args[0] || 'help';

  const cmd = commands.find(c => c.name === command);

  if (!cmd) {
    console.log(`❌ Unknown command: ${command}`);
    console.log('Run "bun run config help" for available commands');
    process.exit(1);
  }

  try {
    await cmd.action();
  } catch (error) {
    console.error('❌ Error executing command:', error);
    process.exit(1);
  }
}

// Run CLI if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export { main as runConfigCLI };
