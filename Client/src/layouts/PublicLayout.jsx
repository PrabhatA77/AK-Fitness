
import { MotionConfig } from "motion/react";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

const PublicLayout = ({ children }) => {
  return (
    <MotionConfig reducedMotion="user">
      <div
        className="
          flex min-h-svh flex-col
          bg-primary text-heading
        "
      >
        <a
          href="#main-content"
          className="
            sr-only
            focus:not-sr-only
            focus:fixed focus:left-4 focus:top-4
            focus:z-100 focus:bg-primary
            focus:p-3 focus:text-heading
          "
        >
          Skip to main content
        </a>

        <Navbar />

        <main id="main-content" className="flex-1" tabIndex={-1}>
          {children}
        </main>

        <Footer />
      </div>
    </MotionConfig>
  );
};

export default PublicLayout;
