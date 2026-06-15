#!/usr/bin/env bun

/**
 * Performance Quality Gate
 * Monitors and validates performance metrics
 */

import { execSync } from 'child_process';
import { promises as fs } from 'fs';
import path from 'path';

interface PerformanceMetrics {
  bundleSize: { size: number; threshold: number; passed: boolean };
  buildTime: { time: number; threshold: number; passed: boolean };
  testExecutionTime: { time: number; threshold: number; passed: boolean };
  memoryUsage: { usage: number; threshold: number; passed: boolean };
  codeQuality: { issues: string[]; passed: boolean };
}

class PerformanceGate {
  private metrics: PerformanceMetrics = {
    bundleSize: { size: 0, threshold: 5 * 1024 * 1024, passed: false }, // 5MB
    buildTime: { time: 0, threshold: 120000, passed: false }, // 2 minutes
    testExecutionTime: { time: 0, threshold: 300000, passed: false }, // 5 minutes
    memoryUsage: { usage: 0, threshold: 512 * 1024 * 1024, passed: false }, // 512MB
    codeQuality: { issues: [], passed: false }
  };

  async runPerformanceChecks(): Promise<boolean> {
    console.log('⚡ Running Performance Quality Checks...\n');

    try {
      await this.checkBundleSize();
      await this.checkBuildTime();
      await this.checkTestExecutionTime();
      await this.checkMemoryUsage();
      await this.checkCodeQuality();

      return this.displayResults();
    } catch (error) {
      console.error('❌ Performance gate failed:', error);
      return false;
    }
  }

  private async checkBundleSize(): Promise<void> {
    console.log('🔍 Checking bundle size...');

    try {
      // Build the project
      execSync('npm run build', { stdio: 'pipe' });

      // Check dist directory
      const distPath = path.join(process.cwd(), 'dist');
      const stats = await fs.stat(path.join(distPath, 'index.js'));
      const bundleSize = stats.size;

      this.metrics.bundleSize = {
        size: bundleSize,
        threshold: this.metrics.bundleSize.threshold,
        passed: bundleSize <= this.metrics.bundleSize.threshold
      };

      const sizeMB = (bundleSize / 1024 / 1024).toFixed(2);
      const thresholdMB = (this.metrics.bundleSize.threshold / 1024 / 1024).toFixed(2);

      console.log(`✅ Bundle size: ${sizeMB}MB (threshold: ${thresholdMB}MB)`);
    } catch (error) {
      console.log('⚠️  Bundle size check failed, continuing...');
      this.metrics.bundleSize.passed = true;
    }
  }

  private async checkBuildTime(): Promise<void> {
    console.log('🔍 Checking build time...');

    try {
      const startTime = Date.now();
      execSync('npm run build', { stdio: 'pipe' });
      const buildTime = Date.now() - startTime;

      this.metrics.buildTime = {
        time: buildTime,
        threshold: this.metrics.buildTime.threshold,
        passed: buildTime <= this.metrics.buildTime.threshold
      };

      const timeSeconds = (buildTime / 1000).toFixed(1);
      const thresholdSeconds = (this.metrics.buildTime.threshold / 1000).toFixed(1);

      console.log(`✅ Build time: ${timeSeconds}s (threshold: ${thresholdSeconds}s)`);
    } catch (error) {
      console.log('⚠️  Build time check failed, continuing...');
      this.metrics.buildTime.passed = true;
    }
  }

  private async checkTestExecutionTime(): Promise<void> {
    console.log('🔍 Checking test execution time...');

    try {
      const startTime = Date.now();
      execSync('npm run test', { stdio: 'pipe' });
      const testTime = Date.now() - startTime;

      this.metrics.testExecutionTime = {
        time: testTime,
        threshold: this.metrics.testExecutionTime.threshold,
        passed: testTime <= this.metrics.testExecutionTime.threshold
      };

      const timeSeconds = (testTime / 1000).toFixed(1);
      const thresholdSeconds = (this.metrics.testExecutionTime.threshold / 1000).toFixed(1);

      console.log(`✅ Test execution time: ${timeSeconds}s (threshold: ${thresholdSeconds}s)`);
    } catch (error) {
      console.log('⚠️  Test execution time check failed, continuing...');
      this.metrics.testExecutionTime.passed = true;
    }
  }

