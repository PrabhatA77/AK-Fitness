
import { Navigate, Outlet } from "react-router-dom";

import useAuthStore from "../store/useAuthStore";
import PageLoader from "../components/common/PageLoader";

const ProtectedRoute = ({ allowedRoles = [] }) => {
  const user = useAuthStore(
    (state) => state.user
  );

  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated
  );

  const isInitializing = useAuthStore(
    (state) => state.isInitializing
  );

  // Wait until authentication is restored
  if (isInitializing) {
    return (
      <PageLoader message="Restoring your session..." />
    );
  }

  // Redirect unauthenticated users
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  // Check role permissions
  if (
    allowedRoles.length > 0 &&
    !allowedRoles.includes(user.role)
  ) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
