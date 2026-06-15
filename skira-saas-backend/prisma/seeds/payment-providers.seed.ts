import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedPaymentProviders() {
  console.log('🌱 Seeding Payment Providers...');

  // Create or update Razorpay provider
  const razorpayProvider = await prisma.paymentProvider.upsert({
    where: { name: 'razorpay' },
    update: {
      displayName: 'Razorpay',
      isActive: true,
      supportedRegions: ['IN'],
      supportedCurrencies: ['INR'],
      configuration: {
        features: ['subscriptions', 'oneTimePayments', 'refunds', 'webhooks', 'customers', 'plans'],
        apiBaseUrl: 'https://api.razorpay.com/v1',
        supportedMethods: ['card', 'netbanking', 'upi', 'wallet'],
        minimumAmount: 100, // 1 INR
        maximumAmount: 1500000000 // 15 crore INR
      },
      webhookEndpoint: '/api/enterprise/payments/webhook/razorpay'
    },
    create: {
      name: 'razorpay',
      displayName: 'Razorpay',
      isActive: true,
      supportedRegions: ['IN'],
      supportedCurrencies: ['INR'],
      configuration: {
        features: ['subscriptions', 'oneTimePayments', 'refunds', 'webhooks', 'customers', 'plans'],
        apiBaseUrl: 'https://api.razorpay.com/v1',
        supportedMethods: ['card', 'netbanking', 'upi', 'wallet'],
        minimumAmount: 100, // 1 INR
        maximumAmount: 1500000000 // 15 crore INR
      },
      webhookEndpoint: '/api/enterprise/payments/webhook/razorpay'
    }
  });

  console.log(`✅ Created/Updated Razorpay provider: ${razorpayProvider.id}`);

  // Create or update Stripe provider (placeholder)
  const stripeProvider = await prisma.paymentProvider.upsert({
    where: { name: 'stripe' },
    update: {
      displayName: 'Stripe',
      isActive: false, // Not implemented yet
      supportedRegions: ['US', 'CA', 'GB', 'AU', 'IN'],
      supportedCurrencies: ['USD', 'CAD', 'GBP', 'AUD', 'INR', 'EUR'],
      configuration: {
        features: ['subscriptions', 'oneTimePayments', 'refunds', 'webhooks', 'customers', 'plans'],
        apiBaseUrl: 'https://api.stripe.com/v1',
        supportedMethods: ['card', 'bank_transfer', 'digital_wallet'],
        minimumAmount: 50, // 50 cents
        maximumAmount: 99999999 // $999,999.99
      },
      webhookEndpoint: '/api/enterprise/payments/webhook/stripe'
    },
    create: {
      name: 'stripe',
      displayName: 'Stripe',
      isActive: false, // Not implemented yet
      supportedRegions: ['US', 'CA', 'GB', 'AU', 'IN'],
      supportedCurrencies: ['USD', 'CAD', 'GBP', 'AUD', 'INR', 'EUR'],
      configuration: {
        features: ['subscriptions', 'oneTimePayments', 'refunds', 'webhooks', 'customers', 'plans'],
        apiBaseUrl: 'https://api.stripe.com/v1',
        supportedMethods: ['card', 'bank_transfer', 'digital_wallet'],
        minimumAmount: 50, // 50 cents
        maximumAmount: 99999999 // $999,999.99
      },
      webhookEndpoint: '/api/enterprise/payments/webhook/stripe'
    }
  });

  console.log(`✅ Created/Updated Stripe provider: ${stripeProvider.id}`);

  // Create or update PayPal provider (placeholder)
  const paypalProvider = await prisma.paymentProvider.upsert({
    where: { name: 'paypal' },
    update: {
      displayName: 'PayPal',
      isActive: false, // Not implemented yet
      supportedRegions: ['US', 'CA', 'GB', 'AU', 'IN'],
      supportedCurrencies: ['USD', 'CAD', 'GBP', 'AUD', 'INR', 'EUR'],
      configuration: {
        features: ['subscriptions', 'oneTimePayments', 'webhooks', 'plans'],
        apiBaseUrl: 'https://api-m.paypal.com/v1',
        supportedMethods: ['paypal_account', 'card'],
        minimumAmount: 100, // $1.00
        maximumAmount: 1000000 // $10,000
      },
      webhookEndpoint: '/api/enterprise/payments/webhook/paypal'
    },
    create: {
      name: 'paypal',
      displayName: 'PayPal',
      isActive: false, // Not implemented yet
      supportedRegions: ['US', 'CA', 'GB', 'AU', 'IN'],
      supportedCurrencies: ['USD', 'CAD', 'GBP', 'AUD', 'INR', 'EUR'],
      configuration: {
        features: ['subscriptions', 'oneTimePayments', 'webhooks', 'plans'],
        apiBaseUrl: 'https://api-m.paypal.com/v1',
        supportedMethods: ['paypal_account', 'card'],
        minimumAmount: 100, // $1.00
        maximumAmount: 1000000 // $10,000
      },
      webhookEndpoint: '/api/enterprise/payments/webhook/paypal'
    }
  });

  console.log(`✅ Created/Updated PayPal provider: ${paypalProvider.id}`);

  console.log('\n🎉 Payment Providers seeding completed!');
  console.log('📋 Available Providers:');
  console.log(`   - Razorpay (Active): ${razorpayProvider.displayName}`);
  console.log(`   - Stripe (Inactive): ${stripeProvider.displayName}`);
  console.log(`   - PayPal (Inactive): ${paypalProvider.displayName}`);

  return {
    razorpay: razorpayProvider,
    stripe: stripeProvider,
    paypal: paypalProvider
  };
}

export { seedPaymentProviders };

// Run if called directly
if (require.main === module) {
  seedPaymentProviders()
    .then(() => {
      console.log('\n✅ Payment providers seed completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n❌ Payment providers seed failed:', error);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
