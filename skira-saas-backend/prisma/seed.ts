import { PrismaClient } from '@prisma/client';
import { seedUsers } from './seeds/users.seed';
import { seedTeams, seedTeamMemberships } from './seeds/teams.seed';
import { seedNotificationTemplates } from './seeds/notification-templates.seed';
import { seedUserDevices, seedUserSessions } from './seeds/devices-sessions.seed';
import { seedUserDevicesSimple } from './seeds/devices-simple.seed';
import { seedPlans } from './seeds/plans.seed';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');
  console.log('================================');

  try {
    // Seed in order of dependencies
    console.log('\n1️⃣ Seeding Users...');
    await seedUsers();

    console.log('\n2️⃣ Seeding Teams...');
    await seedTeams();

    console.log('\n3️⃣ Seeding Team Memberships...');
    await seedTeamMemberships();

    console.log('\n4️⃣ Seeding Subscription Plans...');
    await seedPlans();

    console.log('\n5️⃣ Seeding Notification Templates...');
    await seedNotificationTemplates();

    console.log('\n6️⃣ Seeding User Devices...');
    try {
      await seedUserDevices();
    } catch (error) {
      console.log('⚠️ Device seeding failed, using simplified version...', error);
      await seedUserDevicesSimple();
    }

    console.log('\n7️⃣ Seeding User Sessions...');
    try {
      await seedUserSessions();
    } catch (error) {
      console.log('⚠️ Session seeding skipped (requires device seeding to complete first)', error);
    }

    console.log('\n================================');
    console.log('✅ Database seeding completed successfully!');
    
    console.log(`
🔧 To complete device and session seeding:
   1. Close VS Code completely
   2. Run: bunx prisma generate
   3. Run: bun run seed:devices
   
   This will create the complete device and session data.
    `);
    
  } catch (error) {
    console.error('\n❌ Database seeding failed:', error);
    throw error;
  }
}

main()
  .catch((e) => {
    console.error('❌ Seeding process failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    console.log('👋 Disconnected from database');
  });