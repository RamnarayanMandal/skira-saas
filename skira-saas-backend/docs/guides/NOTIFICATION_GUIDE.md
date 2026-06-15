# Notification System Implementation Guide

## Quick Start

### 1. Send a Simple Notification

```typescript
import { notificationService } from '../services/notification.service';

// Send email
await notificationService.sendNotification({
  templateName: 'welcome_email',
  type: 'EMAIL',
  recipient: 'user@example.com',
  userId: 'user_id',
  variables: { NAME: 'John', APP_NAME: 'MyApp' }
});

// Send SMS
await notificationService.sendNotification({
  templateName: 'otp_verification',
  type: 'SMS',
  recipient: '+1234567890',
  userId: 'user_id',
  variables: { OTP: '123456' }
});
```

### 2. Create a Template

```typescript
await notificationService.createTemplate({
  name: 'welcome_email',
  type: 'EMAIL',
  category: 'AUTH',
  subject: 'Welcome to {{APP_NAME}}, {{NAME}}!',
  content: 'Hi {{NAME}}, welcome to {{APP_NAME}}!',
  variables: ['NAME', 'APP_NAME'],
  createdBy: 'admin_id'
});
```

## API Endpoints

### Templates
- `POST /api/v1/notifications/templates` - Create template
- `GET /api/v1/notifications/templates` - List templates
- `PUT /api/v1/notifications/templates/:id` - Update template

### Send Notifications
- `POST /api/v1/notifications/send` - Send single notification
- `POST /api/v1/notifications/send-bulk` - Send bulk notifications

### History & Preferences
- `GET /api/v1/notifications/history` - Get notification history
- `GET /api/v1/notifications/preferences` - Get user preferences
- `PUT /api/v1/notifications/preferences` - Update preferences

## Database Models

### NotificationTemplate
- `name` - Template identifier
- `type` - SMS, EMAIL, PUSH, IN_APP
- `category` - AUTH, MARKETING, TRANSACTIONAL, SYSTEM, SUPPORT
- `content` - Template with {{VARIABLE}} placeholders
- `variables` - Array of required variables

### Notification
- `type` - Notification type
- `recipient` - Target (email, phone, device token)
- `status` - PENDING, SENT, DELIVERED, FAILED
- `variables` - Actual values for template
- `scheduledAt` - Future delivery time

### NotificationDelivery
- `provider` - MSG91, NODEMAILER, FCM
- `status` - Delivery status
- `providerMessageId` - External provider ID
- `cost` - Message cost

## Integration Examples

### Payment Success
```typescript
async function handlePaymentSuccess(payment: any) {
  await notificationService.sendNotification({
    templateName: 'payment_success',
    type: 'EMAIL',
    recipient: payment.customerEmail,
    variables: {
      ORDER_ID: payment.orderId,
      AMOUNT: payment.amount
    }
  });
}
```

### User Registration
```typescript
async function handleUserRegistration(user: any) {
  // Welcome email
  await notificationService.sendNotification({
    templateName: 'welcome_email',
    type: 'EMAIL',
    recipient: user.email,
    variables: { NAME: user.name }
  });
  
  // Verification email
  await notificationService.sendNotification({
    templateName: 'email_verification',
    type: 'EMAIL',
    recipient: user.email,
    variables: { VERIFICATION_LINK: verificationUrl }
  });
}
```

### Scheduled Reminders
```typescript
const reminderDate = new Date();
reminderDate.setDate(reminderDate.getDate() + 1);

await notificationService.sendNotification({
  templateName: 'meeting_reminder',
  type: 'EMAIL',
  recipient: 'user@example.com',
  scheduledAt: reminderDate,
  variables: { EVENT_NAME: 'Team Meeting' }
});
```

## Configuration

### Environment Variables
```env
# SMS (MSG91)
MSG91_API_KEY=your_key
MSG91_SENDER_ID=your_sender

# Email (SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_USER=your_email
SMTP_PASS=your_password

# Push (Firebase)
FIREBASE_PROJECT_ID=your_project
FIREBASE_PRIVATE_KEY=your_key
```

## Best Practices

1. **Use Templates** - Don't hardcode messages
2. **Validate Variables** - Ensure all required variables are provided
3. **Handle Errors** - Implement proper error handling
4. **Respect Preferences** - Check user notification settings
5. **Monitor Delivery** - Track success rates and failures
6. **Rate Limiting** - Implement proper rate limiting
7. **Testing** - Test templates with various data scenarios

## Common Issues

### Template Not Found
- Check template name spelling
- Verify template is active
- Ensure template type matches

### Delivery Failures
- Check provider credentials
- Verify recipient format
- Review error messages

### Variable Issues
- Provide all required variables
- Check variable name spelling
- Verify template syntax

## Testing

```typescript
// Unit test
it('should send email notification', async () => {
  const result = await notificationService.sendNotification({
    templateName: 'test_email',
    type: 'EMAIL',
    recipient: 'test@example.com',
    variables: { NAME: 'Test' }
  });
  expect(result.success).toBe(true);
});
```

This notification system supports SMS, Email, Push notifications with templating, scheduling, delivery tracking, and user preferences.
