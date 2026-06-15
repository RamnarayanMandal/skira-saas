# 📚 Skira Enterprise API - Postman Collections Overview

## 🎯 Available Collections

This directory contains comprehensive Postman collections for testing and integrating with the Skira Enterprise Backend API. Choose the collection that best fits your needs.

## 📦 Collection Files

### 🚀 **Frontend Integration Collection (Recommended)**

| File | Version | Description | Use Case |
|------|---------|-------------|----------|
| `Skira-Enterprise-API-Frontend-Integration-v2.2.postman_collection.json` | v2.2 | **Complete frontend integration collection** with automated token management, comprehensive examples, and all endpoints | **Frontend developers, UI/UX testing, complete API exploration** |
| `Skira-Enterprise-Environment-Frontend-Integration-v2.2.postman_environment.json` | v2.2 | Environment variables for frontend integration | **Required with frontend collection** |

**Features:**
- ✅ Automated JWT token management
- ✅ Pre-configured test data
- ✅ Complete payment flow integration
- ✅ Multi-environment support
- ✅ Comprehensive examples for React, Vue, Angular
- ✅ Security best practices
- ✅ Error handling examples

### 🔧 **Complete API Collection**

| File | Version | Description | Use Case |
|------|---------|-------------|----------|
| `Skira-Enterprise-API-Complete-v2.1.postman_collection.json` | v2.1 | Complete API collection with payment features | **Backend testing, API validation, comprehensive testing** |
| `Skira-Enterprise-Environment-v2.1.postman_environment.json` | v2.1 | Environment variables for v2.1 | **Required with v2.1 collection** |

**Features:**
- ✅ All API endpoints
- ✅ Payment processing (Razorpay)
- ✅ Subscription management
- ✅ Advanced analytics
- ✅ Security features

### 📚 **Legacy Collections**

| File | Version | Description | Use Case |
|------|---------|-------------|----------|
| `Skira-Enterprise-API-Complete.postman_collection.json` | v2.0 | Legacy complete collection | **Backward compatibility, reference** |
| `Skira-Enterprise-Environment.postman_environment.json` | v2.0 | Legacy environment | **Required with v2.0 collection** |

## 🎯 **Which Collection Should You Use?**

### For Frontend Developers 🎨
**Use:** `Skira-Enterprise-API-Frontend-Integration-v2.2`
- **Why:** Specifically designed for frontend integration
- **Includes:** React, Vue, Angular examples
- **Features:** Automated token management, comprehensive workflows

### For Backend Testing 🔧
**Use:** `Skira-Enterprise-API-Complete-v2.1`
- **Why:** Complete API coverage with latest features
- **Includes:** All endpoints, payment processing, analytics
- **Features:** Comprehensive testing scenarios

### For API Validation ✅
**Use:** `Skira-Enterprise-API-Frontend-Integration-v2.2`
- **Why:** Most up-to-date with latest API structure
- **Includes:** All endpoints with proper examples
- **Features:** Automated validation, error handling

### For Legacy Support 🔄
**Use:** `Skira-Enterprise-API-Complete.postman_collection.json`
- **Why:** Backward compatibility
- **Includes:** v2.0 API structure
- **Features:** Reference for older implementations

## 🚀 **Quick Start Guide**

### 1. **Frontend Integration (Recommended)**

```bash
# Import these files into Postman:
1. Skira-Enterprise-API-Frontend-Integration-v2.2.postman_collection.json
2. Skira-Enterprise-Environment-Frontend-Integration-v2.2.postman_environment.json

# Set environment to: "Skira Enterprise API Environment v2.2 - Frontend Integration"
# Start with: ⚙️ System > Health Check
```

### 2. **Complete API Testing**

```bash
# Import these files into Postman:
1. Skira-Enterprise-API-Complete-v2.1.postman_collection.json
2. Skira-Enterprise-Environment-v2.1.postman_environment.json

# Set environment to: "Skira Enterprise API Environment v2.1"
# Start with: 🔐 Authentication > Generate OTP
```

## 📊 **Collection Comparison**

