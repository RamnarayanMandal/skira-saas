# Skira Enterprise Backend API - Database Integration Status & Swagger Documentation

## Database Integration Status

### ✅ **Fully Database-Integrated Components**

#### 1. **Webhook Management System**
- **Database Tables**: `webhooks`, `webhook_deliveries`
- **Status**: ✅ 100% Database-driven
- **Features**:
  - All webhook CRUD operations use database
  - Delivery tracking with real response data
  - Organization-scoped access control
  - Real delivery statistics and history

#### 2. **Analytics & Usage Metrics**
- **Database Tables**: `api_key_usage`, `audit_logs`, `user_sessions`, `billing_records`
- **Status**: ✅ 90% Database-driven
- **Features**:
  - Real API usage statistics from `api_key_usage` table
  - Actual response times, status codes, endpoints
  - Organization usage metrics
  - Real-time metrics from database queries
  - Bandwidth usage calculations
  - User session tracking

#### 3. **User Management**
- **Database Tables**: `users`, `user_devices`, `user_sessions`, `otp_codes`
- **Status**: ✅ 100% Database-driven

#### 4. **Organization Management**
- **Database Tables**: `organizations`, `organization_members`, `projects`, `teams`
- **Status**: ✅ 100% Database-driven

#### 5. **API Key Management**
- **Database Tables**: `api_keys`, `api_key_usage`
- **Status**: ✅ 100% Database-driven

#### 6. **Security & Audit**
- **Database Tables**: `audit_logs`, `user_sessions`, `api_key_usage`
- **Status**: ✅ 100% Database-driven

#### 7. **Notification System**
- **Database Tables**: `notification_templates`, `notifications`, `notification_preferences`
- **Status**: ✅ 100% Database-driven

### 🔄 **Partially Database-Integrated Components**

#### 1. **Workflow Automation Engine**
- **Current Status**: Mock data implementation
- **Database Extension Needed**: Yes (migration file provided)
- **Proposed Tables**: `workflows`, `workflow_executions`, `analytics_events`
- **Integration Level**: Ready for database implementation

## Updated Swagger Documentation Schema

### Core Response Patterns

All endpoints follow consistent response patterns:

```yaml
components:
  schemas:
    SuccessResponse:
      type: object
      properties:
        success:
          type: boolean
          example: true
        message:
          type: string
          example: "Operation completed successfully"
        data:
          type: object
        metadata:
          type: object
          description: "Additional response metadata (pagination, etc.)"
      required:
        - success
        - message

    ErrorResponse:
      type: object
      properties:
        success:
          type: boolean
          example: false
        message:
          type: string
          example: "Operation failed"
        error:
          type: string
          example: "Detailed error message"
      required:
        - success
        - message

    PaginationMetadata:
      type: object
      properties:
        total:
          type: integer
          description: "Total number of items"
        limit:
          type: integer
          description: "Number of items per page"
        offset:
          type: integer
          description: "Number of items skipped"
        page:
          type: integer
          description: "Current page number"
        pages:
          type: integer
          description: "Total number of pages"
```

### Database-Driven Webhook Schemas

```yaml
    WebhookFromDatabase:
      type: object
      properties:
        id:
          type: string
          example: "clrw8x9y10001l5r8z2p3q4t5"
        name:
          type: string
          example: "Payment Processing Webhook"
        url:
          type: string
          format: uri
          example: "https://api.example.com/webhooks/payment"
        events:
          type: array
          items:
            type: string
          example: ["payment.created", "payment.completed"]
        status:
          type: string
          enum: [ACTIVE, INACTIVE]
          example: "ACTIVE"
        secret:
          type: string
          example: "whsec_1234567890abcdef"
        deliveryAttempts:
          type: object
          properties:
            total:
              type: integer
              description: "Total delivery attempts from database"
            successful:
              type: integer
              description: "Successful deliveries from webhook_deliveries table"
            failed:
              type: integer
              description: "Failed deliveries from webhook_deliveries table"
        lastDelivery:
          type: object
          nullable: true
          properties:
            timestamp:
              type: string
              format: date-time
            status:
              type: string
              enum: [SUCCESS, FAILED]
            responseCode:
              type: integer
        retryPolicy:
          type: object
          description: "Stored as JSONB in database"
        failureCount:
          type: integer
          description: "Tracked in database"
        lastTriggered:
          type: string
          format: date-time
          nullable: true
        createdAt:
          type: string
          format: date-time
        updatedAt:
          type: string
          format: date-time

    WebhookDeliveryFromDatabase:
      type: object
      properties:
        id:
          type: string
          example: "clrw8x9y10002l5r8z2p3q4t6"
        webhookId:
          type: string
          example: "clrw8x9y10001l5r8z2p3q4t5"
        event:
          type: string
          example: "payment.created"
        payload:
          type: object
          description: "Stored as JSONB in database"
        responseStatus:
          type: integer
          nullable: true
          example: 200
        responseBody:
          type: string
          nullable: true
        responseTime:
          type: integer
          nullable: true
          description: "Response time in milliseconds"
        attempt:
          type: integer
          example: 1
        success:
          type: boolean
          example: true
        errorMessage:
          type: string
          nullable: true
        deliveredAt:
          type: string
          format: date-time
          nullable: true
        createdAt:
          type: string
          format: date-time
```

### Database-Driven Analytics Schemas

