
import { motion, useReducedMotion } from "motion/react";
import { useNavigate } from "react-router-dom";
import useAuthStore from "../../store/useAuthStore";

import {
  ArrowRight,
  ArrowUpRight,
  Dumbbell,
  HeartPulse,
  Activity,
  Users,
  Target,
  ShieldCheck,
  Zap,
  CheckCircle2,
} from "lucide-react";

import Button from "../../components/ui/Button";

import {
  fadeUp,
  scaleIn,
  staggerContainer,
  reducedMotionVariants,
  viewportOptions,
} from "../../utils/animations";

const programs = [
  {
    title: "Strength Training",
    description:
      "Build muscle, improve strength, and develop physical endurance.",
    icon: Dumbbell,
    number: "01",
  },
  {
    title: "Cardio Fitness",
    description:
      "Improve stamina, heart health, and overall fitness.",
    icon: HeartPulse,
    number: "02",
  },
  {
    title: "Functional Training",
    description:
      "Move better with exercises designed around everyday performance.",
    icon: Activity,
    number: "03",
  },
  {
    title: "Personal Training",
    description:
      "Work toward your individual goals with focused training.",
    icon: Users,
    number: "04",
  },
];

const features = [
  {
    title: "Goal-Oriented Training",
    description:
      "Build a routine focused on your personal fitness goals.",
    icon: Target,
  },
  {
    title: "Train With Confidence",
    description:
      "Make consistency and proper technique part of your journey.",
    icon: ShieldCheck,
  },
  {
    title: "Continuous Progress",
    description:
      "Challenge yourself and develop healthier habits over time.",
    icon: Zap,
  },
];

