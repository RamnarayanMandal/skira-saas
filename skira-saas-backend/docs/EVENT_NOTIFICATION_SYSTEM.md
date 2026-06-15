# Event Notification System Documentation

## Overview

The Event Notification System is a comprehensive, automated email notification system that triggers emails for various project events. It integrates seamlessly with the existing notification infrastructure and provides real-time email alerts for user actions, system events, and business operations.

## 🎯 Key Features

- **Automatic Event Detection**: Monitors API calls and database operations
- **Template-Based Emails**: Uses existing notification templates from the database
- **Configurable Recipients**: Supports user, admin, organization, and system-wide notifications
- **Priority-Based Delivery**: Urgent, high, normal, and low priority notifications
- **Real-Time Processing**: Asynchronous event processing for optimal performance
- **Comprehensive Event Coverage**: 50+ different event types supported
- **Batch Processing**: Efficient handling of multiple events
- **Analytics & Monitoring**: Complete tracking and reporting

## 🏗️ Architecture

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   API Request   │───▶│ Event Trigger    │───▶│ Event Service   │
│                 │    │ Middleware       │    │                 │
└─────────────────┘    └──────────────────┘    └─────────────────┘
                                │                        │
                                ▼                        ▼
                       ┌──────────────────┐    ┌─────────────────┐
                       │   Notification   │    │   Email/SMS     │
                       │   Templates      │    │   Service       │
                       │   (Database)     │    │                 │
                       └──────────────────┘    └─────────────────┘
```

## 📧 Supported Event Types

### User Events
- `user.registered` - New user registration
- `user.activated` - User account activation
- `user.login` - User login
- `user.logout` - User logout
- `user.profile.updated` - Profile updates
- `user.password.changed` - Password changes
- `user.account.locked` - Account lockout
- `user.account.unlocked` - Account unlock

### Organization Events
- `organization.created` - New organization
- `organization.updated` - Organization updates
- `organization.deleted` - Organization deletion
- `organization.suspended` - Organization suspension
- `organization.activated` - Organization activation

### Project Events
- `project.created` - New project creation
- `project.updated` - Project updates
- `project.deleted` - Project deletion
- `project.archived` - Project archival
- `project.activated` - Project activation

### Team Events
- `team.created` - New team creation
- `team.updated` - Team updates
- `team.deleted` - Team deletion
- `member.added` - Member addition
- `member.removed` - Member removal
- `member.role.changed` - Role changes

### API Key Events
- `api_key.created` - API key creation
- `api_key.updated` - API key updates
- `api_key.revoked` - API key revocation
- `api_key.expired` - API key expiration
- `api_key.usage_limit_reached` - Usage limit reached

### Subscription Events
- `subscription.created` - New subscription
- `subscription.activated` - Subscription activation
- `subscription.updated` - Subscription updates
- `subscription.cancelled` - Subscription cancellation
- `subscription.expired` - Subscription expiration
- `subscription.trial_ended` - Trial period ended

### Payment Events
- `payment.successful` - Successful payment
- `payment.failed` - Failed payment
- `payment.refunded` - Payment refund
- `invoice.created` - Invoice creation
- `invoice.paid` - Invoice payment
- `invoice.overdue` - Overdue invoice

### Security Events
- `security.alert` - Security alerts
- `suspicious.login` - Suspicious login attempts
- `ip.blocked` - IP blocking
- `rate_limit.exceeded` - Rate limit exceeded
- `api.abuse.detected` - API abuse detection

### System Events
- `system.maintenance` - System maintenance
- `system.update` - System updates
- `backup.completed` - Backup completion
- `backup.failed` - Backup failure

### Workflow Events
- `workflow.created` - Workflow creation
- `workflow.updated` - Workflow updates
- `workflow.deleted` - Workflow deletion
- `workflow.executed` - Workflow execution
- `workflow.failed` - Workflow failure

### Webhook Events
- `webhook.created` - Webhook creation
- `webhook.updated` - Webhook updates
- `webhook.deleted` - Webhook deletion
- `webhook.failed` - Webhook failure
- `webhook.retry` - Webhook retry

### Analytics Events
- `usage.limit.warning` - Usage limit warnings
- `usage.limit.exceeded` - Usage limit exceeded
- `performance.alert` - Performance alerts
- `error_rate.increase` - Error rate increases

## 🔧 Configuration

### Event Configuration Structure

Each event type has a configuration that defines:

```typescript
interface EventNotificationConfig {
  eventType: ProjectEventType;
  templateName: string;           // Template to use
  templateType: NotificationType; // EMAIL, SMS, PUSH, IN_APP
  category: TemplateCategory;     // AUTH, MARKETING, TRANSACTIONAL, SYSTEM, SUPPORT
  recipients: 'user' | 'organization_admins' | 'organization_members' | 'system_admins' | 'all';
  priority: 'low' | 'normal' | 'high' | 'urgent';
  enabled: boolean;
}
```

### Default Configurations

The system comes with pre-configured event notifications:

```typescript
// User registration triggers welcome email
{
  eventType: ProjectEventType.USER_REGISTERED,
  templateName: 'welcome_email',
  templateType: NotificationType.EMAIL,
  category: TemplateCategory.AUTH,
  recipients: 'user',
  priority: 'normal',
  enabled: true
}

