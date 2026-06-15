import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function seedPlans() {
  console.log('  📊 Creating subscription plans...');

  // Check if plans already exist
  const existingPlans = await prisma.plan.findMany();
  if (existingPlans.length > 0) {
    console.log('  ✅ Plans already exist, skipping...');
    return;
  }

  const plans = [
    {
      id: 'plan_free',
      name: 'Free',
      description: 'Perfect for testing and small projects',
      price: 0,
      currency: 'INR',
      apiLimit: 1000,
      features: [
        '1,000 API calls per month',
        'Basic text-to-action processing',
        'Standard support',
        'Basic analytics',
      ],
      isActive: true,
    },
    {
      id: 'plan_pro',
      name: 'Pro',
      description: 'For growing businesses and production use',
      price: 99900, // ₹999 per month (in paise)
      currency: 'INR',
      apiLimit: 50000,
      features: [
        '50,000 API calls per month',
        'Advanced text-to-action processing',
        'Priority support',
        'Advanced analytics & insights',
        'Custom webhooks',
        'Multiple API keys',
        'Team collaboration',
      ],
      isActive: true,
    },
    {
      id: 'plan_enterprise',
      name: 'Enterprise',
      description: 'For large-scale applications and enterprise needs',
      price: 499900, // ₹4,999 per month (in paise)
      currency: 'INR',
      apiLimit: 500000,
      features: [
        '500,000 API calls per month',
        'Premium text-to-action processing',
        'Dedicated support',
        'Real-time analytics & reporting',
        'Custom integrations',
        'Unlimited API keys',
        'Advanced team management',
        'SLA guarantee',
        'Custom rate limits',
      ],
      isActive: true,
    },
  ];

  try {
    for (const plan of plans) {
      const createdPlan = await prisma.plan.create({
        data: plan,
      });
      console.log(`  ✅ Created plan: ${createdPlan.name} (${createdPlan.id})`);
    }

    console.log('  🎉 Successfully created all subscription plans');
  } catch (error) {
    console.error('  ❌ Error creating plans:', error);
    throw error;
  }
}

// Standalone execution for testing
if (require.main === module) {
  seedPlans()
    .catch((e) => {
      console.error('❌ Plan seeding failed:', e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
      console.log('👋 Disconnected from database');
    });
}
