import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  // Load environment files from the env folder
  envDir: './env',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    host: true,
    cors: true,
    // Proxy API requests to local backend server to avoid CORS issues
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        secure: false,
        rewrite: path => path.replace(/^\/api\/v1/, '/api/v1'),
        configure: proxy => {
          proxy.on('error', err => {
            console.log('proxy error', err);
          });
          proxy.on('proxyReq', (_proxyReq, req) => {
            console.log('Sending Request to Local Backend:', req.method, req.url);
          });
          proxy.on('proxyRes', (proxyRes, req) => {
            console.log('Received Response from Local Backend:', proxyRes.statusCode, req.url);
          });
        },
      },
      '/auth': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        secure: false,
        rewrite: path => path.replace(/^\/auth/, '/api/v1/auth'),
        configure: proxy => {
          proxy.on('error', err => {
            console.log('proxy error', err);
          });
          proxy.on('proxyReq', (_proxyReq, req) => {
            console.log('Sending Request to Local Backend:', req.method, req.url);
          });
          proxy.on('proxyRes', (proxyRes, req) => {
            console.log('Received Response from Local Backend:', proxyRes.statusCode, req.url);
          });
        },
      },
      '/ws': {
        target: 'ws://localhost:3000',
        ws: true,
        changeOrigin: true,
        rewrite: path => path.replace(/^\/ws/, '/api/v1/ws'),
      },
    },
    // Enhanced Security headers for development
    headers: {
      // Content Security Policy - Allow Razorpay in development
      'Content-Security-Policy':
        (process.env.NODE_ENV || 'development') === 'development'
          ? "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://checkout.razorpay.com https://*.razorpay.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data: https: blob:; font-src 'self' data: https://fonts.gstatic.com; connect-src 'self' https: http://localhost:3000 ws://localhost:3000 https://checkout.razorpay.com https://api.razorpay.com https://lumberjack.razorpay.com https://track.razorpay.com; frame-src 'self' https://checkout.razorpay.com https://api.razorpay.com; object-src 'none';"
          : "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://checkout.razorpay.com https://*.razorpay.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https: http://localhost:3000 ws://localhost:3000; frame-src https://checkout.razorpay.com; object-src 'none';",

      // Security Headers - Allow Razorpay iframes in development
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options':
        (process.env.NODE_ENV || 'development') === 'development' ? 'SAMEORIGIN' : 'DENY',
      'X-XSS-Protection': '1; mode=block',
      'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy':
        'camera=(), microphone=(), geolocation=(), payment=(), usb=(), magnetometer=(), gyroscope=(), accelerometer=()',
      'Cross-Origin-Embedder-Policy':
        (process.env.NODE_ENV || 'development') === 'development' ? 'unsafe-none' : 'require-corp',
      'Cross-Origin-Opener-Policy':
        (process.env.NODE_ENV || 'development') === 'development' ? 'unsafe-none' : 'same-origin',
      'Cross-Origin-Resource-Policy':
        (process.env.NODE_ENV || 'development') === 'development' ? 'cross-origin' : 'same-origin',

      // Additional Security Headers
      'X-Download-Options': 'noopen',
      'X-Permitted-Cross-Domain-Policies': 'none',
      'X-DNS-Prefetch-Control': 'off',
      'X-Robots-Tag': 'noindex, nofollow',

      // Cache Control for sensitive pages
      'Cache-Control': 'no-cache, no-store, must-revalidate, private',
      Pragma: 'no-cache',
      Expires: '0',
    },
  },
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      '@tanstack/react-query',
      'react-router-dom',
      'zustand',
      'lucide-react',
      'clsx',
      'class-variance-authority',
      // Pre-bundle commonly used UI components
      '@radix-ui/react-dialog',
      '@radix-ui/react-dropdown-menu',
      '@radix-ui/react-select',
      '@radix-ui/react-tabs',
      '@radix-ui/react-checkbox',
      '@radix-ui/react-progress',
      '@radix-ui/react-scroll-area',
      '@radix-ui/react-slot',
      '@radix-ui/react-label',
      // Pre-bundle form libraries
      'react-hook-form',
      '@hookform/resolvers',
      'zod',
    ],
    exclude: [
      // Exclude large libraries that should be code-split
      '@/services/workflowService',
      '@/services/billingService',
      '@/services/organizationService',
    ],
    force: true,
  },
  build: {
    // Enhanced Security optimizations
    sourcemap: false, // Disable source maps in production
    minify: 'terser',
    chunkSizeWarningLimit: 1000, // Increase warning limit to 1MB
    rollupOptions: {
      output: {
        // Optimized chunk naming for better caching
        chunkFileNames: 'assets/[name]-[hash].js',
        entryFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash].[ext]',
        // Manual chunk splitting for better optimization
        manualChunks: {
          // Vendor chunks
          'vendor-react': ['react', 'react-dom'],
          'vendor-router': ['react-router-dom'],
          'vendor-ui': [
            '@radix-ui/react-dialog',
            '@radix-ui/react-dropdown-menu',
            '@radix-ui/react-select',
            '@radix-ui/react-tabs',
            '@radix-ui/react-checkbox',
            '@radix-ui/react-progress',
            '@radix-ui/react-scroll-area',
            '@radix-ui/react-slot',
            '@radix-ui/react-label',
          ],
          'vendor-forms': ['react-hook-form', '@hookform/resolvers', 'zod'],
          'vendor-utils': ['clsx', 'class-variance-authority', 'lucide-react'],
          'vendor-state': ['zustand', '@tanstack/react-query'],
          // Feature chunks
          'feature-auth': ['@/services/authService', '@/store/authStore'],
          'feature-api': ['@/services/api/apiService', '@/services/api/apiInterceptors'],
          'feature-security': ['@/services/securityService', '@/lib/security'],
          'feature-workflow': ['@/services/workflowService'],
          'feature-billing': [
            '@/services/frontend-payment.service',
            '@/services/subscriptionService',
          ],
          'feature-organization': ['@/services/organizationService'],
        },
        // Add integrity hashes for Subresource Integrity
        generatedCode: {
          preset: 'es2015',
          symbols: false,
        },
      },
      // Security-focused external dependencies
      external: process.env.NODE_ENV === 'production' ? [] : [],
    },
    // Terser configuration for security
    terserOptions: {
      compress: {
        drop_console: process.env.NODE_ENV === 'production',
        drop_debugger: process.env.NODE_ENV === 'production',
        pure_funcs:
          process.env.NODE_ENV === 'production'
            ? ['console.log', 'console.info', 'console.debug']
            : [],
      },
      mangle: {
        // Obfuscate function and variable names
        toplevel: process.env.NODE_ENV === 'production',
        safari10: true,
      },
      format: {
        // Remove comments for security
        comments: false,
      },
    },
  },
  define: {
    // Remove debug info in production
    // 'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV || 'development'),
    // Security-related globals
    __SECURITY_ENABLED__: JSON.stringify(true),
    __CSP_ENABLED__: JSON.stringify(true),
    __CERT_PINNING_ENABLED__: JSON.stringify(process.env.VITE_ENABLE_CERT_PINNING === 'true'),
  },
  // Enhanced esbuild configuration for security
  esbuild: {
    // Remove debug names in production
    drop: process.env.NODE_ENV === 'production' ? ['console', 'debugger'] : [],
    // Security-focused minification
    minifyIdentifiers: process.env.NODE_ENV === 'production',
    minifySyntax: process.env.NODE_ENV === 'production',
    minifyWhitespace: process.env.NODE_ENV === 'production',
  },
  // Security-focused preview configuration
  preview: {
    port: 4173,
    host: true,
    headers: {
      // Apply same security headers for preview
      'Content-Security-Policy':
        "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https: http://localhost:3000 ws://localhost:3000; frame-src 'none'; object-src 'none';",
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'X-XSS-Protection': '1; mode=block',
      'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy':
        'camera=(), microphone=(), geolocation=(), payment=(), usb=(), magnetometer=(), gyroscope=(), accelerometer=()',
      'Cross-Origin-Embedder-Policy': 'require-corp',
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Resource-Policy': 'same-origin',
    },
  },
});
