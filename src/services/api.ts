import axios, {
  AxiosError,
  AxiosHeaders,
  type InternalAxiosRequestConfig,
} from "axios";

// Empty base URL = same origin. In development Vite proxies /api to the backend (see vite.config.ts),
// so cookies and CSRF work without cross-origin configuration.
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true,
});

console.log(import.meta.env.VITE_API_BASE_URL);

// ---------- CSRF ----------
// The token lives in memory only. It is bound to the signed-in identity on the server, so it must be
// fetched again whenever the identity changes (login, logout, token refresh).

const unsafeMethods = new Set(["POST", "PUT", "PATCH", "DELETE"]);

let csrfToken: string | null = null;
let csrfPromise: Promise<void> | null = null;

export const initializeCsrf = async () => {
  if (csrfToken) return;

  if (!csrfPromise) {
    csrfPromise = api
      .get<{ token: string }>("/api/user/csrf")
      .then(({ data }) => {
        if (!data.token) {
          throw new Error("The server did not return a CSRF token.");
        }
        csrfToken = data.token;
      })
      .finally(() => {
        csrfPromise = null;
      });
  }

  await csrfPromise;
};

export const resetCsrfToken = () => {
  csrfToken = null;
};

api.interceptors.request.use(async (config) => {
  const method = config.method?.toUpperCase();

  if (method && unsafeMethods.has(method)) {
    await initializeCsrf();

    config.headers = AxiosHeaders.from(config.headers);
    config.headers.set("X-CSRF-TOKEN", csrfToken!);
  }

  return config;
});

// ---------- Session refresh ----------
// The access cookie lives only a few minutes; the refresh cookie lasts days. On a 401 we ask the API for
// a new access cookie once and replay the request. Refresh tokens are single-use on the server (reuse
// revokes the whole session), so concurrent 401s must share ONE refresh call.

const NO_REFRESH_PATHS = [
  "/api/user/login",
  "/api/user/register",
  "/api/user/refresh",
  "/api/user/csrf",
  "/api/user/logout",
];

let refreshPromise: Promise<void> | null = null;
let onSessionExpired: (() => void) | null = null;

/** Called when a refresh fails, i.e. the user really is signed out. */
export const setSessionExpiredHandler = (handler: () => void) => {
  onSessionExpired = handler;
};

const refreshSession = () => {
  if (!refreshPromise) {
    resetCsrfToken(); // a token issued for the previous identity would be rejected
    refreshPromise = api
      .post("/api/user/refresh")
      .then(() => {
        resetCsrfToken(); // the identity just changed again
      })
      .catch((error) => {
        onSessionExpired?.();
        throw error;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
};

type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean };

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetriableConfig | undefined;
    const url = original?.url ?? "";

    if (
      error.response?.status !== 401 ||
      !original ||
      original._retried ||
      NO_REFRESH_PATHS.some((path) => url.startsWith(path))
    ) {
      return Promise.reject(error);
    }

    original._retried = true;
    try {
      await refreshSession();
    } catch {
      return Promise.reject(error);
    }
    return api(original);
  }
);
