# Workflow API - Swagger Documentation

## Overview
The Workflow API provides comprehensive automation workflow management capabilities for the Skira SaaS platform. This API allows users to create, manage, execute, and monitor automated workflows within their organizations.

## Base URL
```
http://localhost:3000/api/v1/workflows
```

## Authentication
All endpoints require Bearer token authentication:
```
Authorization: Bearer <your-jwt-token>
```

---

## API Endpoints

### 1. Get All Workflows
**GET** `/workflows`

Retrieves a list of all automation workflows for the authenticated user's organization.

**Response:**
```json
{
  "success": true,
  "message": "Workflows retrieved successfully",
  "data": [
    {
      "id": "workflow_sample_001",
      "name": "Welcome User Workflow",
      "description": "Automated workflow to welcome new users",
      "status": "ACTIVE",
      "triggerType": "EVENT",
      "triggerConfig": {
        "event": "user.created",
        "config": {
          "immediate": true
        }
      },
      "actions": [
        {
          "type": "email",
          "config": {
            "template": "welcome_email",
            "to": "{{ user.email }}",
            "subject": "Welcome to Our Platform!"
          }
        }
      ],
      "stats": {
        "totalExecutions": 42,
        "successfulExecutions": 40,
        "failedExecutions": 2,
        "averageExecutionTime": 1200,
        "lastExecution": "2024-01-15T09:30:00Z"
      },
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-15T10:00:00Z"
    }
  ]
}
```

---

### 2. Create Workflow
**POST** `/workflows`

Creates a new automation workflow.

**Request Body:**
```json
{
  "name": "User Onboarding",
  "description": "Automated user onboarding process",
  "trigger": {
    "type": "EVENT",
    "event": "user.created",
    "config": {
      "immediate": true
    }
  },
  "actions": [
    {
      "type": "EMAIL",
      "config": {
        "template": "welcome_email",
        "to": "{{user.email}}",
        "subject": "Welcome to Our Platform!"
      }
    },
    {
      "type": "WEBHOOK",
      "config": {
        "url": "https://api.example.com/onboard",
        "method": "POST",
        "headers": {
          "Content-Type": "application/json"
        }
      }
    }
  ],
  "isActive": true
}
```

**Response:**
```json
{
  "success": true,
  "message": "Workflow created successfully",
  "data": {
    "id": "workflow_1756187766061_evmoirnxu",
    "name": "User Onboarding",
    "description": "Automated user onboarding process",
    "status": "ACTIVE",
    "triggerType": "EVENT",
    "triggerConfig": {
      "event": "user.created",
      "config": {
        "immediate": true
      }
    },
    "actions": [...],
    "metadata": {
      "created_by": "user_123",
      "organization_id": "org_456"
    },
    "createdAt": "2024-01-15T10:00:00Z",
    "updatedAt": "2024-01-15T10:00:00Z"
  }
}
```

---

### 3. Update Workflow
**PUT** `/workflows/{workflowId}`

Updates an existing workflow.

**Path Parameters:**
- `workflowId` (string, required): Unique identifier of the workflow

**Request Body:**
```json
{
  "name": "Updated User Onboarding",
  "description": "Enhanced user onboarding process",
  "trigger": {
    "type": "SCHEDULE",
    "schedule": "0 9 * * *",
    "config": {
      "timezone": "UTC"
    }
  },
  "actions": [
    {
      "type": "EMAIL",
      "config": {
        "template": "enhanced_welcome_email",
        "to": "{{user.email}}"
      }
    }
  ],
  "status": "ACTIVE"
}
```

---

### 4. Delete Workflow
**DELETE** `/workflows/{workflowId}`

Permanently deletes a workflow and all its execution history.

**Path Parameters:**
- `workflowId` (string, required): Unique identifier of the workflow

**Response:**
```json
{
  "success": true,
  "message": "Workflow deleted successfully",
  "data": {
    "message": "Workflow deleted successfully",
    "workflowId": "workflow_1756187766061_evmoirnxu"
  }
}
```

---

### 5. Execute Workflow
**POST** `/workflows/{workflowId}/execute`

Manually triggers the execution of a workflow.

**Path Parameters:**
- `workflowId` (string, required): Unique identifier of the workflow

