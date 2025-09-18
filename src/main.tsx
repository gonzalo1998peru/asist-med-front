// src/main.tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import App from "./App.tsx";

// 🔧 DEV ONLY: al levantar el dev server, limpia token/usuario una sola vez
if (import.meta.env.DEV && !localStorage.getItem("__dev_auth_reset__")) {
  localStorage.removeItem("token");
  localStorage.removeItem("usuario");
  localStorage.setItem("__dev_auth_reset__","1");
}
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);
