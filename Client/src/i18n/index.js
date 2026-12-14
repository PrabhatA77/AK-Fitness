import i18n from "i18next";
import { initReactI18next } from "react-i18next";

// Public and authentication translations
import en from "./locales/en.json";
import hi from "./locales/hi.json";

// Dashboard translations
import dashboardEn from "./locales/dashboard.en.json";
import dashboardHi from "./locales/dashboard.hi.json";

// Members and memberships translations
import membersEn from "./locales/members.en.json";
import membersHi from "./locales/members.hi.json";

const LANGUAGE_KEY = "ak-language";

// Get previously selected language
const getInitialLanguage = () => {
  try {
    const saved = localStorage.getItem(LANGUAGE_KEY);

    if (saved === "en" || saved === "hi") {
      return saved;
    }
  } catch {
    // Continue without localStorage.
  }

  return "en";
};

// Apply and persist selected language
const applyLanguage = (language) => {
  const selected = language === "hi" ? "hi" : "en";

  document.documentElement.lang = selected;
  document.documentElement.dir = "ltr";

  try {
    localStorage.setItem(LANGUAGE_KEY, selected);
  } catch {
    // Continue without localStorage.
  }
};

// Combine all translation resources
const mergeTranslations = (
  base,
  dashboard,
  members
) => ({
  ...base,
  ...dashboard,
  ...members,

  dashboard: {
    ...base.dashboard,
    ...dashboard.dashboard,
  },
});

// Listen for language changes
i18n.on("languageChanged", applyLanguage);

// Initialize i18next
export const i18nReady = i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: {
        translation: mergeTranslations(
          en,
          dashboardEn,
          membersEn
        ),
      },

      hi: {
        translation: mergeTranslations(
          hi,
          dashboardHi,
          membersHi
        ),
      },
    },

    lng: getInitialLanguage(),

    fallbackLng: "en",

    supportedLngs: ["en", "hi"],

    interpolation: {
      escapeValue: false,
    },

    react: {
      useSuspense: false,
    },
  });

export default i18n;