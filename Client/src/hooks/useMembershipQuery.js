import { useEffect, useState } from "react";

import { getApiError } from "../services/api";
import useAuthStore from "../store/useAuthStore";

const useMembershipQuery = (load, revision = 0) => {
  const userId = useAuthStore((state) => state.user?.id);
  const role = useAuthStore((state) => state.user?.role);

  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!userId) return;

    const controller = new AbortController();

    const fetchData = async () => {
      try {
        const data = await load(controller.signal);

        if (!controller.signal.aborted) {
          setResult({
            load,
            revision,
            userId,
            role,
            data,
            error: null,
          });
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setResult({
            load,
            revision,
            userId,
            role,
            data: null,
            error: getApiError(error),
          });
        }
      }
    };

    fetchData();

    return () => controller.abort();
  }, [load, revision, userId, role]);

  const isCurrent =
    result !== null &&
    result.load === load &&
    result.revision === revision &&
    result.userId === userId &&
    result.role === role;

  return {
    data: isCurrent ? result.data : null,
    error: isCurrent ? result.error : null,
    isLoading: Boolean(userId) && !isCurrent,
  };
};

export default useMembershipQuery;