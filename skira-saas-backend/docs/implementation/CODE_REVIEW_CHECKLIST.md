# Code Review Checklist & Standards

## Overview
This checklist ensures that all code changes meet our quality standards before being merged. Every pull request must pass all applicable checks.

## Pre-Review Checklist (Author)

### ✅ Code Quality
- [ ] **ESLint**: No errors, warnings addressed
- [ ] **TypeScript**: No type errors
- [ ] **Prettier**: Code properly formatted
- [ ] **Imports**: Properly ordered and no unused imports
- [ ] **Naming**: Variables, functions, classes follow naming conventions

### ✅ Testing
- [ ] **Unit Tests**: Added/updated for new functionality
- [ ] **Integration Tests**: Added for API endpoints
- [ ] **Test Coverage**: >80% for new code
- [ ] **Edge Cases**: Error conditions and edge cases covered
- [ ] **Test Naming**: Clear, descriptive test names

### ✅ Security
- [ ] **Input Validation**: All user inputs validated
- [ ] **SQL Injection**: Parameterized queries used
- [ ] **XSS Prevention**: User input properly sanitized
- [ ] **Authentication**: Proper authorization checks
- [ ] **Secrets**: No hardcoded credentials

### ✅ Documentation
- [ ] **Code Comments**: Complex logic documented
- [ ] **API Documentation**: Endpoints documented in Swagger
- [ ] **README Updates**: Documentation updated if needed
- [ ] **Changelog**: Changes documented in changelog

### ✅ Performance
- [ ] **Database Queries**: Optimized, using indexes
- [ ] **Memory Usage**: No memory leaks
- [ ] **Bundle Size**: Not significantly increased
- [ ] **Response Times**: Meet performance requirements

## Code Review Checklist (Reviewer)

### 🔍 Code Structure & Architecture
- [ ] **Separation of Concerns**: Logic properly separated
- [ ] **DRY Principle**: No code duplication
- [ ] **SOLID Principles**: Code follows SOLID principles
- [ ] **Error Handling**: Proper error handling throughout
- [ ] **Logging**: Appropriate logging added

### 🔍 Security Review
- [ ] **OWASP Top 10**: No violations of security best practices
- [ ] **Data Validation**: All inputs validated on server-side
- [ ] **CORS**: Properly configured for the environment
- [ ] **Rate Limiting**: Implemented where necessary
- [ ] **Data Encryption**: Sensitive data properly encrypted

### 🔍 Performance Review
- [ ] **Algorithm Complexity**: O(n) complexity appropriate
- [ ] **Database Queries**: N+1 queries avoided
- [ ] **Caching**: Implemented where beneficial
- [ ] **Resource Cleanup**: Proper cleanup of resources
- [ ] **Async/Await**: Properly used for I/O operations

### 🔍 Testing Review
- [ ] **Test Quality**: Tests are meaningful and thorough
- [ ] **Mock Usage**: Appropriate use of mocks vs real dependencies
- [ ] **Test Isolation**: Tests don't depend on each other
- [ ] **Coverage**: New code adequately covered
- [ ] **CI/CD**: Tests pass in CI environment

### 🔍 Documentation Review
- [ ] **Inline Comments**: Explain complex business logic
- [ ] **Function Documentation**: JSDoc comments for public APIs
- [ ] **API Documentation**: Swagger docs updated
- [ ] **README**: Updated with new features/changes
- [ ] **Changelog**: Entry added for user-facing changes

## Automated Quality Gates

### Must Pass Before Merge
- [ ] **Build**: Project builds successfully
- [ ] **Lint**: ESLint passes with no errors
- [ ] **Type Check**: TypeScript compilation succeeds
- [ ] **Tests**: All tests pass
- [ ] **Coverage**: Minimum coverage thresholds met
- [ ] **Security**: Security scan passes
- [ ] **Performance**: Performance benchmarks met

## Code Review Process

### 1. Pre-Review Preparation
```bash
# Run all quality checks locally
npm run quality:check
npm run quality:coverage
npm run quality:security

# Ensure tests pass
npm run test:coverage

# Build successfully
npm run build
```

### 2. Review Process
1. **Automated Checks**: All CI checks must pass
2. **Peer Review**: At least one team member reviews
3. **Lead Review**: Tech lead reviews for major changes
4. **Testing**: QA validates functionality if needed

