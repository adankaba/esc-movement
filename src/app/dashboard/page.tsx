"use client";

import { useEffect, useState } from "react";
import { useAppUser } from "@/lib/use-app-user";
import Navbar from "@/components/Navbar";
import {
  TrendingUp,
  Users,
  Copy,
  Share2,
  Clock,
  CheckCircle2,
  DollarSign,
  Play,
  ChevronRight,
  Link2,
} from "lucide-react";
import Link from "next/link";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { getTier, pointsToUSDT, formatUSDT } from "@/lib/utils";

/* ── Mock data — replace with real Supabase calls ── */
const mockUser = {
  fullName: "Alex Johnson",
  referralCode: "ESC-A1B2C3D4",
  points: 12450,
  groupMembers: [
    { name: "Sofia L.", points: 3200, passive: 640 },
    { name: "Raj M.", points: 2800, passive: 560 },
    { name: "Amina K.", points: 1900, passive: 380 },
    { name: "Dren K.", points: 1100, passive: 220 },
  ],
  cashoutStatus: null as "pending" | "approved" | "paid" | null,
  isVerified: true,
};

const earningHistory = [
  { day: "Mon", points: 480 },
  { day: "Tue", points: 520 },
  { day: "Wed", points: 390 },
  { day: "Thu", points: 610 },
  { day: "Fri", points: 720 },
  { day: "Sat", points: 580 },
  { day: "Sun", points: 450 },
];

