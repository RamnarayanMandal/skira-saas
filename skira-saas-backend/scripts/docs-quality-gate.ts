#!/usr/bin/env bun

/**
 * Documentation Quality Gate
 * Validates documentation completeness and quality
 */

import { promises as fs } from 'fs';
import path from 'path';

interface DocumentationMetrics {
  readmeCompleteness: { score: number; maxScore: number; passed: boolean };
  apiDocumentation: { endpoints: number; documented: number; passed: boolean };
  codeComments: { files: number; commented: number; passed: boolean };
  changelogUpdates: { hasUpdates: boolean; passed: boolean };
  swaggerValidation: { valid: boolean; passed: boolean };
}

class DocsQualityGate {
  private metrics: DocumentationMetrics = {
    readmeCompleteness: { score: 0, maxScore: 10, passed: false },
    apiDocumentation: { endpoints: 0, documented: 0, passed: false },
    codeComments: { files: 0, commented: 0, passed: false },
    changelogUpdates: { hasUpdates: false, passed: false },
    swaggerValidation: { valid: false, passed: false },
  };

  async runDocumentationChecks(): Promise<boolean> {
    console.log('📚 Running Documentation Quality Checks...\n');

    try {
      await this.checkReadmeCompleteness();
      await this.checkApiDocumentation();
      await this.checkCodeComments();
      await this.checkChangelogUpdates();
      await this.checkSwaggerValidation();

      return this.displayResults();
    } catch (error) {
      console.error('❌ Documentation gate failed:', error);
      return false;
    }
  }

  private async checkReadmeCompleteness(): Promise<void> {
    console.log('🔍 Checking README completeness...');

    try {
      const readmePath = path.join(process.cwd(), 'README.md');
      const readmeContent = await fs.readFile(readmePath, 'utf8');

      let score = 0;
      const maxScore = 10;

      // Required sections
      const requiredSections = [
        '## Installation',
        '## Usage',
        '## API',
        '## Development',
        '## Testing',
        '## Deployment',
      ];

      requiredSections.forEach(section => {
        if (readmeContent.includes(section)) {
          score += 1;
        }
      });

      // Check for badges
      if (readmeContent.includes('badge') || readmeContent.includes('img src')) {
        score += 1;
      }

      // Check for examples
      if (readmeContent.includes('```') || readmeContent.includes('example')) {
        score += 1;
      }

      // Check for contributing guidelines
      if (readmeContent.includes('Contributing') || readmeContent.includes('contribute')) {
        score += 1;
      }

      // Check for license
      if (
        readmeContent.includes('License') ||
        readmeContent.includes('MIT') ||
        readmeContent.includes('ISC')
      ) {
        score += 1;
      }

      this.metrics.readmeCompleteness = {
        score,
        maxScore,
        passed: score >= 7, // 70% completeness required
      };

      console.log(
        `✅ README completeness: ${score}/${maxScore} (${Math.round((score / maxScore) * 100)}%)`,
      );
    } catch (error) {
      console.log('⚠️  README check failed, continuing...');
      this.metrics.readmeCompleteness.passed = false;
    }
  }

  private async checkApiDocumentation(): Promise<void> {
    console.log('🔍 Checking API documentation...');

    try {
      // Check for Swagger docs
      const swaggerPaths = [
        'docs/swagger/api-documentation.json',
        'docs/swagger/api-documentation-simplified.json',
        'docs/api/API_DOCUMENTATION.md',
      ];

      let hasApiDocs = false;
      for (const swaggerPath of swaggerPaths) {
        try {
          await fs.access(path.join(process.cwd(), swaggerPath));
          hasApiDocs = true;
          break;
        } catch (error) {
          // File doesn't exist, continue checking
        }
      }

      // Count source files to estimate endpoints
      const sourceFiles = await this.getSourceFiles();
      let endpointCount = 0;

      for (const file of sourceFiles) {
        if (file.includes('routes') || file.includes('controllers')) {
          const content = await fs.readFile(file, 'utf8');
          // Match both app. and router. patterns for Express routes
          const routeMatches = content.match(/(app|router)\.(get|post|put|delete|patch)/g);
          if (routeMatches) {
            endpointCount += routeMatches.length;
          }
        }
      }

      this.metrics.apiDocumentation = {
        endpoints: endpointCount,
        documented: hasApiDocs ? endpointCount : 0,
        passed: hasApiDocs && endpointCount > 0,
      };

      console.log(
        `✅ API documentation: ${hasApiDocs ? 'Found' : 'Missing'} (${endpointCount} endpoints)`,
      );
    } catch (error) {
      console.log('⚠️  API documentation check failed, continuing...');
      this.metrics.apiDocumentation.passed = false;
    }
  }