**Request Body:**
```json
{
  "data": {
    "user": {
      "id": "user_123",
      "email": "user@example.com",
      "name": "John Doe"
    },
    "organization": {
      "id": "org_456",
      "name": "Example Corp"
    }
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "Workflow executed successfully",
  "data": {
    "executionId": "exec_1756187766061_abc123",
    "workflowId": "workflow_1756187766061_evmoirnxu",
    "status": "SUCCESS",
    "startedAt": "2024-01-15T10:00:00Z",
    "completedAt": "2024-01-15T10:00:02Z",
    "duration": 2000,
    "inputData": {...},
    "actions": [
      {
        "type": "email",
        "status": "SUCCESS",
        "executedAt": "2024-01-15T10:00:01Z",
        "result": {
          "message": "Email action executed successfully",
          "recipient": "user@example.com",
          "messageId": "msg_123456"
        }
      }
    ]
  }
}
```

---

### 6. Get Workflow Executions
**GET** `/workflows/{workflowId}/executions`

Retrieves the execution history for a specific workflow.

**Path Parameters:**
- `workflowId` (string, required): Unique identifier of the workflow

**Query Parameters:**
- `limit` (integer, optional): Number of results to return (default: 50, max: 100)
- `offset` (integer, optional): Number of results to skip (default: 0)

**Response:**
```json
{
  "success": true,
  "message": "Workflow executions retrieved successfully",
  "data": [
    {
      "id": "exec_1756187766061_001",
      "workflowId": "workflow_1756187766061_evmoirnxu",
      "status": "SUCCESS",
      "startedAt": "2024-01-15T09:30:00Z",
      "completedAt": "2024-01-15T09:30:01Z",
      "durationMs": 1500,
      "inputData": {
        "email": "user1@example.com",
        "name": "John Doe"
      },
      "outputData": {
        "emailSent": true,
        "notificationSent": true
      }
    }
  ],
  "metadata": {
    "total": 157,
    "limit": 50,
    "offset": 0
  }
}
```

---

### 7. Get Workflow Statistics
**GET** `/workflows/{workflowId}/stats`

Retrieves comprehensive statistics and analytics for a specific workflow.

**Path Parameters:**
- `workflowId` (string, required): Unique identifier of the workflow

**Response:**
```json
{
  "success": true,
  "message": "Workflow statistics retrieved successfully",
  "data": {
    "workflowId": "workflow_1756187766061_evmoirnxu",
    "totalExecutions": 157,
    "successfulExecutions": 152,
    "failedExecutions": 5,
    "successRate": 96.82,
    "averageExecutionTime": 1350,
    "lastExecution": "2024-01-15T09:30:00Z",
    "executionsToday": 12,
    "executionsThisWeek": 89,
    "executionsThisMonth": 157,
    "monthlyTrend": [
      {
        "month": "2025-01",
        "executions": 45
      },
      {
        "month": "2025-02",
        "executions": 67
      }
    ],
    "errorBreakdown": {
      "timeout": 2,
      "network_error": 2,
      "invalid_data": 1
    },
    "performanceMetrics": {
      "p50": 1200,
      "p95": 2400,
      "p99": 3600
    }
  }
}
```

---

### 8. Get Workflow Status ⭐
**GET** `/workflows/{workflowId}/status`

Retrieves the current status and health information for a specific workflow.

**Path Parameters:**
- `workflowId` (string, required): Unique identifier of the workflow

**Response:**
```json
{
  "success": true,
  "message": "Workflow status retrieved successfully",
  "data": {
    "workflowId": "workflow_1756187766061_evmoirnxu",
    "status": "ACTIVE",
    "lastExecution": "2024-01-15T09:30:00Z",
    "nextExecution": "2024-01-16T09:00:00Z",
    "executionCount": 157,
    "errorCount": 5,
    "isHealthy": true,
    "healthMessage": "Workflow is running normally",
    "triggerType": "SCHEDULE",
    "triggerConfig": {
      "schedule": "0 9 * * *",
      "timezone": "UTC"
    },
    "actions": [
      {
        "type": "EMAIL",
        "status": "CONFIGURED",
        "lastExecuted": "2024-01-15T09:30:00Z"
      },
      {
        "type": "WEBHOOK",
        "status": "CONFIGURED",
        "lastExecuted": "2024-01-15T09:30:00Z"
      }
    ],
    "metadata": {
      "createdBy": "user_123",
      "organizationId": "org_456",
      "version": "1.0",
      "lastModified": "2024-01-15T10:00:00Z"
    }
  }
}
```

