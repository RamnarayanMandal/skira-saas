// ESLint v9 Configuration File
import eslint from '@eslint/js';
import typescript from '@typescript-eslint/eslint-plugin';
import typescriptParser from '@typescript-eslint/parser';
import security from 'eslint-plugin-security';

export default [
  eslint.configs.recommended,
  {
    files: ['**/*.{js,ts,mjs}'],
    languageOptions: {
      parser: typescriptParser,
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
      },
      globals: {
        console: 'readonly',
        process: 'readonly',
        Buffer: 'readonly',
        __dirname: 'readonly',
        __filename: 'readonly',
        module: 'readonly',
        require: 'readonly',
        exports: 'readonly',
        global: 'readonly',
        // Browser globals used in some services
        window: 'readonly',
        document: 'readonly',
        fetch: 'readonly',
        URL: 'readonly',
        // Node timing globals
        setTimeout: 'readonly',
        clearTimeout: 'readonly',
        setImmediate: 'readonly',
      },
    },
    plugins: {
      '@typescript-eslint': typescript,
      security,
    },
    rules: {
      // Basic ESLint Rules
      'no-console': ['warn', { allow: ['warn', 'error', 'info'] }],
      'no-debugger': 'error',
      'no-alert': 'error',
      'prefer-const': 'warn',
      'no-var': 'error',
      'eqeqeq': ['error', 'always'],
      'curly': ['error', 'all'],
      'quotes': ['error', 'single', { avoidEscape: true }],
      'semi': ['error', 'always'],
      'comma-dangle': ['error', 'always-multiline'],
      'no-trailing-spaces': 'warn',
      'eol-last': 'warn',
      'indent': ['warn', 2, { SwitchCase: 1 }],
      'max-len': ['warn', { code: 140, ignoreUrls: true, ignoreStrings: true }],
      'no-unused-vars': 'off',

      // TypeScript specific rules
      '@typescript-eslint/no-unused-vars': ['warn', { 
        argsIgnorePattern: '^_',
        varsIgnorePattern: '^_',
        caughtErrors: 'none',
        ignoreRestSiblings: true 
      }],
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/explicit-function-return-type': 'off', // Too strict for now
      '@typescript-eslint/no-non-null-assertion': 'warn',

      // Security Rules (relaxed to reduce noise; keep in CI if needed)
      'security/detect-object-injection': 'off',
      'security/detect-non-literal-regexp': 'warn',
      'security/detect-eval-with-expression': 'error',
      'security/detect-new-buffer': 'warn',
      'security/detect-unsafe-regex': 'off',
    },
  },
  {
    // Looser rules for tests, scripts, and demo utilities
    files: [
      'tests/**/*.{ts,js}',
      'examples/**/*.{ts,js}',
      'scripts/**/*.{ts,js}',
      'src/**/*.test.{ts,js}',
      'src/**/test-*.{ts,js}',
      'src/**/tests/**/*.{ts,js}',
    ],
    rules: {
      'no-console': 'off',
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-non-null-assertion': 'off',
      'max-len': ['warn', { code: 160, ignoreUrls: true, ignoreStrings: true }],
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
    },
  },
  {
    files: ['**/*.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
    },
  },
  {
    ignores: [
      'dist/**',
      'node_modules/**',
      '.bun/**',
      'prisma/migrations/**',
      'deployment/**',
      '*.config.js',
      'eslint.config.js',
      'coverage/**',
    ],
  },
];
