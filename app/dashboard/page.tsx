"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { getTier, pointsToUSDT, formatUSDT } from "@/lib/utils";
import {
  TrendingUp, Users, DollarSign, Play,
  Copy, Share2, Link2, ChevronRight, CheckCircle2, Clock,
} from "lucide-react";
import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer } from "recharts";

/* ── Mock data ── */
const weekHistory = [
  { day: "Mon", pts: 480 }, { day: "Tue", pts: 520 },
  { day: "Wed", pts: 390 }, { day: "Thu", pts: 610 },
  { day: "Fri", pts: 720 }, { day: "Sat", pts: 580 }, { day: "Sun", pts: 450 },
];

const groupMembers = [
  { name: "Sofia L.", pts: 3200, passive: 640 },
  { name: "Raj M.",   pts: 2800, passive: 560 },
  { name: "Amina K.", pts: 1900, passive: 380 },
  { name: "Dren K.",  pts: 1100, passive: 220 },
];

function StatCard({ icon, label, main, sub }: {
  icon: React.ReactNode; label: string; main: string; sub?: string;
}) {
  return (
    <div className="bg-white rounded-2xl p-6 border border-[#E8E0D0] shadow-sm">
      <div className="w-10 h-10 bg-[#FF6B2B]/10 rounded-xl flex items-center justify-center mb-4">
        {icon}
      </div>
      <div className="text-2xl font-black text-[#1A1A1A] mb-0.5">{main}</div>
      {sub && <div className="text-sm font-semibold text-[#FF6B2B] mb-1">{sub}</div>}
      <div className="text-sm text-[#6B6B6B]">{label}</div>
    </div>
  );
}

