# Database Seeds

This directory contains all database seeding files organized by domain for better management and maintainability.

## 🌱 Seed Files

### Core Seeds
- **[users.seed.ts](./users.seed.ts)** - User accounts with different auth methods
- **[teams.seed.ts](./teams.seed.ts)** - Teams and team memberships
- **[notification-templates.seed.ts](./notification-templates.seed.ts)** - Notification templates for all channels
- **[devices-sessions.seed.ts](./devices-sessions.seed.ts)** - User devices and sessions for testing

## 🚀 Usage

### Run All Seeds
```bash
# Run the main seed file (orchestrates all seeds)
bunx prisma db seed

# Or directly
bun run prisma/seed.ts
```

### Run Individual Seeds
```bash
# Users only
bun run prisma/seeds/users.seed.ts

# Teams only
bun run prisma/seeds/teams.seed.ts

# Notification templates only
bun run prisma/seeds/notification-templates.seed.ts

# Devices and sessions only
bun run prisma/seeds/devices-sessions.seed.ts
```

## 📊 Seeding Order

Seeds are executed in dependency order:

1. **Users** - Core user accounts
2. **Teams** - Team structures
3. **Team Memberships** - User-team relationships
4. **Notification Templates** - System notification templates
5. **User Devices** - Device fingerprints and info
6. **User Sessions** - Active sessions for testing

## 🧪 Test Data

### Users Created
- **Test User** (`test@example.com`, `9876543210`) - Password auth
- **Admin User** (`admin@example.com`, `9876543211`) - Password auth
- **Mobile User** (`9876543212`) - OTP auth
- **Company User** (`user@company.com`, `9876543213`) - Password auth

### Teams Created
- **Development Team** - Backend development
- **QA Team** - Quality assurance
- **DevOps Team** - Infrastructure and deployment
- **Product Team** - Product management and design

### Device Types
- **Desktop**: Chrome/Windows, Firefox/Linux, Edge/Windows
- **Mobile**: Safari/iOS, Chrome/Android
- **Mixed Trust Levels**: Some trusted, some untrusted for testing

### Sessions
- **Active Sessions**: For testing session management
- **Expired Sessions**: For cleanup testing
- **Multi-device Sessions**: For concurrent session testing

## 🔧 Customization

### Adding New Seeds

1. Create a new seed file in this directory:
```typescript
// prisma/seeds/your-domain.seed.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function seedYourDomain() {
  console.log('🌱 Seeding your domain...');
  
  // Your seeding logic here
  
  console.log('✅ Your domain seeding completed.');
}

// For standalone execution
if (require.main === module) {
  seedYourDomain()
    .catch((e) => {
      console.error('❌ Your domain seeding failed:', e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
```

2. Add it to the main seed file:
```typescript
// prisma/seed.ts
import { seedYourDomain } from './seeds/your-domain.seed';

// Add to main() function
await seedYourDomain();
```

### Modifying Existing Seeds

Each seed file is self-contained and can be modified independently:

- **Upsert Logic**: Seeds use upsert to avoid duplicates
- **Error Handling**: Individual seed failures don't stop the process
- **Logging**: Comprehensive logging for debugging
- **Standalone Execution**: Each seed can run independently

## 🛡️ Security Considerations

### Passwords
- All seeded passwords use proper hashing via `hashPassword()`
- Test password is `password123` for all password-based users

### Sensitive Data
- No real user data in seeds
- Mock email addresses and phone numbers
- Safe for development/testing environments

### Production Use
⚠️ **Never run seeds in production!**

Seeds are designed for:
- Development environments
- Testing environments
- CI/CD pipelines
- Demo environments

## 🧪 Testing Integration

Seeds integrate with your testing workflow:

```typescript
// In your tests
import { seedUsers } from '../prisma/seeds/users.seed';

beforeEach(async () => {
  // Clean database
  await prisma.user.deleteMany();
  
  // Seed test data
  await seedUsers();
});
```

## 📝 Best Practices

### Idempotent Seeds
- Use `upsert` or check for existing records
- Seeds can be run multiple times safely
- No duplicate data creation

### Error Handling
- Individual seed failures are logged but don't stop the process
- Seeds continue with remaining data if one item fails
- Comprehensive error messages for debugging

### Performance
- Seeds are optimized for development speed
- Use batching for large datasets
- Consider using transactions for related data

### Maintenance
- Update seeds when schema changes
- Keep test data relevant and realistic
- Document any special seeding requirements

---

*These seeds provide a comprehensive test dataset for all system features. They're designed to be safe, repeatable, and maintainable.*
