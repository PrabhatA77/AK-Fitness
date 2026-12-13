
import api, { refreshSession } from "./api";

const publicRequest = {
  skipAuth: true,
  skipAuthRefresh: true,
};

export const authService = {
  // ==========================
  // SIGNUP
  // ==========================

  requestSignupOtp: async ({ name, phone }) => {
    const { data } = await api.post(
      "/auth/signup/request-otp",
      { name, phone },
      publicRequest
    );

    return data;
  },

  verifySignup: async ({ phone, code }) => {
    const { data } = await api.post(
      "/auth/signup/verify",
      { phone, code },
      publicRequest
    );

    return data;
  },

  // ==========================
  // LOGIN
  // ==========================

  requestLoginOtp: async ({ phone }) => {
    const { data } = await api.post(
      "/auth/login/request-otp",
      { phone },
      publicRequest
    );

    return data;
  },

  verifyLogin: async ({ phone, code }) => {
    const { data } = await api.post(
      "/auth/login/verify",
      { phone, code },
      publicRequest
    );

    return data;
  },

  // ==========================
  // SESSION
  // ==========================

  refresh: () => refreshSession(),

  getMe: async () => {
    const { data } = await api.get("/auth/me");

    return data;
  },

  logout: async () => {
    const { data } = await api.post(
      "/auth/logout",
      {},
      publicRequest
    );

    return data;
  },
};

export default authService;
