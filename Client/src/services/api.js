import axios from "axios";
import { translateErrorMessage } from "../utils/errorMessages";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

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
export const configureAuthHandlers = ({ onRefresh, onExpire }) => {
  onSessionRefreshed = onRefresh;
  onSessionExpired = onExpire;
};

// Refresh access token
export const refreshSession = () => {
  if (refreshPromise) {
    return refreshPromise;
  }

  const version = sessionVersion;

  refreshPromise = refreshApi
    .post("/auth/refresh")
    .then(({ data }) => {
      // Ignore an outdated refresh result
      if (version !== sessionVersion) {
        throw new Error("Session changed");
      }

      setAccessToken(data.accessToken);

      onSessionRefreshed?.(data);

      return data;
    })
    .catch((error) => {
      const status = error.response?.status;

      if (version === sessionVersion && (status === 401 || status === 403)) {
        invalidateSession();
        onSessionExpired?.();
      }

      throw error;
    })
    .finally(() => {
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
    request._sessionVersion = sessionVersion;

    if (accessToken && !request.skipAuth) {
      request.headers.Authorization = `Bearer ${accessToken}`;

      request._sentToken = accessToken;
    }

    return request;
  },

  (error) => Promise.reject(error),
);

// ============================
// RESPONSE INTERCEPTOR
// ============================

api.interceptors.response.use(
  (response) => response,

  async (error) => {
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

      if (originalRequest._sessionVersion !== sessionVersion || !accessToken) {
        return Promise.reject(error);
      }

      originalRequest.headers.Authorization = `Bearer ${accessToken}`;

      return api(originalRequest);
    } catch (refreshError) {
      return Promise.reject(refreshError);
    }
  },
);

// Extract readable backend error messages in the current language.
export const getApiError = (
  error,
  fallback = "Something went wrong. Please try again.",
) => {
  if (error?.code === "ECONNABORTED" || error?.code === "ETIMEDOUT") {
    return translateErrorMessage("Request timed out. Please try again.");
  }

  if (axios.isAxiosError(error) && !error.response) {
    return translateErrorMessage(
      "Unable to connect to the server. Check your connection.",
    );
  }

  const message = error?.response?.data?.message;
  return translateErrorMessage(
    typeof message === "string" && message.trim() ? message : fallback,
  );
};

export default api;
