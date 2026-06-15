# Notification System Documentation

## Overview

The notification system in your SaaS backend is a comprehensive, multi-channel communication platform that supports SMS, Email, Push notifications, and In-App notifications. It's designed with enterprise-grade features including templating, scheduling, delivery tracking, and user preferences.

## Architecture

### Core Components

1. **Notification Service** (`src/services/notification.service.ts`)
   - Main business logic for notification operations
   - Template management
   - Notification scheduling and delivery
   - Multi-provider support

2. **Notification Controller** (`src/controllers/notification.controller.ts`)
   - REST API endpoints
   - Request validation
   - Response handling

3. **Database Models** (Prisma Schema)
   - `NotificationTemplate` - Reusable message templates
   - `Notification` - Individual notification records
   - `NotificationDelivery` - Delivery tracking per provider
   - `NotificationPreference` - User notification preferences
   - `NotificationStatistics` - Analytics and reporting

4. **Provider Services**
   - `SMS Service` - Text message delivery
   - `Email Service` - Email delivery
   - `Push Service` - Push notification delivery

## Database Schema

### NotificationTemplate
```sql
- id: String (CUID)
- name: String (unique template identifier)
- type: NotificationType (SMS, EMAIL, PUSH, IN_APP)
- category: TemplateCategory (AUTH, MARKETING, TRANSACTIONAL, SYSTEM, SUPPORT)
- subject: String? (for emails)
- content: String (template with variables)
- variables: Json (array of required variables)
- isActive: Boolean
- version: Int
- createdBy: String (user ID)
- teamId: String? (team ownership)
- organizationId: String? (organization ownership)
```

### Notification
```sql
- id: String (CUID)
- templateId: String? (reference to template)
- userId: String? (target user)
- teamId: String? (target team)
- organizationId: String? (organization context)
- type: NotificationType
- channel: String (phone, email, device_token)
- recipient: String (actual destination)
- subject: String? (can override template)
- content: String (can override template)
- variables: Json? (actual values)
- priority: NotificationPriority (LOW, NORMAL, HIGH, URGENT)
- scheduledAt: DateTime? (future delivery)
- expiresAt: DateTime? (expiration time)
- status: NotificationStatus (PENDING, PROCESSING, SENT, DELIVERED, FAILED, CANCELLED, EXPIRED)
- errorMessage: String?
- retryCount: Int
- maxRetries: Int
- metadata: Json?
```

### NotificationDelivery
```sql
- id: String (CUID)
- notificationId: String (reference to notification)
- templateId: String? (reference to template)
- provider: NotificationProvider (MSG91, NODEMAILER, FCM)
- providerMessageId: String? (external provider ID)
- providerResponse: Json? (full provider response)
- status: DeliveryStatus (PENDING, SENT, DELIVERED, FAILED, BOUNCED, REJECTED, CANCELLED)
- deliveredAt: DateTime?
- readAt: DateTime?
- clickedAt: DateTime?
- errorCode: String?
- errorMessage: String?
- retryCount: Int
- cost: Decimal?
- currency: String?
- metadata: Json?
```

## API Endpoints

### Template Management

#### Create Template
```http
POST /api/v1/notifications/templates
Content-Type: application/json
Authorization: Bearer <token>

{
  "name": "welcome_email",
  "type": "EMAIL",
  "category": "AUTH",
  "subject": "Welcome to {{APP_NAME}}, {{NAME}}!",
  "content": "Hi {{NAME}}, welcome to {{APP_NAME}}! Your account has been successfully created.",
  "variables": ["NAME", "APP_NAME"],
  "teamId": "optional_team_id"
}
```

#### Get Templates
```http
GET /api/v1/notifications/templates?type=EMAIL&category=AUTH&teamId=team_id
Authorization: Bearer <token>
```

#### Update Template
```http
PUT /api/v1/notifications/templates/:templateId
Content-Type: application/json
Authorization: Bearer <token>

{
  "subject": "Updated welcome message",
  "content": "Updated content with {{NAME}}",
  "isActive": true
}
```

