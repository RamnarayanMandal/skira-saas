# 📊 Billing History Endpoint

## 🔗 Endpoint Details

**URL:** `GET /api/v1/subscriptions/billing/history`

**Authentication:** Bearer Token Required

## 📋 Request Parameters

### Query Parameters
- `organizationId` (optional): Filter billing records by organization ID

### Headers
```
Authorization: Bearer <your_jwt_token>
Content-Type: application/json
```

## 📤 Request Examples

### Get all billing history
```bash
curl -X GET "http://localhost:3000/api/v1/subscriptions/billing/history" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json"
```

### Get billing history for specific organization
```bash
curl -X GET "http://localhost:3000/api/v1/subscriptions/billing/history?organizationId=cmer60nes0003ut90ltzsf5ij" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json"
```

## 📥 Response Format

### Success Response (200)
```json
{
  "success": true,
  "message": "Billing history retrieved successfully",
  "data": {
    "billingRecords": [
      {
        "id": "bill_123456789",
        "organizationId": "cmer60nes0003ut90ltzsf5ij",
        "period": "2024-01",
        "plan": "ENTERPRISE_MONTHLY",
        "usage": {
          "requests": 25000,
          "apiKeys": 12,
          "organizations": 3
        },
        "amount": "1179.00",
        "currency": "INR",
        "status": "PAID",
        "paidAt": "2024-01-15T10:30:00Z",
        "dueDate": "2024-01-31T23:59:59Z",
        "invoiceUrl": "https://example.com/invoice/123",
        "metadata": {},
        "createdAt": "2024-01-01T00:00:00Z",
        "updatedAt": "2024-01-15T10:30:00Z",
        "organization": {
          "id": "cmer60nes0003ut90ltzsf5ij",
          "name": "Test Organization",
          "email": "test@example.com"
        }
      }
    ],
    "total": 1,
    "hasRecords": true
  }
}
```

### No Records Found (200)
```json
{
  "success": true,
  "message": "No billing history found",
  "data": {
    "billingRecords": [],
    "total": 0,
    "hasRecords": false,
    "message": "No billing records found for this organization"
  }
}
```

### Error Response (401)
```json
{
  "success": false,
  "message": "Authentication required"
}
```

### Error Response (500)
```json
{
  "success": false,
  "message": "Failed to retrieve billing history",
  "error": "Database connection error"
}
```

## 🔍 Response Fields

### BillingRecord Object
- `id`: Unique billing record ID
- `organizationId`: Organization ID
- `period`: Billing period (e.g., "2024-01")
- `plan`: Subscription plan name
- `usage`: JSON object with usage details
- `amount`: Billing amount
- `currency`: Currency code (default: INR)
- `status`: Billing status (PENDING, PAID, FAILED, etc.)
- `paidAt`: Payment timestamp
- `dueDate`: Due date for payment
- `invoiceUrl`: Link to invoice (if available)
- `metadata`: Additional billing metadata
- `createdAt`: Record creation timestamp
- `updatedAt`: Last update timestamp
- `organization`: Organization details

### Response Metadata
- `total`: Total number of billing records
- `hasRecords`: Boolean indicating if records exist

## 🧪 Testing

### Using the Test Script
```bash
# Run the test script
npx ts-node src/domains/subscription/test-billing-history.ts
```

### Using Postman/Insomnia
1. Set method to `GET`
2. Set URL to `http://localhost:3000/api/v1/subscriptions/billing/history`
3. Add header: `Authorization: Bearer <your_token>`
4. Send request

### Using Browser Console
```javascript
fetch('http://localhost:3000/api/v1/subscriptions/billing/history', {
  method: 'GET',
  headers: {
    'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
    'Content-Type': 'application/json'
  }
})
.then(response => response.json())
.then(data => console.log(data));
```

## 🔧 Troubleshooting

### Common Issues

1. **401 Unauthorized**
   - Check if Bearer token is valid
   - Ensure token is not expired
   - Verify token format

2. **500 Internal Server Error**
   - Check server logs for database errors
   - Verify database connection
   - Check if BillingRecord table exists

3. **Empty Response**
   - No billing records exist for the organization
   - This is normal for new organizations

### Debug Logs
The endpoint logs the following information:
```
🔍 Getting billing history for user: cmetmn97g0003z1jswk7zabo1
🏢 Organization ID from query: cmer60nes0003ut90ltzsf5ij
📊 Found billing records: 1
```

## 📝 Notes

- Maximum 50 records returned per request
- Records are ordered by creation date (newest first)
- Organization ID is optional - if not provided, returns all records
- Requires authentication with valid JWT token
- Returns empty array if no billing records exist
