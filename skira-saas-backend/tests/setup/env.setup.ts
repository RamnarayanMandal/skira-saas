import { config } from 'dotenv';

// Load test environment variables
config({ path: '.env.test' });

// Set test environment with proper TypeScript syntax
process.env['NODE_ENV'] = 'test';
process.env['LOG_LEVEL'] = 'error'; // Reduce log noise during tests

// Database Configuration for Tests
process.env['DATABASE_URL'] = process.env['TEST_DATABASE_URL'] || 'postgresql://localhost:5432/skira_test';

// Mock external service configurations
process.env['MSG91_API_KEY'] = 'test-msg91-key';
process.env['MSG91_TEMPLATE_ID'] = 'test-template-id';
process.env['SMS_PROVIDER'] = 'mock';

// JWT Configuration
process.env['JWT_SECRET'] = 'test-jwt-secret-key';
process.env['JWT_EXPIRES_IN'] = '1h';
process.env['REFRESH_TOKEN_SECRET'] = 'test-refresh-token-secret';

// Redis Configuration for Tests
process.env['REDIS_URL'] = 'redis://localhost:6379/1';

// Disable external API calls in tests
process.env['DISABLE_EXTERNAL_APIS'] = 'true';

// Security settings for tests
process.env['BCRYPT_ROUNDS'] = '4'; // Faster for tests
process.env['RATE_LIMIT_WINDOW_MS'] = '60000';
process.env['RATE_LIMIT_MAX_REQUESTS'] = '100';

// CORS settings
process.env['ALLOWED_ORIGINS'] = 'http://localhost:3000,http://localhost:5173';