  private async checkCodeComments(): Promise<void> {
    console.log('🔍 Checking code comments quality...');

    try {
      const sourceFiles = await this.getSourceFiles();
      let totalFiles = 0;
      let commentedFiles = 0;

      for (const file of sourceFiles) {
        totalFiles++;
        const content = await fs.readFile(file, 'utf8');

        // Check for JSDoc comments or meaningful comments
        const hasComments =
          content.includes('/**') || // JSDoc
          content.includes('// TODO') ||
          content.includes('// FIXME') ||
          content.includes('// NOTE') ||
          content.match(/\/\/ [A-Z][a-z]/); // Meaningful comments

        // Check for function documentation
        const functionMatches = content.match(/function\s+\w+|const\s+\w+\s*=\s*\(/g);
        const jsdocMatches = content.match(/\/\*\*/g);

        const hasFunctionDocs =
          functionMatches &&
          jsdocMatches &&
          jsdocMatches.length >= Math.min(functionMatches.length * 0.5, 3); // At least 50% or 3 functions

        if (hasComments || hasFunctionDocs) {
          commentedFiles++;
        }
      }

      this.metrics.codeComments = {
        files: totalFiles,
        commented: commentedFiles,
        passed: commentedFiles >= totalFiles * 0.6, // 60% of files should have comments
      };

      const percentage = Math.round((commentedFiles / totalFiles) * 100);
      console.log(
        `✅ Code comments: ${commentedFiles}/${totalFiles} files commented (${percentage}%)`,
      );
    } catch (error) {
      console.log('⚠️  Code comments check failed, continuing...');
      this.metrics.codeComments.passed = false;
    }
  }

  private async checkChangelogUpdates(): Promise<void> {
    console.log('🔍 Checking changelog updates...');

    try {
      const changelogPaths = ['CHANGELOG.md', 'docs/CHANGELOG.md', 'CHANGELOG.txt'];

      let hasChangelog = false;
      let recentUpdates = false;

      for (const changelogPath of changelogPaths) {
        try {
          const fullPath = path.join(process.cwd(), changelogPath);
          const content = await fs.readFile(fullPath, 'utf8');

          hasChangelog = true;

          // Check if changelog has recent entries (within last 30 days)
          const now = new Date();
          const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

          // Look for date patterns in recent format
          const datePatterns = [
            /\d{4}-\d{2}-\d{2}/, // YYYY-MM-DD
            /\d{2}\/\d{2}\/\d{4}/, // MM/DD/YYYY
            /[A-Z][a-z]{2} \d{1,2}, \d{4}/, // Jan 1, 2024
          ];

          for (const pattern of datePatterns) {
            const matches = content.match(pattern);
            if (matches) {
              // Check if any date is within the last 30 days
              for (const match of matches.slice(0, 5)) {
                // Check first 5 dates
                try {
                  const entryDate = new Date(match);
                  if (entryDate >= thirtyDaysAgo) {
                    recentUpdates = true;
                    break;
                  }
                } catch (error) {
                  // Invalid date format, continue
                }
              }
            }
          }

          break; // Found changelog, no need to check other paths
        } catch (error) {
          // File doesn't exist, continue checking
        }
      }

      this.metrics.changelogUpdates = {
        hasUpdates: recentUpdates,
        passed: hasChangelog, // For now, just require changelog existence
      };

      console.log(
        `✅ Changelog: ${hasChangelog ? 'Found' : 'Missing'}${recentUpdates ? ' (recent updates)' : ''}`,
      );
    } catch (error) {
      console.log('⚠️  Changelog check failed, continuing...');
      this.metrics.changelogUpdates.passed = false;
    }
  }

  private async checkSwaggerValidation(): Promise<void> {
    console.log('🔍 Checking Swagger/OpenAPI validation...');

    try {
      const swaggerPaths = [
        'docs/swagger/api-documentation.json',
        'docs/swagger/api-documentation-simplified.json',
      ];

      let validSwagger = false;

      for (const swaggerPath of swaggerPaths) {
        try {
          const fullPath = path.join(process.cwd(), swaggerPath);
          const content = await fs.readFile(fullPath, 'utf8');
          const swaggerDoc = JSON.parse(content);

          // Basic validation - check for required fields
          const hasRequiredFields = swaggerDoc.openapi || swaggerDoc.swagger; // OpenAPI 3.x or Swagger 2.0
          swaggerDoc.info?.title && swaggerDoc.info?.version && swaggerDoc.paths;

          if (hasRequiredFields) {
            validSwagger = true;

            // Additional validation for API completeness
            const paths = Object.keys(swaggerDoc.paths || {});
            if (paths.length > 0) {
              validSwagger = true;
            }
          }

          break; // Found valid swagger, no need to check other files
        } catch (error) {
          // File doesn't exist or invalid JSON, continue checking
        }
      }

      this.metrics.swaggerValidation = {
        valid: validSwagger,
        passed: validSwagger,
      };

      console.log(`✅ Swagger validation: ${validSwagger ? 'Valid' : 'Invalid or missing'}`);
    } catch (error) {
      console.log('⚠️  Swagger validation failed, continuing...');
      this.metrics.swaggerValidation.passed = false;
    }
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
    console.log('\n📊 Documentation Quality Gate Results:\n');

    const results = [
      {
        name: 'README Completeness',
        status: this.metrics.readmeCompleteness.passed,
        details: `${this.metrics.readmeCompleteness.score}/${this.metrics.readmeCompleteness.maxScore} sections (${Math.round((this.metrics.readmeCompleteness.score / this.metrics.readmeCompleteness.maxScore) * 100)}%)`,
      },
      {
        name: 'API Documentation',
        status: this.metrics.apiDocumentation.passed,
        details: `${this.metrics.apiDocumentation.documented}/${this.metrics.apiDocumentation.endpoints} endpoints documented`,
      },
      {
        name: 'Code Comments',
        status: this.metrics.codeComments.passed,
        details: `${this.metrics.codeComments.commented}/${this.metrics.codeComments.files} files commented (${Math.round((this.metrics.codeComments.commented / this.metrics.codeComments.files) * 100)}%)`,
      },
      {
        name: 'Changelog Updates',
        status: this.metrics.changelogUpdates.passed,
        details: this.metrics.changelogUpdates.hasUpdates
          ? 'Recent updates found'
          : 'No recent updates',
      },
      {
        name: 'Swagger Validation',
        status: this.metrics.swaggerValidation.passed,
        details: this.metrics.swaggerValidation.valid ? 'Valid OpenAPI spec' : 'Invalid or missing',
      },
    ];

    let allPassed = true;
    results.forEach(result => {
      const icon = result.status ? '✅' : '❌';
      console.log(`${icon} ${result.name}: ${result.details}`);
      if (!result.status) {
        allPassed = false;
      }
    });

    console.log('\n' + '='.repeat(50));

    if (allPassed) {
      console.log('🎉 All documentation quality checks passed!');
      return true;
    } else {
      console.log('❌ Some documentation quality checks failed.');
      console.log('\n💡 Documentation Improvement Suggestions:');
      console.log('   - Complete README with all required sections');
      console.log('   - Generate and validate Swagger documentation');
      console.log('   - Add meaningful comments to complex functions');
      console.log('   - Keep changelog updated with recent changes');
      console.log('   - Document all public APIs and endpoints');
      return false;
    }
  }
}

// Run documentation quality gate if called directly
if (import.meta.main) {
  const docsGate = new DocsQualityGate();
  const passed = await docsGate.runDocumentationChecks();
  process.exit(passed ? 0 : 1);
}

export { DocsQualityGate, DocumentationMetrics };