export default function DashboardPage() {
  const { user, isSignedIn } = useAuth();
  const router = useRouter();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isSignedIn) router.replace("/login");
  }, [isSignedIn, router]);

  if (!isSignedIn || !user) return null;

  const points      = user.points;
  const memberCount = groupMembers.length;
  const tier        = getTier(memberCount);
  const nextMax     = tier.max !== null ? tier.max + 1 : null;
  const progress    = nextMax
    ? Math.min(((memberCount - tier.min) / (nextMax - tier.min)) * 100, 100)
    : 100;

  const totalPassive = groupMembers.reduce((s, m) => s + m.passive, 0);
  const referralLink = `https://escmovement.com/sign-up?ref=${user.referralCode}`;

  const copy = async () => {
    await navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const share = () => {
    if (navigator.share) {
      navigator.share({ title: "Join ESC Movement", url: referralLink });
    } else {
      copy();
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAF8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-black text-[#1A1A1A]">
            Welcome back, {user.name.split(" ")[0]} 👋
          </h1>
          <p className="text-[#6B6B6B] mt-1">Here&apos;s how your earnings look today.</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            icon={<DollarSign size={20} className="text-[#FF6B2B]" />}
            label="Current balance"
            main={`${points.toLocaleString()} pts`}
            sub={formatUSDT(pointsToUSDT(points))}
          />
          <StatCard
            icon={<TrendingUp size={20} className="text-[#FF6B2B]" />}
            label="Passive earned"
            main={`${totalPassive.toLocaleString()} pts`}
            sub={formatUSDT(pointsToUSDT(totalPassive))}
          />
          <StatCard
            icon={<Users size={20} className="text-[#FF6B2B]" />}
            label="Group members"
            main={String(memberCount)}
            sub={`${tier.name} tier`}
          />
          <StatCard
            icon={<Play size={20} className="text-[#FF6B2B]" />}
            label="Ads today"
            main="32 / 50"
            sub="18 remaining"
          />
        </div>

        {/* Main grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Left */}
          <div className="lg:col-span-2 space-y-6">

            {/* Earnings chart */}
            <div className="bg-white rounded-2xl p-6 border border-[#E8E0D0] shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-bold text-[#1A1A1A]">This Week&apos;s Earnings</h2>
                <span className="text-xs text-[#6B6B6B] bg-[#F5F0E8] px-2 py-1 rounded-lg">Points / day</span>
              </div>
              <ResponsiveContainer width="100%" height={180}>
                <AreaChart data={weekHistory}>
                  <defs>
                    <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="#FF6B2B" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#FF6B2B" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: "#6B6B6B" }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ borderRadius: 10, border: "1px solid #E8E0D0", fontSize: 13 }}
                    formatter={(v) => [`${v} pts`, "Earned"]}
                  />
                  <Area type="monotone" dataKey="pts" stroke="#FF6B2B" strokeWidth={2.5} fill="url(#grad)" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Group members */}
            <div className="bg-white rounded-2xl p-6 border border-[#E8E0D0] shadow-sm">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-bold text-[#1A1A1A]">Group Members</h2>
                <span className="text-xs text-[#6B6B6B]">{memberCount} member{memberCount !== 1 ? "s" : ""}</span>
              </div>
              <div className="space-y-1">
                {groupMembers.map((m, i) => (
                  <div key={i} className="flex items-center gap-4 py-3 border-b border-[#F5F0E8] last:border-0">
                    <div className="w-9 h-9 bg-[#F5F0E8] rounded-full flex items-center justify-center font-bold text-sm text-[#FF6B2B] shrink-0">
                      {m.name[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-sm text-[#1A1A1A]">{m.name}</div>
                      <div className="text-xs text-[#6B6B6B]">{m.pts.toLocaleString()} pts total</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold text-[#FF6B2B]">+{m.passive.toLocaleString()}</div>
                      <div className="text-xs text-[#6B6B6B]">passive pts</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right */}
          <div className="space-y-6">

            {/* Tier progress */}
            <div className="bg-white rounded-2xl p-6 border border-[#E8E0D0] shadow-sm">
              <h2 className="font-bold text-[#1A1A1A] mb-4">Tier Progress</h2>
              <div className="flex items-center gap-3 mb-3">
                <div
                  className="text-sm font-bold px-3 py-1 rounded-full"
                  style={{ backgroundColor: `${tier.color}22`, color: tier.color }}
                >
                  {tier.name}
                </div>
                <span className="text-sm text-[#6B6B6B]">{memberCount} members</span>
              </div>
              <div className="w-full bg-[#F5F0E8] rounded-full h-2.5 mb-3">
                <div
                  className="h-2.5 rounded-full transition-all duration-700"
                  style={{ width: `${progress}%`, backgroundColor: tier.color }}
                />
              </div>
              {nextMax && (
                <p className="text-xs text-[#6B6B6B]">
                  {nextMax - memberCount} more member{nextMax - memberCount !== 1 ? "s" : ""} to unlock the next tier
                </p>
              )}
              {!nextMax && (
                <p className="text-xs font-semibold" style={{ color: "#FFD700" }}>
                  👑 You&apos;ve reached the highest tier!
                </p>
              )}
            </div>

            {/* Referral link */}
            <div className="bg-white rounded-2xl p-6 border border-[#E8E0D0] shadow-sm">
              <h2 className="font-bold text-[#1A1A1A] mb-1">Your Referral Link</h2>
              <p className="text-xs text-[#6B6B6B] mb-4">Earn 20% of every point your friends earn</p>
              <div className="bg-[#F5F0E8] rounded-xl p-3 flex items-center gap-2 mb-3">
                <Link2 size={13} className="text-[#6B6B6B] shrink-0" />
                <span className="text-xs font-mono text-[#1A1A1A] truncate flex-1">{referralLink}</span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={copy}
                  className="flex-1 flex items-center justify-center gap-1.5 bg-[#FF6B2B] text-white text-sm font-semibold py-2.5 rounded-xl hover:bg-[#e55a1f] transition-colors"
                >
                  <Copy size={14} />
                  {copied ? "Copied!" : "Copy"}
                </button>
                <button
                  onClick={share}
                  className="flex-1 flex items-center justify-center gap-1.5 border border-[#E8E0D0] text-[#1A1A1A] text-sm font-semibold py-2.5 rounded-xl hover:bg-[#F5F0E8] transition-colors"
                >
                  <Share2 size={14} />
                  Share
                </button>
              </div>
            </div>

            {/* Cashout status */}
            <div className="bg-white rounded-2xl p-6 border border-[#E8E0D0] shadow-sm">
              <h2 className="font-bold text-[#1A1A1A] mb-4">Cashout</h2>
              <p className="text-sm text-[#6B6B6B] mb-4">
                Balance: <strong className="text-[#FF6B2B]">{formatUSDT(pointsToUSDT(points))}</strong>
              </p>
              <div className="space-y-3 mb-4">
                {["Pending Verification", "Approved", "Paid"].map((s, i) => (
                  <div key={s} className="flex items-center gap-3">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${i === 0 ? "bg-[#FF6B2B]" : "bg-[#E8E0D0]"}`}>
                      {i === 0
                        ? <CheckCircle2 size={14} color="white" />
                        : <Clock size={14} color="#6B6B6B" />
                      }
                    </div>
                    <span className={`text-sm ${i === 0 ? "font-semibold text-[#1A1A1A]" : "text-[#6B6B6B]"}`}>{s}</span>
                  </div>
                ))}
              </div>
              <Link
                href="/cashout"
                className="flex items-center justify-center gap-1.5 text-sm font-semibold text-[#FF6B2B] hover:underline"
              >
                Request Cashout <ChevronRight size={14} />
              </Link>
            </div>

            {/* Watch now CTA */}
            <Link
              href="/watch-ads"
              className="block bg-gradient-to-r from-[#FF6B2B] to-[#FFB347] rounded-2xl p-6 text-white hover:opacity-95 transition-opacity"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-bold text-lg mb-1">Watch Ads Now</div>
                  <div className="text-white/80 text-sm">18 ads remaining today</div>
                </div>
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                  <Play size={22} fill="white" color="white" />
                </div>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
