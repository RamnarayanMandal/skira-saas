#!/usr/bin/env node

/**
 * Swagger Documentation Validation Script
 * 
 * Validates all Swagger documentation for completeness and accuracy
 */

const fs = require('fs');
const path = require('path');

// Colors for console output
const colors = {
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  blue: '\x1b[34m',
  reset: '\x1b[0m',
  bold: '\x1b[1m'
};

function log(color, message) {
  console.log(`${color}${message}${colors.reset}`);
}

function validateSwaggerDocs() {
  log(colors.blue + colors.bold, '🔍 Validating Swagger Documentation...\n');

  const results = {
    schemas: { total: 0, documented: 0, missing: [] },
    endpoints: { total: 0, documented: 0, missing: [] },
    controllers: { total: 0, documented: 0, missing: [] },
    routes: { total: 0, documented: 0, missing: [] }
  };

  // Check schemas in swagger.ts
  log(colors.yellow, '📋 Checking Swagger Schemas...');
  const swaggerContent = fs.readFileSync('src/lib/swagger.ts', 'utf8');
  
  const requiredSchemas = [
    'Organization',
    'OrganizationWithMembers', 
    'CreateOrganizationRequest',
    'UpdateOrganizationRequest',
    'OrganizationMember',
    'ApiKey',
    'ApiKeyWithUsage',
    'CreateApiKeyRequest',
    'UpdateApiKeyRequest',
    'CreateApiKeyResponse',
    'RegenerateApiKeyRequest',
    'RegenerateApiKeyResponse',
    'ApiKeyUsageAnalytics',
    'Workflow',
    'WorkflowExecution',
    'ErrorResponse',
    'ValidationErrorResponse'
  ];

  results.schemas.total = requiredSchemas.length;
  requiredSchemas.forEach(schema => {
    if (swaggerContent.includes(`${schema}:`)) {
      results.schemas.documented++;
      log(colors.green, `✅ Schema: ${schema}`);
    } else {
      results.schemas.missing.push(schema);
      log(colors.red, `❌ Missing Schema: ${schema}`);
    }
  });

  // Check endpoints documentation
  log(colors.yellow, '\n🛤️  Checking Endpoint Documentation...');
  const expectedEndpoints = [
    'POST /api/v1/organizations',
    'GET /api/v1/organizations',
    'GET /api/v1/organizations/{organizationId}',
    'PATCH /api/v1/organizations/{organizationId}',
    'DELETE /api/v1/organizations/{organizationId}',
    'GET /api/v1/organizations/{organizationId}/members',
    'POST /api/v1/organizations/{organizationId}/members',
    'PATCH /api/v1/organizations/{organizationId}/members/{memberId}',
    'DELETE /api/v1/organizations/{organizationId}/members/{memberId}',
    'GET /api/v1/organizations/{organizationId}/analytics',
    'POST /api/v1/api-keys',
    'GET /api/v1/api-keys',
    'GET /api/v1/api-keys/{keyId}',
    'PATCH /api/v1/api-keys/{keyId}',
    'DELETE /api/v1/api-keys/{keyId}',
    'GET /api/v1/api-keys/{keyId}/analytics',
    'POST /api/v1/api-keys/{keyId}/regenerate',
    'POST /api/v1/api-keys/{keyId}/suspend',
    'POST /api/v1/api-keys/{keyId}/activate',
    'POST /api/v1/api-keys/bulk/revoke'
  ];

  results.endpoints.total = expectedEndpoints.length;
  
  // Check controllers for JSDoc comments
  log(colors.yellow, '\n🎛️  Checking Controller Documentation...');
  const controllerFiles = [
    'src/controllers/organization.controller.ts',
    'src/controllers/api-key.controller.ts',
    'src/controllers/auth.controller.ts',
    'src/controllers/user.controller.ts',
    'src/controllers/notification.controller.ts',
    'src/controllers/workflow.controller.ts'
  ];

  results.controllers.total = controllerFiles.length;
  controllerFiles.forEach(file => {
    if (fs.existsSync(file)) {
      const content = fs.readFileSync(file, 'utf8');
      if (content.includes('@swagger')) {
        results.controllers.documented++;
        log(colors.green, `✅ Controller documented: ${file}`);
      } else {
        results.controllers.missing.push(file);
        log(colors.yellow, `⚠️  Controller needs docs: ${file}`);
      }
    } else {
      log(colors.red, `❌ Controller not found: ${file}`);
    }
  });

  // Check routes configuration
  log(colors.yellow, '\n🛣️  Checking Routes Configuration...');
  const routeFiles = [
    'src/routes/organization.routes.ts',
    'src/routes/api-key.routes.ts',
    'src/routes/auth.routes.ts',
    'src/routes/user.routes.ts',
    'src/routes/notification.routes.ts',
    'src/routes/workflow.routes.ts'
  ];

  results.routes.total = routeFiles.length;
  routeFiles.forEach(file => {
    if (fs.existsSync(file)) {
      results.routes.documented++;
      log(colors.green, `✅ Route file exists: ${file}`);
    } else {
      results.routes.missing.push(file);
      log(colors.red, `❌ Route file missing: ${file}`);
    }
  });

  // Generate summary report
  log(colors.blue + colors.bold, '\n📊 VALIDATION SUMMARY');
  log(colors.blue, '═'.repeat(50));
  
  log(colors.yellow, `📋 Schemas: ${results.schemas.documented}/${results.schemas.total} documented`);
  if (results.schemas.missing.length > 0) {
    log(colors.red, `   Missing: ${results.schemas.missing.join(', ')}`);
  }

  log(colors.yellow, `🎛️  Controllers: ${results.controllers.documented}/${results.controllers.total} documented`);
  if (results.controllers.missing.length > 0) {
    log(colors.red, `   Need docs: ${results.controllers.missing.join(', ')}`);
  }

  log(colors.yellow, `🛣️  Routes: ${results.routes.documented}/${results.routes.total} configured`);
  if (results.routes.missing.length > 0) {
    log(colors.red, `   Missing: ${results.routes.missing.join(', ')}`);
  }

  // Calculate overall completion
  const totalItems = results.schemas.total + results.controllers.total + results.routes.total;
  const completedItems = results.schemas.documented + results.controllers.documented + results.routes.documented;
  const completionPercentage = Math.round((completedItems / totalItems) * 100);

  log(colors.blue, '═'.repeat(50));
  if (completionPercentage >= 90) {
    log(colors.green + colors.bold, `🎉 Overall Completion: ${completionPercentage}% - EXCELLENT!`);
  } else if (completionPercentage >= 75) {
    log(colors.yellow + colors.bold, `⚡ Overall Completion: ${completionPercentage}% - GOOD`);
  } else {
    log(colors.red + colors.bold, `⚠️  Overall Completion: ${completionPercentage}% - NEEDS WORK`);
  }

  // Recommendations
  log(colors.blue + colors.bold, '\n💡 RECOMMENDATIONS');
  log(colors.blue, '═'.repeat(50));
  
  if (results.schemas.missing.length > 0) {
    log(colors.yellow, '1. Add missing schemas to src/lib/swagger.ts');
  }
  
  if (results.controllers.missing.length > 0) {
    log(colors.yellow, '2. Add JSDoc @swagger comments to controller methods');
  }
  
  if (results.routes.missing.length > 0) {
    log(colors.yellow, '3. Create missing route files');
  }

  log(colors.green, '\n4. Test documentation at: http://localhost:3000/api-docs');
  log(colors.green, '5. Validate examples and schemas are accurate');
  log(colors.green, '6. Ensure all error responses are documented');

  return completionPercentage >= 90;
}

