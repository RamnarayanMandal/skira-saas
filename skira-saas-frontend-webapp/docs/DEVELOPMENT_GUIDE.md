# 🚀 Skira Frontend Development Guide

## Quick Start Commands

### 🎯 Essential Commands

```bash
# Install dependencies
bun install

# Start development server
bun start

# Start with mock API
bun start:mock

# Build for production
bun run build:prod

# Check project health
bun run health
```

---

## 📋 Complete Command Reference

### 🏗️ **Development Workflows**

```bash
bun start                 # Start development server (alias for dev)
bun start:mock           # Start with mock API server
bun start:clean          # Clean and start fresh
bun fresh                # Complete reset + install + dev
bun reset                # Nuclear reset (removes everything)
```

### 🔧 **Build Commands**

```bash
bun run build           # Standard build
bun run build:prod      # Production build
bun run build:staging   # Staging build
bun run build:dev       # Development build
bun run build:analyze   # Build + preview
bun run build:clean     # Clean build
```

### ✅ **Quality & Testing**

```bash
bun run quality         # Run linting + type checking
bun run quality:fix     # Fix linting issues
bun run lint            # ESLint check
bun run lint:fix        # Fix ESLint issues
bun run type-check      # TypeScript checking
bun run format          # Format code with Prettier
bun run format:check    # Check formatting
```

### 📦 **Package Management**

```bash
bun install             # Install dependencies
bun run deps:update     # Update all dependencies
bun run deps:check      # Check for outdated packages
bun run deps:audit      # Security audit
```

### 🐳 **Docker Commands**

```bash
bun run docker:build   # Build Docker image
bun run docker:run     # Run in container
bun run docker:dev     # Docker compose development
bun run docker:stop    # Stop containers
```

### 🔍 **Utilities**

```bash
bun run info           # Project information
bun run size:check     # Check bundle size
bun run serve          # Serve built files
bun run clean          # Clean build artifacts
```

---

## 🎨 **Code Standards**

### **Formatting**

- **Prettier** for consistent code formatting
- **ESLint** for code quality
- **TypeScript** for type safety

### **File Structure**

```
src/
├── components/     # Reusable UI components
├── pages/         # Page components
├── services/      # API services
├── hooks/         # Custom React hooks
├── lib/           # Utility functions
├── store/         # State management
└── config/        # Configuration files
```

---

## 🔄 **Development Workflow**

### **1. Starting Development**

```bash
# Clone and setup
git clone <repo>
cd skira-frontend-webapp
bun install
bun start
```

### **2. Daily Development**

```bash
# Start fresh each day
bun fresh

# Or just start normally
bun start
```

### **3. Before Committing**

```bash
# Check everything is good
bun run health

# Fix any issues
bun run quality:fix
```

### **4. Building for Production**

```bash
# Production build
bun run build:prod

# Check size
bun run size:check
```

---

## 🎯 **Common Tasks**

### **Adding a New Component**

1. Create component in `src/components/`
2. Export from `index.ts`
3. Add to storybook if needed
4. Run `bun run format`

### **Adding a New Service**

1. Create service in `src/services/`
2. Follow existing patterns
3. Add TypeScript types
4. Test with mock data

### **Styling Guidelines**

- Use **Tailwind CSS** for styling
- Follow **shadcn/ui** component patterns
- Use **CSS variables** for theming
- Keep components responsive

---

## 🚨 **Troubleshooting**

### **Common Issues**

#### **Build Errors**

```bash
# Type errors
bun run type-check

# Lint errors
bun run lint:fix

# Clean build
bun run build:clean
```

#### **Dependency Issues**

```bash
# Reset everything
bun reset

# Check for conflicts
bun run deps:audit
```

#### **Performance Issues**

```bash
# Check bundle size
bun run size:check

# Analyze build
bun run build:analyze
```

---

## 🔧 **IDE Setup**

### **VS Code Extensions**

- **ES7+ React/Redux/React-Native snippets**
- **Tailwind CSS IntelliSense**
- **TypeScript Importer**
- **Prettier - Code formatter**
- **ESLint**

### **Settings**

```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "typescript.preferences.importModuleSpecifier": "relative"
}
```

---

## 📊 **Performance Monitoring**

### **Bundle Analysis**

```bash
bun run build:analyze    # Analyze bundle size
bun run size:check       # Quick size check
```

### **Development Metrics**

- Build time tracking
- Hot reload performance
- Memory usage monitoring

---

## 🔐 **Environment Setup**

### **Required Environment Variables**

```bash
# .env.local
VITE_API_URL=http://localhost:3000/api/v1
VITE_APP_ENV=development
```

### **Optional Variables**

```bash
VITE_ENABLE_ANALYTICS=false
VITE_DEBUG_MODE=true
```

---

## 📚 **Resources**

### **Documentation**

- [API Specification](./BACKEND_API_SPECIFICATION.md)
- [API Quick Reference](./BACKEND_API_QUICK_REFERENCE.md)
- [Component Documentation](./src/components/README.md)

### **External Links**

- [React Documentation](https://react.dev/)
- [Vite Guide](https://vite.dev/guide/)
- [Tailwind CSS](https://tailwindcss.com/)
- [shadcn/ui](https://ui.shadcn.com/)

---

## 🎉 **Pro Tips**

### **Speed Up Development**

- Use `bun fresh` for clean starts
- Use `bun run quality:fix` before commits
- Use `bun run info` to remember URLs
- Use hot reload for faster iteration

### **Debugging**

- Check browser DevTools Network tab
- Use React DevTools
- Enable debug mode in environment
- Check console for errors

### **Deployment**

- Always run `bun run health` before deploy
- Use environment-specific builds
- Check bundle size after major changes
- Test in production-like environment

---

_Happy coding! 🚀_