const HomePage = () => {
  const navigate = useNavigate();

  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated
  );

  const isInitializing = useAuthStore(
    (state) => state.isInitializing
  );

  const shouldReduceMotion = useReducedMotion();

  const handleJoin = () => {
    navigate(
      isAuthenticated ? "/dashboard" : "/signup"
    );
  };

  const revealVariants = shouldReduceMotion
    ? reducedMotionVariants
    : fadeUp;

  const containerVariants = shouldReduceMotion
    ? reducedMotionVariants
    : staggerContainer;

  const navigateTo = (section) => {
    window.location.hash = section;
  };

  return (
    <>
      {/* =========================
          HERO SECTION
      ========================== */}

      <section
        id="home"
        className="
          relative isolate overflow-hidden
          scroll-mt-24 border-b border-border
          bg-primary
        "
      >
        {/* Decorative background */}
        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute inset-0
            -z-10
            bg-[radial-gradient(ellipse_at_top_right,rgba(242,22,22,0.12),transparent_55%)]
          "
        />

        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute inset-0
            -z-10 opacity-[0.04]
            bg-[linear-gradient(to_right,currentColor_1px,transparent_1px),linear-gradient(to_bottom,currentColor_1px,transparent_1px)]
            bg-size-[40px_40px]
          "
        />

        <div
          className="
            mx-auto grid max-w-7xl
            items-center gap-10
            px-4 py-14
            sm:px-6 sm:py-20
            lg:min-h-[75svh]
            lg:grid-cols-2 lg:gap-16
            lg:px-8 lg:py-24
          "
        >
          <motion.div
            variants={containerVariants}
            initial={shouldReduceMotion ? false : "hidden"}
            animate="visible"
          >
            <motion.div
              variants={revealVariants}
              className="
                mb-5 inline-flex items-center gap-2
                rounded-sharp border border-border
                bg-secondary px-3 py-2
              "
            >
              <span
                aria-hidden="true"
                className="h-2 w-2 bg-accent"
              />

              <span className="text-[10px] font-semibold uppercase tracking-widest text-heading sm:text-xs">
                The Stronger You Starts Here
              </span>
            </motion.div>

            <motion.h1
              variants={revealVariants}
              className="
                text-[clamp(2.5rem,7vw,5rem)]
                font-bold leading-[1.05]
                tracking-tight
              "
            >
              Build Strength.

              <span className="mt-1 block text-[#C80E0E] dark:text-[#FF4242]">
                Break Limits.
              </span>
            </motion.h1>

            <motion.p
              variants={revealVariants}
              className="
                mt-6 max-w-lg
                text-sm leading-7 text-muted
                sm:text-base sm:leading-8
              "
            >
              Train with purpose. Push your limits.
              Transform your life with AK Fitness.
              Every workout brings you one step closer
              to a stronger version of yourself.
            </motion.p>

            <motion.div
              variants={revealVariants}
              className="
                mt-8 flex flex-col gap-3
                sm:flex-row
              "
            >
              <Button
  size="lg"
  rightIcon={ArrowRight}
  onClick={handleJoin}
  disabled={isInitializing}
>
  {isAuthenticated
    ? "Open Dashboard"
    : "Start Your Journey"}
</Button>

              <Button
                variant="outline"
                size="lg"
                onClick={() => navigateTo("programs")}
              >
                Explore Programs
              </Button>
            </motion.div>
          </motion.div>

          {/* Hero graphic */}
          <motion.div
            variants={
              shouldReduceMotion
                ? reducedMotionVariants
                : scaleIn
            }
            initial={shouldReduceMotion ? false : "hidden"}
            animate="visible"
            className="
              relative flex min-h-70
              items-center justify-center
              overflow-hidden
              rounded-sharp border border-border
              bg-secondary
              sm:min-h-90
              lg:min-h-115
            "
          >
            <div
              aria-hidden="true"
              className="
                absolute -right-20 -top-20
                h-64 w-64 rounded-full
                bg-accent/15 blur-3xl
              "
            />

            <div
              aria-hidden="true"
              className="
                absolute left-0 top-0
                h-full w-full
                opacity-[0.06]
                bg-[repeating-linear-gradient(135deg,currentColor_0px,currentColor_1px,transparent_1px,transparent_24px)]
              "
            />

            <span className="absolute left-5 top-5 font-display text-xs font-bold uppercase tracking-widest text-muted">
              AK / Performance
            </span>

            <motion.div
              whileHover={
                shouldReduceMotion
                  ? undefined
                  : { rotate: -5, scale: 1.04 }
              }
              transition={{ duration: 0.3 }}
              className="relative z-10"
            >
              <Dumbbell
                strokeWidth={1.1}
                aria-hidden="true"
                className="
                  h-32 w-32 text-accent
                  sm:h-44 sm:w-44
                  lg:h-56 lg:w-56
                "
              />
            </motion.div>

            <div className="absolute bottom-5 left-5 right-5">
              <div className="h-0.5 w-12 bg-accent" />

              <p className="mt-3 font-display text-xl font-bold uppercase tracking-wider text-heading sm:text-2xl">
                Built Different.
              </p>

              <p className="mt-1 text-xs text-muted">
                Strength. Discipline. Performance.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* =========================
          PROGRAMS SECTION
      ========================== */}

      <section
        id="programs"
        className="
          scroll-mt-24 bg-secondary
          px-4 py-16
          sm:px-6 sm:py-20 lg:px-8
        "
      >
        <div className="mx-auto max-w-7xl">
          <motion.div
            variants={revealVariants}
            initial={shouldReduceMotion ? false : "hidden"}
            whileInView="visible"
            viewport={viewportOptions}
            className="mb-10 text-center"
          >
            <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-heading">
              Find Your Focus
            </p>

            <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl">
              Train Your

              <span className="text-[#C80E0E] dark:text-[#FF4242]">
                {" "}Way.
              </span>
            </h2>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
              Explore training styles that support
              your fitness journey.
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial={shouldReduceMotion ? false : "hidden"}
            whileInView="visible"
            viewport={viewportOptions}
            className="
              grid grid-cols-1 gap-4
              sm:grid-cols-2 lg:grid-cols-4
            "
          >
            {programs.map((program) => {
              const Icon = program.icon;

              return (
                <motion.article
                  key={program.title}
                  variants={revealVariants}
                  whileHover={
                    shouldReduceMotion
                      ? undefined
                      : { y: -4 }
                  }
                  className="
                    group relative flex flex-col
                    overflow-hidden
                    rounded-sharp border border-border
                    bg-primary p-5
                    transition-colors
                    hover:border-accent
                    sm:p-6
                  "
                >
                  <span className="absolute right-4 top-4 font-display text-3xl font-bold text-muted/20">
                    {program.number}
                  </span>

                  <div
                    className="
                      mb-5 flex h-13 w-13
                      items-center justify-center
                      rounded-sharp
                      bg-accent/10 text-accent
                    "
                  >
                    <Icon size={26} aria-hidden="true" />
                  </div>

                  <h3 className="text-lg leading-tight tracking-wide">
                    {program.title}
                  </h3>

                  <p className="mb-5 mt-3 flex-1 text-sm leading-relaxed text-muted">
                    {program.description}
                  </p>

                  <a
                    href="#membership"
                    className="
                      inline-flex min-h-11
                      items-center gap-2
                      font-display text-sm font-bold
                      uppercase text-heading
                    "
                  >
                    Get Started

                    <ArrowUpRight
                      size={17}
                      aria-hidden="true"
                      className="
                        text-accent
                        transition-transform
                        motion-reduce:transition-none
                        group-hover:-translate-y-1
                        group-hover:translate-x-1
                      "
                    />
                  </a>
                </motion.article>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* =========================
          ABOUT SECTION
      ========================== */}

      <section
        id="about"
        className="
          scroll-mt-24
          border-y border-border
          bg-primary px-4 py-16
          sm:px-6 sm:py-20 lg:px-8
        "
      >
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-2 lg:items-center">
          <motion.div
            variants={revealVariants}
            initial={shouldReduceMotion ? false : "hidden"}
            whileInView="visible"
            viewport={viewportOptions}
          >
            <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-heading">
              Why AK Fitness
            </p>

            <h2 className="mt-4 text-3xl leading-tight sm:text-4xl lg:text-5xl">
              More Than

              <span className="block text-[#C80E0E] dark:text-[#FF4242]">
                Just A Workout.
              </span>
            </h2>

            <p className="mt-5 max-w-xl text-sm leading-7 text-muted sm:text-base">
              Fitness is about building a lifestyle.
              Whether you are starting your journey
              or working toward your next milestone,
              AK Fitness is built around strength,
              consistency, and personal growth.
            </p>

            <Button
  variant="outline"
  rightIcon={ArrowRight}
  className="mt-6"
  onClick={handleJoin}
  disabled={isInitializing}
>
  {isAuthenticated
    ? "Open Dashboard"
    : "Join Our Community"}
</Button>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial={shouldReduceMotion ? false : "hidden"}
            whileInView="visible"
            viewport={viewportOptions}
            className="flex flex-col gap-4"
          >
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <motion.div
                  key={feature.title}
                  variants={revealVariants}
                  className="
                    flex items-start gap-4
                    rounded-sharp
                    border border-border
                    bg-secondary p-5 sm:p-6
                  "
                >
                  <div
                    className="
                      flex h-12 w-12 shrink-0
                      items-center justify-center
                      bg-accent/10 text-accent
                    "
                  >
                    <Icon size={24} aria-hidden="true" />
                  </div>

                  <div>
                    <h3 className="text-base tracking-wide">
                      {feature.title}
                    </h3>

                    <p className="mt-2 text-sm leading-relaxed text-muted">
                      {feature.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* =========================
          MEMBERSHIP SECTION
      ========================== */}

      <section
        id="membership"
        className="
          scroll-mt-24
          bg-secondary px-4 py-16
          sm:px-6 sm:py-20 lg:px-8
        "
      >
        <motion.div
          variants={revealVariants}
          initial={shouldReduceMotion ? false : "hidden"}
          whileInView="visible"
          viewport={viewportOptions}
          className="
            relative mx-auto max-w-7xl
            overflow-hidden rounded-sharp
            border border-border
            bg-primary px-5 py-12
            text-center
            sm:px-10 sm:py-16 lg:py-20
          "
        >
          <div
            aria-hidden="true"
            className="
              pointer-events-none absolute
              -right-20 -top-20
              h-72 w-72 rounded-full
              bg-accent/10 blur-3xl
            "
          />

          <div className="relative">
            <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-heading">
              Your Journey Starts Now
            </p>

            <h2 className="mt-4 text-3xl leading-tight sm:text-4xl lg:text-5xl">
              Ready To

              <span className="block text-[#C80E0E] dark:text-[#FF4242]">
                Transform?
              </span>
            </h2>

            <p className="mx-auto mt-5 max-w-lg text-sm leading-relaxed text-muted sm:text-base">
              Take the first step toward a stronger,
              healthier and more disciplined lifestyle.
            </p>

            <div
              className="
                mt-6 flex flex-wrap
                justify-center gap-x-6 gap-y-3
              "
            >
              {[
                "Build Strength",
                "Improve Fitness",
                "Stay Consistent",
              ].map((item) => (
                <span
                  key={item}
                  className="flex items-center gap-2 text-xs text-muted sm:text-sm"
                >
                  <CheckCircle2
                    size={16}
                    className="text-accent"
                    aria-hidden="true"
                  />

                  {item}
                </span>
              ))}
            </div>

            <p className="mt-8 text-sm font-medium text-heading">
  Create your fitness account today.
  Online membership purchase is coming soon.
</p>

<Button
  size="lg"
  rightIcon={ArrowRight}
  className="mt-5"
  onClick={handleJoin}
  disabled={isInitializing}
>
  {isAuthenticated
    ? "Open Dashboard"
    : "Create Account"}
</Button>
          </div>
        </motion.div>
      </section>
    </>
  );
};

export default HomePage;
