import { getCurrentUser } from '@/services/authService';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { apiService } from '@/services/api/apiService';

interface Organization {
  id: string;
  name: string;
  slug: string;
  role: string;
}

interface User {
  id: string;
  name?: string;
  email?: string;
  mobile?: string;
  authMethod?: string;
  createdAt?: string;
  updatedAt?: string;
  organizations?: Organization[];
  organizationId?: string;
  role?: string;
  mobileNumber?: string;
  permissions?: string[];
}

interface SecurityContext {
  sessionId: string;
  deviceFingerprint: string;
  userAgent: string;
  loginTime: number;
  lastActivity: number;
  maxSessionDuration: number;
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  securityContext: SecurityContext | null;
  sessionWarningShown: boolean;
  login: (user: User, accessToken: string, refreshToken?: string) => Promise<void>;
  logout: () => void;
  me: () => Promise<User | undefined>;
  updateLastActivity: () => void;
  checkSessionValidity: () => boolean;
  showSessionWarning: () => void;
  extendSession: () => void;
  debugState: () => void;
  getOrganizationId: () => string | undefined;
  getCurrentOrganization: () => Organization | undefined;
}

const generateDeviceFingerprint = (): string => {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (ctx) ctx.fillText('fingerprint', 10, 50);

  const fingerprint = {
    userAgent: navigator.userAgent,
    language: navigator.language,
    platform: navigator.platform || 'unknown',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    screen: `${screen.width}x${screen.height}`,
    canvas: canvas.toDataURL(),
    memory: (navigator as Navigator & { deviceMemory?: number }).deviceMemory || 'unknown',
    cores: navigator.hardwareConcurrency || 'unknown',
  };

  return btoa(JSON.stringify(fingerprint)).substring(0, 32);
};

function logSecurityEvent(event: string, details: Record<string, unknown>) {
  console.warn(`Security Event: ${event}`, details);
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      securityContext: null,
      sessionWarningShown: false,

      login: async (user, accessToken, refreshToken) => {
        // Set access token in apiService
        apiService.setAccessToken(accessToken);

        // Set initial state with null checks
        const userWithOrgId = {
          ...user,
          organizationId: user?.organizationId || user?.organizations?.[0]?.id || undefined,
          role: user?.role || user?.organizations?.[0]?.role || undefined,
          mobileNumber: user?.mobile || user?.mobileNumber || undefined,
        };

        console.log('🔍 Setting auth state - user:', userWithOrgId, 'isAuthenticated: true');
        console.log('🔍 Organization ID:', userWithOrgId.organizationId);
        console.log('🔍 User organizations:', userWithOrgId.organizations);
        set({
          user: userWithOrgId,
          accessToken,
          refreshToken: refreshToken || null,
          isAuthenticated: true,
        });
        console.log('✅ Auth state set successfully');

        const securityContext: SecurityContext = {
          sessionId: crypto.randomUUID(),
          deviceFingerprint: generateDeviceFingerprint(),
          userAgent: navigator.userAgent,
          loginTime: Date.now(),
          lastActivity: Date.now(),
          maxSessionDuration: 8 * 60 * 60 * 1000,
        };
        set({ securityContext, sessionWarningShown: false });
        logSecurityEvent('user_login', {
          userId: user?.id || 'unknown',
          sessionId: securityContext.sessionId,
        });

        // Call getCurrentUser to get complete user data with organization ID
        try {
          console.log('🔍 Calling getCurrentUser after login...');
          const result = await getCurrentUser();
          if (result.success && result.data) {
            const userData = result.data as User;
            console.log('✅ getCurrentUser response:', userData);

            const updatedUserWithOrgId = {
              ...userData,
              organizationId:
                userData?.organizationId || userData?.organizations?.[0]?.id || undefined,
              role: userData?.role || userData?.organizations?.[0]?.role || undefined,
              mobileNumber: userData?.mobile || userData?.mobileNumber || undefined,
            };

            console.log(
              '🔍 Updating user with complete data - Organization ID:',
              updatedUserWithOrgId.organizationId
            );
            set({
              user: updatedUserWithOrgId,
              isAuthenticated: true,
              accessToken: get().accessToken,
              refreshToken: get().refreshToken,
            });
            console.log('✅ User data updated with organization ID');
          } else {
            console.warn('⚠️ getCurrentUser failed or returned no data');
          }
        } catch (error) {
          console.error('❌ Failed to get current user after login:', error);
          // Don't fail the login process, just log the error
        }
      },

      me: async () => {
        try {
          const result = await getCurrentUser();
          if (!result.success || !result.data) {
            console.error('Failed to fetch current user - no data returned');
            return undefined;
          }

          const userData = result.data as User;
          console.log('before', userData);

          const userWithOrgId = {
            ...userData,
            organizationId:
              userData?.organizationId || userData?.organizations?.[0]?.id || undefined,
            role: userData?.role || userData?.organizations?.[0]?.role || undefined,
            mobileNumber: userData?.mobile || userData?.mobileNumber || undefined,
          };

          set({
            user: userWithOrgId,
            isAuthenticated: true,
            accessToken: get().accessToken,
            refreshToken: get().refreshToken,
          });
          console.log('User with organization ID:', userWithOrgId);

          return userData;
        } catch (error) {
          console.error('Failed to fetch current user', error);
          // Don't logout on error, just return undefined
          return undefined;
        }
      },

      logout: () => {
        const state = get();
        if (state.securityContext) {
          logSecurityEvent('user_logout', {
            userId: state.user?.id,
            sessionId: state.securityContext.sessionId,
          });
        }
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
          securityContext: null,
          sessionWarningShown: false,
        });
        apiService.logout();
      },

      updateLastActivity: () => {
        const state = get();
        if (state.securityContext) {
          set({
            securityContext: {
              ...state.securityContext,
              lastActivity: Date.now(),
            },
          });
        }
      },

      checkSessionValidity: () => {
        const state = get();
        const ctx = state.securityContext;
        if (!ctx || !state.isAuthenticated) return false;

        const now = Date.now();
        if (now - ctx.loginTime > ctx.maxSessionDuration) {
          state.logout();
          return false;
        }

        if (now - ctx.lastActivity > 30 * 60 * 1000) {
          state.logout();
          return false;
        }

        if (
          now - ctx.loginTime > ctx.maxSessionDuration - 5 * 60 * 1000 &&
          !state.sessionWarningShown
        ) {
          state.showSessionWarning();
        }

        return true;
      },

      showSessionWarning: () => set({ sessionWarningShown: true }),

      extendSession: () => {
        const state = get();
        if (state.securityContext) {
          set({
            securityContext: {
              ...state.securityContext,
              loginTime: Date.now(),
              lastActivity: Date.now(),
            },
            sessionWarningShown: false,
          });
        }
      },

      debugState: () => {
        const state = get();
        console.log('🔍 Auth Store Debug State:', {
          user: state.user,
          isAuthenticated: state.isAuthenticated,
          hasAccessToken: !!state.accessToken,
          hasSecurityContext: !!state.securityContext,
        });
      },

      getOrganizationId: () => {
        const state = get();
        return state.user?.organizationId || state.user?.organizations?.[0]?.id;
      },

      getCurrentOrganization: () => {
        const state = get();
        return state.user?.organizations?.[0];
      },
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: state => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
