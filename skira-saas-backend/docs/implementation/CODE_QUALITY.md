# Code Quality Configuration

This project uses multiple tools to ensure high code quality and security standards.

## Tools Configuration

### ESLint
- **File**: `.eslintrc.json`
- **Purpose**: Code linting and security checks
- **Key Features**:
  - TypeScript strict rules
  - Security vulnerability detection
  - Import order enforcement
  - Code style consistency

### Prettier
- **File**: `.prettierrc.json`
- **Purpose**: Code formatting
- **Features**:
  - Consistent code formatting
  - Line length limits
  - Quote style enforcement
  - Trailing comma handling

### TypeScript
- **File**: `tsconfig.json`
- **Purpose**: Type checking and compilation
- **Strict Mode Features**:
  - Strict null checks
  - No implicit any
  - Unused variable detection
  - Function return type enforcement

### Husky (Git Hooks)
- **File**: `.husky/`
- **Purpose**: Pre-commit and pre-push hooks
- **Hooks**:
  - Pre-commit: lint, format, type check
  - Pre-push: run tests and security scans

## Quality Gates

All code must pass these quality gates:

1. **ESLint**: No errors allowed
2. **Prettier**: Code must be formatted
3. **TypeScript**: No type errors
4. **Security**: No security vulnerabilities
5. **Tests**: All tests must pass

## Code Review Checklist

- [ ] Code follows project conventions
- [ ] All functions have return types
- [ ] Error handling is implemented
- [ ] Security considerations addressed
- [ ] Tests cover new functionality
- [ ] Documentation is updated
- [ ] No console.log statements (except approved ones)
- [ ] No hardcoded values
- [ ] Proper error messages
- [ ] Input validation implemented

## Automated Checks

Run these commands before committing:

```bash
npm run quality:check     # Run all quality checks
npm run lint             # ESLint check
npm run format           # Prettier formatting
npm run type-check       # TypeScript checking
npm run security:all     # Security scanning
npm run test:all         # Run all tests
```

## Continuous Integration

Quality checks are enforced in CI/CD:
- ESLint must pass
- Prettier formatting verified
- TypeScript compilation successful
- Security scans clean
- Test coverage meets minimum threshold

## IDE Setup

### VS Code Extensions
Install these extensions for the best experience:
- ESLint
- Prettier - Code formatter
- TypeScript and JavaScript Language Features
- GitLens
- Better Comments
- Error Lens

### VS Code Settings
```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "eslint.validate": ["typescript", "javascript"],
  "typescript.preferences.includePackageJsonAutoImports": "auto"
}
```
