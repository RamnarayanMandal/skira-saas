#!/usr/bin/env node

/**
 * 🚀 Skira Backend Command Helper
 * 
 * Shows all available Bun commands with descriptions
 */

const fs = require('fs');
const path = require('path');

// Colors for console output
const colors = {
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  red: '\x1b[31m',
  magenta: '\x1b[35m',
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m'
};

function log(color, message) {
  console.log(`${color}${message}${colors.reset}`);
}

function showCommands() {
  log(colors.blue + colors.bold, '🚀 Skira Backend - Available Commands\n');

  const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  const scripts = packageJson.scripts;

  // Group commands by category
  const categories = {
    'Quick Start': ['quick:setup', 'quick:dev', 'quick:build', 'quick:deploy', 'quick:reset'],
    'Development': ['dev', 'dev:modular', 'dev:debug', 'dev:verbose'],
    'Building': ['build', 'build:modular', 'build:dev', 'build:clean', 'build:check'],
    'Starting': ['start', 'start:modular', 'start:prod', 'start:staging'],
    'Database': ['db:generate', 'db:migrate', 'db:studio', 'db:push', 'db:migrate:prod', 'db:validate'],
    'Seeding': ['seed', 'seed:all', 'seed:users', 'seed:teams', 'seed:templates', 'seed:fresh'],
    'Testing': ['test:all', 'test:api', 'test:sms', 'test:db'],
    'Documentation': ['docs:generate', 'docs:validate', 'docs:serve', 'docs:all'],
    'Docker': ['docker:build', 'docker:run', 'docker:dev', 'docker:clean'],
    'Utilities': ['clean', 'clean:all', 'reset', 'check', 'format', 'health', 'update']
  };

  // Command descriptions
  const descriptions = {
    'quick:setup': 'Install dependencies + setup database + seed data',
    'quick:dev': 'Validate code + start development server',
    'quick:build': 'Clean + build + validate for production',
    'quick:deploy': 'Build + create Docker image',
    'quick:reset': 'Full project reset + fresh start',
    'dev': 'Start development server with hot reload',
    'dev:modular': 'Start modular version with hot reload',
    'dev:debug': 'Start with debugger enabled',
    'dev:verbose': 'Start with full debug logging',
    'build': 'Production build (minified)',
    'build:dev': 'Development build (not minified)',
    'build:clean': 'Clean dist folder + build',
    'build:check': 'TypeScript type checking only',
    'start': 'Start production server',
    'start:prod': 'Start in production mode',
    'db:generate': 'Generate Prisma client',
    'db:migrate': 'Run database migrations',
    'db:studio': 'Open Prisma Studio GUI',
    'db:validate': 'Validate Prisma schema',
    'seed:all': 'Run all database seeders',
    'seed:fresh': 'Reset database + seed all data',
    'test:all': 'Run all test suites',
    'test:api': 'Test API endpoints',
    'docs:validate': 'Validate Swagger documentation',
    'docs:serve': 'Start server + show docs URL',
    'docker:build': 'Build Docker image',
    'docker:run': 'Run Docker container',
    'check': 'Validate TypeScript + DB + docs',
    'health': 'Check if server is running',
    'clean': 'Clean build artifacts',
    'reset': 'Full project reset'
  };

  Object.entries(categories).forEach(([category, commands]) => {
    log(colors.yellow + colors.bold, `\n📁 ${category}`);
    log(colors.dim, '─'.repeat(50));
    
    commands.forEach(cmd => {
      if (scripts[cmd]) {
        const desc = descriptions[cmd] || 'No description available';
        log(colors.green, `  bun run ${cmd.padEnd(20)}`);
        log(colors.cyan + colors.dim, `    ${desc}`);
      }
    });
  });

  log(colors.blue + colors.bold, '\n💡 Pro Tips:');
  log(colors.dim, '─'.repeat(50));
  log(colors.cyan, '  • Use quick:* commands for common workflows');
  log(colors.cyan, '  • Run "check" before committing code');
  log(colors.cyan, '  • Use "seed:fresh" when schema changes break data');
  log(colors.cyan, '  • Monitor with "health" during development');
  log(colors.cyan, '  • Keep docs updated with "docs:all"');

  log(colors.blue + colors.bold, '\n📚 Documentation:');
  log(colors.dim, '─'.repeat(50));
  log(colors.cyan, '  • Full guide: docs/DEVELOPMENT_COMMANDS.md');
  log(colors.cyan, '  • API docs: http://localhost:3000/api-docs');
  log(colors.cyan, '  • Health check: http://localhost:3000/health');

  log(colors.blue + colors.bold, '\n🚀 Quick Start:');
  log(colors.dim, '─'.repeat(50));
  log(colors.green, '  bun run quick:setup      # First-time setup');
  log(colors.green, '  bun run quick:dev        # Start developing');
  log(colors.green, '  bun run check            # Validate changes');
  log(colors.green, '  bun run quick:build      # Build for production');

  console.log('');
}

// Show help if run directly
if (require.main === module) {
  showCommands();
}

module.exports = { showCommands };
