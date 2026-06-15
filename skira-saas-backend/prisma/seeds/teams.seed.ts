import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function seedTeams() {
  console.log('🌱 Seeding teams...');

  const teams = [
    {
      name: 'Development Team',
    },
    {
      name: 'QA Team',
    },
    {
      name: 'DevOps Team',
    },
    {
      name: 'Product Team',
    },
  ];

  const createdTeams: any[] = [];

  for (const teamData of teams) {
    try {
      // Check if team already exists
      const existingTeam = await prisma.team.findFirst({
        where: { name: teamData.name }
      });

      if (existingTeam) {
        createdTeams.push(existingTeam);
        console.log(`✅ Found existing team: ${existingTeam.name}`);
      } else {
        const team = await prisma.team.create({
          data: teamData,
        });
        
        createdTeams.push(team);
        console.log(`✅ Created team: ${team.name}`);
      }
    } catch (error) {
      console.error(`❌ Failed to create team ${teamData.name}:`, error);
    }
  }

  console.log(`✅ Teams seeding completed. Created ${createdTeams.length} teams.`);
  return createdTeams;
}

export async function seedTeamMemberships() {
  console.log('🌱 Seeding team memberships...');

  // Get some users and teams for membership
  const users = await prisma.user.findMany({ take: 4 });
  const teams = await prisma.team.findMany();

  if (users.length === 0 || teams.length === 0) {
    console.log('⚠️ No users or teams found. Skipping team memberships.');
    return [];
  }

  const memberships = [
    {
      userId: users[0]?.id,
      teamId: teams[0]?.id,
      role: 'ADMIN' as const,
    },
    {
      userId: users[1]?.id,
      teamId: teams[0]?.id,
      role: 'MEMBER' as const,
    },
    {
      userId: users[2]?.id,
      teamId: teams[1]?.id,
      role: 'ADMIN' as const,
    },
    {
      userId: users[3]?.id,
      teamId: teams[2]?.id,
      role: 'MEMBER' as const,
    },
  ];

  const createdMemberships: any[] = [];

  for (const membershipData of memberships) {
    if (!membershipData.userId || !membershipData.teamId) continue;

    try {
      const membership = await prisma.teamMembership.upsert({
        where: { 
          userId_teamId: {
            userId: membershipData.userId,
            teamId: membershipData.teamId,
          }
        },
        update: {},
        create: membershipData,
      });
      
      createdMemberships.push(membership);
      console.log(`✅ Created/found membership: User ${membership.userId} in Team ${membership.teamId}`);
    } catch (error) {
      console.error(`❌ Failed to create membership:`, error);
    }
  }

  console.log(`✅ Team memberships seeding completed. Created ${createdMemberships.length} memberships.`);
  return createdMemberships;
}

// For standalone execution
if (require.main === module) {
  (async () => {
    await seedTeams();
    await seedTeamMemberships();
  })()
    .catch((e) => {
      console.error('❌ Teams seeding failed:', e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
