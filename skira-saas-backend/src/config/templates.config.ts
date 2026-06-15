/**
 * @fileoverview Template Configuration Registry
 * @description Centralized configuration for all notification templates (SMS, Email, Push)
 * @author Skira Team
 */

export interface TemplateVariable {
  key: string;
  name: string;
  type: 'string' | 'number' | 'date' | 'otp' | 'url' | 'currency' | 'phone' | 'email';
  description: string;
  required: boolean;
  defaultValue?: string;
  validation?: {
    pattern?: string;
    minLength?: number;
    maxLength?: number;
    min?: number;
    max?: number;
  };
  example: string;
}

export interface TemplateConfig {
  id: string;
  name: string;
  type: 'SMS' | 'EMAIL' | 'PUSH' | 'IN_APP';
  category: 'AUTH' | 'MARKETING' | 'TRANSACTIONAL' | 'SYSTEM' | 'SUPPORT';

  // Content
  subject?: string; // For emails only
  content: string;
  variables: TemplateVariable[];

  // External service configuration
  externalConfig: {
    sms?: {
      msg91TemplateId: string;
      senderId?: string;
      route?: string;
    };
    email?: {
      htmlTemplate?: string;
      textTemplate?: string;
      fromName?: string;
      replyTo?: string;
    };
    push?: {
      title?: string;
      icon?: string;
      badge?: string;
    };
  };

  // Metadata
  description: string;
  isActive: boolean;
  version: number;
  tags: string[];

  // Usage constraints
  rateLimit?: {
    perMinute?: number;
    perHour?: number;
    perDay?: number;
  };

  // Validation rules
  validation?: {
    recipientTypes: ('phone' | 'email' | 'deviceToken' | 'userId')[];
    allowedChannels: string[];
    requiresAuth: boolean;
    requiredRoles?: string[];
  };

  // Analytics
  trackingEnabled: boolean;
  retentionDays?: number;

  // Scheduling
  scheduling?: {
    allowDelayed: boolean;
    allowRecurring: boolean;
    timezone?: string;
  };
}

/**
 * Template Registry - All available templates
 */
