
import { useState } from "react";

import { Link, useNavigate } from "react-router-dom";

import {
  motion,
  MotionConfig,
  useReducedMotion,
} from "motion/react";

import {
  Users,
  CreditCard,
  CalendarCheck,
  ChartNoAxesCombined,
  UserRound,
  ShieldCheck,
  LogOut,
  RefreshCw,
  ArrowLeft,
} from "lucide-react";

import Logo from "../../components/common/Logo";
import ThemeToggle from "../../components/common/ThemeToggle";
import Button from "../../components/ui/Button";

import useAuthStore from "../../store/useAuthStore";

import {
  fadeUp,
  staggerContainer,
  reducedMotionVariants,
} from "../../utils/animations";

const dashboardCards = [
  {
    title: "Members",
    icon: Users,
  },
  {
    title: "Memberships",
    icon: CreditCard,
  },
  {
    title: "Attendance",
    icon: CalendarCheck,
  },
  {
    title: "Revenue",
    icon: ChartNoAxesCombined,
  },
];

const DashboardPage = () => {
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();

  const user = useAuthStore((state) => state.user);

  const logout = useAuthStore((state) => state.logout);

  const fetchUser = useAuthStore(
    (state) => state.fetchUser
  );

  const isLoading = useAuthStore(
    (state) => state.isLoading
  );

  const error = useAuthStore(
    (state) => state.error
  );

  const [isChecking, setIsChecking] = useState(false);
  const [sessionStatus, setSessionStatus] = useState("");

  const handleLogout = async () => {
    await logout();

    navigate("/login", { replace: true });
  };

  // Test the protected GET /auth/me endpoint
  const handleCheckSession = async () => {
    setIsChecking(true);
    setSessionStatus("");

    try {
      const currentUser = await fetchUser();

      setSessionStatus(
        currentUser
          ? "Session verified successfully."
          : "Unable to verify the session."
      );

    } finally {
      setIsChecking(false);
    }
  };

  const revealVariants = shouldReduceMotion
    ? reducedMotionVariants
    : fadeUp;

  const containerVariants = shouldReduceMotion
    ? reducedMotionVariants
    : staggerContainer;

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-svh bg-primary text-heading">

        {/* Dashboard header */}

        <header
          className="
            sticky top-0 z-50
            border-b border-border
            bg-primary
          "
        >
          <div
            className="
              mx-auto flex max-w-7xl
              items-center justify-between
              gap-3 px-4 sm:px-6 lg:px-8
            "
          >
            <Link to="/" aria-label="AK Fitness home">
              <Logo size="sm" />
            </Link>

            <div className="flex items-center gap-2">
              <ThemeToggle />

              <Button
                variant="secondary"
                size="sm"
                leftIcon={LogOut}
                onClick={handleLogout}
                isLoading={isLoading}
                loadingText="Signing out..."
              >
                Logout
              </Button>
            </div>
          </div>
        </header>

        {/* Dashboard content */}

        <main
          className="
            mx-auto max-w-7xl
            px-4 py-8
            sm:px-6 sm:py-12 lg:px-8
          "
        >
          <motion.div
            variants={containerVariants}
            initial={
              shouldReduceMotion ? false : "hidden"
            }
            animate="visible"
            className="space-y-8"
          >
            {/* Welcome section */}

            <motion.section variants={revealVariants}>
              <p className="mb-3 font-display text-xs font-bold uppercase tracking-[0.2em] text-[#C80E0E] dark:text-[#FF4242]">
                Management Dashboard
              </p>

              <h1 className="wrap-break-word text-3xl leading-tight sm:text-4xl lg:text-5xl">
                Welcome,

                <span className="block text-[#C80E0E] dark:text-[#FF4242]">
                  {user?.name || "User"}.
                </span>
              </h1>

              <p className="mt-4 text-sm text-muted sm:text-base">
                Your AK Fitness management workspace.
              </p>
            </motion.section>

            {/* Authenticated user */}

            <motion.section
              variants={revealVariants}
              className="
                rounded-sharp border border-border
                bg-secondary p-4 sm:p-6
              "
            >
              <div className="flex flex-wrap items-center gap-4">

                <div
                  className="
                    flex h-14 w-14 shrink-0
                    items-center justify-center
                    rounded-sharp
                    bg-accent/10 text-accent
                  "
                >
                  <UserRound
                    size={28}
                    aria-hidden="true"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <h2 className="wrap-break-word text-lg tracking-wide">
                    {user?.name}
                  </h2>

                  <p className="mt-1 text-sm text-muted">
                    +91 {user?.phone}
                  </p>

                  <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-muted">
                    Role: {user?.role}
                  </p>
                </div>

                <span
                  className="
                    inline-flex items-center gap-1.5
                    rounded-sharp
                    bg-green-100 px-3 py-2
                    text-xs font-semibold
                    text-green-800
                    dark:bg-green-950
                    dark:text-green-400
                  "
                >
                  <ShieldCheck
                    size={15}
                    aria-hidden="true"
                  />

                  Authenticated
                </span>
              </div>
            </motion.section>

            {/* Future dashboard modules */}

            <motion.section
              variants={containerVariants}
              className="
                grid grid-cols-2 gap-3
                sm:gap-4 lg:grid-cols-4
              "
            >
              {dashboardCards.map((card) => {
                const Icon = card.icon;

                return (
                  <motion.article
                    key={card.title}
                    variants={revealVariants}
                    className="
                      min-w-0 rounded-sharp
                      border border-border
                      bg-secondary p-4
                      sm:p-6
                    "
                  >
                    <Icon
                      size={25}
                      className="mb-4 text-accent"
                      aria-hidden="true"
                    />

                    <h3 className="text-xs tracking-wide sm:text-sm">
                      {card.title}
                    </h3>

                    <p className="mt-3 font-display text-3xl font-bold">
                      —
                    </p>

                    <p className="mt-2 text-xs text-muted">
                      Coming soon
                    </p>
                  </motion.article>
                );
              })}
            </motion.section>

            {/* Authentication testing */}

            <motion.section
              variants={revealVariants}
              className="
                rounded-sharp border border-border
                bg-secondary p-5 sm:p-6
              "
            >
              <div className="flex items-center gap-3">
                <ShieldCheck
                  size={25}
                  className="text-green-600 dark:text-green-400"
                  aria-hidden="true"
                />

                <h2 className="text-lg tracking-wide">
                  Authentication Status
                </h2>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-muted">
                You are signed in. Use the button below
                to verify your session with the backend.
              </p>

              <Button
                variant="outline"
                leftIcon={RefreshCw}
                onClick={handleCheckSession}
                isLoading={isChecking}
                disabled={isLoading}
                loadingText="Checking session..."
                className="mt-5"
              >
                Verify Session
              </Button>

              {sessionStatus && (
                <p
                  role="status"
                  className="mt-4 text-sm text-heading"
                >
                  {sessionStatus}
                </p>
              )}

              {error && (
                <p
                  role="alert"
                  className="mt-3 text-sm text-red-700 dark:text-red-400"
                >
                  {error}
                </p>
              )}
            </motion.section>

            <Link
              to="/"
              className="
                inline-flex min-h-11
                items-center gap-2
                text-sm font-medium
                text-muted hover:text-heading
              "
            >
              <ArrowLeft size={17} />
              Back to Website
            </Link>
          </motion.div>
        </main>
      </div>
    </MotionConfig>
  );
};

export default DashboardPage;
