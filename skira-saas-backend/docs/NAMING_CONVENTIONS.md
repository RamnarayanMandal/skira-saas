# 📝 **Naming Conventions Guide**

## 🎯 **Overview**

This document defines the standardized naming conventions for the Skira Backend project to ensure consistency and maintainability across the codebase.

## 📁 **File Naming**

### **Controllers**
- **Pattern**: `kebab-case.controller.ts`
- **Examples**:
  - `organization.controller.ts`
  - `api-key.controller.ts`
  - `user-profile.controller.ts`
  - `payment-transaction.controller.ts`

### **Services**
- **Pattern**: `kebab-case.service.ts`
- **Examples**:
  - `organization.service.ts`
  - `api-key.service.ts`
  - `notification.service.ts`
  - `payment-provider.service.ts`

### **Routes**
- **Pattern**: `kebab-case.routes.ts`
- **Examples**:
  - `organization.routes.ts`
  - `api-key.routes.ts`
  - `user-profile.routes.ts`
  - `payment-transaction.routes.ts`

### **Schemas (Validation)**
- **Pattern**: `kebab-case.schema.ts`
- **Examples**:
  - `organization.schema.ts`
  - `api-key.schema.ts`
  - `user-profile.schema.ts`
  - `payment-transaction.schema.ts`

### **Types**
- **Pattern**: `kebab-case.ts`
- **Examples**:
  - `organization.ts`
  - `api-key.ts`
  - `user-profile.ts`
  - `payment-transaction.ts`

### **Middleware**
- **Pattern**: `kebab-case.middleware.ts`
- **Examples**:
  - `auth.middleware.ts`
  - `rate-limit.middleware.ts`
  - `validation.middleware.ts`
  - `error-handler.middleware.ts`

### **Tests**
- **Pattern**: `kebab-case.test.ts` or `kebab-case.spec.ts`
- **Examples**:
  - `organization.test.ts`
  - `api-key.test.ts`
  - `user-profile.spec.ts`
  - `payment-transaction.test.ts`

## 🏗️ **Class Naming**

### **Controllers**
- **Pattern**: `PascalCase + Controller`
- **Examples**:
  - `OrganizationController`
  - `ApiKeyController`
  - `UserProfileController`
  - `PaymentTransactionController`

### **Services**
- **Pattern**: `PascalCase + Service`
- **Examples**:
  - `OrganizationService`
  - `ApiKeyService`
  - `NotificationService`
  - `PaymentProviderService`

### **Models/Entities**
- **Pattern**: `PascalCase`
- **Examples**:
  - `Organization`
  - `ApiKey`
  - `UserProfile`
  - `PaymentTransaction`

### **Interfaces**
- **Pattern**: `I + PascalCase`
- **Examples**:
  - `IOrganizationService`
  - `IApiKeyService`
  - `INotificationProvider`
  - `IPaymentProcessor`

### **Types**
- **Pattern**: `PascalCase`
- **Examples**:
  - `OrganizationConfig`
  - `ApiKeyPermissions`
  - `UserProfileData`
  - `PaymentTransactionStatus`

## 🔧 **Function Naming**

### **Controllers**
- **Pattern**: `camelCase` with descriptive action
- **Examples**:
  - `getOrganizations()`
  - `createApiKey()`
  - `updateUserProfile()`
  - `processPaymentTransaction()`

### **Services**
- **Pattern**: `camelCase` with descriptive action
- **Examples**:
  - `getOrganizationById()`
  - `createApiKeyForUser()`
  - `updateUserProfileData()`
  - `processPaymentTransaction()`

### **Private Methods**
- **Pattern**: `camelCase` with descriptive action
- **Examples**:
  - `validateOrganizationData()`
  - `generateApiKeyHash()`
  - `sanitizeUserInput()`
  - `calculateTransactionFee()`

## 📊 **Variable Naming**

### **Constants**
- **Pattern**: `UPPER_SNAKE_CASE`
- **Examples**:
  - `MAX_RETRY_ATTEMPTS`
  - `DEFAULT_PAGE_SIZE`
  - `API_RATE_LIMIT`
  - `JWT_TOKEN_EXPIRY`

### **Configuration Variables**
- **Pattern**: `camelCase`
- **Examples**:
  - `databaseUrl`
  - `apiKeySecret`
  - `maxFileSize`
  - `sessionTimeout`

### **Local Variables**
- **Pattern**: `camelCase`
- **Examples**:
  - `organizationData`
  - `apiKeyHash`
  - `userProfile`
  - `transactionId`

### **Boolean Variables**
- **Pattern**: `camelCase` with `is`, `has`, `can`, `should` prefix
- **Examples**:
  - `isActive`
  - `hasPermission`
  - `canAccess`
  - `shouldRetry`

## 🗄️ **Database Naming**

### **Tables**
- **Pattern**: `snake_case` (plural)
- **Examples**:
  - `organizations`
  - `api_keys`
  - `user_profiles`
  - `payment_transactions`

### **Columns**
- **Pattern**: `snake_case`
- **Examples**:
  - `organization_id`
  - `api_key_hash`
  - `user_profile_data`
  - `transaction_status`

### **Indexes**
- **Pattern**: `idx_<table>_<columns>`
- **Examples**:
  - `idx_organizations_owner_id`
  - `idx_api_keys_user_id`
  - `idx_user_profiles_email`
  - `idx_payment_transactions_status`