export const TEMPLATE_REGISTRY: Record<string, TemplateConfig> = {
  // ==================== SMS TEMPLATES ====================

  sms_otp_login: {
    id: 'sms_otp_login',
    name: 'OTP Login Verification',
    type: 'SMS',
    category: 'AUTH',
    content:
      'Your OTP for logging into Connect is ##otp##. Use this code to access your account securely. Valid for ##expiry## minutes.',
    variables: [
      {
        key: 'otp',
        name: 'OTP Code',
        type: 'otp',
        description: 'One-time password for authentication',
        required: true,
        validation: { pattern: '^[0-9]{4,8}$', minLength: 4, maxLength: 8 },
        example: '123456',
      },
      {
        key: 'expiry',
        name: 'Expiry Time',
        type: 'number',
        description: 'OTP validity in minutes',
        required: false,
        defaultValue: '5',
        validation: { min: 1, max: 30 },
        example: '5',
      },
    ],
    externalConfig: {
      sms: {
        msg91TemplateId: '66fbafe9d6fc055a25456d42',
        senderId: 'MSGIND',
        route: '4',
      },
    },
    description: 'Standard OTP message for user login verification',
    isActive: true,
    version: 1,
    tags: ['otp', 'authentication', 'login', 'security'],
    rateLimit: { perMinute: 3, perHour: 10, perDay: 50 },
    validation: {
      recipientTypes: ['phone'],
      allowedChannels: ['sms'],
      requiresAuth: false,
    },
    trackingEnabled: true,
    retentionDays: 90,
  },

  sms_otp_signup: {
    id: 'sms_otp_signup',
    name: 'OTP Signup Verification',
    type: 'SMS',
    category: 'AUTH',
    content:
      'Welcome to Connect! Your verification code is ##otp##. Enter this code to complete your registration.',
    variables: [
      {
        key: 'otp',
        name: 'OTP Code',
        type: 'otp',
        description: 'Verification code for signup',
        required: true,
        validation: { pattern: '^[0-9]{6}$', minLength: 6, maxLength: 6 },
        example: '123456',
      },
    ],
    externalConfig: {
      sms: {
        msg91TemplateId: 'YOUR_SIGNUP_TEMPLATE_ID',
        senderId: 'CONNECT',
        route: '4',
      },
    },
    description: 'OTP verification for new user registration',
    isActive: true,
    version: 1,
    tags: ['otp', 'signup', 'registration', 'welcome'],
    rateLimit: { perMinute: 2, perHour: 5, perDay: 20 },
    validation: {
      recipientTypes: ['phone'],
      allowedChannels: ['sms'],
      requiresAuth: false,
    },
    trackingEnabled: true,
    retentionDays: 180,
  },

  sms_password_reset: {
    id: 'sms_password_reset',
    name: 'Password Reset OTP',
    type: 'SMS',
    category: 'AUTH',
    content:
      'Your password reset code is ##resetCode##. This code expires in ##expiry## minutes. If you did not request this, please ignore.',
    variables: [
      {
        key: 'resetCode',
        name: 'Reset Code',
        type: 'otp',
        description: 'Password reset verification code',
        required: true,
        validation: { pattern: '^[A-Z0-9]{6,8}$', minLength: 6, maxLength: 8 },
        example: 'ABC123',
      },
      {
        key: 'expiry',
        name: 'Expiry Minutes',
        type: 'number',
        description: 'Code validity period',
        required: false,
        defaultValue: '15',
        validation: { min: 5, max: 60 },
        example: '15',
      },
    ],
    externalConfig: {
      sms: {
        msg91TemplateId: 'YOUR_PASSWORD_RESET_TEMPLATE_ID',
        senderId: 'CONNECT',
        route: '4',
      },
    },
    description: 'SMS for password reset verification',
    isActive: true,
    version: 1,
    tags: ['password', 'reset', 'security', 'otp'],
    rateLimit: { perMinute: 1, perHour: 3, perDay: 10 },
    validation: {
      recipientTypes: ['phone'],
      allowedChannels: ['sms'],
      requiresAuth: false,
    },
    trackingEnabled: true,
    retentionDays: 90,
  },

  sms_order_confirmation: {
    id: 'sms_order_confirmation',
    name: 'Order Confirmation',
    type: 'SMS',
    category: 'TRANSACTIONAL',
    content:
      'Hi ##customerName##! Your order ##orderId## worth ##amount## has been confirmed. Expected delivery: ##deliveryDate##. Track: ##trackingUrl##',
    variables: [
      {
        key: 'customerName',
        name: 'Customer Name',
        type: 'string',
        description: 'Name of the customer',
        required: true,
        validation: { minLength: 2, maxLength: 50 },
        example: 'John Doe',
      },
      {
        key: 'orderId',
        name: 'Order ID',
        type: 'string',
        description: 'Unique order identifier',
        required: true,
        validation: { pattern: '^[A-Z0-9]{6,20}$' },
        example: 'ORD123456',
      },
      {
        key: 'amount',
        name: 'Order Amount',
        type: 'currency',
        description: 'Total order value',
        required: true,
        example: '₹1,299',
      },
      {
        key: 'deliveryDate',
        name: 'Delivery Date',
        type: 'date',
        description: 'Expected delivery date',
        required: true,
        example: '15th Jan 2025',
      },
      {
        key: 'trackingUrl',
        name: 'Tracking URL',
        type: 'url',
        description: 'Order tracking link',
        required: false,
        example: 'https://track.example.com/ORD123456',
      },
    ],
    externalConfig: {
      sms: {
        msg91TemplateId: 'YOUR_ORDER_TEMPLATE_ID',
        senderId: 'ORDERS',
        route: '1',
      },
    },
    description: 'Confirmation SMS for successful orders',
    isActive: true,
    version: 1,
    tags: ['order', 'confirmation', 'ecommerce', 'transactional'],
    rateLimit: { perMinute: 10, perHour: 100, perDay: 1000 },
    validation: {
      recipientTypes: ['phone'],
      allowedChannels: ['sms'],
      requiresAuth: true,
    },
    trackingEnabled: true,
    retentionDays: 365,
  },

  sms_appointment_reminder: {
    id: 'sms_appointment_reminder',
    name: 'Appointment Reminder',
    type: 'SMS',
    category: 'SYSTEM',
    content:
      'Hi ##patientName##! Reminder: You have an appointment with Dr. ##doctorName## on ##date## at ##time##. Location: ##location##. To reschedule: ##rescheduleUrl##',
    variables: [
      {
        key: 'patientName',
        name: 'Patient Name',
        type: 'string',
        description: 'Name of the patient',
        required: true,
        validation: { minLength: 2, maxLength: 50 },
        example: 'John Smith',
      },
      {
        key: 'doctorName',
        name: 'Doctor Name',
        type: 'string',
        description: 'Name of the doctor',
        required: true,
        validation: { minLength: 2, maxLength: 50 },
        example: 'Dr. Jane Wilson',
      },
      {
        key: 'date',
        name: 'Appointment Date',
        type: 'date',
        description: 'Appointment date',
        required: true,
        example: '15th January 2025',
      },
      {
        key: 'time',
        name: 'Appointment Time',
        type: 'string',
        description: 'Appointment time',
        required: true,
        validation: { pattern: '^[0-9]{1,2}:[0-9]{2} (AM|PM)$' },
        example: '10:30 AM',
      },
      {
        key: 'location',
        name: 'Location',
        type: 'string',
        description: 'Appointment location',
        required: true,
        validation: { maxLength: 100 },
        example: 'City Hospital, Room 201',
      },
      {
        key: 'rescheduleUrl',
        name: 'Reschedule URL',
        type: 'url',
        description: 'Link to reschedule appointment',
        required: false,
        example: 'https://hospital.com/reschedule/12345',
      },
    ],
    externalConfig: {
      sms: {
        msg91TemplateId: 'YOUR_APPOINTMENT_TEMPLATE_ID',
        senderId: 'CLINIC',
        route: '4',
      },
    },
    description: 'Reminder SMS for upcoming appointments',
    isActive: true,
    version: 1,
    tags: ['appointment', 'reminder', 'healthcare', 'scheduling'],
    rateLimit: { perMinute: 20, perHour: 200, perDay: 2000 },
    validation: {
      recipientTypes: ['phone'],
      allowedChannels: ['sms'],
      requiresAuth: true,
    },
    trackingEnabled: true,
    retentionDays: 180,
    scheduling: {
      allowDelayed: true,
      allowRecurring: false,
      timezone: 'Asia/Kolkata',
    },
  },

  sms_promotional: {
    id: 'sms_promotional',
    name: 'Promotional Offer',
    type: 'SMS',
    category: 'MARKETING',
    content:
      'Hi ##customerName##! 🎉 Exclusive offer: Get ##discount##% off on ##productCategory##. Use code ##promoCode##. Valid till ##expiryDate##. Shop now: ##shopUrl##',
    variables: [
      {
        key: 'customerName',
        name: 'Customer Name',
        type: 'string',
        description: 'Customer name for personalization',
        required: true,
        validation: { minLength: 2, maxLength: 30 },
        example: 'Sarah',
      },
      {
        key: 'discount',
        name: 'Discount Percentage',
        type: 'number',
        description: 'Discount percentage',
        required: true,
        validation: { min: 5, max: 90 },
        example: '25',
      },
      {
        key: 'productCategory',
        name: 'Product Category',
        type: 'string',
        description: 'Category of products on offer',
        required: true,
        validation: { maxLength: 30 },
        example: 'Electronics',
      },
      {
        key: 'promoCode',
        name: 'Promo Code',
        type: 'string',
        description: 'Promotional discount code',
        required: true,
        validation: { pattern: '^[A-Z0-9]{4,12}$', minLength: 4, maxLength: 12 },
        example: 'SAVE25',
      },
      {
        key: 'expiryDate',
        name: 'Expiry Date',
        type: 'date',
        description: 'Offer expiry date',
        required: true,
        example: '31st Jan 2025',
      },
      {
        key: 'shopUrl',
        name: 'Shopping URL',
        type: 'url',
        description: 'Link to the shopping site',
        required: false,
        example: 'https://shop.example.com/offers',
      },
    ],
    externalConfig: {
      sms: {
        msg91TemplateId: 'YOUR_PROMO_TEMPLATE_ID',
        senderId: 'OFFERS',
        route: '1',
      },
    },
    description: 'Promotional SMS for marketing campaigns',
    isActive: true,
    version: 1,
    tags: ['promotion', 'marketing', 'discount', 'offer'],
    rateLimit: { perMinute: 50, perHour: 500, perDay: 5000 },
    validation: {
      recipientTypes: ['phone'],
      allowedChannels: ['sms'],
      requiresAuth: true,
      requiredRoles: ['marketing', 'admin'],
    },
    trackingEnabled: true,
    retentionDays: 365,
    scheduling: {
      allowDelayed: true,
      allowRecurring: true,
      timezone: 'Asia/Kolkata',
    },
  },

  // ==================== EMAIL TEMPLATES (Future Ready) ====================

  email_welcome: {
    id: 'email_welcome',
    name: 'Welcome Email',
    type: 'EMAIL',
    category: 'AUTH',
    subject: 'Welcome to Connect - Get Started Today!',
    content: `
      <h1>Welcome to Connect, ##userName##!</h1>
      <p>We're excited to have you on board. Your account has been successfully created.</p>
      <p><strong>Your Account Details:</strong></p>
      <ul>
        <li>Email: ##userEmail##</li>
        <li>Account Type: ##accountType##</li>
        <li>Registration Date: ##registrationDate##</li>
      </ul>
      <p>Get started by <a href="##loginUrl##">logging into your account</a>.</p>
      <p>If you have any questions, feel free to <a href="##supportUrl##">contact our support team</a>.</p>
      <p>Best regards,<br>The Connect Team</p>
    `,
    variables: [
      {
        key: 'userName',
        name: 'User Name',
        type: 'string',
        description: 'Full name of the user',
        required: true,
        validation: { minLength: 2, maxLength: 50 },
        example: 'John Doe',
      },
      {
        key: 'userEmail',
        name: 'User Email',
        type: 'email',
        description: 'User email address',
        required: true,
        validation: { pattern: '^[^@]+@[^@]+\\.[^@]+$' },
        example: 'john@example.com',
      },
      {
        key: 'accountType',
        name: 'Account Type',
        type: 'string',
        description: 'Type of account created',
        required: true,
        example: 'Premium',
      },
      {
        key: 'registrationDate',
        name: 'Registration Date',
        type: 'date',
        description: 'Account creation date',
        required: true,
        example: '15th January 2025',
      },
      {
        key: 'loginUrl',
        name: 'Login URL',
        type: 'url',
        description: 'Link to login page',
        required: true,
        example: 'https://connect.example.com/login',
      },
      {
        key: 'supportUrl',
        name: 'Support URL',
        type: 'url',
        description: 'Link to support page',
        required: false,
        defaultValue: 'https://connect.example.com/support',
        example: 'https://connect.example.com/support',
      },
    ],
    externalConfig: {
      email: {
        fromName: 'Connect Team',
        replyTo: 'support@connect.example.com',
        htmlTemplate: 'welcome_html_template',
        textTemplate: 'welcome_text_template',
      },
    },
    description: 'Welcome email sent to new users after registration',
    isActive: true,
    version: 1,
    tags: ['welcome', 'onboarding', 'email', 'registration'],
    rateLimit: { perMinute: 10, perHour: 100, perDay: 1000 },
    validation: {
      recipientTypes: ['email'],
      allowedChannels: ['email'],
      requiresAuth: false,
    },
    trackingEnabled: true,
    retentionDays: 365,
  },
};

