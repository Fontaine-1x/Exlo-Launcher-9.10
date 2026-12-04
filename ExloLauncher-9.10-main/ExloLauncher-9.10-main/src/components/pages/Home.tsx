"use client";

import { useApp } from "../app/App-context";
import { useState, useEffect, useRef, useCallback } from "react";
import { useToast } from "../app/Error-Toast";
import { invoke } from "@tauri-apps/api/core";

const RARITIES = {
  legendary: { label: "Legendary", badge: "#f59e0b", glow: "#fbbf24" },
  epic: { label: "Epic", badge: "#a78bfa", glow: "#c4b5fd" },
  rare: { label: "Rare", badge: "#60a5fa", glow: "#93c5fd" },
  uncommon: { label: "Uncommon", badge: "#4ade80", glow: "#86efac" },
  common: { label: "Common", badge: "#9ca3af", glow: "#d1d5db" },
};

type Rarity = keyof typeof RARITIES;

interface ShopItem {
  id: number;
  name: string;
  rarity: string;
  vbucks: number;
  icon: string;
  description: string;
}

interface NewsItem {
  id: number;
  title: string;
  image: string;
  date: string;
  author: string;
  description: string;
}

const MOCK_NEWS: NewsItem[] = [
  {
    id: 1,
    title: "EXLO OFFICIAL RELEASE",
    image: "https://exlo.site/trailer/release_banner.png",
    date: "2026-04-16",
    author: "Dash",
    description: `After major long development, Exlo is now officially *released*.
Experience a fully playable **Chapter 1 Season 9** project, designed to bring back OG features and improvements.
**Features:**
- Lategame Solo
- V-Bucks Per Kill and Win (150/50)
- Fully working Battle Pass
- Android support
- Daily rotating Item Shop
- Custom cosmetics
- Europe and North America Servers
- Moving while Healing!
**Will we see you playing Exlo?**
You can earn cosmetics by streaming and making videos about Exlo!`
  },
  {
    id: 2,
    title: "EXLO UPDATE #2",
    image: "https://exlo.site/trailer/android%20exlo.png",
    date: "2026-04-15",
    author: "Dash",
    description: `We have brought a new update to Exlo with a new device to play on and more!
## What's new?
- **Android Support**
We released Android to the public with the same features as **iOS** and **PC** (except for custom paks — this will be added later).
Head over to, press register, then install!
- **Fixed Bugs**
We have fixed lots of bugs, including crashes that needed attention.
We hope this gives you a better gaming experience.
If you need any help, head over to our support server in.`
  },
  {
    id: 3,
    title: "EXLO UPDATE #3",
    image: "https://exlo.site/trailer/Exlo%20banner%20Update%20%233.png",
    date: "2026-04-20",
    author: "Dash",
    description: `Everyone We have added our **best** update yet to Exlo!
## What did we add?
- **Multi Hosting**
  What Multi Hosting does is basically having 2 gameservers running, so if you die in 1 match that is running, you can queue up and 
  instantly go into another match. This works on both NA and EU! 
- **Mobile Builds**
  Mobile builds now include updated textures for your builds just like having performance mode on.
- **New Launcher v1.0.4**
  We added a new **UI** to the homepage and added **mobile builds** switch in the settings.
  Make sure to install it from the #downloads 
- **Updated backend**
We added **xmpp** that has gifting and playing with friends.
Gifting will be fixed between today and tomorrow!
Android should be fixed too!
- **Fresh New Gameserver**
lunar Made a fresh new **Gameserver** for us!
This will include features like:
* **BHE Build Fights** 
* **Duos Late Game Arena** with reviving ofc.
* **Moving battle bus**
* **Fixed inventory**
* **0 Crashes**
* **Low delay**
And many more!
*This is it for now stay tuned.*`
  }
];

