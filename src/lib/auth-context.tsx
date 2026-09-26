'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'patient' | 'doctor' | 'management' | 'admin';
  patientProfile?: {
    id: string;
    age?: number | null;
    gender?: string | null;
    bloodGroup?: string | null;
    healthScore?: number;
    riskLevel?: string;
    status?: string;
  } | null;
  doctorProfile?: {
    id: string;
    specialization?: string;
    department?: string;
    experience?: number;
  } | null;
}

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, pass: string) => Promise<{ success: boolean; user?: AuthUser; error?: string }>;
  logout: (reason?: 'manual' | 'inactivity_timeout' | 'cross_tab') => Promise<void>;
  refreshUser: () => Promise<void>;
  lastActivity: number;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const LAST_ACTIVITY_KEY = 'cardioai_last_activity_ts';
const AUTH_SYNC_CHANNEL = 'cardioai_auth_sync_channel';

// Production default: exactly 30 minutes (1,800,000 ms)
const DEFAULT_INACTIVITY_MS = 30 * 60 * 1000;

function getInactivityLimit(): number {
  if (typeof window === 'undefined') return DEFAULT_INACTIVITY_MS;
  const winTestMs = (window as unknown as { __TEST_INACTIVITY_MS__?: number }).__TEST_INACTIVITY_MS__;
  if (typeof winTestMs === 'number' && winTestMs > 0) return winTestMs;

  const envMs = process.env.NEXT_PUBLIC_INACTIVITY_TIMEOUT_MS;
  if (envMs && !isNaN(Number(envMs)) && Number(envMs) > 0) {
    return Number(envMs);
  }
  return DEFAULT_INACTIVITY_MS;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [lastActivity, setLastActivity] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(LAST_ACTIVITY_KEY);
      return stored ? parseInt(stored, 10) : Date.now();
    }
    return Date.now();
  });

  const lastRecordedRef = useRef<number>(Date.now());
  const logoutInProgressRef = useRef<boolean>(false);
  const broadcastChannelRef = useRef<BroadcastChannel | null>(null);

  // Fetch current user from /api/auth/me
  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me', {
        method: 'GET',
        cache: 'no-store',
      });
      if (res.ok) {
        const data = await res.json();
        if (data.authenticated && data.user) {
          setUser(data.user);
          const now = Date.now();
          setLastActivity(now);
          localStorage.setItem(LAST_ACTIVITY_KEY, now.toString());
        } else {
          setUser(null);
        }
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Hydrate user on mount
  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  // Logout handler
  const logout = useCallback(async (reason: 'manual' | 'inactivity_timeout' | 'cross_tab' = 'manual') => {
    if (logoutInProgressRef.current) return;
    logoutInProgressRef.current = true;

    try {
      if (reason !== 'cross_tab') {
        await fetch('/api/auth/logout', { method: 'POST' });
      }
    } catch (err) {
      console.warn('[AuthProvider] Logout API call error:', err);
    } finally {
      setUser(null);
      if (typeof window !== 'undefined') {
        localStorage.removeItem(LAST_ACTIVITY_KEY);
        // Clear sensitive patient caches from sessionStorage
        sessionStorage.clear();

        // Broadcast to other tabs
        if (broadcastChannelRef.current && reason !== 'cross_tab') {
          broadcastChannelRef.current.postMessage({ type: 'LOGOUT', reason });
        }
      }

      logoutInProgressRef.current = false;

      if (reason === 'inactivity_timeout') {
        router.push('/login?reason=inactivity_timeout');
      } else {
        router.push('/login');
      }
    }
  }, [router]);

  // Login handler
  const login = useCallback(async (email: string, pass: string) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: pass }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Authentication failed' };
      }

      const authenticatedUser = data.user;
      setUser(authenticatedUser);
      const now = Date.now();
      setLastActivity(now);
      localStorage.setItem(LAST_ACTIVITY_KEY, now.toString());

      if (broadcastChannelRef.current) {
        broadcastChannelRef.current.postMessage({ type: 'LOGIN', user: authenticatedUser });
      }

      return { success: true, user: authenticatedUser };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Network error';
      return { success: false, error: msg };
    }
  }, []);

  // Cross-tab broadcast channel sync
  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      const channel = new BroadcastChannel(AUTH_SYNC_CHANNEL);
      broadcastChannelRef.current = channel;

      channel.onmessage = (event) => {
        const msg = event.data;
        if (!msg) return;

        if (msg.type === 'LOGOUT') {
          setUser(null);
          localStorage.removeItem(LAST_ACTIVITY_KEY);
          sessionStorage.clear();
          router.push('/login');
        } else if (msg.type === 'LOGIN' && msg.user) {
          setUser(msg.user);
          const now = Date.now();
          setLastActivity(now);
          localStorage.setItem(LAST_ACTIVITY_KEY, now.toString());
        } else if (msg.type === 'ACTIVITY') {
          const ts = msg.timestamp || Date.now();
          setLastActivity(ts);
        }
      };

      return () => {
        channel.close();
      };
    } catch {
      // Fallback for browsers without BroadcastChannel
    }
  }, [router]);

  // Activity tracking for genuine user interactions
  useEffect(() => {
    if (!user) return;

    const recordActivity = () => {
      const now = Date.now();
      // Throttle recording to localStorage and state to once every 5 seconds
      if (now - lastRecordedRef.current > 5000) {
        lastRecordedRef.current = now;
        setLastActivity(now);
        try {
          localStorage.setItem(LAST_ACTIVITY_KEY, now.toString());
          if (broadcastChannelRef.current) {
            broadcastChannelRef.current.postMessage({ type: 'ACTIVITY', timestamp: now });
          }
        } catch {}
      }
    };

    const events = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart', 'pointerdown'];
    events.forEach((ev) => window.addEventListener(ev, recordActivity, { passive: true }));

    return () => {
      events.forEach((ev) => window.removeEventListener(ev, recordActivity));
    };
  }, [user]);

  // Strict Inactivity Timeout Check Loop
  useEffect(() => {
    if (!user) return;

    const checkInterval = setInterval(() => {
      const timeoutLimit = getInactivityLimit();
      const stored = localStorage.getItem(LAST_ACTIVITY_KEY);
      const effectiveLastActivity = stored ? parseInt(stored, 10) : lastActivity;
      const elapsed = Date.now() - effectiveLastActivity;

      if (elapsed >= timeoutLimit) {
        console.warn(`[AuthProvider] User inactive for ${Math.round(elapsed / 1000)}s >= threshold ${Math.round(timeoutLimit / 1000)}s. Logging out.`);
        clearInterval(checkInterval);
        logout('inactivity_timeout');
      }
    }, 2000); // Check every 2 seconds

    return () => clearInterval(checkInterval);
  }, [user, lastActivity, logout]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        logout,
        refreshUser,
        lastActivity,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
