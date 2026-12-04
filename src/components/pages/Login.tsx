"use client";

import { useState } from "react";
import { useApp } from "../app/App-context";
import { invoke } from "@tauri-apps/api/core";
import { onOpenUrl } from "@tauri-apps/plugin-deep-link";
import { listen } from "@tauri-apps/api/event";
import { useToast } from "../app/Error-Toast";
import { FaDiscord } from "react-icons/fa";
import { StarryBackground } from "../app/stars";

export function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const { showError } = useToast();

  const {
    login,
    setCurrentPage,
    setEmail,
    setAccountId,
    setPassword,
    setStats,
    setAvatarUrl,
    setUsername,
  } = useApp();

  onOpenUrl((urls: string[]) => {
    urls.forEach((url) => {
      if (!url.startsWith("exlo://")) return;
      handleDeepLink(url);
    });
  });

  listen("deep-link", (event: any) => {
    const url = event.payload as string;
    if (!url.startsWith("exlo://")) return;
    handleDeepLink(url);
  });

  async function handleDeepLink(url: string) {
    let token = url.replace("exlo://", "");

    if (token.endsWith("/")) token = token.slice(0, -1);

    try {
      const base64 = token.split(".")[1];
      const payload = JSON.parse(atob(base64));

      if (!payload.email || !payload.password) return;

      setEmail(payload.email);
      setPassword(payload.password);
      setUsername(payload.username);

      const avatar = `https://cdn.discordapp.com/avatars/${payload.discordId}/${payload.avatar}.png?size=128`;
      setAvatarUrl(avatar);

      const user: any = await invoke("fetch_user", {
        username: payload.username,
      });

      setAccountId(user.accountId);

      setStats({
        level: 1,
        vbucks: user.vbucks,
        arenaPoints: user.arenahype,
      });

      setIsVisible(false);

      setTimeout(() => {
        login();
        setCurrentPage("home");
      }, 400);
    } catch (e) {
      showError((e as Error).message || "Failed to process login link");
      setIsLoading(false);
    }
  }

  const handleLogin = async () => {
    setIsLoading(true);

    try {
      await invoke("discord_auth");
    } catch (err) {
      showError((err as Error).message || "Failed to start Discord login");
      setIsLoading(false);
    }
  };

  return (
    <div
      className={`fixed inset-0 z-40 flex items-center justify-center p-6 transition-opacity duration-500 ${
        !isVisible ? "opacity-0 pointer-events-none" : ""
      }`}
      style={{ background: "var(--background)" }}
    >
      <div
        className="w-full max-w-md rounded-2xl overflow-hidden flex items-center justify-center"
        style={{
          height: 265,
          border: "1px solid var(--border)",
          background: "var(--card)",
          boxShadow: "0 20px 60px rgba(0,0,0,0.35)",
          animation: "fade-in-up 0.5s ease-out",
        }}
      >
        <div className="p-10 flex flex-col justify-center">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2 text-foreground">
              Welcome to Exlo
            </h1>
            <p className="text-muted-foreground">
              Sign in with Discord to continue
            </p>
          </div>

          <div className="space-y-6">
            <button
              onClick={handleLogin}
              disabled={isLoading}
              className="w-full h-12 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all duration-200"
              style={{
                background: "#5865F2",
                color: "white",
              }}
              onMouseEnter={(e) => {
                if (!isLoading) {
                  e.currentTarget.style.transform = "scale(1.02)";
                  e.currentTarget.style.filter = "brightness(1.1)";
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "scale(1)";
                e.currentTarget.style.filter = "brightness(1)";
              }}
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Connecting...
                </>
              ) : (
                <>
                  <FaDiscord className="text-lg" />
                  Continue with Discord
                </>
              )}
            </button>
          </div>
        </div>
      </div>
      <StarryBackground />
    </div>
  );
}
