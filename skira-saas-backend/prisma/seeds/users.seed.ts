import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../../src/lib/auth';

const prisma = new PrismaClient();

export async function seedUsers() {
  console.log('🌱 Seeding users...');

  const password = await hashPassword('password123');

  // Create test users with different auth methods
  const users = [
    {
      email: 'test@example.com',
      password: password,
      fullName: 'Test User',
      authMethod: 'PASSWORD' as const,
      mobile: '9876543210',
    },
    {
      email: 'admin@example.com',
      password: password,
      fullName: 'Admin User',
      authMethod: 'PASSWORD' as const,
      mobile: '9876543211',
    },
    {
      mobile: '9876543212',
      fullName: 'Mobile User',
      authMethod: 'OTP' as const,
    },
    {
      email: 'user@company.com',
      fullName: 'Company User',
      authMethod: 'PASSWORD' as const,
      mobile: '9876543213',
      password: password,
    },
  ];

  const createdUsers: any[] = [];

  for (const userData of users) {
    try {
      const user = await prisma.user.upsert({
        where: { 
          mobile: userData.mobile 
        },
        update: {},
        create: userData,
      });
      
      createdUsers.push(user);
      console.log(`✅ Created/found user: ${user.fullName} (${user.mobile})`);
    } catch (error) {
      console.error(`❌ Failed to create user ${userData.fullName}:`, error);
    }
  }

  console.log(`✅ Users seeding completed. Created ${createdUsers.length} users.`);
  return createdUsers;
}

// For standalone execution
if (require.main === module) {
  seedUsers()
    .catch((e) => {
      console.error('❌ User seeding failed:', e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