### **Foreign Keys**
- **Pattern**: `fk_<table>_<referenced_table>`
- **Examples**:
  - `fk_organizations_users`
  - `fk_api_keys_organizations`
  - `fk_user_profiles_users`
  - `fk_payment_transactions_organizations`

## 🔌 **API Endpoint Naming**

### **REST Endpoints**
- **Pattern**: `kebab-case` (plural for resources)
- **Examples**:
  - `/api/organizations`
  - `/api/api-keys`
  - `/api/user-profiles`
  - `/api/payment-transactions`

### **Query Parameters**
- **Pattern**: `camelCase`
- **Examples**:
  - `?pageSize=10`
  - `?startDate=2024-01-01`
  - `?includeDeleted=true`
  - `?sortBy=createdAt`

### **Request/Response Bodies**
- **Pattern**: `camelCase`
- **Examples**:
  ```json
  {
    "organizationName": "Acme Corp",
    "apiKeyPermissions": ["read", "write"],
    "userProfileData": {
      "firstName": "John",
      "lastName": "Doe"
    },
    "transactionAmount": 100.50
  }
  ```

## 🧪 **Test Naming**

### **Test Files**
- **Pattern**: `kebab-case.test.ts`
- **Examples**:
  - `organization.test.ts`
  - `api-key.test.ts`
  - `user-profile.test.ts`
  - `payment-transaction.test.ts`

### **Test Suites**
- **Pattern**: `PascalCase`
- **Examples**:
  - `OrganizationController`
  - `ApiKeyService`
  - `UserProfileValidation`
  - `PaymentTransactionProcessing`

### **Test Cases**
- **Pattern**: `should + description`
- **Examples**:
  - `should create organization successfully`
  - `should validate api key permissions`
  - `should update user profile data`
  - `should process payment transaction`

## 📦 **Package/Module Naming**

### **NPM Packages**
- **Pattern**: `kebab-case`
- **Examples**:
  - `@skira/organization-service`
  - `@skira/api-key-manager`
  - `@skira/user-profile-validator`
  - `@skira/payment-processor`

### **Internal Modules**
- **Pattern**: `kebab-case`
- **Examples**:
  - `organization-management`
  - `api-key-tracking`
  - `user-profile-service`
  - `payment-transaction-handler`

## 🎨 **CSS/SCSS Naming**

### **CSS Classes**
- **Pattern**: `kebab-case`
- **Examples**:
  - `.organization-card`
  - `.api-key-list`
  - `.user-profile-form`
  - `.payment-transaction-table`

### **CSS Variables**
- **Pattern**: `kebab-case`
- **Examples**:
  - `--primary-color`
  - `--border-radius`
  - `--font-size-large`
  - `--spacing-unit`

## 🔧 **Configuration Files**

### **Environment Files**
- **Pattern**: `kebab-case.env`
- **Examples**:
  - `.env.development`
  - `.env.production`
  - `.env.staging`
  - `.env.test`

### **Config Files**
- **Pattern**: `kebab-case.config.js`
- **Examples**:
  - `database.config.js`
  - `api-server.config.js`
  - `email-service.config.js`
  - `payment-gateway.config.js`

## 📋 **Documentation Files**

### **Markdown Files**
- **Pattern**: `UPPER_SNAKE_CASE.md`
- **Examples**:
  - `API_DOCUMENTATION.md`
  - `SETUP_GUIDE.md`
  - `DEPLOYMENT_INSTRUCTIONS.md`
  - `CONTRIBUTING_GUIDELINES.md`

### **Code Documentation**
- **Pattern**: `JSDoc` style comments
- **Examples**:
  ```typescript
  /**
   * Creates a new organization
   * @param organizationData - The organization data
   * @param userId - The user ID creating the organization
   * @returns Promise<Organization>
   */
  async createOrganization(organizationData: CreateOrganizationRequest, userId: string): Promise<Organization>
  ```

## ✅ **Best Practices**

### **Do's**
- ✅ Use descriptive names that clearly indicate purpose
- ✅ Be consistent within each category
- ✅ Use abbreviations sparingly and only when widely understood
- ✅ Follow the established patterns for each type
- ✅ Use plural forms for collections/resources
- ✅ Use singular forms for individual items

### **Don'ts**
- ❌ Don't use abbreviations unless they're widely understood
- ❌ Don't mix naming conventions within the same category
- ❌ Don't use overly short or cryptic names
- ❌ Don't use reserved words or keywords
- ❌ Don't use special characters except hyphens and underscores where appropriate

## 🔄 **Migration Guidelines**

When updating existing code to follow these conventions:

1. **Update files gradually** - Don't change everything at once
2. **Update related files together** - Keep related files consistent
3. **Update documentation** - Ensure documentation reflects new naming
4. **Update tests** - Ensure tests use the new naming conventions
5. **Update imports** - Update all import statements
6. **Update database** - Update database schema if necessary

## 📚 **Tools and Automation**

### **ESLint Rules**
```json
{
  "rules": {
    "naming-convention": [
      "error",
      {
        "selector": "class",
        "format": ["PascalCase"]
      },
      {
        "selector": "function",
        "format": ["camelCase"]
      },
      {
        "selector": "variable",
        "format": ["camelCase", "UPPER_CASE"]
      }
    ]
  }
}
```

### **Prettier Configuration**
```json
{
  "singleQuote": true,
  "trailingComma": "es5",
  "printWidth": 80,
  "tabWidth": 2
}
```

---

**Remember**: Consistency is key! Once you establish a naming convention, stick to it throughout the project.
