# Enterprise Project Structure

## Overview
This document outlines the organized structure of the Skira App Backend following enterprise guidelines.

## Root Directory Structure

```
skira_app_backend/
├── README.md                 # Main project documentation
├── package.json             # Project dependencies
├── package-lock.json        # Dependency lock file
├── bun.lock                 # Bun package manager lock
├── jest.config.js           # Testing configuration
├── eslint.config.js         # Code linting configuration
├── tsconfig.json            # TypeScript configuration
├── .env.example             # Environment variables template
├── api-collections/         # API testing collections
├── build/                   # Build artifacts and alternative configs
├── config/                  # Configuration files
├── docs/                    # Documentation (organized)
├── infrastructure/          # Infrastructure as code
├── prisma/                  # Database schema and migrations
├── scripts/                 # Utility scripts
├── src/                     # Source code
├── temp/                    # Temporary files
├── tests/                   # Test files
└── tools/                   # Development tools
```

## Documentation Organization

### docs/
- **analysis/**: System analysis reports
- **api/**: API documentation
- **architecture/**: System architecture documents
- **enterprise/**: Enterprise-specific documentation
- **guides/**: User and developer guides
- **implementation/**: Implementation details and status
- **project-management/**: Project planning and requirements
- **reports/**: Status reports and summaries
- **security/**: Security documentation
- **swagger/**: API specification files
- **user-guides/**: End-user documentation

## Source Code Structure

### src/
- **api/**: API layer with versioning
- **config/**: Application configuration
- **controllers/**: Business logic controllers
- **core/**: Core business domain (Clean Architecture)
- **infrastructure/**: External service integrations
- **lib/**: Shared libraries
- **middlewares/**: Express middlewares
- **modules/**: Feature modules
- **routes/**: Route definitions
- **schemas/**: Validation schemas
- **services/**: Business services
- **shared/**: Shared utilities and types
- **types/**: TypeScript type definitions
- **utils/**: Utility functions

## Configuration Management

### config/
- **environments/**: Environment-specific configurations
- Additional environment files for different setups

## Testing Structure

### tests/
- **e2e/**: End-to-end tests
- **fixtures/**: Test fixtures and mock data
- **integration/**: Integration tests
- **setup/**: Test setup and configuration
- **unit/**: Unit tests

## Deployment

### deployment/
- **apprunner/**: AWS App Runner configurations
- **docker/**: Docker configurations
- **ecr/**: Amazon ECR deployment scripts

### infrastructure/
- **terraform/**: Infrastructure as Code using Terraform
- **kubernetes/**: Kubernetes manifests (future use)

## Build and Scripts

### build/
- Alternative package.json configurations
- Build artifacts

### scripts/
- **database/**: Database management scripts
- **deployment/**: Deployment automation scripts
- Various utility scripts

## Guidelines

1. **Keep root directory clean**: Only essential configuration files at root
2. **Organize by domain**: Group related files together
3. **Use consistent naming**: Follow kebab-case for directories
4. **Separate concerns**: Clear separation between source, tests, docs, and config
5. **Version control**: Keep only necessary files in git
6. **Documentation**: Each major directory should have its purpose documented

## Removed Empty Directories

The following empty directories were removed during reorganization:
- `docker-ecr/`
- `ecs/`
- `config/tools/`
- `assets/seeds/`
- `assets/templates/`
- `src/core/domain/`
- `src/core/models/`
- `src/core/repositories/`
- `src/infrastructure/database/`
- `src/infrastructure/external/`
- `src/infrastructure/messaging/`
- `src/infrastructure/storage/`
- `docs/development/`

## Benefits of This Structure

1. **Maintainability**: Clear organization makes code easier to maintain
2. **Scalability**: Structure supports growth and team expansion
3. **Standards Compliance**: Follows enterprise development standards
4. **Developer Experience**: Easy navigation and understanding
5. **CI/CD Ready**: Clear separation supports automated processes
