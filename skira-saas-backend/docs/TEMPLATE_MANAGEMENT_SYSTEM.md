# 📋 Template Management System

## Overview

The Skira Enterprise Backend includes a comprehensive template management system that stores all SMS and email templates in the database. This system provides centralized management, versioning, and integration with external providers like MSG91 for SMS delivery.

## 🏗️ Architecture

### Database Schema

The template system uses the `NotificationTemplate` model with the following key fields:

```sql
model NotificationTemplate {
  id             String           @id @default(cuid())
  name           String           // Template identifier (e.g., "otp_verification")
  type           NotificationType // SMS, EMAIL, PUSH
  category       TemplateCategory // AUTH, MARKETING, TRANSACTIONAL, etc.
  subject        String?          // Email subject line
  content        String           // Template content with placeholders
  variables      Json             // Required variables array
  isActive       Boolean          @default(true)
  version        Int              @default(1)
  externalId     String?          // External provider template ID (e.g., MSG91)
  metadata       Json             // Provider-specific configuration
  createdBy      String           // Template creator
  organizationId String?          // Organization ownership
  createdAt      DateTime         @default(now())
  updatedAt      DateTime         @updatedAt
}
```

### Key Features

- **Database-Driven**: All templates stored in PostgreSQL
- **Provider Integration**: Support for MSG91, SMTP, and other providers
- **Versioning**: Template version control
- **Variable Processing**: Dynamic content replacement
- **Organization Scoping**: Multi-tenant template management
- **Active/Inactive States**: Template lifecycle management

## 📱 SMS Templates

### MSG91 Integration

SMS templates are integrated with MSG91 using template IDs. The system supports:

- **Template ID Mapping**: `66fbafe9d6fc055a25456d42` for OTP verification
- **Variable Mapping**: Automatic conversion to MSG91 format (var1, var2, etc.)
- **Fallback Support**: Custom messages when no template ID is available

### Available SMS Templates

| Template Name | Category | Variables | MSG91 Template ID | Status |
|---------------|----------|-----------|-------------------|---------|
| `otp_verification` | AUTH | OTP, EXPIRY | `66fbafe9d6fc055a25456d42` | ✅ Active |
| `password_reset_otp` | AUTH | OTP, EXPIRY | `66fbafe9d6fc055a25456d42` | ✅ Active |
| `welcome_sms` | AUTH | None | Custom message | ✅ Active |
| `order_shipped` | TRANSACTIONAL | ORDER_ID, DELIVERY_DATE, TRACKING_URL | Custom message | ✅ Active |
| `payment_confirmation` | TRANSACTIONAL | AMOUNT, ORDER_ID | Custom message | ✅ Active |
| `security_alert` | SYSTEM | LOCATION, TIME | Custom message | ✅ Active |
| `support_ticket_resolved` | SUPPORT | TICKET_ID, FEEDBACK_URL | Custom message | ✅ Active |

### SMS Template Usage

```typescript
// Using the SMS service with database templates
const smsService = new SmsService();

// Send OTP using database template
await smsService.sendSmsWithTemplate({
  templateName: 'otp_verification',
  mobileNumber: '+919876543210',
  variables: {
    OTP: '123456',
    EXPIRY: 5
  }
});
```

## 📧 Email Templates

### SMTP Integration

Email templates use SMTP/SES for delivery with:

- **HTML Support**: Rich email templates with styling
- **Variable Processing**: Dynamic content replacement
- **Multi-format**: HTML and plain text support

### Available Email Templates

| Template Name | Category | Variables | Status |
|---------------|----------|-----------|---------|
| `organization_invitation` | AUTH | ORGANIZATION_NAME, INVITER_NAME, INVITATION_URL, EXPIRES_AT | ✅ Active |
| `welcome_organization_member` | AUTH | USER_NAME, ORGANIZATION_NAME, LOGIN_URL, DASHBOARD_URL | ✅ Active |
| `welcome_email` | AUTH | NAME, EMAIL | ✅ Active |
| `order_confirmation` | TRANSACTIONAL | CUSTOMER_NAME, ORDER_ID, AMOUNT, DELIVERY_DATE | ✅ Active |
| `system_maintenance` | SYSTEM | NAME, DATE, START_TIME, END_TIME, DURATION | ✅ Active |
| `support_ticket_created` | SUPPORT | CUSTOMER_NAME, TICKET_ID, TICKET_SUBJECT, PRIORITY, STATUS, RESPONSE_TIME, TICKET_URL | ✅ Active |
| `promotional_offer` | MARKETING | NAME, DISCOUNT, PRODUCT_CATEGORY, EXPIRY_DATE, PROMO_CODE, SHOP_URL, UNSUBSCRIBE_URL | ❌ Inactive |
| `newsletter` | MARKETING | NAME, WEEK_DATE, CONTENT_SECTION_1, CONTENT_SECTION_2, CONTENT_SECTION_3, PREFERENCES_URL, UNSUBSCRIBE_URL | ❌ Inactive |

