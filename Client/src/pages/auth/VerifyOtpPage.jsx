
import { useEffect, useState } from "react";

import {
  Navigate,
  useNavigate,
} from "react-router-dom";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "motion/react";

import {
  ShieldCheck,
  Clock,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import AuthLayout from "../../layouts/AuthLayout";

import OtpInput from "../../components/ui/OtpInput";
import Button from "../../components/ui/Button";

import useAuthStore from "../../store/useAuthStore";

import {
  fadeUp,
  reducedMotionVariants,
} from "../../utils/animations";

// Convert seconds into MM:SS
const formatTime = (seconds) => {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(
    remainingSeconds
  ).padStart(2, "0")}`;
};

// Hide sensitive phone number digits
const maskPhone = (phone) => {
  return `+91 ••••••${phone.slice(-4)}`;
};

const VerifyOtpPage = () => {
  const navigate = useNavigate();

  const shouldReduceMotion = useReducedMotion();

  const [code, setCode] = useState("");
  const [now, setNow] = useState(Date.now);

  const otpSession = useAuthStore(
    (state) => state.otpSession
  );

  const isLoading = useAuthStore(
    (state) => state.isLoading
  );

  const isInitializing = useAuthStore(
    (state) => state.isInitializing
  );

  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated
  );

  const error = useAuthStore(
    (state) => state.error
  );

  const verifyOtp = useAuthStore(
    (state) => state.verifyOtp
  );

  const resendOtp = useAuthStore(
    (state) => state.resendOtp
  );

  const clearError = useAuthStore(
    (state) => state.clearError
  );

  const clearOtpSession = useAuthStore(
    (state) => state.clearOtpSession
  );

  // Update countdown using real timestamps
  useEffect(() => {
    const interval = setInterval(() => {
      setNow(Date.now());
    }, 1000);

    const handleVisibilityChange = () => {
      if (!document.hidden) {
        setNow(Date.now());
      }
    };

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    return () => {
      clearInterval(interval);

      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    };
  }, []);

  // Calculate remaining time
  const expirySeconds = otpSession
    ? Math.max(
        0,
        Math.ceil((otpSession.expiresAt - now) / 1000)
      )
    : 0;

  const resendSeconds = otpSession
    ? Math.max(
        0,
        Math.ceil((otpSession.resendAt - now) / 1000)
      )
    : 0;

  const isExpired = expirySeconds === 0;

  const handleCodeChange = (value) => {
    setCode(value);
    clearError();
  };

  const handleVerify = async (event) => {
    event.preventDefault();

    if (
      code.length !== 6 ||
      isExpired ||
      isLoading
    ) {
      return;
    }

    const success = await verifyOtp(code);

    if (success) {
      navigate("/dashboard", { replace: true });
    }
  };

  const handleResend = async () => {
    if (resendSeconds > 0 || isLoading) return;

    const success = await resendOtp();

    if (success) {
      setCode("");
      setNow(Date.now());
    }
  };

  const handleChangePhone = () => {
    const destination =
      otpSession?.purpose === "signup"
        ? "/signup"
        : "/login";

    clearOtpSession();

    navigate(destination, { replace: true });
  };

  // Session restoration
  if (isInitializing) {
    return (
      <AuthLayout>
        <p
          role="status"
          className="py-8 text-center text-sm text-muted"
        >
          Restoring session...
        </p>
      </AuthLayout>
    );
  }

  // Successful authentication
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  // Prevent direct access without requesting OTP
  if (!otpSession) {
    return <Navigate to="/login" replace />;
  }

  return (
    <AuthLayout>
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
        {/* Verification icon */}

        <div
          className="
            mb-6 flex h-16 w-16
            items-center justify-center
            rounded-sharp
            border border-accent/20
            bg-accent/10 text-accent
          "
        >
          <ShieldCheck
            size={32}
            strokeWidth={1.7}
            aria-hidden="true"
          />
        </div>

        <p className="mb-3 font-display text-xs font-bold uppercase tracking-[0.2em] text-[#C80E0E] dark:text-[#FF4242]">
          Identity Verification
        </p>

        <h1 className="text-2xl leading-tight sm:text-3xl">
          Verify Your

          <span className="block text-[#C80E0E] dark:text-[#FF4242]">
            OTP.
          </span>
        </h1>

        <p className="mt-2 text-sm leading-relaxed text-muted">
          Enter the 6-digit verification code
          sent to your mobile number.
        </p>

        <p className="mt-2 text-sm font-semibold text-heading">
          {maskPhone(otpSession.phone)}
        </p>

        {/* Verification form */}

        <form
          onSubmit={handleVerify}
          noValidate
          className="mt-4 space-y-3"
        >
          <OtpInput
            value={code}
            onChange={handleCodeChange}
            length={6}
            disabled={isLoading || isExpired}
            error={Boolean(error)}
            autoFocus
          />

          {/* Countdown */}

          <div>
            <div
              className={`
                flex items-center gap-2
                text-xs font-medium
                ${
                  isExpired
                    ? "text-red-700 dark:text-red-400"
                    : "text-muted"
                }
              `}
            >
              <Clock
                size={16}
                aria-hidden="true"
              />

              {isExpired ? (
                "Verification code has expired."
              ) : (
                <>
                  Code expires in

                  <span className="font-semibold tabular-nums text-heading">
                    {formatTime(expirySeconds)}
                  </span>
                </>
              )}
            </div>

            {/* Expiration progress bar */}

            <div className="mt-3 h-1 overflow-hidden rounded-full bg-border">
              <motion.div
                initial={false}
                animate={{
                  width: `${Math.min(
                    100,
                    (expirySeconds / 300) * 100
                  )}%`,
                }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.3,
                }}
                className="h-full bg-accent"
              />
            </div>
          </div>

          {/* API error */}

          <AnimatePresence initial={false}>
            {error && (
              <motion.div
                role="alert"
                initial={
                  shouldReduceMotion
                    ? false
                    : { opacity: 0, y: -5 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.2,
                }}
                className="
                  flex items-start gap-3
                  rounded-sharp border
                  border-red-200 bg-red-50
                  p-3 text-sm text-red-700
                  dark:border-red-900
                  dark:bg-red-950/40
                  dark:text-red-300
                "
              >
                <AlertCircle
                  size={18}
                  className="mt-0.5 shrink-0"
                  aria-hidden="true"
                />

                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <Button
            type="submit"
            fullWidth
            size="lg"
            rightIcon={ArrowRight}
            isLoading={isLoading}
            loadingText="Please wait..."
            disabled={code.length !== 6 || isExpired}
          >
            Verify OTP
          </Button>
        </form>

        {/* Resend OTP */}

        <div className="mt-6 text-center">
          <p className="text-sm text-muted">
            Didn't receive the code?
          </p>

          <button
            type="button"
            onClick={handleResend}
            disabled={
              resendSeconds > 0 || isLoading
            }
            className="
              mt-1 inline-flex min-h-11
              items-center justify-center gap-2
              text-sm font-semibold
              text-[#C80E0E]
              hover:underline
              dark:text-[#FF4242]
              disabled:text-muted
              disabled:no-underline
              touch-manipulation
            "
          >
            <RefreshCw
              size={15}
              aria-hidden="true"
            />

            {resendSeconds > 0
              ? `Resend in ${formatTime(resendSeconds)}`
              : "Resend OTP"}
          </button>
        </div>

        {/* Change mobile number */}

        <div className="mt-5 border-t border-border pt-5">
          <Button
            variant="ghost"
            fullWidth
            leftIcon={ArrowLeft}
            disabled={isLoading}
            onClick={handleChangePhone}
          >
            Change Mobile Number
          </Button>
        </div>
      </motion.div>
    </AuthLayout>
  );
};

export default VerifyOtpPage;