### Send Notifications

#### Send Single Notification
```http
POST /api/v1/notifications/send
Content-Type: application/json
Authorization: Bearer <token>

{
  "templateName": "welcome_email",
  "type": "EMAIL",
  "recipient": "user@example.com",
  "userId": "user_id",
  "variables": {
    "NAME": "John Doe",
    "APP_NAME": "MyApp"
  },
  "priority": "NORMAL",
  "scheduledAt": "2024-01-15T10:00:00Z"
}
```

#### Send Bulk Notifications
```http
POST /api/v1/notifications/send-bulk
Content-Type: application/json
Authorization: Bearer <token>

{
  "templateName": "marketing_campaign",
  "type": "EMAIL",
  "recipients": [
    {
      "email": "user1@example.com",
      "variables": {"NAME": "User 1"}
    },
    {
      "email": "user2@example.com", 
      "variables": {"NAME": "User 2"}
    }
  ],
  "priority": "NORMAL"
}
```

### Notification History

#### Get User Notifications
```http
GET /api/v1/notifications/history?userId=user_id&type=EMAIL&limit=20&offset=0
Authorization: Bearer <token>
```

#### Get Delivery Status
```http
GET /api/v1/notifications/:notificationId/delivery
Authorization: Bearer <token>
```

### User Preferences

#### Get User Preferences
```http
GET /api/v1/notifications/preferences
Authorization: Bearer <token>
```

#### Update User Preferences
```http
PUT /api/v1/notifications/preferences
Content-Type: application/json
Authorization: Bearer <token>

{
  "smsEnabled": true,
  "emailEnabled": true,
  "pushEnabled": false,
  "marketingNotifications": false,
  "quietHoursStart": "22:00",
  "quietHoursEnd": "08:00",
  "timezone": "Asia/Kolkata"
}
```

## Implementation Guide

### 1. Basic Usage

#### Send a Simple Email
```typescript
import { notificationService } from '../services/notification.service';

// Send welcome email
const result = await notificationService.sendNotification({
  templateName: 'welcome_email',
  type: 'EMAIL',
  recipient: 'user@example.com',
  userId: 'user_id',
  variables: {
    NAME: 'John Doe',
    APP_NAME: 'MyApp'
  }
});
```

#### Send SMS OTP
```typescript
const result = await notificationService.sendNotification({
  templateName: 'otp_verification',
  type: 'SMS',
  recipient: '+1234567890',
  userId: 'user_id',
  variables: {
    OTP: '123456',
    APP_NAME: 'MyApp'
  }
});
```

#### Send Push Notification
```typescript
const result = await notificationService.sendNotification({
  templateName: 'new_message',
  type: 'PUSH',
  recipient: 'device_token_here',
  userId: 'user_id',
  variables: {
    SENDER_NAME: 'Alice',
    MESSAGE_PREVIEW: 'Hello there!'
  }
});
```

### 2. Template Creation

#### Create Email Template
```typescript
const template = await notificationService.createTemplate({
  name: 'password_reset',
  type: 'EMAIL',
  category: 'AUTH',
  subject: 'Reset your {{APP_NAME}} password',
  content: `
    Hi {{NAME}},
    
    You requested a password reset for your {{APP_NAME}} account.
    Click the link below to reset your password:
    
    {{RESET_LINK}}
    
    This link will expire in {{EXPIRY_TIME}}.
    
    If you didn't request this, please ignore this email.
  `,
  variables: ['NAME', 'APP_NAME', 'RESET_LINK', 'EXPIRY_TIME'],
  createdBy: 'admin_user_id'
});
```

#### Create SMS Template
```typescript
const template = await notificationService.createTemplate({
  name: 'order_confirmation',
  type: 'SMS',
  category: 'TRANSACTIONAL',
  content: 'Hi {{NAME}}, your order #{{ORDER_ID}} has been confirmed. Total: {{AMOUNT}}. Track at {{TRACKING_URL}}',
  variables: ['NAME', 'ORDER_ID', 'AMOUNT', 'TRACKING_URL'],
  createdBy: 'admin_user_id'
});
```

