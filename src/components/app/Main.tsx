import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ThemeProvider } from "../Theme-provider.tsx";
import App from "./App.tsx";
import "./globals.css";
import "./themes.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem
      disableTransitionOnChange
    >
      <App />
    </ThemeProvider>
  </StrictMode>,
);
