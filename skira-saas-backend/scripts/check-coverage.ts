#!/usr/bin/env bun

/**
 * Coverage Threshold Checker
 * Ensures test coverage meets minimum requirements
 */

import { promises as fs } from 'fs';
import path from 'path';

interface CoverageThresholds {
  statements: number;
  branches: number;
  functions: number;
  lines: number;
}

interface CoverageData {
  total: {
    statements: { pct: number };
    branches: { pct: number };
    functions: { pct: number };
    lines: { pct: number };
  };
}

class CoverageChecker {
  private readonly coverageFile = 'coverage/coverage-summary.json';
  private readonly defaultThresholds: CoverageThresholds = {
    statements: 80,
    branches: 75,
    functions: 90,
    lines: 80,
  };

  async checkCoverage(thresholds?: Partial<CoverageThresholds>): Promise<boolean> {
    const finalThresholds = { ...this.defaultThresholds, ...thresholds };

    console.log('📊 Checking Test Coverage Thresholds...\n');

    try {
      const coveragePath = path.join(process.cwd(), this.coverageFile);
      const coverageData: CoverageData = JSON.parse(await fs.readFile(coveragePath, 'utf8'));

      const results = [
        this.checkMetric(
          'Statements',
          coverageData.total.statements.pct,
          finalThresholds.statements,
        ),
        this.checkMetric('Branches', coverageData.total.branches.pct, finalThresholds.branches),
        this.checkMetric('Functions', coverageData.total.functions.pct, finalThresholds.functions),
        this.checkMetric('Lines', coverageData.total.lines.pct, finalThresholds.lines),
      ];

      const allPassed = results.every(result => result.passed);

      console.log('\n' + '='.repeat(50));

      if (allPassed) {
        console.log('🎉 All coverage thresholds met!');
        return true;
      } else {
        console.log('❌ Coverage thresholds not met.');
        console.log('\n💡 To improve coverage:');
        console.log('   - Add unit tests for uncovered functions');
        console.log('   - Test error conditions and edge cases');
        console.log('   - Add integration tests for complex flows');
        console.log('   - Review coverage report: coverage/lcov-report/index.html');
        return false;
      }
    } catch (error) {
      console.error('❌ Failed to read coverage data:', error);
      console.log('\n💡 Make sure to run tests with coverage first:');
      console.log('   npm run test:coverage');
      return false;
    }
  }

  private checkMetric(
    name: string,
    actual: number | string,
    threshold: number,
  ): { passed: boolean; actual: number; threshold: number } {
    // Handle case where coverage data is "Unknown" or not a number
    const actualNumber = typeof actual === 'string' ? 0 : actual;
    const passed = actualNumber >= threshold;
    const icon = passed ? '✅' : '❌';
    const status = passed ? 'PASSED' : 'FAILED';

    console.log(
      `${icon} ${name}: ${actualNumber.toFixed(1)}% (required: ${threshold}%) - ${status}`,
    );

    return { passed, actual: actualNumber, threshold };
  }

  async generateCoverageReport(): Promise<void> {
    try {
      const coveragePath = path.join(process.cwd(), this.coverageFile);
      const coverageData: CoverageData = JSON.parse(await fs.readFile(coveragePath, 'utf8'));

      console.log('\n📈 Detailed Coverage Report:');
      console.log(`   Statements: ${coverageData.total.statements.pct.toFixed(1)}%`);
      console.log(`   Branches:   ${coverageData.total.branches.pct.toFixed(1)}%`);
      console.log(`   Functions:  ${coverageData.total.functions.pct.toFixed(1)}%`);
      console.log(`   Lines:      ${coverageData.total.lines.pct.toFixed(1)}%`);

      // Generate recommendations
      const recommendations = this.generateRecommendations(coverageData);
      if (recommendations.length > 0) {
        console.log('\n💡 Coverage Improvement Recommendations:');
        recommendations.forEach(rec => console.log(`   - ${rec}`));
      }
    } catch (error) {
      console.log('⚠️  Could not generate detailed report');
    }
  }

  private generateRecommendations(coverageData: CoverageData): string[] {
    const recommendations: string[] = [];

    if (coverageData.total.statements.pct < 80) {
      recommendations.push('Add more unit tests to cover statement execution paths');
    }

    if (coverageData.total.branches.pct < 75) {
      recommendations.push('Test both true and false conditions in if statements');
    }

    if (coverageData.total.functions.pct < 90) {
      recommendations.push('Ensure all exported functions have corresponding tests');
    }

    if (coverageData.total.lines.pct < 80) {
      recommendations.push('Review and test error handling and edge cases');
    }

    return recommendations;
  }
}

// CLI interface
if (import.meta.main) {
  const args = process.argv.slice(2);
  const thresholds: Partial<CoverageThresholds> = {};

  // Parse command line arguments
  for (let i = 0; i < args.length; i += 2) {
    const key = args[i].replace('--', '');
    const value = parseFloat(args[i + 1]);

    if (['statements', 'branches', 'functions', 'lines'].includes(key) && !isNaN(value)) {
      thresholds[key as keyof CoverageThresholds] = value;
    }
  }

  const checker = new CoverageChecker();
  const passed = await checker.checkCoverage(thresholds);
  await checker.generateCoverageReport();

  process.exit(passed ? 0 : 1);
}

export { CoverageChecker, CoverageThresholds };