function NewsDetailModal({ item, onClose }: { item: NewsItem; onClose: () => void }) {
  const formatted = new Date(item.date + "T00:00:00").toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const formatDescription = (text: string): string => {
    let formattedText = text;

    formattedText = formattedText.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
    formattedText = formattedText.replace(/__(.*?)__/g, "<strong>$1</strong>");
    formattedText = formattedText.replace(/\*(?!\*)(.*?)\*(?!\*)/g, "<em>$1</em>");
    formattedText = formattedText.replace(/_(.*?)_/g, "<em>$1</em>");
    formattedText = formattedText.replace(/^## (.*$)/gm, '<h2 style="font-size:18px;font-weight:700;margin:16px 0 8px;color:white;">$1</h2>');

    formattedText = formattedText
      .split("\n")
      .map((line) => {
        const trimmed = line.trim();
        if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
          return `<li style="margin: 6px 0; padding-left: 4px;">${trimmed.substring(2).trim()}</li>`;
        }
        if (/^\d+\.\s/.test(trimmed)) {
          return `<li style="margin: 6px 0; padding-left: 4px;">${trimmed.replace(/^\d+\.\s/, "")}</li>`;
        }
        return trimmed ? `<p style="margin: 14px 0;">${trimmed}</p>` : "<br>";
      })
      .join("");

    if (formattedText.includes("<li>")) {
      formattedText = formattedText.replace(
        /(<li>.*?<\/li>)+/gs,
        (match) => `<ul style="padding-left: 22px; margin: 12px 0; list-style-type: disc;">${match}</ul>`
      );
    }

    return formattedText;
  };

  return (
    <div
      onClick={(e) => e.target === e.currentTarget && onClose()}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        background: "rgba(10, 10, 15, 0.88)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          width: "min(680px, 94vw)",
          maxHeight: "94vh",
          background: "rgba(20, 20, 28, 0.95)",
          borderRadius: 24,
          overflow: "hidden",
          border: "1px solid var(--card-border)",
          boxShadow: "0 30px 90px rgba(0, 0, 0, 0.75)",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div style={{ position: "relative", height: 260, flexShrink: 0 }}>
          <img
            src={item.image}
            alt={item.title}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
          <div style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(to top, rgba(20,20,28,0.95) 35%, transparent 70%)"
          }} />
        </div>

        <div style={{ padding: "32px 36px", overflowY: "auto", flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18 }}>
            <span style={{ color: "var(--primary)", fontWeight: 700, fontSize: 14.5 }}>{item.author}</span>
            <span style={{ color: "rgba(255,255,255,0.3)" }}>•</span>
            <span style={{ color: "rgba(255,255,255,0.6)", fontSize: 14.5 }}>{formatted}</span>
          </div>

          <h2 style={{ fontSize: 28, fontWeight: 700, color: "white", marginBottom: 24, lineHeight: 1.2 }}>
            {item.title}
          </h2>

          <div
            style={{
              fontSize: 15.8,
              lineHeight: 1.85,
              color: "rgba(255,255,255,0.85)",
            }}
            dangerouslySetInnerHTML={{ __html: formatDescription(item.description) }}
          />
        </div>

        <div style={{ padding: "0 36px 32px", flexShrink: 0 }}>
          <button
            onClick={onClose}
            style={{
              width: "100%",
              padding: "15px",
              fontWeight: 600,
              fontSize: 15.5,
              borderRadius: 16,
              background: "rgba(255,255,255,0.08)",
              border: "1px solid var(--card-border)",
              color: "white",
              cursor: "pointer",
              transition: "all 0.25s cubic-bezier(0.22, 1, 0.36, 1)",
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.background = "rgba(255,255,255,0.12)";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.background = "rgba(255,255,255,0.08)";
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

function AllNewsModal({ news, onClose, onNewsClick }: {
  news: NewsItem[];
  onClose: () => void;
  onNewsClick: (item: NewsItem) => void;
}) {
  const formattedDate = (date: string) =>
    new Date(date + "T00:00:00").toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });

  return (
    <div
      onClick={(e) => e.target === e.currentTarget && onClose()}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        background: "rgba(10, 10, 15, 0.88)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        animation: "backdrop-in 0.2s ease-out",
      }}
    >
      <div
        style={{
          width: "min(860px, 94vw)",
          maxHeight: "90vh",
          background: "rgba(20, 20, 28, 0.95)",
          borderRadius: 24,
          overflow: "hidden",
          border: "1px solid var(--card-border)",
          boxShadow: "0 30px 90px rgba(0, 0, 0, 0.75)",
          animation: "fade-up 0.4s cubic-bezier(0.22, 1, 0.36, 1)",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            padding: "24px 32px",
            borderBottom: "1px solid var(--card-border)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <h2 style={{ fontSize: 24, fontWeight: 700, color: "white" }}>
            All News & Updates
          </h2>
          <button
            onClick={onClose}
            style={{
              width: 42,
              height: 42,
              borderRadius: "50%",
              background: "rgba(255,255,255,0.08)",
              border: "1px solid var(--card-border)",
              color: "white",
              fontSize: 20,
              cursor: "pointer",
            }}
          >
            ✕
          </button>
        </div>

        <div style={{ padding: 32, overflowY: "auto", flex: 1 }}>
          <div style={{ display: "grid", gap: 22 }}>
            {news.map((item, index) => (
              <div
                key={item.id}
                onClick={() => onNewsClick(item)}
                style={{
                  display: "flex",
                  gap: 26,
                  background: "rgba(255,255,255,0.03)",
                  borderRadius: 20,
                  overflow: "hidden",
                  border: "1px solid var(--card-border)",
                  cursor: "pointer",
                  animation: `fade-up 0.5s cubic-bezier(0.22, 1, 0.36, 1) ${index * 80}ms both`,
                  transition: "all 0.3s cubic-bezier(0.22, 1, 0.36, 1)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-4px)";
                  e.currentTarget.style.borderColor = "var(--primary)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.borderColor = "var(--card-border)";
                }}
              >
                <div style={{ width: 240, flexShrink: 0 }}>
                  <img
                    src={item.image}
                    alt={item.title}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                </div>
                <div
                  style={{
                    padding: "26px 28px 26px 0",
                    flex: 1,
                    minWidth: 0,
                  }}
                >
                  <div
                    style={{
                      fontSize: 13,
                      color: "rgba(255,255,255,0.55)",
                      marginBottom: 10,
                    }}
                  >
                    {formattedDate(item.date)} • {item.author}
                  </div>
                  <h3
                    style={{
                      fontSize: 21,
                      fontWeight: 700,
                      color: "white",
                      marginBottom: 14,
                      lineHeight: 1.3,
                    }}
                  >
                    {item.title}
                  </h3>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function NewsCard({ item, onClick }: { item: NewsItem; onClick: () => void }) {
  const [hovered, setHovered] = useState(false);
  const formatted = new Date(item.date + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" });

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: "relative",
        borderRadius: 20,
        overflow: "hidden",
        border: `1px solid ${hovered ? "var(--primary)" : "var(--card-border)"}`,
        cursor: "pointer",
        height: "100%",
        transition: "all 0.4s cubic-bezier(0.22, 1, 0.36, 1)",
        transform: hovered ? "translateY(-4px)" : "none",
        boxShadow: hovered ? "0 15px 30px rgba(0,0,0,0.4)" : "none",
      }}
    >
      <img
        src={item.image}
        alt={item.title}
        style={{ width: "100%", height: "100%", objectFit: "cover", filter: hovered ? "brightness(0.45)" : "brightness(0.6)", transition: "filter 0.5s ease" }}
      />
      <div style={{ position: "absolute", inset: 0 }} />

      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "16px 18px" }}>
        <div style={{ fontSize: 12, color: "rgba(255,255,255,0.65)", marginBottom: 4 }}>{formatted} • {item.author}</div>
        <h3 style={{ fontSize: 16, fontWeight: 600, color: "white", lineHeight: 1.35 }}>{item.title}</h3>
      </div>
    </div>
  );
}

function AllShopModal({ skins, onClose }: {
  skins: ShopItem[];
  onClose: () => void;
}) {
  return (
    <div
      onClick={(e) => e.target === e.currentTarget && onClose()}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        background: "rgba(10, 10, 15, 0.88)",
        backdropFilter: "blur(12px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        animation: "backdrop-in 0.2s ease-out",
      }}
    >
      <div
        style={{
          width: "min(1200px, 96vw)",
          maxHeight: "90vh",
          background: "rgba(20, 20, 28, 0.95)",
          borderRadius: 24,
          overflow: "hidden",
          border: "1px solid var(--card-border)",
          boxShadow: "0 30px 90px rgba(0, 0, 0, 0.75)",
          animation: "fade-up 0.4s cubic-bezier(0.22, 1, 0.36, 1)",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            padding: "24px 32px",
            borderBottom: "1px solid var(--card-border)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 700, color: "white", margin: 0 }}>
              Item Shop
            </h2>
            <p style={{ fontSize: 14, color: "rgba(255,255,255,0.6)", margin: "4px 0 0" }}>
              {skins.length} items available
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              width: 42,
              height: 42,
              borderRadius: "50%",
              background: "rgba(255,255,255,0.08)",
              border: "1px solid var(--card-border)",
              color: "white",
              fontSize: 20,
              cursor: "pointer",
            }}
          >
            ✕
          </button>
        </div>

        <div style={{ padding: 32, overflowY: "auto", flex: 1 }}>
          {skins.length > 0 ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 20 }}>
              {skins.map((item, index) => {
                const itemRarityKey = (Object.keys(RARITIES).find((key) => item.rarity.toLowerCase().includes(key)) as Rarity) || "common";
                const itemRarity = RARITIES[itemRarityKey];

                return (
                  <div
                    key={item.id}
                    style={{
                      background: "var(--background)",
                      border: `1px solid var(--card-border)`,
                      borderRadius: 20,
                      overflow: "hidden",
                      cursor: "pointer",
                      transition: "all 0.3s ease",
                      animation: `fade-up 0.5s cubic-bezier(0.22, 1, 0.36, 1) ${index * 30}ms both`,
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = "translateY(-4px)";
                      e.currentTarget.style.borderColor = itemRarity.badge;
                      e.currentTarget.style.boxShadow = `0 12px 30px ${itemRarity.glow}25`;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.borderColor = "var(--card-border)";
                      e.currentTarget.style.boxShadow = "none";
                    }}
                  >
                    <div style={{ position: "relative", paddingTop: "80%", background: `linear-gradient(135deg, ${itemRarity.glow}12, ${itemRarity.badge}06)` }}>
                      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", padding: "12px" }}>
                        <img
                          src={item.icon}
                          alt={item.name}
                          style={{
                            maxHeight: "75%",
                            maxWidth: "75%",
                            objectFit: "contain",
                            filter: "drop-shadow(0 6px 12px rgba(0,0,0,0.4))",
                          }}
                        />
                      </div>
                      <div style={{ position: "absolute", top: 10, right: 10, background: itemRarity.badge, color: "white", fontSize: 10, fontWeight: 700, padding: "3px 8px", borderRadius: 8, letterSpacing: "0.5px" }}>
                        {itemRarity.label}
                      </div>
                    </div>

                    <div style={{ padding: "16px" }}>
                      <h4 style={{ fontSize: 15, fontWeight: 700, color: "white", marginBottom: 6, lineHeight: 1.3 }}>{item.name}</h4>
                      <p style={{ color: "rgba(255,255,255,0.65)", fontSize: 12, lineHeight: 1.4, marginBottom: 12, display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                        {item.description}
                      </p>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                          <img src="https://storage.quartzmp.xyz/K8NlPp.png" style={{ width: 16 }} alt="vbucks" />
                          <span style={{ fontSize: 14, fontWeight: 700, color: "white" }}>{item.vbucks.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "300px", color: "rgba(255,255,255,0.4)" }}>
              Loading shop items...
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function HomePage() {
  const { username, avatarUrl, stats } = useApp();
  const { showError } = useToast();

  const [skins, setSkins] = useState<ShopItem[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);
  const [showAllNews, setShowAllNews] = useState(false);
  const [showFullShop, setShowFullShop] = useState(false);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    invoke("fetch_shop")
      .then((res: any) => {
        if (res?.items?.length) setSkins(res.items);
      })
      .catch((err) => showError(err?.message || "Failed to load shop"));
  }, [showError]);

  const skin = skins[activeIndex] || null;
  const rarityKey = (Object.keys(RARITIES).find((key) => skin?.rarity.toLowerCase().includes(key)) as Rarity) || "common";
  const rarity = RARITIES[rarityKey];

  const latestNews = [...MOCK_NEWS].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const goTo = (idx: number) => setActiveIndex(idx);

  const next = useCallback(() => {
    if (skins.length === 0) return;
    setActiveIndex((prev) => (prev + 1) % skins.length);
  }, [skins.length]);

  useEffect(() => {
    if (skins.length <= 1) return;
    intervalRef.current = setInterval(next, 4200);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [next, skins.length]);

  return (
    <>
      {trailerOpen && (
        <div onClick={() => setTrailerOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 9999, background: "rgba(0,0,0,0.9)", backdropFilter: "blur(12px)", display: "flex", alignItems: "center", justifyContent: "center", animation: "backdrop-in 0.2s ease-out" }}>
          <div style={{ width: "min(920px, 96vw)", borderRadius: 24, overflow: "hidden", animation: "trailer-pop 0.4s cubic-bezier(0.22, 1, 0.36, 1)" }}>
            <button onClick={() => setTrailerOpen(false)} style={{ position: "absolute", top: 20, right: 20, zIndex: 10, background: "rgba(0,0,0,0.6)", color: "white", border: "none", width: 44, height: 44, borderRadius: "50%", fontSize: 20, cursor: "pointer" }}>✕</button>
            <video src="https://exlo.site/trailer/Project%20Exlo%20Trailer.mp4" controls autoPlay style={{ width: "100%", display: "block" }} />
          </div>
        </div>
      )}

      {selectedNews && <NewsDetailModal item={selectedNews} onClose={() => setSelectedNews(null)} />}
      {showAllNews && (
        <AllNewsModal
          news={MOCK_NEWS}
          onClose={() => setShowAllNews(false)}
          onNewsClick={(item) => {
            setShowAllNews(false);
            setSelectedNews(item);
          }}
        />
      )}
      {showFullShop && (
        <AllShopModal
          skins={skins}
          onClose={() => setShowFullShop(false)}
        />
      )}

      <div className="flex flex-col gap-5 px-8 py-7 max-w-7xl mx-auto" style={{ animation: "fade-in-up 0.7s ease-out", minHeight: "100vh" }}>
        <div style={{ background: "var(--background)", border: "1px solid var(--card-border)", borderRadius: 20, padding: "14px 22px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div className="relative">
              <img src={avatarUrl} alt="Profile" style={{ width: 48, height: 48, borderRadius: 12, objectFit: "cover", border: "2px solid var(--primary)" }} />
              <div style={{ position: "absolute", bottom: -2, right: -2, background: "var(--primary)", color: "black", fontSize: 9, fontWeight: 700, padding: "1px 7px", borderRadius: 9999 }}>Lv {stats.level}</div>
            </div>
            <div>
              <div style={{ fontSize: 11.5, color: "rgba(255,255,255,0.45)" }}>Welcome back,</div>
              <div style={{ fontSize: 19.5, fontWeight: 700, color: "white" }}>{username}</div>
            </div>
          </div>

          <div style={{ display: "flex", gap: 8 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 7, background: "rgba(255,255,255,0.04)", border: "1px solid var(--card-border)", padding: "7px 14px", borderRadius: 12 }}>
              <img src="https://storage.quartzmp.xyz/K8NlPp.png" style={{ width: 18 }} alt="vbucks" />
              <span style={{ fontWeight: 600, fontSize: 14.5 }}>{stats.vbucks.toLocaleString()}</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 7, background: "rgba(255,255,255,0.04)", border: "1px solid var(--card-border)", padding: "7px 14px", borderRadius: 12 }}>
              <img src="https://storage.quartzmp.xyz/0sWevD.png" style={{ width: 18 }} alt="arena" />
              <span style={{ fontWeight: 600, fontSize: 14.5 }}>{stats.arenaPoints.toLocaleString()}</span>
            </div>
          </div>
        </div>

        <div style={{ height: 340, borderRadius: 22, overflow: "hidden", position: "relative", border: "1px solid var(--card-border)" }}>          <img src="https://exlo.site/trailer/fortnite-high-tech-1.webp" alt="Season" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", filter: "brightness(0.45)" }} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.4) 100%)" }} />

          <div style={{ position: "absolute", inset: 0, padding: "32px 40px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
            <h1 style={{ fontSize: 42, fontWeight: 800, color: "white", lineHeight: 1.05, marginBottom: 12 }}>Exlo: Chapter 1 Season 9</h1>
            <p style={{ maxWidth: 520, color: "rgba(255,255,255,0.75)", fontSize: 16.5 }}>Experience Chapter 1 Season 9 again with Exlo, featuring Custom Cosmetics and Lategame Arena.</p>

            <button
              onClick={() => setTrailerOpen(true)}
              style={{
                marginTop: 24,
                alignSelf: "flex-start",
                background: "var(--primary)",
                color: "black",
                fontWeight: 700,
                padding: "14px 34px",
                fontSize: 16.5,
                borderRadius: 14,
                display: "flex",
                alignItems: "center",
                gap: 7,
                cursor: "pointer",
                border: "none",
              }}
            > 
              Watch Trailer
            </button>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "0.9fr 1.1fr", gap: 14 }}>
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <h3 style={{ fontSize: 17.5, fontWeight: 600, color: "white" }}>News & Updates</h3>
              <button onClick={() => setShowAllNews(true)} style={{ fontSize: 12.5, fontWeight: 600, color: "var(--primary)", background: "none", border: "none", cursor: "pointer" }}>View All</button>
            </div>

            <div style={{ display: "grid", gap: 12, gridTemplateRows: "repeat(2, 100px)" }}>
              {latestNews.slice(0, 2).map((item, index) => (
                <div key={item.id} style={{ height: "100%", animation: `fade-up 0.6s cubic-bezier(0.22, 1, 0.36, 1) ${index * 80}ms both` }}>
                  <NewsCard item={item} onClick={() => setSelectedNews(item)} />
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <h3 style={{ fontSize: 17.5, fontWeight: 600, color: "white" }}>Item Shop</h3>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <div style={{ display: "flex", gap: 4 }}>
                  {skins.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => goTo(i)}
                      style={{
                        height: 5,
                        width: i === activeIndex ? 26 : 5,
                        borderRadius: 9999,
                        background: i === activeIndex ? rarity.badge : "rgba(255,255,255,0.25)",
                        transition: "width 0.35s cubic-bezier(0.4, 0, 0.2, 1)",
                        border: "none",
                        cursor: "pointer",
                      }}
                    />
                  ))}
                </div>
                <button
                  onClick={() => setShowFullShop(true)}
                  style={{
                    fontSize: 12.5,
                    fontWeight: 600,
                    color: "var(--primary)",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    padding: "4px 8px",
                    borderRadius: 6,
                    transition: "background 0.2s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "rgba(255,255,255,0.05)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "none";
                  }}
                >
                  View All
                </button>
              </div>
            </div>

            <div
              style={{
                flex: 1,
                borderRadius: 22,
                overflow: "hidden",
                position: "relative",
                background: "var(--background)",
                border: "1px solid var(--card-border)",
                height: "100%",
                cursor: "pointer",
              }}
              onClick={() => setShowFullShop(true)}
            >
              {skin ? (
                <>
                  <div style={{ position: "absolute", inset: 0, background: `linear-gradient(135deg, ${rarity.glow}08, ${rarity.badge}05)` }} />

                  <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", padding: "20px 28px" }}>
                    <img
                      src={skin.icon}
                      alt={skin.name}
                      style={{
                        maxHeight: "75%",
                        maxWidth: "75%",
                        objectFit: "contain",
                        filter: "drop-shadow(0 20px 30px rgba(0,0,0,0.7))",
                      }}
                    />
                  </div>

                  <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "20px", background: "linear-gradient(transparent, var(--background) 35%)" }}>
                    <div style={{ color: rarity.badge, fontSize: 10.5, fontWeight: 700, letterSpacing: "0.8px", marginBottom: 4 }}>{rarity.label.toUpperCase()}</div>
                    <h2 style={{ fontSize: 21, fontWeight: 800, color: "white", marginBottom: 5 }}>{skin.name}</h2>
                    <p style={{ color: "rgba(255,255,255,0.65)", fontSize: 13, lineHeight: 1.45, marginBottom: 10, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", textOverflow: "ellipsis" }}>{skin.description}</p>

                    <div style={{ display: "inline-flex", alignItems: "center", gap: 7, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", padding: "6px 14px", borderRadius: 11 }}>
                      <img src="https://storage.quartzmp.xyz/K8NlPp.png" style={{ width: 18 }} alt="vbucks" />
                      <span style={{ fontSize: 17.5, fontWeight: 700 }}>{skin.vbucks.toLocaleString()}</span>
                    </div>
                  </div>
                </>
              ) : (
                <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "rgba(255,255,255,0.4)" }}>Loading featured items...</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}