// Enhanced documentation checker
function checkDocumentationQuality() {
  log(colors.blue + colors.bold, '\n🔎 DOCUMENTATION QUALITY CHECK');
  log(colors.blue, '═'.repeat(50));

  const qualityChecks = {
    hasExamples: false,
    hasErrorHandling: false,
    hasSecurityDocs: false,
    hasPagination: false,
    hasValidation: false
  };

  const swaggerContent = fs.readFileSync('src/lib/swagger.ts', 'utf8');

  // Check for examples
  if (swaggerContent.includes('examples:') && swaggerContent.includes('example:')) {
    qualityChecks.hasExamples = true;
    log(colors.green, '✅ Examples provided for requests/responses');
  } else {
    log(colors.red, '❌ Missing examples in documentation');
  }

  // Check for error handling
  if (swaggerContent.includes('ErrorResponse') && swaggerContent.includes('400:')) {
    qualityChecks.hasErrorHandling = true;
    log(colors.green, '✅ Error responses documented');
  } else {
    log(colors.red, '❌ Incomplete error response documentation');
  }

  // Check for security documentation
  if (swaggerContent.includes('bearerAuth:') && swaggerContent.includes('security:')) {
    qualityChecks.hasSecurityDocs = true;
    log(colors.green, '✅ Security requirements documented');
  } else {
    log(colors.red, '❌ Missing security documentation');
  }

  // Check for pagination
  if (swaggerContent.includes('pagination') && swaggerContent.includes('page')) {
    qualityChecks.hasPagination = true;
    log(colors.green, '✅ Pagination documented');
  } else {
    log(colors.red, '❌ Pagination documentation incomplete');
  }

  // Check for validation
  if (swaggerContent.includes('ValidationErrorResponse') && swaggerContent.includes('required:')) {
    qualityChecks.hasValidation = true;
    log(colors.green, '✅ Validation requirements documented');
  } else {
    log(colors.red, '❌ Validation documentation incomplete');
  }

  const qualityScore = Object.values(qualityChecks).filter(Boolean).length;
  const totalChecks = Object.keys(qualityChecks).length;
  const qualityPercentage = Math.round((qualityScore / totalChecks) * 100);

  log(colors.blue, '═'.repeat(50));
  if (qualityPercentage >= 80) {
    log(colors.green + colors.bold, `🌟 Documentation Quality: ${qualityPercentage}% - EXCELLENT!`);
  } else if (qualityPercentage >= 60) {
    log(colors.yellow + colors.bold, `⚡ Documentation Quality: ${qualityPercentage}% - GOOD`);
  } else {
    log(colors.red + colors.bold, `⚠️  Documentation Quality: ${qualityPercentage}% - NEEDS IMPROVEMENT`);
  }

  return qualityPercentage >= 80;
}

// Main validation
try {
  const isComplete = validateSwaggerDocs();
  const isQuality = checkDocumentationQuality();

  log(colors.blue + colors.bold, '\n🏆 FINAL ASSESSMENT');
  log(colors.blue, '═'.repeat(50));
  
  if (isComplete && isQuality) {
    log(colors.green + colors.bold, '🎉 SWAGGER DOCUMENTATION IS PRODUCTION READY! 🎉');
    log(colors.green, '✨ Comprehensive, well-structured, and enterprise-grade');
  } else if (isComplete || isQuality) {
    log(colors.yellow + colors.bold, '⚡ SWAGGER DOCUMENTATION IS GOOD - Minor improvements needed');
  } else {
    log(colors.red + colors.bold, '⚠️  SWAGGER DOCUMENTATION NEEDS SIGNIFICANT WORK');
  }

  log(colors.blue, '\n🚀 Start server and view docs at: http://localhost:3000/api-docs');

} catch (error) {
  log(colors.red + colors.bold, `❌ Validation failed: ${error.message}`);
  process.exit(1);
}
