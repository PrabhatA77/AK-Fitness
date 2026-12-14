import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion, useReducedMotion, AnimatePresence } from "motion/react";
import { Smartphone, ArrowRight, AlertCircle } from "lucide-react";
import AuthLayout from "../../layouts/AuthLayout";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import useAuthStore from "../../store/useAuthStore";
import { fadeUp, reducedMotionVariants } from "../../utils/animations";

const LoginPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const requestOtp = useAuthStore((state) => state.requestOtp);
  const isLoading = useAuthStore((state) => state.isLoading);
  const isInitializing = useAuthStore((state) => state.isInitializing);
  const error = useAuthStore((state) => state.error);
  const clearError = useAuthStore((state) => state.clearError);

  const handlePhoneChange = (event) => {
    const value = event.target.value.replace(/\D/g, "").slice(0, 10);
    setPhone(value);
    setPhoneError("");
    clearError();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isLoading || isInitializing) return;
    clearError();
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setPhoneError("auth.invalidPhone");
      return;
    }
    const success = await requestOtp({ phone, purpose: "login" });
    if (success) navigate("/verify-otp");
  };

  return (
    <AuthLayout>
      <motion.div
        variants={shouldReduceMotion ? reducedMotionVariants : fadeUp}
        initial={shouldReduceMotion ? false : "hidden"}
        animate="visible"
      >
        <p className="mb-2 font-display text-xs font-bold uppercase tracking-[0.2em] text-[#C80E0E] dark:text-[#FF4242]">
          {t("auth.secureAccess")}
        </p>
        <h1 className="text-2xl leading-tight sm:text-3xl">
          {t("auth.welcome")}
          <span className="block text-[#C80E0E] dark:text-[#FF4242]">
            {t("auth.back")}
          </span>
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          {t("auth.loginDescription")}
        </p>
        <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-3">
          <Input
            label={t("auth.mobileNumber")}
            type="tel"
            name="phone"
            inputMode="numeric"
            autoComplete="tel-national"
            placeholder={t("auth.mobilePlaceholder")}
            leftIcon={Smartphone}
            value={phone}
            onChange={handlePhoneChange}
            maxLength={10}
            error={phoneError ? t(phoneError) : ""}
            disabled={isLoading || isInitializing}
            helperText={t("auth.mobileHelper")}
            required
          />
          <AnimatePresence initial={false}>
            {error && (
              <motion.div
                role="alert"
                initial={shouldReduceMotion ? false : { opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
                className="flex items-start gap-3 rounded-sharp border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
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
            size="md"
            fullWidth
            rightIcon={ArrowRight}
            isLoading={isLoading}
            loadingText={t("auth.sendingOtp")}
            disabled={isInitializing || phone.length !== 10}
          >
            {t("auth.sendOtp")}
          </Button>
        </form>
        <div className="mt-4 border-t border-border pt-3 text-center">
          <p className="text-sm text-muted">{t("auth.noAccount")}</p>
          <Link
            to="/signup"
            onClick={clearError}
            className="inline-flex min-h-11 items-center text-sm font-semibold text-[#C80E0E] hover:underline dark:text-[#FF4242]"
          >
            {t("auth.createAccount")}
          </Link>
        </div>
      </motion.div>
    </AuthLayout>
  );
};
export default LoginPage;
