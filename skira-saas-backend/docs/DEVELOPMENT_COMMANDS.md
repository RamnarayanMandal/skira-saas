# 🚀 Skira Backend Development Commands

A comprehensive guide to all available Bun commands for streamlined development.

## 📋 Quick Start Commands

```bash
# First-time setup
bun run quick:setup     # Install deps + DB setup + seed data

# Start development 
bun run quick:dev       # Check code + start dev server

# Build for production
bun run quick:build     # Clean + build + validate

# Reset everything
bun run quick:reset     # Full reset + start fresh
```

## 🔧 Development Commands

```bash
# Basic development
bun run dev             # Start with hot reload
bun run dev:modular     # Start modular version
bun run dev:debug       # Start with debugger
bun run dev:verbose     # Start with full logging

# Building
bun run build           # Production build (minified)
bun run build:dev       # Development build
bun run build:clean     # Clean + build
bun run build:check     # Type checking only
```

## 🗃️ Database Commands

```bash
# Basic operations
bun run db:generate     # Generate Prisma client
bun run db:migrate      # Run development migrations
bun run db:studio       # Open Prisma Studio
bun run db:push         # Push schema changes

# Production
bun run db:migrate:prod # Deploy migrations
bun run db:migrate:reset # Reset database

# Utilities
bun run db:format       # Format Prisma schema
bun run db:validate     # Validate schema
bun run db:pull         # Pull from existing DB
```

## 🌱 Seeding Commands

```bash
bun run seed            # Run main seed
bun run seed:all        # Run all seeds
bun run seed:users      # Seed users only
bun run seed:teams      # Seed teams only
bun run seed:templates  # Seed templates only
bun run seed:devices    # Seed devices only
bun run seed:fresh      # Reset DB + seed all
```

## 🧪 Testing Commands

```bash
bun run test:all        # Run all tests
bun run test:api        # Test API endpoints
bun run test:sms        # Test SMS integration
bun run test:rate-limit # Test rate limiting
bun run test:db         # Test database
```

## 📚 Documentation Commands

```bash
bun run docs:generate   # Generate Swagger docs
bun run docs:validate   # Validate documentation
bun run docs:endpoints  # Generate endpoint docs
bun run docs:serve      # Start server + show docs URL
bun run docs:all        # Generate + validate + endpoints
```

## 🐳 Docker Commands

```bash
bun run docker:build   # Build Docker image
bun run docker:run     # Run Docker container
bun run docker:dev     # Build + run for development
bun run docker:clean   # Clean Docker cache
```

## 🛠️ Utility Commands

```bash
# Maintenance
bun run clean           # Clean build artifacts
bun run clean:all       # Clean everything + reinstall
bun run reset           # Full project reset
bun run update          # Update all dependencies

# Code quality
bun run check           # Type check + validate + docs
bun run format          # Format code + schema
bun run lint            # Run ESLint (if configured)

# Monitoring
bun run health          # Check server health
bun run security        # Security audit
bun run analyze         # Bundle analysis
```

## 📝 Template Commands

```bash
bun run template:run    # Run template entry script
bun run template:usage  # Template management examples
bun run template:sms    # SMS template examples
bun run template:modular # Modular usage examples
```

## 🔧 Integration Commands

```bash
bun run integrate       # Run module integration
bun run regenerate      # Regenerate Prisma (PowerShell)
```

## 🚀 Production Commands

```bash
bun run start:prod      # Start in production mode
bun run start:staging   # Start in staging mode
bun run quick:deploy    # Build + Docker image
```

## 💡 Common Workflows

### Setting Up New Development Environment
```bash
git clone <repository>
cd skira_app_backend
bun run quick:setup
```

### Daily Development
```bash
bun run quick:dev       # Start development
# Make changes...
bun run check           # Validate changes
bun run test:all        # Run tests
```

### Before Deployment
```bash
bun run quick:build     # Build + validate
bun run test:all        # Final testing
bun run docs:all        # Update documentation
bun run quick:deploy    # Create deployment artifacts
```

### Database Changes
```bash
# Edit prisma/schema.prisma
bun run db:format       # Format schema
bun run db:migrate      # Create migration
bun run seed:fresh      # Reset + seed if needed
```

### Troubleshooting
```bash
bun run clean:all       # Clean everything
bun run quick:reset     # Full reset
bun run health          # Check if running
bun run docs:validate   # Check documentation
```

## 🎯 Environment-Specific Commands

```bash
# Development
NODE_ENV=development bun run dev

# Staging
NODE_ENV=staging bun run start:staging

# Production
NODE_ENV=production bun run start:prod
```

## 📊 Monitoring & Debugging

```bash
# Server status
bun run health          # Quick health check
curl http://localhost:3000/health

# Logs and debugging
bun run dev:verbose     # Full debug output
bun run dev:debug       # With debugger

# Documentation
open http://localhost:3000/api-docs  # Swagger UI
```

---

**💡 Pro Tips:**
- Use `quick:*` commands for common workflows
- Run `check` before committing code
- Use `seed:fresh` when schema changes break existing data
- Monitor with `health` command during development
- Keep documentation updated with `docs:all`