### 3. Advanced Features

#### Scheduled Notifications
```typescript
// Schedule a reminder for tomorrow
const scheduledDate = new Date();
scheduledDate.setDate(scheduledDate.getDate() + 1);
scheduledDate.setHours(10, 0, 0, 0);

const result = await notificationService.sendNotification({
  templateName: 'reminder_email',
  type: 'EMAIL',
  recipient: 'user@example.com',
  userId: 'user_id',
  scheduledAt: scheduledDate,
  variables: {
    EVENT_NAME: 'Team Meeting',
    EVENT_TIME: '2:00 PM'
  }
});
```

#### Bulk Notifications with Campaign Tracking
```typescript
const campaignId = 'campaign_123';

const result = await notificationService.sendBulkNotifications({
  templateName: 'product_launch',
  type: 'EMAIL',
  recipients: userList.map(user => ({
    email: user.email,
    userId: user.id,
    variables: {
      NAME: user.name,
      PRODUCT_NAME: 'New Feature'
    }
  })),
  metadata: {
    campaignId,
    campaignName: 'Product Launch 2024'
  }
});
```

#### Priority Notifications
```typescript
// Send urgent notification
const result = await notificationService.sendNotification({
  templateName: 'security_alert',
  type: 'EMAIL',
  recipient: 'admin@company.com',
  priority: 'URGENT',
  content: 'Security breach detected! Immediate action required.',
  variables: {
    ALERT_TYPE: 'Security Breach',
    SEVERITY: 'Critical'
  }
});
```

### 4. Integration Examples

#### Payment Success Notification
```typescript
// In your payment controller
async function handlePaymentSuccess(paymentData: any) {
  // Process payment...
  
  // Send confirmation email
  await notificationService.sendNotification({
    templateName: 'payment_success',
    type: 'EMAIL',
    recipient: paymentData.customerEmail,
    userId: paymentData.userId,
    variables: {
      ORDER_ID: paymentData.orderId,
      AMOUNT: paymentData.amount,
      PAYMENT_METHOD: paymentData.method
    }
  });
  
  // Send SMS confirmation
  await notificationService.sendNotification({
    templateName: 'payment_success_sms',
    type: 'SMS',
    recipient: paymentData.customerPhone,
    userId: paymentData.userId,
    variables: {
      ORDER_ID: paymentData.orderId,
      AMOUNT: paymentData.amount
    }
  });
}
```

#### User Registration Flow
```typescript
async function handleUserRegistration(userData: any) {
  // Create user account...
  
  // Send welcome email
  await notificationService.sendNotification({
    templateName: 'welcome_email',
    type: 'EMAIL',
    recipient: userData.email,
    userId: userData.id,
    variables: {
      NAME: userData.name,
      APP_NAME: 'MyApp',
      LOGIN_URL: `${process.env.APP_URL}/login`
    }
  });
  
  // Send verification email
  await notificationService.sendNotification({
    templateName: 'email_verification',
    type: 'EMAIL',
    recipient: userData.email,
    userId: userData.id,
    variables: {
      NAME: userData.name,
      VERIFICATION_LINK: `${process.env.APP_URL}/verify?token=${verificationToken}`
    }
  });
}
```

#### Subscription Management
```typescript
async function handleSubscriptionRenewal(subscriptionData: any) {
  // Process renewal...
  
  // Send renewal confirmation
  await notificationService.sendNotification({
    templateName: 'subscription_renewed',
    type: 'EMAIL',
    recipient: subscriptionData.userEmail,
    userId: subscriptionData.userId,
    variables: {
      PLAN_NAME: subscriptionData.planName,
      RENEWAL_DATE: subscriptionData.renewalDate,
      AMOUNT: subscriptionData.amount
    }
  });
  
  // Send payment reminder before next billing
  const reminderDate = new Date(subscriptionData.nextBillingDate);
  reminderDate.setDate(reminderDate.getDate() - 3); // 3 days before
  
  await notificationService.sendNotification({
    templateName: 'payment_reminder',
    type: 'EMAIL',
    recipient: subscriptionData.userEmail,
    userId: subscriptionData.userId,
    scheduledAt: reminderDate,
    variables: {
      PLAN_NAME: subscriptionData.planName,
      BILLING_DATE: subscriptionData.nextBillingDate,
      AMOUNT: subscriptionData.amount
    }
  });
}
```

