
import { useEffect } from "react";

import {
  Routes,
  Route,
  useLocation,
} from "react-router-dom";

import PublicLayout from "../layouts/PublicLayout";

import HomePage from "../pages/public/HomePage";
import NotFoundPage from "../pages/public/NotFoundPage";

import LoginPage from "../pages/auth/LoginPage";
import SignupPage from "../pages/auth/SignupPage";
import VerifyOtpPage from "../pages/auth/VerifyOtpPage";

import DashboardPage from "../pages/dashboard/DashboardPage";

import MemberDashboardPage from "../pages/dashboard/MemberDashboardPage";
import useAuthStore from "../store/useAuthStore";

import ProtectedRoute from "./ProtectedRoute";
import PublicRoute from "./PublicRoute";

// Reset scroll position when navigating between pages
const ScrollToTop = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const element = document.getElementById(
        hash.slice(1)
      );

      if (element) {
        element.scrollIntoView();
        return;
      }
    }

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, [pathname, hash]);

  return null;
};

const DashboardRouter = () => {
  const user = useAuthStore((state) => state.user);

  if (user?.role === "member") {
    return <MemberDashboardPage />;
  }

  return <DashboardPage />;
};

const AppRoutes = () => {
  return (
    <>
      <ScrollToTop />

      <Routes>
        {/* Public website */}

        <Route
          path="/"
          element={
            <PublicLayout>
              <HomePage />
            </PublicLayout>
          }
        />

        {/* Unauthenticated users only */}

        <Route element={<PublicRoute />}>

          <Route
            path="/login"
            element={<LoginPage />}
          />

          <Route
            path="/signup"
            element={<SignupPage />}
          />

          <Route
            path="/verify-otp"
            element={<VerifyOtpPage />}
          />

        </Route>

        {/* Authenticated users only */}

        <Route element={<ProtectedRoute />}>

          <Route
  path="/dashboard"
  element={<DashboardRouter />}
/>

        </Route>

        {/* Page not found */}

        <Route
          path="*"
          element={<NotFoundPage />}
        />
      </Routes>
    </>
  );
};

export default AppRoutes;
