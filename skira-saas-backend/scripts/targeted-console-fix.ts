#!/usr/bin/env bun

/**
 * Targeted Console Log Fixer
 * Fixes console.log statements in specific files known to have security issues
 */

import { promises as fs } from 'fs';
import path from 'path';

class TargetedConsoleFixer {
  private replacementsMade = 0;
  private filesProcessed = 0;

  // Files known to have console.log statements from security report
  private targetFiles = [
    'src/domains/notification/services/sms.service.ts',
    'src/domains/notification/config/sms.config.ts',
    'src/domains/notification/controllers/notification.controller.ts',
    'src/domains/notification/services/push.service.ts',
    'src/domains/payment/controllers/enterprise-payment.controller.ts',
    'src/domains/payment/controllers/razorpay-webhook.controller.ts',
    'src/domains/payment/services/enterprise-payment.service.ts',
    'src/domains/payment/services/providers/central-payment.manager.ts',
    'src/domains/organization/controllers/organization.controller.ts',
    'src/domains/organization/services/organization.service.ts',
    'src/domains/subscription/controllers/subscription.controller.ts',
    'src/domains/subscription/middlewares/subscription-gating.middleware.ts',
    'src/domains/user/services/api-key.service.ts',
    'src/domains/user/services/api-usage-tracker.service.ts',
    'src/domains/user/services/otp.service.ts',
    'src/modules/api-keys/ApiKeyModule.ts',
    'src/modules/auth/AuthModule.ts',
    'src/modules/notification/NotificationModule.ts',
    'src/modules/organization/OrganizationModule.ts',
    'src/modules/security/SecurityModule.ts',
    'src/modules/user/UserModule.ts',
    'src/modules/base/ModuleRegistry.ts',
    'src/shared/middlewares/validation/validation.middleware.ts'
  ];

  async fixTargetFiles(): Promise<void> {
    console.log('🎯 Starting Targeted Console Log Fix...\n');

    for (const filePath of this.targetFiles) {
      await this.processFile(filePath);
    }

    console.log(`\n✅ Targeted Console Fix Complete:`);
    console.log(`   Files processed: ${this.filesProcessed}`);
    console.log(`   Total replacements: ${this.replacementsMade}`);
  }

  private async processFile(filePath: string): Promise<void> {
    try {
      const fullPath = path.join(process.cwd(), filePath);

      // Check if file exists
      try {
        await fs.access(fullPath);
      } catch (error) {
        console.log(`⚠️  File not found: ${filePath}`);
        return;
      }

      const content = await fs.readFile(fullPath, 'utf8');
      const originalContent = content;

      // Replace console.log statements
      let updatedContent = this.replaceConsoleStatements(content, filePath);

      if (updatedContent !== originalContent) {
        await fs.writeFile(fullPath, updatedContent);
        const replacements = this.countReplacements(originalContent, updatedContent);
        this.replacementsMade += replacements;
        this.filesProcessed++;
        console.log(`✅ ${filePath} - ${replacements} replacements`);
      }

    } catch (error) {
      console.error(`❌ Failed to process ${filePath}:`, error);
    }
  }

