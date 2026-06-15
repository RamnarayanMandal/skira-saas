# Swagger Documentation Updated - Complete

## Summary
The Swagger documentation has been comprehensively updated to include all new event notification and SMS template management features. The API documentation now covers the complete event-driven notification system and database-driven SMS templates with MSG91 integration.

## Version Update
- **Previous Version**: v2.1.0
- **New Version**: v2.2.0
- **Major Features Added**: Event-driven notifications and SMS database templates

## New API Tags Added

### 1. Event Notifications
- **Description**: Event-driven notification system with automatic triggers
- **Endpoints**: 8 new endpoints for event configuration management

### 2. SMS Templates
- **Description**: SMS template management with database-driven templates
- **Endpoints**: 5 new endpoints for template CRUD operations

### 3. SMS Sending
- **Description**: SMS sending operations with MSG91 integration
- **Endpoints**: 2 new endpoints for sending and testing SMS

### 4. SMS Analytics
- **Description**: SMS delivery analytics and statistics
- **Endpoints**: 2 new endpoints for analytics and delivery status

## New API Endpoints Documented

### Event Notification Endpoints

#### 1. GET /api/v1/event-notifications/configs
- **Purpose**: Get all event notification configurations
- **Authentication**: Required (Bearer Token)
- **Authorization**: ADMIN, MANAGER roles
- **Features**:
  - Pagination support
  - Filtering by enabled status
  - Filtering by template type
  - Comprehensive response with pagination metadata

#### 2. GET /api/v1/event-notifications/configs/{eventType}
- **Purpose**: Get specific event notification configuration
- **Authentication**: Required (Bearer Token)
- **Authorization**: ADMIN, MANAGER roles
- **Parameters**: eventType (path parameter)

#### 3. PUT /api/v1/event-notifications/configs/{eventType}
- **Purpose**: Update event notification configuration
- **Authentication**: Required (Bearer Token)
- **Authorization**: ADMIN, MANAGER roles
- **Request Body**: UpdateEventConfigRequest schema
- **Features**:
  - Template name updates
  - Template type changes (SMS, EMAIL, PUSH, IN_APP)
  - Category modifications
  - Recipient type updates
  - Priority adjustments
  - Enable/disable functionality

#### 4. PATCH /api/v1/event-notifications/configs/{eventType}/toggle
- **Purpose**: Enable/disable event notification
- **Authentication**: Required (Bearer Token)
- **Authorization**: ADMIN, MANAGER roles
- **Request Body**: Simple enabled boolean

#### 5. PUT /api/v1/event-notifications/configs/bulk
- **Purpose**: Bulk update event configurations
- **Authentication**: Required (Bearer Token)
- **Authorization**: ADMIN, MANAGER roles
- **Request Body**: BulkUpdateEventConfigRequest schema
- **Features**: Update multiple event configurations in a single request

#### 6. GET /api/v1/event-notifications/event-types
- **Purpose**: Get available event types
- **Authentication**: Required (Bearer Token)
- **Authorization**: ADMIN, MANAGER roles

#### 7. POST /api/v1/event-notifications/test
- **Purpose**: Test event notification
- **Authentication**: Required (Bearer Token)
- **Authorization**: ADMIN, MANAGER roles
- **Request Body**: TestEventNotificationRequest schema
- **Features**:
  - Test any event type with sample data
  - Support for all event metadata
  - Custom timestamp support

#### 8. GET /api/v1/event-notifications/stats
- **Purpose**: Get event notification statistics
- **Authentication**: Required (Bearer Token)
- **Authorization**: ADMIN, MANAGER roles
- **Query Parameters**:
  - startDate (optional)
  - endDate (optional)
  - organizationId (optional)

#### 9. GET /api/v1/event-notifications/history
- **Purpose**: Get event notification history
- **Authentication**: Required (Bearer Token)
- **Authorization**: ADMIN, MANAGER roles
- **Query Parameters**:
  - page (optional, default: 1)
  - limit (optional, default: 20, max: 100)
  - eventType (optional)
  - status (optional)
  - organizationId (optional)
  - startDate (optional)
  - endDate (optional)

### SMS Template Endpoints

#### 1. GET /api/v1/sms/templates
- **Purpose**: Get all SMS templates
- **Authentication**: Required (Bearer Token)
- **Authorization**: ADMIN, MANAGER roles
- **Query Parameters**:
  - page (optional, default: 1)
  - limit (optional, default: 20, max: 100)
  - isActive (optional)
  - category (optional)
- **Response**: Paginated list of SMS templates

#### 2. GET /api/v1/sms/templates/{templateName}
- **Purpose**: Get specific SMS template
- **Authentication**: Required (Bearer Token)
- **Authorization**: ADMIN, MANAGER roles
- **Parameters**: templateName (path parameter)

#### 3. POST /api/v1/sms/templates
- **Purpose**: Create new SMS template
- **Authentication**: Required (Bearer Token)
- **Authorization**: ADMIN, MANAGER roles
- **Request Body**: CreateSmsTemplateRequest schema
- **Features**:
  - Template name (unique)
  - Content with variable placeholders
  - Category assignment
  - Variable definitions
  - Description
  - Active status

#### 4. PUT /api/v1/sms/templates/{templateName}
- **Purpose**: Update SMS template
- **Authentication**: Required (Bearer Token)
- **Authorization**: ADMIN, MANAGER roles
- **Parameters**: templateName (path parameter)
- **Request Body**: UpdateSmsTemplateRequest schema

#### 5. DELETE /api/v1/sms/templates/{templateName}
- **Purpose**: Delete SMS template
- **Authentication**: Required (Bearer Token)
- **Authorization**: ADMIN, MANAGER roles
- **Parameters**: templateName (path parameter)

