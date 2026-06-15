import { Request, Response } from 'express';
// import { PrismaClient } from '@prisma/client'; // Reserved for future database integration
import { successResponse, errorResponse } from '../../../shared/utils/response';

// const prisma = new PrismaClient(); // Reserved for future database integration

/**
 * India-Specific Payment Controller
 * Enhanced payment features tailored for Indian market
 */

// UPI Handle validation patterns
const upiPatterns = {
  phoneNumber:
    /^[6-9]\d{9}@(paytm|phonepe|gpay|amazonpay|freecharge|mobikwik|jio|airtel|idea|vodafone|bsnl|bhim|ybl|okhdfcbank|okicici|okaxis|oksbi)$/,
  handle: /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+$/,
};

// Indian bank codes for Net Banking
const indianBanks = {
  SBI: 'State Bank of India',
  HDFC: 'HDFC Bank',
  ICICI: 'ICICI Bank',
  AXIS: 'Axis Bank',
  KOTAK: 'Kotak Mahindra Bank',
  PNB: 'Punjab National Bank',
  BOB: 'Bank of Baroda',
  CANARA: 'Canara Bank',
  UNION: 'Union Bank of India',
  IDBI: 'IDBI Bank',
  INDUSIND: 'IndusInd Bank',
  YES: 'Yes Bank',
  BOI: 'Bank of India',
  CENTRAL: 'Central Bank of India',
  INDIAN: 'Indian Bank',
};

// Indian states for tax calculation
const indianStates = {
  AN: 'Andaman and Nicobar Islands',
  AP: 'Andhra Pradesh',
  AR: 'Arunachal Pradesh',
  AS: 'Assam',
  BR: 'Bihar',
  CH: 'Chandigarh',
  CG: 'Chhattisgarh',
  DN: 'Dadra and Nagar Haveli',
  DD: 'Daman and Diu',
  DL: 'Delhi',
  GA: 'Goa',
  GJ: 'Gujarat',
  HR: 'Haryana',
  HP: 'Himachal Pradesh',
  JK: 'Jammu and Kashmir',
  JH: 'Jharkhand',
  KA: 'Karnataka',
  KL: 'Kerala',
  LA: 'Ladakh',
  LD: 'Lakshadweep',
  MP: 'Madhya Pradesh',
  MH: 'Maharashtra',
  MN: 'Manipur',
  ML: 'Meghalaya',
  MZ: 'Mizoram',
  NL: 'Nagaland',
  OR: 'Odisha',
  PY: 'Puducherry',
  PB: 'Punjab',
  RJ: 'Rajasthan',
  SK: 'Sikkim',
  TN: 'Tamil Nadu',
  TS: 'Telangana',
  TR: 'Tripura',
  UP: 'Uttar Pradesh',
  UK: 'Uttarakhand',
  WB: 'West Bengal',
};

/**
 * Get supported payment methods for India
 */
export const getIndianPaymentMethods = async (_req: Request, res: Response): Promise<Response> => {
  try {
    const paymentMethods = {
      upi: {
        name: 'UPI (Unified Payments Interface)',
        description: 'Pay using UPI ID or scan QR code',
        enabled: true,
        providers: ['PhonePe', 'Google Pay', 'Paytm', 'BHIM', 'Amazon Pay'],
        minAmount: 1,
        maxAmount: 100000, // ₹1,00,000 per transaction
        fees: 0,
        processingTime: 'Instant',
      },
      netbanking: {
        name: 'Net Banking',
        description: 'Pay directly from your bank account',
        enabled: true,
        supportedBanks: Object.keys(indianBanks),
        minAmount: 1,
        maxAmount: 1000000, // ₹10,00,000 per transaction
        fees: 0,
        processingTime: 'Instant',
      },
      cards: {
        name: 'Debit/Credit Cards',
        description: 'Pay using your debit or credit card',
        enabled: true,
        types: ['Visa', 'Mastercard', 'RuPay'],
        minAmount: 1,
        maxAmount: 500000, // ₹5,00,000 per transaction
        fees: '1.5% + GST',
        processingTime: 'Instant',
      },
      wallets: {
        name: 'Digital Wallets',
        description: 'Pay using digital wallet balance',
        enabled: true,
        providers: ['Paytm Wallet', 'PhonePe Wallet', 'Mobikwik', 'Freecharge'],
        minAmount: 1,
        maxAmount: 20000, // ₹20,000 per transaction
        fees: 0,
        processingTime: 'Instant',
      },
    };

    return res.json(successResponse('Payment methods retrieved', paymentMethods));
  } catch (error) {
    console.error('Payment methods error:', error);
    return res.status(500).json(errorResponse('Failed to retrieve payment methods'));
  }
};

