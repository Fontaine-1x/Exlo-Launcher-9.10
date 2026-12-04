"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { invoke } from "@tauri-apps/api/core";
import { useToast } from "../app/Error-Toast";
import { StarryBackground } from "../app/stars";

export function DonationsPage() {
  const [mounted, setMounted] = useState(false);
  const { showError, ToastElement } = useToast();

  useEffect(() => {
    setMounted(true);
  }, []);

  const handlePurchase = async (tier: string) => {
    try {
      if (tier === "PRIME") {
        await invoke("open_prime_donator");
      } else if (tier === "ELITE") {
        await invoke("open_elite_donator");
      } else if (tier === "PREMIUM") {
        await invoke("open_premium_donator");
      } else {
        showError("Invalid purchase tier");
      }
    } catch (e: any) {
      showError(e?.message || String(e) || "Failed to open purchase link");
    }
  };

  const tiers = [
    {
      title: "PRIME",
      price: "€4.99",
      desc: "OG Cosmetics + 3 Custom Pickaxes",
      features: [
        "OG Cosmetics",
        "2 Custom Pickaxes",
        "Discord Role",
        "Priority Queue",
      ],
      gradient: "from-emerald-500/20 to-teal-500/20",
      borderColor: "border-emerald-500/30",
      accentColor: "text-emerald-400",
      buttonClass:
        "bg-emerald-500/10 hover:bg-emerald-500/20 border-emerald-500/30 text-emerald-400",
    },
    {
      title: "ELITE",
      price: "€9.99",
      desc: "Full Locker Access",
      popular: true,
      features: [
        "Full Locker",
        "No Custom Cosmetics",
        "Discord Role",
        "Beta Testing Access",
      ],
      gradient: "from-violet-500/20 to-purple-500/20",
      borderColor: "border-violet-500/50",
      accentColor: "text-violet-400",
      buttonClass:
        "bg-violet-500 hover:bg-violet-600 text-white border-violet-500",
    },
    {
      title: "PREMIUM",
      price: "€19.99",
      desc: "Full Locker + Custom Cosmetics",
      features: [
        "All Cosmetics",
        "All Custom Cosmetics",
        "Discord Role",
        "Beta Testing Access",
      ],
      gradient: "from-amber-500/20 to-orange-500/20",
      borderColor: "border-amber-500/30",
      accentColor: "text-amber-400",
      buttonClass:
        "bg-amber-500/10 hover:bg-amber-500/20 border-amber-500/30 text-amber-400",
    },
  ];

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-background">
      <div className="relative z-10 p-8 md:p-16">
        <div className="mx-auto max-w-6xl">
          <div
            className="mb-16 text-center"
            style={{
              opacity: 0,
              animation: mounted
                ? "slide-up 1.2s cubic-bezier(0.22,1,0.36,1) forwards"
                : "none",
              animationFillMode: "forwards",
            }}
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-white/5 border border-white/10 px-4 py-1.5 mb-6">
              <span className="text-sm text-white/70">Support Development</span>
            </div>

            <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tight mb-4">
              Choose Your Plan
            </h1>

            <p className="text-white/60 max-w-lg mx-auto text-lg">
              Every donation keeps servers running and accelerates feature
              releases.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {tiers.map((tier, index) => {
              return (
                <div
                  key={tier.title}
                  className={`relative rounded-2xl border ${tier.borderColor} bg-gradient-to-b ${tier.gradient} backdrop-blur-md p-8 transition-all duration-500 hover:-translate-y-3 hover:scale-[1.03]`}
                  style={{
                    opacity: 0,
                    animation: mounted
                      ? `slide-up 1.2s cubic-bezier(0.22,1,0.36,1) forwards ${
                          index * 250
                        }ms`
                      : "none",
                    animationFillMode: "forwards",
                  }}
                >
                  {tier.popular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <span className="bg-primary text-white text-xs font-semibold px-3 py-1 rounded-full">
                        Most Popular
                      </span>
                    </div>
                  )}

                  <div className="mb-6">
                    <h3 className="text-xl font-semibold text-white tracking-wide">
                      {tier.title}
                    </h3>

                    <p className="text-white/50 text-sm mt-1">{tier.desc}</p>
                  </div>

                  <div className="mb-6">
                    <span className="text-4xl font-bold text-white">
                      {tier.price}
                    </span>
                    <span className="text-white/50 ml-1">/ one-time</span>
                  </div>

                  <ul className="space-y-3 mb-8">
                    {tier.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-center gap-3 text-sm text-white/70 transition-transform duration-300"
                      >
                        <Check
                          className={`h-4 w-4 ${tier.accentColor} shrink-0`}
                        />
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <button
                    onClick={() => handlePurchase(tier.title)}
                    className={`w-full rounded-xl border py-3.5 font-medium transition-all duration-300 active:scale-95 hover:scale-[1.04] ${tier.buttonClass}`}
                  >
                    Get {tier.title}
                  </button>
                </div>
              );
            })}
          </div>

          <div
            className="mt-16 text-center"
            style={{
              opacity: 0,
              animation: mounted
                ? "slide-up 1.4s cubic-bezier(0.22,1,0.36,1) forwards"
                : "none",
              animationFillMode: "forwards",
            }}
          ></div>
        </div>
        <StarryBackground />
      </div>

      {ToastElement}
    </div>
  );
}
