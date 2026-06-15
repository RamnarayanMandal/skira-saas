# Quick Start Guide - Skira API Collections

## 🚀 Get Started in 2 Minutes

### Step 1: Import to Postman
```bash
Import: api-collections/postman/skira-enterprise-complete-v3.json
Import: api-collections/environments/development.json
```

### Step 2: Set Environment
- Select "Development" environment in Postman
- Update `baseUrl` if needed (default: `http://localhost:3000/api/v1`)

### Step 3: Authenticate
1. **Generate OTP** → `POST /auth/otp/generate`
   ```json
   {
     "mobileNumber": "+1234567890",
     "fullName": "Test User"
   }
   ```

2. **Verify OTP** → `POST /auth/otp/verify`
   ```json
   {
     "mobileNumber": "+1234567890", 
     "otp": "123456"
   }
   ```
   ✅ Tokens auto-saved to environment variables

### Step 4: Test Enterprise Features
- **Workflows**: Create automation workflows
- **API Keys**: Generate enterprise API keys
- **Organizations**: Setup multi-tenant orgs
- **Analytics**: View real-time metrics

## 📁 File Structure Summary

```
api-collections/
├── postman/
│   └── skira-enterprise-complete-v3.json  ← USE THIS
├── environments/
│   ├── development.json                   ← FOR LOCAL DEV
│   └── production.json                    ← FOR PROD
└── legacy/                               ← OLD FILES
```

## 🔑 Key Collections

| Collection | Purpose | Endpoints |
|------------|---------|-----------|
| **skira-enterprise-complete-v3.json** | **MAIN** - Complete API | **63** |
| skira-enterprise-basic-v2.json | Legacy basic API | 15 |
| skira-api-comprehensive-v1.json | Old comprehensive | 25 |

## ⚡ Most Used Endpoints

### Authentication
- `POST /auth/otp/generate` - Get OTP
- `POST /auth/otp/verify` - Login & get tokens

### Core Features  
- `GET /workflows` - List automation workflows
- `POST /workflows` - Create new workflow
- `GET /analytics/realtime` - Real-time metrics
- `POST /api-keys` - Generate API key

### Enterprise
- `POST /organizations` - Create organization
- `GET /subscriptions` - Billing & plans
- `POST /webhooks` - Setup integrations

---
**💡 Tip**: Use the complete v3 collection for all new development!
