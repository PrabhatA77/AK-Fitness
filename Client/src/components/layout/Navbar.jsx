import { Link, useNavigate } from "react-router-dom";

import { LogIn, LayoutDashboard } from "lucide-react";

import useAuthStore from "../../store/useAuthStore";

import { useState, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";

import { Menu, X, ArrowRight } from "lucide-react";

import Logo from "../common/Logo";
import ThemeToggle from "../common/ThemeToggle";
import Button from "../ui/Button";

import { mobileMenu, reducedMotionVariants } from "../../utils/animations";

const navLinks = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Programs", href: "#programs" },
  { label: "Membership", href: "#membership" },
  { label: "Contact", href: "#contact" },
];

const Navbar = () => {
  const navigate = useNavigate();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const shouldReduceMotion = useReducedMotion();

  const closeMenu = () => setIsMenuOpen(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    if (!isMenuOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        closeMenu();
        document.getElementById("mobile-menu-toggle")?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMenuOpen]);

  const handleJoin = () => {
  closeMenu();

  navigate(
    isAuthenticated ? "/dashboard" : "/signup"
  );
};

  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const isInitializing = useAuthStore((state) => state.isInitializing);

  const authPath = isAuthenticated ? "/dashboard" : "/login";

  const authLabel = isAuthenticated ? "Dashboard" : "Login";

  const AuthIcon = isAuthenticated ? LayoutDashboard : LogIn;

  return (
    <header
      className={`
        sticky top-0 z-50
        border-b border-border
        transition-colors duration-200
        motion-reduce:transition-none
        ${
          isScrolled ? "bg-primary/95 backdrop-blur-md shadow-sm" : "bg-primary"
        }
      `}
    >
      <div
        className="
          mx-auto flex max-w-7xl
          items-center justify-between
          gap-4 px-4 sm:px-6 lg:px-8
        "
      >
        {/* Brand logo */}
        <a href="#home" onClick={closeMenu} aria-label="AK Fitness home">
          <Logo size="sm" />
        </a>

        {/* Desktop navigation */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-6 lg:flex"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="
                group relative py-3
                text-sm font-semibold text-muted
                transition-colors hover:text-heading
              "
            >
              {link.label}

              <span
                className="
                  absolute bottom-1 left-0
                  h-0.5 w-full origin-left
                  scale-x-0 bg-accent
                  transition-transform duration-200
                  motion-reduce:transition-none
                  group-hover:scale-x-100
                  group-focus-visible:scale-x-100
                "
              />
            </a>
          ))}
        </nav>

        {/* Right controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle />

          {!isInitializing && (
            <Link
              to={authPath}
              onClick={closeMenu}
              className="
      inline-flex h-11
      items-center justify-center gap-2
      rounded-sharp
      border border-border bg-secondary
      px-3 text-heading
      transition-colors
      hover:border-accent
      touch-manipulation
    "
              aria-label={authLabel}
            >
              <AuthIcon size={18} aria-hidden="true" />

              <span className="hidden font-display text-xs font-bold uppercase sm:inline">
                {authLabel}
              </span>
            </Link>
          )}

          {!isInitializing && (
            <Link
              to={authPath}
              onClick={closeMenu}
              className="
      flex min-h-12
      items-center justify-center gap-2
      rounded-sharp
      border border-border
      bg-secondary px-4 py-3
      font-display text-sm font-bold
      uppercase text-heading
      hover:border-accent
      touch-manipulation
    "
            >
              <AuthIcon size={19} aria-hidden="true" />

              {/* {isAuthenticated ? "Open Dashboard" : "Staff / Owner Login"} */}
            </Link>
          )}

          <Button
            size="sm"
            rightIcon={ArrowRight}
            onClick={handleJoin}
            className="hidden lg:inline-flex"
          >
            Join Now
          </Button>

          {/* Mobile menu toggle */}
          <motion.button
            id="mobile-menu-toggle"
            type="button"
            aria-label={
              isMenuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            whileTap={shouldReduceMotion ? undefined : { scale: 0.92 }}
            className="
              flex h-11 w-11
              items-center justify-center
              rounded-sharp border border-border
              bg-secondary text-heading
              touch-manipulation lg:hidden
            "
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={isMenuOpen ? "close" : "menu"}
                initial={
                  shouldReduceMotion ? false : { opacity: 0, rotate: -45 }
                }
                animate={{ opacity: 1, rotate: 0 }}
                exit={{
                  opacity: 0,
                  rotate: shouldReduceMotion ? 0 : 45,
                }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.12,
                }}
              >
                {isMenuOpen ? (
                  <X size={22} aria-hidden="true" />
                ) : (
                  <Menu size={22} aria-hidden="true" />
                )}
              </motion.span>
            </AnimatePresence>
          </motion.button>
        </div>
      </div>

      {/* Mobile navigation */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.nav
            id="mobile-navigation"
            aria-label="Mobile navigation"
            variants={shouldReduceMotion ? reducedMotionVariants : mobileMenu}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="
              absolute left-0 right-0 top-full
              max-h-[calc(100dvh-100px)]
              overflow-y-auto
              border-b border-border
              bg-primary px-4 pb-5 pt-3
              shadow-xl lg:hidden
            "
          >
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={closeMenu}
                  className="
                    flex min-h-12
                    items-center justify-between
                    rounded-sharp px-4
                    text-sm font-semibold text-heading
                    transition-colors
                    hover:bg-secondary
                    active:bg-secondary
                  "
                >
                  {link.label}

                  <ArrowRight
                    size={16}
                    className="text-muted"
                    aria-hidden="true"
                  />
                </a>
              ))}

              <Button
                fullWidth
                rightIcon={ArrowRight}
                className="mt-3"
                onClick={handleJoin}
              >
                Join Now
              </Button>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
