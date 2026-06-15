import { describe, it, expect, beforeAll, afterAll, beforeEach } from '@jest/globals';
import request from 'supertest';
import { PrismaClient } from '@prisma/client';
import { createApp } from '../src/index';
import { Express } from 'express';

describe('🧪 Enterprise API Integration Tests', () => {
  let app: Express;
  let prisma: PrismaClient;
  let authToken: string;
  let testUserId: string;

  beforeAll(async () => {
    // Initialize test database connection
    prisma = new PrismaClient({
      datasources: {
        db: {
          url: process.env.TEST_DATABASE_URL || 'postgresql://test_user:test_password@localhost:5432/test_skira_db'
        }
      }
    });

    // Initialize app
    app = await createApp();

    // Clean up test data
    await cleanupTestData();

    // Create test user and get auth token
    const testUser = await createTestUser();
    testUserId = testUser.id;
    authToken = await getAuthToken(testUser.email, 'testPassword123!');
  });

  afterAll(async () => {
    await cleanupTestData();
    await prisma.$disconnect();
  });

  beforeEach(async () => {
    // Reset test data before each test
    await resetTestData();
  });

  // =====================================
  // AUTHENTICATION & AUTHORIZATION TESTS
  // =====================================
  describe('🔐 Authentication System', () => {
    describe('POST /api/v1/auth/register', () => {
      it('should register a new user with valid data', async () => {
        const userData = {
          email: 'newuser@test.com',
          password: 'SecurePass123!',
          firstName: 'Test',
          lastName: 'User',
          phoneNumber: '+1234567890'
        };

        const response = await request(app)
          .post('/api/v1/auth/register')
          .send(userData)
          .expect(201);

        expect(response.body).toHaveProperty('success', true);
        expect(response.body).toHaveProperty('data.user');
        expect(response.body.data.user.email).toBe(userData.email);
        expect(response.body.data.user).not.toHaveProperty('password');
      });

      it('should reject registration with invalid email', async () => {
        const userData = {
          email: 'invalid-email',
          password: 'SecurePass123!',
          firstName: 'Test',
          lastName: 'User'
        };

        const response = await request(app)
          .post('/api/v1/auth/register')
          .send(userData)
          .expect(400);

        expect(response.body).toHaveProperty('success', false);
        expect(response.body).toHaveProperty('errors');
      });

      it('should reject registration with weak password', async () => {
        const userData = {
          email: 'test@example.com',
          password: 'weak',
          firstName: 'Test',
          lastName: 'User'
        };

        const response = await request(app)
          .post('/api/v1/auth/register')
          .send(userData)
          .expect(400);

        expect(response.body).toHaveProperty('success', false);
        expect(response.body.errors).toContain('Password too weak');
      });
    });

    describe('POST /api/v1/auth/login', () => {
      it('should login with valid credentials', async () => {
        const credentials = {
          email: 'test@example.com',
          password: 'testPassword123!'
        };

        const response = await request(app)
          .post('/api/v1/auth/login')
          .send(credentials)
          .expect(200);

        expect(response.body).toHaveProperty('success', true);
        expect(response.body).toHaveProperty('data.token');
        expect(response.body).toHaveProperty('data.refreshToken');
      });

      it('should reject login with invalid credentials', async () => {
        const credentials = {
          email: 'test@example.com',
          password: 'wrongPassword'
        };

        const response = await request(app)
          .post('/api/v1/auth/login')
          .send(credentials)
          .expect(401);

        expect(response.body).toHaveProperty('success', false);
        expect(response.body).toHaveProperty('message', 'Invalid credentials');
      });
    });

    describe('POST /api/v1/auth/refresh-token', () => {
      it('should refresh token with valid refresh token', async () => {
        // First login to get refresh token
        const loginResponse = await request(app)
          .post('/api/v1/auth/login')
          .send({
            email: 'test@example.com',
            password: 'testPassword123!'
          });

        const refreshToken = loginResponse.body.data.refreshToken;

        const response = await request(app)
          .post('/api/v1/auth/refresh-token')
          .send({ refreshToken })
          .expect(200);

        expect(response.body).toHaveProperty('success', true);
        expect(response.body).toHaveProperty('data.token');
      });
    });
  });

  // =====================================
  // SUBSCRIPTION SYSTEM TESTS
  // =====================================
  describe('💳 Subscription System', () => {
    describe('GET /api/v1/subscriptions/plans', () => {
      it('should return available subscription plans', async () => {
        const response = await request(app)
          .get('/api/v1/subscriptions/plans')
          .expect(200);

        expect(response.body).toHaveProperty('success', true);
        expect(response.body).toHaveProperty('data');
        expect(Array.isArray(response.body.data)).toBe(true);
      });
    });

    describe('POST /api/v1/subscriptions/create', () => {
      it('should create subscription with valid plan', async () => {
        const subscriptionData = {
          planId: 'basic-plan-id'
        };

        const response = await request(app)
          .post('/api/v1/subscriptions/create')
          .set('Authorization', `Bearer ${authToken}`)
          .send(subscriptionData)
          .expect(201);

        expect(response.body).toHaveProperty('success', true);
        expect(response.body).toHaveProperty('data.subscription');
      });

      it('should reject subscription creation without authentication', async () => {
        const subscriptionData = {
          planId: 'basic-plan-id'
        };

        const response = await request(app)
          .post('/api/v1/subscriptions/create')
          .send(subscriptionData)
          .expect(401);

        expect(response.body).toHaveProperty('success', false);
      });
    });

    describe('GET /api/v1/subscriptions/status', () => {
      it('should return user subscription status', async () => {
        const response = await request(app)
          .get('/api/v1/subscriptions/status')
          .set('Authorization', `Bearer ${authToken}`)
          .expect(200);

        expect(response.body).toHaveProperty('success', true);
        expect(response.body).toHaveProperty('data');
      });
    });

    describe('GET /api/v1/subscriptions/usage', () => {
      it('should return user API usage statistics', async () => {
        const response = await request(app)
          .get('/api/v1/subscriptions/usage')
          .set('Authorization', `Bearer ${authToken}`)
          .expect(200);

        expect(response.body).toHaveProperty('success', true);
        expect(response.body).toHaveProperty('data.currentUsage');
        expect(response.body).toHaveProperty('data.limit');
      });
    });
  });

  // =====================================
  // SECURITY TESTS
  // =====================================
  describe('🛡️ Security & Rate Limiting', () => {
    describe('Rate Limiting', () => {
      it('should apply rate limiting to auth endpoints', async () => {
        const credentials = {
          email: 'wrong@example.com',
          password: 'wrongPassword'
        };

        // Make multiple requests to trigger rate limiting
        const promises = Array.from({ length: 10 }, () =>
          request(app)
            .post('/api/v1/auth/login')
            .send(credentials)
        );

        const responses = await Promise.all(promises);
        const rateLimitedResponses = responses.filter(r => r.status === 429);

        expect(rateLimitedResponses.length).toBeGreaterThan(0);
      });
    });

    describe('Input Validation', () => {
      it('should reject malicious input', async () => {
        const maliciousData = {
          email: '<script>alert("xss")</script>@test.com',
          password: 'testPassword123!'
        };

        const response = await request(app)
          .post('/api/v1/auth/login')
          .send(maliciousData)
          .expect(400);

        expect(response.body).toHaveProperty('success', false);
      });

      it('should sanitize SQL injection attempts', async () => {
        const sqlInjectionData = {
          email: "'; DROP TABLE users; --",
          password: 'testPassword123!'
        };

        const response = await request(app)
          .post('/api/v1/auth/login')
          .send(sqlInjectionData)
          .expect(400);

        expect(response.body).toHaveProperty('success', false);
      });
    });
  });

  // =====================================
  // HEALTH & MONITORING TESTS
  // =====================================
  describe('🏥 Health & Monitoring', () => {
    describe('GET /health', () => {
      it('should return system health status', async () => {
        const response = await request(app)
          .get('/health')
          .expect(200);

        expect(response.body).toHaveProperty('status', 'healthy');
        expect(response.body).toHaveProperty('timestamp');
        expect(response.body).toHaveProperty('services');
        expect(response.body.services).toHaveProperty('database');
      });
    });

    describe('GET /api/v1/auth/health', () => {
      it('should return auth service health', async () => {
        const response = await request(app)
          .get('/api/v1/auth/health')
          .expect(200);

        expect(response.body).toHaveProperty('status', 'healthy');
        expect(response.body).toHaveProperty('services');
      });
    });
  });

  // =====================================
  // ERROR HANDLING TESTS
  // =====================================
  describe('❌ Error Handling', () => {
    it('should handle 404 errors gracefully', async () => {
      const response = await request(app)
        .get('/api/v1/nonexistent-endpoint')
        .expect(404);

      expect(response.body).toHaveProperty('success', false);
      expect(response.body).toHaveProperty('message');
    });

    it('should handle server errors gracefully', async () => {
      // Trigger a server error (implementation depends on your error routes)
      const response = await request(app)
        .post('/api/v1/test/error')
        .expect(500);

      expect(response.body).toHaveProperty('success', false);
      expect(response.body).toHaveProperty('message');
    });
  });

  // =====================================
  // HELPER FUNCTIONS
  // =====================================
  async function createTestUser() {
    return await prisma.user.create({
      data: {
        email: 'test@example.com',
        password: '$2a$12$hashedPasswordExample', // Bcrypt hashed password
        firstName: 'Test',
        lastName: 'User',
        phoneNumber: '+1234567890',
        isVerified: true
      }
    });
  }

  async function getAuthToken(email: string, password: string): Promise<string> {
    const response = await request(app)
      .post('/api/v1/auth/login')
      .send({ email, password });

    return response.body.data.token;
  }

  async function cleanupTestData() {
    await prisma.subscription.deleteMany({
      where: { user: { email: { contains: 'test' } } }
    });
    await prisma.apiUsage.deleteMany({
      where: { user: { email: { contains: 'test' } } }
    });
    await prisma.user.deleteMany({
      where: { email: { contains: 'test' } }
    });
  }

  async function resetTestData() {
    // Reset any test-specific data that might affect other tests
    await prisma.apiUsage.deleteMany({
      where: { userId: testUserId }
    });
  }
});
