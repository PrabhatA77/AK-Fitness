import { Navigate, Outlet } from "react-router-dom";
import { useTranslation } from "react-i18next";
import useAuthStore from "../store/useAuthStore";
import PageLoader from "../components/common/PageLoader";

const PublicRoute = () => {
  const { t } = useTranslation();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isInitializing = useAuthStore((state) => state.isInitializing);
  if (isInitializing) {
    return <PageLoader message={t("authPages.checkingSession")} />;
  }
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }
  return <Outlet />;
};
export default PublicRoute;
