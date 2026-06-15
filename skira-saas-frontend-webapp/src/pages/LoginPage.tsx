import { LoginForm } from '@/components/auth/LoginForm';
import SEO from '@/components/seo/SEO';
import { useAuthStore } from '@/store/authStore';
import { Laptop, Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export function LoginPage() {
  const { setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const { theme } = useTheme();

  useEffect(() => {
    setMounted(true);
  }, []);

  // Redirect to dashboard if already authenticated
  useEffect(() => {
    console.log('🔍 LoginPage effect - mounted:', mounted, 'isAuthenticated:', isAuthenticated);
    if (mounted && isAuthenticated) {
      console.log('🚀 Navigating to dashboard...');
      navigate('/dashboard', { replace: true });
    }
  }, [mounted, isAuthenticated, navigate]);

  if (!mounted) {
    return (
      <div
        className={`flex items-center justify-center min-h-screen ${
          theme === 'dark' ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-black' : 'bg-white'
        }`}
      >
        <div className={theme === 'dark' ? 'text-white' : 'text-gray-900'}>Loading...</div>
      </div>
    );
  }

  const currentTheme = resolvedTheme || 'light';

  return (
    <>
      <SEO
        title="Login - Skira"
        description="Sign in to your Skira account and access your dashboard."
        keywords={['login', 'signin', 'authentication', 'Skira', 'API platform']}
        image="/og-login.png"
        type="website"
      />

      <div
        className={`min-h-screen ${
          theme === 'dark' ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-black' : 'bg-white'
        } flex flex-col`}
      >
        {/* Header */}
        <header className="flex items-center justify-between p-6">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-white text-lg font-bold">S</span>
            </div>
            <span
              className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}
            >
              Skira
            </span>
          </div>

          {/* Theme Toggle */}
          <div className="flex items-center space-x-2">
            <div
              className={`flex items-center space-x-1 ${
                theme === 'dark'
                  ? 'bg-gray-800/50 backdrop-blur-sm border-gray-700/50'
                  : 'bg-gray-100/50 backdrop-blur-sm border-gray-200/50'
              } rounded-xl p-1 shadow-lg border`}
            >
              <button
                onClick={() => setTheme('light')}
                className={`p-2 rounded-lg transition-all duration-200 ${
                  currentTheme === 'light'
                    ? theme === 'dark'
                      ? 'bg-white text-gray-900 shadow-md'
                      : 'bg-gray-200 text-gray-900 shadow-md'
                    : theme === 'dark'
                      ? 'text-gray-400 hover:text-white hover:bg-gray-700/50'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200/50'
                }`}
              >
                <Sun className="h-4 w-4" />
              </button>
              <button
                onClick={() => setTheme('system')}
                className={`p-2 rounded-lg transition-all duration-200 ${
                  currentTheme === 'system'
                    ? theme === 'dark'
                      ? 'bg-white text-gray-900 shadow-md'
                      : 'bg-gray-200 text-gray-900 shadow-md'
                    : theme === 'dark'
                      ? 'text-gray-400 hover:text-white hover:bg-gray-700/50'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200/50'
                }`}
              >
                <Laptop className="h-4 w-4" />
              </button>
              <button
                onClick={() => setTheme('dark')}
                className={`p-2 rounded-lg transition-all duration-200 ${
                  currentTheme === 'dark'
                    ? theme === 'dark'
                      ? 'bg-white text-gray-900 shadow-md'
                      : 'bg-gray-200 text-gray-900 shadow-md'
                    : theme === 'dark'
                      ? 'text-gray-400 hover:text-white hover:bg-gray-700/50'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200/50'
                }`}
              >
                <Moon className="h-4 w-4" />
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="w-full max-w-md">
            <LoginForm />
          </div>
        </main>

        {/* Footer */}
        <footer
          className={`text-center p-6 text-sm ${
            theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
          }`}
        >
          <p className="mb-2">
            Don't have an account?{' '}
            <button
              onClick={() => navigate('/signup')}
              className="text-blue-600 hover:text-blue-700 font-medium transition-colors"
            >
              Sign up
            </button>
          </p>
          <p>
            By signing in, you agree to our{' '}
            <a
              href="/terms"
              className="text-blue-600 hover:text-blue-700 font-medium transition-colors"
            >
              Terms of Service
            </a>{' '}
            and{' '}
            <a
              href="/privacy"
              className="text-blue-600 hover:text-blue-700 font-medium transition-colors"
            >
              Privacy Policy
            </a>
          </p>
        </footer>
      </div>
    </>
  );
}