### 3. Post-Merge Validation
- [ ] **Deployment**: Code deploys successfully to staging
- [ ] **Integration Tests**: Pass in staging environment
- [ ] **Performance**: No performance regressions
- [ ] **Monitoring**: No new errors in production logs

## Code Standards by Category

### TypeScript Standards
```typescript
// ✅ GOOD: Explicit return types
export async function processPayment(
  paymentData: PaymentInput
): Promise<PaymentResult> {
  // Implementation
}

// ✅ GOOD: Proper error handling
export async function safeOperation(): Promise<Result> {
  try {
    return await riskyOperation();
  } catch (error) {
    logger.error('Operation failed', { error: error.message });
    throw new AppError('OPERATION_FAILED', error.message);
  }
}

// ❌ BAD: Any type usage
function processData(data: any) { // Use proper types
  return data;
}
```

### Database Standards
```typescript
// ✅ GOOD: Parameterized queries
const user = await prisma.user.findUnique({
  where: { email: input.email }
});

// ✅ GOOD: Proper indexing
// Ensure email field is indexed in schema

// ❌ BAD: Raw SQL concatenation
const query = `SELECT * FROM users WHERE email = '${input.email}'`;
```

### API Standards
```typescript
// ✅ GOOD: Input validation
app.post('/api/users', validateUserInput, async (req, res) => {
  const validatedData = req.validatedData;
  // Process validated data
});

// ✅ GOOD: Proper error responses
app.use((error, req, res, next) => {
  logger.error('Request error', { error: error.message });
  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});
```

### Testing Standards
```typescript
// ✅ GOOD: Descriptive test names
describe('PaymentService', () => {
  describe('processPayment', () => {
    it('should successfully process valid payment', async () => {
      // Test implementation
    });

    it('should throw error for invalid payment data', async () => {
      // Test implementation
    });
  });
});

// ✅ GOOD: Proper mocking
const mockPaymentProvider = {
  charge: jest.fn()
};

// ❌ BAD: Testing implementation details
it('should call payment provider with correct parameters', () => {
  // Avoid testing private methods
});
```

## Review Comments Template

### Requesting Changes
```
## 🔄 Changes Requested

**Issue:** [Brief description]

**Current Code:**
```typescript
// Current implementation
```

**Suggested Fix:**
```typescript
// Improved implementation
```

**Reasoning:** [Explain why this change is needed]

**Testing:** [How to test the fix]
```

### Approving with Suggestions
```
## ✅ Approved with Suggestions

**Suggestions for future improvement:**
- [Suggestion 1]
- [Suggestion 2]

**Non-blocking comments:**
- [Minor improvement suggestions]
```

## Quality Metrics Tracking

### Individual Reviewer Metrics
- **Review Velocity**: Average time to review PR
- **Defect Rate**: Bugs found per PR reviewed
- **Feedback Quality**: Reviewer feedback ratings

### Team Metrics
- **PR Cycle Time**: Time from PR creation to merge
- **Review Coverage**: Percentage of PRs reviewed by multiple people
- **Defect Leakage**: Bugs found in production vs code review

## Tools & Integration

### Automated Tools
- **ESLint**: Code linting and style enforcement
- **SonarQube**: Code quality and security analysis
- **Jest**: Unit testing with coverage reporting
- **Dependabot**: Automated dependency updates

### Manual Review Tools
- **GitHub PR Review**: Built-in review tools
- **CodeStream**: IDE-integrated code review
- **Mermaid**: Architecture diagram reviews

## Escalation Process

### When to Escalate
1. **Security Concerns**: Immediately escalate to security team
2. **Architecture Changes**: Require lead architect review
3. **Performance Issues**: Require performance team review
4. **Breaking Changes**: Require product team approval

### Escalation Template
```
## 🚨 ESCALATION REQUIRED

**Type:** [Security/Architecture/Performance/Breaking Change]

**Impact:** [High/Medium/Low]

**Timeline:** [Urgent/Within 24h/Within 1 week]

**Required Reviewers:** [@user1, @user2]

**Description:** [Detailed explanation of the concern]
```

This comprehensive checklist ensures consistent, high-quality code across all team members and projects.
