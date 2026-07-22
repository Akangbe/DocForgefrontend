import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";

import { clearTokens, getAccessToken, getRefreshToken, setTokens } from "@/lib/tokens";
import type { ApiErrorShape, AuthResponse } from "@/types";

// Requests go through Next.js rewrites (see next.config.ts) rather than
// directly to NEXT_PUBLIC_API_URL, so the browser always talks same-origin.
// The backend does not send CORS headers, so direct cross-origin calls fail;
// the Next.js server proxies server-to-server, which isn't subject to CORS.
export const http = axios.create({
  headers: {
    "Content-Type": "application/json",
  },
});

http.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

let refreshPromise: Promise<string | null> | null = null;
let onUnauthorized: (() => void) | null = null;

export function registerUnauthorizedHandler(handler: () => void) {
  onUnauthorized = handler;
}

async function performRefresh(): Promise<string | null> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;

  try {
    const { data } = await axios.post<AuthResponse>(
      "/api/v1/auth/refresh",
      { refreshToken },
      { headers: { "Content-Type": "application/json" } }
    );
    setTokens({
      accessToken: data.accessToken!,
      refreshToken: data.refreshToken!,
      expiresInSeconds: data.expiresInSeconds ?? 900,
    });
    return data.accessToken ?? null;
  } catch {
    return null;
  }
}

http.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiErrorShape>) => {
    const original = error.config as RetriableConfig | undefined;
    const status = error.response?.status;
    const isAuthEndpoint = original?.url?.includes("/auth/");

    if (status === 401 && original && !original._retry && !isAuthEndpoint) {
      original._retry = true;

      if (!refreshPromise) {
        refreshPromise = performRefresh().finally(() => {
          refreshPromise = null;
        });
      }

      const newAccessToken = await refreshPromise;

      if (newAccessToken) {
        original.headers.Authorization = `Bearer ${newAccessToken}`;
        return http(original);
      }

      clearTokens();
      onUnauthorized?.();
    }

    return Promise.reject(error);
  }
);

export function extractApiError(error: unknown): ApiErrorShape {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as ApiErrorShape | undefined;
    if (data?.message) return data;
    if (error.message === "Network Error") {
      return {
        code: "NETWORK_ERROR",
        message: "Could not reach the server. Check your connection and try again.",
      };
    }
    return {
      code: "UNKNOWN_ERROR",
      message: error.message || "Something went wrong. Please try again.",
    };
  }
  return { code: "UNKNOWN_ERROR", message: "Something went wrong. Please try again." };
}
