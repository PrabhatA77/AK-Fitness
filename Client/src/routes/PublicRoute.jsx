
import { Navigate, Outlet } from "react-router-dom";

import useAuthStore from "../store/useAuthStore";
import PageLoader from "../components/common/PageLoader";

const PublicRoute = () => {
  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated
  );

  const isInitializing = useAuthStore(
    (state) => state.isInitializing
  );

  if (isInitializing) {
    return (
      <PageLoader message="Checking your session..." />
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

export default PublicRoute;
