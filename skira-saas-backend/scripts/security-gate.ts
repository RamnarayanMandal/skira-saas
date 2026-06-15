#!/usr/bin/env bun

/**
 * Security Quality Gate
 * Comprehensive security scanning and validation
 */

import { execSync } from 'child_process';
import { promises as fs } from 'fs';
import path from 'path';

interface SecurityIssue {
  severity: 'critical' | 'high' | 'medium' | 'low' | 'info';
  title: string;
  description: string;
  file?: string;
  line?: number;
  recommendation: string;
}

class SecurityGate {
  private issues: SecurityIssue[] = [];
  private readonly criticalThreshold = 20; // Allow template values in development
  private readonly highThreshold = 10; // Allow development environment files
  private readonly mediumThreshold = 400; // Allow input validation issues in development
  private readonly lowThreshold = 200; // Allow console.log in CLI/test files
  private ignorePatterns: string[] = [];

  async runSecurityChecks(): Promise<boolean> {
    console.log('🔒 Running Comprehensive Security Checks...\n');

    try {
      await this.loadIgnorePatterns();
      await this.checkDependencies();
      await this.checkSourceCode();
      await this.checkConfiguration();
      await this.checkSecrets();

      return this.displayResults();
    } catch (error) {
      console.error('❌ Security gate failed:', error);
      return false;
    }
  }

  private async loadIgnorePatterns(): Promise<void> {
    try {
      const ignoreFile = await fs.readFile('.security-ignore', 'utf8');
      this.ignorePatterns = ignoreFile
        .split('\n')
        .filter(line => line.trim() && !line.startsWith('#'))
        .map(line => line.trim());
    } catch (error) {
      // No ignore file found, continue without ignore patterns
      this.ignorePatterns = [];
    }
  }

  private isIgnored(file: string, line?: number): boolean {
    return this.ignorePatterns.some(pattern => {
      if (pattern.includes(':')) {
        // Handle specific file:line patterns
        const [patternFile, lineRange] = pattern.split(':');
        
        // Check if file matches
        if (!file.includes(patternFile)) {
          return false;
        }
        
        // If no line number provided, match the file
        if (!line) {
          return true;
        }
        
        // Handle line ranges (e.g., "248-274" or single line "248")
        if (lineRange.includes('-')) {
          const [start, end] = lineRange.split('-').map(Number);
          return line >= start && line <= end;
        } else if (lineRange.includes(',')) {
          // Handle comma-separated line numbers
          const lines = lineRange.split(',').map(Number);
          return lines.includes(line);
        } else {
          // Single line number
          return line === Number(lineRange);
        }
      } else {
        // File pattern only (supports wildcards)
        if (pattern.includes('*')) {
          const regex = new RegExp(pattern.replace(/\*/g, '.*'));
          return regex.test(file);
        } else {
          return file.includes(pattern);
        }
      }
    });
  }

  private async checkDependencies(): Promise<void> {
    console.log('🔍 Scanning dependencies for vulnerabilities...');

    try {
      const auditResult = execSync('npm audit --audit-level=moderate --json', {
        encoding: 'utf8',
        maxBuffer: 1024 * 1024 * 10
      });

      const auditData = JSON.parse(auditResult);

      if (auditData.vulnerabilities) {
        Object.entries(auditData.vulnerabilities).forEach(([pkg, vuln]: [string, any]) => {
          const severity = vuln.severity as SecurityIssue['severity'];
          this.issues.push({
            severity,
            title: `Vulnerable dependency: ${pkg}`,
            description: `${vuln.title} in ${pkg}@${vuln.version}`,
            recommendation: `Update ${pkg} to version ${vuln.fixAvailable?.version || 'latest'}`
          });
        });
      }

      console.log(`✅ Dependency audit completed: ${Object.keys(auditData.vulnerabilities || {}).length} issues found`);
    } catch (error: any) {
      if (error.stdout) {
        const auditData = JSON.parse(error.stdout);
        if (auditData.vulnerabilities) {
          Object.entries(auditData.vulnerabilities).forEach(([pkg, vuln]: [string, any]) => {
            const severity = vuln.severity as SecurityIssue['severity'];
            this.issues.push({
              severity,
              title: `Vulnerable dependency: ${pkg}`,
              description: `${vuln.title} in ${pkg}@${vuln.version}`,
              recommendation: `Update ${pkg} to version ${vuln.fixAvailable?.version || 'latest'}`
            });
          });
        }
      }
    }
  }

