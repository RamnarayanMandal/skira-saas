import { describe, it, expect, jest } from '@jest/globals';
import { DatabaseApiUsageTracker } from '../../src/services/api-usage-tracker.service';
import { authService } from '../../src/services/auth.service';
import { PrismaClient } from '@prisma/client';

// Mock Prisma Client
const mockPrisma = {
  user: {
    create: jest.fn(),
    findUnique: jest.fn(),
    findMany: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
  subscription: {
    create: jest.fn(),
    findUnique: jest.fn(),
    findMany: jest.fn(),
    update: jest.fn(),
  },
  apiUsage: {
    upsert: jest.fn(),
    findUnique: jest.fn(),
    findMany: jest.fn(),
    deleteMany: jest.fn(),
    aggregate: jest.fn(),
  },
  plan: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
  }
} as unknown as PrismaClient;

describe('🧪 Enterprise Unit Tests', () => {

  // =====================================
  // API USAGE TRACKER SERVICE TESTS
  // =====================================
  describe('📊 DatabaseApiUsageTracker Service', () => {
    let apiUsageTracker: DatabaseApiUsageTracker;

    beforeEach(() => {
      jest.clearAllMocks();
      apiUsageTracker = new DatabaseApiUsageTracker(mockPrisma);
    });

    describe('incrementUsage', () => {
      it('should increment usage for existing record', async () => {
        const mockUsageRecord = {
          id: 'usage-1',
          userId: 'user-1',
          usageMonth: '2025-08',
          count: 5,
          lastUsedAt: new Date(),
          createdAt: new Date(),
          updatedAt: new Date()
        };

        (mockPrisma.apiUsage.upsert as jest.Mock).mockResolvedValue({
          ...mockUsageRecord,
          count: 6
        });

        const result = await apiUsageTracker.incrementUsage('user-1');

        expect(mockPrisma.apiUsage.upsert).toHaveBeenCalledWith({
          where: { userId_usageMonth: { userId: 'user-1', usageMonth: '2025-08' } },
          update: {
            count: { increment: 1 },
            lastUsedAt: expect.any(Date)
          },
          create: {
            userId: 'user-1',
            usageMonth: '2025-08',
            count: 1,
            lastUsedAt: expect.any(Date)
          }
        });

        expect(result).toBe(6);
      });

      it('should create new usage record for first time user', async () => {
        const mockNewRecord = {
          id: 'usage-2',
          userId: 'user-2',
          usageMonth: '2025-08',
          count: 1,
          lastUsedAt: new Date(),
          createdAt: new Date(),
          updatedAt: new Date()
        };

        (mockPrisma.apiUsage.upsert as jest.Mock).mockResolvedValue(mockNewRecord);

        const result = await apiUsageTracker.incrementUsage('user-2');

        expect(result).toBe(1);
      });

      it('should handle database errors gracefully', async () => {
        (mockPrisma.apiUsage.upsert as jest.Mock).mockRejectedValue(new Error('Database error'));

        await expect(apiUsageTracker.incrementUsage('user-1')).rejects.toThrow('Database error');
      });
    });

    describe('getCurrentUsage', () => {
      it('should return current usage for existing user', async () => {
        const mockUsageRecord = {
          count: 15,
          lastUsedAt: new Date()
        };

        (mockPrisma.apiUsage.findUnique as jest.Mock).mockResolvedValue(mockUsageRecord);

        const result = await apiUsageTracker.getCurrentUsage('user-1');

        expect(result).toEqual({
          count: 15,
          lastUsedAt: mockUsageRecord.lastUsedAt
        });
      });

      it('should return zero usage for new user', async () => {
        (mockPrisma.apiUsage.findUnique as jest.Mock).mockResolvedValue(null);

        const result = await apiUsageTracker.getCurrentUsage('user-new');

        expect(result).toEqual({
          count: 0,
          lastUsedAt: null
        });
      });
    });

    describe('getBulkUsage', () => {
      it('should return usage for multiple users', async () => {
        const mockUsageRecords = [
          { userId: 'user-1', count: 10 },
          { userId: 'user-2', count: 5 }
        ];

        (mockPrisma.apiUsage.findMany as jest.Mock).mockResolvedValue(mockUsageRecords);

        const result = await apiUsageTracker.getBulkUsage(['user-1', 'user-2', 'user-3']);

        expect(result).toEqual({
          'user-1': 10,
          'user-2': 5,
          'user-3': 0
        });
      });
    });
  });

  // =====================================
  // AUTHENTICATION SERVICE TESTS
  // =====================================
  describe('🔐 Authentication Service', () => {
    beforeEach(() => {
      jest.clearAllMocks();
    });

    describe('Password Validation', () => {
      it('should validate strong passwords', () => {
        const strongPasswords = [
          'SecurePass123!',
          'MyP@ssw0rd2024',
          'Complex!P@ssw0rd1'
        ];

        strongPasswords.forEach(password => {
          expect(() => authService.validatePassword(password)).not.toThrow();
        });
      });

      it('should reject weak passwords', () => {
        const weakPasswords = [
          'password',
          '123456',
          'abc',
          'nouppercasenumber1!',
          'NOLOWERCASENUMBER1!',
          'NoSpecialChars123'
        ];

        weakPasswords.forEach(password => {
          expect(() => authService.validatePassword(password)).toThrow();
        });
      });
    });

    describe('Email Validation', () => {
      it('should validate correct email formats', () => {
        const validEmails = [
          'user@example.com',
          'test.email+tag@domain.co.uk',
          'valid_email@subdomain.example.org'
        ];

        validEmails.forEach(email => {
          expect(authService.isValidEmail(email)).toBe(true);
        });
      });

      it('should reject invalid email formats', () => {
        const invalidEmails = [
          'invalid-email',
          '@domain.com',
          'user@',
          'user.domain.com',
          'user..double.dot@domain.com'
        ];

        invalidEmails.forEach(email => {
          expect(authService.isValidEmail(email)).toBe(false);
        });
      });
    });

    describe('JWT Token Generation', () => {
      it('should generate valid JWT tokens', () => {
        const user = {
          id: 'user-123',
          email: 'test@example.com',
          role: 'USER'
        };

        const token = authService.generateToken(user);

        expect(typeof token).toBe('string');
        expect(token.split('.')).toHaveLength(3); // JWT has 3 parts
      });

      it('should generate different tokens for different users', () => {
        const user1 = { id: 'user-1', email: 'user1@example.com', role: 'USER' };
        const user2 = { id: 'user-2', email: 'user2@example.com', role: 'USER' };

        const token1 = authService.generateToken(user1);
        const token2 = authService.generateToken(user2);

        expect(token1).not.toBe(token2);
      });
    });

    describe('Token Verification', () => {
      it('should verify valid tokens', () => {
        const user = {
          id: 'user-123',
          email: 'test@example.com',
          role: 'USER'
        };

        const token = authService.generateToken(user);
        const decoded = authService.verifyToken(token);

        expect(decoded.id).toBe(user.id);
        expect(decoded.email).toBe(user.email);
      });

      it('should reject invalid tokens', () => {
        const invalidTokens = [
          'invalid.token.here',
          '',
          'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.invalid.signature'
        ];

        invalidTokens.forEach(token => {
          expect(() => authService.verifyToken(token)).toThrow();
        });
      });
    });
  });

  // =====================================
  // UTILITY FUNCTIONS TESTS
  // =====================================
  describe('🛠️ Utility Functions', () => {
    describe('Input Sanitization', () => {
      it('should sanitize potentially dangerous input', () => {
        const dangerousInputs = [
          '<script>alert("xss")</script>',
          'javascript:alert(1)',
          '"><script>alert("xss")</script>',
          "'; DROP TABLE users; --"
        ];

        dangerousInputs.forEach(input => {
          const sanitized = authService.sanitizeInput(input);
          expect(sanitized).not.toContain('<script>');
          expect(sanitized).not.toContain('javascript:');
          expect(sanitized).not.toContain('DROP TABLE');
        });
      });
    });

    describe('Rate Limiting Calculations', () => {
      it('should calculate correct time windows', () => {
        const now = new Date('2025-08-14T10:00:00Z');
        const oneHourAgo = new Date('2025-08-14T09:00:00Z');
        const fiveMinutesAgo = new Date('2025-08-14T09:55:00Z');

        expect(authService.isWithinTimeWindow(fiveMinutesAgo, now, 10)).toBe(true);
        expect(authService.isWithinTimeWindow(oneHourAgo, now, 30)).toBe(false);
      });
    });

    describe('Data Validation Helpers', () => {
      it('should validate phone numbers correctly', () => {
        const validPhones = [
          '+1234567890',
          '+91-9876543210',
          '+44 20 7946 0958'
        ];

        const invalidPhones = [
          '123',
          'not-a-phone',
          '+1234567890123456789' // too long
        ];

        validPhones.forEach(phone => {
          expect(authService.isValidPhoneNumber(phone)).toBe(true);
        });

        invalidPhones.forEach(phone => {
          expect(authService.isValidPhoneNumber(phone)).toBe(false);
        });
      });
    });
  });

  // =====================================
  // ERROR HANDLING TESTS
  // =====================================
  describe('❌ Error Handling', () => {
    describe('Custom Error Classes', () => {
      it('should create proper validation errors', () => {
        const error = new authService.ValidationError('Invalid input', {
          field: 'email',
          value: 'invalid-email'
        });

        expect(error.name).toBe('ValidationError');
        expect(error.message).toBe('Invalid input');
        expect(error.details.field).toBe('email');
      });

      it('should create proper authentication errors', () => {
        const error = new authService.AuthenticationError('Invalid credentials');

        expect(error.name).toBe('AuthenticationError');
        expect(error.message).toBe('Invalid credentials');
        expect(error.statusCode).toBe(401);
      });
    });

    describe('Error Recovery', () => {
      it('should handle database connection failures gracefully', async () => {
        (mockPrisma.user.findUnique as jest.Mock).mockRejectedValue(
          new Error('Connection refused')
        );

        await expect(authService.findUserByEmail('test@example.com'))
          .rejects.toThrow('Connection refused');
      });
    });
  });

  // =====================================
  // PERFORMANCE TESTS
  // =====================================
  describe('⚡ Performance Tests', () => {
    describe('Password Hashing Performance', () => {
      it('should hash passwords within acceptable time', async () => {
        const password = 'TestPassword123!';
        const startTime = performance.now();

        await authService.hashPassword(password);

        const endTime = performance.now();
        const duration = endTime - startTime;

        // Hashing should complete within 1 second
        expect(duration).toBeLessThan(1000);
      });
    });

    describe('Token Generation Performance', () => {
      it('should generate tokens quickly', () => {
        const user = {
          id: 'user-123',
          email: 'test@example.com',
          role: 'USER'
        };

        const startTime = performance.now();

        for (let i = 0; i < 100; i++) {
          authService.generateToken(user);
        }

        const endTime = performance.now();
        const duration = endTime - startTime;

        // 100 token generations should complete within 100ms
        expect(duration).toBeLessThan(100);
      });
    });
  });
});
