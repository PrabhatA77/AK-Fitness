
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { ArrowLeft, Dumbbell, ShieldCheck } from "lucide-react";
// import { useTranslation } from "react-i18next";
import LanguageToggle from "../components/common/LanguageToggle";

import Logo from "../components/common/Logo";
import ThemeToggle from "../components/common/ThemeToggle";

import {
  fadeUp,
  reducedMotionVariants,
} from "../utils/animations";

const AuthLayout = ({ children }) => {
  const shouldReduceMotion = useReducedMotion();

  // const { t } = useTranslation();

  return (
    <div className="grid h-dvh grid-rows-[minmax(0,1fr)] overflow-hidden bg-primary text-heading lg:grid-cols-2">

      {/* Desktop branding */}
      <aside className="relative hidden min-h-0 flex-col justify-between overflow-y-auto bg-[#0D0E10] p-10 text-white lg:flex">

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(242,22,22,0.22),transparent_60%)]"
        />

        <p className="relative font-display text-xl font-bold tracking-widest">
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
          className="relative py-6"
        >
          <Dumbbell
            size={64}
            className="mb-5 text-[#FF1E1E]"
            aria-hidden="true"
          />

          <h2 className="text-4xl leading-tight xl:text-5xl">
            Strength.
            <span className="block text-[#FF4242]">
              Discipline.
            </span>
            Performance.
          </h2>

          <p className="mt-4 max-w-md text-sm text-[#B8C0CC]">
            Build strength, consistency and confidence.
            Your fitness journey starts here.
          </p>
        </motion.div>

        <p className="relative text-xs text-[#B8C0CC]">
          AK Fitness — Built for Strength.
        </p>
      </aside>

      {/* Authentication panel */}
      <div className="flex min-h-0 min-w-0 flex-col">

        <header className="flex shrink-0 items-center justify-between px-4 py-2 sm:px-6">

          <Link
            to="/"
            className="flex min-h-11 items-center gap-2 text-sm text-muted hover:text-heading"
          >
            <ArrowLeft size={18} />
            Home
          </Link>

          <Logo size="sm" />

          <div className="flex shrink-0 items-center gap-2">
  <LanguageToggle />
  <ThemeToggle />
</div>
        </header>

        {/* Form area */}
        <main className="min-h-0 flex-1 overflow-y-auto px-4 sm:px-6">

          <div className="flex min-h-full flex-col py-3">

            <div className="mx-auto my-auto w-full max-w-md">

              <div className="rounded-sharp sm:border sm:border-border sm:bg-secondary sm:p-5">
                {children}
              </div>

              <p className="mt-3 flex items-center justify-center gap-2 text-xs text-muted">
                <ShieldCheck
                  size={15}
                  className="text-accent"
                  aria-hidden="true"
                />
                Secure passwordless authentication
              </p>

            </div>
          </div>
        </main>

        <footer className="shrink-0 px-4 py-2 text-center text-xs text-muted">
          © {new Date().getFullYear()} AK Fitness
        </footer>

      </div>
    </div>
  );
};

export default AuthLayout;
