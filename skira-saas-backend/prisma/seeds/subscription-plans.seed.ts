import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedPlans() {
  console.log('🌱 Seeding subscription plans...');

  // Create Free Trial Plan
  const freePlan = await prisma.plan.upsert({
    where: { name: 'Free Trial' },
    update: {},
    create: {
      name: 'Free Trial',
      price: 0, // Free
      currency: 'INR',
      apiLimit: 100, // 100 API calls per month
      description: 'Free trial plan with limited API calls',
      features: [
        '100 API calls per month',
        'Basic text-to-action features',
        'Community support',
        'Standard response time'
      ],
      isActive: true,
    },
  });

  // Create Pro Plan
  // Note: You need to create this plan in your Razorpay dashboard first
  // and replace 'plan_XXXXXXXXXXXXXXXX' with your actual Razorpay plan ID
  const proPlan = await prisma.plan.upsert({
    where: { name: 'Pro' },
    update: {},
    create: {
      name: 'Pro',
      price: 10000, // ₹100.00 in paise
      currency: 'INR',
      apiLimit: 5000, // 5000 API calls per month
      razorpayPlanId: 'plan_XXXXXXXXXXXXXXXX', // Replace with actual Razorpay plan ID
      description: 'Professional plan with enhanced features and higher limits',
      features: [
        '5000 API calls per month',
        'Advanced text-to-action features',
        'Priority support',
        'Faster response time',
        'API analytics dashboard',
        'Custom integrations'
      ],
      isActive: true,
    },
  });

  console.log('✅ Plans seeded successfully');
  console.log('📄 Free Plan:', freePlan);
  console.log('📄 Pro Plan:', proPlan);

  return { freePlan, proPlan };
}

async function main() {
  try {
    await seedPlans();
    console.log('🎉 Seeding completed successfully!');
  } catch (error) {
    console.error('❌ Error seeding data:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}

export { seedPlans };