  private replaceConsoleStatements(content: string, filePath: string): string {
    let updatedContent = content;

    // Determine which logger to use based on file path
    let loggerName = 'systemLogger';
    let loggerImport = "import { systemLogger } from '../../../lib/logger';";

    if (filePath.includes('/notification/')) {
      loggerName = 'notificationLogger';
      loggerImport = "import { notificationLogger } from '../../../lib/logger';";
    } else if (filePath.includes('/payment/') || filePath.includes('/external')) {
      loggerName = 'externalLogger';
      loggerImport = "import { externalLogger } from '../../../lib/logger';";
    } else if (filePath.includes('/security/')) {
      loggerName = 'securityLogger';
      loggerImport = "import { securityLogger } from '../../../lib/logger';";
    } else if (filePath.includes('/auth/')) {
      loggerName = 'authLogger';
      loggerImport = "import { authLogger } from '../../../lib/logger';";
    } else if (filePath.includes('/user/')) {
      loggerName = 'userLogger';
      loggerImport = "import { userLogger } from '../../../lib/logger';";
    } else if (filePath.includes('/modules/')) {
      loggerName = 'systemLogger';
      loggerImport = "import { systemLogger } from '../../lib/logger';";
    } else if (filePath.includes('/shared/')) {
      loggerName = 'systemLogger';
      loggerImport = "import { systemLogger } from '../lib/logger';";
    }

    // Add logger import if not already present
    if (!content.includes(loggerImport.replace('../../../lib/logger', '../../lib/logger')) &&
        !content.includes(loggerImport.replace('../../../lib/logger', '../lib/logger')) &&
        !content.includes('from \'../../../lib/logger\'') &&
        !content.includes('from \'../../lib/logger\'') &&
        !content.includes('from \'../lib/logger\'')) {

      // Find the last import statement
      const importMatches = content.match(/import.*from.*;\n/g);
      if (importMatches && importMatches.length > 0) {
        const lastImport = importMatches[importMatches.length - 1];
        const lastImportIndex = content.lastIndexOf(lastImport) + lastImport.length;
        updatedContent = updatedContent.slice(0, lastImportIndex) +
                        loggerImport + '\n' +
                        updatedContent.slice(lastImportIndex);
      }
    }

    // Replace console.log statements
    updatedContent = updatedContent.replace(
      /console\.log\s*\(([^)]*)\)/g,
      (match, content) => {
        // Extract message from content
        const messageMatch = content.match(/^['"`]([^'"`]+)['"`]/);
        const message = messageMatch ? messageMatch[1] : 'Debug log';

        // Extract additional data if present
        const additionalData = content.replace(/^['"`][^'"`]*['"`]\s*,\s*/, '');

        if (additionalData !== content) {
          // Has additional data
          return `${loggerName}.info('${message}', { data: ${additionalData.trim()}, event: 'debug_log' })`;
        } else {
          // Simple message only
          return `${loggerName}.info('${message}', { event: 'debug_log' })`;
        }
      }
    );

    // Replace console.error statements
    updatedContent = updatedContent.replace(
      /console\.error\s*\(([^)]*)\)/g,
      (match, content) => {
        const messageMatch = content.match(/^['"`]([^'"`]+)['"`]/);
        const message = messageMatch ? messageMatch[1] : 'Error log';
        return `${loggerName}.error('${message}', { event: 'debug_error' })`;
      }
    );

    // Replace console.warn statements
    updatedContent = updatedContent.replace(
      /console\.warn\s*\(([^)]*)\)/g,
      (match, content) => {
        const messageMatch = content.match(/^['"`]([^'"`]+)['"`]/);
        const message = messageMatch ? messageMatch[1] : 'Warning log';
        return `${loggerName}.warn('${message}', { event: 'debug_warn' })`;
      }
    );

    return updatedContent;
  }

  private countReplacements(original: string, updated: string): number {
    const originalMatches = (original.match(/console\.(log|error|warn)/g) || []).length;
    const updatedMatches = (updated.match(/console\.(log|error|warn)/g) || []).length;
    return originalMatches - updatedMatches;
  }

  async generateSummary(): Promise<void> {
    console.log('\n📊 Security Improvement Summary:');
    console.log('='.repeat(50));
    console.log(`Files Processed: ${this.filesProcessed}`);
    console.log(`Console Statements Replaced: ${this.replacementsMade}`);
    console.log(`Estimated Security Issues Reduced: ${this.replacementsMade}`);

    if (this.replacementsMade > 0) {
      console.log('\n💡 Benefits Achieved:');
      console.log('✅ Removed insecure console.log statements');
      console.log('✅ Implemented structured logging');
      console.log('✅ Enhanced security posture');
      console.log('✅ Improved production logging');
      console.log('\n🔄 Next: Run npm run quality:security to verify improvements');
    }
  }
}

// Run the targeted fixer if called directly
if (import.meta.main) {
  const fixer = new TargetedConsoleFixer();
  await fixer.fixTargetFiles();
  await fixer.generateSummary();
}
