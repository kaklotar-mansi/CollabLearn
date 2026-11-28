import { create } from 'zustand';
import { api, ApiError } from '../lib/api.js';

export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'student' | 'teacher' | 'admin';
  status: 'active' | 'pending' | 'suspended';
  avatarUrl?: string;
  headline?: string;
  bio?: string;
  xp: number;
  streakCount: number;
  isEmailVerified: boolean;
  createdAt: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitialized: boolean;
  error: string | null;
  theme: 'light' | 'dark';
  
  // Actions
  login: (email: string, password: string) => Promise<void>;
  register: (payload: { name: string; email: string; password: string; role: 'student' | 'teacher'; headline?: string; bio?: string }) => Promise<void>;
  logout: () => Promise<void>;
  fetchMe: () => Promise<void>;
  updateUser: (updatedUser: Partial<User>) => void;
  toggleTheme: () => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  isInitialized: false,
  error: null,
  theme: (localStorage.getItem('cl_theme') as 'light' | 'dark') || 'light',

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.post<{ user: User }>('/auth/login', { email, password });
      set({ user: res.user, isAuthenticated: true, isLoading: false, error: null });
    } catch (err: any) {
      set({ isLoading: false, error: err.message || 'Login failed' });
      throw err;
    }
  },

  register: async (payload) => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.post<{ user: User }>('/auth/register', payload);
      set({ user: res.user, isAuthenticated: true, isLoading: false, error: null });
    } catch (err: any) {
      set({ isLoading: false, error: err.message || 'Registration failed' });
      throw err;
    }
  },

  logout: async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Ignore network errors on logout
    } finally {
      set({ user: null, isAuthenticated: false });
    }
  },

  fetchMe: async () => {
    try {
      const res = await api.get<{ user: User }>('/auth/me');
      set({ user: res.user, isAuthenticated: true, isInitialized: true });
    } catch {
      set({ user: null, isAuthenticated: false, isInitialized: true });
    }
  },

  updateUser: (updatedUser) => {
    const current = get().user;
    if (current) {
      set({ user: { ...current, ...updatedUser } });
    }
  },

  toggleTheme: () => {
    const nextTheme = get().theme === 'light' ? 'dark' : 'light';
    localStorage.setItem('cl_theme', nextTheme);
    if (nextTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    set({ theme: nextTheme });
  },

  clearError: () => set({ error: null }),
}));

