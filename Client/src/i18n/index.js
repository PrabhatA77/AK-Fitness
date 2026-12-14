import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import en from "./locales/en.json";
import hi from "./locales/hi.json";

import dashboardEn from "./locales/dashboard.en.json";
import dashboardHi from "./locales/dashboard.hi.json";

const LANGUAGE_KEY = "ak-language";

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

// Combine existing translations with dashboard translations

const mergeDashboard = (base, extra) => ({
  ...base,

  dashboard: {
    ...base.dashboard,
    ...extra.dashboard,
  },

  membershipCard: extra.membershipCard,
});

i18n.on("languageChanged", applyLanguage);

export const i18nReady = i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: {
        translation: mergeDashboard(en, dashboardEn),
      },

      hi: {
        translation: mergeDashboard(hi, dashboardHi),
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