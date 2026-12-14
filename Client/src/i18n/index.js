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

// Attendance and payments translations
import operationsEn from "./locales/operations.en.json";
import operationsHi from "./locales/operations.hi.json";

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

// Merge nested translation groups without losing existing keys.
const mergeTranslations = (...resources) => {
  const result = {};

  for (const resource of resources) {
    for (const [key, value] of Object.entries(resource)) {
      if (
        value &&
        typeof value === "object" &&
        !Array.isArray(value)
      ) {
        result[key] = mergeTranslations(
          result[key] || {},
          value
        );
      } else {
        result[key] = value;
      }
    }
  }

  return result;
};

i18n.on("languageChanged", applyLanguage);

export const i18nReady = i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: {
        translation: mergeTranslations(
          en,
          dashboardEn,
          membersEn,
          operationsEn
        ),
      },

      hi: {
        translation: mergeTranslations(
          hi,
          dashboardHi,
          membersHi,
          operationsHi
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