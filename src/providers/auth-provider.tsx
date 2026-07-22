"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { authService } from "@/services/auth.service";
import { usersService } from "@/services/users.service";
import { registerUnauthorizedHandler } from "@/lib/http";
import { clearTokens, getRefreshToken, setTokens } from "@/lib/tokens";
import type { LoginRequest, RegisterRequest, UserResponse } from "@/types";

interface AuthContextValue {
  user: UserResponse | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (payload: LoginRequest) => Promise<void>;
  register: (payload: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = React.createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = React.useState<UserResponse | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  const logout = React.useCallback(async () => {
    const refreshToken = getRefreshToken();
    clearTokens();
    setUser(null);
    if (refreshToken) {
      authService.logout(refreshToken).catch(() => undefined);
    }
    router.push("/login");
  }, [router]);

  React.useEffect(() => {
    registerUnauthorizedHandler(() => {
      setUser(null);
      router.push("/login");
    });
  }, [router]);

  React.useEffect(() => {
    async function hydrate() {
      const refreshToken = getRefreshToken();
      if (!refreshToken) {
        setIsLoading(false);
        return;
      }
      try {
        const auth = await authService.refresh(refreshToken);
        setTokens({
          accessToken: auth.accessToken!,
          refreshToken: auth.refreshToken!,
          expiresInSeconds: auth.expiresInSeconds ?? 900,
        });
        setUser(auth.user ?? null);
      } catch {
        clearTokens();
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    }
    hydrate();
     
  }, []);

  const login = React.useCallback(async (payload: LoginRequest) => {
    const auth = await authService.login(payload);
    setTokens({
      accessToken: auth.accessToken!,
      refreshToken: auth.refreshToken!,
      expiresInSeconds: auth.expiresInSeconds ?? 900,
    });
    setUser(auth.user ?? null);
  }, []);

  const register = React.useCallback(async (payload: RegisterRequest) => {
    const auth = await authService.register(payload);
    setTokens({
      accessToken: auth.accessToken!,
      refreshToken: auth.refreshToken!,
      expiresInSeconds: auth.expiresInSeconds ?? 900,
    });
    setUser(auth.user ?? null);
  }, []);

  const refreshUser = React.useCallback(async () => {
    const me = await usersService.me();
    setUser(me);
  }, []);

  const value = React.useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      isAuthenticated: !!user,
      login,
      register,
      logout,
      refreshUser,
    }),
    [user, isLoading, login, register, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = React.useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