function StatCard({ icon, label, value, sub }: {
  icon: React.ReactNode; label: string; value: string; sub?: string;
}) {
  return (
    <div className="bg-white rounded-2xl p-6 border border-[#E8E0D0] shadow-sm">
      <div className="flex items-start justify-between mb-4">
        <div className="w-10 h-10 bg-[#FF6B2B]/10 rounded-xl flex items-center justify-center">
          {icon}
        </div>
      </div>
      <div className="text-2xl font-black text-[#1A1A1A] mb-1">{value}</div>
      {sub && <div className="text-sm font-semibold text-[#FF6B2B] mb-1">{sub}</div>}
      <div className="text-sm text-[#6B6B6B]">{label}</div>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAppUser();
  const [copied, setCopied] = useState(false);
  const memberCount = mockUser.groupMembers.length;
  const tier = getTier(memberCount);
  const nextTierMin = tier.max !== null ? tier.max + 1 : null;
  const progress = nextTierMin
    ? Math.min((memberCount - tier.min) / (nextTierMin - tier.min) * 100, 100)
    : 100;

  const referralLink = `${typeof window !== "undefined" ? window.location.origin : "https://escmovement.com"}/sign-up?ref=${mockUser.referralCode}`;

  const copyReferral = async () => {
    await navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareReferral = () => {
    if (navigator.share) {
      navigator.share({ title: "Join ESC Movement", text: "Earn USDT by watching ads!", url: referralLink });
    } else {
      copyReferral();
    }
  };

  const totalPassive = mockUser.groupMembers.reduce((sum, m) => sum + m.passive, 0);

  return (
    <div className="min-h-screen bg-[#FAFAF8]">
      <Navbar />
      <div className="pt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

          {/* Header */}
          <div className="mb-8">
            <h1 className="text-2xl sm:text-3xl font-black text-[#1A1A1A]">
              Welcome back, {user?.firstName || mockUser.fullName.split(" ")[0]} 👋
            </h1>
            <p className="text-[#6B6B6B] mt-1">Here&apos;s how your earnings are looking today.</p>
          </div>

          {/* Stats grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatCard
              icon={<DollarSign size={20} className="text-[#FF6B2B]" />}
              label="Current balance"
              value={`${mockUser.points.toLocaleString()} pts`}
              sub={formatUSDT(pointsToUSDT(mockUser.points))}
            />
            <StatCard
              icon={<TrendingUp size={20} className="text-[#FF6B2B]" />}
              label="Passive earned"
              value={`${totalPassive.toLocaleString()} pts`}
              sub={formatUSDT(pointsToUSDT(totalPassive))}
            />
            <StatCard
              icon={<Users size={20} className="text-[#FF6B2B]" />}
              label="Group members"
              value={String(memberCount)}
              sub={tier.name + " tier"}
            />
            <StatCard
              icon={<Play size={20} className="text-[#FF6B2B]" />}
              label="Ads today"
              value="32 / 50"
              sub="18 remaining"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left column */}
            <div className="lg:col-span-2 space-y-6">

              {/* Earnings chart */}
              <div className="bg-white rounded-2xl p-6 border border-[#E8E0D0] shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-bold text-[#1A1A1A]">This Week&apos;s Earnings</h2>
                  <span className="text-xs text-[#6B6B6B] bg-[#F5F0E8] px-2 py-1 rounded-lg">Points per day</span>
                </div>
                <ResponsiveContainer width="100%" height={180}>
                  <AreaChart data={earningHistory}>
                    <defs>
                      <linearGradient id="pointsGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#FF6B2B" stopOpacity={0.15} />
                        <stop offset="95%" stopColor="#FF6B2B" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="day" tick={{ fontSize: 12, fill: "#6B6B6B" }} axisLine={false} tickLine={false} />
                    <YAxis hide />
                    <Tooltip
                      contentStyle={{ borderRadius: 10, border: "1px solid #E8E0D0", fontSize: 13 }}
                      formatter={(v) => [`${v} pts`, "Earned"]}
                    />
                    <Area type="monotone" dataKey="points" stroke="#FF6B2B" strokeWidth={2.5} fill="url(#pointsGrad)" dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* Group members */}
              <div className="bg-white rounded-2xl p-6 border border-[#E8E0D0] shadow-sm">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="font-bold text-[#1A1A1A]">Group Members</h2>
                  <span className="text-xs text-[#6B6B6B]">{memberCount} member{memberCount !== 1 ? "s" : ""}</span>
                </div>
                {mockUser.groupMembers.length === 0 ? (
                  <div className="text-center py-8 text-[#6B6B6B] text-sm">
                    No members yet. Share your referral link to start earning passive income.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {mockUser.groupMembers.map((member, i) => (
                      <div key={i} className="flex items-center gap-4 py-3 border-b border-[#E8E0D0] last:border-0">
                        <div className="w-9 h-9 bg-[#F5F0E8] rounded-full flex items-center justify-center font-bold text-sm text-[#FF6B2B]">
                          {member.name[0]}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-sm text-[#1A1A1A]">{member.name}</div>
                          <div className="text-xs text-[#6B6B6B]">{member.points.toLocaleString()} pts total</div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-bold text-[#FF6B2B]">+{member.passive.toLocaleString()}</div>
                          <div className="text-xs text-[#6B6B6B]">passive pts</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right column */}
            <div className="space-y-6">

              {/* Tier progress */}
              <div className="bg-white rounded-2xl p-6 border border-[#E8E0D0] shadow-sm">
                <h2 className="font-bold text-[#1A1A1A] mb-4">Tier Progress</h2>
                <div className="flex items-center gap-3 mb-4">
                  <div
                    className="text-sm font-bold px-3 py-1 rounded-full"
                    style={{ backgroundColor: `${tier.color}20`, color: tier.color }}
                  >
                    {tier.name}
                  </div>
                  <span className="text-sm text-[#6B6B6B]">{memberCount} member{memberCount !== 1 ? "s" : ""}</span>
                </div>
                <div className="w-full bg-[#F5F0E8] rounded-full h-2.5 mb-3">
                  <div
                    className="h-2.5 rounded-full transition-all duration-500"
                    style={{ width: `${progress}%`, backgroundColor: tier.color }}
                  />
                </div>
                {nextTierMin && (
                  <p className="text-xs text-[#6B6B6B]">
                    {nextTierMin - memberCount} more member{nextTierMin - memberCount !== 1 ? "s" : ""} to unlock the next tier
                  </p>
                )}
                {!nextTierMin && (
                  <p className="text-xs text-[#FFD700] font-semibold">👑 You&apos;ve reached the highest tier!</p>
                )}
              </div>

              {/* Referral link */}
              <div className="bg-white rounded-2xl p-6 border border-[#E8E0D0] shadow-sm">
                <h2 className="font-bold text-[#1A1A1A] mb-1">Your Referral Link</h2>
                <p className="text-xs text-[#6B6B6B] mb-4">Earn 20% of every point your friends earn</p>
                <div className="bg-[#F5F0E8] rounded-xl p-3 flex items-center gap-2 mb-3">
                  <Link2 size={14} className="text-[#6B6B6B] flex-shrink-0" />
                  <span className="text-xs text-[#1A1A1A] font-mono truncate flex-1">{referralLink}</span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={copyReferral}
                    className="flex-1 flex items-center justify-center gap-1.5 bg-[#FF6B2B] text-white text-sm font-semibold py-2.5 rounded-xl hover:bg-[#e55a1f] transition-colors"
                  >
                    <Copy size={14} />
                    {copied ? "Copied!" : "Copy"}
                  </button>
                  <button
                    onClick={shareReferral}
                    className="flex-1 flex items-center justify-center gap-1.5 border border-[#E8E0D0] text-[#1A1A1A] text-sm font-semibold py-2.5 rounded-xl hover:bg-[#F5F0E8] transition-colors"
                  >
                    <Share2 size={14} />
                    Share
                  </button>
                </div>
              </div>

              {/* Cashout status */}
              <div className="bg-white rounded-2xl p-6 border border-[#E8E0D0] shadow-sm">
                <h2 className="font-bold text-[#1A1A1A] mb-4">Cashout Status</h2>
                {!mockUser.cashoutStatus ? (
                  <div className="text-center py-4">
                    <p className="text-sm text-[#6B6B6B] mb-4">
                      Balance: <strong className="text-[#FF6B2B]">{formatUSDT(pointsToUSDT(mockUser.points))}</strong>
                    </p>
                    <Link
                      href="/cashout"
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#FF6B2B] hover:underline"
                    >
                      Request Cashout <ChevronRight size={14} />
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {["Pending Verification", "Approved", "Paid"].map((s, i) => {
                      const statuses = ["pending", "approved", "paid"];
                      const done = statuses.indexOf(mockUser.cashoutStatus || "") >= i;
                      return (
                        <div key={s} className="flex items-center gap-3">
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${done ? "bg-[#FF6B2B]" : "bg-[#E8E0D0]"}`}>
                            {done ? <CheckCircle2 size={14} color="white" /> : <Clock size={14} color="#6B6B6B" />}
                          </div>
                          <span className={`text-sm ${done ? "font-semibold text-[#1A1A1A]" : "text-[#6B6B6B]"}`}>{s}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Watch now CTA */}
              <Link
                href="/watch"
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
    </div>
  );
}
