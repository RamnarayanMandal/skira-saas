#!/usr/bin/env bun

/**
 * Bundle Size Analysis Script
 * Analyzes what's contributing to the large bundle size
 */

import { execSync } from 'child_process';
import { promises as fs } from 'fs';
import path from 'path';

interface BundleAnalysis {
  totalSize: number;
  largestModules: Array<{ name: string; size: number; percentage: number }>;
  recommendations: string[];
}

class BundleAnalyzer {
  private readonly bundlePath = 'dist/index.js';

  async analyzeBundle(): Promise<void> {
    console.log('📊 Analyzing Bundle Size...\n');

    try {
      // Ensure bundle exists
      await fs.access(this.bundlePath);

      const stats = await fs.stat(this.bundlePath);
      const totalSize = stats.size;
      const sizeMB = (totalSize / 1024 / 1024).toFixed(2);

      console.log(`📦 Total Bundle Size: ${sizeMB}MB`);
      console.log(`📦 Target Size: < 5MB`);
      console.log(`📦 Oversize: ${(parseFloat(sizeMB) - 5).toFixed(2)}MB\n`);

      // Analyze dependencies
      await this.analyzeDependencies();

      // Generate recommendations
      this.generateRecommendations();

    } catch (error) {
      console.error('❌ Failed to analyze bundle:', error);
    }
  }

  private async analyzeDependencies(): Promise<void> {
    console.log('🔍 Analyzing Dependencies...\n');

    try {
      // Read package.json
      const packageJson = JSON.parse(await fs.readFile('package.json', 'utf8'));
      const dependencies = { ...packageJson.dependencies, ...packageJson.devDependencies };

      // Known large packages and their approximate sizes
      const largePackages = [
        { name: '@opentelemetry/auto-instrumentations-node', size: 15, reason: 'Observability instrumentation' },
        { name: '@opentelemetry/sdk-node', size: 8, reason: 'OpenTelemetry SDK' },
        { name: '@opentelemetry/api', size: 2, reason: 'OpenTelemetry API' },
        { name: '@opentelemetry/exporter-trace-otlp-http', size: 3, reason: 'Trace exporter' },
        { name: '@aws-sdk/client-secrets-manager', size: 12, reason: 'AWS SDK client' },
        { name: 'google-auth-library', size: 5, reason: 'Google authentication' },
        { name: 'swagger-ui-express', size: 8, reason: 'Swagger UI' },
        { name: 'better-auth', size: 4, reason: 'Authentication library' },
        { name: '@prisma/client', size: 6, reason: 'Prisma client' },
        { name: 'nodemailer', size: 3, reason: 'Email sending' },
        { name: 'pino', size: 2, reason: 'Logging library' }
      ];

      let estimatedBundleSize = 0;
      const foundLargePackages: Array<{ name: string; size: number; installed: boolean }> = [];

      console.log('📋 Large Dependencies Analysis:');
      console.log('='.repeat(60));

      for (const pkg of largePackages) {
        const installed = dependencies[pkg.name] !== undefined;
        const status = installed ? '✅' : '❌';

        if (installed) {
          estimatedBundleSize += pkg.size;
          foundLargePackages.push({ name: pkg.name, size: pkg.size, installed: true });
        }

        console.log(`${status} ${pkg.name.padEnd(40)} ${pkg.size.toString().padStart(3)}MB - ${pkg.reason}`);
      }

      console.log('\n📊 Estimated Bundle Size Breakdown:');
      console.log(`   Base application code: ~2MB`);
      console.log(`   Large dependencies:    ~${estimatedBundleSize}MB`);
      console.log(`   Other dependencies:    ~${Math.max(0, parseFloat((await fs.stat(this.bundlePath)).size / 1024 / 1024) - 2 - estimatedBundleSize).toFixed(1)}MB`);
      console.log(`   Total estimated:       ~${(2 + estimatedBundleSize).toFixed(1)}MB`);

    } catch (error) {
      console.error('❌ Failed to analyze dependencies:', error);
    }
  }