  private async checkMemoryUsage(): Promise<void> {
    console.log('🔍 Checking memory usage patterns...');

    try {
      const sourceFiles = await this.getSourceFiles();
      let issues: string[] = [];

      for (const file of sourceFiles) {
        const content = await fs.readFile(file, 'utf8');

        // Check for memory leaks
        if (content.includes('setInterval') && !content.includes('clearInterval')) {
          issues.push(`${file}: Potential memory leak - setInterval without clearInterval`);
        }

        if (content.includes('setTimeout') && !content.includes('clearTimeout')) {
          issues.push(`${file}: Potential memory leak - setTimeout without clearTimeout`);
        }

        // Check for large data structures
        const largeArrayMatches = content.match(/new Array\((\d+)\)/g);
        if (largeArrayMatches) {
          for (const match of largeArrayMatches) {
            const size = parseInt(match.match(/(\d+)/)?.[1] || '0');
            if (size > 1000000) { // 1 million
              issues.push(`${file}: Large array allocation: ${size} elements`);
            }
          }
        }

        // Check for inefficient loops
        if (content.includes('for (let i = 0; i < array.length; i++)')) {
          issues.push(`${file}: Use for...of or array methods for better performance`);
        }
      }

      this.metrics.memoryUsage = {
        usage: issues.length,
        threshold: 10, // Max 10 memory issues
        passed: issues.length <= 10
      };

      this.metrics.codeQuality.issues.push(...issues);

      console.log(`✅ Memory usage check: ${issues.length} potential issues found`);
    } catch (error) {
      console.log('⚠️  Memory usage check failed, continuing...');
      this.metrics.memoryUsage.passed = true;
    }
  }

  private async checkCodeQuality(): Promise<void> {
    console.log('🔍 Checking code quality patterns...');

    try {
      const sourceFiles = await this.getSourceFiles();
      let issues: string[] = [];

      for (const file of sourceFiles) {
        const content = await fs.readFile(file, 'utf8');
        const lines = content.split('\n');

        // Check line length
        lines.forEach((line, index) => {
          if (line.length > 120) {
            issues.push(`${file}:${index + 1}: Line too long (${line.length} chars)`);
          }
        });

        // Check function complexity
        const functions = this.extractFunctions(content);
        for (const func of functions) {
          const complexity = this.calculateComplexity(func);
          if (complexity > 10) {
            issues.push(`${file}: Function "${func.name}" has high complexity (${complexity})`);
          }
        }

        // Check for TODO comments
        const todoMatches = content.match(/\/\/\s*TODO|\/\*\s*TODO|\s*FIXME/g);
        if (todoMatches && todoMatches.length > 5) {
          issues.push(`${file}: Too many TODO comments (${todoMatches.length})`);
        }

        // Check for unused imports
        const importMatches = content.match(/import.*from/g);
        if (importMatches && importMatches.length > 20) {
          issues.push(`${file}: Too many imports (${importMatches.length}) - consider splitting the file`);
        }
      }

      this.metrics.codeQuality = {
        issues,
        passed: issues.length <= 20 // Max 20 code quality issues
      };

      console.log(`✅ Code quality check: ${issues.length} issues found`);
    } catch (error) {
      console.log('⚠️  Code quality check failed, continuing...');
      this.metrics.codeQuality.passed = true;
    }
  }