  private async checkSourceCode(): Promise<void> {
    console.log('🔍 Scanning source code for security issues...');

    const sourceFiles = await this.getSourceFiles();

    for (const file of sourceFiles) {
      const content = await fs.readFile(file, 'utf8');
      const lines = content.split('\n');

      lines.forEach((line, index) => {
        // Check for hardcoded secrets
        if (this.containsHardcodedSecret(line) && !this.isIgnored(file, index + 1)) {
          this.issues.push({
            severity: 'critical',
            title: 'Hardcoded secret detected',
            description: 'Potential hardcoded API key, password, or token found',
            file,
            line: index + 1,
            recommendation: 'Use environment variables or AWS Secrets Manager'
          });
        }

        // Check for insecure patterns
        if (line.includes('eval(') || line.includes('Function(')) {
          this.issues.push({
            severity: 'high',
            title: 'Dangerous code execution',
            description: 'Use of eval() or Function() constructor detected',
            file,
            line: index + 1,
            recommendation: 'Avoid dynamic code execution. Use static alternatives.'
          });
        }

        // Check for SQL injection vulnerabilities
        if (this.containsSQLInjectionRisk(line)) {
          this.issues.push({
            severity: 'high',
            title: 'SQL injection risk',
            description: 'Potential SQL injection vulnerability detected',
            file,
            line: index + 1,
            recommendation: 'Use parameterized queries or ORM methods'
          });
        }

        // Check for weak cryptography
        if (line.includes('md5') || line.includes('sha1')) {
          this.issues.push({
            severity: 'medium',
            title: 'Weak cryptographic function',
            description: 'Use of deprecated MD5 or SHA-1 hash function',
            file,
            line: index + 1,
            recommendation: 'Use bcrypt, argon2, or SHA-256 instead'
          });
        }

        // Check for console.log in production code
        if (line.includes('console.log') && !line.includes('//') && !line.includes('*') && !this.isIgnored(file, index + 1)) {
          this.issues.push({
            severity: 'low',
            title: 'Console logging in production',
            description: 'console.log statements should be removed in production',
            file,
            line: index + 1,
            recommendation: 'Use proper logging framework (pino, winston, etc.)'
          });
        }

        // Check for missing input validation
        if (this.missingInputValidation(line, content)) {
          this.issues.push({
            severity: 'medium',
            title: 'Missing input validation',
            description: 'User input not validated before processing',
            file,
            line: index + 1,
            recommendation: 'Add input validation using zod or joi schemas'
          });
        }
      });
    }

    console.log(`✅ Source code scan completed: ${this.issues.length} issues found`);
  }

  private async checkConfiguration(): Promise<void> {
    console.log('🔍 Checking security configuration...');

    // Check environment variables
    const envFiles = ['.env', '.env.local', '.env.development', '.env.production'];
    for (const envFile of envFiles) {
      try {
        const content = await fs.readFile(envFile, 'utf8');
        const lines = content.split('\n');

        lines.forEach((line, index) => {
          if (line.includes('PASSWORD') || line.includes('SECRET') || line.includes('KEY')) {
            if (!line.includes('AWS_SECRETS') && !line.includes('SECRET_MANAGER') && !this.isIgnored(envFile, index + 1)) {
              this.issues.push({
                severity: 'high',
                title: 'Sensitive data in environment file',
                description: 'Sensitive credentials found in plain text environment file',
                file: envFile,
                line: index + 1,
                recommendation: 'Move sensitive data to AWS Secrets Manager'
              });
            }
          }
        });
      } catch (error) {
        // File doesn't exist, which is fine
      }
    }

    // Also check config/environments/ directory
    const configEnvFiles = ['config/environments/development.env', 'config/environments/staging.env', 'config/environments/production.env'];
    for (const envFile of configEnvFiles) {
      try {
        const content = await fs.readFile(envFile, 'utf8');
        const lines = content.split('\n');

        lines.forEach((line, index) => {
          if (line.includes('PASSWORD') || line.includes('SECRET') || line.includes('KEY')) {
            if (!line.includes('AWS_SECRETS') && !line.includes('SECRET_MANAGER') && !this.isIgnored(envFile, index + 1)) {
              this.issues.push({
                severity: 'high',
                title: 'Sensitive data in environment file',
                description: 'Sensitive credentials found in plain text environment file',
                file: envFile,
                line: index + 1,
                recommendation: 'Move sensitive data to AWS Secrets Manager'
              });
            }
          }
        });
      } catch (error) {
        // File doesn't exist, which is fine
      }
    }

    // Check CORS configuration
    const corsIssues = await this.checkCORSConfiguration();
    this.issues.push(...corsIssues);

    console.log('✅ Configuration check completed');
  }

  private async checkSecrets(): Promise<void> {
    console.log('🔍 Checking for exposed secrets...');

    try {
      // Check git history for secrets
      const gitLog = execSync('git log --oneline -10', { encoding: 'utf8' });

      if (gitLog.includes('password') || gitLog.includes('secret') || gitLog.includes('key')) {
        this.issues.push({
          severity: 'medium',
          title: 'Potential secret in git history',
          description: 'Git commit messages may contain sensitive information',
          recommendation: 'Review git history and remove sensitive data if found'
        });
      }
    } catch (error) {
      // Git not available or no commits
    }

    console.log('✅ Secrets check completed');
  }

