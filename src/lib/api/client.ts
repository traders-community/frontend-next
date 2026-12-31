const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api"
).replace(/\/+$/, "");

export interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>;
  revalidate?: number | false;
  tags?: string[];
}

export interface ApiClientResponse<T = unknown> {
  data: T;
  status: number;
  success: boolean;
  message?: string;
}

// Backward-compatibility alias
export type ApiResponse<T = unknown> = ApiClientResponse<T>;

/**
 * Builds a clean query string from an object of parameters.
 */
function buildQueryString(params?: Record<string, string | number | boolean | undefined>): string {
  if (!params) return "";
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      searchParams.append(key, String(value));
    }
  });
  const qs = searchParams.toString().replace(/\+/g, "%20");
  return qs ? `?${qs}` : "";
}

function getBaseUrl(): string {
  return API_BASE_URL;
}

/**
 * Normalizes the endpoint against the base URL:
 * Handles cases where NEXT_PUBLIC_API_URL has "/api" and callers pass either "/api/blog" or "/blog".
 * Prevents accidental double prefixes like "/api/api/...".
 */
function resolveUrl(endpoint: string, queryString: string): string {
  const baseUrl = getBaseUrl();
  let cleanEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;

  // If base already ends with "/api" and endpoint also starts with "/api/", remove duplicate
  if (baseUrl.endsWith("/api") && cleanEndpoint.startsWith("/api/")) {
    cleanEndpoint = cleanEndpoint.replace(/^\/api/, "");
  }

  // If base does not end with "/api" and endpoint does not start with "/api/", add "/api"
  if (!baseUrl.endsWith("/api") && !cleanEndpoint.startsWith("/api/")) {
    cleanEndpoint = `/api${cleanEndpoint}`;
  }

  return `${baseUrl}${cleanEndpoint}${queryString}`;
}

const AUTH_SKIP_REFRESH_PATHS = ["/admin/login", "/admin/refresh", "/admin/logout"];
let refreshPromise: Promise<string | null> | null = null;

function syncCookiesOnClient(token: string | null) {
  if (typeof document === "undefined") return;
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  const attrs = `path=/; SameSite=Lax${secure}`;
  for (const name of ["admin_token", "token"]) {
    if (token) {
      document.cookie = `${name}=${encodeURIComponent(token)}; ${attrs}; max-age=604800`;
    } else {
      document.cookie = `${name}=; ${attrs}; max-age=0`;
    }
  }
}

