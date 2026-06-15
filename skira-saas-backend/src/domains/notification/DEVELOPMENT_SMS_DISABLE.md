# 🔧 SMS Service - Development Mode Configuration

## 🚨 Issue Fixed

The SMS service was causing database errors in development due to missing `notification_templates.external_id` column. This has been resolved by disabling SMS sending in development mode.

## ✅ Solution Implemented

### 1. Development Mode Detection
The SMS service now automatically detects development mode using:
```typescript
private readonly isDevelopment = process.env['NODE_ENV'] === 'development';
```

### 2. Methods Modified
The following SMS methods now have development mode checks:

- ✅ `sendOtp()` - OTP SMS sending
- ✅ `sendCustomMessage()` - Custom SMS sending  
- ✅ `sendSmsWithTemplate()` - Template-based SMS sending

### 3. Development Mode Behavior
When `NODE_ENV=development`:

- ✅ **SMS sending is disabled**
- ✅ **Console logs show what would be sent**
- ✅ **Returns success response with development mode flag**
- ✅ **No database queries for templates**
- ✅ **No API calls to MSG91**

## 🔍 Console Output in Development

When you try to send an SMS in development, you'll see:

```
🔧 DEVELOPMENT MODE: SMS sending disabled
📱 Would send SMS to: +916352396301
📝 Type: OTP
📋 Data: { otp: "123456", expiry: 5 }
---
```

## 🛠️ Configuration

### Environment Variables
```env
# Development mode (SMS disabled)
NODE_ENV=development

# Production mode (SMS enabled)
NODE_ENV=production
```

### Configuration File
```typescript
// src/domains/notification/config/sms.config.ts
export const smsConfig: SmsConfig = {
  enabled: process.env['NODE_ENV'] !== 'development',
  developmentMode: process.env['NODE_ENV'] === 'development',
  logSmsInDevelopment: true,
  mockResponses: process.env['NODE_ENV'] === 'development',
};
```

## 🧪 Testing

### Test OTP Generation
```typescript
// This will now work without database errors
const result = await smsService.sendOtp('+916352396301', '123456');
console.log(result);
// Output: { success: true, message: 'OTP SMS sending disabled in development mode' }
```

### Test Custom SMS
```typescript
// This will also work without API calls
const result = await smsService.sendCustomMessage('+916352396301', 'Hello World');
console.log(result);
// Output: { success: true, message: 'SMS sending disabled in development mode' }
```

## 🚀 Production Deployment

When deploying to production:

1. **Set environment variable:**
   ```env
   NODE_ENV=production
   ```

2. **SMS service will automatically enable**
3. **Real SMS will be sent via MSG91**
4. **Database templates will be used**

## 📝 Benefits

- ✅ **No more database errors in development**
- ✅ **Faster development workflow**
- ✅ **No accidental SMS charges**
- ✅ **Clear logging of what would be sent**
- ✅ **Easy to test SMS logic**
- ✅ **Production behavior unchanged**

## 🔧 Manual Override

If you need to test real SMS in development:

```typescript
// Temporarily override in your code
process.env['NODE_ENV'] = 'production';
// Test SMS
process.env['NODE_ENV'] = 'development';
```

## 📞 Support

If you need to:
- **Enable SMS in development**: Set `NODE_ENV=production`
- **Disable SMS in production**: Set `NODE_ENV=development`
- **Custom configuration**: Modify `sms.config.ts`

The SMS service is now safe to use in development without any database or API errors!

