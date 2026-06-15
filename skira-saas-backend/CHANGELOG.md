# Changelog

All notable changes to the Skira Backend API will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Organization invitation acceptance flow with HTML form
- Template service for rendering invitation acceptance pages
- Database-based permission checking for organization members
- Comprehensive quality gates for code quality, security, performance, and
  documentation
- Pre-commit and pre-push hooks for automated quality checks
- ESLint and Prettier configuration with trailing comma support

### Changed

- Organization members API now returns actual data instead of mock data
- Permission checking now uses database queries instead of throwing "Database
  migration required" error
- Email invitation URLs now point to acceptance page instead of details page
- Improved error handling and validation across all endpoints

### Fixed

- Resolved Prettier-ESLint conflict regarding trailing commas
- Fixed pre-commit hook issues with lint-staged configuration
- Fixed pre-push hook coverage check script to handle "Unknown" coverage data
- Removed console.log statements and unreachable code
- Fixed missing trailing commas in function signatures

### Security

- Enhanced input validation across all API endpoints
- Improved JWT token management and validation
- Added comprehensive security scanning and audit checks

## [1.0.0] - 2025-09-09

### Added

- Initial release of Skira Backend API
- Passwordless mobile OTP authentication system
- Centralized notification management system
- Multi-channel notification support (SMS, Email, Push, In-App)
- Template-based notification system
- Organization management and invitation system
- Comprehensive API documentation
- Database schema with Prisma ORM
- Quality gates and automated testing
- Docker deployment configuration
- AWS ECR and App Runner deployment scripts

### Features

- **Authentication**: Mobile OTP-based authentication for Indian users
- **Notifications**: Enterprise-grade notification system with multiple
  providers
- **Organizations**: Multi-tenant organization management
- **API Management**: RESTful API with comprehensive documentation
- **Security**: Rate limiting, input validation, and security scanning
- **Monitoring**: Structured logging and performance monitoring
- **Deployment**: Docker containerization and cloud deployment support
