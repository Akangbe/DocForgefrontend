"use client";

import * as React from "react";

import type { TenantThemeResponse } from "@/types";

export interface TenantBranding {
  name: string;
  logoUrl: string | null;
  primaryColor: string | null;
  isWhiteLabel: boolean;
}

const defaultBranding: TenantBranding = {
  name: "DocForge",
  logoUrl: null,
  primaryColor: null,
  isWhiteLabel: false,
};

const TenantContext = React.createContext<TenantBranding>(defaultBranding);

export function TenantProvider({
  initialTheme,
  children,
}: {
  initialTheme: TenantThemeResponse | null;
  children: React.ReactNode;
}) {
  const value = React.useMemo<TenantBranding>(() => {
    if (!initialTheme) return defaultBranding;
    return {
      name: initialTheme.name || "DocForge",
      logoUrl: initialTheme.logoUrl || null,
      primaryColor: initialTheme.primaryColor || null,
      isWhiteLabel: true,
    };
  }, [initialTheme]);

  return <TenantContext.Provider value={value}>{children}</TenantContext.Provider>;
}

export function useTenant(): TenantBranding {
  return React.useContext(TenantContext);
}
