import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion, useReducedMotion, AnimatePresence } from "motion/react";
import { UserRound, Smartphone, ArrowRight, AlertCircle } from "lucide-react";
import AuthLayout from "../../layouts/AuthLayout";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import useAuthStore from "../../store/useAuthStore";
import { fadeUp, reducedMotionVariants } from "../../utils/animations";

const SignupPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const [formData, setFormData] = useState({ name: "", phone: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const requestOtp = useAuthStore((state) => state.requestOtp);
  const isLoading = useAuthStore((state) => state.isLoading);
  const isInitializing = useAuthStore((state) => state.isInitializing);
  const error = useAuthStore((state) => state.error);
  const clearError = useAuthStore((state) => state.clearError);

  const handleChange = (event) => {
    const { name, value } = event.target;
    const cleanValue =
      name === "phone" ? value.replace(/\D/g, "").slice(0, 10) : value;
    setFormData((previous) => ({ ...previous, [name]: cleanValue }));
    setFieldErrors((previous) => ({ ...previous, [name]: "" }));
    clearError();
  };

  const validateForm = () => {
    const errors = {};
    const cleanName = formData.name.trim();
    if (cleanName.length < 2) {
      errors.name = "authPages.nameTooShort";
    } else if (cleanName.length > 60) {
      errors.name = "authPages.nameTooLong";
    }
    if (!/^[6-9]\d{9}$/.test(formData.phone)) {
      errors.phone = "auth.invalidPhone";
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isLoading || isInitializing) return;
    clearError();
    if (!validateForm()) return;
    const success = await requestOtp({
      name: formData.name.trim(),
      phone: formData.phone,
      purpose: "signup",
    });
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
          {t("home.startJourney")}
        </p>
        <h1 className="text-2xl leading-tight sm:text-3xl">
          {t("authPages.signupTitle1")}
          <span className="block text-[#C80E0E] dark:text-[#FF4242]">
            {t("authPages.signupTitle2")}
          </span>
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          {t("authPages.signupDescription")}
        </p>
        <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-3">
          <Input
            label={t("authPages.fullName")}
            name="name"
            placeholder={t("authPages.namePlaceholder")}
            leftIcon={UserRound}
            autoComplete="name"
            value={formData.name}
            onChange={handleChange}
            maxLength={60}
            error={fieldErrors.name ? t(fieldErrors.name) : ""}
            disabled={isLoading || isInitializing}
            required
          />
          <Input
            label={t("auth.mobileNumber")}
            type="tel"
            name="phone"
            inputMode="numeric"
            autoComplete="tel-national"
            placeholder={t("auth.mobilePlaceholder")}
            leftIcon={Smartphone}
            value={formData.phone}
            onChange={handleChange}
            maxLength={10}
            error={fieldErrors.phone ? t(fieldErrors.phone) : ""}
            disabled={isLoading || isInitializing}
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
            disabled={
              isInitializing ||
              formData.name.trim().length < 2 ||
              formData.phone.length !== 10
            }
          >
            {t("auth.sendOtp")}
          </Button>
        </form>
        <div className="mt-4 border-t border-border pt-3 text-center">
          <p className="text-sm text-muted">{t("authPages.alreadyAccount")}</p>
          <Link
            to="/login"
            onClick={clearError}
            className="inline-flex min-h-11 items-center text-sm font-semibold text-[#C80E0E] hover:underline dark:text-[#FF4242]"
          >
            {t("authPages.signIn")}
          </Link>
        </div>
      </motion.div>
    </AuthLayout>
  );
};
export default SignupPage;
