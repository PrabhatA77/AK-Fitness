import api from "./api";

const attendanceService = {
  // Record member check-in
  checkIn: async (memberId) => {
    const { data } = await api.post(
      "/attendance/check-in",
      { memberId }
    );

    return data.attendance;
  },

  // Record member check-out
  checkOut: async (id) => {
    const { data } = await api.patch(
      `/attendance/${id}/check-out`
    );

    return data.attendance;
  },

  // Management attendance directory
  getAttendance: async (params = {}, signal) => {
    const { data } = await api.get("/attendance", {
      params,
      signal,
    });

    return data;
  },

  // Management statistics
  getStats: async (signal) => {
    const { data } = await api.get(
      "/attendance/stats",
      { signal }
    );

    return data.stats;
  },

  // Personal attendance history
  getMyAttendance: async (params = {}, signal) => {
    const { data } = await api.get("/attendance/me", {
      params,
      signal,
    });

    return data;
  },

  // Personal attendance statistics
  getMyStats: async (signal) => {
    const { data } = await api.get(
      "/attendance/me/stats",
      { signal }
    );

    return data.stats;
  },
};

export default attendanceService;