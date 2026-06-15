#!/bin/bash

# 🚀 Skira Modular Backend Integration Script
# This script copies the modular backend components to your new project

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if target directory is provided
if [ $# -eq 0 ]; then
    print_error "Please provide the target directory path"
    echo "Usage: $0 /path/to/your/new/project"
    exit 1
fi

TARGET_DIR="$1"
SOURCE_DIR="$(dirname "$0")"

# Check if target directory exists
if [ ! -d "$TARGET_DIR" ]; then
    print_error "Target directory does not exist: $TARGET_DIR"
    exit 1
fi

print_status "Starting Skira Modular Backend integration..."
print_status "Source: $SOURCE_DIR"
print_status "Target: $TARGET_DIR"

# Create necessary directories
print_status "Creating directory structure..."
mkdir -p "$TARGET_DIR/src/modules"
mkdir -p "$TARGET_DIR/src/lib"
mkdir -p "$TARGET_DIR/src/config"
mkdir -p "$TARGET_DIR/src/middlewares"
mkdir -p "$TARGET_DIR/src/services"
mkdir -p "$TARGET_DIR/src/controllers"
mkdir -p "$TARGET_DIR/src/routes"
mkdir -p "$TARGET_DIR/src/utils"
mkdir -p "$TARGET_DIR/src/types"
mkdir -p "$TARGET_DIR/src/schemas"
mkdir -p "$TARGET_DIR/prisma"

# Copy core modular system
print_status "Copying core modular system..."
cp -r "$SOURCE_DIR/src/modules/" "$TARGET_DIR/src/"
print_success "✓ Modules copied"

cp "$SOURCE_DIR/src/lib/modular-app.ts" "$TARGET_DIR/src/lib/"
cp "$SOURCE_DIR/src/lib/prisma.ts" "$TARGET_DIR/src/lib/" 2>/dev/null || print_warning "prisma.ts not found, you'll need to create it"
print_success "✓ Core libraries copied"

cp "$SOURCE_DIR/src/config/modules.config.ts" "$TARGET_DIR/src/config/"
cp "$SOURCE_DIR/src/config/index.ts" "$TARGET_DIR/src/config/" 2>/dev/null || print_warning "config/index.ts not found"
print_success "✓ Configuration copied"

# Copy supporting files
print_status "Copying supporting files..."
cp -r "$SOURCE_DIR/src/middlewares/" "$TARGET_DIR/src/" 2>/dev/null || print_warning "Middlewares directory not found"
cp -r "$SOURCE_DIR/src/services/" "$TARGET_DIR/src/" 2>/dev/null || print_warning "Services directory not found"
cp -r "$SOURCE_DIR/src/controllers/" "$TARGET_DIR/src/" 2>/dev/null || print_warning "Controllers directory not found"
cp -r "$SOURCE_DIR/src/routes/" "$TARGET_DIR/src/" 2>/dev/null || print_warning "Routes directory not found"
cp -r "$SOURCE_DIR/src/utils/" "$TARGET_DIR/src/" 2>/dev/null || print_warning "Utils directory not found"
cp -r "$SOURCE_DIR/src/types/" "$TARGET_DIR/src/" 2>/dev/null || print_warning "Types directory not found"
cp -r "$SOURCE_DIR/src/schemas/" "$TARGET_DIR/src/" 2>/dev/null || print_warning "Schemas directory not found"

# Copy Prisma schema
print_status "Copying database schema..."
cp "$SOURCE_DIR/prisma/schema.prisma" "$TARGET_DIR/prisma/" 2>/dev/null || print_warning "Prisma schema not found"

# Copy example files
print_status "Copying example files..."
mkdir -p "$TARGET_DIR/examples"
cp "$SOURCE_DIR/examples/modular-usage.ts" "$TARGET_DIR/examples/" 2>/dev/null || print_warning "Example files not found"

# Create sample index.ts file
print_status "Creating sample index.ts file..."
cat > "$TARGET_DIR/src/index.ts" << 'EOF'
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { ModularApp } from './lib/modular-app';
import { PrismaClient } from '@prisma/client';

const app = express();
const prisma = new PrismaClient();

// Basic Express setup
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Basic health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'your-app' });
});

// Initialize modular app
const modularApp = new ModularApp(app, prisma, {
  // Configure modules as needed
  auth: { enabled: true },
  user: { enabled: true },
  notification: { enabled: true },
  security: { enabled: true }
});

async function startServer() {
  try {
    await modularApp.initialize();
    
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`🏥 Module health check: http://localhost:${PORT}/api/health`);
      console.log(`📚 Available endpoints:`);
      console.log(`   • /api/auth/* - Authentication`);
      console.log(`   • /api/users/* - User management`);
      console.log(`   • /api/notifications/* - Notifications`);
      console.log(`   • /api/security/* - Security features`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down gracefully...');
  await modularApp.shutdown();
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT received, shutting down gracefully...');
  await modularApp.shutdown();
  await prisma.$disconnect();
  process.exit(0);
});

startServer();
EOF

print_success "✓ Sample index.ts created"

# Create sample .env file
print_status "Creating sample .env file..."
cat > "$TARGET_DIR/.env.example" << 'EOF'
# Database Configuration
DATABASE_URL="postgresql://username:password@localhost:5432/your_database"

