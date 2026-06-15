#!/usr/bin/env node
/**
 * Security Audit Script
 * Comprehensive security checks for the codebase
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🔒 Starting comprehensive security audit...\n');

// 1. Dependency Audit
console.log('📦 Checking dependencies for vulnerabilities...');
try {
  execSync('bun audit --audit-level moderate', { stdio: 'inherit' });
  console.log('✅ Dependency audit passed\n');
} catch (error) {
  console.log('⚠️ Dependency vulnerabilities found\n');
}

// 2. Security Linting
console.log('🔍 Running security linting...');
try {
  execSync('eslint . --config .eslintrc.security.js --format table', { stdio: 'inherit' });
  console.log('✅ Security linting passed\n');
} catch (error) {
  console.log('⚠️ Security linting issues found\n');
}

// 3. Secret Detection
console.log('🔐 Scanning for secrets and sensitive data...');
const secretPatterns = [
  /(api[_-]?key|secret|token|password)\s*[:=]\s*["']?[a-zA-Z0-9]{20,}/gi,
  /sk_[a-zA-Z0-9]{24,}/g, // Stripe keys
  /pk_[a-zA-Z0-9]{24,}/g, // Public keys
  /AKIA[0-9A-Z]{16}/g, // AWS Access Keys
  /-----BEGIN (RSA )?PRIVATE KEY-----/g, // Private keys
  /eyJ[A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.[A-Za-z0-9-_.+/=]*/g, // JWT tokens
];

function scanDirectory(dir, results = []) {
  const files = fs.readdirSync(dir);

  for (const file of files) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory() && !['node_modules', '.git', 'dist', 'build'].includes(file)) {
      scanDirectory(filePath, results);
    } else if (stat.isFile() && /\.(js|ts|jsx|tsx|json|env)$/.test(file)) {
      try {
        const content = fs.readFileSync(filePath, 'utf8');

        secretPatterns.forEach((pattern, index) => {
          const matches = content.match(pattern);
          if (matches) {
            results.push({
              file: filePath,
              pattern: `Pattern ${index + 1}`,
              matches: matches.length,
            });
          }
        });
      } catch (error) {
        // Skip files that can't be read
      }
    }
  }

  return results;
}

const secretResults = scanDirectory('./src');
if (secretResults.length > 0) {
  console.log('⚠️ Potential secrets detected:');
  secretResults.forEach(result => {
    console.log(`   ${result.file}: ${result.matches} matches for ${result.pattern}`);
  });
  console.log('');
} else {
  console.log('✅ No secrets detected\n');
}

// 4. File Permission Check
console.log('🔧 Checking file permissions...');
function checkPermissions(dir) {
  const files = fs.readdirSync(dir);
  let issues = [];

  for (const file of files) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat.isFile()) {
      const mode = stat.mode & parseInt('777', 8);
      if (mode & parseInt('002', 8)) {
        // World writable
        issues.push(`${filePath}: World writable`);
      }
    } else if (stat.isDirectory() && !['node_modules', '.git'].includes(file)) {
      issues = issues.concat(checkPermissions(filePath));
    }
  }

  return issues;
}

const permissionIssues = checkPermissions('./');
if (permissionIssues.length > 0) {
  console.log('⚠️ File permission issues:');
  permissionIssues.forEach(issue => console.log(`   ${issue}`));
  console.log('');
} else {
  console.log('✅ File permissions OK\n');
}

// 5. Generate Security Report
const report = {
  timestamp: new Date().toISOString(),
  dependencies: 'See bun audit output above',
  secrets: secretResults,
  permissions: permissionIssues,
  summary: {
    secretsFound: secretResults.length,
    permissionIssues: permissionIssues.length,
    status: secretResults.length === 0 && permissionIssues.length === 0 ? 'PASS' : 'REVIEW_NEEDED',
  },
};

fs.writeFileSync('security-report.json', JSON.stringify(report, null, 2));
console.log('📊 Security report generated: security-report.json');

console.log('\n🔒 Security audit completed!');
process.exit(report.summary.status === 'PASS' ? 0 : 1);
