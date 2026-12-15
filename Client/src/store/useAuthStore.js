import { create } from "zustand";
import authService from "../services/auth.service";
import { translateErrorMessage } from "../utils/errorMessages";

import {
  setAccessToken,
  invalidateSession,
  configureAuthHandlers,
  runAuthSessionChange,
  notifySessionChange,
  getSessionVersion,
  getApiError,
} from "../services/api";

const OTP_COOLDOWN_SECONDS = 60;
const OTP_EXPIRY_SECONDS = 300;

let initializePromise = null;

const useAuthStore = create((set, get) => ({
  // ==========================
  // STATE
  // ==========================

  user: null,
  accessToken: null,

  isAuthenticated: false,
  isInitializing: true,
  isLoading: false,

  error: null,
  sessionError: null,
  otpSession: null,

  // ==========================
  // SESSION MANAGEMENT
  // ==========================

  setSession: (data) => {
    setAccessToken(data.accessToken);

    set({
      user: data.user,
      accessToken: data.accessToken,
      isAuthenticated: true,
      sessionError: null,
      error: null,
      otpSession: null,
    });
  },

  clearSession: () => {
    invalidateSession();

    set({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      otpSession: null,
      error: null,
      sessionError: null,
    });
  },

  clearError: () => {
    set({ error: null });
  },

  clearOtpSession: () => {
    set({
      otpSession: null,
      error: null,
    });
  },

  // ==========================
  // INITIALIZE AUTHENTICATION
  // ==========================

  initializeAuth: () => {
    if (initializePromise) {
      return initializePromise;
    }

    set({
      isInitializing: true,
      sessionError: null,
    });

    initializePromise = (async () => {
      try {
        await authService.refresh();

        return true;
      } catch (error) {
        const status = error.response?.status;

        get().clearSession();

        // Missing or expired session is normal
        // when visiting the website while logged out.
        if (status !== 401 && status !== 403) {
          set({
            sessionError: getApiError(error, "Unable to restore your session."),
          });
        }

        return false;
      } finally {
        set({ isInitializing: false });
      }
    })().finally(() => {
      initializePromise = null;
    });

    return initializePromise;
  },

  // ==========================
  // REQUEST OTP
  // ==========================

  requestOtp: async ({ phone, name, purpose = "login" }) => {
    if (get().isLoading || get().isInitializing) {
      return false;
    }

    if (!["login", "signup"].includes(purpose)) {
      set({ error: translateErrorMessage("Invalid authentication request.") });

      return false;
    }

    const cleanPhone = String(phone ?? "").replace(/\D/g, "");

    const cleanName = String(name ?? "").trim();

    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      set({
        error: translateErrorMessage("Enter a valid 10-digit mobile number."),
      });

      return false;
    }

    if (
      purpose === "signup" &&
      (cleanName.length < 2 || cleanName.length > 60)
    ) {
      set({
        error: translateErrorMessage("Name must be 2 to 60 characters."),
      });

      return false;
    }

    set({
      isLoading: true,
      error: null,
    });

    const version = getSessionVersion();

    try {
      let data;

      if (purpose === "signup") {
        data = await authService.requestSignupOtp({
          name: cleanName,
          phone: cleanPhone,
        });
      } else {
        data = await authService.requestLoginOtp({
          phone: cleanPhone,
        });
      }

      if (version !== getSessionVersion()) return false;

      const now = Date.now();

      set({
        otpSession: {
          phone: cleanPhone,
          name: cleanName,
          purpose,

          expiresAt: now + (data.expiresInSeconds ?? OTP_EXPIRY_SECONDS) * 1000,

          resendAt: now + OTP_COOLDOWN_SECONDS * 1000,
        },
      });

      return true;
    } catch (error) {
      if (version === getSessionVersion()) set({ error: getApiError(error) });

      return false;
    } finally {
      set({ isLoading: false });
    }
  },

  // ==========================
  // VERIFY OTP
  // ==========================

  verifyOtp: async (code) => {
    if (get().isLoading || get().isInitializing) {
      return false;
    }

    const { otpSession } = get();

    if (!otpSession) {
      set({
        error: translateErrorMessage("Please request an OTP first."),
      });

      return false;
    }

    const cleanCode = String(code ?? "").trim();

    if (!/^\d{6}$/.test(cleanCode)) {
      set({
        error: translateErrorMessage("Enter a valid 6-digit OTP."),
      });

      return false;
    }

    if (Date.now() >= otpSession.expiresAt) {
      set({
        error: translateErrorMessage("OTP expired. Please request a new code."),
      });

      return false;
    }

    set({
      isLoading: true,
      error: null,
    });

    try {
      return await runAuthSessionChange(async () => {
        if (get().otpSession !== otpSession) throw new Error("Session changed");
        if (Date.now() >= otpSession.expiresAt) {
          throw new Error("OTP expired. Please request a new code.");
        }

        const payload = { phone: otpSession.phone, code: cleanCode };
        const data =
          otpSession.purpose === "signup"
            ? await authService.verifySignup(payload)
            : await authService.verifyLogin(payload);

        invalidateSession();
        get().setSession(data);
        notifySessionChange();
        return true;
      });
    } catch (error) {
      set({ error: getApiError(error) });

      return false;
    } finally {
      set({ isLoading: false });
    }
  },

  // ==========================
  // RESEND OTP
  // ==========================

  resendOtp: async () => {
    const { otpSession, isLoading } = get();

    if (isLoading) return false;

    if (!otpSession) {
      set({
        error: translateErrorMessage("Please request an OTP first."),
      });

      return false;
    }

    const remaining = Math.ceil((otpSession.resendAt - Date.now()) / 1000);

    if (remaining > 0) {
      set({
        error: translateErrorMessage(
          `Please wait ${remaining} seconds before resending.`,
        ),
      });

      return false;
    }

    return get().requestOtp({
      phone: otpSession.phone,
      name: otpSession.name,
      purpose: otpSession.purpose,
    });
  },

  // ==========================
  // GET CURRENT USER
  // ==========================

  fetchUser: async () => {
    if (!get().isAuthenticated) {
      return null;
    }

    const version = getSessionVersion();
    if (!get().isAuthenticated) return null;

    try {
      const data = await authService.getMe();

      if (version !== getSessionVersion() || !get().isAuthenticated) {
        return null;
      }

      set({ user: data.user });

      return data.user;
    } catch (error) {
      if (version !== getSessionVersion()) return null;
      if (error.response?.status === 403) {
        get().clearSession();
      }

      set({ error: getApiError(error) });

      return null;
    }
  },

  // ==========================
  // LOGOUT
  // ==========================

  logout: async () => {
    if (get().isLoading || get().isInitializing) {
      return false;
    }

    set({
      isLoading: true,
      error: null,
    });

    try {
      return await runAuthSessionChange(async () => {
        invalidateSession();
        try {
          await authService.logout();
          return true;
        } finally {
          // Even if the network fails, remove local credentials and tell
          // other tabs. Server revocation is not claimed until confirmed.
          get().clearSession();
          notifySessionChange();
        }
      });
    } catch (error) {
      // The queued logout was superseded by another tab's session change.
      if (error?.message === "Session changed") {
        set({ error: getApiError(error) });
        return false;
      }
      set({
        error: getApiError(error, "Could not complete logout."),
        sessionError: translateErrorMessage(
          "Server logout could not be confirmed. Your session may still be active.",
        ),
      });

      return false;
    } finally {
      set({ isLoading: false });
    }
  },
}));

// Connect Axios session events to Zustand
configureAuthHandlers({
  onRefresh: (data) => {
    useAuthStore.getState().setSession(data);
  },

  onExpire: () => {
    useAuthStore.getState().clearSession();
  },
});

export default useAuthStore;
