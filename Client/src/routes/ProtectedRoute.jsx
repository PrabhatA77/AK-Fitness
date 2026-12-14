import { Navigate, Outlet } from "react-router-dom";
import { useTranslation } from "react-i18next";
import useAuthStore from "../store/useAuthStore";
import PageLoader from "../components/common/PageLoader";

const ProtectedRoute = ({ allowedRoles = [] }) => {
  const { t } = useTranslation();
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isInitializing = useAuthStore((state) => state.isInitializing);
  if (isInitializing) {
    return <PageLoader message={t("authPages.restoringYourSession")} />;
  }
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }
  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }
  return <Outlet />;
};
export default ProtectedRoute;
