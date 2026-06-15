export default {
  // Test Environment
  preset: 'ts-jest/presets/default-esm',
  testEnvironment: 'node',
  extensionsToTreatAsEsm: ['.ts'],

  // TypeScript Configuration
  transform: {
    '^.+\\.ts$': [
      'ts-jest',
      {
        useESM: true,
        tsconfig: {
          module: 'ESNext',
          target: 'ES2022',
          outDir: 'dist',
          rootDir: '.',
          baseUrl: '.',
          paths: {
            '@/*': ['src/*'],
          },
        },
      },
    ],
  },

  // Module Resolution - using correct property name
  moduleFileExtensions: ['ts', 'js', 'json'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },

  // Test Files
  testMatch: ['<rootDir>/tests/**/*.test.ts', '<rootDir>/tests/**/*.spec.ts'],

  // Enable coverage collection
  collectCoverage: true,

  // Coverage Configuration with thresholds
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'html', 'json-summary', 'cobertura'],
  coverageThreshold: {
    global: {
      statements: 80,
      branches: 75,
      functions: 90,
      lines: 80
    },
    './src/**/*.ts': {
      statements: 85,
      branches: 80,
      functions: 95,
      lines: 85
    }
  },

  // Setup Files
  setupFilesAfterEnv: ['<rootDir>/tests/setup/jest.setup.ts'],

  // Test Timeout (Enterprise: longer for integration tests)
  testTimeout: 30000,

  // Verbose Output
  verbose: true,

  // Clear Mocks
  clearMocks: true,
  restoreMocks: true,
  resetMocks: true,

  // Error Handling
  errorOnDeprecated: false,

  // Performance
  maxWorkers: '50%',

  // Simplified reporters
  reporters: ['default'],

  // Environment Variables for Testing
  setupFiles: ['<rootDir>/tests/setup/env.setup.ts'],
};
