
import { BrowserRouter } from "react-router-dom";
import { MotionConfig } from "motion/react";

import AppRoutes from "./routes/AppRoutes";

function App() {
  return (
    <BrowserRouter>
      <MotionConfig reducedMotion="user">
        <AppRoutes />
      </MotionConfig>
    </BrowserRouter>
  );
}

export default App;