/**
 * Get template by ID
 */
export function getTemplateConfig(templateId: string): TemplateConfig | null {
  return TEMPLATE_REGISTRY[templateId] || null;
}

/**
 * Get templates by type
 */
export function getTemplatesByType(type: 'SMS' | 'EMAIL' | 'PUSH' | 'IN_APP'): TemplateConfig[] {
  return Object.values(TEMPLATE_REGISTRY).filter(template => template.type === type);
}

/**
 * Get templates by category
 */
export function getTemplatesByCategory(
  category: 'AUTH' | 'MARKETING' | 'TRANSACTIONAL' | 'SYSTEM' | 'SUPPORT',
): TemplateConfig[] {
  return Object.values(TEMPLATE_REGISTRY).filter(template => template.category === category);
}

/**
 * Get active templates
 */
export function getActiveTemplates(): TemplateConfig[] {
  return Object.values(TEMPLATE_REGISTRY).filter(template => template.isActive);
}

/**
 * Search templates by tags
 */
export function searchTemplatesByTags(tags: string[]): TemplateConfig[] {
  return Object.values(TEMPLATE_REGISTRY).filter(template =>
    tags.some(tag => template.tags.includes(tag)),
  );
}

/**
 * Validate template variable
 */
export function validateTemplateVariable(
  variable: TemplateVariable,
  value: string,
): { isValid: boolean; error?: string } {
  // Check required fields
  if (variable.required && (!value || value.trim() === '')) {
    return { isValid: false, error: `${variable.name} is required` };
  }

  // Skip validation for empty optional fields
  if (!value) {
    return { isValid: true };
  }

  const validation = variable.validation;
  if (!validation) {
    return { isValid: true };
  }

  // Validate pattern
  const patternResult = validatePattern(variable, value, validation);
  if (!patternResult.isValid) {
    return patternResult;
  }

  // Validate length
  const lengthResult = validateLength(variable, value, validation);
  if (!lengthResult.isValid) {
    return lengthResult;
  }

  // Validate numeric values
  const numericResult = validateNumeric(variable, value, validation);
  if (!numericResult.isValid) {
    return numericResult;
  }

  return { isValid: true };
}

