import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedPlansAndCoupons() {
  try {
    console.log('🌱 Seeding plans and coupons...');

    // Create payment provider first
    const razorpayProvider = await prisma.paymentProvider.upsert({
      where: { name: 'razorpay' },
      update: {},
      create: {
        name: 'razorpay',
        displayName: 'Razorpay',
        isActive: true,
        supportedRegions: ['IN'],
        supportedCurrencies: ['INR'],
        configuration: {},
        webhookEndpoint: '/api/enterprise/payments/webhook/razorpay'
      }
    });

    // Create sample plans
    const freePlan = await prisma.plan.upsert({
      where: { name: 'free' },
      update: {},
      create: {
        name: 'free',
        displayName: 'Free Plan',
        description: 'Perfect for getting started',
        price: 0,
        currency: 'INR',
        interval: 'MONTH',
        intervalCount: 1,
        apiLimit: 1000,
        features: ['1,000 API calls/month', 'Basic analytics', 'Email support'],
        isActive: true,
        metadata: {}
      }
    });

    const proPlan = await prisma.plan.upsert({
      where: { name: 'pro' },
      update: {},
      create: {
        name: 'pro',
        displayName: 'Pro Plan',
        description: 'For growing businesses',
        price: 999,
        currency: 'INR',
        interval: 'MONTH',
        intervalCount: 1,
        apiLimit: 10000,
        features: ['10,000 API calls/month', 'Advanced analytics', 'Priority support', 'Custom webhooks'],
        isActive: true,
        metadata: {}
      }
    });

    const enterprisePlan = await prisma.plan.upsert({
      where: { name: 'enterprise' },
      update: {},
      create: {
        name: 'enterprise',
        displayName: 'Enterprise Plan',
        description: 'For large-scale operations',
        price: 4999,
        currency: 'INR',
        interval: 'MONTH',
        intervalCount: 1,
        apiLimit: 100000,
        features: ['100,000 API calls/month', 'Real-time analytics', 'Dedicated support', 'Custom integrations', 'SLA guarantee'],
        isActive: true,
        metadata: {}
      }
    });

    // Create plan provider mappings
    await prisma.planProviderMapping.upsert({
      where: {
        planId_providerId: {
          planId: proPlan.id,
          providerId: razorpayProvider.id
        }
      },
      update: {},
      create: {
        planId: proPlan.id,
        providerId: razorpayProvider.id,
        providerPlanId: 'plan_' + proPlan.id,
        isActive: true,
        configuration: {}
      }
    });

    await prisma.planProviderMapping.upsert({
      where: {
        planId_providerId: {
          planId: enterprisePlan.id,
          providerId: razorpayProvider.id
        }
      },
      update: {},
      create: {
        planId: enterprisePlan.id,
        providerId: razorpayProvider.id,
        providerPlanId: 'plan_' + enterprisePlan.id,
        isActive: true,
        configuration: {}
      }
    });

    // Create sample coupons
    await prisma.coupon.upsert({
      where: { code: 'WELCOME20' },
      update: {},
      create: {
        code: 'WELCOME20',
        discountType: 'PERCENTAGE',
        discountValue: 20,
        expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days
        usageLimit: 100,
        usedCount: 0,
        isActive: true,
        applicablePlans: [proPlan.id, enterprisePlan.id],
        metadata: {
          description: 'Welcome discount for new customers'
        }
      }
    });

    await prisma.coupon.upsert({
      where: { code: 'EARLY50' },
      update: {},
      create: {
        code: 'EARLY50',
        discountType: 'FIXED',
        discountValue: 50000, // ₹500 in paise
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        usageLimit: 50,
        usedCount: 0,
        isActive: true,
        applicablePlans: [enterprisePlan.id],
        metadata: {
          description: 'Early bird discount for enterprise customers'
        }
      }
    });

    console.log('✅ Plans and coupons seeded successfully!');
    console.log(`📋 Created plans: ${freePlan.name}, ${proPlan.name}, ${enterprisePlan.name}`);
    console.log(`🎟️ Created coupons: WELCOME20, EARLY50`);

  } catch (error) {
    console.error('❌ Error seeding plans and coupons:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the seed function
seedPlansAndCoupons()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
