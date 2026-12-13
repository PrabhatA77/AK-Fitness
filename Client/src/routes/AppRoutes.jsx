import { useEffect } from "react";

import { Routes, Route, Link, useLocation } from "react-router-dom";

// Layouts

import PublicLayout from "../layouts/PublicLayout";
import DashboardLayout from "../layouts/DashboardLayout";

// Public pages

import HomePage from "../pages/public/HomePage";
import NotFoundPage from "../pages/public/NotFoundPage";

// Authentication pages

import LoginPage from "../pages/auth/LoginPage";
import SignupPage from "../pages/auth/SignupPage";
import VerifyOtpPage from "../pages/auth/VerifyOtpPage";

// Dashboard pages

import DashboardPage from "../pages/dashboard/DashboardPage";
import MemberDashboardPage from "../pages/dashboard/MemberDashboardPage";
import MembersPage from "../pages/dashboard/MembersPage";
import MembershipsPage from "../pages/dashboard/MembershipsPage";
import MyMembershipPage from "../pages/dashboard/MyMembershipPage";
import AttendancePage from "../pages/dashboard/AttendancePage";
import MyAttendancePage from "../pages/dashboard/MyAttendancePage";
import PaymentsPage from "../pages/dashboard/PaymentsPage";
import MyPaymentsPage from "../pages/dashboard/MyPaymentsPage";

// Authentication store

import useAuthStore from "../store/useAuthStore";

// Route guards

import ProtectedRoute from "./ProtectedRoute";
import PublicRoute from "./PublicRoute";

// ==============================
// SCROLL MANAGEMENT
// ==============================

const ScrollToTop = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const element = document.getElementById(hash.slice(1));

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

// ==============================
// ROLE-BASED DASHBOARD
// ==============================

const DashboardRouter = () => {
  const user = useAuthStore((state) => state.user);

  // Member dashboard

  if (user?.role === "member") {
    return <MemberDashboardPage />;
  }

  // Owner and staff dashboard

  if (["owner", "staff"].includes(user?.role)) {
    return <DashboardPage />;
  }

  // Unknown or unauthorized role

  return (
    <div
      className="
        flex min-h-64 flex-col
        items-center justify-center
        px-4 text-center text-heading
      "
    >
      <h1 className="text-3xl text-[#C80E0E] dark:text-[#FF4242]">
        Access Denied
      </h1>

      <p className="mt-3 text-sm text-muted">
        You do not have permission to access this page.
      </p>

      <Link
        to="/"
        className="
          mt-5 inline-flex min-h-11
          items-center justify-center
          rounded-sharp bg-[#C80E0E]
          px-5 py-3 font-display
          text-sm font-bold uppercase text-white
          hover:bg-[#B00C0C]
        "
      >
        Back to Home
      </Link>
    </div>
  );
};

// ==============================
// APPLICATION ROUTES
// ==============================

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
          <Route path="/login" element={<LoginPage />} />

          <Route path="/signup" element={<SignupPage />} />

          <Route path="/verify-otp" element={<VerifyOtpPage />} />
        </Route>

        {/* Authenticated users only */}

        {/* Authenticated users only */}

        <Route element={<ProtectedRoute />}>
  <Route
    path="/dashboard"
    element={<DashboardLayout />}
  >
    <Route index element={<DashboardRouter />} />

    {/* Owner and staff routes */}

    <Route
      element={
        <ProtectedRoute allowedRoles={["owner", "staff"]} />
      }
    >
      <Route
        path="members"
        element={<MembersPage />}
      />

      <Route
        path="memberships"
        element={<MembershipsPage />}
      />

      <Route
        path="attendance"
        element={<AttendancePage />}
      />

      <Route
        path="payments"
        element={<PaymentsPage />}
      />
    </Route>

    {/* Member-only routes */}

    <Route
      element={
        <ProtectedRoute allowedRoles={["member"]} />
      }
    >
      <Route
        path="my-membership"
        element={<MyMembershipPage />}
      />

      <Route
        path="my-attendance"
        element={<MyAttendancePage />}
      />

      <Route
        path="my-payments"
        element={<MyPaymentsPage />}
      />
    </Route>
  </Route>
</Route>

        {/* Page not found */}

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
};

export default AppRoutes;
