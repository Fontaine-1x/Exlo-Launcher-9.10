"use client";

import { useState, useCallback } from "react";

type Toast = {
  id: string;
  message: string;
  type: "error";
  leaving?: boolean;
};

export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const remove = useCallback((id: string) => {
    console.log(`[useToast] Removing toast: ${id}`);
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showError = useCallback(
    (message: string) => {
      const finalMessage = message || "An unknown error occurred";

      console.log(`[useToast] showError called: "${finalMessage}"`);

      const id = crypto.randomUUID();
      console.log(`[useToast] Created toast ID: ${id}`);

      setToasts((prev) => [
        ...prev,
        {
          id,
          message: finalMessage,
          type: "error",
        },
      ]);

      setTimeout(() => {
        console.log(`[useToast] Starting dismiss for: ${id}`);
        setToasts((prev) =>
          prev.map((t) => (t.id === id ? { ...t, leaving: true } : t)),
        );

        setTimeout(() => {
          console.log(`[useToast] Fully removed: ${id}`);
          remove(id);
        }, 400);
      }, 5000);
    },
    [remove],
  );

  const ToastElement = (
    <div
      style={{
        position: "fixed",
        top: 20,
        right: 20,
        display: "flex",
        flexDirection: "column",
        gap: 10,
        zIndex: 99999,
        pointerEvents: "none",
      }}
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          style={{
            padding: "14px 18px",
            borderRadius: 14,
            background: "rgba(255, 60, 60, 0.95)",
            backdropFilter: "blur(14px)",
            border: "1px solid rgba(255, 80, 80, 0.4)",
            color: "#fff",
            fontSize: 13,
            fontWeight: 600,
            boxShadow: "0 10px 30px rgba(0,0,0,0.3)",
            maxWidth: 320,
            pointerEvents: "auto",
            animation: toast.leaving
              ? "toast-out 0.4s cubic-bezier(0.4, 0, 1, 1) forwards"
              : "toast-in 0.5s cubic-bezier(0.22, 1, 0.36, 1) forwards",
            transform: toast.leaving ? "translateX(120%)" : "translateX(0)",
            opacity: toast.leaving ? 0 : 1,
          }}
        >
          {toast.message}
        </div>
      ))}
    </div>
  );

  return { showError, ToastElement };
}
