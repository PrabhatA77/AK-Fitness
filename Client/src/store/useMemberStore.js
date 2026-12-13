
import { create } from "zustand";

import memberService from "../services/member.service";
import { getApiError } from "../services/api";
import useAuthStore from "./useAuthStore";

const initialState = {
  members: [],
  stats: null,

  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  },

  isLoading: false,
  isStatsLoading: false,

  error: null,
  statsError: null,
};

let listRequestId = 0;
let statsRequestId = 0;

const useMemberStore = create((set) => ({
  ...initialState,

  // Get member directory
  fetchMembers: async (params = {}, signal) => {
    const requestId = ++listRequestId;

    set({
      isLoading: true,
      error: null,
      members: [],
    });

    try {
      const data = await memberService.getMembers(
        params,
        signal
      );

      if (
        signal?.aborted ||
        requestId !== listRequestId
      ) {
        return;
      }

      set({
        members: data.members,
        pagination: data.pagination,
      });
    } catch (error) {
      if (
        !signal?.aborted &&
        requestId === listRequestId
      ) {
        set({ error: getApiError(error) });
      }
    } finally {
      if (requestId === listRequestId) {
        set({ isLoading: false });
      }
    }
  },

  // Get member statistics
  fetchStats: async (signal) => {
    const requestId = ++statsRequestId;

    set({
      isStatsLoading: true,
      statsError: null,
    });

    try {
      const stats = await memberService.getStats(signal);

      if (
        !signal?.aborted &&
        requestId === statsRequestId
      ) {
        set({ stats });
      }
    } catch (error) {
      if (
        !signal?.aborted &&
        requestId === statsRequestId
      ) {
        set({
          stats: null,
          statsError: getApiError(error),
        });
      }
    } finally {
      if (requestId === statsRequestId) {
        set({ isStatsLoading: false });
      }
    }
  },

  reset: () => {
    listRequestId++;
    statsRequestId++;

    set(initialState);
  },
}));

// Remove cached member data when the account changes
useAuthStore.subscribe((state, previous) => {
  if (
    state.user?.id !== previous.user?.id ||
    state.user?.role !== previous.user?.role ||
    state.isAuthenticated !== previous.isAuthenticated
  ) {
    useMemberStore.getState().reset();
  }
});

export default useMemberStore;
