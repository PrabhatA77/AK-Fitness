
import api from "./api";

const memberService = {
  // Get members with search, filters and pagination
  getMembers: async (params = {}, signal) => {
    const { data } = await api.get("/members", {
      params,
      signal,
    });

    return data;
  },

  // Get a single member
  getMemberById: async (id) => {
    const { data } = await api.get(`/members/${id}`);

    return data.member;
  },

  // Add a member
  createMember: async (payload) => {
    const { data } = await api.post("/members", payload);

    return data.member;
  },

  // Update a member
  updateMember: async (id, payload) => {
    const { data } = await api.patch(
      `/members/${id}`,
      payload
    );

    return data.member;
  },

  // Activate or deactivate a member
  updateMemberStatus: async (id, isActive) => {
    const { data } = await api.patch(
      `/members/${id}/status`,
      { isActive }
    );

    return data.member;
  },

  // Dashboard statistics
  getStats: async (signal) => {
    const { data } = await api.get("/members/stats", {
      signal,
    });

    return data.stats;
  },

  // Get personal member profile
  getMyProfile: async () => {
    const { data } = await api.get("/members/me");

    return data.member;
  },

  // Update personal member profile
  updateMyProfile: async (payload) => {
    const { data } = await api.patch(
      "/members/me",
      payload
    );

    return data.member;
  },
};

export default memberService;
