"use client";

import { AppProvider, useApp } from "./App-context";
import { LoginPage } from "../pages/Login";
import { AppShell } from "./App-shell";
import { TopBar } from "./TopBar";
import { useEffect } from "react";
import { useToast } from "./Error-Toast";
import { StarryBackground } from "./stars";

function AppContent() {
  const { isAuthenticated } = useApp();
  const { ToastElement } = useToast();

  useEffect(() => {
    const disableContextMenu = (e: MouseEvent) => e.preventDefault();
    window.addEventListener("contextmenu", disableContextMenu);
    return () => window.removeEventListener("contextmenu", disableContextMenu);
  }, []);

  useEffect(() => {
    const theme = localStorage.getItem("theme") || "purple";
    document.documentElement.setAttribute("data-theme", theme);
  }, []);

  return (
    <div className="relative h-screen w-full overflow-hidden flex flex-col">
      <div
        style={{
          position: "fixed",
          inset: 0,
          zIndex: -2,
          background: "var(--bg-gradient)",
        }}
      />
      <div
        style={{
          position: "fixed",
          inset: 0,
          zIndex: -1,
          backdropFilter: "blur(120px)",
          background: "var(--bg-overlay)",
        }}
      />

      <TopBar />

      <StarryBackground />

      <div className="flex-1 overflow-hidden relative z-10">
        {isAuthenticated ? <AppShell /> : <LoginPage />}
      </div>

      {ToastElement}
    </div>
  );
}

export default function Page() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
