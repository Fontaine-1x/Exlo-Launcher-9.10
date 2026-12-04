"use client";

import { useEffect, useState } from "react";
import { useApp } from "../app/App-context";
import { Pencil, X, Copy, Check, Palette } from "lucide-react";

export function SettingsPage() {
  const {
    theme,
    setTheme,
    themes,
    bubbleWrapBuilds,
    setBubbleWrapBuilds,
    mobileBuilds,
    setMobileBuilds,
    accountId,
    username,
    avatarUrl,
    logout,
  } = useApp();

  const [mounted, setMounted] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [copied, setCopied] = useState(false);

  const [editOnRelease, setEditOnRelease] = useState(false);

  const [pencilClicks, setPencilClicks] = useState(0);
  const [showVideo, setShowVideo] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    setMounted(true);
    setEditOnRelease(localStorage.getItem("editOnRelease") === "true");
    setMobileBuilds(localStorage.getItem("mobileBuilds") === "true");
  }, []);

  useEffect(() => {
    if (!showVideo) return;
    pencilClicks;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowVideo(false);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showVideo]);

  const toggle = (value: boolean, set: (v: boolean) => void, key: string) => {
    const newVal = !value;
    set(newVal);
    localStorage.setItem(key, newVal.toString());
  };

  const copyId = () => {
    navigator.clipboard.writeText(accountId || "");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePencilClick = () => {
    setPencilClicks((prev) => {
      const next = prev + 1;
      if (next >= 2) {
        setShowVideo(true);
        return 0;
      }
      return next;
    });
  };

  return (
    <div
      className="flex-1 overflow-auto p-6"
      style={{ background: "var(--background)" }}
    >
      <div
        className="mb-6"
        style={{
          animation: mounted ? "fade-in-up 0.5s ease-out" : "none",
        }}
      >
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground">Customize your Exlo experience</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div
          className="rounded-2xl p-6"
          style={{
            border: "1px solid var(--border)",
            background: "var(--card)",
            animation: mounted ? "fade-in-up 0.6s ease-out 0.1s both" : "none",
          }}
        >
          <h2 className="text-lg font-semibold mb-6 text-foreground">
            In-Game Settings
          </h2>

          <div className="space-y-3">
            {[
              {
                label: "Bubble Wrap Builds",
                desc: "Enable bubble effect on builds",
                value: bubbleWrapBuilds,
                set: setBubbleWrapBuilds,
                key: "bubbleWrapBuilds",
              },
              {
                label: "Mobile Builds",
                desc: "Enable mobile builds",
                value: mobileBuilds,
                set: setMobileBuilds,
                key: "mobileBuilds",
              },
              {
                label: "Edit on Release",
                desc: "Confirm edits on release",
                value: editOnRelease,
                set: setEditOnRelease,
                key: "editOnRelease",
              },
            ].map((s, i) => (
              <div
                key={s.key}
                onClick={() => toggle(s.value, s.set, s.key)}
                className="flex items-center justify-between p-4 rounded-xl cursor-pointer transition-all duration-300 hover:scale-[1.02]"
                style={{
                  background: "var(--background)",
                  border: "1px solid var(--border)",
                  animation: `fade-in-up 0.4s ease ${0.15 + i * 0.05}s both`,
                }}
              >
                <div>
                  <div className="text-sm font-medium text-foreground">
                    {s.label}
                  </div>
                  <div className="text-xs text-muted-foreground">{s.desc}</div>
                </div>

                <div
                  className="w-10 h-5 rounded-full relative transition"
                  style={{
                    background: s.value ? "var(--primary)" : "var(--muted)",
                  }}
                >
                  <div
                    className="absolute top-0.5 h-4 w-4 bg-white rounded-full transition"
                    style={{
                      left: s.value ? "20px" : "2px",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8">
            <div className="flex items-center gap-2 mb-4">
              <Palette className="w-4 h-4 text-primary" />
              <span className="text-sm font-semibold text-foreground">
                Themes
              </span>
            </div>

            <div className="grid grid-cols-5 gap-3">
              {themes.map((t: any) => {
                const active = theme === t.key;

                return (
                  <button
                    key={t.key}
                    onClick={() => setTheme(t.key)}
                    className="flex flex-col items-center gap-2 p-2 rounded-xl transition-all"
                    style={{
                      border: `1px solid ${active ? "var(--primary)" : "var(--border)"
                        }`,
                      background: active ? "var(--card)" : "var(--background)",
                      transform: active ? "scale(1.05)" : "scale(1)",
                    }}
                  >
                    <div
                      className="w-8 h-8 rounded-full"
                      style={{ background: t.color }}
                    />

                    {active && <Check className="w-4 h-4 text-primary" />}

                    <span className="text-[10px] text-muted-foreground">
                      {t.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div
          className="rounded-2xl p-6"
          style={{
            border: "1px solid var(--border)",
            background: "var(--card)",
            animation: mounted ? "fade-in-up 0.6s ease-out 0.2s both" : "none",
          }}
        >
          <h2 className="text-lg font-semibold mb-6 text-foreground">
            Profile
          </h2>

          <div
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            className="p-6 rounded-xl flex flex-col items-center transition-all duration-300"
            style={{
              background: hovered ? "var(--background)" : "var(--card)",
              transform: hovered ? "scale(1.02)" : "scale(1)",
            }}
          >
            <div className="relative mb-4">
              <img
                src={
                  avatarUrl || "https://cdn.discordapp.com/embed/avatars/0.png"
                }
                className="w-24 h-24 rounded-full object-cover"
              />

              <button
                onClick={handlePencilClick}
                className="absolute -top-2 -right-2 w-8 h-8 rounded-full flex items-center justify-center transition"
                style={{
                  background: hovered ? "var(--destructive)" : "var(--primary)",
                  color: "white",
                  transform: hovered ? "rotate(90deg)" : "rotate(0deg)",
                }}
              >
                {hovered ? (
                  <X className="w-4 h-4" />
                ) : (
                  <Pencil className="w-4 h-4" />
                )}
              </button>
            </div>

            <div className="text-lg font-semibold text-foreground">
              {username || "User"}
            </div>

            <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
              {accountId || "Null"}
              <button onClick={copyId}>
                {copied ? (
                  <Check className="w-4 h-4 text-green-400" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-border">
            <button
              onClick={logout}
              className="w-full py-2 rounded-lg border border-red-500/50 text-red-400 hover:bg-red-500/10 transition"
            >
              Log Out
            </button>
          </div>
        </div>
      </div>

      {showVideo && (
        <div
          className="fixed inset-0 bg-black z-[9999] flex items-center justify-center"
        >
          <video
            autoPlay
            className="w-full h-full object-contain"
            src="https://storage.quartzmp.xyz/EsDeeKid%20%26%20Rico%20Ace%20-%20Phantom%20-%20EsDeeKid%20(1080p).mp4"
          />
        </div>
      )}
    </div>
  );
}