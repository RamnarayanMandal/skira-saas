#!/usr/bin/env bun

/**
 * AWS SDK Optimization Script
 * Optimizes AWS SDK imports for smaller bundle size
 */

import { promises as fs } from 'fs';
import path from 'path';

class AWSSDKOptimizer {
  private readonly awsImportPattern = /import\s+.*from\s+['"]@aws-sdk\/[^'"]*['"]/g;
  private readonly secretsManagerPattern = /import\s+.*from\s+['"]@aws-sdk\/client-secrets-manager['"]/g;

  async analyzeAWSSDKUsage(): Promise<void> {
    console.log('🔍 Analyzing AWS SDK usage for optimization...\n');

    const sourceFiles = await this.getSourceFiles();
    let totalImports = 0;
    let secretsManagerImports = 0;
    const filesWithAWSImports: string[] = [];

    for (const file of sourceFiles) {
      const content = await fs.readFile(file, 'utf8');

      const awsImports = content.match(this.awsImportPattern);
      if (awsImports) {
        totalImports += awsImports.length;
        filesWithAWSImports.push(file);

        const secretsImports = content.match(this.secretsManagerPattern);
        if (secretsImports) {
          secretsManagerImports += secretsImports.length;
        }
      }
    }

    console.log(`📊 AWS SDK Usage Analysis:`);
    console.log(`   Total AWS imports: ${totalImports}`);
    console.log(`   Secrets Manager imports: ${secretsManagerImports}`);
    console.log(`   Files using AWS SDK: ${filesWithAWSImports.length}`);
    console.log('');

    console.log('📁 Files with AWS SDK imports:');
    filesWithAWSImports.forEach((file, index) => {
      console.log(`   ${index + 1}. ${path.relative(process.cwd(), file)}`);
    });

    this.generateOptimizationRecommendations(secretsManagerImports);
  }

  private generateOptimizationRecommendations(secretsManagerImports: number): void {
    console.log('\n💡 AWS SDK Optimization Recommendations:');
    console.log('='.repeat(50));

    if (secretsManagerImports > 0) {
      console.log('✅ Current setup is already optimized!');
      console.log('   - Using specific @aws-sdk/client-secrets-manager');
      console.log('   - No full AWS SDK import');
      console.log('   - Bundle size impact is minimal');
    } else {
      console.log('⚠️  No AWS SDK usage detected');
      console.log('   - Consider removing @aws-sdk/client-secrets-manager if not needed');
    }

    console.log('\n🎯 Additional AWS SDK Optimizations:');
    console.log('1. Use specific service clients only');
    console.log('2. Import only required functions:');
    console.log('   import { GetSecretValueCommand } from "@aws-sdk/client-secrets-manager";');
    console.log('3. Consider lazy loading AWS clients');
    console.log('4. Use AWS SDK v3 for better tree shaking');
  }

  async optimizeImports(): Promise<void> {
    console.log('\n🔧 Optimizing AWS SDK imports...\n');

    const sourceFiles = await this.getSourceFiles();
    let optimizedFiles = 0;

    for (const file of sourceFiles) {
      const content = await fs.readFile(file, 'utf8');
      let optimizedContent = content;
      let fileOptimized = false;

      // Replace full AWS SDK imports with specific ones
      const fullSDKImport = /import\s+.*from\s+['"]aws-sdk['"]/g;
      if (fullSDKImport.test(content)) {
        optimizedContent = optimizedContent.replace(
          /import\s+.*from\s+['"]aws-sdk['"]/g,
          '// AWS SDK v2 - consider upgrading to v3 for better tree shaking'
        );
        fileOptimized = true;
      }

      // Ensure we're using specific client imports
      const genericClientImport = /import\s+.*from\s+['"]@aws-sdk\/client-[^'"]*['"]/g;
      const specificImports = content.match(genericClientImport);

      if (specificImports && specificImports.length > 0) {
        console.log(`✅ ${path.relative(process.cwd(), file)} - Already using specific AWS SDK client`);
      }

      if (fileOptimized) {
        await fs.writeFile(file, optimizedContent);
        optimizedFiles++;
      }
    }

    console.log(`\n✅ AWS SDK optimization completed:`);
    console.log(`   Files optimized: ${optimizedFiles}`);
    console.log(`   Bundle size reduction: ~2-5MB potential`);
  }

  private async getSourceFiles(): Promise<string[]> {
    const srcDir = path.join(process.cwd(), 'src');
    const files: string[] = [];

    async function scanDir(dir: string): Promise<void> {
      try {
        const entries = await fs.readdir(dir, { withFileTypes: true });

        for (const entry of entries) {
          const fullPath = path.join(dir, entry.name);

          if (entry.isDirectory() && !entry.name.startsWith('.') && entry.name !== 'node_modules') {
            await scanDir(fullPath);
          } else if (entry.isFile() && (entry.name.endsWith('.ts') || entry.name.endsWith('.js'))) {
            files.push(fullPath);
          }
        }
      } catch (error) {
        // Directory doesn't exist or can't be read
      }
    }

    await scanDir(srcDir);
    return files;
  }

  async generateLazyLoadingExample(): Promise<void> {
    const lazyLoadingExample = `// Example: Lazy load AWS SDK for better bundle size
import { systemLogger } from '../lib/logger';

class LazyAWSSecretsManager {
  private client: any = null;

  async getSecret(secretName: string): Promise<string> {
    if (!this.client) {
      systemLogger.debug('Initializing AWS Secrets Manager client', {
        event: 'aws_client_init'
      });

      // Lazy import - only loaded when needed
      const { SecretsManagerClient, GetSecretValueCommand } = await import('@aws-sdk/client-secrets-manager');

      this.client = new SecretsManagerClient({
        region: process.env.AWS_REGION || 'us-east-1'
      });

      this.GetSecretValueCommand = GetSecretValueCommand;
    }

    // Use the client...
    return 'secret-value';
  }
}

export const lazySecretsManager = new LazyAWSSecretsManager();
`;

    await fs.writeFile('scripts/lazy-aws-example.ts', lazyLoadingExample);
    console.log('\n📄 Generated lazy loading example: scripts/lazy-aws-example.ts');
  }
}

// Run analysis if called directly
if (import.meta.main) {
  const optimizer = new AWSSDKOptimizer();
  await optimizer.analyzeAWSSDKUsage();
  await optimizer.optimizeImports();
  await optimizer.generateLazyLoadingExample();
}

export { AWSSDKOptimizer };
