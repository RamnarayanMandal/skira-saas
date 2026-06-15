#!/usr/bin/env bun

/**
 * Bulk Console Log Fixer
 * Automatically replaces console.log statements with proper logging across multiple files
 */

import { promises as fs } from 'fs';
import path from 'path';

interface ConsoleReplacement {
  file: string;
  line: number;
  type: 'log' | 'error' | 'warn';
  content: string;
  replacement: string;
}

class BulkConsoleFixer {
  private filesProcessed = 0;
  private replacementsMade = 0;

  async processDomainServices(): Promise<void> {
    console.log('🔧 Processing Domain Services...\n');

    const domainServiceFiles = await this.findDomainServiceFiles();
    console.log(`📁 Found ${domainServiceFiles.length} domain service files\n`);

    for (const file of domainServiceFiles) {
      await this.processFile(file);
    }

    console.log(`\n✅ Domain Services Processing Complete:`);
    console.log(`   Files processed: ${this.filesProcessed}`);
    console.log(`   Replacements made: ${this.replacementsMade}`);
  }

  async processControllers(): Promise<void> {
    console.log('🔧 Processing Controllers...\n');

    const controllerFiles = await this.findControllerFiles();

    for (const file of controllerFiles) {
      await this.processFile(file);
    }
  }

  async processModules(): Promise<void> {
    console.log('🔧 Processing Modules...\n');

    const moduleFiles = await this.findModuleFiles();

    for (const file of moduleFiles) {
      await this.processFile(file);
    }
  }

  private async findDomainServiceFiles(): Promise<string[]> {
    const files: string[] = [];

    // Find all .ts files in domain services and controllers
    await this.scanDirectory('src/domains', files, (filePath) => {
      return filePath.includes('/services/') || filePath.includes('/controllers/');
    });

    return files;
  }

  private async findControllerFiles(): Promise<string[]> {
    const files: string[] = [];

    // Find all .ts files in controllers
    await this.scanDirectory('src/domains', files, (filePath) => {
      return filePath.includes('/controllers/');
    });

    return files;
  }

  private async findModuleFiles(): Promise<string[]> {
    const files: string[] = [];

    try {
      const modulesDir = path.join(process.cwd(), 'src', 'modules');
      const entries = await fs.readdir(modulesDir, { withFileTypes: true });

      for (const entry of entries) {
        if (entry.isFile() && entry.name.endsWith('.ts')) {
          files.push(path.join(modulesDir, entry.name));
        }
      }
    } catch (error) {
      // Directory doesn't exist
    }

    return files;
  }

  private async scanDirectory(dir: string, files: string[], filter: (filePath: string) => boolean): Promise<void> {
    try {
      const fullDir = path.join(process.cwd(), dir);
      const entries = await fs.readdir(fullDir, { withFileTypes: true });

      for (const entry of entries) {
        const fullPath = path.join(fullDir, entry.name);

        if (entry.isDirectory()) {
          await this.scanDirectory(path.join(dir, entry.name), files, filter);
        } else if (entry.isFile() && entry.name.endsWith('.ts')) {
          const relativePath = path.join(dir, entry.name);
          if (filter(relativePath)) {
            files.push(fullPath);
          }
        }
      }
    } catch (error) {
      // Directory doesn't exist or can't be read
    }
  }

