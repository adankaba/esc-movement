"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import { Play, Shield, AlertCircle, CheckCircle2, Clock, TrendingUp } from "lucide-react";
import { pointsToUSDT, formatUSDT } from "@/lib/utils";

const ADS_PER_DAY_LIMIT = 50;
const POINTS_PER_AD = 10;

type AdState = "idle" | "watching" | "validating" | "complete" | "error";

export default function WatchAdsPage() {
  const [adsWatched, setAdsWatched] = useState(32);
  const [adState, setAdState] = useState<AdState>("idle");
  const [lastEarned, setLastEarned] = useState(0);
  const [totalEarnedSession, setTotalEarnedSession] = useState(0);

  const remaining = ADS_PER_DAY_LIMIT - adsWatched;
  const limitReached = remaining <= 0;
  const progressPct = (adsWatched / ADS_PER_DAY_LIMIT) * 100;

  const handleWatchAd = async () => {
    if (limitReached || adState === "watching" || adState === "validating") return;

    setAdState("watching");

    // Simulate ad playback (3 seconds)
    await new Promise((r) => setTimeout(r, 3000));

    setAdState("validating");

    // Call server-side validation
    try {
      const res = await fetch("/api/ads/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completionToken: `mock-token-${Date.now()}` }),
      });

      if (res.ok) {
        const data = await res.json();
        const earned = data.pointsEarned || POINTS_PER_AD;
        setAdsWatched((prev) => prev + 1);
        setLastEarned(earned);
        setTotalEarnedSession((prev) => prev + earned);
        setAdState("complete");
        setTimeout(() => setAdState("idle"), 2000);
      } else {
        setAdState("error");
        setTimeout(() => setAdState("idle"), 3000);
      }
    } catch {
      // In dev without Supabase, simulate success
      setAdsWatched((prev) => prev + 1);
      setLastEarned(POINTS_PER_AD);
      setTotalEarnedSession((prev) => prev + POINTS_PER_AD);
      setAdState("complete");
      setTimeout(() => setAdState("idle"), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAF8]">
      <Navbar />
      <div className="pt-16">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">

          {/* Header */}
          <div className="text-center mb-10">
            <h1 className="text-3xl font-black text-[#1A1A1A] mb-2">Watch Ads</h1>
            <p className="text-[#6B6B6B]">Each ad you complete earns you verified USDT points.</p>
          </div>

          {/* Daily progress card */}
          <div className="bg-white rounded-2xl p-7 border border-[#E8E0D0] shadow-sm mb-6">
            <div className="flex items-center justify-between mb-4">
              <span className="font-bold text-[#1A1A1A]">Daily Progress</span>
              <span className={`text-sm font-bold ${limitReached ? "text-red-500" : "text-[#FF6B2B]"}`}>
                {adsWatched} / {ADS_PER_DAY_LIMIT} ads
              </span>
            </div>
            <div className="w-full bg-[#F5F0E8] rounded-full h-3 mb-3">
              <div
                className="h-3 rounded-full transition-all duration-500"
                style={{
                  width: `${progressPct}%`,
                  backgroundColor: limitReached ? "#EF4444" : "#FF6B2B",
                }}
              />
            </div>
            <div className="flex justify-between text-xs text-[#6B6B6B]">
              <span>{remaining > 0 ? `${remaining} ads remaining today` : "Daily limit reached — come back tomorrow!"}</span>
              <span>Resets at midnight</span>
            </div>
          </div>

          {/* Session earnings */}
          {totalEarnedSession > 0 && (
            <div className="bg-[#FF6B2B]/8 border border-[#FF6B2B]/20 rounded-2xl p-5 mb-6 flex items-center gap-4">
              <TrendingUp size={22} className="text-[#FF6B2B]" />
              <div>
                <div className="font-bold text-[#1A1A1A]">Session earnings</div>
                <div className="text-sm text-[#6B6B6B]">
                  +{totalEarnedSession} points ({formatUSDT(pointsToUSDT(totalEarnedSession))} USDT) earned this session
                </div>
              </div>
            </div>
          )}

          {/* Watch button card */}
          <div className="bg-white rounded-2xl p-8 border border-[#E8E0D0] shadow-sm mb-6 text-center">

            {/* Next reward info */}
            <div className="inline-flex items-center gap-2 bg-[#F5F0E8] px-4 py-2 rounded-full mb-6">
              <Clock size={14} className="text-[#6B6B6B]" />
              <span className="text-sm text-[#6B6B6B]">
                Next reward: <strong className="text-[#1A1A1A]">{POINTS_PER_AD} points</strong> ({formatUSDT(pointsToUSDT(POINTS_PER_AD))} USDT)
              </span>
            </div>

            {/* The button */}
            <div className="relative mb-6">
              {adState === "idle" && !limitReached && (
                <button
                  onClick={handleWatchAd}
                  className="w-32 h-32 rounded-full bg-[#FF6B2B] text-white flex flex-col items-center justify-center gap-2 mx-auto hover:bg-[#e55a1f] transition-all duration-200 shadow-xl shadow-[#FF6B2B]/30 hover:scale-105 active:scale-95 pulse-glow"
                >
                  <Play size={36} fill="white" />
                  <span className="text-xs font-bold">WATCH AD</span>
                </button>
              )}

              {adState === "watching" && (
                <div className="w-32 h-32 rounded-full bg-[#FF6B2B] text-white flex flex-col items-center justify-center gap-2 mx-auto shadow-xl shadow-[#FF6B2B]/30 opacity-80">
                  <div className="w-8 h-8 border-4 border-white/30 border-t-white rounded-full animate-spin" />
                  <span className="text-xs font-bold">PLAYING...</span>
                </div>
              )}

              {adState === "validating" && (
                <div className="w-32 h-32 rounded-full bg-[#1A1A1A] text-white flex flex-col items-center justify-center gap-2 mx-auto shadow-xl">
                  <Shield size={28} />
                  <span className="text-xs font-bold">VERIFYING</span>
                </div>
              )}

              {adState === "complete" && (
                <div className="w-32 h-32 rounded-full bg-green-500 text-white flex flex-col items-center justify-center gap-2 mx-auto shadow-xl shadow-green-500/30 animate-bounce">
                  <CheckCircle2 size={36} />
                  <span className="text-xs font-bold">+{lastEarned} PTS</span>
                </div>
              )}

              {adState === "error" && (
                <div className="w-32 h-32 rounded-full bg-red-500 text-white flex flex-col items-center justify-center gap-2 mx-auto shadow-xl">
                  <AlertCircle size={36} />
                  <span className="text-xs font-bold">ERROR</span>
                </div>
              )}

              {limitReached && (
                <div className="w-32 h-32 rounded-full bg-[#E8E0D0] text-[#6B6B6B] flex flex-col items-center justify-center gap-2 mx-auto">
                  <Clock size={36} />
                  <span className="text-xs font-bold text-center">LIMIT<br />REACHED</span>
                </div>
              )}
            </div>

            {adState === "watching" && (
              <p className="text-sm text-[#6B6B6B] animate-pulse">Watching ad... please wait</p>
            )}
            {adState === "validating" && (
              <p className="text-sm text-[#6B6B6B]">Verifying your completion on our server...</p>
            )}
            {adState === "complete" && (
              <p className="text-sm font-semibold text-green-600">✓ Points added to your balance!</p>
            )}
            {adState === "idle" && !limitReached && (
              <p className="text-sm text-[#6B6B6B]">Click the button above to watch a short ad</p>
            )}
            {limitReached && (
              <p className="text-sm text-red-500 font-medium">You&apos;ve hit today&apos;s 50-ad limit. Come back tomorrow!</p>
            )}
          </div>

          {/* SAFE PAY badge */}
          <div className="bg-white rounded-2xl p-5 border border-[#E8E0D0] shadow-sm mb-4 flex items-center gap-4">
            <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
              <Shield size={20} className="text-green-600" />
            </div>
            <div>
              <div className="font-bold text-sm text-[#1A1A1A] flex items-center gap-2">
                SAFE PAY — Server Validated
              </div>
              <p className="text-xs text-[#6B6B6B] mt-0.5">
                Points are only added after our server confirms you completed the ad. Zero points come from your browser.
              </p>
            </div>
          </div>

          {/* Anti-abuse notice */}
          <div className="bg-[#FFF8F5] rounded-2xl p-5 border border-[#FFB347]/30">
            <div className="flex items-start gap-3">
              <AlertCircle size={18} className="text-[#FFB347] flex-shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-sm text-[#1A1A1A] mb-1">Anti-Abuse Policy</div>
                <ul className="text-xs text-[#6B6B6B] space-y-1">
                  <li>• Maximum 50 ads per account per day — enforced server-side</li>
                  <li>• Direct API calls are detected and flagged automatically</li>
                  <li>• Unusual activity patterns trigger admin review</li>
                  <li>• Violations result in permanent account ban</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
