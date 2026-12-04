"use client";

import { useApp } from "./App-context";
import { ProfilePanel } from "../Profile-panel";
import { HomePage } from "../pages/Home";
import { LibraryPage } from "../pages/Library";
import { SettingsPage } from "../pages/Settings";
import { LeaderboardPage } from "../pages/Leaderboard";
import { DonationsPage } from "../pages/Donations";
import { AppSidebar } from "./App-sidebar";

export function AppShell() {
  const { currentPage } = useApp();

  return (
    <div className="relative z-10 flex h-screen w-full overflow-hidden">
      <AppSidebar />

      <div className="relative flex flex-1 flex-col overflow-hidden">
        <main className="flex-1 overflow-auto">
          {currentPage === "home" && <HomePage />}
          {currentPage === "library" && <LibraryPage />}
          {currentPage === "settings" && <SettingsPage />}
          {currentPage === "leaderboard" && <LeaderboardPage />}
          {currentPage === "donations" && <DonationsPage />}
        </main>
      </div>

      <ProfilePanel />
    </div>
  );
}
