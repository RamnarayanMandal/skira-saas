# Email System Implementation with AWS SES Support

## Overview

This document describes the comprehensive email system implementation for the Skira Enterprise Backend, featuring AWS SES integration, centralized template management, and organization invitation flow.

## Features

### 🚀 Core Features
- **AWS SES Integration**: Full support for Amazon Simple Email Service
- **Template Management**: Centralized email template system with variable substitution
- **Organization Invitations**: Complete invitation flow with email notifications
- **Rate Limiting**: Built-in rate limiting and connection pooling
- **Error Handling**: Comprehensive error handling and logging
- **Analytics**: Email delivery statistics and tracking

### 📧 Email Capabilities
- HTML and plain text email support
- Template variable processing
- Bulk email sending with rate limiting
- Attachment support
- Priority-based sending
- Delivery tracking and analytics

## Architecture

### Components

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Email Service │    │ Template Service │    │ Invitation      │
│   (AWS SES)     │    │ (Centralized)    │    │ Service         │
└─────────────────┘    └──────────────────┘    └─────────────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
                    ┌──────────────────┐
                    │   Notification   │
                    │   Service        │
                    └──────────────────┘
```

### Database Schema

#### Email Templates
```sql
CREATE TABLE notification_templates (
  id VARCHAR PRIMARY KEY,
  name VARCHAR NOT NULL,
  type VARCHAR NOT NULL, -- EMAIL, SMS, PUSH
  category VARCHAR NOT NULL, -- AUTH, TRANSACTIONAL, MARKETING, SYSTEM, SUPPORT
  subject VARCHAR,
  content TEXT NOT NULL,
  variables TEXT[] DEFAULT '{}',
  is_active BOOLEAN DEFAULT true,
  organization_id VARCHAR,
  created_by VARCHAR NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### Organization Invitations
```sql
CREATE TABLE organization_invitations (
  id VARCHAR PRIMARY KEY,
  email VARCHAR NOT NULL,
  organization_id VARCHAR NOT NULL,
  inviter_id VARCHAR NOT NULL,
  token VARCHAR UNIQUE NOT NULL,
  role VARCHAR DEFAULT 'MEMBER',
  permissions TEXT[] DEFAULT '{}',
  message TEXT,
  status VARCHAR DEFAULT 'PENDING',
  expires_at TIMESTAMP NOT NULL,
  accepted_at TIMESTAMP,
  accepted_by VARCHAR,
  cancelled_at TIMESTAMP,
  cancelled_by VARCHAR,
  resent_at TIMESTAMP,
  resent_by VARCHAR,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

## Configuration

### Environment Variables

```bash
# AWS SES Configuration
SMTP_HOST=email-smtp.ap-south-1.amazonaws.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=AKIA47CRX3PY3LE63RO4
SMTP_PASS=BBBORoAhbUAncNBYggTAqwOttpWRWhGkt0C84SOJJDIU

# Email Configuration
EMAIL_FROM_NAME=Skira Enterprise
EMAIL_FROM_ADDRESS=noreply@skira.tech

# AWS SES Advanced Configuration
AWS_SES_REGION=ap-south-1
AWS_SES_CONFIGURATION_SET=
AWS_SES_SOURCE_ARN=

# Email Rate Limiting
EMAIL_RATE_LIMIT_PER_SECOND=14
EMAIL_MAX_CONNECTIONS=5
EMAIL_MAX_MESSAGES=100
```

### AWS SES Setup

1. **Create SES Identity**:
   ```bash
   aws ses verify-email-identity --email-address noreply@skira.tech
   ```

2. **Create SMTP Credentials**:
   - Go to AWS SES Console
   - Navigate to SMTP Settings
   - Create SMTP credentials
   - Use the provided SMTP endpoint and credentials

3. **Configure Sending Limits**:
   - Request production access if needed
   - Set up sending quotas and limits

## API Endpoints

### Email Templates

#### Create Template
```http
POST /api/v1/email-templates
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "welcome_email",
  "subject": "Welcome to {{ORGANIZATION_NAME}}",
  "htmlContent": "<h1>Welcome {{USER_NAME}}!</h1>",
  "textContent": "Welcome {{USER_NAME}}!",
  "variables": ["USER_NAME", "ORGANIZATION_NAME"],
  "category": "AUTH",
  "description": "Welcome email for new users"
}
```

#### Get Templates
```http
GET /api/v1/email-templates?category=AUTH&isActive=true&limit=10
Authorization: Bearer <token>
```

#### Update Template
```http
PUT /api/v1/email-templates/{templateId}
Authorization: Bearer <token>
Content-Type: application/json

