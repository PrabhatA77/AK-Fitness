import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "./index.css";
import { i18nReady } from "./i18n/index.js";

import App from "./App.jsx";

import useThemeStore from "./store/useThemeStore.js";
import useAuthStore from "./store/useAuthStore.js";

// Initialize application theme
useThemeStore.getState().initializeTheme();

// Restore authentication session
useAuthStore.getState().initializeAuth();

// Initialize translations before rendering
i18nReady.then(() => {
  createRoot(document.getElementById("root")).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
});