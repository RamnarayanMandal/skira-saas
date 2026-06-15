/**
 * API Type Definitions
 * Centralized type definitions for all API operations
 */

// Base API Response Structure
export interface ApiResponse<T = unknown> {
  success: boolean;
  data: T;
  message?: string;
  errors?: string[];
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
}

// API Error Structure
export interface ApiError {
  message: string;
  code?: string;
  status?: number;
  details?: Record<string, unknown>;
  requestId?: string;
  timestamp?: string;
}

// Request Configuration
export interface ApiRequestConfig extends RequestInit {
  timeout?: number;
  retries?: number;
  retryDelay?: number;
  skipAuth?: boolean;
  skipRateLimit?: boolean;
  cacheKey?: string;
  cacheTtl?: number;
  params?: Record<string, unknown>;
  onUploadProgress?: (progress: number) => void;
  onDownloadProgress?: (progress: number) => void;
}

// Authentication Types
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  tokenType?: string;
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  mobileNumber: string;
  avatar?: string;
  role: UserRole;
  organizationId?: string;
  permissions: string[];
  isEmailVerified: boolean;
  isMobileVerified: boolean;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
}

export type UserRole = 'OWNER' | 'ADMIN' | 'DEVELOPER' | 'MEMBER' | 'BILLING' | 'VIEWER';

