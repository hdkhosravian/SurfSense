"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  refreshV2Session,
  registerV2SessionListener,
  setV2AccessToken,
  v2Client,
  type AuthSessionResponse,
  type AuthUser,
} from "@/lib/v2-client";

interface AuthContextValue {
  user: AuthUser | null;
  authReady: boolean;
  authBusy: boolean;
  needsBootstrap: boolean;
  allowSelfRegistration: boolean;
  sessionAuthTimeSec: number | null;
  bootstrapAdmin: (email: string, displayName: string, password: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, displayName: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  logoutAll: () => Promise<void>;
  performStepUpReauth: (password: string) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [needsBootstrap, setNeedsBootstrap] = useState(false);
  const [allowSelfRegistration, setAllowSelfRegistration] = useState(true);

  const applySession = useCallback((session: AuthSessionResponse | null) => {
    if (session) {
      setV2AccessToken(session.accessToken);
      setUser(session.user);
      setNeedsBootstrap(false);
    } else {
      setV2AccessToken(null);
      setUser(null);
    }
  }, []);

  useEffect(() => {
    registerV2SessionListener((session) => {
      if (session) {
        setUser(session.user);
        setNeedsBootstrap(false);
      } else {
        setUser(null);
      }
    });
    return () => registerV2SessionListener(null);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const init = async () => {
      try {
        const status = await v2Client.getBootstrapStatus();
        if (cancelled) return;
        setNeedsBootstrap(status.needsBootstrap);
        setAllowSelfRegistration(status.allowSelfRegistration);
        if (!status.needsBootstrap && status.hasSessionCookie !== false) {
          const refreshed = await refreshV2Session();
          if (!cancelled && refreshed) {
            setUser(refreshed.user);
          }
        }
      } catch {
        // Keep unauthenticated state if backend is momentarily unreachable.
      } finally {
        if (!cancelled) setAuthReady(true);
      }
    };
    void init();
    return () => {
      cancelled = true;
    };
  }, []);

  const bootstrapAdmin = useCallback(
    async (email: string, displayName: string, password: string) => {
      setAuthBusy(true);
      try {
        const session = await v2Client.bootstrapAdmin({ email, displayName, password });
        applySession(session);
      } finally {
        setAuthBusy(false);
      }
    },
    [applySession]
  );

  const login = useCallback(
    async (email: string, password: string) => {
      setAuthBusy(true);
      try {
        const session = await v2Client.login({ email, password });
        applySession(session);
      } finally {
        setAuthBusy(false);
      }
    },
    [applySession]
  );

  const register = useCallback(
    async (email: string, displayName: string, password: string) => {
      setAuthBusy(true);
      try {
        const session = await v2Client.register({ email, displayName, password });
        applySession(session);
      } finally {
        setAuthBusy(false);
      }
    },
    [applySession]
  );

  const logout = useCallback(async () => {
    setAuthBusy(true);
    try {
      await v2Client.logout();
    } catch {
      // Clear local session regardless of network outcome.
    } finally {
      applySession(null);
      setAuthBusy(false);
    }
  }, [applySession]);

  const logoutAll = useCallback(async () => {
    setAuthBusy(true);
    try {
      await v2Client.logoutAll();
    } finally {
      applySession(null);
      setAuthBusy(false);
    }
  }, [applySession]);

  const performStepUpReauth = useCallback(
    async (password: string) => {
      setAuthBusy(true);
      try {
        const session = await v2Client.reauth(password);
        applySession(session);
      } finally {
        setAuthBusy(false);
      }
    },
    [applySession]
  );

  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string) => {
      setAuthBusy(true);
      try {
        const session = await v2Client.changePassword(currentPassword, newPassword);
        applySession(session);
      } finally {
        setAuthBusy(false);
      }
    },
    [applySession]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      authReady,
      authBusy,
      needsBootstrap,
      allowSelfRegistration,
      sessionAuthTimeSec: user?.authTime ?? null,
      bootstrapAdmin,
      login,
      register,
      logout,
      logoutAll,
      performStepUpReauth,
      changePassword,
    }),
    [
      user,
      authReady,
      authBusy,
      needsBootstrap,
      allowSelfRegistration,
      bootstrapAdmin,
      login,
      register,
      logout,
      logoutAll,
      performStepUpReauth,
      changePassword,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return ctx;
}