{
  "subject": "Updated Welcome to {{ORGANIZATION_NAME}}",
  "htmlContent": "<h1>Updated Welcome {{USER_NAME}}!</h1>"
}
```

#### Process Template
```http
POST /api/v1/email-templates/{templateName}/process
Authorization: Bearer <token>
Content-Type: application/json

{
  "variables": {
    "USER_NAME": "John Doe",
    "ORGANIZATION_NAME": "Acme Corp"
  }
}
```

### Organization Invitations

#### Send Invitation
```http
POST /api/v1/organizations/invitations
Authorization: Bearer <token>
Content-Type: application/json

{
  "email": "john.doe@example.com",
  "role": "MEMBER",
  "permissions": ["read:projects", "write:workflows"],
  "expiresInHours": 72,
  "message": "Welcome to our team!"
}
```

#### Accept Invitation (Public)
```http
POST /api/v1/invitations/{token}/accept
Content-Type: application/json

{
  "userData": {
    "fullName": "John Doe",
    "mobile": "+1234567890",
    "password": "securepassword123"
  }
}
```

#### Get Invitation Details (Public)
```http
GET /api/v1/invitations/{token}
```

#### Get Organization Invitations
```http
GET /api/v1/organizations/invitations?status=PENDING&limit=10
Authorization: Bearer <token>
```

#### Cancel Invitation
```http
POST /api/v1/organizations/invitations/{invitationId}/cancel
Authorization: Bearer <token>
```

#### Resend Invitation
```http
POST /api/v1/organizations/invitations/{invitationId}/resend
Authorization: Bearer <token>
```

## Usage Examples

### Sending Organization Invitation

```typescript
import { organizationInvitationService } from '../services/organization-invitation.service';

// Send invitation
const result = await organizationInvitationService.sendInvitation({
  email: 'john.doe@example.com',
  organizationId: 'org_123',
  inviterId: 'user_456',
  role: 'MEMBER',
  permissions: ['read:projects'],
  expiresInHours: 72,
  message: 'Welcome to our team!'
});

if (result.success) {
  console.log('Invitation sent:', result.invitationUrl);
}
```

### Creating Email Template

```typescript
import { emailTemplateService } from '../services/email-template.service';

// Create template
const result = await emailTemplateService.createTemplate({
  name: 'welcome_email',
  subject: 'Welcome to {{ORGANIZATION_NAME}}',
  htmlContent: `
    <h1>Welcome {{USER_NAME}}!</h1>
    <p>You've been invited to join {{ORGANIZATION_NAME}}.</p>
  `,
  textContent: 'Welcome {{USER_NAME}}! You\'ve been invited to join {{ORGANIZATION_NAME}}.',
  variables: ['USER_NAME', 'ORGANIZATION_NAME'],
  category: 'AUTH',
  createdBy: 'user_123'
});
```

### Sending Email with Template

```typescript
import { emailService } from '../services/email.service';

