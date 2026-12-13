
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { ArrowLeft, Dumbbell } from "lucide-react";

import Logo from "../../components/common/Logo";
import ThemeToggle from "../../components/common/ThemeToggle";

import {
  fadeUp,
  reducedMotionVariants,
} from "../../utils/animations";

const NotFoundPage = () => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div
      className="
        relative flex min-h-svh
        flex-col bg-primary
        px-4 text-heading
      "
    >
      <header className="flex items-center justify-between">
        <Link to="/" aria-label="AK Fitness home">
          <Logo size="sm" />
        </Link>

        <ThemeToggle />
      </header>

      <main className="flex flex-1 items-center justify-center py-12">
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
          className="w-full max-w-lg text-center"
        >
          <Dumbbell
            size={60}
            strokeWidth={1.5}
            className="mx-auto mb-6 text-accent"
            aria-hidden="true"
          />

          <p className="font-display text-8xl font-bold leading-none text-[#C80E0E] dark:text-[#FF4242] sm:text-9xl">
            404
          </p>

          <h1 className="mt-5 text-2xl sm:text-4xl">
            Lost Your Way?
          </h1>

          <p className="mx-auto mt-4 max-w-sm text-sm leading-7 text-muted">
            The page you are looking for does not exist
            or may have been moved.
            Get back on track with AK Fitness.
          </p>

          <Link
            to="/"
            className="
              mt-8 inline-flex min-h-12
              items-center justify-center
              gap-2 rounded-sharp
              bg-[#C80E0E] px-6 py-3
              font-display text-sm font-bold
              uppercase text-white
              transition-colors
              hover:bg-[#B00C0C]
            "
          >
            <ArrowLeft size={18} />

            Back to Home
          </Link>
        </motion.div>
      </main>
    </div>
  );
};

export default NotFoundPage;
