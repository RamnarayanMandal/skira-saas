# 🚀 Skira Frontend - Command Cheat Sheet

## 📋 Quick Commands

### 🎯 **Most Used**

```bash
bun start              # Start development
bun start:mock         # Start with mock API
bun run build:prod     # Production build
bun run health         # Check project health
bun fresh              # Clean install + dev
```

### 🔧 **Development**

```bash
bun install            # Install dependencies
bun run dev            # Start dev server
bun run type-check     # TypeScript check
bun run lint           # Lint code
bun run lint:fix       # Fix lint issues
bun run format         # Format with Prettier
```

### 📦 **Build & Deploy**

```bash
bun run build         # Standard build
bun run build:clean   # Clean build
bun run preview       # Preview build
bun run size:check    # Check bundle size
```

### 🧹 **Maintenance**

```bash
bun run clean         # Clean artifacts
bun reset             # Nuclear reset
bun run deps:update   # Update dependencies
bun run deps:audit    # Security audit
```

### 🐳 **Docker**

```bash
bun run docker:build # Build image
bun run docker:run   # Run container
bun run docker:dev   # Docker compose
```

---

## 🎯 **Workflow Examples**

### **New Day Setup**

```bash
git pull
bun fresh
```

### **Before Commit**

```bash
bun run health
bun run format
```

### **Production Deployment**

```bash
bun run build:prod
bun run size:check
```

### **Troubleshooting**

```bash
bun reset
bun run quality:fix
```

---

## 📚 **Documentation**

- [Development Guide](./DEVELOPMENT_GUIDE.md)
- [API Specification](./BACKEND_API_SPECIFICATION.md)
- [Project README](./README.md)

---

_Use `bun run info` for project information_
