# SMS Template Management System

## Overview

The SMS Template Management System provides a centralized solution for managing SMS templates and sending messages through MSG91 integration. This system supports variable replacement, template versioning, delivery tracking, and comprehensive analytics.

## Features

✅ **Template Management**: Create, update, delete, and list SMS templates  
✅ **Variable Replacement**: Dynamic content with `##variable##` placeholders  
✅ **MSG91 Integration**: Direct integration with MSG91 SMS service  
✅ **Centralized Configuration**: Project-level template management  
✅ **Delivery Tracking**: Log all SMS notifications to database  
✅ **Rate Limiting**: Built-in protection against SMS abuse  
✅ **Analytics**: Template performance and delivery statistics  
✅ **Multi-tenant Support**: Organization and team-level templates  
✅ **Default OTP Template**: Pre-configured OTP template for quick use  

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                  SMS Template System                        │
├─────────────────────────────────────────────────────────────┤
│  Controllers  │  Routes  │  Services  │  Database  │  MSG91 │
├─────────────────────────────────────────────────────────────┤
│ ┌─────────────┐ ┌──────┐ ┌──────────┐ ┌────────┐ ┌──────────┐│
│ │SMS Template │ │ REST │ │SMS       │ │Prisma  │ │MSG91 API ││
│ │Controller   │◄┤ API  ├─┤Template  ├─┤ORM     ├─┤Service   ││
│ │             │ │      │ │Service   │ │        │ │          ││
│ └─────────────┘ └──────┘ └──────────┘ └────────┘ └──────────┘│
├─────────────────────────────────────────────────────────────┤
│              ┌──────────────────────────────────┐             │
│              │    Rate Limiting & Security     │             │
│              └──────────────────────────────────┘             │
└─────────────────────────────────────────────────────────────┘
```

## Quick Start

### 1. Environment Configuration

```bash
# MSG91 Configuration (.env)
MSG91_AUTH_KEY="your_msg91_auth_key_here"
MSG91_TEMPLATE_ID="66fbafe9d6fc055a25456d42"
MSG91_SENDER_ID="MSGIND"
MSG91_BASE_URL="https://api.msg91.com/api/v5"
```

### 2. Send OTP Message (Quick Start)

```typescript
import { SMSTemplateService } from './services/sms-template.service';

const smsService = new SMSTemplateService();

// Send OTP using default template
const result = await smsService.sendOTPMessage(
  '+919876543210',  // Mobile number
  '123456',         // OTP code
  'org_123'         // Organization ID (optional)
);

console.log(result);
// { success: true, messageId: "...", message: "OTP sent successfully" }
```

### 3. Send Custom Template Message

```typescript
const result = await smsService.sendTemplateMessage({
  templateName: 'OTP Login Template',
  mobile: '+919876543210',
  variables: [
    { key: 'var1', value: '123456', type: 'otp' }
  ],
  organizationId: 'org_123'
});
```

## API Endpoints

### Authentication Required
All endpoints require Bearer token authentication.

```
Authorization: Bearer <your-jwt-token>
```

### Available Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/sms-templates/send` | Send SMS using template |
| `POST` | `/api/sms-templates/send-otp` | Send OTP using default template |
| `GET` | `/api/sms-templates` | List SMS templates |
| `POST` | `/api/sms-templates` | Create new SMS template |
| `PUT` | `/api/sms-templates/:id` | Update SMS template |
| `DELETE` | `/api/sms-templates/:id` | Delete SMS template |
| `GET` | `/api/sms-templates/:id/stats` | Get template statistics |

## Template Variables

### Variable Format
Use `##variableName##` format in template content:

```
"Your OTP for logging into Connect is ##var1##. Use this code to access your account securely."
```

### Variable Types
- `string`: Regular text content
- `number`: Numeric values
- `date`: Date/time values
- `otp`: OTP codes (special handling)

### Example Variable Configuration

```typescript
const variables = [
  { key: 'var1', value: '123456', type: 'otp' },
  { key: 'name', value: 'John Doe', type: 'string' },
  { key: 'amount', value: '₹1,200', type: 'string' },
  { key: 'date', value: '2024-01-15', type: 'date' }
];
```

## Default Templates

### OTP Login Template
- **Template ID**: `66fbafe9d6fc055a25456d42`
- **Content**: `"Your OTP for logging into Connect is ##var1##. Use this code to access your account securely."`
- **Variables**: `["var1"]`
- **Category**: `AUTH`

This template is automatically available and doesn't need to be created.

## Usage Examples

### 1. Send OTP Message

```bash
curl -X POST http://localhost:3000/api/sms-templates/send-otp \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "mobile": "+919876543210",
    "otpCode": "123456",
    "organizationId": "org_123"
  }'
```

