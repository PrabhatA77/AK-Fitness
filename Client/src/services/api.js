import axios from "axios";
import { translateErrorMessage } from "../utils/errorMessages";

const BASE_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api";

const config = {
  baseURL: BASE_URL,
  withCredentials: true,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
};

// Main API instance
const api = axios.create(config);

// Separate client for refreshing sessions.
// Prevents recursive interceptor calls.
const refreshApi = axios.create(config);

let accessToken = null;
let refreshPromise = null;

let sessionVersion = 0;

let onSessionRefreshed = null;
let onSessionExpired = null;

// Web Locks coordinate cookie-changing requests across tabs of this origin.
const AUTH_LOCK_NAME = "ak-fitness-auth-cookie";
const SESSION_MARKER_KEY = "ak-auth-session-version";
let authQueue = Promise.resolve();

const readSessionMarker = () => {
  try {
    return globalThis.localStorage?.getItem(SESSION_MARKER_KEY);
  } catch {
    return undefined;
  }
};

let sessionMarker = readSessionMarker();

// The marker is only an opaque change notification, never a token or user ID.
// Clear stale local credentials if another tab logged in or out.
const syncSessionMarker = () => {
  const latest = readSessionMarker();
  if (latest === undefined) return false;
  if (latest === sessionMarker) return false;
  sessionMarker = latest;
  invalidateSession();
  onSessionExpired?.();
  return true;
};

if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key === SESSION_MARKER_KEY || event.key === null) {
      syncSessionMarker();
    }
  });
}

// Keep a same-tab queue even when Web Locks are unavailable.
// In supported browsers, the lock remains held until the HTTP response and
// local session updates have finished. Never retry a failed lock callback.
const withAuthLock = (task) => {
  const run = () => {
    const locks = globalThis.navigator?.locks;
    if (typeof locks?.request === "function") {
      return locks.request(AUTH_LOCK_NAME, { mode: "exclusive" }, task);
    }
    return task();
  };

  const result = authQueue.then(run);
  authQueue = result.catch(() => {});
  return result;
};

// Run explicit login/logout inside the same lock as refreshSession().
// A queued action from an old account must not affect a newer session.
export const runAuthSessionChange = (task) => {
  const version = sessionVersion;
  return withAuthLock(async () => {
    syncSessionMarker();
    if (version !== sessionVersion) throw new Error("Session changed");
    return task();
  });
};

// Call only after login succeeds or a logout attempt completes, inside lock.
export const notifySessionChange = () => {
  const marker = globalThis.crypto?.randomUUID?.() ??
    `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  try {
    if (globalThis.localStorage) {
      globalThis.localStorage.setItem(SESSION_MARKER_KEY, marker);
      sessionMarker = marker;
    }
  } catch {
    // Cookie operations are still serialized by Web Locks when available.
  }
};

export const getSessionVersion = () => {
  syncSessionMarker();
  return sessionVersion;
};


// Store access token in memory
export const setAccessToken = (token) => {
  accessToken = token;
};

// Get current access token
export const getAccessToken = () => accessToken;

// Invalidate pending session operations
export const invalidateSession = () => {
  sessionVersion += 1;
  accessToken = null;
};

// Register Zustand callbacks
export const configureAuthHandlers = ({
  onRefresh,
  onExpire,
}) => {
  onSessionRefreshed = onRefresh;
  onSessionExpired = onExpire;
};

// Refresh access token: deduplicate within a tab and serialize across tabs.
export const refreshSession = () => {
  if (refreshPromise) return refreshPromise;

  const version = sessionVersion;

  refreshPromise = withAuthLock(async () => {
    // Re-check after waiting for another tab. The request must be sent only
    // after acquiring the lock, so it uses the latest HTTP-only cookie.
    syncSessionMarker();
    if (version !== sessionVersion) throw new Error("Session changed");

    try {
      const { data } = await refreshApi.post("/auth/refresh");
      syncSessionMarker();
      if (version !== sessionVersion) throw new Error("Session changed");

      setAccessToken(data.accessToken);
      onSessionRefreshed?.(data);
      return data;
    } catch (error) {
      const status = error.response?.status;
      if (version === sessionVersion && (status === 401 || status === 403)) {
        invalidateSession();
        onSessionExpired?.();
      }
      throw error;
    }
  }).finally(() => {
    refreshPromise = null;
  });

  return refreshPromise;
};

// Wait for a pending refresh before login/logout
export const waitForPendingRefresh = async () => {
  if (!refreshPromise) return;

  try {
    await refreshPromise;
  } catch {
    // The next authentication action can continue.
  }
};

// ============================
// REQUEST INTERCEPTOR
// ============================

api.interceptors.request.use(
  (request) => {
    // Do not replay a protected request under a different account.
    const previousVersion = sessionVersion;
    syncSessionMarker();
    if (!request.skipAuth && (
      previousVersion !== sessionVersion ||
      (request._retry && request._sessionVersion !== sessionVersion)
    )) {
      return Promise.reject(new Error("Session changed"));
    }
    request._sessionVersion = sessionVersion;

    if (accessToken && !request.skipAuth) {
      request.headers.Authorization =
        `Bearer ${accessToken}`;

      request._sentToken = accessToken;
    }

    return request;
  },

  (error) => Promise.reject(error)
);

// ============================
// RESPONSE INTERCEPTOR
// ============================

api.interceptors.response.use(
  (response) => {
    syncSessionMarker();
    if (!response.config?.skipAuth &&
        response.config?._sessionVersion !== sessionVersion) {
      return Promise.reject(new Error("Session changed"));
    }
    return response;
  },

  async (error) => {
    syncSessionMarker();
    const originalRequest = error.config;

    if (
      !originalRequest ||
      error.response?.status !== 401 ||
      originalRequest._retry ||
      originalRequest.skipAuthRefresh ||
      originalRequest.skipAuth ||
      originalRequest._sessionVersion !== sessionVersion ||
      !accessToken
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      // Another request may have already refreshed the token
      if (originalRequest._sentToken === accessToken) {
        await refreshSession();
      }

      if (
        originalRequest._sessionVersion !== sessionVersion ||
        !accessToken
      ) {
        return Promise.reject(error);
      }

      originalRequest.headers.Authorization =
        `Bearer ${accessToken}`;

      return api(originalRequest);

    } catch (refreshError) {
      return Promise.reject(refreshError);
    }
  }
);

// Extract readable backend error messages in the current language.
export const getApiError = (
  error,
  fallback = "Something went wrong. Please try again."
) => {
  if (error?.message === "Session changed") {
    return translateErrorMessage("Session changed");
  }
  if (error?.message === "OTP expired. Please request a new code.") {
    return translateErrorMessage(error.message);
  }
  if (error?.code === "ECONNABORTED" || error?.code === "ETIMEDOUT") {
    return translateErrorMessage("Request timed out. Please try again.");
  }

  if (axios.isAxiosError(error) && !error.response) {
    return translateErrorMessage("Unable to connect to the server. Check your connection.");
  }

  const message = error?.response?.data?.message;
  return translateErrorMessage(
    typeof message === "string" && message.trim() ? message : fallback
  );
};

export default api;