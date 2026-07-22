import { http } from "@/lib/http";
import type { AuthResponse, LoginRequest, RegisterRequest } from "@/types";

export const authService = {
  register: (payload: RegisterRequest) =>
    http.post<AuthResponse>("/api/v1/auth/register", payload).then((r) => r.data),

  login: (payload: LoginRequest) =>
    http.post<AuthResponse>("/api/v1/auth/login", payload).then((r) => r.data),

  refresh: (refreshToken: string) =>
    http
      .post<AuthResponse>("/api/v1/auth/refresh", { refreshToken })
      .then((r) => r.data),

  logout: (refreshToken: string) =>
    http.post<void>("/api/v1/auth/logout", { refreshToken }).then((r) => r.data),
};