/**
 * Calculate Indian taxes (GST) for payment
 */
export const calculateIndianTaxes = async (req: Request, res: Response): Promise<Response> => {
  try {
    const { amount, customerState, businessState = 'MH' } = req.body; // Default business state to Maharashtra

    if (!amount || amount <= 0) {
      return res.status(400).json(errorResponse('Valid amount is required'));
    }

    if (!customerState || !(customerState in indianStates)) {
      return res.status(400).json(errorResponse('Valid customer state is required'));
    }

    const isInterstate = customerState !== businessState;
    const gstRate = 18; // 18% GST for digital services

    let taxes;
    if (isInterstate) {
      // Interstate: IGST only
      const igst = (amount * gstRate) / 100;
      taxes = {
        type: 'Interstate',
        igst: Math.round(igst * 100) / 100,
        cgst: 0,
        sgst: 0,
        totalTax: Math.round(igst * 100) / 100,
      };
    } else {
      // Intrastate: CGST + SGST
      const cgst = (amount * (gstRate / 2)) / 100;
      const sgst = (amount * (gstRate / 2)) / 100;
      taxes = {
        type: 'Intrastate',
        igst: 0,
        cgst: Math.round(cgst * 100) / 100,
        sgst: Math.round(sgst * 100) / 100,
        totalTax: Math.round((cgst + sgst) * 100) / 100,
      };
    }

    const calculation = {
      amount,
      customerState: indianStates[customerState as keyof typeof indianStates],
      businessState: indianStates[businessState as keyof typeof indianStates],
      taxes,
      breakdown: {
        subtotal: amount,
        totalTax: taxes.totalTax,
        grandTotal: Math.round((amount + taxes.totalTax) * 100) / 100,
      },
    };

    return res.json(successResponse('Tax calculation completed', calculation));
  } catch (error) {
    console.error('Tax calculation error:', error);
    return res.status(500).json(errorResponse('Failed to calculate taxes'));
  }
};

/**
 * Validate UPI ID
 */
export const validateUPIId = async (req: Request, res: Response): Promise<Response> => {
  try {
    const { upiId } = req.body;

    if (!upiId) {
      return res.status(400).json(errorResponse('UPI ID is required'));
    }

    const isValid = upiPatterns.handle.test(upiId);
    const isPhoneNumber = upiPatterns.phoneNumber.test(upiId);

    let provider = 'Unknown';
    if (upiId.includes('@')) {
      const domain = upiId.split('@')[1];
      if (domain.includes('paytm')) {
        provider = 'Paytm';
      } else if (domain.includes('phonepe')) {
        provider = 'PhonePe';
      } else if (domain.includes('gpay')) {
        provider = 'Google Pay';
      } else if (domain.includes('amazon')) {
        provider = 'Amazon Pay';
      } else if (domain.includes('bhim')) {
        provider = 'BHIM';
      } else if (domain.includes('ybl')) {
        provider = 'PhonePe/Yes Bank';
      }
    }

    const validation = {
      upiId,
      isValid,
      isPhoneNumber,
      provider,
      recommendations: isValid
        ? []
        : [
          'UPI ID should be in format: name@provider',
          'Example: john.doe@paytm, 9876543210@phonepe',
          'Ensure the UPI handle is registered with a valid UPI app',
        ],
    };

    return res.json(successResponse('UPI validation completed', validation));
  } catch (error) {
    console.error('UPI validation error:', error);
    return res.status(500).json(errorResponse('Failed to validate UPI ID'));
  }
};

/**
 * Get festival-based offers
 */
