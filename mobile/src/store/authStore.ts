import { create } from 'zustand';
import { Platform } from 'react-native';
import api, { initializeApiInterceptors } from '../lib/api';

// expo-secure-store is native-only — fall back to localStorage on web
const storage = {
  async getItem(key: string): Promise<string | null> {
    if (Platform.OS === 'web') return localStorage.getItem(key);
    const { getItemAsync } = await import('expo-secure-store');
    return getItemAsync(key);
  },
  async setItem(key: string, value: string): Promise<void> {
    if (Platform.OS === 'web') { localStorage.setItem(key, value); return; }
    const { setItemAsync } = await import('expo-secure-store');
    return setItemAsync(key, value);
  },
  async removeItem(key: string): Promise<void> {
    if (Platform.OS === 'web') { localStorage.removeItem(key); return; }
    const { deleteItemAsync } = await import('expo-secure-store');
    return deleteItemAsync(key);
  },
};
import { connectSocket, disconnectSocket } from '../lib/socket';
import { TOKEN_KEYS, UserRole } from '../constants';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  displayName: string;
  avatarUrl?: string;
  isVerified?: boolean;
  kycStatus?: 'pending' | 'approved' | 'rejected';
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

interface AuthActions {
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, role: UserRole) => Promise<void>;
  logout: () => Promise<void>;
  loadStoredAuth: () => Promise<void>;
  setTokens: (accessToken: string, refreshToken: string) => Promise<void>;
  updateUser: (user: Partial<User>) => void;
}

type AuthStore = AuthState & AuthActions;

async function saveTokens(accessToken: string, refreshToken: string): Promise<void> {
  await storage.setItem(TOKEN_KEYS.ACCESS_TOKEN, accessToken);
  await storage.setItem(TOKEN_KEYS.REFRESH_TOKEN, refreshToken);
}

async function clearTokens(): Promise<void> {
  await storage.removeItem(TOKEN_KEYS.ACCESS_TOKEN);
  await storage.removeItem(TOKEN_KEYS.REFRESH_TOKEN);
}

export const useAuthStore = create<AuthStore>((set, get) => {
  // Initialize API interceptors once the store is created
  initializeApiInterceptors({
    getAccessToken: () => get().accessToken,
    getRefreshToken: () => get().refreshToken,
    onTokensRefreshed: async (accessToken: string, refreshToken: string) => {
      await get().setTokens(accessToken, refreshToken);
    },
    onLogout: () => {
      get().logout();
    },
  });

  return {
    // State
    user: null,
    accessToken: null,
    refreshToken: null,
    isLoading: true,
    isAuthenticated: false,

    // Actions
    login: async (email: string, password: string) => {
      set({ isLoading: true });
      try {
        const response = await api.post('/auth/login', { email, password });
        const { user, accessToken, refreshToken } = response.data;

        await saveTokens(accessToken, refreshToken);
        connectSocket(accessToken);

        set({
          user,
          accessToken,
          refreshToken,
          isAuthenticated: true,
          isLoading: false,
        });
      } catch (error) {
        set({ isLoading: false });
        throw error;
      }
    },

    register: async (email: string, password: string, role: UserRole) => {
      set({ isLoading: true });
      try {
        const response = await api.post('/auth/register', { email, password, role });
        const { user, accessToken, refreshToken } = response.data;

        await saveTokens(accessToken, refreshToken);
        connectSocket(accessToken);

        set({
          user,
          accessToken,
          refreshToken,
          isAuthenticated: true,
          isLoading: false,
        });
      } catch (error) {
        set({ isLoading: false });
        throw error;
      }
    },

    logout: async () => {
      try {
        const { accessToken } = get();
        if (accessToken) {
          await api.post('/auth/logout').catch(() => {
            // Ignore errors on logout request
          });
        }
      } finally {
        disconnectSocket();
        await clearTokens();
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
          isLoading: false,
        });
      }
    },

    loadStoredAuth: async () => {
      set({ isLoading: true });
      try {
        const accessToken = await storage.getItem(TOKEN_KEYS.ACCESS_TOKEN);
        const refreshToken = await storage.getItem(TOKEN_KEYS.REFRESH_TOKEN);

        if (!accessToken || !refreshToken) {
          set({ isLoading: false, isAuthenticated: false });
          return;
        }

        // Set tokens first so the API interceptor can use them
        set({ accessToken, refreshToken });

        // Verify token by fetching current user profile
        const response = await api.get('/auth/me');
        const { user } = response.data;

        connectSocket(accessToken);

        set({
          user,
          accessToken,
          refreshToken,
          isAuthenticated: true,
          isLoading: false,
        });
      } catch (error) {
        // Token invalid or expired and refresh failed
        await clearTokens();
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
          isLoading: false,
        });
      }
    },

    setTokens: async (accessToken: string, refreshToken: string) => {
      await saveTokens(accessToken, refreshToken);
      set({ accessToken, refreshToken });
    },

    updateUser: (updates: Partial<User>) => {
      set((state) => ({
        user: state.user ? { ...state.user, ...updates } : null,
      }));
    },
  };
});