  private async processFile(filePath: string): Promise<void> {
    try {
      const content = await fs.readFile(filePath, 'utf8');
      const lines = content.split('\n');
      let modifiedContent = content;
      let fileReplacements = 0;

      // Process each line for console statements
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const updatedLine = this.processConsoleStatement(line, filePath);

        if (updatedLine !== line) {
          // Replace the line in content
          const lineStart = content.indexOf(line);
          if (lineStart !== -1) {
            modifiedContent = modifiedContent.replace(line, updatedLine);
            fileReplacements++;
            this.replacementsMade++;
          }
        }
      }

      if (fileReplacements > 0) {
        await fs.writeFile(filePath, modifiedContent);
        this.filesProcessed++;
        console.log(`✅ ${path.relative(process.cwd(), filePath)} - ${fileReplacements} replacements`);
      }

    } catch (error) {
      console.error(`❌ Failed to process ${filePath}:`, error);
    }
  }

  private processConsoleStatement(line: string, filePath: string): string {
    // Skip if line doesn't contain console statements
    if (!line.includes('console.')) {
      return line;
    }

    // Determine which logger to use based on file path
    let loggerName = 'systemLogger';
    if (filePath.includes('/domains/')) {
      if (filePath.includes('/notification/')) {
        loggerName = 'notificationLogger';
      } else if (filePath.includes('/payment/')) {
        loggerName = 'externalLogger'; // For payment/external services
      } else if (filePath.includes('/security/')) {
        loggerName = 'securityLogger';
      } else if (filePath.includes('/auth/')) {
        loggerName = 'authLogger';
      } else if (filePath.includes('/user/')) {
        loggerName = 'userLogger';
      }
    }

    // Handle console.log
    if (line.includes('console.log(')) {
      return this.replaceConsoleLog(line, loggerName, 'info');
    }

    // Handle console.error
    if (line.includes('console.error(')) {
      return this.replaceConsoleLog(line, loggerName, 'error');
    }

    // Handle console.warn
    if (line.includes('console.warn(')) {
      return this.replaceConsoleLog(line, loggerName, 'warn');
    }

    return line;
  }

  private replaceConsoleLog(line: string, loggerName: string, level: string): string {
    // Extract the content inside console.log()
    const consoleMatch = line.match(/console\.(log|error|warn)\s*\((.*)\)/s);
    if (!consoleMatch) return line;

    const [, , content] = consoleMatch;

    // If content is just a string, convert to structured logging
    if (content.match(/^['"`].*['"`]$/)) {
      const message = content.replace(/['"`]/g, '');
      return line.replace(/console\.(log|error|warn)\s*\(.*\)/, `${loggerName}.${level}('${message}', { event: 'debug_log' })`);
    }

    // If content has multiple arguments, try to structure it
    if (content.includes(',')) {
      const parts = content.split(',').map(p => p.trim());
      if (parts.length === 2) {
        const message = parts[0].replace(/['"`]/g, '');
        const data = parts[1];
        return line.replace(/console\.(log|error|warn)\s*\(.*\)/, `${loggerName}.${level}('${message}', { data: ${data}, event: 'debug_log' })`);
      }
    }

    // Fallback: convert to simple log with the original content
    return line.replace(/console\.(log|error|warn)\s*\(/, `${loggerName}.${level}('Debug log', { content: `);
  }

  async addLoggerImports(): Promise<void> {
    console.log('\n📦 Adding Logger Imports...\n');

    const files = await this.findDomainServiceFiles();
    const loggerImports = {
      'notificationLogger': "import { notificationLogger } from '../../../lib/logger';",
      'externalLogger': "import { externalLogger } from '../../../lib/logger';",
      'securityLogger': "import { securityLogger } from '../../../lib/logger';",
      'authLogger': "import { authLogger } from '../../../lib/logger';",
      'userLogger': "import { userLogger } from '../../../lib/logger';",
      'systemLogger': "import { systemLogger } from '../../../lib/logger';"
    };

    for (const file of files) {
      const content = await fs.readFile(file, 'utf8');

      // Check if logger import already exists
      if (content.includes("from '../../../lib/logger'")) {
        continue;
      }

      // Determine which logger to import
      let loggerType = 'systemLogger';
      if (file.includes('/notification/')) loggerType = 'notificationLogger';
      else if (file.includes('/payment/')) loggerType = 'externalLogger';
      else if (file.includes('/security/')) loggerType = 'securityLogger';
      else if (file.includes('/auth/')) loggerType = 'authLogger';
      else if (file.includes('/user/')) loggerType = 'userLogger';

      // Add import after existing imports
      const importMatch = content.match(/import.*from.*;\n\n/);
      if (importMatch) {
        const importStatement = loggerImports[loggerType as keyof typeof loggerImports];
        const insertPosition = content.indexOf(importMatch[0]) + importMatch[0].length;
        const updatedContent = content.slice(0, insertPosition) + importStatement + '\n' + content.slice(insertPosition);
        await fs.writeFile(file, updatedContent);
        console.log(`✅ Added logger import to ${path.relative(process.cwd(), file)}`);
      }
    }
  }

  async generateReport(): Promise<void> {
    console.log('\n📊 Bulk Console Fix Report:');
    console.log('='.repeat(50));
    console.log(`Files Processed: ${this.filesProcessed}`);
    console.log(`Total Replacements: ${this.replacementsMade}`);
    console.log(`Average Replacements per File: ${(this.replacementsMade / Math.max(this.filesProcessed, 1)).toFixed(1)}`);

    if (this.replacementsMade > 0) {
      console.log('\n💡 Next Steps:');
      console.log('1. Run: npm run type-check');
      console.log('2. Run: npm run quality:security');
      console.log('3. Test the application to ensure logging works correctly');
      console.log('4. Review logs to verify structured logging format');
    }
  }
}

// Run the bulk fixer if called directly
if (import.meta.main) {
  const fixer = new BulkConsoleFixer();

  console.log('🚀 Bulk Console Log Fixer Starting...\n');

  // Add logger imports first
  await fixer.addLoggerImports();

  // Process different types of files
  await fixer.processDomainServices();
  await fixer.processControllers();
  await fixer.processModules();

  // Generate final report
  await fixer.generateReport();

  console.log('\n🎉 Bulk Console Log Fixer Complete!');
}
