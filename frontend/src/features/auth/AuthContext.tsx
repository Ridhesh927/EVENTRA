import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { signInWithPopup, signOut } from 'firebase/auth';
import { apiRequest } from '../../lib/api-client';
import { auth, googleProvider } from '../../lib/firebase';
import type { AppUser } from '../../types/user';

interface AuthResponse {
  user: AppUser;
  token: string;
}

interface AuthContextValue {
  user: AppUser | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (fullName: string, email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateName: (name: string) => Promise<void>;
  setPassword: (newPassword: string, currentPassword?: string) => Promise<void>;
  refreshUser: () => Promise<void>;
  topUpWallet: (params: {
    amountPaise: number;
    orderId: string;
    paymentId: string;
    signature: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const TOKEN_KEY = 'app_jwt';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [token, setToken] = useState<string | null>(() =>
    typeof window !== 'undefined' ? window.localStorage.getItem(TOKEN_KEY) : null
  );
  const [loading, setLoading] = useState<boolean>(Boolean(token));

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    apiRequest<{ user: AppUser }>('/auth/me', { token })
      .then((res) => {
        if (!cancelled) setUser(res.user);
      })
      .catch(() => {
        if (!cancelled) {
          window.localStorage.removeItem(TOKEN_KEY);
          setToken(null);
          setUser(null);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  const persistSession = (res: AuthResponse) => {
    window.localStorage.setItem(TOKEN_KEY, res.token);
    setToken(res.token);
    setUser(res.user);
  };

  const login = async (email: string, password: string) => {
    const res = await apiRequest<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    persistSession(res);
  };

  const register = async (fullName: string, email: string, password: string) => {
    const res = await apiRequest<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name: fullName, email, password }),
    });
    persistSession(res);
  };

  const loginWithGoogle = async () => {
    if (!auth) {
      throw new Error('Firebase Google Sign-In is not configured.');
    }
    const credential = await signInWithPopup(auth, googleProvider);
    const idToken = await credential.user.getIdToken();
    const res = await apiRequest<AuthResponse>('/auth/google', {
      method: 'POST',
      body: JSON.stringify({ idToken }),
    });
    persistSession(res);
  };

  const resetPassword = async (email: string) => {
    await apiRequest('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  };

  const updateName = async (name: string) => {
    const res = await apiRequest<{ user: AppUser }>('/auth/profile', {
      method: 'PUT',
      token,
      body: JSON.stringify({ name }),
    });
    setUser(res.user);
  };

  const setPassword = async (newPassword: string, currentPassword?: string) => {
    const res = await apiRequest<{ user: AppUser }>('/auth/set-password', {
      method: 'POST',
      token,
      body: JSON.stringify({ newPassword, currentPassword }),
    });
    setUser(res.user);
  };

  const refreshUser = async () => {
    if (!token) return;
    const res = await apiRequest<{ user: AppUser }>('/auth/me', { token });
    setUser(res.user);
  };

  const topUpWallet = async (params: {
    amountPaise: number;
    orderId: string;
    paymentId: string;
    signature: string;
  }) => {
    const res = await apiRequest<{ user: AppUser }>('/auth/wallet/topup', {
      method: 'POST',
      token,
      body: JSON.stringify(params),
    });
    setUser(res.user);
  };

  const logout = async () => {
    window.localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
    if (auth) {
      await signOut(auth).catch(() => undefined);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        loginWithGoogle,
        resetPassword,
        updateName,
        setPassword,
        refreshUser,
        topUpWallet,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
