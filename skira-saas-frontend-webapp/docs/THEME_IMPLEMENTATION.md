# Dark & Light Mode Implementation

This document describes the implementation of the dark and light mode theme system in the Skira Frontend Web Application.

## 🎨 Overview

The application now supports a comprehensive theme system with:

- **Light Mode**: Clean and bright interface
- **Dark Mode**: Easy on the eyes in low light
- **System Mode**: Automatically follows the user's system preference
- **Persistent Theme**: User's theme choice is saved locally

## 🚀 Features

### Theme Components

#### 1. ThemeProvider (`src/providers/ThemeProvider.tsx`)

- Wraps the entire application
- Uses `next-themes` for theme management
- Supports system preference detection
- Provides theme persistence via localStorage

#### 2. ThemeToggle (`src/components/ui/theme-toggle.tsx`)

- Dropdown menu with all theme options (Light, Dark, System)
- Shows current theme with visual indicators
- Provides detailed theme selection

#### 3. ThemeSwitch (`src/components/ui/theme-switch.tsx`)

- Simple toggle button for quick switching between light and dark
- Ignores system theme for manual control
- Minimal UI for space-constrained areas

### Theme Integration

#### 1. Sidebar Navigation

- Theme toggle integrated in the user section
- Accessible from any dashboard page

#### 2. App Header

- Theme toggle in the top-right corner
- Always visible for quick access

#### 3. Settings Page (`src/pages/SettingsPage.tsx`)

- Comprehensive theme configuration
- Visual theme preview cards
- Current theme status display
- Multiple theme control options

## 🔧 Configuration

### Environment Variables

```bash
# Theme Configuration
VITE_DEFAULT_THEME=system          # Default theme on first visit
VITE_THEME_PERSISTENCE=localStorage # Storage method for theme preference
```

### Available Themes

1. **Light** (`light`)
   - Bright background with dark text
   - High contrast for readability
   - Best for well-lit environments

2. **Dark** (`dark`)
   - Dark background with light text
   - Reduced eye strain in low light
   - Better for extended use

3. **System** (`system`)
   - Follows OS/browser preference
   - Automatic switching based on system settings
   - Respects user's global preference

## 📱 User Interface

### Theme Toggle Locations

1. **Sidebar User Section**
   - Location: Bottom of the sidebar navigation
   - Type: Dropdown menu with all options
   - Accessibility: Always visible when sidebar is open

2. **App Header**
   - Location: Top-right corner of the main content area
   - Type: Dropdown menu with all options
   - Accessibility: Always visible

3. **Settings Page**
   - Location: Appearance section
   - Type: Multiple controls (dropdown, toggle, preview cards)
   - Features: Current theme display, theme descriptions

### Visual Indicators

- **Current Theme Badge**: Shows active theme in settings
- **Theme Icons**:
  - 🌞 Sun icon for light mode
  - 🌙 Moon icon for dark mode
  - 💻 Laptop icon for system mode
- **Active State**: Checkmark (✓) next to current theme in dropdown

## 🎯 Usage Examples

### Basic Theme Toggle

```tsx
import { ThemeToggle } from '@/components/ui/theme-toggle';

// Full dropdown with labels
<ThemeToggle showLabel />

// Icon-only version
<ThemeToggle />
```

### Simple Theme Switch

```tsx
import { ThemeSwitch } from '@/components/ui/theme-switch';

// Toggle between light and dark only
<ThemeSwitch showLabel />

// Icon-only version
<ThemeSwitch />
```

### Access Theme State

```tsx
import { useTheme } from "next-themes";

function MyComponent() {
  const { theme, setTheme, resolvedTheme, systemTheme } = useTheme();

  return (
    <div>
      <p>Current theme: {theme}</p>
      <p>Resolved theme: {resolvedTheme}</p>
      <p>System theme: {systemTheme}</p>
      <button onClick={() => setTheme("dark")}>Switch to Dark</button>
    </div>
  );
}
```

## 🎨 CSS Theme Variables

The application uses CSS custom properties for theming:

### Light Mode Variables

```css
:root {
  --background: 0 0% 100%;
  --foreground: 224 71.4% 4.1%;
  --primary: 262.1 83.3% 57.8%;
  --secondary: 210 40% 96.1%;
  /* ... more variables */
}
```

### Dark Mode Variables

```css
.dark {
  --background: 224 71.4% 4.1%;
  --foreground: 210 20% 98%;
  --primary: 210 20% 98%;
  --secondary: 222.2 47.4% 11.2%;
  /* ... more variables */
}
```

## 🔧 Implementation Details

### Theme Persistence

- Storage: `localStorage` with key `skira-theme`
- Fallback: System preference if no saved theme
- Hydration: Prevents flash of incorrect theme

### System Theme Detection

- Uses `prefers-color-scheme` media query
- Automatically updates when system preference changes
- Respects user's OS-level theme settings

### Performance Optimizations

- No theme flash on page load
- Minimal re-renders when theme changes
- CSS-only theme switching (no JavaScript required)

## 🚀 Navigation

### Settings Page Access

1. **Via Sidebar**: Click "Settings" in the Support section
2. **Direct URL**: `/dashboard/settings`

### Theme Controls

- **Quick Toggle**: User section in sidebar or app header
- **Full Controls**: Settings > Appearance section

## 🌟 Benefits

1. **User Experience**
   - Reduced eye strain in low light
   - Consistent with system preferences
   - Persistent user choice

2. **Accessibility**
   - Multiple ways to access theme controls
   - Clear visual indicators
   - Keyboard accessible

3. **Performance**
   - CSS-only theme switching
   - No layout shifts
   - Fast theme transitions

4. **Developer Experience**
   - Type-safe theme management
   - Consistent theme APIs
   - Easy to extend with new themes

## 🎯 Future Enhancements

- Custom theme colors
- High contrast mode
- Theme scheduling (auto dark at night)
- Custom theme creation
- Team/organization theme settings

The theme system is now fully integrated and provides users with comprehensive control over their visual experience while maintaining excellent performance and accessibility standards.