export const getFestivalOffers = async (_req: Request, res: Response): Promise<Response> => {
  try {
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth() + 1; // 1-12
    const currentDay = currentDate.getDate();

    // Define major Indian festivals and their typical dates
    const festivals = [
      {
        name: 'Diwali',
        period: 'October-November',
        offer: '25% off on annual subscriptions',
        active: currentMonth >= 10 && currentMonth <= 11,
        code: 'DIWALI25',
      },
      {
        name: 'Holi',
        period: 'March',
        offer: '20% off on pro plans',
        active: currentMonth === 3,
        code: 'HOLI20',
      },
      {
        name: 'Independence Day',
        period: 'August 15',
        offer: '15% off + Free trial extension',
        active: currentMonth === 8 && currentDay >= 10 && currentDay <= 20,
        code: 'INDEPENDENCE15',
      },
      {
        name: 'Republic Day',
        period: 'January 26',
        offer: '26% off on enterprise plans',
        active: currentMonth === 1 && currentDay >= 20 && currentDay <= 31,
        code: 'REPUBLIC26',
      },
      {
        name: 'Eid',
        period: 'Variable',
        offer: '30% off for new users',
        active: false, // Would need to calculate based on lunar calendar
        code: 'EID30',
      },
      {
        name: 'New Year',
        period: 'January 1-7',
        offer: '2024% off (₹20.24 discount)',
        active: currentMonth === 1 && currentDay <= 7,
        code: 'NEWYEAR2024',
      },
    ];

    const activeOffers = festivals.filter(f => f.active);
    const upcomingOffers = festivals.filter(f => !f.active);

    const festivalData = {
      currentDate: currentDate.toDateString(),
      activeOffers,
      upcomingOffers,
      recommendations:
        activeOffers.length > 0 && activeOffers[0]
          ? [`Take advantage of ${activeOffers[0].name} offers!`]
          : ['Check back during festival seasons for special offers'],
    };

    return res.json(successResponse('Festival offers retrieved', festivalData));
  } catch (error) {
    console.error('Festival offers error:', error);
    return res.status(500).json(errorResponse('Failed to retrieve festival offers'));
  }
};

/**
 * Get regional pricing for different Indian cities
 */
export const getRegionalPricing = async (req: Request, res: Response): Promise<Response> => {
  try {
    const { city, state } = req.query;

    // Base pricing in INR
    const basePricing = {
      starter: 49900, // ₹499
      pro: 99900, // ₹999
      enterprise: 499900, // ₹4,999
    };

    // Regional adjustments based on economic conditions
    const cityMultipliers: Record<string, { multiplier: number; tier: string }> = {
      // Tier 1 cities - Standard pricing
      Mumbai: { multiplier: 1.0, tier: 'Tier 1' },
      Delhi: { multiplier: 1.0, tier: 'Tier 1' },
      Bangalore: { multiplier: 1.0, tier: 'Tier 1' },
      Hyderabad: { multiplier: 1.0, tier: 'Tier 1' },
      Chennai: { multiplier: 1.0, tier: 'Tier 1' },
      Kolkata: { multiplier: 1.0, tier: 'Tier 1' },
      Pune: { multiplier: 1.0, tier: 'Tier 1' },

      // Tier 2 cities - 10% discount
      Ahmedabad: { multiplier: 0.9, tier: 'Tier 2' },
      Jaipur: { multiplier: 0.9, tier: 'Tier 2' },
      Surat: { multiplier: 0.9, tier: 'Tier 2' },
      Lucknow: { multiplier: 0.9, tier: 'Tier 2' },
      Kanpur: { multiplier: 0.9, tier: 'Tier 2' },
      Nagpur: { multiplier: 0.9, tier: 'Tier 2' },
      Indore: { multiplier: 0.9, tier: 'Tier 2' },
      Bhopal: { multiplier: 0.9, tier: 'Tier 2' },
      Patna: { multiplier: 0.9, tier: 'Tier 2' },
      Vadodara: { multiplier: 0.9, tier: 'Tier 2' },

      // Tier 3 cities - 20% discount
      Agra: { multiplier: 0.8, tier: 'Tier 3' },
      Nashik: { multiplier: 0.8, tier: 'Tier 3' },
      Faridabad: { multiplier: 0.8, tier: 'Tier 3' },
      Meerut: { multiplier: 0.8, tier: 'Tier 3' },
      Rajkot: { multiplier: 0.8, tier: 'Tier 3' },
      Varanasi: { multiplier: 0.8, tier: 'Tier 3' },
    };

    const cityName = (city as string) || 'Mumbai'; // Default to Mumbai
    const cityInfo = cityMultipliers[cityName] || { multiplier: 1.0, tier: 'Tier 1' };

    const regionalPricing = {
      city: cityName,
      state: state || 'Unknown',
      tier: cityInfo.tier,
      discount: Math.round((1 - cityInfo.multiplier) * 100),
      pricing: {
        starter: {
          original: basePricing.starter,
          discounted: Math.round(basePricing.starter * cityInfo.multiplier),
          savings: basePricing.starter - Math.round(basePricing.starter * cityInfo.multiplier),
        },
        pro: {
          original: basePricing.pro,
          discounted: Math.round(basePricing.pro * cityInfo.multiplier),
          savings: basePricing.pro - Math.round(basePricing.pro * cityInfo.multiplier),
        },
        enterprise: {
          original: basePricing.enterprise,
          discounted: Math.round(basePricing.enterprise * cityInfo.multiplier),
          savings:
            basePricing.enterprise - Math.round(basePricing.enterprise * cityInfo.multiplier),
        },
      },
      recommendations:
        cityInfo.tier === 'Tier 1'
          ? ['Standard pricing applies for your metro city']
          : [
            `Enjoy ${Math.round((1 - cityInfo.multiplier) * 100)}% discount for ${cityInfo.tier} city pricing!`,
          ],
    };

    return res.json(successResponse('Regional pricing calculated', regionalPricing));
  } catch (error) {
    console.error('Regional pricing error:', error);
    return res.status(500).json(errorResponse('Failed to calculate regional pricing'));
  }
};