---

## Data Models

### Workflow Object
```json
{
  "id": "string",
  "name": "string",
  "description": "string",
  "status": "ACTIVE | INACTIVE",
  "triggerType": "EVENT | SCHEDULE | WEBHOOK | MANUAL",
  "triggerConfig": {
    "event": "string",
    "schedule": "string",
    "config": "object"
  },
  "actions": [
    {
      "type": "WEBHOOK | EMAIL | SMS | API_CALL | DATABASE",
      "config": "object"
    }
  ],
  "stats": {
    "totalExecutions": "integer",
    "successfulExecutions": "integer",
    "failedExecutions": "integer",
    "averageExecutionTime": "integer",
    "lastExecution": "datetime"
  },
  "createdAt": "datetime",
  "updatedAt": "datetime"
}
```

### WorkflowStatus Object
```json
{
  "workflowId": "string",
  "status": "ACTIVE | INACTIVE | PAUSED | ERROR",
  "lastExecution": "datetime",
  "nextExecution": "datetime",
  "executionCount": "integer",
  "errorCount": "integer",
  "isHealthy": "boolean",
  "healthMessage": "string",
  "triggerType": "EVENT | SCHEDULE | WEBHOOK | MANUAL",
  "triggerConfig": {
    "schedule": "string",
    "timezone": "string"
  },
  "actions": [
    {
      "type": "EMAIL | WEBHOOK | SMS | API_CALL | DATABASE",
      "status": "CONFIGURED | ACTIVE | INACTIVE | ERROR",
      "lastExecuted": "datetime"
    }
  ],
  "metadata": {
    "createdBy": "string",
    "organizationId": "string",
    "version": "string",
    "lastModified": "datetime"
  }
}
```

### WorkflowExecution Object
```json
{
  "id": "string",
  "workflowId": "string",
  "status": "SUCCESS | FAILED | RUNNING",
  "startedAt": "datetime",
  "completedAt": "datetime",
  "duration": "integer",
  "error": "string",
  "inputData": "object",
  "outputData": "object"
}
```

---

## Error Responses

### Standard Error Format
```json
{
  "success": false,
  "message": "Error message describing what went wrong",
  "error": "Detailed error information"
}
```

### Common HTTP Status Codes

- **200** - Success
- **201** - Created
- **400** - Bad Request (Invalid input)
- **401** - Unauthorized (Authentication required)
- **403** - Forbidden (Organization not found or insufficient permissions)
- **404** - Not Found (Workflow not found)
- **500** - Internal Server Error

---

## Examples

### Creating a Scheduled Workflow
```bash
curl -X POST http://localhost:3000/api/v1/workflows \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Daily Report",
    "description": "Generate daily usage reports",
    "trigger": {
      "type": "SCHEDULE",
      "schedule": "0 9 * * *",
      "config": {
        "timezone": "UTC"
      }
    },
    "actions": [
      {
        "type": "EMAIL",
        "config": {
          "template": "daily_report",
          "to": "admin@example.com",
          "subject": "Daily Usage Report"
        }
      }
    ]
  }'
```

### Checking Workflow Status
```bash
curl -X GET http://localhost:3000/api/v1/workflows/workflow_1756187766061_evmoirnxu/status \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Executing a Workflow
```bash
curl -X POST http://localhost:3000/api/v1/workflows/workflow_1756187766061_evmoirnxu/execute \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "data": {
      "user": {
        "id": "user_123",
        "email": "user@example.com"
      }
    }
  }'
```

---

## Notes

1. **Authentication**: All endpoints require a valid JWT token in the Authorization header
2. **Organization Context**: Workflows are scoped to the authenticated user's organization
3. **Rate Limiting**: API calls are subject to rate limiting based on your plan
4. **Webhooks**: For webhook-triggered workflows, ensure your webhook endpoints are publicly accessible
5. **Scheduling**: Cron expressions follow standard cron syntax (e.g., "0 9 * * *" for daily at 9 AM UTC)
6. **Error Handling**: Always check the response status and handle errors appropriately
7. **Pagination**: List endpoints support pagination with `limit` and `offset` parameters

---

## Support

For API support and questions:
- Email: api-support@skira.com
- Documentation: https://docs.skira.com/api
- Status Page: https://status.skira.com
