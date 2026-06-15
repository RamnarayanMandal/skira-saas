# 🚀 Skira Modular Backend Integration Script (PowerShell)
# This script copies the modular backend components to your new project

param(
    [Parameter(Mandatory=$true)]
    [string]$TargetPath
)

# Function to print colored output
function Write-Status {
    param([string]$Message)
    Write-Host "[INFO] $Message" -ForegroundColor Blue
}

function Write-Success {
    param([string]$Message)
    Write-Host "[SUCCESS] $Message" -ForegroundColor Green
}

function Write-Warning {
    param([string]$Message)
    Write-Host "[WARNING] $Message" -ForegroundColor Yellow
}

function Write-Error-Custom {
    param([string]$Message)
    Write-Host "[ERROR] $Message" -ForegroundColor Red
}

# Get source directory (script location)
$SourceDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$SourceDir = Split-Path -Parent $SourceDir  # Go up one level from scripts folder

# Check if target directory exists
if (-not (Test-Path $TargetPath)) {
    Write-Error-Custom "Target directory does not exist: $TargetPath"
    exit 1
}

Write-Status "Starting Skira Modular Backend integration..."
Write-Status "Source: $SourceDir"
Write-Status "Target: $TargetPath"

# Create necessary directories
Write-Status "Creating directory structure..."
$DirsToCreate = @(
    "src\modules",
    "src\lib",
    "src\config",
    "src\middlewares",
    "src\services",
    "src\controllers",
    "src\routes",
    "src\utils",
    "src\types",
    "src\schemas",
    "prisma",
    "examples",
    "scripts"
)

foreach ($Dir in $DirsToCreate) {
    $FullPath = Join-Path $TargetPath $Dir
    if (-not (Test-Path $FullPath)) {
        New-Item -ItemType Directory -Path $FullPath -Force | Out-Null
    }
}

# Copy core modular system
Write-Status "Copying core modular system..."
try {
    Copy-Item -Path "$SourceDir\src\modules\*" -Destination "$TargetPath\src\modules\" -Recurse -Force
    Write-Success "✓ Modules copied"
    
    Copy-Item -Path "$SourceDir\src\lib\modular-app.ts" -Destination "$TargetPath\src\lib\" -Force
    if (Test-Path "$SourceDir\src\lib\prisma.ts") {
        Copy-Item -Path "$SourceDir\src\lib\prisma.ts" -Destination "$TargetPath\src\lib\" -Force
    } else {
        Write-Warning "prisma.ts not found, you'll need to create it"
    }
    Write-Success "✓ Core libraries copied"
    
    Copy-Item -Path "$SourceDir\src\config\modules.config.ts" -Destination "$TargetPath\src\config\" -Force
    if (Test-Path "$SourceDir\src\config\index.ts") {
        Copy-Item -Path "$SourceDir\src\config\index.ts" -Destination "$TargetPath\src\config\" -Force
    } else {
        Write-Warning "config\index.ts not found"
    }
    Write-Success "✓ Configuration copied"
} catch {
    Write-Error-Custom "Failed to copy core files: $_"
    exit 1
}

# Copy supporting files
Write-Status "Copying supporting files..."
$SupportingDirs = @("middlewares", "services", "controllers", "routes", "utils", "types", "schemas")

foreach ($Dir in $SupportingDirs) {
    $SourcePath = "$SourceDir\src\$Dir"
    $TargetPath_Dir = "$TargetPath\src\$Dir"
    
    if (Test-Path $SourcePath) {
        Copy-Item -Path "$SourcePath\*" -Destination $TargetPath_Dir -Recurse -Force
    } else {
        Write-Warning "$Dir directory not found"
    }
}

# Copy Prisma schema
Write-Status "Copying database schema..."
if (Test-Path "$SourceDir\prisma\schema.prisma") {
    Copy-Item -Path "$SourceDir\prisma\schema.prisma" -Destination "$TargetPath\prisma\" -Force
} else {
    Write-Warning "Prisma schema not found"
}

# Copy example files
Write-Status "Copying example files..."
if (Test-Path "$SourceDir\examples\modular-usage.ts") {
    Copy-Item -Path "$SourceDir\examples\modular-usage.ts" -Destination "$TargetPath\examples\" -Force
} else {
    Write-Warning "Example files not found"
}

# Create sample index.ts file
Write-Status "Creating sample index.ts file..."
$IndexContent = @'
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
'@

$IndexContent | Out-File -FilePath "$TargetPath\src\index.ts" -Encoding utf8
Write-Success "✓ Sample index.ts created"

# Create sample .env file
Write-Status "Creating sample .env file..."
$EnvContent = @'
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
'@

$EnvContent | Out-File -FilePath "$TargetPath\.env.example" -Encoding utf8
Write-Success "✓ Sample .env.example created"

# Create package.json additions
Write-Status "Creating package.json additions..."
$PackageContent = @'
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
'@

$PackageContent | Out-File -FilePath "$TargetPath\package-scripts.json" -Encoding utf8
Write-Success "✓ Package.json additions created"

# Create integration README
Write-Status "Creating integration README..."
$ReadmeContent = @'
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
copy .env.example .env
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

Edit `src/config/modules.config.ts` to customize module behavior.

## 🧪 Testing

```bash
# Test health check
curl http://localhost:3000/api/health

# Test OTP generation (PowerShell)
Invoke-RestMethod -Uri "http://localhost:3000/api/auth/generate-otp" -Method POST -ContentType "application/json" -Body '{"mobileNumber": "+1234567890"}'
```

## 📖 Documentation

See the complete documentation in:
- `INTEGRATION_GUIDE.md` - Detailed integration guide  
- `MODULAR_ARCHITECTURE.md` - Architecture overview
- `examples/modular-usage.ts` - Usage examples

Happy coding! 🎉
'@

$ReadmeContent | Out-File -FilePath "$TargetPath\MODULAR_INTEGRATION_README.md" -Encoding utf8
Write-Success "✓ Integration README created"

# Copy the integration script itself
Copy-Item -Path $MyInvocation.MyCommand.Path -Destination "$TargetPath\scripts\" -Force

# Final summary
Write-Host ""
Write-Success "🎉 Skira Modular Backend integration complete!"
Write-Host ""
Write-Status "Next steps:"
Write-Host "  1. cd $TargetPath"
Write-Host "  2. npm install @prisma/client express cors helmet express-rate-limit bcryptjs jsonwebtoken zod dotenv"
Write-Host "  3. npm install -D @types/express @types/cors @types/bcryptjs @types/jsonwebtoken prisma typescript"
Write-Host "  4. copy .env.example .env  # Edit with your database URL"
Write-Host "  5. npx prisma generate"
Write-Host "  6. npx prisma migrate dev"
Write-Host "  7. npm run dev  # Start development server"
Write-Host ""
Write-Status "Your modular backend is ready! 🚀"
Write-Status "Health check will be available at: http://localhost:3000/api/health"
Write-Host ""
