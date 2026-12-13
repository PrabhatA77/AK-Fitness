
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
      <div className="min-h-svh bg-primary text-heading lg:grid lg:grid-cols-2">

        {/* Desktop branding panel */}

        <aside
          className="
            relative isolate hidden
            overflow-hidden
            bg-[#0D0E10] text-white
            lg:flex lg:flex-col
            lg:justify-between lg:p-12
            xl:p-16
          "
        >
          <div
            aria-hidden="true"
            className="
              absolute inset-0 -z-10
              bg-[radial-gradient(ellipse_at_top_right,rgba(242,22,22,0.22),transparent_60%)]
            "
          />

          <div
            aria-hidden="true"
            className="
              absolute inset-0 -z-10
              opacity-[0.06]
              bg-[linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)]
              bg-size-[40px_40px]
            "
          />

          <div className="font-display text-xl font-bold tracking-widest">
            AK <span className="text-[#FF1E1E]">FITNESS</span>
          </div>

          <motion.div
            variants={
              shouldReduceMotion
                ? reducedMotionVariants
                : fadeUp
            }
            initial={
              shouldReduceMotion ? false : "hidden"
            }
            animate="visible"
          >
            <Dumbbell
              size={80}
              strokeWidth={1.2}
              className="mb-8 text-[#FF1E1E]"
              aria-hidden="true"
            />

            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-[#B8C0CC]">
              Built for performance
            </p>

            <h2 className="text-4xl leading-tight xl:text-6xl">
              Strength.

              <span className="block text-[#FF4242]">
                Discipline.
              </span>

              Performance.
            </h2>

            <p className="mt-6 max-w-md text-sm leading-7 text-[#B8C0CC] xl:text-base">
              Manage your fitness business with
              confidence, precision and control.
            </p>
          </motion.div>

          <div className="flex items-center gap-2 text-xs text-[#B8C0CC]">
            <ShieldCheck
              size={17}
              className="text-[#FF4242]"
              aria-hidden="true"
            />

            Secure AK Fitness Management System
          </div>
        </aside>

        {/* Authentication section */}

        <div className="flex min-h-svh flex-col">

          <header className="flex items-center justify-between px-4 py-4 sm:px-8">

            <Link
              to="/"
              className="
                inline-flex min-h-11
                items-center gap-2
                text-sm font-medium text-muted
                hover:text-heading
              "
            >
              <ArrowLeft size={18} />
              Back to Home
            </Link>

            <ThemeToggle />
          </header>

          <main
            className="
              flex flex-1 items-center
              justify-center
              px-4 py-8 sm:px-8
            "
          >
            <div className="w-full max-w-md">

              <div className="mb-6 flex justify-center">
                <Logo size="lg" />
              </div>

              <div
                className="
                  rounded-sharp
                  sm:border sm:border-border
                  sm:bg-secondary sm:p-8
                "
              >
                {children}
              </div>

              <div
                className="
                  mt-8 flex items-center
                  justify-center gap-2
                  text-xs text-muted
                "
              >
                <ShieldCheck
                  size={16}
                  className="text-accent"
                  aria-hidden="true"
                />

                Secure passwordless authentication
              </div>
            </div>
          </main>

          <footer className="px-4 py-6 text-center text-xs text-muted">
            © {new Date().getFullYear()} AK Fitness.
            All rights reserved.
          </footer>
        </div>
      </div>
    </MotionConfig>
  );
};

export default AuthLayout;
