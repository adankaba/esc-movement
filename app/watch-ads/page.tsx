"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { getTier, pointsToUSDT, formatUSDT } from "@/lib/utils";
import {
  ShieldCheck, Play, CheckCircle2, Loader2,
  AlertTriangle, TrendingUp, Zap, Lock,
} from "lucide-react";

const ADS_PER_DAY = 50;
const POINTS_PER_AD = 10;
const AD_DURATION_MS = 5000; // 5s watch
const VALIDATE_MS    = 1500; // 1.5s "validating"

type WatchState = "idle" | "watching" | "validating" | "complete" | "limitReached";

function ProgressRing({ pct }: { pct: number }) {
  const r = 54;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - pct / 100);
  return (
    <svg width={128} height={128} className="rotate-[-90deg]">
      <circle cx={64} cy={64} r={r} fill="none" stroke="#F5F0E8" strokeWidth={10} />
      <circle
        cx={64} cy={64} r={r} fill="none"
        stroke="#FF6B2B" strokeWidth={10}
        strokeLinecap="round"
        strokeDasharray={circ}
        strokeDashoffset={offset}
        style={{ transition: "stroke-dashoffset 0.6s ease" }}
      />
    </svg>
  );
}

export default function WatchAdsPage() {
  const { user, isSignedIn } = useAuth();
  const router = useRouter();

  const [watched, setWatched]         = useState(32); // mock: 32 watched today
  const [state, setState]             = useState<WatchState>("idle");
  const [countdown, setCountdown]     = useState(0);
  const [earned, setEarned]           = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!isSignedIn) router.replace("/login");
  }, [isSignedIn, router]);

  useEffect(() => {
    if (watched >= ADS_PER_DAY) setState("limitReached");
  }, [watched]);

  useEffect(() => () => { if (timerRef.current) clearInterval(timerRef.current); }, []);

  if (!isSignedIn || !user) return null;

  const tier        = getTier(user.groupSize ?? 0);
  const remaining   = Math.max(0, ADS_PER_DAY - watched);
  const progress    = Math.min((watched / ADS_PER_DAY) * 100, 100);
  const nextReward  = POINTS_PER_AD;
  const nextUSDT    = formatUSDT(pointsToUSDT(nextReward));
  const totalEarned = watched * POINTS_PER_AD;

  const startWatch = () => {
    if (state !== "idle" || watched >= ADS_PER_DAY) return;

    setState("watching");
    let secs = Math.ceil(AD_DURATION_MS / 1000);
    setCountdown(secs);

    timerRef.current = setInterval(() => {
      secs -= 1;
      setCountdown(secs);
      if (secs <= 0) {
        clearInterval(timerRef.current!);
        setState("validating");
        setTimeout(() => {
          setWatched((w) => {
            const next = w + 1;
            if (next >= ADS_PER_DAY) setState("limitReached");
            else setState("complete");
            return next;
          });
          setEarned((e) => e + POINTS_PER_AD);
          setTimeout(() => setState((s) => s === "complete" ? "idle" : s), 2200);
        }, VALIDATE_MS);
      }
    }, 1000);
  };

  const btnLabel = () => {
    if (state === "watching")   return `Watching… ${countdown}s`;
    if (state === "validating") return "Validating…";
    if (state === "complete")   return `+${POINTS_PER_AD} pts earned!`;
    if (state === "limitReached") return "Daily limit reached";
    return "Watch Ad";
  };

  const btnIcon = () => {
    if (state === "watching")   return <Loader2 size={20} className="animate-spin" />;
    if (state === "validating") return <Loader2 size={20} className="animate-spin" />;
    if (state === "complete")   return <CheckCircle2 size={20} />;
    if (state === "limitReached") return <Lock size={20} />;
    return <Play size={20} fill="white" />;
  };

  const btnDisabled = state !== "idle";
  const btnClass = [
    "w-full flex items-center justify-center gap-2.5 font-bold py-4 rounded-2xl text-base transition-all duration-200",
    state === "complete"
      ? "bg-green-500 text-white"
      : state === "limitReached"
      ? "bg-[#E8E0D0] text-[#6B6B6B] cursor-not-allowed"
      : state !== "idle"
      ? "bg-[#FF6B2B]/70 text-white cursor-not-allowed"
      : "bg-[#FF6B2B] text-white hover:bg-[#e55a1f] active:scale-[0.98] pulse-btn",
  ].join(" ");

  return (
    <div className="min-h-screen bg-[#FAFAF8]">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-black text-[#1A1A1A]">Watch Ads</h1>
          <p className="text-[#6B6B6B] mt-1">Earn {POINTS_PER_AD} points per ad — up to {ADS_PER_DAY} ads daily.</p>
        </div>

        {/* Daily progress card */}
        <div className="bg-white rounded-2xl p-6 border border-[#E8E0D0] shadow-sm mb-6">
          <div className="flex items-center gap-6">
            {/* Ring */}
            <div className="relative shrink-0">
              <ProgressRing pct={progress} />
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-black text-[#1A1A1A]">{watched}</span>
                <span className="text-xs text-[#6B6B6B] font-medium">/ {ADS_PER_DAY}</span>
              </div>
            </div>

            {/* Stats */}
            <div className="flex-1 min-w-0">
              <h2 className="font-bold text-[#1A1A1A] mb-3">Today&apos;s Progress</h2>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#F5F0E8] rounded-xl p-3">
                  <div className="text-xs text-[#6B6B6B] mb-0.5">Remaining</div>
                  <div className="font-black text-[#FF6B2B] text-lg">{remaining}</div>
                  <div className="text-xs text-[#6B6B6B]">ads left</div>
                </div>
                <div className="bg-[#F5F0E8] rounded-xl p-3">
                  <div className="text-xs text-[#6B6B6B] mb-0.5">Earned today</div>
                  <div className="font-black text-[#1A1A1A] text-lg">{totalEarned.toLocaleString()}</div>
                  <div className="text-xs text-[#6B6B6B]">{formatUSDT(pointsToUSDT(totalEarned))} USDT</div>
                </div>
              </div>
            </div>
          </div>

          {/* Progress bar */}
          <div className="mt-5">
            <div className="flex justify-between text-xs text-[#6B6B6B] mb-1.5">
              <span>{watched} watched</span>
              <span>{remaining} remaining</span>
            </div>
            <div className="w-full bg-[#F5F0E8] rounded-full h-2.5">
              <div
                className="h-2.5 rounded-full bg-[#FF6B2B] transition-all duration-700"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Watch button card */}
        <div className="bg-white rounded-2xl p-6 border border-[#E8E0D0] shadow-sm mb-6">

          {/* Next reward */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="text-sm text-[#6B6B6B] mb-0.5">Next reward</div>
              <div className="text-3xl font-black text-[#1A1A1A]">+{nextReward} pts</div>
              <div className="text-sm font-semibold text-[#FF6B2B]">{nextUSDT} USDT</div>
            </div>
            {/* SAFE PAY badge */}
            <div className="flex flex-col items-center gap-1.5">
              <div className="w-14 h-14 bg-green-50 border-2 border-green-200 rounded-2xl flex items-center justify-center">
                <ShieldCheck size={28} className="text-green-600" />
              </div>
              <span className="text-[10px] font-bold text-green-600 tracking-wide">SAFE PAY</span>
            </div>
          </div>

          {/* Earnings this session */}
          {earned > 0 && (
            <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-xl px-4 py-3 mb-4">
              <TrendingUp size={16} className="text-green-600 shrink-0" />
              <span className="text-sm font-semibold text-green-700">
                +{earned} pts earned this session ({formatUSDT(pointsToUSDT(earned))} USDT)
              </span>
            </div>
          )}

          {/* CTA button */}
          <button
            onClick={startWatch}
            disabled={btnDisabled}
            className={btnClass}
          >
            {btnIcon()}
            {btnLabel()}
          </button>

          {/* SAFE PAY explanation */}
          <p className="text-xs text-center text-[#6B6B6B] mt-3">
            Every ad is server-validated before points are awarded. No skipping, no cheating.
          </p>
        </div>

        {/* Tier unlock — surveys */}
        {(tier.name === "Leader" || tier.name === "Elite" || tier.name === "Legend") && (
          <div className="bg-gradient-to-r from-[#FF6B2B]/10 to-[#FFB347]/10 border border-[#FF6B2B]/30 rounded-2xl p-5 mb-6 flex items-start gap-4">
            <div className="w-10 h-10 bg-[#FF6B2B] rounded-xl flex items-center justify-center shrink-0">
              <Zap size={18} color="white" fill="white" />
            </div>
            <div>
              <div className="font-bold text-[#1A1A1A] mb-0.5">{tier.name} Perk Unlocked</div>
              <div className="text-sm text-[#6B6B6B]">
                As a {tier.name} member, you also earn bonus points from paid surveys. Surveys appear automatically between ads.
              </div>
            </div>
          </div>
        )}

        {/* How it works */}
        <div className="bg-white rounded-2xl p-6 border border-[#E8E0D0] shadow-sm mb-6">
          <h2 className="font-bold text-[#1A1A1A] mb-4">How it works</h2>
          <div className="space-y-4">
            {[
              { n: "1", title: "Click Watch Ad", desc: "An ad loads and plays for a few seconds. Stay on the page while it runs." },
              { n: "2", title: "Server validates",  desc: "Our system confirms the ad was watched completely before awarding any points." },
              { n: "3", title: "Points credited",  desc: `${POINTS_PER_AD} points land in your balance instantly after validation.` },
            ].map((step) => (
              <div key={step.n} className="flex items-start gap-3">
                <div className="w-7 h-7 bg-[#FF6B2B] rounded-full flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-white text-xs font-bold">{step.n}</span>
                </div>
                <div>
                  <div className="font-semibold text-sm text-[#1A1A1A]">{step.title}</div>
                  <div className="text-xs text-[#6B6B6B] mt-0.5">{step.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Anti-abuse notice */}
        <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-2xl px-5 py-4">
          <AlertTriangle size={18} className="text-amber-500 shrink-0 mt-0.5" />
          <div className="text-sm text-amber-800">
            <span className="font-semibold">Fair use policy:</span> The daily limit is {ADS_PER_DAY} ads per account. Automated tools, bots, or API abuse are detected automatically and result in a permanent account ban with no cashout.
          </div>
        </div>

      </div>
    </div>
  );
}
