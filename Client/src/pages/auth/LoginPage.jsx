
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  motion,
  useReducedMotion,
  AnimatePresence,
} from "motion/react";

import {
  Smartphone,
  ArrowRight,
  AlertCircle,
} from "lucide-react";

import AuthLayout from "../../layouts/AuthLayout";

import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";

import useAuthStore from "../../store/useAuthStore";

import {
  fadeUp,
  reducedMotionVariants,
} from "../../utils/animations";

const LoginPage = () => {
  const navigate = useNavigate();

  const shouldReduceMotion = useReducedMotion();

  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState("");

  const requestOtp = useAuthStore(
    (state) => state.requestOtp
  );

  const isLoading = useAuthStore(
    (state) => state.isLoading
  );

  const isInitializing = useAuthStore(
    (state) => state.isInitializing
  );

  const error = useAuthStore(
    (state) => state.error
  );

  const clearError = useAuthStore(
    (state) => state.clearError
  );

  const handlePhoneChange = (event) => {
    const value = event.target.value
      .replace(/\D/g, "")
      .slice(0, 10);

    setPhone(value);
    setPhoneError("");
    clearError();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    clearError();

    if (!/^[6-9]\d{9}$/.test(phone)) {
      setPhoneError(
        "Enter a valid 10-digit mobile number."
      );

      return;
    }

    const success = await requestOtp({
      phone,
      purpose: "login",
    });

    if (success) {
      navigate("/verify-otp");
    }
  };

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
        {/* Heading */}

        <p className="mb-3 font-display text-xs font-bold uppercase tracking-[0.2em] text-[#C80E0E] dark:text-[#FF4242]">
          Secure Access
        </p>

        <h1 className="text-3xl leading-tight sm:text-4xl">
          Welcome

          <span className="block text-[#C80E0E] dark:text-[#FF4242]">
            Back.
          </span>
        </h1>

        <p className="mt-4 text-sm leading-relaxed text-muted">
          Enter your registered mobile number
          to access your AK Fitness account.
        </p>

        {/* Login form */}

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-8 space-y-5"
        >
          <Input
            label="Mobile Number"
            type="tel"
            name="phone"
            inputMode="numeric"
            autoComplete="tel-national"
            placeholder="Enter 10-digit number"
            leftIcon={Smartphone}
            value={phone}
            onChange={handlePhoneChange}
            maxLength={10}
            error={phoneError}
            disabled={isLoading || isInitializing}
            helperText="Use your registered Indian mobile number."
            required
          />

          {/* Server error */}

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
            size="lg"
            fullWidth
            rightIcon={ArrowRight}
            isLoading={isLoading}
            loadingText="Sending OTP..."
            disabled={isInitializing || phone.length !== 10}
          >
            Send OTP
          </Button>
        </form>

        {/* Signup navigation */}

        <div className="mt-8 border-t border-border pt-6 text-center">

          <p className="text-sm text-muted">
            Setting up AK Fitness for the first time?
          </p>

          <Link
            to="/signup"
            onClick={clearError}
            className="
              mt-2 inline-flex min-h-11
              items-center
              text-sm font-semibold
              text-[#C80E0E]
              hover:underline
              dark:text-[#FF4242]
            "
          >
            Register as Owner
          </Link>
        </div>
      </motion.div>
    </AuthLayout>
  );
};

export default LoginPage;