// Security alerts trigger SMS notifications
{
  eventType: ProjectEventType.SECURITY_ALERT,
  templateName: 'security_alert',
  templateType: NotificationType.SMS,
  category: TemplateCategory.SYSTEM,
  recipients: 'user',
  priority: 'urgent',
  enabled: true
}
```

## 🚀 Usage

### Automatic Event Triggering

The system automatically triggers events through middleware:

```typescript
// Middleware automatically detects API calls and triggers events
app.use(eventTriggerMiddleware);
```

### Manual Event Triggering

You can manually trigger events from anywhere in your code:

```typescript
import { triggerEvent, ProjectEventType } from './src/middlewares/event-trigger.middleware';

// Trigger a user registration event
await triggerEvent(ProjectEventType.USER_REGISTERED, {
  userId: 'user_123',
  metadata: {
    authMethod: 'OTP',
    email: 'user@example.com'
  }
});

// Trigger a payment success event
await triggerEvent(ProjectEventType.PAYMENT_SUCCESSFUL, {
  paymentId: 'payment_456',
  metadata: {
    amount: 999.00,
    currency: 'INR',
    provider: 'RAZORPAY'
  }
});
```

### Batch Event Triggering

For multiple events:

```typescript
import { triggerBatchEvents } from './src/middlewares/event-trigger.middleware';

await triggerBatchEvents([
  {
    eventType: ProjectEventType.USER_LOGIN,
    data: { userId: 'user_123', metadata: { ipAddress: '192.168.1.1' } }
  },
  {
    eventType: ProjectEventType.API_KEY_CREATED,
    data: { userId: 'user_123', apiKeyId: 'key_456' }
  }
]);
```

## 📋 API Endpoints

### Event Configuration Management

```http
# Get all event configurations
GET /api/v1/event-notifications/configs

# Get specific event configuration
GET /api/v1/event-notifications/configs/:eventType

# Update event configuration
PUT /api/v1/event-notifications/configs/:eventType

# Enable/disable event notification
PATCH /api/v1/event-notifications/configs/:eventType/toggle

# Bulk update configurations
PUT /api/v1/event-notifications/configs/bulk
```

### Event Testing & Monitoring

```http
# Test event notification
POST /api/v1/event-notifications/test

# Get event notification statistics
GET /api/v1/event-notifications/stats

# Get event notification history
GET /api/v1/event-notifications/history

# Get available event types
GET /api/v1/event-notifications/event-types
```

### Example API Usage

```bash
# Test a user registration event
curl -X POST http://localhost:8080/api/v1/event-notifications/test \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "eventType": "user.registered",
    "userId": "user_123",
    "metadata": {
      "email": "test@example.com",
      "authMethod": "OTP"
    }
  }'

# Get event configurations
curl -X GET http://localhost:8080/api/v1/event-notifications/configs \
  -H "Authorization: Bearer YOUR_TOKEN"

# Update event configuration
curl -X PUT http://localhost:8080/api/v1/event-notifications/configs/user.registered \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "priority": "high",
    "enabled": true
  }'
```

## 📧 Email Templates

The system uses existing notification templates from the database. Key templates include:

### Welcome Email Template
- **Name**: `welcome_email`
- **Variables**: `NAME`, `EMAIL`, `APP_NAME`
- **Usage**: User registration, account activation

### Security Alert Template
- **Name**: `security_alert`
- **Variables**: `LOCATION`, `TIME`, `IP_ADDRESS`
- **Usage**: Suspicious login, security alerts

### Organization Invitation Template
- **Name**: `organization_invitation`
- **Variables**: `ORGANIZATION_NAME`, `INVITER_NAME`, `INVITATION_URL`
- **Usage**: Member invitations, role changes

### System Maintenance Template
- **Name**: `system_maintenance`
- **Variables**: `DATE`, `START_TIME`, `END_TIME`, `DURATION`
- **Usage**: Maintenance notifications, system updates

## 🔍 Monitoring & Analytics

### Event Statistics

```typescript
// Get comprehensive event statistics
const stats = await eventNotificationService.getEventNotificationStats({
  startDate: new Date('2025-01-01'),
  endDate: new Date('2025-01-31'),
  organizationId: 'org_123'
});