/**
 * Get supported Indian banks for Net Banking
 */
export const getSupportedBanks = async (_req: Request, res: Response): Promise<Response> => {
  try {
    const banks = Object.entries(indianBanks).map(([code, name]) => ({
      code,
      name,
      type: ['SBI', 'PNB', 'BOB', 'CANARA', 'UNION', 'BOI', 'CENTRAL', 'INDIAN'].includes(code)
        ? 'Public'
        : 'Private',
      minAmount: 1,
      maxAmount: code === 'SBI' ? 1000000 : 500000,
      processingTime: 'Instant',
    }));

    const bankData = {
      totalBanks: banks.length,
      publicBanks: banks.filter(b => b.type === 'Public').length,
      privateBanks: banks.filter(b => b.type === 'Private').length,
      banks: banks.sort((a, b) => a.name.localeCompare(b.name)),
    };

    return res.json(successResponse('Supported banks retrieved', bankData));
  } catch (error) {
    console.error('Supported banks error:', error);
    return res.status(500).json(errorResponse('Failed to retrieve supported banks'));
  }
};

/**
 * Generate payment insights for Indian market
 */
export const getPaymentInsights = async (req: Request, res: Response): Promise<Response> => {
  try {
    const userId = (req as any).user?.userId;
    const { timeRange: _timeRange = '30d' } = req.query; // Reserved for future analytics filtering

    if (!userId) {
      return res.status(401).json(errorResponse('User authentication required'));
    }

    // Mock payment data analysis (in real app, query actual payment data with _timeRange)
    const insights = {
      popularMethods: [
        { method: 'UPI', percentage: 45, trend: '+5%' },
        { method: 'Net Banking', percentage: 30, trend: '-2%' },
        { method: 'Cards', percentage: 20, trend: '+1%' },
        { method: 'Wallets', percentage: 5, trend: '+3%' },
      ],
      peakHours: [
        { hour: '10 AM', percentage: 15 },
        { hour: '2 PM', percentage: 18 },
        { hour: '6 PM', percentage: 22 },
        { hour: '9 PM', percentage: 12 },
      ],
      festivalImpact: {
        lastFestival: 'Diwali 2024',
        trafficIncrease: '150%',
        revenueIncrease: '180%',
        topMethod: 'UPI',
      },
      regionalDistribution: [
        { region: 'Western India', percentage: 35 },
        { region: 'Southern India', percentage: 28 },
        { region: 'Northern India', percentage: 25 },
        { region: 'Eastern India', percentage: 12 },
      ],
      recommendations: [
        'UPI adoption is growing - consider UPI-specific offers',
        'Peak usage at 6 PM - schedule maintenance outside this window',
        'Festival seasons show 150% increase - prepare infrastructure',
        'Tier 2/3 cities showing growth - consider regional pricing',
      ],
    };

    return res.json(successResponse('Payment insights generated', insights));
  } catch (error) {
    console.error('Payment insights error:', error);
    return res.status(500).json(errorResponse('Failed to generate payment insights'));
  }
};
