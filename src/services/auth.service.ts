import { api } from "@/lib/api/client";
import { LoginCredentials, AuthResponse } from "@/types";

const TOKEN_COOKIE_NAMES = ["admin_token", "token"] as const;
const COOKIE_MAX_AGE_SECONDS = 604800; // 7 days

/** Cookie attributes; `Secure` is added automatically on HTTPS origins */
const cookieAttributes = () => {
  const secure =
    typeof window !== "undefined" && window.location.protocol === "https:" ? "; Secure" : "";
  return `path=/; SameSite=Lax${secure}`;
};

export const writeTokenCookies = (token: string) => {
  const encoded = encodeURIComponent(token);
  for (const name of TOKEN_COOKIE_NAMES) {
    document.cookie = `${name}=${encoded}; ${cookieAttributes()}; max-age=${COOKIE_MAX_AGE_SECONDS}`;
  }
};

export const clearTokenCookies = () => {
  for (const name of TOKEN_COOKIE_NAMES) {
    document.cookie = `${name}=; ${cookieAttributes()}; max-age=0`;
  }
};

export const authService = {
  /**
   * Authenticates admin with email and password.
   */
  async login(credentials: LoginCredentials) {
    return api.post<AuthResponse>("/admin/login", credentials);
  },

  /**
   * Retrieves active access token from localStorage if in browser.
   */
  getToken(): string | null {
    if (typeof window === "undefined") return null;
    try {
      return localStorage.getItem("token");
    } catch {
      return null;
    }
  },

  /**
   * Retrieves refresh token from localStorage if in browser.
   */
  getRefreshToken(): string | null {
    if (typeof window === "undefined") return null;
    try {
      return localStorage.getItem("refreshToken");
    } catch {
      return null;
    }
  },

  /**
   * Persists access token (and optional refresh token) in localStorage and mirrors access token to cookie.
   */
  setToken(token: string, refreshToken?: string) {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem("token", token);
      if (refreshToken) {
        localStorage.setItem("refreshToken", refreshToken);
      }
      writeTokenCookies(token);
    } catch (e) {
      console.error("Failed to store auth token:", e);
    }
  },

  /**
   * Clears access & refresh tokens from localStorage and cookies.
   */
  removeToken() {
    if (typeof window === "undefined") return;
    try {
      localStorage.removeItem("token");
      localStorage.removeItem("refreshToken");
      clearTokenCookies();
    } catch (e) {
      console.error("Failed to remove auth token:", e);
    }
  },

  /**
   * Revokes refresh token server-side (best-effort) and clears local session.
   */
  async logout() {
    const refreshToken = this.getRefreshToken();
    try {
      await api.post("/admin/logout", refreshToken ? { refreshToken } : {});
    } catch {
      // Clear local session regardless of network errors
    } finally {
      this.removeToken();
    }
  },

  /**
   * Syncs existing localStorage token to cookie if missing (e.g. after refresh/tab open).
   */
  syncTokenCookie() {
    if (typeof window === "undefined") return;
    try {
      const token = this.getToken();
      if (token) {
        writeTokenCookies(token);
      } else {
        clearTokenCookies();
      }
    } catch {
      // Storage/cookie restricted
    }
  },

  /**
   * Checks if user is authenticated client-side.
   */
  isAuthenticated(): boolean {
    return Boolean(this.getToken() || this.getRefreshToken());
  },
};

export default authService;