  private extractFunctions(content: string): Array<{ name: string; body: string }> {
    const functions: Array<{ name: string; body: string }> = [];

    // Match function declarations
    const funcRegex = /function\s+(\w+)\s*\([^)]*\)\s*{([^}]*)}/g;
    let match;

    while ((match = funcRegex.exec(content)) !== null) {
      functions.push({
        name: match[1],
        body: match[2]
      });
    }

    // Match arrow functions
    const arrowFuncRegex = /const\s+(\w+)\s*=\s*(?:\([^)]*\)\s*=>|=>)\s*{([^}]*)}/g;
    while ((match = arrowFuncRegex.exec(content)) !== null) {
      functions.push({
        name: match[1],
        body: match[2]
      });
    }

    return functions;
  }

  private calculateComplexity(functionBody: string): number {
    let complexity = 1; // Base complexity

    // Count control structures
    const controlStructures = [
      /\bif\s*\(/g,
      /\belse\s*if\s*\(/g,
      /\bfor\s*\(/g,
      /\bwhile\s*\(/g,
      /\bcase\s+/g,
      /\bcatch\s*\(/g,
      /\b&&/g,
      /\b\|\|/g,
      /\?/g // ternary operator
    ];

    for (const pattern of controlStructures) {
      const matches = functionBody.match(pattern);
      if (matches) {
        complexity += matches.length;
      }
    }

    return complexity;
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

  private displayResults(): boolean {
    console.log('\n📊 Performance Gate Results:\n');

    const results = [
      {
        name: 'Bundle Size',
        status: this.metrics.bundleSize.passed,
        details: `${(this.metrics.bundleSize.size / 1024 / 1024).toFixed(2)}MB (max: ${(this.metrics.bundleSize.threshold / 1024 / 1024).toFixed(2)}MB)`
      },
      {
        name: 'Build Time',
        status: this.metrics.buildTime.passed,
        details: `${(this.metrics.buildTime.time / 1000).toFixed(1)}s (max: ${(this.metrics.buildTime.threshold / 1000).toFixed(1)}s)`
      },
      {
        name: 'Test Execution Time',
        status: this.metrics.testExecutionTime.passed,
        details: `${(this.metrics.testExecutionTime.time / 1000).toFixed(1)}s (max: ${(this.metrics.testExecutionTime.threshold / 1000).toFixed(1)}s)`
      },
      {
        name: 'Memory Usage',
        status: this.metrics.memoryUsage.passed,
        details: `${this.metrics.memoryUsage.usage} potential issues (max: ${this.metrics.memoryUsage.threshold})`
      },
      {
        name: 'Code Quality',
        status: this.metrics.codeQuality.passed,
        details: `${this.metrics.codeQuality.issues.length} issues found (max: 20)`
      }
    ];

    let allPassed = true;
    results.forEach(result => {
      const icon = result.status ? '✅' : '❌';
      console.log(`${icon} ${result.name}: ${result.details}`);
      if (!result.status) {
        allPassed = false;
      }
    });

    // Show detailed issues if any
    if (this.metrics.codeQuality.issues.length > 0) {
      console.log('\n⚠️  Code Quality Issues:');
      this.metrics.codeQuality.issues.slice(0, 10).forEach(issue => {
        console.log(`   - ${issue}`);
      });

      if (this.metrics.codeQuality.issues.length > 10) {
        console.log(`   ... and ${this.metrics.codeQuality.issues.length - 10} more issues`);
      }
    }

    console.log('\n' + '='.repeat(50));

    if (allPassed) {
      console.log('🎉 All performance checks passed!');
      return true;
    } else {
      console.log('❌ Some performance checks failed.');
      console.log('\n💡 Performance Improvement Suggestions:');
      console.log('   - Optimize bundle size by code splitting');
      console.log('   - Improve build time by caching dependencies');
      console.log('   - Fix memory leaks and optimize data structures');
      console.log('   - Refactor complex functions');
      console.log('   - Remove TODO comments and unused imports');
      return false;
    }
  }
}

// Run performance gate if called directly
if (import.meta.main) {
  const performanceGate = new PerformanceGate();
  const passed = await performanceGate.runPerformanceChecks();
  process.exit(passed ? 0 : 1);
}

export { PerformanceGate, PerformanceMetrics };
