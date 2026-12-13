
import { create } from "zustand";

const THEME_KEY = "ak-theme";

// Get saved theme or detect system preference
const getInitialTheme = () => {
  try {
    const savedTheme = localStorage.getItem(THEME_KEY);

    if (savedTheme === "light" || savedTheme === "dark") {
      return savedTheme;
    }
  } catch {
    // Storage may be unavailable
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
};

// Apply theme to the HTML element
const applyTheme = (theme) => {
  document.documentElement.classList.toggle(
    "dark",
    theme === "dark"
  );
};

const useThemeStore = create((set, get) => ({
  theme: getInitialTheme(),

  // Set a specific theme
  setTheme: (theme) => {
    if (theme !== "light" && theme !== "dark") return;

    applyTheme(theme);

    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Theme switching still works without storage
    }

    set({ theme });
  },

  // Switch between light and dark mode
  toggleTheme: () => {
    const currentTheme = get().theme;

    const newTheme = currentTheme === "light"
      ? "dark"
      : "light";

    get().setTheme(newTheme);
  },

  // Initialize theme when application starts
  initializeTheme: () => {
    const theme = getInitialTheme();

    applyTheme(theme);
    set({ theme });
  },
}));

export default useThemeStore;
