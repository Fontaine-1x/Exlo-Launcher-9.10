"use client";

import { useApp } from "./App-context";
import { Home, Library, Trophy, HeartHandshake } from "lucide-react";
import { ProfileButton } from "../Profile-panel";

const topNav = [
  { key: "home" as const, icon: Home },
  { key: "library" as const, icon: Library },
];

const bottomNav = [
  { key: "leaderboard" as const, icon: Trophy },
  { key: "donations" as const, icon: HeartHandshake },
];

export function AppSidebar() {
  const { currentPage, setCurrentPage } = useApp();

  const renderButton = (item: { key: any; icon: any }, index: number) => {
    const isActive = currentPage === item.key;

    return (
      <button
        key={item.key}
        onClick={() => setCurrentPage(item.key)}
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: 50,
          height: 50,
          borderRadius: 14,
          border: "none",
          cursor: "pointer",
          background: isActive ? "rgba(255,255,255,0.07)" : "transparent",
          transition: "background 0.2s, transform 0.15s",
          animation: `slide-up 0.6s cubic-bezier(0.22,1,0.36,1) ${index * 80}ms both`,
        }}
        onMouseEnter={(e) => {
          if (!isActive)
            e.currentTarget.style.background = "rgba(255,255,255,0.04)";
          e.currentTarget.style.transform = "scale(1.06)";
        }}
        onMouseLeave={(e) => {
          if (!isActive) e.currentTarget.style.background = "transparent";
          e.currentTarget.style.transform = "scale(1)";
        }}
        onMouseDown={(e) => (e.currentTarget.style.transform = "scale(0.94)")}
        onMouseUp={(e) => (e.currentTarget.style.transform = "scale(1.06)")}
      >
        {isActive && (
          <div
            style={{
              position: "absolute",
              left: -10,
              top: "50%",
              transform: "translateY(-50%)",
              width: 4,
              height: 22,
              borderRadius: "0 4px 4px 0",
              background: "var(--primary)",
            }}
          />
        )}

        <item.icon
          size={22}
          style={{
            color: isActive ? "var(--primary)" : "rgba(255,255,255,0.35)",
            transition: "color 0.2s",
          }}
        />
      </button>
    );
  };

  return (
    <aside
      style={{
        position: "relative",
        zIndex: 100,
        display: "flex",
        flexDirection: "column",
        height: "100%",
        width: 80,
        flexShrink: 0,
        borderRight: "1px solid rgba(255,255,255,0.06)",
        background: "var(--sidebar)",
        paddingTop: 24,
        paddingBottom: 24,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 36,
        }}
      >
        <img
          src="https://storage.quartzmp.xyz/exlo_logo_glow.png"
          alt="Exlo Logo"
          style={{
            width: 34,
            height: 34,
            objectFit: "contain",
            opacity: 0.9,
          }}
          draggable={false}
        />
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 10,
        }}
      >
        {topNav.map((item, i) => renderButton(item, i))}

        <div
          style={{
            width: 28,
            height: 1,
            background: "rgba(255,255,255,0.07)",
            margin: "10px 0",
          }}
        />

        {bottomNav.map((item, i) => renderButton(item, i + 3))}
      </div>

      <div
        style={{
          marginTop: "auto",
          display: "flex",
          justifyContent: "center",
          paddingTop: 18,
        }}
      >
        <ProfileButton />
      </div>
    </aside>
  );
}
