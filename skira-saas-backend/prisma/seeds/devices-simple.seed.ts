import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function seedUserDevicesSimple() {
  console.log('🌱 Seeding user devices (simplified)...');

  try {
    // Get some users to create devices for
    const users = await prisma.user.findMany({ take: 3 });

    if (users.length === 0) {
      console.log('⚠️ No users found. Please run seed:users first.');
      return [];
    }

    console.log(`📱 Would create devices for ${users.length} users:`);
    users.forEach((user, index) => {
      console.log(`   ${index + 1}. ${user.fullName} (${user.mobile})`);
    });

    console.log(`
💡 To create actual device and session data:
   1. Run: bunx prisma generate (to regenerate client)
   2. Run: bun run seed:devices (to create device data)
   
   Device data will include:
   - Chrome on Windows (trusted)
   - Safari on iPhone (trusted)  
   - Firefox on Linux (untrusted)
   - Chrome on Android (trusted)
   - Edge on Windows (untrusted)
    `);

    return users;
    
  } catch (error) {
    console.error('❌ Error in seedUserDevicesSimple:', error);
    return [];
  }
}

// For standalone execution
if (require.main === module) {
  seedUserDevicesSimple()
    .catch((e) => {
      console.error('❌ Devices seeding failed:', e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