console.log(stats);
// {
//   totalNotifications: 1250,
//   sentNotifications: 1200,
//   failedNotifications: 50,
//   successRate: 96.0,
//   eventTypeDistribution: [...],
//   recentNotifications: [...]
// }
```

### Event History

```typescript
// Get detailed event history
const history = await eventNotificationService.getEventNotificationHistory({
  page: 1,
  limit: 20,
  eventType: 'user.registered',
  status: 'SENT'
});
```

## ⚙️ Configuration Management

### Environment Variables

```bash
# Enable/disable event notifications globally
EVENT_NOTIFICATIONS_ENABLED=true

# Default notification priority
DEFAULT_NOTIFICATION_PRIORITY=normal

# Batch processing settings
EVENT_BATCH_SIZE=100
EVENT_PROCESSING_DELAY=1000
```

### Custom Event Configuration

```typescript
// Add custom event configuration
eventNotificationService.updateEventConfig(ProjectEventType.CUSTOM_EVENT, {
  templateName: 'custom_template',
  templateType: NotificationType.EMAIL,
  category: TemplateCategory.SYSTEM,
  recipients: 'organization_admins',
  priority: 'high',
  enabled: true
});
```

## 🧪 Testing

### Running Tests

```bash
# Run the comprehensive test suite
npm run test:event-notifications

# Test specific event types
npm run test:event-notifications -- --grep "user.registered"

# Performance testing
npm run test:event-notifications -- --grep "performance"
```

### Test Examples

```typescript
// Test user registration event
await testSpecificEvent(ProjectEventType.USER_REGISTERED, {
  userId: 'test_user_123',
  metadata: {
    email: 'test@example.com',
    authMethod: 'OTP'
  }
});

// Test batch events
await testBatchEventPerformance();
```

## 🔒 Security Considerations

### Access Control
- All API endpoints require authentication
- Admin/Manager roles required for configuration changes
- Rate limiting applied to all endpoints

### Data Privacy
- User data is encrypted in transit and at rest
- Email addresses are validated before sending
- Sensitive information is not logged

### Audit Trail
- All event notifications are logged
- Configuration changes are tracked
- Delivery status is monitored

## 📊 Performance Optimization

### Asynchronous Processing
- Events are processed asynchronously
- Non-blocking event triggering
- Queue-based processing for high-volume events

### Batch Processing
- Multiple events processed in batches
- Configurable batch sizes
- Optimized database queries

### Caching
- Template caching for improved performance
- User data caching
- Configuration caching

## 🚨 Troubleshooting

### Common Issues

1. **Events not triggering**
   - Check if event is enabled in configuration
   - Verify middleware is properly configured
   - Check logs for errors

2. **Emails not sending**
   - Verify SMTP configuration
   - Check email service status
   - Validate recipient email addresses

3. **Template variables missing**
   - Ensure all required variables are provided
   - Check template configuration
   - Verify data extraction logic

### Debug Mode

```typescript
// Enable debug logging
process.env.DEBUG_EVENT_NOTIFICATIONS = 'true';

// Check event processing
logger.debug('Event processing details:', {
  eventType: 'user.registered',
  data: eventData,
  config: eventConfig
});
```

## 📈 Future Enhancements

### Planned Features
- **Real-time WebSocket notifications**
- **Advanced filtering and routing**
- **Custom notification channels**
- **A/B testing for templates**
- **Machine learning for smart routing**

### Integration Opportunities
- **Slack/Discord integration**
- **SMS gateway expansion**
- **Push notification support**
- **Webhook delivery to external systems**

## 📚 Additional Resources

- [Notification System Documentation](./NOTIFICATION_SYSTEM.md)
- [Email Service Documentation](./EMAIL_SYSTEM_IMPLEMENTATION.md)
- [Template Management Guide](./TEMPLATE_MANAGEMENT.md)
- [API Reference Documentation](./API_REFERENCE.md)

---

**Note**: This event notification system is designed to be scalable, maintainable, and enterprise-ready. It integrates seamlessly with the existing Skira backend infrastructure and provides comprehensive email automation for all project events.