// Organization Types
export interface Organization {
  id: string;
  name: string;
  slug: string;
  industry: string;
  teamSize: string;
  website?: string;
  logo?: string;
  settings: OrganizationSettings;
  memberCount: number;
  projectCount: number;
  apiKeyCount: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface OrganizationSettings {
  allowMemberInvites: boolean;
  requireTwoFactor: boolean;
  allowedDomains: string[];
  sessionTimeout: number;
  ipWhitelist: string[];
}

export interface OrganizationMember {
  id: string;
  userId: string;
  organizationId: string;
  role: UserRole;
  permissions: string[];
  user: Pick<User, 'id' | 'fullName' | 'email' | 'avatar'>;
  invitedBy?: string;
  joinedAt: string;
  lastActiveAt?: string;
  status: 'ACTIVE' | 'INVITED' | 'SUSPENDED';
}

// Project Types
export interface Project {
  id: string;
  name: string;
  description?: string;
  organizationId: string;
  environment: ProjectEnvironment;
  settings: ProjectSettings;
  apiKeyCount: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ProjectEnvironment = 'DEVELOPMENT' | 'STAGING' | 'PRODUCTION' | 'TESTING';

export interface ProjectSettings {
  allowCors: boolean;
  corsOrigins: string[];
  rateLimit: number;
  rateLimitWindow: number;
  requireApiKey: boolean;
  allowedIPs: string[];
}

// API Key Types
export interface ApiKey {
  id: string;
  name: string;
  key: string; // Only returned on creation
  keyId: string; // Public identifier
  organizationId: string;
  projectId?: string;
  environment: ProjectEnvironment;
  permissions: string[];
  rateLimit: number;
  rateLimitWindow: number;
  ipWhitelist: string[];
  lastUsedAt?: string;
  expiresAt?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ApiKeyUsage {
  keyId: string;
  date: string;
  requests: number;
  errors: number;
  responseTime: number;
  successRate: number;
  endpoints: Record<string, number>;
}

// Notification Types
export interface Notification {
  id: string;
  type: NotificationType;
  category: NotificationCategory;
  title: string;
  message: string;
  data?: Record<string, unknown>;
  recipients: NotificationRecipient[];
  template?: string;
  priority: NotificationPriority;
  status: NotificationStatus;
  deliveryStatus: NotificationDeliveryStatus;
  scheduledAt?: string;
  sentAt?: string;
  deliveredAt?: string;
  createdAt: string;
}

export type NotificationType = 'SMS' | 'EMAIL' | 'PUSH' | 'IN_APP';
export type NotificationCategory = 'AUTHENTICATION' | 'MARKETING' | 'TRANSACTIONAL' | 'SYSTEM';
export type NotificationPriority = 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
export type NotificationStatus = 'DRAFT' | 'QUEUED' | 'SENT' | 'FAILED' | 'CANCELLED';
export type NotificationDeliveryStatus = 'PENDING' | 'DELIVERED' | 'FAILED' | 'OPENED' | 'CLICKED';

export interface NotificationRecipient {
  type: 'USER' | 'EMAIL' | 'PHONE';
  value: string;
  variables?: Record<string, string>;
}

export interface NotificationTemplate {
  id: string;
  name: string;
  type: NotificationType;
  category: NotificationCategory;
  subject?: string;
  body: string;
  variables: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationPreferences {
  userId: string;
  sms: boolean;
  email: boolean;
  push: boolean;
  inApp: boolean;
  categories: {
    authentication: boolean;
    marketing: boolean;
    transactional: boolean;
    system: boolean;
  };
  frequency: {
    immediate: boolean;
    daily: boolean;
    weekly: boolean;
  };
}

// Security Types
export interface SecurityEvent {
  id: string;
  type: SecurityEventType;
  level: SecurityEventLevel;
  description: string;
  userId?: string;
  organizationId?: string;
  ipAddress: string;
  userAgent: string;
  location?: string;
  details: Record<string, unknown>;
  timestamp: string;
  resolved: boolean;
  resolvedAt?: string;
  resolvedBy?: string;
}

export type SecurityEventType =
  | 'LOGIN_ATTEMPT'
  | 'LOGIN_SUCCESS'
  | 'LOGIN_FAILURE'
  | 'PASSWORD_CHANGE'
  | 'API_KEY_CREATED'
  | 'API_KEY_REVOKED'
  | 'SUSPICIOUS_ACTIVITY'
  | 'RATE_LIMIT_EXCEEDED'
  | 'IP_BLOCKED';

export type SecurityEventLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

// Analytics Types
export interface AnalyticsData {
  period: string;
  metrics: {
    totalRequests: number;
    uniqueUsers: number;
    errorRate: number;
    averageResponseTime: number;
    topEndpoints: Array<{ endpoint: string; count: number }>;
    topErrors: Array<{ error: string; count: number }>;
  };
  charts: {
    requestsOverTime: Array<{ timestamp: string; count: number }>;
    errorsByType: Array<{ type: string; count: number }>;
    responseTimeDistribution: Array<{ range: string; count: number }>;
  };
}

// Request/Response helpers
export interface PaginatedRequest {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  filters?: Record<string, unknown>;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// File Upload Types
export interface FileUpload {
  file: File;
  uploadId?: string;
  progress?: number;
  url?: string;
  error?: string;
}

export interface UploadResponse {
  url: string;
  key: string;
  size: number;
  type: string;
  uploadId: string;
}

// Cache Types
export interface CacheEntry<T = unknown> {
  data: T;
  timestamp: number;
  ttl: number;
  key: string;
}

export interface CacheOptions {
  ttl?: number; // Time to live in milliseconds
  key?: string; // Custom cache key
  tags?: string[]; // Cache tags for invalidation
  serialize?: boolean; // Whether to serialize the data
}

// Webhook Types
export interface Webhook {
  id: string;
  url: string;
  events: string[];
  secret: string;
  isActive: boolean;
  organizationId: string;
  lastTriggeredAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WebhookEvent {
  id: string;
  webhookId: string;
  event: string;
  payload: Record<string, unknown>;
  status: 'PENDING' | 'DELIVERED' | 'FAILED';
  attempts: number;
  nextRetryAt?: string;
  deliveredAt?: string;
  error?: string;
  createdAt: string;
}

// Rate Limiting Types
export interface RateLimitInfo {
  limit: number;
  remaining: number;
  reset: number;
  retryAfter?: number;
}

// API Client Configuration
export interface ApiClientConfig {
  baseURL: string;
  timeout: number;
  retries: number;
  retryDelay: number;
  rateLimit: {
    requests: number;
    window: number;
  };
  cache: {
    enabled: boolean;
    defaultTtl: number;
    maxSize: number;
  };
  security: {
    enableFingerprinting: boolean;
    enableCSRF: boolean;
    enableRequestSigning: boolean;
  };
  logging: {
    enabled: boolean;
    level: 'debug' | 'info' | 'warn' | 'error';
    endpoint?: string;
  };
}

// Payment & Subscription Types (India Enterprise Compliance)
export interface PaymentCalculationRequest {
  planId: string;
  billingCycle: 'monthly' | 'annual';
  couponCode?: string;
  region: 'IN' | string;
}

export interface PaymentCalculationResponse {
  planId: string;
  baseAmount: number;
  discount?: {
    amount: number;
    percentage: number;
    couponCode: string;
  };
  taxes: {
    gst: number;
    rate: number;
  };
  totalAmount: number;
  currency: 'INR' | string;
  billingCycle: 'monthly' | 'annual';
}

export interface PaymentSessionRequest {
  planId: string;
  couponCode?: string;
  currency: 'INR' | string;
  billingCycle: 'monthly' | 'annual';
}

export interface PaymentSessionResponse {
  sessionId: string;
  razorpayOrderId: string;
  amount: number;
  currency: string;
  keyId: string;
  options: {
    order_id: string;
    amount: number;
    currency: string;
    key: string;
    name: string;
    description: string;
    prefill: {
      name?: string;
      email?: string;
      contact?: string;
    };
    theme: {
      color: string;
    };
  };
}

export interface PaymentVerificationRequest {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
  paymentSessionId: string;
}

export interface PaymentVerificationResponse {
  verified: boolean;
  subscriptionId?: string;
  subscription?: SubscriptionDetails;
  invoice?: {
    id: string;
    url: string;
    status: 'paid' | 'pending' | 'failed';
  };
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  features: string[];
  pricing: {
    monthly: number;
    annual: number;
    currency: 'INR' | string;
  };
  limits: {
    apiCalls: number;
    organizations: number;
    users: number;
    storage: string;
  };
  popular?: boolean;
  enterprise?: boolean;
}

export interface SubscriptionDetails {
  id: string;
  planId: string;
  plan: SubscriptionPlan;
  status: 'active' | 'cancelled' | 'expired' | 'pending';
  billingCycle: 'monthly' | 'annual';
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  usage: {
    apiCalls: number;
    organizations: number;
    users: number;
    storage: number;
  };
  invoice?: {
    amount: number;
    currency: string;
    status: 'paid' | 'pending' | 'failed';
    dueDate: string;
  };
}

export interface SubscriptionUpgradeRequest {
  newPlanId: string;
  billingCycle: 'monthly' | 'annual';
  couponCode?: string;
}

export interface SubscriptionUpgradeResponse {
  upgradeSessionId: string;
  prorationAmount: number;
  newPlan: SubscriptionPlan;
  effectiveDate: string;
  requiresPayment: boolean;
  paymentSession?: PaymentSessionResponse;
}

export interface CouponValidationRequest {
  couponCode: string;
  planId: string;
  billingCycle: 'monthly' | 'annual';
}

export interface CouponValidationResponse {
  valid: boolean;
  coupon?: {
    code: string;
    description: string;
    discount: {
      type: 'percentage' | 'fixed';
      value: number;
    };
    expiresAt?: string;
    minAmount?: number;
    maxDiscount?: number;
  };
  applicableAmount?: number;
  finalAmount?: number;
}

export interface AnalyticsUsageResponse {
  totalRequests: number;
  successRate: number;
  avgResponseTime: number;
  period: string;
  breakdown: {
    date: string;
    requests: number;
    errors: number;
    avgResponseTime: number;
  }[];
  topEndpoints: {
    path: string;
    requests: number;
    avgResponseTime: number;
  }[];
  geography: {
    country: string;
    requests: number;
  }[];
}

export interface SMSNotificationRequest {
  recipients: string[];
  message: string;
  templateId?: string;
  priority: 'low' | 'normal' | 'high';
  variables?: Record<string, string>;
}

export interface SMSNotificationResponse {
  messageId: string;
  recipients: {
    number: string;
    status: 'sent' | 'failed';
    messageId?: string;
    error?: string;
  }[];
  cost: {
    amount: number;
    currency: 'INR' | string;
  };
}

export interface SystemHealthResponse {
  status: 'healthy' | 'degraded' | 'down';
  uptime: string;
  version: string;
  timestamp: string;
  services: {
    database: 'healthy' | 'degraded' | 'down';
    redis: 'healthy' | 'degraded' | 'down';
    razorpay: 'healthy' | 'degraded' | 'down';
    sms: 'healthy' | 'degraded' | 'down';
    email: 'healthy' | 'degraded' | 'down';
  };
  metrics: {
    cpu: number;
    memory: number;
    disk: number;
    responseTime: number;
  };
}