### Email Template Usage

```typescript
// Using the email service with database templates
const emailService = new EmailService();

// Send organization invitation
await emailService.sendOrganizationInvitation({
  to: 'user@example.com',
  organizationName: 'Acme Corp',
  inviterName: 'John Doe',
  invitationToken: 'token123',
  invitationUrl: 'https://app.skira.com/invite/token123',
  expiresAt: new Date('2024-12-31'),
  organizationId: 'org123',
  inviterId: 'user123'
});
```

## 🛠️ Template Management Script

### Installation

The template management system includes a comprehensive CLI script:

```bash
# List all templates
bun run scripts/manage-templates.ts list

# Create master templates
bun run scripts/manage-templates.ts create

# Test template with variables
bun run scripts/manage-templates.ts test otp_verification SMS OTP=123456 EXPIRY=5

# Update MSG91 template ID
bun run scripts/manage-templates.ts update-msg91 otp_verification 66fbafe9d6fc055a25456d42
```

### Script Features

- **Template CRUD**: Create, read, update, delete templates
- **Variable Testing**: Test templates with sample data
- **Provider Management**: Update external provider IDs
- **Bulk Operations**: Manage multiple templates at once
- **Validation**: Template syntax and variable validation

## 🔧 Configuration

### Environment Variables

```bash
# MSG91 Configuration
MSG91_AUTH_KEY=your-msg91-auth-key
MSG91_TEMPLATE_ID=66fbafe9d6fc055a25456d42
MSG91_SENDER_ID=MSGIND
MSG91_BASE_URL=https://api.msg91.com/api/v5

# SMTP Configuration
SMTP_HOST=email-smtp.ap-south-1.amazonaws.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-smtp-username
SMTP_PASS=your-smtp-password
EMAIL_FROM_NAME=Skira Enterprise
EMAIL_FROM_ADDRESS=noreply@skira.tech
```

### Database Seeding

Templates are automatically seeded during database initialization:

```bash
# Run database seeding
bun run prisma/seed.ts

# Or run template seeding specifically
bun run prisma/seeds/notification-templates.seed.ts
```

## 📊 Template Categories

### AUTH Templates
- User authentication and verification
- Password reset and account activation
- Organization invitations and member onboarding

### TRANSACTIONAL Templates
- Order confirmations and shipping updates
- Payment confirmations and receipts
- Service notifications and updates

### SYSTEM Templates
- Maintenance notifications
- Security alerts and login notifications
- System status updates

### SUPPORT Templates
- Support ticket creation and resolution
- Customer service communications
- Feedback and survey requests

### MARKETING Templates
- Promotional offers and campaigns
- Newsletter and content updates
- Product announcements

## 🔄 Template Variables

### Variable Format
Templates use `{{VARIABLE_NAME}}` format for dynamic content:

```typescript
// Template content
"Your verification code is {{OTP}}. Valid for {{EXPIRY}} minutes."

// Variables object
{
  OTP: "123456",
  EXPIRY: 5
}

// Processed result
"Your verification code is 123456. Valid for 5 minutes."
```

### Common Variables

| Variable | Type | Description | Example |
|----------|------|-------------|---------|
| `OTP` | String | One-time password | "123456" |
| `EXPIRY` | Number | Expiration time in minutes | 5 |
| `NAME` | String | User's full name | "John Doe" |
| `EMAIL` | String | User's email address | "john@example.com" |
| `ORGANIZATION_NAME` | String | Organization name | "Acme Corp" |
| `ORDER_ID` | String | Order identifier | "ORD-12345" |
| `AMOUNT` | String | Payment amount | "₹999" |
| `LOCATION` | String | Login location | "Mumbai, India" |
| `TIME` | String | Event timestamp | "2024-01-15 14:30" |

