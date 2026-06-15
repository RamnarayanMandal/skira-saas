# Database-Only Template Management System

## Overview

Complete database-only template management system with SMS integration. All templates are stored and managed exclusively in the database with no configuration file dependencies.

## Architecture

```
Database-Only Template System
├── DatabaseTemplateManager     # Core database operations
├── SMSTemplateService         # SMS-specific functionality 
├── TemplateIntegrationService # Unified API interface
└── Template Entry CLI         # Interactive template creation
```

## Core Components

### 1. Database Template Manager (`database-template-manager.service.ts`)
- **Purpose**: Core database operations for template management
- **Features**: CRUD operations, validation, variable replacement, statistics
- **Methods**: `createTemplate()`, `getTemplateById()`, `getTemplateByName()`, `updateTemplate()`, `deleteTemplate()`

### 2. SMS Template Service (`sms-template.service.ts`)
- **Purpose**: SMS-specific template functionality with MSG91 integration
- **Features**: Database-only SMS template retrieval, OTP sending, notification logging
- **Methods**: `sendTemplateMessage()`, `sendOTPMessage()`

### 3. Template Integration Service (`template-integration-v2.service.ts`)
- **Purpose**: Unified interface for all template operations
- **Features**: Statistics, health checks, simplified template management
- **Methods**: `sendSMSByTemplateName()`, `sendOTP()`, `listTemplates()`, `healthCheck()`

### 4. Template Entry CLI (`scripts/template-entry.ts`)
- **Purpose**: Interactive command-line tool for adding templates
- **Features**: Direct database insertion, variable definition, validation
- **Usage**: `bun run scripts/template-entry.ts`

## Database Schema

Templates are stored in `notificationTemplate` table with:
- `id`: Unique identifier
- `name`: Human-readable template name
- `type`: Template type (SMS, EMAIL, PUSH)
- `content`: Template content with `{{variable}}` placeholders
- `variables`: JSON array of variable definitions
- `category`: Template category
- `isActive`: Active status
- `organizationId`: Organization association

## Quick Start

### 1. Add a New Template (CLI)
```bash
bun run scripts/template-entry.ts
```

### 2. Send SMS using Template
```typescript
import { TemplateIntegrationService } from './services/template-integration-v2.service.js';

const templateService = new TemplateIntegrationService();

// Send SMS with template
const result = await templateService.sendSMSByTemplateName(
  'OTP Login Template',
  '+1234567890',
  { 
    var1: '123456',
    organizationName: 'Your Company'
  }
);
```

### 3. Send OTP SMS
```typescript
const otpResult = await templateService.sendOTP(
  '+1234567890',
  '654321',
  'organization-id'
);
```

### 4. Get Template Statistics
```typescript
const stats = await templateService.getTemplateStats();
console.log('Total Templates:', stats.totalTemplates);
console.log('SMS Templates:', stats.smsTemplates);
```

## Template Variables

Variables use `{{variableName}}` syntax and support:
- **Types**: string, number, email, phone, url, date, otp
- **Validation**: required fields, patterns, length limits, allowed values
- **Replacement**: Automatic variable substitution in template content

Example template content:
```
Welcome to {{organizationName}}! Your OTP code is {{var1}}. 
Visit {{loginUrl}} to access your account.
```

## SMS Integration

### MSG91 Configuration
Set environment variables:
```bash
MSG91_AUTH_KEY=your_auth_key
MSG91_ROUTE=4
MSG91_COUNTRY=91
MSG91_TEMPLATE_ID=your_template_id
```

### Default Templates
- **OTP Login Template**: Standard OTP message format
- **Welcome SMS Template**: User onboarding messages
- **Password Reset SMS**: Security-related notifications

## Database Operations

### Create Template
```typescript
const templateManager = new DatabaseTemplateManager();
const template = await templateManager.createTemplate({
  key: 'welcome-sms',
  name: 'Welcome SMS Template',
  type: 'SMS',
  content: 'Welcome {{userName}} to {{organizationName}}!',
  variables: [
    { key: 'userName', name: 'User Name', type: 'string', required: true },
    { key: 'organizationName', name: 'Organization', type: 'string', required: true }
  ],
  category: 'GENERAL'
});
```

### Validate Variables
```typescript
const validation = templateManager.validateTemplateVariables(template, {
  userName: 'John Doe',
  organizationName: 'ACME Corp'
});

if (validation.isValid) {
  const processedContent = templateManager.replaceVariables(
    template.content, 
    variables
  );
}
```

## Error Handling

All services include comprehensive error handling:
- Database connection errors
- Template not found errors
- Variable validation errors
- SMS delivery failures
- Network timeout errors

## Health Monitoring

```typescript
const health = await templateService.healthCheck();
console.log('Status:', health.status);
console.log('Services:', health.services);
console.log('Stats:', health.stats);
```

## File Structure

```
src/
├── services/
│   ├── database-template-manager.service.ts    # Core database operations
│   ├── sms-template.service.ts                 # SMS functionality
│   └── template-integration-v2.service.ts      # Unified interface
├── scripts/
│   └── template-entry.ts                       # CLI tool
└── examples/
    └── database-template-usage.ts              # Usage examples
```

## Environment Variables

```bash
# Database
DATABASE_URL=postgresql://...

# MSG91 SMS Service
MSG91_AUTH_KEY=your_msg91_auth_key
MSG91_ROUTE=4
MSG91_COUNTRY=91
MSG91_TEMPLATE_ID=your_default_template_id

# Logging
LOG_LEVEL=info
```

## Benefits of Database-Only Approach

1. **Dynamic Management**: Templates can be created/modified without code deployments
2. **Organization Isolation**: Templates can be scoped to specific organizations
3. **Audit Trail**: All template changes are tracked in database
4. **Scalability**: No configuration file size limitations
5. **Consistency**: Single source of truth for all templates
6. **Real-time Updates**: Changes are immediately available across all services

## Migration from Registry-Based System

If migrating from a configuration-file based system:
1. Export existing templates from configuration files
2. Use the Template Entry CLI to import templates into database
3. Update service calls to use `TemplateIntegrationService`
4. Remove configuration file dependencies
5. Test SMS delivery with database templates

## Examples

See `examples/database-template-usage.ts` for comprehensive usage examples including:
- Template creation and management
- SMS sending with templates
- Variable validation and replacement
- Health monitoring and statistics
- Complete workflow demonstrations