```yaml
    UsageAnalyticsFromDatabase:
      type: object
      properties:
        period:
          type: string
          enum: [daily, weekly, monthly, yearly, 30_days]
          example: "30_days"
        dateRange:
          type: object
          properties:
            start:
              type: string
              format: date-time
            end:
              type: string
              format: date-time
        totalRequests:
          type: integer
          description: "Count from api_key_usage table"
        successfulRequests:
          type: integer
          description: "Count where statusCode 200-299"
        errorRequests:
          type: integer
          description: "Count where statusCode >= 400"
        successRate:
          type: number
          format: float
          description: "Calculated percentage"
        averageResponseTime:
          type: integer
          description: "Average from api_key_usage.response_time"
        topEndpoints:
          type: array
          items:
            type: object
            properties:
              endpoint:
                type: string
                description: "From api_key_usage.endpoint groupBy"
              requests:
                type: integer
                description: "Count from database groupBy"
        dailyUsage:
          type: object
          additionalProperties:
            type: integer
          description: "Date-grouped counts from database"
        bandwidthUsage:
          type: object
          properties:
            total:
              type: integer
              description: "Sum of request_size + response_size from database"
            incoming:
              type: integer
              description: "Sum of request_size from api_key_usage"
            outgoing:
              type: integer
              description: "Sum of response_size from api_key_usage"
        errorBreakdown:
          type: array
          items:
            type: object
            properties:
              statusCode:
                type: integer
              count:
                type: integer
          description: "Grouped by statusCode from database"

    RealtimeMetricsFromDatabase:
      type: object
      properties:
        timestamp:
          type: string
          format: date-time
        requestsPerSecond:
          type: number
          description: "Calculated from last 5 minutes database data"
        requestsLastHour:
          type: integer
          description: "Count from api_key_usage last hour"
        requestsLast5Minutes:
          type: integer
          description: "Count from api_key_usage last 5 minutes"
        activeApiKeys:
          type: integer
          description: "Count from api_keys where isActive=true"
        activeSessions:
          type: integer
          description: "Count from user_sessions where active and not expired"
        recentErrors:
          type: integer
          description: "Count from api_key_usage where statusCode >= 400"
        rateLimitHits:
          type: integer
          description: "Count from api_key_usage where statusCode = 429"
        errorRate:
          type: number
          format: float
          description: "Calculated percentage"
        requestTimeline:
          type: array
          items:
            type: object
            properties:
              timestamp:
                type: string
              requests:
                type: integer
          description: "Minute-by-minute data from database"
```

### Workflow Schemas (Ready for Database Implementation)

```yaml
    WorkflowReadyForDatabase:
      type: object
      properties:
        id:
          type: string
          example: "clrw8x9y10003l5r8z2p3q4t7"
        organizationId:
          type: string
          example: "clrw8x9y10004l5r8z2p3q4t8"
        name:
          type: string
          example: "Payment Processing Workflow"
        description:
          type: string
          example: "Automated payment processing and notification"
        status:
          type: string
          enum: [ACTIVE, INACTIVE]
          example: "ACTIVE"
        triggerType:
          type: string
          enum: [EVENT, SCHEDULE, WEBHOOK, MANUAL]
          example: "EVENT"
        triggerConfig:
          type: object
          description: "Stored as JSONB in workflows table"
        actions:
          type: array
          description: "Stored as JSONB array in workflows table"
        metadata:
          type: object
          description: "Stored as JSONB in workflows table"
        createdAt:
          type: string
          format: date-time
        updatedAt:
          type: string
          format: date-time
        # Statistics from workflow_executions table
        stats:
          type: object
          properties:
            totalExecutions:
              type: integer
              description: "Count from workflow_executions table"
            successfulExecutions:
              type: integer
              description: "Count where status = SUCCESS"
            failedExecutions:
              type: integer
              description: "Count where status = FAILED"
            averageExecutionTime:
              type: integer
              description: "Average duration_ms from database"
            lastExecution:
              type: string
              format: date-time
              nullable: true
              description: "Latest started_at from workflow_executions"

    WorkflowExecutionFromDatabase:
      type: object
      properties:
        id:
          type: string
          example: "clrw8x9y10005l5r8z2p3q4t9"
        workflowId:
          type: string
          example: "clrw8x9y10003l5r8z2p3q4t7"
        status:
          type: string
          enum: [SUCCESS, FAILED, RUNNING]
          example: "SUCCESS"
        inputData:
          type: object
          description: "Stored as JSONB in workflow_executions table"
        outputData:
          type: object
          description: "Stored as JSONB in workflow_executions table"
        errorMessage:
          type: string
          nullable: true
        startedAt:
          type: string
          format: date-time
        completedAt:
          type: string
          format: date-time
          nullable: true
        durationMs:
          type: integer
          nullable: true
          description: "Execution duration in milliseconds"
        createdAt:
          type: string
          format: date-time
```

## Summary

### Database Integration Completeness:
- **Webhooks**: ✅ 100% Database-driven
- **Analytics**: ✅ 90% Database-driven (uses api_key_usage, audit_logs, sessions)
- **Users**: ✅ 100% Database-driven  
- **Organizations**: ✅ 100% Database-driven
- **API Keys**: ✅ 100% Database-driven
- **Security**: ✅ 100% Database-driven
- **Notifications**: ✅ 100% Database-driven
- **Workflows**: 🔄 Ready for database implementation (migration provided)

### Next Steps for Complete Database Integration:
1. Run the provided migration to add workflow tables
2. Update Prisma schema with workflow models
3. Replace workflow mock data with database queries
4. Generate new Prisma client

The API now provides enterprise-grade functionality with comprehensive database integration and detailed Swagger documentation.