## 🔐 Security Considerations

### Template Security
- **Input Validation**: All template variables are validated
- **SQL Injection Prevention**: Variables are properly escaped
- **XSS Prevention**: HTML content is sanitized
- **Access Control**: Templates are organization-scoped

### Provider Security
- **API Key Management**: Secure storage of provider credentials
- **Rate Limiting**: Built-in rate limiting for SMS/email sending
- **Error Handling**: Graceful failure handling
- **Audit Logging**: All template usage is logged

## 📈 Monitoring and Analytics

### Template Statistics
The system tracks template usage through the `NotificationStatistics` model:

```sql
model NotificationStatistics {
  id         String               @id @default(cuid())
  date       DateTime             @db.Date
  templateId String?
  type       NotificationType
  provider   NotificationProvider
  totalSent      Int @default(0)
  totalDelivered Int @default(0)
  totalFailed    Int @default(0)
  totalRead      Int @default(0)
  totalClicked   Int @default(0)
  totalCost      Decimal @default(0)
  avgDeliveryTime Int?
}
```

### Key Metrics
- **Delivery Rates**: Success/failure rates by template
- **Cost Tracking**: Per-message costs by provider
- **Performance**: Average delivery times
- **Engagement**: Read and click-through rates

## 🚀 Best Practices

### Template Design
1. **Keep it Simple**: Use clear, concise language
2. **Variable Naming**: Use descriptive variable names
3. **Fallback Content**: Provide default values for optional variables
4. **Mobile Optimization**: Ensure SMS templates fit within limits
5. **Brand Consistency**: Maintain consistent tone and branding

### Performance Optimization
1. **Template Caching**: Frequently used templates are cached
2. **Batch Processing**: Send multiple notifications efficiently
3. **Rate Limiting**: Respect provider rate limits
4. **Error Handling**: Implement retry logic for failed deliveries

### Maintenance
1. **Regular Updates**: Keep templates current and relevant
2. **A/B Testing**: Test different template variations
3. **Analytics Review**: Monitor template performance metrics
4. **Provider Updates**: Stay updated with provider changes

## 🔧 Troubleshooting

### Common Issues

#### Template Not Found
```bash
# Check if template exists
bun run scripts/manage-templates.ts list

# Verify template name and type
bun run scripts/manage-templates.ts test template_name SMS
```

#### MSG91 Integration Issues
```bash
# Verify template ID
bun run scripts/manage-templates.ts update-msg91 otp_verification 66fbafe9d6fc055a25456d42

# Check MSG91 credentials
echo $MSG91_AUTH_KEY
echo $MSG91_TEMPLATE_ID
```

#### Email Delivery Issues
```bash
# Test SMTP connection
bun run scripts/test-smtp.ts

# Verify email configuration
echo $SMTP_HOST
echo $SMTP_USER
```

### Debug Mode
Enable debug logging for detailed troubleshooting:

```bash
# Set debug environment variable
export DEBUG=skira:templates

# Run with debug output
bun run scripts/manage-templates.ts test otp_verification SMS OTP=123456 EXPIRY=5
```

## 📚 API Reference

### Template Service Methods

```typescript
class TemplateService {
  // Get template by name and type
  async getTemplate(name: string, type: NotificationType): Promise<Template>
  
  // Process template with variables
  async processTemplate(template: Template, variables: Record<string, any>): Promise<string>
  
  // Send SMS using template
  async sendSmsWithTemplate(request: SmsTemplateRequest): Promise<SmsResponse>
  
  // Send email using template
  async sendEmailWithTemplate(request: EmailTemplateRequest): Promise<EmailResponse>
}
```

### Database Queries

```typescript
// Get active SMS templates
const smsTemplates = await prisma.notificationTemplate.findMany({
  where: {
    type: 'SMS',
    isActive: true
  }
});

// Get template with MSG91 integration
const otpTemplate = await prisma.notificationTemplate.findFirst({
  where: {
    name: 'otp_verification',
    type: 'SMS',
    isActive: true
  }
});
```

## 🎯 Conclusion

The Skira Enterprise Backend template management system provides a robust, scalable solution for managing all notification templates. With database-driven storage, provider integration, and comprehensive tooling, it ensures reliable and maintainable notification delivery across all channels.

For additional support or questions, refer to the API documentation or contact the development team.