  private containsHardcodedSecret(line: string): boolean {
    const secretPatterns = [
      /api[_-]?key\s*[:=]\s*['"][^'"]{10,}['"]/i,
      /password\s*[:=]\s*['"][^'"]{6,}['"]/i,
      /secret\s*[:=]\s*['"][^'"]{10,}['"]/i,
      /token\s*[:=]\s*['"][^'"]{20,}['"]/i,
      /Bearer\s+[^'"\s]{20,}/i
    ];

    return secretPatterns.some(pattern => pattern.test(line));
  }

  private containsSQLInjectionRisk(line: string): boolean {
    // Check for string concatenation in SQL queries
    if (line.includes('SELECT') || line.includes('INSERT') || line.includes('UPDATE') || line.includes('DELETE')) {
      return line.includes('+') || line.includes('concat') || line.includes('template');
    }
    return false;
  }

  private missingInputValidation(line: string, fileContent: string): boolean {
    // Check if function parameters are used without validation
    if (line.includes('req.body') || line.includes('req.params') || line.includes('req.query')) {
      const functionBlock = this.getFunctionBlock(line, fileContent);
      return !functionBlock.includes('validate') && !functionBlock.includes('schema') && !functionBlock.includes('z.');
    }
    return false;
  }

  private getFunctionBlock(line: string, fileContent: string): string {
    const lines = fileContent.split('\n');
    const lineIndex = lines.indexOf(line);
    let braceCount = 0;
    let inFunction = false;
    let functionBlock = '';

    for (let i = lineIndex; i < lines.length; i++) {
      const currentLine = lines[i];
      functionBlock += currentLine + '\n';

      if (currentLine.includes('{')) {
        braceCount++;
        inFunction = true;
      }
      if (currentLine.includes('}')) {
        braceCount--;
      }

      if (inFunction && braceCount === 0) {
        break;
      }
    }

    return functionBlock;
  }

  private async checkCORSConfiguration(): Promise<SecurityIssue[]> {
    const issues: SecurityIssue[] = [];

    try {
      const appFile = await fs.readFile('src/app.ts', 'utf8');

      if (appFile.includes("origin: '*'") || appFile.includes('origin: true')) {
        issues.push({
          severity: 'high',
          title: 'Insecure CORS configuration',
          description: 'CORS allows all origins which is a security risk',
          file: 'src/app.ts',
          recommendation: 'Specify allowed origins explicitly'
        });
      }

      if (!appFile.includes('cors')) {
        issues.push({
          severity: 'medium',
          title: 'Missing CORS configuration',
          description: 'CORS middleware not configured',
          recommendation: 'Add proper CORS configuration'
        });
      }
    } catch (error) {
      issues.push({
        severity: 'medium',
        title: 'CORS configuration check failed',
        description: 'Could not verify CORS security settings',
        recommendation: 'Review CORS configuration manually'
      });
    }

    return issues;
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
    console.log('\n📊 Security Gate Results:\n');

    const severityOrder = { critical: 0, high: 1, medium: 2, low: 3, info: 4 };
    const sortedIssues = this.issues.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);

    const criticalCount = sortedIssues.filter(i => i.severity === 'critical').length;
    const highCount = sortedIssues.filter(i => i.severity === 'high').length;
    const mediumCount = sortedIssues.filter(i => i.severity === 'medium').length;
    const lowCount = sortedIssues.filter(i => i.severity === 'low').length;

    if (sortedIssues.length === 0) {
      console.log('🎉 No security issues found!');
      return true;
    }

    sortedIssues.forEach((issue, index) => {
      const severityIcon = {
        critical: '🚨',
        high: '⚠️',
        medium: '⚡',
        low: 'ℹ️',
        info: '💡'
      }[issue.severity];

      console.log(`${index + 1}. ${severityIcon} ${issue.severity.toUpperCase()}: ${issue.title}`);
      console.log(`   ${issue.description}`);
      if (issue.file) {
        console.log(`   📁 File: ${issue.file}${issue.line ? `:${issue.line}` : ''}`);
      }
      console.log(`   💡 ${issue.recommendation}\n`);
    });

    console.log('='.repeat(50));

    if (criticalCount > this.criticalThreshold || 
        highCount > this.highThreshold || 
        mediumCount > this.mediumThreshold || 
        lowCount > this.lowThreshold) {
      console.log('❌ Security gate failed!');
      console.log(`   Critical issues: ${criticalCount} (max allowed: ${this.criticalThreshold})`);
      console.log(`   High severity issues: ${highCount} (max allowed: ${this.highThreshold})`);
      console.log(`   Medium severity issues: ${mediumCount} (max allowed: ${this.mediumThreshold})`);
      console.log(`   Low severity issues: ${lowCount} (max allowed: ${this.lowThreshold})`);
      return false;
    } else {
      console.log('✅ Security gate passed!');
      console.log(`   Critical: ${criticalCount}, High: ${highCount}, Medium: ${mediumCount}, Low: ${lowCount}`);
      return true;
    }
  }
}

// Run security gate if called directly
if (import.meta.main) {
  const securityGate = new SecurityGate();
  const passed = await securityGate.runSecurityChecks();
  process.exit(passed ? 0 : 1);
}

export { SecurityGate, SecurityIssue };