| Feature | Frontend v2.2 | Complete v2.1 | Legacy v2.0 |
|---------|---------------|---------------|-------------|
| **Endpoints** | ✅ All | ✅ All | ✅ All |
| **Token Management** | ✅ Automated | ✅ Manual | ✅ Manual |
| **Frontend Examples** | ✅ React/Vue/Angular | ❌ | ❌ |
| **Payment Integration** | ✅ Complete | ✅ Complete | ❌ |
| **Environment Variables** | ✅ Comprehensive | ✅ Standard | ✅ Basic |
| **Error Handling** | ✅ Advanced | ✅ Standard | ✅ Basic |
| **Documentation** | ✅ Complete | ✅ Standard | ✅ Basic |
| **Latest API** | ✅ v2.2 | ✅ v2.1 | ❌ v2.0 |

## 🔧 **Environment Configuration**

### Base URLs Available

```javascript
// Local Development
http://localhost:3000/api/v1

// Development
https://devapi.skaira.tech/api/v1

// Staging
https://staging-api.skaira.tech/api/v1

// Production
https://api.skaira.tech/api/v1
```

### Key Variables

| Variable | Description | Auto-Set |
|----------|-------------|----------|
| `baseUrl` | API base URL | ✅ |
| `accessToken` | JWT access token | ✅ |
| `refreshToken` | JWT refresh token | ✅ |
| `userId` | Current user ID | ✅ |
| `organizationId` | Current organization ID | ✅ |

## 📚 **Documentation**

### Frontend Integration
- **Guide:** `FRONTEND_INTEGRATION_README.md`
- **Features:** Complete frontend integration guide
- **Examples:** React, Vue, Angular code examples
- **Workflows:** Step-by-step integration workflows

### General Documentation
- **Guide:** `README.md`
- **Features:** General API documentation
- **Setup:** Basic setup instructions
- **Usage:** General usage guidelines

## 🎯 **Use Cases by Role**

### 👨‍💻 **Frontend Developer**
1. Import Frontend Integration v2.2 collection
2. Follow `FRONTEND_INTEGRATION_README.md`
3. Use provided React/Vue/Angular examples
4. Test complete user flows

### 🔧 **Backend Developer**
1. Import Complete v2.1 collection
2. Test all API endpoints
3. Validate payment flows
4. Check security features

### 🧪 **QA Tester**
1. Import Frontend Integration v2.2 collection
2. Use comprehensive test scenarios
3. Validate error handling
4. Test edge cases

### 📊 **API Consumer**
1. Import Frontend Integration v2.2 collection
2. Explore API structure
3. Understand request/response formats
4. Test integration points

## 🔄 **Migration Guide**

### From v2.0 to v2.2
1. **Export** your current environment variables
2. **Import** Frontend Integration v2.2 collection
3. **Update** environment variables
4. **Test** all endpoints
5. **Update** your integration code

### From v2.1 to v2.2
1. **Import** Frontend Integration v2.2 collection
2. **Compare** with your current setup
3. **Update** any custom scripts
4. **Test** new features

## 🆘 **Support**

### Documentation
- **Frontend Integration:** `FRONTEND_INTEGRATION_README.md`
- **General Guide:** `README.md`
- **API Docs:** `http://localhost:3000/api-docs`

### Issues
- **GitHub:** [Repository Issues](https://github.com/skira/backend)
- **Email:** support@skira.com

### Community
- **Discord:** [Skira Community](https://discord.gg/skira)
- **Slack:** [Skira Slack](https://skira.slack.com)

## 📈 **Version History**

### v2.2 (Current) - Frontend Integration Focus
- ✨ Automated token management
- 🎨 Frontend framework examples
- 🔄 Complete payment workflows
- 📧 Notification system
- 🔒 Enhanced security

### v2.1 - Payment & Analytics
- 💳 Razorpay integration
- 📊 Advanced analytics
- 🔗 Webhook management
- 🏗️ Domain-driven architecture

### v2.0 - Foundation
- 🔐 JWT authentication
- 👥 Multi-tenant support
- 🏢 Organization management
- 🔑 API key management

---

## 🎯 **Recommendation**

**For new projects and frontend integration, use the Frontend Integration v2.2 collection.** It provides the most comprehensive experience with automated features, complete examples, and the latest API structure.

**For existing projects, consider migrating to v2.2 for the enhanced features and better developer experience.**
