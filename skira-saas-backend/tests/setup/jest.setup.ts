import { beforeAll, afterAll } from '@jest/globals';
import { PrismaClient } from '@prisma/client';

let prisma: PrismaClient;

beforeAll(async () => {
  // Initialize test database connection
  prisma = new PrismaClient({
    datasources: {
      db: {
        url: process.env['TEST_DATABASE_URL'] || 'file:./test.db'
      }
    }
  });

  // Connect to database
  await prisma.$connect();
  
  // Clean up any existing test data
  await cleanDatabase();
});

afterAll(async () => {
  // Clean up test data
  await cleanDatabase();
  
  // Disconnect from database
  await prisma.$disconnect();
});

async function cleanDatabase() {
  // Clean up in reverse order of dependencies
  await prisma.apiUsage.deleteMany({});
  await prisma.subscription.deleteMany({});
  await prisma.notificationTemplate.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.plan.deleteMany({});
}

// Export for use in tests
export { prisma };