/**
 * Validate pattern constraints
 */
function validatePattern(
  variable: TemplateVariable,
  value: string,
  validation: NonNullable<TemplateVariable['validation']>,
): { isValid: boolean; error?: string } {
  if (validation.pattern) {
    const regex = new RegExp(validation.pattern);
    if (!regex.test(value)) {
      return {
        isValid: false,
        error: `${variable.name} format is invalid. Expected format: ${variable.example}`,
      };
    }
  }
  return { isValid: true };
}

/**
 * Validate length constraints
 */
function validateLength(
  variable: TemplateVariable,
  value: string,
  validation: NonNullable<TemplateVariable['validation']>,
): { isValid: boolean; error?: string } {
  if (validation.minLength && value.length < validation.minLength) {
    return {
      isValid: false,
      error: `${variable.name} must be at least ${validation.minLength} characters long`,
    };
  }

  if (validation.maxLength && value.length > validation.maxLength) {
    return {
      isValid: false,
      error: `${variable.name} must not exceed ${validation.maxLength} characters`,
    };
  }

  return { isValid: true };
}

/**
 * Validate numeric constraints
 */
function validateNumeric(
  variable: TemplateVariable,
  value: string,
  validation: NonNullable<TemplateVariable['validation']>,
): { isValid: boolean; error?: string } {
  if (variable.type === 'number') {
    const numValue = parseInt(value);
    if (isNaN(numValue)) {
      return { isValid: false, error: `${variable.name} must be a valid number` };
    }

    if (validation.min && numValue < validation.min) {
      return { isValid: false, error: `${variable.name} must be at least ${validation.min}` };
    }

    if (validation.max && numValue > validation.max) {
      return { isValid: false, error: `${variable.name} must not exceed ${validation.max}` };
    }
  }

  return { isValid: true };
}

export default TEMPLATE_REGISTRY;
