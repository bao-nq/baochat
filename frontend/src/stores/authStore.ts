import { create } from 'zustand';
import { registerUnauthorizedHandler, tokenStorage } from '../services/api';
import { authService } from '../services/authService';
import { userService } from '../services/userService';
import type { AppSettings, LoginRequest, RegisterRequest, UpdateProfileRequest, User } from '../types';

const SETTINGS_STORAGE_KEY = 'realtime_chat_settings';

const defaultSettings: AppSettings = {
  darkMode: false,
  enterToSend: true,
  compactMode: false,
  soundEnabled: true,
};

function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return defaultSettings;
    return { ...defaultSettings, ...JSON.parse(raw) };
  } catch {
    return defaultSettings;
  }
}

function applyTheme(darkMode: boolean): void {
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('dark', darkMode);
  }
}

interface AuthState {
  user: User | null;
  token: string | null;
  isInitialized: boolean;
  isLoading: boolean;
  settings: AppSettings;
  initializeAuth: () => Promise<void>;
  login: (payload: LoginRequest) => Promise<void>;
  register: (payload: RegisterRequest) => Promise<void>;
  updateProfile: (payload: UpdateProfileRequest) => Promise<User>;
  updateSettings: (partial: Partial<AppSettings>) => void;
  logout: () => void;
}

const initialSettings = loadSettings();
applyTheme(initialSettings.darkMode);

export const useAuthStore = create<AuthState>((set, get) => {
  registerUnauthorizedHandler(() => {
    tokenStorage.clear();
    set({ user: null, token: null, isInitialized: true });
  });

  return {
    user: null,
    token: tokenStorage.get(),
    isInitialized: false,
    isLoading: false,
    settings: initialSettings,

    initializeAuth: async () => {
      const token = tokenStorage.get();
      if (!token) {
        set({ user: null, token: null, isInitialized: true });
        return;
      }
      set({ isLoading: true });
      try {
        const user = await authService.getCurrentUser();
        set({ user, token, isInitialized: true, isLoading: false });
      } catch {
        tokenStorage.clear();
        set({ user: null, token: null, isInitialized: true, isLoading: false });
      }
    },

    login: async (payload) => {
      set({ isLoading: true });
      try {
        const data = await authService.login(payload);
        tokenStorage.set(data.token);
        set({ user: data.user, token: data.token, isInitialized: true, isLoading: false });
      } catch (err) {
        set({ isLoading: false });
        throw err;
      }
    },

    register: async (payload) => {
      set({ isLoading: true });
      try {
        const data = await authService.register(payload);
        tokenStorage.set(data.token);
        set({ user: data.user, token: data.token, isInitialized: true, isLoading: false });
      } catch (err) {
        set({ isLoading: false });
        throw err;
      }
    },

    updateProfile: async (payload) => {
      const updated = await userService.updateProfile(payload);
      set({ user: updated });
      return updated;
    },

    updateSettings: (partial) => {
      const updated = { ...get().settings, ...partial };
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(updated));
      applyTheme(updated.darkMode);
      set({ settings: updated });
    },

    logout: () => {
      tokenStorage.clear();
      set({ user: null, token: null, isInitialized: true });
    },
  };
});
