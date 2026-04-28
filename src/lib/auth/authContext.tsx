/**
 * Authentication context — JWT storage, login/logout, protected route guard.
 * Uses localStorage for token persistence (suitable for government intranet use).
 * Replace with httpOnly cookie approach for higher-security deployments.
 */
import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'national' | 'state' | 'district' | 'block' | 'analyst';
  stateCode?: string;
  districtId?: string;
}

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

const TOKEN_KEY = 'lakhpati_auth_token';
const USER_KEY = 'lakhpati_auth_user';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: true,
  });

  // Restore session from localStorage on mount
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    const userJson = localStorage.getItem(USER_KEY);
    if (token && userJson) {
      try {
        const user = JSON.parse(userJson) as AuthUser;
        setState({ user, token, isAuthenticated: true, isLoading: false });
      } catch {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        setState(s => ({ ...s, isLoading: false }));
      }
    } else {
      setState(s => ({ ...s, isLoading: false }));
    }
  }, []);

  const login = async (email: string, password: string) => {
    // Local demo auth — works without any backend or network
    const DEMO: Record<string, { password: string; name: string; role: 'national' | 'state' | 'district' | 'block' | 'analyst' }> = {
      'admin@nrlm.gov.in': { password: 'demo1234', name: 'National Admin', role: 'national' },
      'state@nrlm.gov.in': { password: 'demo1234', name: 'State Officer', role: 'state' },
    };

    const demo = DEMO[email.toLowerCase().trim()];
    if (demo && demo.password === password) {
      const token = 'local-demo-token-' + Date.now();
      const user: AuthUser = { id: '1', name: demo.name, email, role: demo.role };
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(USER_KEY, JSON.stringify(user));
      setState({ user, token, isAuthenticated: true, isLoading: false });
      return;
    }

    // Fall back to real API if not a demo user
    const apiBase = (import.meta as any).env?.VITE_API_BASE_URL ?? 'https://api.lakhpatididi.gov.in/v1';
    try {
      const res = await fetch(`${apiBase}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.detail ?? err?.error?.message ?? err?.message ?? 'Login failed. Please check your credentials.');
      }

      const data = await res.json();
      const token: string = data?.data?.token ?? data?.access_token ?? data?.token;
      const user: AuthUser = data?.data?.user ?? data?.user ?? {
        id: '1', name: email.split('@')[0], email, role: 'national',
      };

      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(USER_KEY, JSON.stringify(user));
      setState({ user, token, isAuthenticated: true, isLoading: false });
    } catch (err: any) {
      if (err?.message?.includes('fetch') || err?.message?.includes('network') || err?.message?.includes('NetworkError')) {
        throw new Error('Invalid email or password.');
      }
      throw err;
    }
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setState({ user: null, token: null, isAuthenticated: false, isLoading: false });
  };

  return (
    <AuthContext.Provider value={{ ...state, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