### SMS Sending Endpoints

#### 1. POST /api/v1/sms/send
- **Purpose**: Send SMS with template
- **Authentication**: Required (Bearer Token)
- **Authorization**: ADMIN, MANAGER roles
- **Request Body**: SendSmsWithTemplateRequest schema
- **Features**:
  - Database template usage
  - Variable substitution
  - MSG91 integration
  - Optional template ID override
  - Mobile number validation (E.164 format)

#### 2. POST /api/v1/sms/test
- **Purpose**: Test SMS template
- **Authentication**: Required (Bearer Token)
- **Authorization**: ADMIN, MANAGER roles
- **Request Body**: TestSmsTemplateRequest schema
- **Features**:
  - Template testing without sending
  - Variable substitution preview
  - Processed content display

### SMS Analytics Endpoints

#### 1. GET /api/v1/sms/analytics
- **Purpose**: Get SMS analytics
- **Authentication**: Required (Bearer Token)
- **Authorization**: ADMIN, MANAGER roles
- **Query Parameters**:
  - startDate (optional)
  - endDate (optional)
  - templateName (optional)
- **Response**: Comprehensive SMS analytics including:
  - Total sent, delivered, failed counts
  - Delivery success rate
  - Total cost
  - Breakdown by template

#### 2. GET /api/v1/sms/delivery-status/{requestId}
- **Purpose**: Get SMS delivery status
- **Authentication**: Required (Bearer Token)
- **Authorization**: ADMIN, MANAGER roles
- **Parameters**: requestId (MSG91 request ID)
- **Response**: Delivery status with timestamps and error details

## New Schemas Added

### Event Notification Schemas

#### 1. EventNotificationConfig
- Complete event configuration structure
- Template mapping details
- Recipient type definitions
- Priority and enabled status

#### 2. UpdateEventConfigRequest
- Flexible update request structure
- Optional fields for partial updates
- Validation for enum values

#### 3. BulkUpdateEventConfigRequest
- Array-based bulk update structure
- Required eventType for each config
- Support for multiple configuration updates

#### 4. TestEventNotificationRequest
- Comprehensive test data structure
- Support for all event types
- Optional metadata and timestamps

#### 5. EventNotificationStats
- Analytics response structure
- Success rate calculations
- Breakdown by event type and template type

### SMS Template Schemas

#### 1. CreateSmsTemplateRequest
- Template creation structure
- Required name, content, category
- Optional variables and description
- Active status control

#### 2. SendSmsWithTemplateRequest
- SMS sending structure
- Template name and mobile number
- Variable substitution object
- Optional MSG91 template ID override

#### 3. TestSmsTemplateRequest
- Template testing structure
- Template name and sample variables
- No actual SMS sending

## Enhanced Features

### 1. Comprehensive Error Responses
- All endpoints include proper error response documentation
- Standardized error codes and messages
- Validation error details
- Rate limiting error responses

### 2. Authentication & Authorization
- Bearer token authentication required
- Role-based access control (ADMIN, MANAGER)
- Proper security scheme documentation

### 3. Pagination Support
- Consistent pagination across list endpoints
- Pagination metadata in responses
- Configurable page size limits

### 4. Query Parameters
- Flexible filtering options
- Date range support
- Status-based filtering
- Template type filtering

### 5. Request/Response Examples
- Detailed example values
- Realistic data scenarios
- Clear parameter descriptions

## API Documentation Features

### 1. Interactive Testing
- All endpoints can be tested directly from Swagger UI
- Request body examples provided
- Response schemas clearly defined

### 2. Comprehensive Descriptions
- Detailed endpoint descriptions
- Parameter explanations
- Response structure documentation

### 3. Security Documentation
- Authentication requirements clearly stated
- Authorization levels specified
- Rate limiting information included

### 4. Error Handling
- Complete error response documentation
- HTTP status codes explained
- Error message examples provided

## Integration with Existing Features

### 1. Notification System Integration
- Seamless integration with existing notification templates
- Support for all notification types (SMS, EMAIL, PUSH, IN_APP)
- Consistent template management across channels

### 2. Organization Management
- Multi-tenant support for event notifications
- Organization-specific configurations
- Role-based access control

### 3. Security Features
- Rate limiting on all endpoints
- Authentication middleware integration
- RBAC middleware for authorization

### 4. Analytics Integration
- Consistent analytics structure
- Integration with existing monitoring
- Performance tracking capabilities

## Benefits of Updated Documentation

### 1. Developer Experience
- Clear API structure and usage
- Interactive testing capabilities
- Comprehensive examples and schemas

### 2. Integration Support
- Detailed request/response formats
- Error handling guidance
- Authentication requirements

### 3. Maintenance
- Version-controlled documentation
- Consistent structure across endpoints
- Easy to update and extend

### 4. Compliance
- Complete API coverage
- Security documentation
- Error handling standards

## Access Information

### Swagger UI
- **URL**: http://localhost:3000/api-docs
- **Environment**: Development
- **Authentication**: Bearer token required for protected endpoints

### API Base URL
- **Development**: http://localhost:3000/api/v1
- **Production**: https://api.skira.com/v1
- **Staging**: https://staging-api.skira.com/v1

## Status: ✅ COMPLETE

The Swagger documentation has been successfully updated to include all new event notification and SMS template management features. The API documentation now provides comprehensive coverage of:

- ✅ Event-driven notification system
- ✅ Database-driven SMS templates
- ✅ MSG91 integration
- ✅ Template variable substitution
- ✅ Event configuration management
- ✅ SMS analytics and tracking
- ✅ Complete CRUD operations
- ✅ Interactive testing capabilities
- ✅ Comprehensive error handling
- ✅ Security and authorization documentation

The API is now fully documented and ready for production use with complete developer support.
