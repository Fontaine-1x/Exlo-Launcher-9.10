"use client";

import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { useToast } from "../app/Error-Toast";
import { Trophy, ChevronLeft, ChevronRight } from "lucide-react";

type Player = {
  name: string;
  handle: string;
  points: number;
  pfp: string;
};

const ArenaIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <img src="https://storage.quartzmp.xyz/0sWevD.png" className={className} />
);

export function LeaderboardPage() {
  const [players, setPlayers] = useState<Player[]>([]);
  const { showError, ToastElement } = useToast();

  useEffect(() => {
    invoke("fetch_leaderboard")
      .then((res: any) => {
        try {
          if (!res?.leaderboard) {
            showError("Invalid leaderboard response");
            return;
          }

          const mapped = res.leaderboard.map((p: any) => ({
            name: p.username,
            handle: `@${p.username.toLowerCase()}`,
            points: p.hype,
            pfp:
              p.discordAvatar ||
              `https://cdn.discordapp.com/embed/avatars/0.png`,
          }));

          setPlayers(mapped);
        } catch (err: any) {
          showError(
            err?.message || String(err) || "Failed to process leaderboard",
          );
        }
      })
      .catch((err: any) => {
        showError(err?.message || String(err) || "Failed to fetch leaderboard");
      });
  }, [showError]);

  const top3 = players.slice(0, 3);
  const remaining = players.slice(3);

  const perPage = 10;
  const [page, setPage] = useState(0);
  const maxPage = Math.max(Math.ceil(remaining.length / perPage) - 1, 0);

  const pageData = remaining.slice(page * perPage, page * perPage + perPage);

  if (players.length < 3) return <>{ToastElement}</>;

  const podiumOrder = [1, 0, 2];

  return (
    <div className="flex-1 overflow-auto p-6 text-foreground">
      <div className="mb-8 animate-[fade-in-up_0.6s_ease]">
        <h1 className="text-2xl font-bold flex items-center gap-3">
          <Trophy className="w-6 h-6 text-primary" />
          Arena Leaderboard
        </h1>
        <p className="text-muted-foreground">
          Top players ranked by Arena Hype
        </p>
      </div>

      <div className="rounded-2xl p-6 mb-6 backdrop-blur-xl bg-white/5 border border-border/50 animate-[fade-in-up_0.7s_ease]">
        <div className="flex items-end justify-center gap-6 h-64">
          {podiumOrder.map((index, i) => {
            const player = top3[index];
            const isFirst = index === 0;

            return (
              <div
                key={player.name}
                className={`flex flex-col items-center ${
                  isFirst ? "order-2" : index === 1 ? "order-1" : "order-3"
                } animate-[fade-in-up_0.6s_ease]`}
                style={{ animationDelay: `${0.2 + i * 0.15}s` }}
              >
                <div
                  className="w-20 h-20 overflow-hidden rounded-full flex items-center justify-center transition-transform duration-300"
                  style={{
                    borderColor: isFirst
                      ? "#facc15"
                      : index === 1
                        ? "#9ca3af"
                        : "#fb923c",
                    animationDelay: `${i * 0.3}s`,
                  }}
                >
                  <img
                    src={player.pfp}
                    alt={player.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <span
                  className={`font-semibold ${isFirst ? "text-lg" : "text-sm"}`}
                  style={{ opacity: isFirst ? 1 : 0.85 }}
                >
                  {player.name}
                </span>

                <span
                  className="text-sm text-muted-foreground mb-3"
                  style={{ opacity: isFirst ? 1 : 0.7 }}
                >
                  {player.points.toLocaleString()} Hype
                </span>

                <div
                  className={`w-24 rounded-t-xl flex items-center justify-center transition-transform duration-300 ${
                    isFirst ? "h-32" : "h-16"
                  }`}
                  style={{
                    background: isFirst
                      ? "linear-gradient(180deg, rgba(250,204,21,0.4), transparent)"
                      : index === 1
                        ? "linear-gradient(180deg, rgba(156,163,175,0.4), transparent)"
                        : "linear-gradient(180deg, rgba(251,146,60,0.4), transparent)",
                    border: "1px solid rgba(255,255,255,0.1)",
                  }}
                >
                  <div className="flex items-center gap-1">
                    <Trophy
                      className={`w-5 h-5 ${
                        isFirst
                          ? "text-yellow-400"
                          : index === 1
                            ? "text-gray-400"
                            : "text-orange-400"
                      }`}
                    />
                    <span className="text-xl font-bold">#{index + 1}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl overflow-hidden backdrop-blur-xl bg-white/5 border border-border/50 animate-[fade-in-up_0.8s_ease]">
        {pageData.map((player, index) => (
          <div
            key={player.name + index}
            className="flex items-center gap-4 p-4 hover:bg-white/5 transition-all duration-300 hover:scale-[1.01]"
            style={{
              animation: "fade-in-up 0.4s ease forwards",
              animationDelay: `${0.3 + index * 0.05}s`,
              opacity: 0,
            }}
          >
            <div className="w-12 text-center text-muted-foreground font-semibold">
              #{index + 4 + page * perPage}
            </div>

            <div className="w-12 h-12 rounded-full overflow-hidden border border-border/50">
              <img src={player.pfp} className="w-full h-full object-cover" />
            </div>

            <div className="flex-1">
              <div className="font-medium">{player.name}</div>
              <div className="text-sm text-muted-foreground">
                {player.handle}
              </div>
            </div>

            <div className="flex items-center gap-2 font-semibold">
              <ArenaIcon />
              {player.points.toLocaleString()}
            </div>
          </div>
        ))}

        <div className="p-4 border-t border-border/50 flex items-center justify-between">
          <button
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 transition-all duration-200 hover:scale-105 disabled:opacity-40"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </button>

          <span className="text-sm text-muted-foreground">
            Page {page + 1} of {maxPage + 1}
          </span>

          <button
            onClick={() => setPage((p) => Math.min(maxPage, p + 1))}
            disabled={page === maxPage}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 transition-all duration-200 hover:scale-105 disabled:opacity-40"
          >
            Next
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {ToastElement}
    </div>
  );
}