## Configuration

### Environment Variables

```env
# SMS Provider (MSG91)
MSG91_API_KEY=your_msg91_api_key
MSG91_SENDER_ID=your_sender_id

# Email Provider (Nodemailer)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password

# Push Notifications (Firebase)
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_PRIVATE_KEY=your_private_key
FIREBASE_CLIENT_EMAIL=your_client_email

# Notification Service
NOTIFICATION_QUEUE_URL=redis://localhost:6379
NOTIFICATION_WORKER_COUNT=5
NOTIFICATION_RETRY_DELAY=300000 # 5 minutes
```

### Provider Configuration

#### SMS Provider (MSG91)
```typescript
// Configure in notification service
const smsConfig = {
  provider: 'MSG91',
  apiKey: process.env.MSG91_API_KEY,
  senderId: process.env.MSG91_SENDER_ID,
  templateId: 'your_template_id', // Optional
  retryAttempts: 3,
  retryDelay: 5000
};
```

#### Email Provider (Nodemailer)
```typescript
const emailConfig = {
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  },
  from: 'noreply@yourapp.com'
};
```

## Best Practices

### 1. Template Management
- Use descriptive template names
- Keep templates reusable and parameterized
- Version control your templates
- Test templates with various data scenarios

### 2. Performance Optimization
- Use bulk notifications for large campaigns
- Implement proper queuing for high-volume scenarios
- Cache frequently used templates
- Monitor delivery rates and optimize accordingly

### 3. User Experience
- Respect user preferences and quiet hours
- Provide clear unsubscribe options
- Use appropriate notification types for different scenarios
- Implement proper error handling and fallbacks

### 4. Security
- Validate all user inputs
- Sanitize template variables
- Implement rate limiting
- Log all notification activities for audit

### 5. Monitoring
- Track delivery success rates
- Monitor provider performance
- Set up alerts for delivery failures
- Analyze user engagement patterns

## Troubleshooting

### Common Issues

1. **Template Not Found**
   - Check template name spelling
   - Verify template is active
   - Ensure template type matches notification type

2. **Delivery Failures**
   - Check provider credentials
   - Verify recipient format (email, phone, device token)
   - Review provider error messages
   - Check rate limits

3. **Variable Substitution Issues**
   - Ensure all required variables are provided
   - Check variable name spelling
   - Verify variable format in template

4. **Scheduling Issues**
   - Check timezone settings
   - Verify scheduled date is in the future
   - Ensure notification hasn't expired

### Debug Mode

Enable debug logging:
```typescript
// In your environment
DEBUG=notification:*

// Or in code
console.log('Notification debug:', {
  template: templateName,
  recipient: recipient,
  variables: variables
});
```

## Testing

### Unit Tests
```typescript
describe('NotificationService', () => {
  it('should send email notification', async () => {
    const result = await notificationService.sendNotification({
      templateName: 'test_email',
      type: 'EMAIL',
      recipient: 'test@example.com',
      variables: { NAME: 'Test User' }
    });
    
    expect(result.success).toBe(true);
  });
});
```

### Integration Tests
```typescript
describe('Notification API', () => {
  it('should create template via API', async () => {
    const response = await request(app)
      .post('/api/v1/notifications/templates')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'test_template',
        type: 'EMAIL',
        category: 'AUTH',
        content: 'Hello {{NAME}}!'
      });
    
    expect(response.status).toBe(201);
  });
});
```

This comprehensive notification system provides enterprise-grade communication capabilities with full tracking, templating, and multi-channel support.
