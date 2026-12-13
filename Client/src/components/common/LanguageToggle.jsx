import { motion, useReducedMotion } from "motion/react";
import { Languages } from "lucide-react";
import { useTranslation } from "react-i18next";

const LanguageToggle = ({ className = "" }) => {
  const { t, i18n } = useTranslation();

  const shouldReduceMotion = useReducedMotion();

  const isHindi = i18n.resolvedLanguage === "hi";

  const toggleLanguage = () => {
    void i18n.changeLanguage(
      isHindi ? "en" : "hi"
    );
  };

  return (
    <motion.button
      type="button"
      onClick={toggleLanguage}
      aria-label={t("common.switchLanguage")}
      title={t("common.switchLanguage")}
      whileTap={
        shouldReduceMotion
          ? undefined
          : { scale: 0.94 }
      }
      transition={{ duration: 0.15 }}
      className={`
        inline-flex h-11 shrink-0
        items-center justify-center
        gap-1.5 rounded-sharp
        border border-border
        bg-secondary px-2.5
        text-xs font-bold text-heading
        transition-colors
        hover:border-accent
        touch-manipulation select-none
        motion-reduce:transition-none
        ${className}
      `}
    >
      <Languages
        size={18}
        className="shrink-0 text-accent"
        aria-hidden="true"
      />

      <span lang={isHindi ? "en" : "hi"}>
        {isHindi ? "EN" : "हिंदी"}
      </span>
    </motion.button>
  );
};

export default LanguageToggle;