/**
 * Theme initialization script
 * Ensures proper theme application on page load
 */

// Prevent flash of unstyled content (FOUC) during theme initialization
function initializeTheme() {
  try {
    const savedTheme = localStorage.getItem('skira-theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    let themeToApply = 'light'; // Default to light

    if (savedTheme === 'dark') {
      themeToApply = 'dark';
    } else if (savedTheme === 'system') {
      themeToApply = systemPrefersDark ? 'dark' : 'light';
    } else if (savedTheme === 'light') {
      themeToApply = 'light';
    }
    // If no saved theme, default to light

    // Apply theme immediately to prevent FOUC
    if (themeToApply === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    // Set data attribute for additional theme support
    document.documentElement.setAttribute('data-theme', themeToApply);

    // Ensure CSS variables are properly loaded
    document.documentElement.style.setProperty(
      '--background',
      themeToApply === 'light' ? '0 0% 100%' : '224 71.4% 4.1%'
    );
    document.documentElement.style.setProperty(
      '--foreground',
      themeToApply === 'light' ? '224 71.4% 4.1%' : '210 20% 98%'
    );
    document.documentElement.style.setProperty(
      '--card',
      themeToApply === 'light' ? '0 0% 100%' : '224 71.4% 4.1%'
    );

    console.log('Theme initialized:', {
      saved: savedTheme,
      systemPrefersDark,
      applied: themeToApply,
    });
  } catch (error) {
    console.error('Error initializing theme:', error);
    // Fallback to light theme
    document.documentElement.classList.remove('dark');
    document.documentElement.setAttribute('data-theme', 'light');
    document.documentElement.style.setProperty('--background', '0 0% 100%');
    document.documentElement.style.setProperty('--foreground', '224 71.4% 4.1%');
    document.documentElement.style.setProperty('--card', '0 0% 100%');
  }
}

// Run theme initialization immediately
initializeTheme();

// Listen for theme changes
window.addEventListener('storage', e => {
  if (e.key === 'skira-theme') {
    initializeTheme();
  }
});

// Export for use in other modules
export { initializeTheme };