### 2. Send Custom Template Message

```bash
curl -X POST http://localhost:3000/api/sms-templates/send \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "templateName": "OTP Login Template",
    "mobile": "+919876543210",
    "variables": [
      {"key": "var1", "value": "123456", "type": "otp"}
    ],
    "organizationId": "org_123"
  }'
```

### 3. Create New Template

```bash
curl -X POST http://localhost:3000/api/sms-templates \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Welcome Message",
    "content": "Welcome to ##platform##, ##name##! Your account is ready.",
    "variables": ["platform", "name"],
    "msg91TemplateId": "your_msg91_template_id",
    "organizationId": "org_123"
  }'
```

### 4. List Templates

```bash
curl -X GET http://localhost:3000/api/sms-templates \
  -H "Authorization: Bearer <token>"
```

### 5. Get Template Statistics

```bash
curl -X GET http://localhost:3000/api/sms-templates/template_id/stats?days=30 \
  -H "Authorization: Bearer <token>"
```

## Rate Limiting

The system implements rate limiting to prevent SMS abuse:

- **OTP Messages**: 5 requests per 15 minutes per IP
- **Custom Messages**: 3 requests per 15 minutes per IP
- **Template Operations**: Standard API rate limits

## Database Schema

### NotificationTemplate Model

```prisma
model NotificationTemplate {
  id             String           @id @default(cuid())
  name           String
  type           NotificationType // SMS, EMAIL, PUSH
  category       TemplateCategory // AUTH, MARKETING, TRANSACTIONAL
  subject        String?
  content        String
  variables      Json            // ["var1", "var2"]
  isActive       Boolean         @default(true)
  version        Int             @default(1)
  createdBy      String
  teamId         String?
  organizationId String?
  createdAt      DateTime        @default(now())
  updatedAt      DateTime        @updatedAt
}
```

### Notification Model

```prisma
model Notification {
  id             String  @id @default(cuid())
  templateId     String?
  userId         String?
  teamId         String?
  organizationId String?
  type           NotificationType
  channel        String
  recipient      String
  subject        String?
  content        String
  status         NotificationStatus
  metadata       Json?
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt
}
```

## Error Handling

### Common Error Responses

```json
{
  "success": false,
  "message": "Error description",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### Error Codes
- `400` - Bad Request (missing required fields)
- `401` - Unauthorized (invalid token)
- `429` - Too Many Requests (rate limit exceeded)
- `500` - Internal Server Error

### Validation Errors

```json
{
  "success": false,
  "message": "Mobile number is required"
}
```

## Security Features

### Authentication
- JWT token required for all endpoints
- User context tracking for audit logs

### Rate Limiting
- IP-based rate limiting for SMS operations
- Progressive delays for repeated failures

### Input Validation
- Mobile number format validation
- Template variable validation
- Content sanitization

### Audit Logging
- All SMS sends logged to database
- Template operations tracked
- User attribution for all actions

## Performance Considerations

### Optimization Tips

1. **Template Caching**: Templates are cached in memory for faster access
2. **Variable Processing**: Variables are processed efficiently with regex replacement
3. **Database Indexing**: Proper indexes on frequently queried fields
4. **Rate Limiting**: Prevents system overload

### Monitoring

- Track template success rates
- Monitor SMS delivery status
- Alert on high failure rates
- Performance metrics collection

## Troubleshooting

### Common Issues

#### 1. SMS Not Sending
```bash
# Check MSG91 configuration
echo $MSG91_AUTH_KEY
echo $MSG91_TEMPLATE_ID

# Verify template exists
curl -X GET http://localhost:3000/api/sms-templates
```

#### 2. Template Variables Not Replaced
- Ensure variable format uses `##variableName##`
- Check variable key matches exactly
- Verify variable is included in variables array

#### 3. Rate Limit Errors
- Wait for rate limit window to reset
- Check if IP is making too many requests
- Consider implementing user-specific rate limits

#### 4. Database Connection Issues
```bash
# Check database connection
npx prisma db push
npx prisma generate
```

## Contributing

### Adding New Features

1. **New Template Types**: Add to `TemplateCategory` enum
2. **New Variables**: Extend variable validation
3. **New MSG91 Features**: Update SMS service integration
4. **New Analytics**: Add to statistics methods

### Testing

```bash
# Run tests
npm test

# Test SMS functionality
npm run test:sms

# Test template operations
npm run test:templates
```

## License

This SMS Template Management System is part of the Skira Enterprise Backend API.

---

**Built with ❤️ by the Skira Team**

For support, contact: support@skira.com
