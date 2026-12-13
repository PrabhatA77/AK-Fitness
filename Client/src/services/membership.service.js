import api from "./api";

const membershipService = {
  // Membership plans
  getPlans: async (signal) => {
    const { data } = await api.get("/membership-plans", {
      signal,
    });

    return data.plans;
  },

  createPlan: async (payload) => {
    const { data } = await api.post(
      "/membership-plans",
      payload
    );

    return data.plan;
  },

  updatePlan: async (id, payload) => {
    const { data } = await api.patch(
      `/membership-plans/${id}`,
      payload
    );

    return data.plan;
  },

  updatePlanStatus: async (id, isActive) => {
    const { data } = await api.patch(
      `/membership-plans/${id}/status`,
      { isActive }
    );

    return data.plan;
  },

  // Membership management
  getMemberships: async (params = {}, signal) => {
    const { data } = await api.get("/memberships", {
      params,
      signal,
    });

    return data;
  },

  getMemberMembership: async (memberId, signal) => {
    const { data } = await api.get(
      `/memberships/${memberId}`,
      { signal }
    );

    return data.membership;
  },

  assignMembership: async (payload) => {
    const { data } = await api.post(
      "/memberships",
      payload
    );

    return data.membership;
  },

  renewMembership: async (
    memberId,
    planId,
    expectedPeriodId
  ) => {
    const { data } = await api.post(
      `/memberships/${memberId}/renew`,
      {
        planId,
        expectedPeriodId,
      }
    );

    return data.membership;
  },

  // Member's personal membership
  getMyMembership: async (signal) => {
    const { data } = await api.get("/memberships/me", {
      signal,
    });

    return data.membership;
  },

  // Dashboard statistics
  getStats: async (signal) => {
    const { data } = await api.get("/memberships/stats", {
      signal,
    });

    return data.stats;
  },
};

export default membershipService;