// Send email with template
const result = await emailService.sendHtmlEmail({
  to: 'user@example.com',
  subject: 'Welcome to Skira',
  html: '<h1>Welcome!</h1>',
  templateData: {
    USER_NAME: 'John Doe',
    ORGANIZATION_NAME: 'Acme Corp'
  },
  organizationId: 'org_123',
  userId: 'user_456'
});
```

## Template Variables

### Predefined Variables

| Variable | Description | Type | Required |
|----------|-------------|------|----------|
| `USER_NAME` | Full name of the user | string | Yes |
| `USER_EMAIL` | Email address of the user | string | Yes |
| `ORGANIZATION_NAME` | Name of the organization | string | Yes |
| `ORGANIZATION_ID` | Unique identifier of the organization | string | No |
| `INVITER_NAME` | Name of the person sending the invitation | string | No |
| `INVITATION_URL` | URL for accepting the invitation | url | No |
| `EXPIRES_AT` | Expiration date of the invitation | date | No |
| `CURRENT_DATE` | Current date | date | No |
| `SITE_URL` | Main website URL | url | No |
| `SUPPORT_EMAIL` | Support email address | string | No |

### Custom Variables

You can define custom variables in your templates:

```html
<h1>Welcome {{USER_NAME}}!</h1>
<p>Your project: {{PROJECT_NAME}}</p>
<p>Due date: {{DUE_DATE}}</p>
```

Variables used in templates must be declared in the `variables` array:

```typescript
{
  name: 'project_notification',
  variables: ['USER_NAME', 'PROJECT_NAME', 'DUE_DATE'],
  // ...
}
```

## Email Templates

### Built-in Templates

#### Organization Invitation
- **Name**: `organization_invitation`
- **Category**: AUTH
- **Variables**: `ORGANIZATION_NAME`, `INVITER_NAME`, `INVITATION_URL`, `EXPIRES_AT`
- **Features**: Professional HTML design, call-to-action button, expiration notice

#### Welcome Email
- **Name**: `welcome_organization_member`
- **Category**: AUTH
- **Variables**: `USER_NAME`, `ORGANIZATION_NAME`, `LOGIN_URL`, `DASHBOARD_URL`
- **Features**: Welcome message, feature highlights, getting started guide

### Creating Custom Templates

```typescript
const customTemplate = {
  name: 'custom_notification',
  subject: '{{EVENT_TYPE}} - {{ORGANIZATION_NAME}}',
  htmlContent: `
    <div style="font-family: Arial, sans-serif;">
      <h2>{{EVENT_TYPE}}</h2>
      <p>Hello {{USER_NAME}},</p>
      <p>{{MESSAGE}}</p>
      <a href="{{ACTION_URL}}" style="background: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
        {{ACTION_TEXT}}
      </a>
    </div>
  `,
  variables: ['EVENT_TYPE', 'ORGANIZATION_NAME', 'USER_NAME', 'MESSAGE', 'ACTION_URL', 'ACTION_TEXT'],
  category: 'SYSTEM'
};
```

## Security Features

### Rate Limiting
- **SMTP Rate Limit**: 14 emails per second
- **Connection Pooling**: Maximum 5 concurrent connections
- **Bulk Email Throttling**: Configurable delays between batches

### Authentication & Authorization
- **JWT Token Required**: All template management endpoints
- **RBAC Protection**: Admin/Manager roles for template creation
- **Organization Scoping**: Templates scoped to organization

### Data Protection
- **Email Validation**: All email addresses validated before sending
- **Token Security**: Secure invitation tokens (32-byte random)
- **Audit Logging**: All email activities logged

## Monitoring & Analytics

### Email Statistics
```typescript
// Get template statistics
const stats = await emailTemplateService.getTemplateStats(templateId);

