
import { Link } from "react-router-dom";

import {
  motion,
  MotionConfig,
  useReducedMotion,
} from "motion/react";

import {
  ArrowLeft,
  Dumbbell,
  ShieldCheck,
} from "lucide-react";

import Logo from "../components/common/Logo";
import ThemeToggle from "../components/common/ThemeToggle";

import {
  fadeUp,
  reducedMotionVariants,
} from "../utils/animations";

const AuthLayout = ({ children }) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="
          grid h-dvh overflow-hidden
          bg-primary text-heading
          lg:grid-cols-2
        "
      >
        {/* Desktop Branding Panel */}

        <aside
          className="
            relative isolate hidden
            min-h-0 overflow-hidden
            bg-[#0D0E10] text-white
            lg:flex lg:flex-col
            lg:justify-between lg:p-10
          "
        >
          <div
            aria-hidden="true"
            className="
              absolute inset-0 -z-10
              bg-[radial-gradient(ellipse_at_top_right,rgba(242,22,22,0.22),transparent_60%)]
            "
          />

          <p className="font-display text-xl font-bold tracking-widest">
            AK <span className="text-[#FF1E1E]">FITNESS</span>
          </p>

          <motion.div
            variants={
              shouldReduceMotion
                ? reducedMotionVariants
                : fadeUp
            }
            initial={shouldReduceMotion ? false : "hidden"}
            animate="visible"
          >
            <Dumbbell
              size={64}
              strokeWidth={1.2}
              className="mb-5 text-[#FF1E1E]"
              aria-hidden="true"
            />

            <p className="mb-3 text-xs uppercase tracking-widest text-[#B8C0CC]">
              Built for performance
            </p>

            <h2 className="text-4xl leading-tight xl:text-5xl">
              Strength.

              <span className="block text-[#FF4242]">
                Discipline.
              </span>

              Performance.
            </h2>

            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#B8C0CC]">
              Your fitness journey starts here.
              Build strength, consistency and confidence.
            </p>
          </motion.div>

          <p className="flex items-center gap-2 text-xs text-[#B8C0CC]">
            <ShieldCheck
              size={16}
              className="text-[#FF4242]"
              aria-hidden="true"
            />

            Secure AK Fitness Platform
          </p>
        </aside>

        {/* Authentication Panel */}

        <div className="flex min-h-0 min-w-0 flex-col">

          {/* Fixed-height header */}

          <header className="flex shrink-0 items-center justify-between px-4 py-2 sm:px-6">
            <Link
              to="/"
              className="
                inline-flex min-h-11
                items-center gap-2
                text-sm font-medium
                text-muted hover:text-heading
              "
            >
              <ArrowLeft size={18} />
              Back to Home
            </Link>

            <ThemeToggle />
          </header>

          {/* Scroll only when content cannot fit */}

          <main
            className="
              min-h-0 flex-1
              overflow-y-auto
              overscroll-contain
              px-4 sm:px-6
            "
          >
            <div
              className="
                flex min-h-full
                flex-col items-center
                justify-center py-3
              "
            >
              <div className="w-full max-w-md">

                <div className="mb-2 flex justify-center">
                  <Logo size="sm" />
                </div>

                <div
                  className="
                    rounded-sharp
                    sm:border sm:border-border
                    sm:bg-secondary sm:p-5
                  "
                >
                  {children}
                </div>

                <div className="mt-4 flex items-center justify-center gap-2 text-[11px] text-muted">
                  <ShieldCheck
                    size={15}
                    className="text-accent"
                    aria-hidden="true"
                  />

                  Secure passwordless authentication
                </div>

              </div>
            </div>
          </main>

          {/* Compact footer */}

          <footer className="shrink-0 px-4 py-3 text-center text-[11px] text-muted">
            © {new Date().getFullYear()} AK Fitness.
            All rights reserved.
          </footer>
        </div>
      </div>
    </MotionConfig>
  );
};

export default AuthLayout;
