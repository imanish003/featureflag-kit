import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { FlagsRoute } from "./FlagsRoute";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <FlagsRoute />
  </StrictMode>,
);
