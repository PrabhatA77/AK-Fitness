import { Link } from "react-router-dom";
// import { useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import {
  Dumbbell,
  HeartPulse,
  Activity,
  Users,
  ArrowRight,
  Target,
  ShieldCheck,
  Zap,
} from "lucide-react";
import useAuthStore from "../../store/useAuthStore";
import {
  fadeUp,
  staggerContainer,
  reducedMotionVariants,
  viewportOptions,
} from "../../utils/animations";
const programs = [
  ["Strength Training", Dumbbell, "Build muscle and physical endurance."],
  ["Cardio Fitness", HeartPulse, "Improve stamina and overall fitness."],
  ["Functional Training", Activity, "Move better and build everyday strength."],
  ["Personal Training", Users, "Focus on your individual training goals."],
];
const features = [
  ["Goal-oriented training", Target],
  ["Train with confidence", ShieldCheck],
  ["Continuous progress", Zap],
];
const cta =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-sharp bg-[#C80E0E] px-5 py-3 font-display text-sm font-bold uppercase text-white hover:bg-[#B00C0C]";
const HomePage = () => {
  // const navigate = useNavigate();
  const reduce = useReducedMotion();
  const { isAuthenticated, isInitializing } = useAuthStore();
  const path = isAuthenticated ? "/dashboard" : "/signup";
  const label = isAuthenticated ? "Open Dashboard" : "Start Your Journey";
  const reveal = reduce ? reducedMotionVariants : fadeUp;
  const group = reduce ? reducedMotionVariants : staggerContainer;
  return (
    <>
      <section
        id="home"
        className="scroll-mt-24 border-b border-border bg-primary px-4 py-14 sm:px-8 lg:py-24"
      >
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-2">
          <motion.div
            variants={group}
            initial={reduce ? false : "hidden"}
            animate="visible"
          >
            <motion.p
              variants={reveal}
              className="mb-4 text-xs font-bold uppercase tracking-widest text-muted"
            >
              The stronger you starts here
            </motion.p>
            <motion.h1
              variants={reveal}
              className="text-[clamp(2.5rem,7vw,5rem)] leading-[1.05] tracking-tight"
            >
              Build Strength.
              <span className="block text-[#C80E0E] dark:text-[#FF4242]">
                Break Limits.
              </span>
            </motion.h1>
            <motion.p
              variants={reveal}
              className="mt-5 max-w-lg text-sm leading-7 text-muted sm:text-base"
            >
              Train with purpose. Push your limits. Transform your life with AK
              Fitness.
            </motion.p>
            <motion.div
              variants={reveal}
              className="mt-6 flex flex-col gap-3 sm:flex-row"
            >
              {!isInitializing && (
                <Link to={path} className={cta}>
                  {label}
                  <ArrowRight size={18} />
                </Link>
              )}
              <a
                href="#programs"
                className="inline-flex min-h-12 items-center justify-center border border-accent px-5 font-display text-sm font-bold uppercase text-heading"
              >
                Explore Programs
              </a>
            </motion.div>
          </motion.div>
          <motion.div
            variants={reveal}
            initial={reduce ? false : "hidden"}
            animate="visible"
            className="relative flex min-h-64 items-center justify-center overflow-hidden border border-border bg-secondary lg:min-h-96"
          >
            <Dumbbell
              strokeWidth={1.1}
              className="h-36 w-36 text-accent sm:h-52 sm:w-52"
              aria-hidden="true"
            />
            <p className="absolute bottom-4 left-4 font-display text-xl font-bold uppercase">
              Built Different.
            </p>
          </motion.div>
        </div>
      </section>
      <section
        id="programs"
        className="scroll-mt-24 bg-secondary px-4 py-14 sm:px-8"
      >
        <div className="mx-auto max-w-7xl">
          <h2 className="mb-8 text-center text-3xl">Train Your Way.</h2>
          <motion.div
            variants={group}
            initial={reduce ? false : "hidden"}
            whileInView="visible"
            viewport={viewportOptions}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            {programs.map(([title, Icon, description]) => (
              <motion.article
                key={title}
                variants={reveal}
                className="border border-border bg-primary p-5"
              >
                <Icon
                  size={28}
                  className="mb-4 text-accent"
                  aria-hidden="true"
                />
                <h3 className="text-lg">{title}</h3>
                <p className="mt-3 text-sm text-muted">{description}</p>
                <a
                  href="#membership"
                  className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold"
                >
                  Get Started
                </a>
              </motion.article>
            ))}
          </motion.div>
        </div>
      </section>
      <section id="about" className="scroll-mt-24 px-4 py-14 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl">More Than Just A Workout.</h2>
            <p className="mt-4 text-sm leading-7 text-muted">
              Build a lifestyle around strength, consistency and personal
              growth.
            </p>
          </div>
          <motion.div
            variants={group}
            initial={reduce ? false : "hidden"}
            whileInView="visible"
            viewport={viewportOptions}
            className="grid gap-3"
          >
            {features.map(([title, Icon]) => (
              <motion.div
                key={title}
                variants={reveal}
                className="flex items-center gap-4 border border-border bg-secondary p-4"
              >
                <Icon className="text-accent" aria-hidden="true" />
                <h3 className="text-sm">{title}</h3>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>
      <section
        id="membership"
        className="scroll-mt-24 border-t border-border bg-secondary px-4 py-14 text-center"
      >
        <h2 className="text-3xl">Ready to Transform?</h2>
        <p className="mx-auto mt-4 max-w-md text-sm text-muted">
          Create your fitness account today. Online membership purchase is not
          yet available.
        </p>
        {!isInitializing && (
          <Link to={path} className={`${cta} mt-6`}>
            {isAuthenticated ? "Dashboard" : "Create Account"}
            <ArrowRight size={18} />
          </Link>
        )}
      </section>
    </>
  );
};
export default HomePage;