async function tryRefreshAccessToken(): Promise<string | null> {
  if (typeof window === "undefined") return null;
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    try {
      const refreshToken = localStorage.getItem("refreshToken");
      if (!refreshToken) return null;

      const refreshUrl = resolveUrl("/admin/refresh", "");
      const res = await fetch(refreshUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
        cache: "no-store",
      });

      if (!res.ok) return null;
      const payload = await res.json().catch(() => ({}));
      if (!payload?.success || !payload?.token) return null;

      localStorage.setItem("token", payload.token);
      if (payload.refreshToken) {
        localStorage.setItem("refreshToken", payload.refreshToken);
      }
      syncCookiesOnClient(payload.token);
      return payload.token as string;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

/**
 * Centralized Fetch Wrapper with Request & Response Interceptors.
 * Compatible with Next.js SSR / ISR and Client Components.
 */
async function apiRequest<T = unknown>(
  endpoint: string,
  options: RequestOptions = {},
  hasRetried = false
): Promise<ApiClientResponse<T>> {
  const { params, revalidate, tags, headers, ...rest } = options;
  const queryString = buildQueryString(params);
  const url = resolveUrl(endpoint, queryString);

  // --- REQUEST INTERCEPTOR ---
  const isFormData = typeof FormData !== "undefined" && rest.body instanceof FormData;

  const defaultHeaders: Record<string, string> = {};
  if (!isFormData && rest.body) {
    defaultHeaders["Content-Type"] = "application/json";
  }

  // Attach auth token if present in browser storage (with standard Bearer prefix)
  if (typeof window !== "undefined") {
    try {
      const token = localStorage.getItem("token");
      if (token) {
        defaultHeaders["Authorization"] = token.startsWith("Bearer ")
          ? token
          : `Bearer ${token}`;
      }
    } catch {
      // Storage access may be restricted in some iframe / sandboxed environments
    }
  }

  // Clean custom headers if sending FormData so browser automatically assigns boundary
  const customHeaders = { ...((headers as Record<string, string>) || {}) };
  if (isFormData) {
    delete customHeaders["Content-Type"];
    delete customHeaders["content-type"];
  }

  const fetchConfig: RequestInit & { next?: { revalidate?: number | false; tags?: string[] } } = {
    ...rest,
    headers: {
      ...defaultHeaders,
      ...customHeaders,
    },
  };

  // Next.js ISR & caching config (only applicable on server)
  if (typeof window === "undefined") {
    if (revalidate === 0 || revalidate === false) {
      fetchConfig.cache = "no-store";
      fetchConfig.next = { revalidate: 0 };
    } else if (revalidate !== undefined || tags !== undefined) {
      fetchConfig.next = {
        ...(revalidate !== undefined ? { revalidate } : {}),
        ...(tags !== undefined ? { tags } : {}),
      };
    }
  } else {
    // In browser: standard fetch with cache: "no-store"
    fetchConfig.cache = "no-store";
  }

  // --- EXECUTE REQUEST & RESPONSE INTERCEPTOR ---
  try {
    const res = await fetch(url, fetchConfig);
    const data = await res.json().catch(() => ({}));

    // 401 Session Expiry Interceptor with automatic refresh token rotation
    const skipRefresh = AUTH_SKIP_REFRESH_PATHS.some((p) => endpoint.includes(p));
    if (res.status === 401 && typeof window !== "undefined" && !skipRefresh) {
      if (!hasRetried) {
        const newAccessToken = await tryRefreshAccessToken();
        if (newAccessToken) {
          return apiRequest<T>(
            endpoint,
            {
              ...options,
              headers: {
                ...((options.headers as Record<string, string>) || {}),
                Authorization: `Bearer ${newAccessToken}`,
              },
            },
            true
          );
        }
      }

      try {
        localStorage.removeItem("token");
        localStorage.removeItem("refreshToken");
        syncCookiesOnClient(null);
        if (!window.location.pathname.includes("/login")) {
          import("react-toastify").then(({ toast }) => {
            toast.error("Session expired. Please log in again.", {
              toastId: "session-expired",
            });
          });
          setTimeout(() => {
            window.location.href = "/admin/login";
          }, 600);
        }
      } catch {
        // Storage access may be restricted
      }
    }

    // Standardized response envelope
    return {
      data: data as T,
      status: res.status,
      success: res.ok && data?.success !== false,
      message: data?.message,
    };
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : "Network error";
    console.error(`API Request Failed [${options.method || "GET"} ${url}]:`, error);
    return {
      data: { success: false, message: errMessage } as unknown as T,
      status: 500,
      success: false,
      message: errMessage,
    };
  }
}

/**
 * Standardized HTTP Client with typed helper methods.
 */
export const api = {
  get: <T = unknown>(endpoint: string, options?: RequestOptions) =>
    apiRequest<T>(endpoint, { method: "GET", ...options }),

  post: <T = unknown>(endpoint: string, body?: unknown, options?: RequestOptions) => {
    const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
    return apiRequest<T>(endpoint, {
      method: "POST",
      body: isFormData ? (body as FormData) : body !== undefined ? JSON.stringify(body) : undefined,
      ...options,
    });
  },

  put: <T = unknown>(endpoint: string, body?: unknown, options?: RequestOptions) => {
    const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
    return apiRequest<T>(endpoint, {
      method: "PUT",
      body: isFormData ? (body as FormData) : body !== undefined ? JSON.stringify(body) : undefined,
      ...options,
    });
  },

  patch: <T = unknown>(endpoint: string, body?: unknown, options?: RequestOptions) => {
    const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
    return apiRequest<T>(endpoint, {
      method: "PATCH",
      body: isFormData ? (body as FormData) : body !== undefined ? JSON.stringify(body) : undefined,
      ...options,
    });
  },

  delete: <T = unknown>(endpoint: string, options?: RequestOptions) =>
    apiRequest<T>(endpoint, { method: "DELETE", ...options }),

  baseURL: API_BASE_URL,
};

export default api;
