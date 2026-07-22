import Cookies from "js-cookie";

const ACCESS_TOKEN_KEY = "docforge_access_token";
const REFRESH_TOKEN_KEY = "docforge_refresh_token";

const cookieOptions: Cookies.CookieAttributes = {
  sameSite: "lax",
  secure: typeof window !== "undefined" && window.location.protocol === "https:",
  path: "/",
};

export function getAccessToken(): string | undefined {
  return Cookies.get(ACCESS_TOKEN_KEY);
}

export function getRefreshToken(): string | undefined {
  return Cookies.get(REFRESH_TOKEN_KEY);
}

export function setTokens(params: {
  accessToken: string;
  refreshToken: string;
  expiresInSeconds: number;
}): void {
  const accessExpiresInDays = params.expiresInSeconds / 60 / 60 / 24;
  Cookies.set(ACCESS_TOKEN_KEY, params.accessToken, {
    ...cookieOptions,
    expires: accessExpiresInDays,
  });
  Cookies.set(REFRESH_TOKEN_KEY, params.refreshToken, {
    ...cookieOptions,
    expires: 30,
  });
}

export function clearTokens(): void {
  Cookies.remove(ACCESS_TOKEN_KEY, { path: "/" });
  Cookies.remove(REFRESH_TOKEN_KEY, { path: "/" });
}