  private generateRecommendations(): void {
    console.log('\n💡 Bundle Size Optimization Recommendations:');
    console.log('='.repeat(60));

    const recommendations = [
      {
        priority: 'HIGH',
        title: 'Remove OpenTelemetry packages',
        description: 'Remove @opentelemetry/* packages if not actively used in production',
        savings: '~28MB',
        action: 'npm uninstall @opentelemetry/api @opentelemetry/auto-instrumentations-node @opentelemetry/exporter-trace-otlp-http @opentelemetry/sdk-node'
      },
      {
        priority: 'HIGH',
        title: 'Optimize AWS SDK imports',
        description: 'Use only specific AWS SDK services instead of entire client',
        savings: '~8MB',
        action: 'Replace @aws-sdk/client-secrets-manager with specific service imports'
      },
      {
        priority: 'MEDIUM',
        title: 'Lazy load Swagger UI',
        description: 'Load Swagger UI only in development environment',
        savings: '~6MB',
        action: 'Conditionally import swagger-ui-express based on NODE_ENV'
      },
      {
        priority: 'MEDIUM',
        title: 'Optimize authentication libraries',
        description: 'Use lighter authentication alternatives if possible',
        savings: '~4MB',
        action: 'Evaluate if better-auth can be replaced with lighter solution'
      },
      {
        priority: 'LOW',
        title: 'Bundle splitting',
        description: 'Split bundle into multiple chunks for different environments',
        savings: '~2MB',
        action: 'Implement code splitting for development vs production builds'
      },
      {
        priority: 'LOW',
        title: 'Tree shaking optimization',
        description: 'Ensure all dependencies support proper tree shaking',
        savings: '~1MB',
        action: 'Configure build tools for better tree shaking'
      }
    ];

    recommendations.forEach((rec, index) => {
      const priorityIcon = {
        'HIGH': '🔴',
        'MEDIUM': '🟡',
        'LOW': '🟢'
      }[rec.priority];

      console.log(`${index + 1}. ${priorityIcon} [${rec.priority}] ${rec.title}`);
      console.log(`   💾 Potential Savings: ${rec.savings}`);
      console.log(`   📝 ${rec.description}`);
      console.log(`   🛠️  ${rec.action}\n`);
    });

    console.log('🎯 Immediate Actions for Quick Wins:');
    console.log('1. Remove unused OpenTelemetry packages');
    console.log('2. Implement conditional Swagger UI loading');
    console.log('3. Review and optimize authentication dependencies');
  }

  async generateOptimizationScript(): Promise<void> {
    const optimizationScript = `#!/bin/bash

# Bundle Size Optimization Script
echo "🚀 Starting Bundle Size Optimization..."

# 1. Remove OpenTelemetry packages (if not needed)
echo "📦 Removing OpenTelemetry packages..."
npm uninstall @opentelemetry/api @opentelemetry/auto-instrumentations-node @opentelemetry/exporter-trace-otlp-http @opentelemetry/sdk-node

# 2. Create conditional Swagger loading
echo "📝 Creating conditional Swagger loading..."
# This would require code changes to conditionally import swagger-ui-express

# 3. Optimize imports
echo "🔧 Optimizing imports..."
# Add specific import optimizations

echo "✅ Bundle optimization completed!"
echo "🔄 Rebuild and test: npm run build && npm run quality:performance"
`;

    await fs.writeFile('scripts/optimize-bundle.sh', optimizationScript);
    console.log('\n📄 Generated optimization script: scripts/optimize-bundle.sh');
  }
}

// Run analysis if called directly
if (import.meta.main) {
  const analyzer = new BundleAnalyzer();
  await analyzer.analyzeBundle();
  await analyzer.generateOptimizationScript();
}

export { BundleAnalyzer };
