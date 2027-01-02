import { StrictMode } from "react";
import { MotionConfig } from "framer-motion";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import "./lib/install";
import App from "./App";
import { applyTheme, getTheme } from "./lib/theme";
import { AuthProvider } from "./lib/AuthProvider";

applyTheme(getTheme());

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
    </MotionConfig>
  </StrictMode>,
);
