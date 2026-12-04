"use client";

import { useApp } from "./app/App-context";
import { Settings, LogOut, X } from "lucide-react";

export function ProfileButton() {
  const { avatarUrl, username, profilePanelOpen, setProfilePanelOpen } =
    useApp();

  return (
    <button
      onClick={() => setProfilePanelOpen(!profilePanelOpen)}
      className="group relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-border transition-all duration-300 hover:border-primary/50 hover:shadow-[0_0_15px_var(--glow)]"
      aria-label={`Profile for ${username}`}
      aria-expanded={profilePanelOpen}
    >
      <img
        src={avatarUrl}
        alt={`${username}'s avatar`}
        className="h-full w-full object-cover"
        crossOrigin="anonymous"
      />
    </button>
  );
}

export function ProfilePanel() {
  const {
    username,
    avatarUrl,
    profilePanelOpen,
    setProfilePanelOpen,
    setCurrentPage,
    logout,
  } = useApp();

  return (
    <>
      {profilePanelOpen && (
        <div
          className="fixed inset-0 z-40 bg-background/40 backdrop-blur-sm transition-opacity"
          onClick={() => setProfilePanelOpen(false)}
          aria-hidden="true"
        />
      )}

      <div
        className="fixed left-[72px] top-0 z-50 flex h-full w-72 flex-col border-r border-border bg-sidebar backdrop-blur-xl transition-all duration-500 ease-out"
        style={{
          transform: profilePanelOpen ? "translateX(0)" : "translateX(-100%)",
          opacity: profilePanelOpen ? 1 : 0,
        }}
        role="dialog"
        aria-label="Profile panel"
        aria-hidden={!profilePanelOpen}
      >
        <div className="flex justify-end p-4">
          <button
            onClick={() => setProfilePanelOpen(false)}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors duration-200 hover:bg-secondary hover:text-foreground"
            aria-label="Close profile panel"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-col items-center gap-4 px-6 pb-8">
          <div className="relative">
            <div className="h-20 w-20 overflow-hidden rounded-full border-2 border-primary/30">
              <img
                src={avatarUrl}
                alt={`${username}'s avatar`}
                className="h-full w-full object-cover"
                crossOrigin="anonymous"
              />
            </div>
            <div
              className="absolute bottom-0 right-0 h-4 w-4 rounded-full border-2"
              style={{
                borderColor: "var(--sidebar)",
                backgroundColor: "oklch(0.7 0.2 150)",
              }}
              aria-label="Online"
            />
          </div>
          <div className="text-center">
            <h2 className="text-lg font-semibold text-foreground">
              {"Welcome, " + username}
            </h2>
            <p className="text-sm text-muted-foreground">Online</p>
          </div>
        </div>

        <div className="flex flex-col gap-1 px-4">
          <button
            onClick={() => {
              setProfilePanelOpen(false);
              setCurrentPage("settings");
            }}
            className="group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-sidebar-foreground transition-all duration-200 hover:bg-sidebar-accent"
          >
            <Settings className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-primary" />
            Settings
          </button>
          <button
            onClick={logout}
            className="group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-sidebar-foreground transition-all duration-200 hover:bg-destructive/10"
          >
            <LogOut className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-destructive" />
            Log Out
          </button>
        </div>
      </div>
    </>
  );
}