// Get invitation statistics
const invitationStats = await organizationInvitationService.getInvitationStats();
```

### Delivery Tracking
- **Message IDs**: AWS SES message IDs for tracking
- **Delivery Status**: Success/failure tracking
- **Error Codes**: Detailed error information
- **Cost Tracking**: Email delivery costs

### Logging
```typescript
// Email sent successfully
logger.info('Email sent successfully', {
  messageId: info.messageId,
  to: request.to,
  subject: request.subject,
  provider: 'AWS_SES',
  deliveryTime: 1500,
  organizationId: request.organizationId,
  userId: request.userId,
});
```

## Error Handling

### Common Error Codes
- `SMTP_NOT_CONFIGURED`: SMTP credentials missing
- `INVALID_EMAIL_ADDRESSES`: Invalid email format
- `SMTP_ERROR`: SMTP connection/sending error
- `TEMPLATE_NOT_FOUND`: Email template not found
- `MISSING_VARIABLES`: Required template variables missing

### Error Response Format
```json
{
  "success": false,
  "message": "Failed to send email",
  "error": {
    "code": "SMTP_ERROR",
    "details": "Connection timeout"
  }
}
```

## Testing

### Email Service Testing
```typescript
// Test SMTP connection
const verification = await emailService.verifyConnection();
console.log('SMTP Status:', verification.success);

// Test email sending
const result = await emailService.sendEmail({
  to: 'test@example.com',
  subject: 'Test Email',
  content: 'This is a test email'
});
```

### Template Testing
```typescript
// Test template processing
const processed = await emailTemplateService.processTemplate(
  'welcome_email',
  { USER_NAME: 'Test User', ORGANIZATION_NAME: 'Test Org' }
);
console.log('Processed template:', processed);
```

## Deployment

### Prerequisites
1. AWS SES configured and verified
2. SMTP credentials generated
3. Environment variables set
4. Database migrations run

### Database Migration
```bash
# Run Prisma migrations
npx prisma migrate dev --name add_organization_invitations

# Seed email templates
npm run seed:templates
```

### Health Check
```bash
# Check email service status
curl -X GET /api/v1/health/email \
  -H "Authorization: Bearer <token>"
```

## Troubleshooting

### Common Issues

#### SMTP Connection Failed
- Verify SMTP credentials
- Check network connectivity
- Ensure AWS SES is in correct region

#### Template Variables Not Replaced
- Check variable names match exactly
- Ensure variables are declared in template
- Verify variable values are provided

#### Invitation Token Invalid
- Check token expiration
- Verify token format
- Ensure invitation status is PENDING

### Debug Mode
```typescript
// Enable debug logging
logger.setLevel('debug');

// Test email with debug info
const result = await emailService.sendEmail({
  to: 'debug@example.com',
  subject: 'Debug Email',
  content: 'Debug content'
});
console.log('Debug result:', result);
```

## Performance Optimization

### Connection Pooling
- **Max Connections**: 5 concurrent SMTP connections
- **Connection Reuse**: Connections reused for multiple emails
- **Auto-reconnect**: Automatic reconnection on failure

### Rate Limiting
- **Per-second Limit**: 14 emails per second (AWS SES limit)
- **Bulk Processing**: Configurable batch sizes and delays
- **Queue Management**: Automatic retry and error handling

### Caching
- **Template Caching**: Templates cached in memory
- **Variable Caching**: Frequently used variables cached
- **Connection Caching**: SMTP connections cached

## Future Enhancements

### Planned Features
- **Email Scheduling**: Send emails at specific times
- **A/B Testing**: Template version testing
- **Advanced Analytics**: Detailed email engagement metrics
- **Webhook Integration**: Real-time delivery notifications
- **Template Editor**: Visual template builder
- **Email Campaigns**: Bulk email campaign management

### Integration Opportunities
- **Marketing Automation**: Integration with marketing tools
- **CRM Integration**: Customer relationship management
- **Analytics Platforms**: Advanced email analytics
- **Compliance Tools**: GDPR and CAN-SPAM compliance

## Support

For technical support or questions about the email system:

- **Documentation**: Check this document and API documentation
- **Logs**: Review application logs for detailed error information
- **Monitoring**: Use health check endpoints for system status
- **Testing**: Use test endpoints for validation

---

**Last Updated**: December 2024  
**Version**: 1.0.0  
**Maintainer**: Skira Development Team
