import api from "./api";

const paymentService = {
  recordPayment: async (payload) => {
    const { data } = await api.post("/payments", payload);
    return data;
  },

  getPayments: async (params = {}, signal) => {
    const { data } = await api.get("/payments", {
      params,
      signal,
    });

    return data;
  },

  getDues: async (params = {}, signal) => {
    const { data } = await api.get("/payments/dues", {
      params,
      signal,
    });

    return data;
  },

  getStats: async (signal) => {
    const { data } = await api.get("/payments/stats", {
      signal,
    });

    return data.stats;
  },

  getPaymentById: async (id, signal) => {
    const { data } = await api.get(`/payments/${id}`, {
      signal,
    });

    return data.payment;
  },

  getMyPayments: async (params = {}, signal) => {
    const { data } = await api.get("/payments/me", {
      params,
      signal,
    });

    return data;
  },

  getMyDues: async (params = {}, signal) => {
    const { data } = await api.get("/payments/me/dues", {
      params,
      signal,
    });

    return data;
  },
};

export default paymentService;