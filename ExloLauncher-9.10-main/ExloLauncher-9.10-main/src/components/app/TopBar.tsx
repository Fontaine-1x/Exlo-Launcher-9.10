"use client";

import { invoke } from "@tauri-apps/api/core";

export function TopBar() {
  const handleMinimize = async () => {
    await invoke("minimize_window");
  };

  const handleClose = async () => {
    await invoke("close_window");
  };

  return (
    <div
      className="fixed top-0 left-0 w-full h-10 flex items-center justify-between px-4 select-none z-50 pointer-events-none"
      style={
        {
          WebkitAppRegion: "drag",
          background: "transparent",
        } as React.CSSProperties
      }
    >
      <div className="text-xs text-muted-foreground font-medium pointer-events-none"></div>

      <div
        className="flex items-center gap-2 pointer-events-auto"
        style={
          {
            WebkitAppRegion: "no-drag",
          } as React.CSSProperties
        }
      >
        <button
          onClick={handleMinimize}
          className="w-9 h-7 flex items-center justify-center text-lg font-semibold rounded transition-all duration-200 ease-out hover:bg-white/10 hover:scale-105 active:scale-95"
        >
          −
        </button>

        <button
          onClick={handleClose}
          className="w-9 h-7 flex items-center justify-center text-lg font-semibold rounded transition-all duration-200 ease-out hover:bg-red-500/80 hover:scale-105 active:scale-95"
        >
          ×
        </button>
      </div>
    </div>
  );
}
