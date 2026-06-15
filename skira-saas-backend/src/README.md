# Enterprise Source Code Structure

## Overview
This `src` directory follows enterprise-grade architectural patterns with domain-driven design (DDD) and clean architecture principles. The structure promotes maintainability, scalability, and clear separation of concerns.

## Architecture Principles

### 1. Domain-Driven Design (DDD)
- **Business domains** are the primary organizing principle
- Each domain encapsulates related business logic
- Clear domain boundaries prevent cross-cutting concerns

### 2. Clean Architecture
- **Infrastructure layer** handles external concerns
- **Shared utilities** for cross-domain functionality
- **Domain isolation** for business logic

### 3. Enterprise Patterns
- **Consistent structure** across all domains
- **Separation of concerns** at multiple levels
- **Modularity** for easy testing and maintenance

## Directory Structure

```
src/
├── app.ts                    # Application entry point
├── index.ts                  # Main server entry
├── config/                   # Application configuration
├── domains/                  # Business domain modules
│   ├── auth/                # Authentication & authorization
│   ├── analytics/           # Analytics & reporting
│   ├── notification/        # Email, SMS, push notifications
│   ├── organization/        # Organization management
│   ├── payment/             # Payment processing
│   ├── security/            # Security & audit
│   ├── subscription/        # Subscription management
│   ├── user/                # User management & API keys
│   └── workflow/            # Workflow & webhooks
├── infrastructure/          # Infrastructure & external services
├── lib/                     # Core libraries
├── modules/                 # Legacy module system (to be migrated)
└── shared/                  # Cross-domain utilities
    ├── controllers/         # Shared controllers (health, etc.)
    ├── middlewares/         # Common middlewares
    ├── routes/              # Shared routes
    ├── services/            # Cross-domain services
    ├── config/              # Shared configuration
    ├── constants/           # Application constants
    ├── decorators/          # Custom decorators
    ├── enums/               # Shared enumerations
    ├── exceptions/          # Custom exception classes
    ├── interfaces/          # Shared interfaces
    ├── lib/                 # Shared libraries
    ├── types/               # Shared type definitions
    └── utils/               # Utility functions
```

## Domain Structure

Each domain follows a consistent internal structure:

```
domains/[domain-name]/
├── controllers/             # HTTP request handlers
├── services/               # Business logic services
├── routes/                 # Express route definitions
├── schemas/                # Validation schemas (Zod)
├── types/                  # Domain-specific types
└── middlewares/            # Domain-specific middlewares
```

### Domain Responsibilities

#### 🔐 Auth Domain
- User authentication & authorization
- OAuth providers (Google, GitHub, Apple, etc.)
- JWT token management
- Session management
- Onboarding flows

#### 📊 Analytics Domain
- User behavior tracking
- Business intelligence
- Performance metrics
- Reporting dashboards
- Advanced analytics

#### 📧 Notification Domain
- Email notifications
- SMS messaging
- Push notifications
- Template management
- Event-driven notifications

#### 🏢 Organization Domain
- Multi-tenant organization management
- Team member management
- Organization settings
- Invitation system
- Role-based access control

#### 💳 Payment Domain
- Payment processing (Stripe, Razorpay, PayPal)
- Subscription billing
- Enterprise payment solutions
- Webhook handling
- Indian payment compliance

#### 🛡️ Security Domain
- Security auditing
- GDPR compliance
- IP management
- Security dashboards
- Audit logging

#### 📋 Subscription Domain
- Subscription lifecycle management
- Plan management
- Usage tracking
- Data retention policies
- Billing cycles

#### 👤 User Domain
- User profile management
- API key management
- User preferences
- Account settings
- User analytics

#### ⚡ Workflow Domain
- Automation workflows
- Webhook management
- Event processing
- Background jobs
- Integration points

## Infrastructure Layer

```
infrastructure/
├── services/               # External service integrations
├── types/                  # Infrastructure types
└── use-cases/             # Application use cases
```

## Shared Layer

The shared layer contains cross-cutting concerns used by multiple domains:

- **Controllers**: Health checks, system status
- **Middlewares**: Authentication, logging, validation, security
- **Services**: Template management, database utilities
- **Utils**: Cryptography, error handling, JWT utilities
- **Types**: Express extensions, global types
- **Config**: Database, environment, logging configuration

## Configuration Management

```
config/
├── aws-secrets-manager.ts  # AWS Secrets integration
├── config-cli.ts          # CLI configuration tools
├── config-manager.ts      # Central configuration manager
├── environment.config.ts  # Environment-specific settings
├── index.ts               # Configuration exports
├── logging.config.ts      # Logging configuration
├── middleware.config.ts   # Middleware setup
├── modules.config.ts      # Module configuration
├── oauth.config.ts        # OAuth provider settings
├── redis.config.ts        # Redis configuration
└── templates.config.ts    # Template system settings
```

## Migration Strategy

### From Legacy Structure
1. **Controllers** → Moved to domain-specific `controllers/` directories
2. **Services** → Organized by domain in `services/` subdirectories
3. **Routes** → Domain-specific routing in each domain
4. **Types & Schemas** → Co-located with domain logic
5. **Middlewares** → Domain-specific or shared based on usage

### Module System
The existing `modules/` directory contains legacy module definitions that should be gradually migrated to the new domain structure.

## Development Guidelines

### 1. Domain Boundaries
- Keep domain logic within domain directories
- Use shared utilities for cross-domain functionality
- Avoid direct domain-to-domain dependencies

### 2. File Naming
- Use descriptive, consistent naming conventions
- Include domain context in file names when needed
- Follow TypeScript naming conventions

### 3. Import Structure
```typescript
// Domain imports first
import { AuthService } from '../services/auth.service';

// Shared imports second
import { Logger } from '../../shared/lib/logger';

// External imports last
import { Request, Response } from 'express';
```

### 4. Testing Strategy
- Each domain should have comprehensive test coverage
- Shared utilities should be thoroughly tested
- Integration tests should cover domain interactions

## Benefits of This Structure

### 🚀 **Scalability**
- Easy to add new domains
- Clear boundaries for team ownership
- Supports microservice migration

### 🔧 **Maintainability**
- Logical code organization
- Reduced cognitive load
- Clear dependencies

### 🧪 **Testability**
- Isolated domain testing
- Easy mocking of dependencies
- Clear test boundaries

### 👥 **Team Collaboration**
- Domain ownership model
- Reduced merge conflicts
- Clear responsibility boundaries

### 📚 **Developer Experience**
- Intuitive navigation
- Consistent patterns
- Self-documenting structure

## Next Steps

1. **Complete Migration**: Finish migrating legacy modules to domains
2. **Documentation**: Add domain-specific README files
3. **Testing**: Implement comprehensive test suites for each domain
4. **Monitoring**: Add domain-specific monitoring and metrics
5. **API Documentation**: Generate domain-specific API documentation

---

**Enterprise Standards**: ✅ Compliant with DDD, Clean Architecture, and SOLID principles
**Last Updated**: $(Get-Date)
