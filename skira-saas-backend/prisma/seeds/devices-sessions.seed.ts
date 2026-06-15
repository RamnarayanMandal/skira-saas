import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function seedUserDevices() {
  console.log('🌱 Seeding user devices...');

  try {
    // Get some users to create devices for
    const users = await prisma.user.findMany({ take: 3 });

    if (users.length === 0) {
      console.log('⚠️ No users found. Skipping user devices.');
      return [];
    }

    const deviceData = [
      // User 1 devices
      {
        userId: users[0]?.id,
        deviceFingerprint: 'fp_chrome_windows_001',
        deviceName: 'Chrome on Windows',
        deviceType: 'DESKTOP' as const,
        browser: 'Chrome',
        os: 'Windows',
        ipAddress: '192.168.1.100',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        isTrusted: true,
        isActive: true,
        lastSeen: new Date(),
      },
      {
        userId: users[0]?.id,
        deviceFingerprint: 'fp_safari_ios_001',
        deviceName: 'Safari on iPhone',
        deviceType: 'MOBILE' as const,
        browser: 'Safari',
        os: 'iOS',
        ipAddress: '192.168.1.101',
        userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.1.1 Mobile/15E148 Safari/604.1',
        isTrusted: true,
        isActive: true,
        lastSeen: new Date(),
      },
      // User 2 devices
      {
        userId: users[1]?.id,
        deviceFingerprint: 'fp_firefox_linux_001',
        deviceName: 'Firefox on Linux',
        deviceType: 'DESKTOP' as const,
        browser: 'Firefox',
        os: 'Linux',
        ipAddress: '192.168.1.102',
        userAgent: 'Mozilla/5.0 (X11; Linux x86_64; rv:89.0) Gecko/20100101 Firefox/89.0',
        isTrusted: false,
        isActive: true,
        lastSeen: new Date(),
      },
      {
        userId: users[1]?.id,
        deviceFingerprint: 'fp_chrome_android_001',
        deviceName: 'Chrome on Android',
        deviceType: 'MOBILE' as const,
        browser: 'Chrome',
        os: 'Android',
        ipAddress: '192.168.1.103',
        userAgent: 'Mozilla/5.0 (Linux; Android 11; SM-G991B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.120 Mobile Safari/537.36',
        isTrusted: true,
        isActive: true,
        lastSeen: new Date(),
      },
      // User 3 devices
      {
        userId: users[2]?.id,
        deviceFingerprint: 'fp_edge_windows_001',
        deviceName: 'Edge on Windows',
        deviceType: 'DESKTOP' as const,
        browser: 'Edge',
        os: 'Windows',
        ipAddress: '192.168.1.104',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36 Edg/91.0.864.59',
        isTrusted: false,
        isActive: true,
        lastSeen: new Date(),
      },
    ];

    const createdDevices: any[] = [];

    // Check if UserDevice model exists
    if (!(prisma as any).userDevice) {
      console.log('⚠️ UserDevice model not available. Please run "bunx prisma generate" first.');
      return [];
    }

    for (const device of deviceData) {
      if (!device.userId) continue;

      try {
        const existingDevice = await (prisma as any).userDevice.findFirst({
          where: {
            userId: device.userId,
            deviceFingerprint: device.deviceFingerprint,
          }
        });

        if (existingDevice) {
          createdDevices.push(existingDevice);
          console.log(`✅ Found existing device: ${existingDevice.deviceName}`);
        } else {
          const newDevice = await (prisma as any).userDevice.create({
            data: device,
          });
          
          createdDevices.push(newDevice);
          console.log(`✅ Created device: ${newDevice.deviceName}`);
        }
      } catch (error) {
        console.error(`❌ Failed to create device ${device.deviceName}:`, error);
      }
    }

    console.log(`✅ User devices seeding completed. Created ${createdDevices.length} devices.`);
    return createdDevices;
    
  } catch (error) {
    console.error('❌ Error in seedUserDevices:', error);
    return [];
  }
}

export async function seedUserSessions() {
  console.log('🌱 Seeding user sessions...');

  try {
    // Check if UserSession and UserDevice models exist
    if (!(prisma as any).userSession || !(prisma as any).userDevice) {
      console.log('⚠️ UserSession or UserDevice model not available. Please run "bunx prisma generate" first.');
      return [];
    }

    // Get some devices to create sessions for
    const devices = await (prisma as any).userDevice.findMany({ take: 5 });

    if (devices.length === 0) {
      console.log('⚠️ No devices found. Skipping user sessions.');
      return [];
    }

    const sessionsData = devices.map((device: any, index: number) => ({
      userId: device.userId,
      deviceId: device.id,
      ipAddress: device.ipAddress,
      userAgent: device.userAgent,
      expiresAt: new Date(Date.now() + (index % 2 === 0 ? 24 : 168) * 60 * 60 * 1000), // 24h or 7 days
      isActive: index < 3, // First 3 sessions are active
    }));

    const createdSessions: any[] = [];

    for (const sessionData of sessionsData) {
      try {
        const session = await (prisma as any).userSession.create({
          data: sessionData,
        });
        
        createdSessions.push(session);
        console.log(`✅ Created session for device: ${session.deviceId}`);
      } catch (error) {
        console.error(`❌ Failed to create session:`, error);
      }
    }

    console.log(`✅ User sessions seeding completed. Created ${createdSessions.length} sessions.`);
    return createdSessions;
    
  } catch (error) {
    console.error('❌ Error in seedUserSessions:', error);
    return [];
  }
}

// For standalone execution
if (require.main === module) {
  (async () => {
    await seedUserDevices();
    await seedUserSessions();
  })()
    .catch((e) => {
      console.error('❌ Devices and sessions seeding failed:', e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