# JWT Configuration
JWT_SECRET="your_super_secret_jwt_key_here_at_least_32_characters_long"
ACCESS_TOKEN_EXPIRY="15m"
REFRESH_TOKEN_EXPIRY="7d"

# Server Configuration
PORT=3000
NODE_ENV="development"

# Module Configuration
AUTH_ENABLED=true
USER_ENABLED=true
NOTIFICATION_ENABLED=true
SECURITY_ENABLED=true

# Notification Configuration
EMAIL_ENABLED=false
SMS_ENABLED=false
PUSH_ENABLED=false
EMAIL_PROVIDER="sendgrid"
SMS_PROVIDER="twilio"

# Security Configuration
RATE_LIMIT_ENABLED=true
IP_FILTERING_ENABLED=false
SECURITY_AUDIT_ENABLED=true
CORS_ORIGIN="*"

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
RATE_LIMIT_OTP_MAX=5
EOF

print_success "✓ Sample .env.example created"

# Create package.json scripts
print_status "Creating package.json additions..."
cat > "$TARGET_DIR/package-scripts.json" << 'EOF'
{
  "scripts": {
    "dev": "bun --watch src/index.ts",
    "start": "bun run src/index.ts",
    "build": "bun build src/index.ts --outdir ./dist --target=bun --minify",
    "prisma:generate": "bunx prisma generate",
    "prisma:migrate": "bunx prisma migrate dev",
    "prisma:studio": "bunx prisma studio",
    "prisma:seed": "bunx prisma db seed"
  },
  "dependencies": {
    "@prisma/client": "^6.12.0",
    "express": "^4.18.2",
    "cors": "^2.8.5",
    "helmet": "^7.1.0",
    "express-rate-limit": "^7.1.5",
    "bcryptjs": "^3.0.2",
    "jsonwebtoken": "^9.0.2",
    "zod": "^3.22.4",
    "dotenv": "^16.4.5"
  },
  "devDependencies": {
    "@types/express": "^4.17.21",
    "@types/cors": "^2.8.17",
    "@types/bcryptjs": "^2.4.6",
    "@types/jsonwebtoken": "^9.0.5",
    "prisma": "^6.12.0",
    "typescript": "^5.3.3"
  }
}
EOF

print_success "✓ Package.json additions created"

# Create README for the integration
print_status "Creating integration README..."
cat > "$TARGET_DIR/MODULAR_INTEGRATION_README.md" << 'EOF'
# 🚀 Skira Modular Backend Integration

Your project now includes the Skira modular backend components!

## 🔧 Setup Steps

### 1. Install Dependencies
```bash
npm install @prisma/client express cors helmet express-rate-limit bcryptjs jsonwebtoken zod dotenv
npm install -D @types/express @types/cors @types/bcryptjs @types/jsonwebtoken prisma typescript
```

### 2. Setup Environment
```bash
cp .env.example .env
# Edit .env with your database URL and JWT secret
```

### 3. Setup Database
```bash
npx prisma generate
npx prisma migrate dev
```

### 4. Start Development Server
```bash
npm run dev
# or
bun run src/index.ts
```

## 📚 Available Endpoints

- **Health Check**: `GET /api/health`
- **Authentication**: `POST /api/auth/generate-otp`, `POST /api/auth/verify-otp`
- **User Management**: `GET /api/users/me`, `PUT /api/users/profile`
- **Notifications**: `POST /api/notifications/send-email`
- **Security**: `GET /api/security/events`

## ⚙️ Configuration

Edit `src/config/modules.config.ts` to customize module behavior:

```typescript
export const defaultModuleConfig = {
  auth: { enabled: true },
  user: { enabled: true },
  notification: { enabled: false }, // Disable if not needed
  security: { enabled: true }
};
```

## 🧪 Testing

```bash
# Test health check
curl http://localhost:3000/api/health

# Test OTP generation
curl -X POST http://localhost:3000/api/auth/generate-otp \
  -H "Content-Type: application/json" \
  -d '{"mobileNumber": "+1234567890"}'
```

## 📖 Documentation

See the complete documentation in:
- `INTEGRATION_GUIDE.md` - Detailed integration guide
- `MODULAR_ARCHITECTURE.md` - Architecture overview
- `examples/modular-usage.ts` - Usage examples

Happy coding! 🎉
EOF

print_success "✓ Integration README created"

# Final summary
echo ""
print_success "🎉 Skira Modular Backend integration complete!"
echo ""
print_status "Next steps:"
echo "  1. cd $TARGET_DIR"
echo "  2. npm install @prisma/client express cors helmet express-rate-limit bcryptjs jsonwebtoken zod dotenv"
echo "  3. npm install -D @types/express @types/cors @types/bcryptjs @types/jsonwebtoken prisma typescript"
echo "  4. cp .env.example .env  # Edit with your database URL"
echo "  5. npx prisma generate"
echo "  6. npx prisma migrate dev"
echo "  7. npm run dev  # Start development server"
echo ""
print_status "Your modular backend is ready! 🚀"
print_status "Health check will be available at: http://localhost:3000/api/health"
echo ""
